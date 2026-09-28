#!/usr/bin/env python3
"""
Gate 01 — spatial reorientation mechanism test (v4).

ONE continuous interior. Camera locked inside. A rigid architectural assembly
(wall + ceiling + structural return) rotates ONLY around the depth axis (+Z)
through the pier. Neutral matte solids. No Runway. No Blender.

Regenerate: python3 fold-mechanism-v4.py
"""

from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent
W, H = 1400, 900

# ---------------------------------------------------------------------------
# Camera — locked, inside, eye ~1.55 m, ~35 mm, look forward along +Z
# ---------------------------------------------------------------------------
CAM = np.array([0.0, 1.55, -2.85], dtype=float)
LOOK = np.array([0.0, 1.45, 3.5], dtype=float)
FOCAL = (W * 0.5) / math.tan(math.radians(38.0 * 0.5))
NEAR_CLIP = 0.12

# ---------------------------------------------------------------------------
# Room. Axis = +Z through pier centerline.
# ---------------------------------------------------------------------------
FLOOR_Y = 0.0
CEIL_Y = 2.70
ROOM_X = 2.35

FLOOR_Z0 = -2.35  # under camera near-field (planted)
FLOOR_Z1 = 3.55  # cool floor continues to the dream far closure

PIER_X = 0.20
PIER_Y0, PIER_Y1 = 0.0, 2.50
PIER_Z0, PIER_Z1 = 0.90, 5.20

# Depth axis through pier (x=0, y mid-mass), direction +Z
AXIS = np.array([0.0, 1.20, 0.0], dtype=float)

# Moving rigid assembly span in depth
MOVE_Z0 = 0.90
MOVE_Z1 = 3.55  # far structural return (closes dream room)
SLAB = 0.38  # thickness — mass, not a leaf

# Campaign volume BEHIND the dream far closure — spatial depth, warm neutrals
CAMP_X0, CAMP_X1 = -1.95, 1.95
CAMP_Y0, CAMP_Y1 = 0.0, 2.45
CAMP_Z0, CAMP_Z1 = 3.55, 6.80

STATES = {"F0": 0.0, "F1": 8.0, "F2": 25.0, "F3": 50.0, "F4": 70.0}

# Cool dream room / warm campaign
COL_BG = (40, 42, 46)
COL_FLOOR = (118, 122, 128)
COL_FLOOR_NEAR = (128, 132, 138)
COL_WALL = (124, 128, 134)
COL_WALL_DEEP = (104, 108, 114)
COL_CEIL = (142, 146, 152)
COL_PIER = (86, 90, 96)
COL_PIER_SIDE = (72, 76, 82)
COL_MOVE_WALL = (130, 134, 140)
COL_MOVE_WALL_OUT = (110, 114, 120)
COL_MOVE_CEIL = (148, 152, 158)
COL_MOVE_RETURN = (120, 124, 130)
COL_MOVE_EDGE = (96, 100, 106)
COL_CAMP_FLOOR = (176, 164, 146)
COL_CAMP_REAR = (148, 136, 120)
COL_CAMP_SIDE = (162, 150, 134)
COL_CAMP_CEIL = (186, 174, 158)
COL_DIAG_BG = (250, 248, 244)
COL_DIAG_INK = (28, 28, 30)
COL_DIAG_FIXED = (70, 110, 150)
COL_DIAG_MOVE = (180, 90, 60)
COL_DIAG_CAMP = (170, 140, 90)
COL_DIAG_AXIS = (40, 140, 90)


def deg(a: float) -> float:
    return math.radians(a)


def rot_z(p: np.ndarray, angle_rad: float, pivot: np.ndarray) -> np.ndarray:
    c, s = math.cos(angle_rad), math.sin(angle_rad)
    q = np.asarray(p, dtype=float) - pivot
    out = q.copy()
    x, y = q[..., 0], q[..., 1]
    out[..., 0] = x * c - y * s
    out[..., 1] = x * s + y * c
    return out + pivot


