#!/usr/bin/env python3
"""
Architectural-curtain fold mechanism test (v3).
Deterministic rigid-quad projection. No Runway, no photograph, no beauty pass.
Regenerate: python3 fold-mechanism-v3.py
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent
W, H = 1400, 900

# ---------------------------------------------------------------------------
# Camera — fixed one-point, centered on seam, no dolly, no orbit
# ---------------------------------------------------------------------------
CAM = np.array([0.0, 1.15, -4.6], dtype=float)
LOOK = np.array([0.0, 1.15, 0.0], dtype=float)
FOCAL = 920.0
NEAR_CLIP = 0.05

# Room (cool grey). Seam at x=0. Frontal wall at z=0 when closed.
ROOM_HALF_W = 2.35
INNER_W = 1.05  # left/right inner plane width
OUTER_W = ROOM_HALF_W - INNER_W
FLOOR_Y = 0.0
CEIL_Y = 2.35
WALL_Z = 0.0
FLOOR_NEAR_Z = -0.15
FLOOR_FAR_Z = 0.55
PIER_HALF_W = 0.11
PIER_DEPTH = 0.22
PIER_TOP = 2.35
# Wall slab thickness — reads as architecture, not a door leaf face
SLAB_T = 0.08

# Campaign volume (warm grey-beige), behind the frontal wall
CAMP_Z0 = 0.55
CAMP_Z1 = 3.4
CAMP_HALF_W = 1.55
CAMP_Y0 = 0.0
CAMP_Y1 = 2.2

# Angles (degrees). Outer absolute from closed frontal; folds further than inner.
# Relative dihedral = outer - inner (opposite sense on the return hinge).
# Floor/ceil pitch exaggerated once so crease cannot be missed (anti-door).
STATES = {
    "F0": {"inner": 0.0, "outer": 0.0, "floor": 0.0, "ceil": 0.0},
    "F1": {"inner": 8.0, "outer": 14.0, "floor": 5.0, "ceil": 5.0},
    "F2": {"inner": 22.0, "outer": 40.0, "floor": 11.0, "ceil": 11.0},
    "F3": {"inner": 48.0, "outer": 75.0, "floor": 17.0, "ceil": 17.0},
    "F4": {"inner": 70.0, "outer": 108.0, "floor": 22.0, "ceil": 22.0},
}

# Palette — matte neutrals only
COL_BG = (48, 50, 54)
COL_ROOM = (118, 122, 128)  # cool grey
COL_ROOM_SHADE = (96, 100, 106)
COL_ROOM_DEEP = (78, 82, 88)
COL_EDGE = (62, 66, 72)
COL_FLOOR = (108, 112, 118)
COL_CEIL = (132, 136, 142)
COL_PIER = (104, 108, 114)
COL_CAMP_FLOOR = (168, 158, 142)  # warm grey-beige
COL_CAMP_REAR = (158, 148, 132)
COL_CAMP_SIDE = (148, 138, 124)
COL_CAMP_CEIL = (178, 168, 152)


def deg(a: float) -> float:
    return math.radians(a)


def rot_y(p: np.ndarray, angle_rad: float, pivot: np.ndarray) -> np.ndarray:
    """Rotate point(s) around +Y through pivot (right-hand)."""
    c, s = math.cos(angle_rad), math.sin(angle_rad)
    q = np.asarray(p, dtype=float) - pivot
    x, z = q[..., 0], q[..., 2]
    out = q.copy()
    out[..., 0] = x * c + z * s
    out[..., 2] = -x * s + z * c
    return out + pivot


def rot_z(p: np.ndarray, angle_rad: float, pivot: np.ndarray) -> np.ndarray:
    """Rotate around +Z through pivot (floor/ceiling crease along depth)."""
    c, s = math.cos(angle_rad), math.sin(angle_rad)
    q = np.asarray(p, dtype=float) - pivot
    x, y = q[..., 0], q[..., 1]
    out = q.copy()
    out[..., 0] = x * c - y * s
    out[..., 1] = x * s + y * c
    return out + pivot


def project(pts: np.ndarray) -> np.ndarray:
    """Pinhole project world XYZ → pixel XY. Camera looks +Z."""
    pts = np.asarray(pts, dtype=float)
    forward = LOOK - CAM
    forward = forward / np.linalg.norm(forward)
    world_up = np.array([0.0, 1.0, 0.0])
    right = np.cross(forward, world_up)
    right = right / np.linalg.norm(right)
    up = np.cross(right, forward)
    rel = pts - CAM
    x_cam = rel @ right
    y_cam = rel @ up
    z_cam = rel @ forward
    z_cam = np.maximum(z_cam, NEAR_CLIP)
    sx = W * 0.5 + FOCAL * (x_cam / z_cam)
    sy = H * 0.5 - FOCAL * (y_cam / z_cam)
    return np.stack([sx, sy], axis=-1), z_cam


@dataclass
class Quad:
    name: str
    corners: np.ndarray  # (4,3) world
    color: tuple
    # painter key: larger = farther (drawn first)

    def depth_key(self) -> float:
        _, z = project(self.corners)
        return float(np.mean(z))

    def normal(self) -> np.ndarray:
        a, b, c = self.corners[0], self.corners[1], self.corners[2]
        n = np.cross(b - a, c - a)
        nrm = np.linalg.norm(n)
        return n / nrm if nrm > 1e-9 else np.array([0.0, 0.0, -1.0])


def shade(base: tuple, normal: np.ndarray, strength: float = 0.35) -> tuple:
    """Simple lambert vs camera; keeps matte readable fold faces."""
    to_cam = CAM - np.array([0.0, 1.0, 0.0])
    to_cam = to_cam / np.linalg.norm(to_cam)
    lambert = max(0.0, float(np.dot(normal, to_cam)))
    # Faces turning edge-on darken; facing camera stay lighter
    f = 0.55 + strength * lambert
    return tuple(max(0, min(255, int(c * f))) for c in base)


def draw_quad(draw: ImageDraw.ImageDraw, q: Quad, outline: tuple = COL_EDGE) -> None:
    xy, z = project(q.corners)
    if np.any(z < NEAR_CLIP * 1.5) and np.mean(z) < 0.3:
        return
    # Backface: skip if facing away hard (keep thin returns visible though)
    n = q.normal()
    view = CAM - q.corners.mean(axis=0)
    view = view / np.linalg.norm(view)
    facing = float(np.dot(n, view))
    col = shade(q.color, n if facing >= 0 else -n)
    if facing < -0.15:
        # back face — slightly darker
        col = tuple(max(0, int(c * 0.72)) for c in col)
    pts = [(float(x), float(y)) for x, y in xy]
    draw.polygon(pts, fill=col, outline=outline)


def campaign_quads() -> list[Quad]:
    """Static spatial volume behind the room — not a card."""
    x0, x1 = -CAMP_HALF_W, CAMP_HALF_W
    y0, y1 = CAMP_Y0, CAMP_Y1
    z0, z1 = CAMP_Z0, CAMP_Z1
    quads = [
        Quad(
            "camp_floor",
            np.array(
                [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], dtype=float
            ),
            COL_CAMP_FLOOR,
        ),
        Quad(
            "camp_rear",
            np.array(
                [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], dtype=float
            ),
            COL_CAMP_REAR,
        ),
        Quad(
            "camp_left",
            np.array(
                [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], dtype=float
            ),
            COL_CAMP_SIDE,
        ),
        Quad(
            "camp_right",
            np.array(
                [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], dtype=float
            ),
            COL_CAMP_SIDE,
        ),
        Quad(
            "camp_ceil",
            np.array(
                [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], dtype=float
            ),
            COL_CAMP_CEIL,
        ),
    ]
    return quads


def build_room(inner_deg: float, outer_deg: float, floor_deg: float, ceil_deg: float) -> list[Quad]:
    """
    Rigid moving planes (10 counted bodies; pier halves may expose multiple faces):
      1 LEFT inner wall   2 LEFT outer return
      3 RIGHT inner wall  4 RIGHT outer return
      5 LEFT floor        6 RIGHT floor
      7 LEFT ceiling      8 RIGHT ceiling
      9 LEFT pier half   10 RIGHT pier half
    All motion = rotation of rigid quads around fixed hinge axes.
    """
    a_i = deg(inner_deg)
    a_o = deg(outer_deg)
    a_f = deg(floor_deg)
    a_c = deg(ceil_deg)

    pivot_c = np.array([0.0, 0.0, WALL_Z])

    def wall_front(x0, x1, y0, y1, z):
        return np.array(
            [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], dtype=float
        )

    def wall_back(x0, x1, y0, y1, z):
        # Back face of slab (toward campaign) — opposite winding
        return np.array(
            [[x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z]], dtype=float
        )

    def wall_edge(x, y0, y1, z0, z1):
        return np.array(
            [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], dtype=float
        )

    zf = WALL_Z
    zb = WALL_Z + SLAB_T

    # Left inner front + back + outer vertical edge (at -INNER_W before fold)
    left_inner_f = wall_front(-INNER_W, 0.0, FLOOR_Y, CEIL_Y, zf)
    left_inner_b = wall_back(-INNER_W, 0.0, FLOOR_Y, CEIL_Y, zb)
    left_inner_e = wall_edge(-INNER_W, FLOOR_Y, CEIL_Y, zf, zb)
    for arr in (left_inner_f, left_inner_b, left_inner_e):
        arr[:] = rot_y(arr, a_i, pivot_c)

    hinge_lo_local = np.array([-INNER_W, 0.0, WALL_Z])
    hinge_lo = rot_y(hinge_lo_local.copy(), a_i, pivot_c)

    left_outer_f = wall_front(-ROOM_HALF_W, -INNER_W, FLOOR_Y, CEIL_Y, zf)
    left_outer_b = wall_back(-ROOM_HALF_W, -INNER_W, FLOOR_Y, CEIL_Y, zb)
    left_outer_e = wall_edge(-ROOM_HALF_W, FLOOR_Y, CEIL_Y, zf, zb)
    for arr in (left_outer_f, left_outer_b, left_outer_e):
        arr[:] = rot_y(arr, a_i, pivot_c)
        arr[:] = rot_y(arr, -(a_o - a_i), hinge_lo)

    # Right mirrored
    right_inner_f = wall_front(0.0, INNER_W, FLOOR_Y, CEIL_Y, zf)
    right_inner_b = wall_back(0.0, INNER_W, FLOOR_Y, CEIL_Y, zb)
    right_inner_e = wall_edge(INNER_W, FLOOR_Y, CEIL_Y, zf, zb)
    for arr in (right_inner_f, right_inner_b, right_inner_e):
        arr[:] = rot_y(arr, -a_i, pivot_c)

    hinge_ro_local = np.array([INNER_W, 0.0, WALL_Z])
    hinge_ro = rot_y(hinge_ro_local.copy(), -a_i, pivot_c)

    right_outer_f = wall_front(INNER_W, ROOM_HALF_W, FLOOR_Y, CEIL_Y, zf)
    right_outer_b = wall_back(INNER_W, ROOM_HALF_W, FLOOR_Y, CEIL_Y, zb)
    right_outer_e = wall_edge(ROOM_HALF_W, FLOOR_Y, CEIL_Y, zf, zb)
    for arr in (right_outer_f, right_outer_b, right_outer_e):
        arr[:] = rot_y(arr, -a_i, pivot_c)
        arr[:] = rot_y(arr, +(a_o - a_i), hinge_ro)

    # Floor plates — valley pitch + yaw with wings
    def floor_rect(x0, x1):
        return np.array(
            [
                [x0, FLOOR_Y, FLOOR_NEAR_Z],
                [x1, FLOOR_Y, FLOOR_NEAR_Z],
                [x1, FLOOR_Y, FLOOR_FAR_Z],
                [x0, FLOOR_Y, FLOOR_FAR_Z],
            ],
            dtype=float,
        )

    pivot_f = np.array([0.0, FLOOR_Y, 0.0])
    left_floor = floor_rect(-ROOM_HALF_W, 0.0)
    right_floor = floor_rect(0.0, ROOM_HALF_W)
    left_floor = rot_z(left_floor, -a_f, pivot_f)
    right_floor = rot_z(right_floor, +a_f, pivot_f)
    left_floor = rot_y(left_floor, a_i * 0.55, pivot_c)
    right_floor = rot_y(right_floor, -a_i * 0.55, pivot_c)

    def ceil_rect(x0, x1):
        return np.array(
            [
                [x0, CEIL_Y, FLOOR_NEAR_Z],
                [x1, CEIL_Y, FLOOR_NEAR_Z],
                [x1, CEIL_Y, FLOOR_FAR_Z],
                [x0, CEIL_Y, FLOOR_FAR_Z],
            ],
            dtype=float,
        )

    pivot_ce = np.array([0.0, CEIL_Y, 0.0])
    left_ceil = ceil_rect(-ROOM_HALF_W, 0.0)
    right_ceil = ceil_rect(0.0, ROOM_HALF_W)
    left_ceil = rot_z(left_ceil, +a_c, pivot_ce)
    right_ceil = rot_z(right_ceil, -a_c, pivot_ce)
    left_ceil = rot_y(left_ceil, a_i * 0.55, pivot_c)
    right_ceil = rot_y(right_ceil, -a_i * 0.55, pivot_c)

    # Pier halves parented to inner planes (split at seam — not a stationary column)
    def pier_half(sign: float):
        x0 = 0.0 if sign > 0 else -PIER_HALF_W
        x1 = PIER_HALF_W if sign > 0 else 0.0
        z_front = WALL_Z - PIER_DEPTH
        z_back = WALL_Z
        front = np.array(
            [
                [x0, FLOOR_Y, z_front],
                [x1, FLOOR_Y, z_front],
                [x1, PIER_TOP, z_front],
                [x0, PIER_TOP, z_front],
            ],
            dtype=float,
        )
        side_x = x1 if sign > 0 else x0
        side = np.array(
            [
                [side_x, FLOOR_Y, z_front],
                [side_x, FLOOR_Y, z_back],
                [side_x, PIER_TOP, z_back],
                [side_x, PIER_TOP, z_front],
            ],
            dtype=float,
        )
        seam = np.array(
            [
                [0.0, FLOOR_Y, z_front],
                [0.0, FLOOR_Y, z_back],
                [0.0, PIER_TOP, z_back],
                [0.0, PIER_TOP, z_front],
            ],
            dtype=float,
        )
        ang = a_i if sign < 0 else -a_i
        return rot_y(front, ang, pivot_c), rot_y(side, ang, pivot_c), rot_y(seam, ang, pivot_c)

    lf, ls, lseam = pier_half(-1.0)
    rf, rs, rseam = pier_half(+1.0)

    quads: list[Quad] = [
        Quad("left_floor", left_floor, COL_FLOOR),
        Quad("right_floor", right_floor, COL_FLOOR),
        Quad("left_ceil", left_ceil, COL_CEIL),
        Quad("right_ceil", right_ceil, COL_CEIL),
        Quad("left_outer_b", left_outer_b, COL_ROOM_DEEP),
        Quad("right_outer_b", right_outer_b, COL_ROOM_DEEP),
        Quad("left_inner_b", left_inner_b, COL_ROOM_DEEP),
        Quad("right_inner_b", right_inner_b, COL_ROOM_DEEP),
        Quad("left_outer", left_outer_f, COL_ROOM_SHADE),
        Quad("right_outer", right_outer_f, COL_ROOM_SHADE),
        Quad("left_outer_e", left_outer_e, COL_ROOM_DEEP),
        Quad("right_outer_e", right_outer_e, COL_ROOM_DEEP),
        Quad("left_inner", left_inner_f, COL_ROOM),
        Quad("right_inner", right_inner_f, COL_ROOM),
        Quad("left_inner_e", left_inner_e, COL_ROOM_DEEP),
        Quad("right_inner_e", right_inner_e, COL_ROOM_DEEP),
        Quad("left_pier_front", lf, COL_PIER),
        Quad("left_pier_side", ls, COL_ROOM_DEEP),
        Quad("left_pier_seam", lseam, COL_ROOM_DEEP),
        Quad("right_pier_front", rf, COL_PIER),
        Quad("right_pier_side", rs, COL_ROOM_DEEP),
        Quad("right_pier_seam", rseam, COL_ROOM_DEEP),
    ]
    return quads


def visible_campaign_mask(inner_deg: float) -> bool:
    return inner_deg > 0.5


def render_state(name: str, st: dict) -> Image.Image:
    img = Image.new("RGB", (W, H), COL_BG)
    draw = ImageDraw.Draw(img)

    # Draw campaign first (behind). Occluded when closed by room planes.
    camp = campaign_quads()
    room = build_room(st["inner"], st["outer"], st["floor"], st["ceil"])

    # When fully closed, skip campaign so it cannot leak through z-fighting
    layers: list[Quad] = []
    if visible_campaign_mask(st["inner"]):
        layers.extend(camp)
    else:
        # Still draw a flat cool back so the closed room has a rear tone,
        # but NOT the warm campaign volume
        pass

    layers.extend(room)
    # Painter's algorithm: far → near
    layers.sort(key=lambda q: q.depth_key(), reverse=True)

    for q in layers:
        draw_quad(draw, q)

    # Closed room: fill continuous frontal look — ensure no campaign peeks
    if st["inner"] < 0.5:
        # Soft ambient fill already from coplanar walls; darken side voids
        pass

    # Label (plain)
    draw.text((24, 20), name, fill=(220, 220, 220))
    return img


def font(size: int = 18):
    try:
        return ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", size)
    except OSError:
        return ImageFont.load_default()


def render_plan_diagram() -> Image.Image:
    """Top-down labeled: seam, articulated planes, floor, campaign, arrows."""
    img = Image.new("RGB", (1400, 900), (245, 245, 243))
    d = ImageDraw.Draw(img)
    f = font(20)
    f_sm = font(16)
    d.text((40, 30), "FOLD-PLAN-DIAGRAM — top-down (F3-ish)", fill=(30, 30, 30), font=f)

    # Coordinate: center of diagram = seam
    cx, cy = 700, 480
    scale = 110

    def P(x, z):
        return (cx + x * scale, cy - z * scale)

    # Campaign volume rectangle
    camp = [
        P(-CAMP_HALF_W, CAMP_Z0),
        P(CAMP_HALF_W, CAMP_Z0),
        P(CAMP_HALF_W, CAMP_Z1),
        P(-CAMP_HALF_W, CAMP_Z1),
    ]
    d.polygon(camp, fill=(168, 158, 142), outline=(90, 80, 70))
    d.text(
        (cx - 70, cy - CAMP_Z1 * scale + 20),
        "campaign volume",
        fill=(60, 50, 40),
        font=f_sm,
    )

    # Approximate F3 pleat polyline in plan
    ai, ao = deg(48), deg(75)

    def left_chain():
        # center → inner end → outer end
        p0 = np.array([0.0, 0.0, 0.0])
        p1 = rot_y(np.array([-INNER_W, 0.0, 0.0]), ai, np.zeros(3))
        hinge = p1.copy()
        p2 = rot_y(np.array([-ROOM_HALF_W, 0.0, 0.0]), ai, np.zeros(3))
        p2 = rot_y(p2, -(ao - ai), hinge)
        return p0, p1, p2

    def right_chain():
        p0 = np.array([0.0, 0.0, 0.0])
        p1 = rot_y(np.array([INNER_W, 0.0, 0.0]), -ai, np.zeros(3))
        hinge = p1.copy()
        p2 = rot_y(np.array([ROOM_HALF_W, 0.0, 0.0]), -ai, np.zeros(3))
        p2 = rot_y(p2, +(ao - ai), hinge)
        return p0, p1, p2

    lp0, lp1, lp2 = left_chain()
    rp0, rp1, rp2 = right_chain()

    # Floor plates (simplified as wedges toward camera)
    d.polygon(
        [P(-2.2, -0.1), P(0, -0.1), P(0, 0.5), P(-2.2, 0.5)],
        fill=(200, 204, 210),
        outline=(80, 80, 80),
    )
    d.polygon(
        [P(0, -0.1), P(2.2, -0.1), P(2.2, 0.5), P(0, 0.5)],
        fill=(200, 204, 210),
        outline=(80, 80, 80),
    )
    d.text((cx - 200, cy + 40), "left floor plate", fill=(40, 40, 40), font=f_sm)
    d.text((cx + 80, cy + 40), "right floor plate", fill=(40, 40, 40), font=f_sm)

    # Articulated wall polylines
    def stroke_chain(a, b, c, color, label, label_xy):
        d.line(
            [P(float(a[0]), float(a[2])), P(float(b[0]), float(b[2])), P(float(c[0]), float(c[2]))],
            fill=color,
            width=6,
        )
        bx, bz = float(b[0]), float(b[2])
        d.ellipse(
            [P(bx, bz)[0] - 5, P(bx, bz)[1] - 5, P(bx, bz)[0] + 5, P(bx, bz)[1] + 5],
            fill=color,
        )
        d.text(label_xy, label, fill=color, font=f_sm)

    stroke_chain(
        lp0,
        lp1,
        lp2,
        (40, 90, 160),
        "left articulated planes\n(inner + outer return)",
        (80, 200),
    )
    stroke_chain(
        rp0,
        rp1,
        rp2,
        (160, 70, 40),
        "right articulated planes\n(inner + outer return)",
        (980, 200),
    )

    # Center seam
    d.line([P(0, -0.4), P(0, 3.2)], fill=(20, 20, 20), width=2)
    d.text((cx + 8, cy + 60), "center seam", fill=(20, 20, 20), font=f)

    # Movement arrows
    d.line([P(-0.15, 0.15), P(-1.0, 0.55)], fill=(20, 120, 20), width=3)
    d.polygon(
        [P(-1.0, 0.55), P(-0.85, 0.35), P(-0.75, 0.6)],
        fill=(20, 120, 20),
    )
    d.line([P(0.15, 0.15), P(1.0, 0.55)], fill=(20, 120, 20), width=3)
    d.polygon(
        [P(1.0, 0.55), P(0.85, 0.35), P(0.75, 0.6)],
        fill=(20, 120, 20),
    )
    d.text((cx - 90, cy - 100), "← fold away    fold away →", fill=(20, 100, 20), font=f_sm)

    d.text(
        (40, 820),
        "Pleat = V/Z in plan. Not one leaf per side. Camera below (out of page).",
        fill=(50, 50, 50),
        font=f_sm,
    )
    return img


def render_elevation_diagram() -> Image.Image:
    """Front elevation: camera, floor, ceiling, planes, center opening."""
    img = Image.new("RGB", (1400, 900), (245, 245, 243))
    d = ImageDraw.Draw(img)
    f = font(20)
    f_sm = font(16)
    d.text(
        (40, 30),
        "FOLD-ELEVATION-DIAGRAM — fixed camera, seam-centered",
        fill=(30, 30, 30),
        font=f,
    )

    # Room frame
    left, right, top, bot = 180, 1220, 140, 780
    mid = (left + right) // 2
    # Campaign peek in center gap
    gap = 160
    d.rectangle([mid - gap, top + 40, mid + gap, bot - 40], fill=(168, 158, 142), outline=(90, 80, 70))
    d.text((mid - 70, top + 120), "center opening\n(campaign volume)", fill=(60, 50, 40), font=f_sm)

    # Left wing as two vertical bands (pleat suggested by shade)
    d.polygon(
        [(left, top), (mid - gap - 40, top + 20), (mid - gap - 40, bot - 20), (left, bot)],
        fill=(118, 122, 128),
        outline=(60, 60, 60),
    )
    d.polygon(
        [
            (left + 40, top + 30),
            (mid - gap - 80, top + 50),
            (mid - gap - 80, bot - 50),
            (left + 40, bot - 30),
        ],
        fill=(96, 100, 106),
        outline=(60, 60, 60),
    )
    d.text((left + 30, 400), "left\narticulated\nplanes", fill=(20, 20, 20), font=f_sm)

    # Right wing
    d.polygon(
        [(mid + gap + 40, top + 20), (right, top), (right, bot), (mid + gap + 40, bot - 20)],
        fill=(118, 122, 128),
        outline=(60, 60, 60),
    )
    d.polygon(
        [
            (mid + gap + 80, top + 50),
            (right - 40, top + 30),
            (right - 40, bot - 30),
            (mid + gap + 80, bot - 50),
        ],
        fill=(96, 100, 106),
        outline=(60, 60, 60),
    )
    d.text((right - 160, 400), "right\narticulated\nplanes", fill=(20, 20, 20), font=f_sm)

    # Floor / ceiling lines
    d.line([(left, bot), (right, bot)], fill=(40, 40, 40), width=4)
    d.line([(left, top), (right, top)], fill=(40, 40, 40), width=4)
    # Floor crease V
    d.line([(left, bot), (mid, bot + 35), (right, bot)], fill=(80, 80, 120), width=3)
    d.text((mid - 40, bot + 45), "floor crease", fill=(40, 40, 80), font=f_sm)
    d.line([(left, top), (mid, top - 35), (right, top)], fill=(80, 80, 120), width=3)
    d.text((mid - 50, top - 70), "ceiling crease", fill=(40, 40, 80), font=f_sm)

    # Pier halves parting
    d.rectangle([mid - gap - 25, top + 40, mid - gap, bot - 40], fill=(104, 108, 114), outline=(40, 40, 40))
    d.rectangle([mid + gap, top + 40, mid + gap + 25, bot - 40], fill=(104, 108, 114), outline=(40, 40, 40))
    d.text((mid - 90, bot - 100), "pier halves", fill=(20, 20, 20), font=f_sm)

    # Camera
    d.ellipse([mid - 18, 820, mid + 18, 856], outline=(20, 20, 20), width=2)
    d.line([(mid, 820), (mid, bot + 10)], fill=(20, 20, 20), width=2)
    d.text((mid + 30, 825), "fixed camera (one-point, no dolly/orbit)", fill=(20, 20, 20), font=f_sm)

    return img


def contact_sheet(frames: list[tuple[str, Image.Image]]) -> Image.Image:
    tw, th = 320, 210
    pad = 16
    label_h = 28
    cols = 5
    sheet_w = cols * tw + (cols + 1) * pad
    sheet_h = th + label_h + 3 * pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), (36, 38, 42))
    d = ImageDraw.Draw(sheet)
    f = font(18)
    for i, (name, im) in enumerate(frames):
        x = pad + i * (tw + pad)
        y = pad
        thumb = im.resize((tw, th), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (x, y))
        d.text((x + 8, y + th + 4), name, fill=(230, 230, 230), font=f)
    return sheet


def main() -> None:
    frames: list[tuple[str, Image.Image]] = []
    for name in ["F0", "F1", "F2", "F3", "F4"]:
        im = render_state(name, STATES[name])
        path = OUT / f"{name}.png"
        im.save(path, "PNG")
        print(f"wrote {path}")
        frames.append((name, im))

    plan = render_plan_diagram()
    plan_path = OUT / "FOLD-PLAN-DIAGRAM.png"
    plan.save(plan_path, "PNG")
    print(f"wrote {plan_path}")

    elev = render_elevation_diagram()
    elev_path = OUT / "FOLD-ELEVATION-DIAGRAM.png"
    elev.save(elev_path, "PNG")
    print(f"wrote {elev_path}")

    sheet = contact_sheet(frames)
    sheet_path = OUT / "FOLD-MECHANISM-V3-CONTACT-SHEET.jpg"
    sheet.save(sheet_path, "JPEG", quality=92)
    print(f"wrote {sheet_path}")


if __name__ == "__main__":
    main()