def project(pts: np.ndarray):
    pts = np.asarray(pts, dtype=float)
    forward = LOOK - CAM
    forward = forward / np.linalg.norm(forward)
    world_up = np.array([0.0, 1.0, 0.0])
    right = np.cross(world_up, forward)
    right = right / np.linalg.norm(right)
    up = np.cross(forward, right)
    rel = pts - CAM
    x_cam = rel @ right
    y_cam = rel @ up
    z_cam = rel @ forward
    z_cam = np.maximum(z_cam, NEAR_CLIP)
    sx = W * 0.5 + FOCAL * (x_cam / z_cam)
    sy = H * 0.5 - FOCAL * (y_cam / z_cam)
    return np.stack([sx, sy], axis=-1), z_cam


def _orient2d(a, b, c) -> float:
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def fill_triangle(
    img: np.ndarray,
    zbuf: np.ndarray,
    p0,
    p1,
    p2,
    z0: float,
    z1: float,
    z2: float,
    color: tuple,
) -> None:
    if min(z0, z1, z2) < NEAR_CLIP * 2:
        return
    minx = max(0, int(math.floor(min(p0[0], p1[0], p2[0]))))
    maxx = min(W - 1, int(math.ceil(max(p0[0], p1[0], p2[0]))))
    miny = max(0, int(math.floor(min(p0[1], p1[1], p2[1]))))
    maxy = min(H - 1, int(math.ceil(max(p0[1], p1[1], p2[1]))))
    if minx > maxx or miny > maxy:
        return
    area = _orient2d(p0, p1, p2)
    if abs(area) < 1e-6:
        return
    iz0, iz1, iz2 = 1.0 / z0, 1.0 / z1, 1.0 / z2
    xs = np.arange(minx, maxx + 1, dtype=np.float64) + 0.5
    ys = np.arange(miny, maxy + 1, dtype=np.float64) + 0.5
    xx, yy = np.meshgrid(xs, ys)
    w0 = ((p2[0] - p1[0]) * (yy - p1[1]) - (p2[1] - p1[1]) * (xx - p1[0])) / area
    w1 = ((p0[0] - p2[0]) * (yy - p2[1]) - (p0[1] - p2[1]) * (xx - p2[0])) / area
    w2 = ((p1[0] - p0[0]) * (yy - p0[1]) - (p1[1] - p0[1]) * (xx - p0[0])) / area
    mask = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
    if not np.any(mask):
        return
    iz = w0 * iz0 + w1 * iz1 + w2 * iz2
    mask &= iz > 1e-9
    if not np.any(mask):
        return
    z = 1.0 / iz
    sub_z = zbuf[miny : maxy + 1, minx : maxx + 1]
    closer = mask & (z < sub_z)
    if not np.any(closer):
        return
    sub_z[closer] = z[closer]
    img[miny : maxy + 1, minx : maxx + 1][closer] = color


def draw_quad_zb(img, zbuf, corners, color) -> None:
    xy, z = project(corners)
    if float(np.min(z)) < NEAR_CLIP * 2 and float(np.mean(z)) < 0.5:
        return
    a, b, c = corners[0], corners[1], corners[2]
    n = np.cross(b - a, c - a)
    nrm = np.linalg.norm(n)
    if nrm < 1e-9:
        return
    n = n / nrm
    view = CAM - corners.mean(axis=0)
    view = view / np.linalg.norm(view)
    facing = float(np.dot(n, view))
    n_use = n if facing >= 0 else -n
    to_light = np.array([0.25, 0.85, -0.35])
    to_light = to_light / np.linalg.norm(to_light)
    lambert = max(0.0, float(np.dot(n_use, to_light)))
    f = 0.52 + 0.48 * lambert
    if facing < 0:
        f *= 0.74
    col = tuple(max(0, min(255, int(ch * f))) for ch in color)
    p = [(float(xy[i, 0]), float(xy[i, 1])) for i in range(4)]
    zz = [float(z[i]) for i in range(4)]
    fill_triangle(img, zbuf, p[0], p[1], p[2], zz[0], zz[1], zz[2], col)
    fill_triangle(img, zbuf, p[0], p[2], p[3], zz[0], zz[2], zz[3], col)


def Q(a, b, c, d) -> np.ndarray:
    return np.array([a, b, c, d], dtype=float)


# ---------------------------------------------------------------------------
# Geometry
# ---------------------------------------------------------------------------

def fixed_quads():
    xL, xR = -ROOM_X, ROOM_X
    out = []

    # Near + continuing cool floor (planted under camera)
    out.append(
        (
            Q(
                (xL, FLOOR_Y, FLOOR_Z0),
                (xR, FLOOR_Y, FLOOR_Z0),
                (xR, FLOOR_Y, 1.35),
                (xL, FLOOR_Y, 1.35),
            ),
            COL_FLOOR_NEAR,
        )
    )
    out.append(
        (
            Q(
                (xL, FLOOR_Y, 1.35),
                (xR, FLOOR_Y, 1.35),
                (xR, FLOOR_Y, FLOOR_Z1),
                (xL, FLOOR_Y, FLOOR_Z1),
            ),
            COL_FLOOR,
        )
    )

    # Left wall — side only (no far return; far enclosure is in the moving mass)
    out.append(
        (
            Q(
                (xL, FLOOR_Y, FLOOR_Z0),
                (xL, FLOOR_Y, MOVE_Z1),
                (xL, CEIL_Y, MOVE_Z1),
                (xL, CEIL_Y, FLOOR_Z0),
            ),
            COL_WALL,
        )
    )
    # Left wall thickness at far edge (abutment to moving return)
    out.append(
        (
            Q(
                (xL, FLOOR_Y, MOVE_Z1),
                (xL + 0.22, FLOOR_Y, MOVE_Z1),
                (xL + 0.22, CEIL_Y, MOVE_Z1),
                (xL, CEIL_Y, MOVE_Z1),
            ),
            COL_WALL_DEEP,
        )
    )
    # Fixed near ceiling overhead (left + center strip)
    out.append(
        (
            Q(
                (xL, CEIL_Y, FLOOR_Z0),
                (xR * 0.35, CEIL_Y, FLOOR_Z0),
                (xR * 0.35, CEIL_Y, MOVE_Z0 + 0.5),
                (xL, CEIL_Y, MOVE_Z0 + 0.5),
            ),
            COL_CEIL,
        )
    )
    # Near right lower wrap
    out.append(
        (
            Q(
                (xR, FLOOR_Y, FLOOR_Z0),
                (xR, FLOOR_Y, MOVE_Z0),
                (xR, 1.25, MOVE_Z0),
                (xR, 1.25, FLOOR_Z0),
            ),
            COL_WALL,
        )
    )

    px = PIER_X
    out += [
        (
            Q(
                (-px, PIER_Y0, PIER_Z0),
                (px, PIER_Y0, PIER_Z0),
                (px, PIER_Y1, PIER_Z0),
                (-px, PIER_Y1, PIER_Z0),
            ),
            COL_PIER,
        ),
        (
            Q(
                (-px, PIER_Y0, PIER_Z1),
                (-px, PIER_Y1, PIER_Z1),
                (px, PIER_Y1, PIER_Z1),
                (px, PIER_Y0, PIER_Z1),
            ),
            COL_PIER,
        ),
        (
            Q(
                (-px, PIER_Y0, PIER_Z0),
                (-px, PIER_Y0, PIER_Z1),
                (-px, PIER_Y1, PIER_Z1),
                (-px, PIER_Y1, PIER_Z0),
            ),
            COL_PIER_SIDE,
        ),
        (
            Q(
                (px, PIER_Y0, PIER_Z0),
                (px, PIER_Y1, PIER_Z0),
                (px, PIER_Y1, PIER_Z1),
                (px, PIER_Y0, PIER_Z1),
            ),
            COL_PIER_SIDE,
        ),
        (
            Q(
                (-px, PIER_Y1, PIER_Z0),
                (px, PIER_Y1, PIER_Z0),
                (px, PIER_Y1, PIER_Z1),
                (-px, PIER_Y1, PIER_Z1),
            ),
            COL_PIER,
        ),
    ]
    return out


def campaign_quads():
    x0, x1 = CAMP_X0, CAMP_X1
    y0, y1 = CAMP_Y0, CAMP_Y1
    z0, z1 = CAMP_Z0, CAMP_Z1
    zm = z0 + 0.42 * (z1 - z0)
    return [
        (
            Q((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)),
            COL_CAMP_FLOOR,
        ),
        (
            Q((x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)),
            COL_CAMP_REAR,
        ),
        (
            Q((x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)),
            COL_CAMP_SIDE,
        ),
        (
            Q((x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)),
            COL_CAMP_SIDE,
        ),
        (
            Q((x0, y1, z0), (x0, y1, z1), (x1, y1, z1), (x1, y1, z0)),
            COL_CAMP_CEIL,
        ),
        # Mid-depth side buttresses — depth continuity
        (
            Q((x0, y0, zm), (x0 + 0.55, y0, zm), (x0 + 0.55, y1 * 0.85, zm), (x0, y1 * 0.85, zm)),
            tuple(max(0, c - 12) for c in COL_CAMP_SIDE),
        ),
        (
            Q((x1 - 0.55, y0, zm), (x1, y0, zm), (x1, y1 * 0.85, zm), (x1 - 0.55, y1 * 0.85, zm)),
            tuple(max(0, c - 12) for c in COL_CAMP_SIDE),
        ),
    ]


def moving_quads(angle_deg: float):
    """
    ONE rigid assembly: right wall + ceiling + FULL-WIDTH far structural return.
    Rotation only about +Z through pier.
    """
    a = deg(angle_deg)
    pivot = AXIS.copy()
    z0, z1 = MOVE_Z0, MOVE_Z1
    xw = ROOM_X
    xL = -ROOM_X
    xi = PIER_X + 0.04
    yc = CEIL_Y

    def R(pts):
        return rot_z(pts, a, pivot)

    out = []

    # Right wall
    out.append(
        (
            R(Q((xw, FLOOR_Y + 0.02, z0), (xw, FLOOR_Y + 0.02, z1), (xw, yc, z1), (xw, yc, z0))),
            COL_MOVE_WALL,
        )
    )
    out.append(
        (
            R(
                Q(
                    (xw + SLAB, FLOOR_Y + 0.02, z0),
                    (xw + SLAB, yc, z0),
                    (xw + SLAB, yc, z1),
                    (xw + SLAB, FLOOR_Y + 0.02, z1),
                )
            ),
            COL_MOVE_WALL_OUT,
        )
    )
    out.append(
        (
            R(
                Q(
                    (xw, FLOOR_Y + 0.02, z0),
                    (xw + SLAB, FLOOR_Y + 0.02, z0),
                    (xw + SLAB, FLOOR_Y + 0.02, z1),
                    (xw, FLOOR_Y + 0.02, z1),
                )
            ),
            COL_MOVE_EDGE,
        )
    )

    # Ceiling from left abutment to right wall (attached)
    out.append(
        (
            R(Q((xL + 0.22, yc, z0), (xw, yc, z0), (xw, yc, z1), (xL + 0.22, yc, z1))),
            COL_MOVE_CEIL,
        )
    )
    out.append(
        (
            R(
                Q(
                    (xL + 0.22, yc + SLAB * 0.55, z0),
                    (xL + 0.22, yc + SLAB * 0.55, z1),
                    (xw + SLAB, yc + SLAB * 0.55, z1),
                    (xw + SLAB, yc + SLAB * 0.55, z0),
                )
            ),
            COL_MOVE_CEIL,
        )
    )

    # FULL-WIDTH far structural return — closes dream room; rolls with L
    out.append(
        (
            R(Q((xL + 0.22, FLOOR_Y + 0.02, z1), (xw, FLOOR_Y + 0.02, z1), (xw, yc, z1), (xL + 0.22, yc, z1))),
            COL_MOVE_RETURN,
        )
    )
    out.append(
        (
            R(
                Q(
                    (xL + 0.22, FLOOR_Y + 0.02, z1 + SLAB * 0.45),
                    (xL + 0.22, yc + SLAB * 0.55, z1 + SLAB * 0.45),
                    (xw + SLAB, yc + SLAB * 0.55, z1 + SLAB * 0.45),
                    (xw + SLAB, FLOOR_Y + 0.02, z1 + SLAB * 0.45),
                )
            ),
            COL_MOVE_EDGE,
        )
    )
    # Pier abutment webs (left + right of pier on the return)
    out.append(
        (
            R(
                Q(
                    (-PIER_X, FLOOR_Y + 0.02, z1),
                    (-PIER_X, FLOOR_Y + 0.02, z1 + SLAB * 0.45),
                    (-PIER_X, yc, z1 + SLAB * 0.45),
                    (-PIER_X, yc, z1),
                )
            ),
            COL_MOVE_EDGE,
        )
    )
    out.append(
        (
            R(
                Q(
                    (PIER_X, FLOOR_Y + 0.02, z1),
                    (PIER_X, yc, z1),
                    (PIER_X, yc, z1 + SLAB * 0.45),
                    (PIER_X, FLOOR_Y + 0.02, z1 + SLAB * 0.45),
                )
            ),
            COL_MOVE_EDGE,
        )
    )

    # Near-end volumetric return of wall
    out.append(
        (
            R(
                Q(
                    (xw, 0.4, z0),
                    (xw, yc, z0),
                    (xw + SLAB, yc + SLAB * 0.55, z0),
                    (xw + SLAB, 0.4, z0),
                )
            ),
            COL_MOVE_EDGE,
        )
    )
    # Structural web at axis height
    out.append(
        (
            R(Q((xi, AXIS[1], z0), (xw, AXIS[1], z0), (xw, AXIS[1], z1), (xi, AXIS[1], z1))),
            COL_MOVE_WALL_OUT,
        )
    )
    return out


def render_frame(angle_deg: float) -> Image.Image:
    img = np.zeros((H, W, 3), dtype=np.uint8)
    img[:, :] = COL_BG
    zbuf = np.full((H, W), 1e9, dtype=np.float64)
    for corners, color in campaign_quads():
        draw_quad_zb(img, zbuf, corners, color)
    for corners, color in fixed_quads():
        draw_quad_zb(img, zbuf, corners, color)
    for corners, color in moving_quads(angle_deg):
        draw_quad_zb(img, zbuf, corners, color)
    return Image.fromarray(img, mode="RGB")


# ---------------------------------------------------------------------------
# Diagrams
# ---------------------------------------------------------------------------

def _font(size: int):
    for name in (
        "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/Library/Fonts/Arial.ttf",
    ):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def make_plan_diagram() -> Image.Image:
    dw, dh = 1400, 900
    im = Image.new("RGB", (dw, dh), COL_DIAG_BG)
    dr = ImageDraw.Draw(im)
    font, font_s, font_b = _font(22), _font(16), _font(28)

    def map_xz(x, z):
        return 700 + x * 155, 740 - (z + 2.6) * 88

    camp = [
        map_xz(CAMP_X0, CAMP_Z0),
        map_xz(CAMP_X1, CAMP_Z0),
        map_xz(CAMP_X1, CAMP_Z1),
        map_xz(CAMP_X0, CAMP_Z1),
    ]
    dr.polygon(camp, fill=(230, 215, 185), outline=COL_DIAG_CAMP)
    dr.text(
        (map_xz(-1.7, 5.2)[0], map_xz(-1.7, 5.2)[1]),
        "campaign volume\n(depth beyond turn)",
        fill=COL_DIAG_CAMP,
        font=font_s,
    )

    fl = [
        map_xz(-ROOM_X, FLOOR_Z0),
        map_xz(ROOM_X, FLOOR_Z0),
        map_xz(ROOM_X, FLOOR_Z1),
        map_xz(-ROOM_X, FLOOR_Z1),
    ]
    dr.polygon(fl, fill=(200, 215, 230), outline=COL_DIAG_FIXED)
    dr.line([map_xz(-ROOM_X, FLOOR_Z0), map_xz(-ROOM_X, MOVE_Z1)], fill=COL_DIAG_FIXED, width=7)

    pier = [
        map_xz(-PIER_X, PIER_Z0),
        map_xz(PIER_X, PIER_Z0),
        map_xz(PIER_X, PIER_Z1),
        map_xz(-PIER_X, PIER_Z1),
    ]
    dr.polygon(pier, fill=(55, 55, 60), outline=COL_DIAG_INK)

    a0, a1 = map_xz(0, FLOOR_Z0), map_xz(0, CAMP_Z1)
    dr.line([a0, a1], fill=COL_DIAG_AXIS, width=3)
    dr.polygon([a1, (a1[0] - 8, a1[1] + 16), (a1[0] + 8, a1[1] + 16)], fill=COL_DIAG_AXIS)
    dr.text((a1[0] + 12, a1[1] - 10), "+Z depth axis\n(= rotation axis)", fill=COL_DIAG_AXIS, font=font_s)

    move = [
        map_xz(0.0, MOVE_Z0),
        map_xz(ROOM_X + SLAB, MOVE_Z0),
        map_xz(ROOM_X + SLAB, MOVE_Z1),
        map_xz(0.0, MOVE_Z1),
    ]
    dr.polygon(move, fill=(235, 190, 170), outline=COL_DIAG_MOVE)
    dr.text(
        (map_xz(0.5, 2.0)[0], map_xz(0.5, 2.0)[1]),
        "ROTATING MASS\nwall + ceiling +\nfar return\n(roll about +Z)",
        fill=COL_DIAG_MOVE,
        font=font_s,
    )

    cx, cy = map_xz(0, CAM[2])
    dr.ellipse([cx - 10, cy - 10, cx + 10, cy + 10], fill=COL_DIAG_INK)
    dr.line([(cx, cy), map_xz(0, MOVE_Z0)], fill=COL_DIAG_INK, width=2)
    dr.text((cx + 14, cy - 6), "camera (locked)", fill=COL_DIAG_INK, font=font_s)

    dr.text((40, 28), "FOLD-PLAN-DIAGRAM — top-down (X / Z)", fill=COL_DIAG_INK, font=font_b)
    dr.text((40, 70), "Fixed: near/continuing floor, left surround, pier core", fill=COL_DIAG_FIXED, font=font)
    dr.text((40, 100), "Moves: one rigid assembly — rotation only about +Z through pier", fill=COL_DIAG_MOVE, font=font)
    dr.text((40, 130), "Campaign: spatial depth beyond far return, exposed by reorientation", fill=COL_DIAG_CAMP, font=font)
    return im


def make_elevation_diagram() -> Image.Image:
    dw, dh = 1400, 900
    im = Image.new("RGB", (dw, dh), COL_DIAG_BG)
    dr = ImageDraw.Draw(im)
    font, font_s, font_b = _font(22), _font(16), _font(28)

    def map_xy(x, y):
        return 700 + x * 175, 730 - y * 195

    # Cool room shell
    dr.rectangle(
        [map_xy(-ROOM_X, 0)[0], map_xy(0, CEIL_Y)[1], map_xy(ROOM_X, 0)[0], map_xy(0, 0)[1]],
        outline=COL_DIAG_FIXED,
        width=2,
    )
    dr.line([map_xy(-ROOM_X, 0), map_xy(ROOM_X, 0)], fill=COL_DIAG_FIXED, width=8)
    dr.line([map_xy(-ROOM_X, 0), map_xy(-ROOM_X, CEIL_Y)], fill=COL_DIAG_FIXED, width=8)
    dr.text((map_xy(-2.2, 0.2)[0], map_xy(-2.2, 0.2)[1]), "fixed floor", fill=COL_DIAG_FIXED, font=font_s)
    dr.text((map_xy(-2.3, 1.6)[0] - 110, map_xy(-2.3, 1.6)[1]), "fixed\nleft wall", fill=COL_DIAG_FIXED, font=font_s)

    pier = [
        map_xy(-PIER_X, PIER_Y0),
        map_xy(PIER_X, PIER_Y0),
        map_xy(PIER_X, PIER_Y1),
        map_xy(-PIER_X, PIER_Y1),
    ]
    dr.polygon(pier, fill=(55, 55, 60), outline=COL_DIAG_INK)
    ax = map_xy(AXIS[0], AXIS[1])
    dr.ellipse([ax[0] - 8, ax[1] - 8, ax[0] + 8, ax[1] + 8], fill=COL_DIAG_AXIS, outline=COL_DIAG_INK)
    dr.text((ax[0] + 14, ax[1] - 8), "axis (+Z)\nthrough pier", fill=COL_DIAG_AXIS, font=font_s)

    # L at 0°
    dr.line([map_xy(ROOM_X, 0.02), map_xy(ROOM_X, CEIL_Y)], fill=COL_DIAG_MOVE, width=10)
    dr.line([map_xy(0.0, CEIL_Y), map_xy(ROOM_X, CEIL_Y)], fill=COL_DIAG_MOVE, width=10)
    dr.text((map_xy(1.55, 1.1)[0] + 8, map_xy(1.55, 1.1)[1]), "wall θ=0", fill=COL_DIAG_MOVE, font=font_s)
    dr.text((map_xy(0.4, 2.85)[0], map_xy(0.4, 2.85)[1]), "ceiling θ=0", fill=COL_DIAG_MOVE, font=font_s)

    # Ghost at 70°
    def rxy(x, y):
        p = rot_z(np.array([x, y, 0.0]), deg(70.0), AXIS)
        return map_xy(float(p[0]), float(p[1]))

    dr.line([rxy(ROOM_X, 0.02), rxy(ROOM_X, CEIL_Y)], fill=(220, 140, 110), width=6)
    dr.line([rxy(0.0, CEIL_Y), rxy(ROOM_X, CEIL_Y)], fill=(220, 140, 110), width=6)
    tip = rxy(ROOM_X, CEIL_Y)
    dr.text((tip[0] + 6, tip[1] - 24), "~70° reoriented", fill=COL_DIAG_MOVE, font=font_s)

    for t in range(0, 70, 4):
        p = rot_z(np.array([ROOM_X * 0.9, 0.85, 0.0]), deg(float(t)), AXIS)
        q = rot_z(np.array([ROOM_X * 0.9, 0.85, 0.0]), deg(float(t + 4)), AXIS)
        dr.line(
            [map_xy(float(p[0]), float(p[1])), map_xy(float(q[0]), float(q[1]))],
            fill=COL_DIAG_AXIS,
            width=2,
        )

    cam = map_xy(0.0, CAM[1])
    dr.ellipse([cam[0] - 9, cam[1] - 9, cam[0] + 9, cam[1] + 9], fill=COL_DIAG_INK)
    dr.text((cam[0] - 210, cam[1] - 10), "camera eye ~1.55 m\n(looking +Z, into page)", fill=COL_DIAG_INK, font=font_s)

    dr.text((40, 28), "FOLD-ELEVATION-DIAGRAM — section looking along +Z", fill=COL_DIAG_INK, font=font_b)
    dr.text((40, 70), "Camera inside. Floor + pier fixed. Wall+ceiling+return roll about depth axis.", fill=COL_DIAG_INK, font=font)
    dr.text((40, 100), "Not a picture-plane door hinge — surfaces reorient in the cross-section.", fill=COL_DIAG_INK, font=font)
    return im


def make_contact_sheet(frames: dict) -> Image.Image:
    labels = ["F0", "F1", "F2", "F3", "F4"]
    thumb_w, thumb_h = 520, 334
    pad, label_h = 24, 36
    cw = pad + 5 * (thumb_w + pad)
    ch = pad + thumb_h + label_h + pad
    im = Image.new("RGB", (cw, ch), (32, 34, 38))
    dr = ImageDraw.Draw(im)
    font = _font(20)
    for i, key in enumerate(labels):
        x = pad + i * (thumb_w + pad)
        y = pad
        im.paste(frames[key].resize((thumb_w, thumb_h), Image.Resampling.LANCZOS), (x, y))
        dr.text((x, y + thumb_h + 8), f"{key}  {STATES[key]:.0f}°", fill=(220, 220, 220), font=font)
    return im


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    frames = {}
    for key, angle in STATES.items():
        print(f"render {key} angle={angle}° …")
        im = render_frame(angle)
        im.save(OUT / f"{key}.png", "PNG")
        frames[key] = im
        print(f"  wrote {OUT / f'{key}.png'}")
    make_plan_diagram().save(OUT / "FOLD-PLAN-DIAGRAM.png", "PNG")
    make_elevation_diagram().save(OUT / "FOLD-ELEVATION-DIAGRAM.png", "PNG")
    make_contact_sheet(frames).save(OUT / "FOLD-MECHANISM-V4-CONTACT-SHEET.jpg", "JPEG", quality=92)
    print("diagrams + contact sheet written")


if __name__ == "__main__":
    main()
