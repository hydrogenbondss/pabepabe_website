#!/usr/bin/env python3
"""
Gate 01 mechanism reset — crude deterministic greybox envelope tests.
E1 envelope slide / E2 envelope peel / E3 envelope fold.
Fixed one-point camera looking INTO a room. Rigid quads only.
No Runway, no AI, no photograph. Deliberately ugly.
Regenerate: python3 render_mechanisms.py
"""

from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
W, H = 1280, 800

CAM = np.array([0.0, 1.15, -2.5], dtype=float)
LOOK = np.array([0.0, 1.1, 3.2], dtype=float)
FOCAL = 900.0
NEAR = 0.08

RX0, RX1 = -2.55, 2.55
RY0, RY1 = 0.0, 2.4
RZ_NEAR, RZ_FAR = 0.08, 4.7

CORE_X0, CORE_X1 = -0.2, 0.2
CORE_Z0, CORE_Z1 = 1.6, 2.2
CORE_Y0, CORE_Y1 = RY0, RY1

# Campaign slightly behind shell surfaces to avoid F0 peek-through
CAMP_X0, CAMP_X1 = -2.9, 2.9
CAMP_Y0, CAMP_Y1 = -0.02, 2.42
CAMP_Z0, CAMP_Z1 = 0.15, 5.3

COL_BG = (42, 44, 48)
COL_FLOOR = (104, 108, 114)
COL_CEIL = (130, 134, 140)
COL_WALL_L = (112, 116, 122)
COL_WALL_R = (94, 98, 104)
COL_BACK = (86, 90, 96)
COL_EDGE = (54, 56, 60)
COL_CORE = (70, 74, 80)
COL_CORE_SIDE = (60, 64, 68)
COL_CAMP_FLOOR = (164, 152, 134)
COL_CAMP_CEIL = (176, 164, 146)
COL_CAMP_REAR = (152, 140, 124)
COL_CAMP_SIDE = (142, 130, 116)

FRAMES = ["F0", "F1", "F2", "F3", "F4"]
T = {"F0": 0.0, "F1": 0.20, "F2": 0.45, "F3": 0.70, "F4": 1.0}


def shade(rgb, factor: float):
    return tuple(max(0, min(255, int(c * factor))) for c in rgb)


def rot_y(p, ang, pivot):
    c, s = math.cos(ang), math.sin(ang)
    q = np.asarray(p, dtype=float) - pivot
    out = q.copy()
    out[..., 0] = q[..., 0] * c + q[..., 2] * s
    out[..., 2] = -q[..., 0] * s + q[..., 2] * c
    return out + pivot


def translate(p, dx):
    out = np.asarray(p, dtype=float).copy()
    out[..., 0] += dx
    return out


def camera_basis():
    forward = LOOK - CAM
    forward = forward / np.linalg.norm(forward)
    right = np.cross(forward, np.array([0.0, 1.0, 0.0]))
    right = right / np.linalg.norm(right)
    up = np.cross(right, forward)
    return right, up, forward


RIGHT, UP, FWD = camera_basis()


def project(pts):
    pts = np.asarray(pts, dtype=float)
    rel = pts - CAM
    z = rel @ FWD
    if np.all(z < NEAR):
        return None
    # clip points behind near against their neighbors (simple reject if majority behind)
    if np.sum(z < NEAR) >= len(z) - 1:
        return None
    z_safe = np.maximum(z, NEAR)
    sx = W * 0.5 + FOCAL * ((rel @ RIGHT) / z_safe)
    sy = H * 0.5 - FOCAL * ((rel @ UP) / z_safe)
    return np.stack([sx, sy], axis=-1)


def quad_depth(pts, bias=0.0):
    rel = np.asarray(pts, dtype=float) - CAM
    return float(np.mean(rel @ FWD)) + bias


def q_floor(x0, x1, z0, z1, y=RY0):
    return np.array([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], float)


def q_ceil(x0, x1, z0, z1, y=RY1):
    return np.array([[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]], float)


def q_wall_x(x, y0, y1, z0, z1):
    return np.array([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], float)


def q_wall_z(z, x0, x1, y0, y1):
    return np.array([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], float)


def campaign_faces():
    # bias makes campaign lose depth ties to shell at F0
    return [
        (q_floor(CAMP_X0, CAMP_X1, CAMP_Z0, CAMP_Z1, CAMP_Y0), COL_CAMP_FLOOR, "camp", 0.35),
        (q_ceil(CAMP_X0, CAMP_X1, CAMP_Z0, CAMP_Z1, CAMP_Y1), COL_CAMP_CEIL, "camp", 0.35),
        (q_wall_z(CAMP_Z1, CAMP_X0, CAMP_X1, CAMP_Y0, CAMP_Y1), COL_CAMP_REAR, "camp", 0.35),
        (q_wall_x(CAMP_X0, CAMP_Y0, CAMP_Y1, CAMP_Z0, CAMP_Z1), COL_CAMP_SIDE, "camp", 0.35),
        (q_wall_x(CAMP_X1, CAMP_Y0, CAMP_Y1, CAMP_Z0, CAMP_Z1), shade(COL_CAMP_SIDE, 0.92), "camp", 0.35),
    ]


def core_faces():
    return [
        (q_wall_z(CORE_Z0, CORE_X0, CORE_X1, CORE_Y0, CORE_Y1), COL_CORE, "core", -0.05),
        (q_wall_z(CORE_Z1, CORE_X0, CORE_X1, CORE_Y0, CORE_Y1), COL_CORE_SIDE, "core", -0.05),
        (q_wall_x(CORE_X0, CORE_Y0, CORE_Y1, CORE_Z0, CORE_Z1), COL_CORE_SIDE, "core", -0.05),
        (q_wall_x(CORE_X1, CORE_Y0, CORE_Y1, CORE_Z0, CORE_Z1), shade(COL_CORE, 1.1), "core", -0.05),
        (q_ceil(CORE_X0, CORE_X1, CORE_Z0, CORE_Z1, CORE_Y1), shade(COL_CORE, 1.15), "core", -0.05),
    ]


def shell_room_faces():
    """Open box: floor, ceil, L/R, back. NO front wall facing camera."""
    return [
        (q_floor(RX0, RX1, RZ_NEAR, RZ_FAR), COL_FLOOR, "shell", 0.0),
        (q_ceil(RX0, RX1, RZ_NEAR, RZ_FAR), COL_CEIL, "shell", 0.0),
        (q_wall_x(RX0, RY0, RY1, RZ_NEAR, RZ_FAR), COL_WALL_L, "shell", 0.0),
        (q_wall_x(RX1, RY0, RY1, RZ_NEAR, RZ_FAR), COL_WALL_R, "shell", 0.0),
        (q_wall_z(RZ_FAR, RX0, RX1, RY0, RY1), COL_BACK, "shell", 0.0),
    ]


def draw_poly(draw, pts2d, fill):
    if pts2d is None:
        return
    coords = [(float(p[0]), float(p[1])) for p in pts2d]
    xs = [c[0] for c in coords]
    ys = [c[1] for c in coords]
    if max(xs) < -80 or min(xs) > W + 80 or max(ys) < -80 or min(ys) > H + 80:
        return
    draw.polygon(coords, fill=fill, outline=COL_EDGE)


def render_scene(faces, label: str) -> Image.Image:
    img = Image.new("RGB", (W, H), COL_BG)
    draw = ImageDraw.Draw(img)
    scored = []
    for item in faces:
        pts, col, _tag, bias = item if len(item) == 4 else (*item, 0.0)
        scored.append((quad_depth(pts, bias), pts, col))
    scored.sort(key=lambda t: -t[0])  # far → near
    for _d, pts, col in scored:
        draw_poly(draw, project(pts), col)
    try:
        font = ImageFont.load_default()
    except Exception:
        font = None
    draw.text((18, 14), label, fill=(200, 200, 200), font=font)
    return img


# ---------------------------------------------------------------------------
# E1 — whole shell translates on +X; core fixed
# ---------------------------------------------------------------------------
def e1_faces(t: float):
    dx = t * 3.5  # shell vacates left/center; campaign appears beside core
    faces = []
    faces.extend(campaign_faces())
    for pts, col, tag, bias in shell_room_faces():
        faces.append((translate(pts, dx), col, tag, bias))
    faces.extend(core_faces())
    return faces


# ---------------------------------------------------------------------------
# E2 — ONE rigid U-shell (floor+outer wall+ceil+back) peels about core
# ---------------------------------------------------------------------------
def e2_faces(t: float):
    """
    Shell = everything to the RIGHT of the core, welded:
    floor strip, ceiling strip, right wall, back-right, front-right lip as
    vertical inner face at hinge. Rotates about vertical axis at CORE_X1.
    Left of core at F0 is a FIXED left enclosure (static) so F0 is a coherent
    room; only the right architectural chunk peels. Floor+ceil travel with wall.
    """
    pivot = np.array([CORE_X1, 0.0, (CORE_Z0 + CORE_Z1) * 0.5], float)
    ang = -t * math.radians(58)  # peel outward; keep F4 from swallowing camera

    faces = []
    faces.extend(campaign_faces())

    # Fixed LEFT enclosure (does not peel) — completes F0 room; not a door leaf
    xL0, xL1 = RX0, CORE_X0
    faces.append((q_floor(xL0, xL1, RZ_NEAR, RZ_FAR), COL_FLOOR, "fixedL", 0.0))
    faces.append((q_ceil(xL0, xL1, RZ_NEAR, RZ_FAR), COL_CEIL, "fixedL", 0.0))
    faces.append((q_wall_x(RX0, RY0, RY1, RZ_NEAR, RZ_FAR), COL_WALL_L, "fixedL", 0.0))
    faces.append((q_wall_z(RZ_FAR, xL0, xL1, RY0, RY1), COL_BACK, "fixedL", 0.0))
    faces.append((q_wall_x(CORE_X0, RY0, RY1, RZ_NEAR, RZ_FAR), shade(COL_WALL_L, 0.9), "fixedL", 0.0))

    # Peeling RIGHT U-shell — welded rigid body
    x0, x1 = CORE_X1, RX1
    peel = [
        (q_floor(x0, x1, RZ_NEAR, RZ_FAR), COL_FLOOR),
        (q_ceil(x0, x1, RZ_NEAR, RZ_FAR), COL_CEIL),
        (q_wall_x(RX1, RY0, RY1, RZ_NEAR, RZ_FAR), COL_WALL_R),
        (q_wall_z(RZ_FAR, x0, x1, RY0, RY1), COL_BACK),
        # hinge face (reads thickness / architectural edge while peeling)
        (q_wall_x(CORE_X1, RY0, RY1, RZ_NEAR, RZ_FAR), shade(COL_WALL_R, 1.08)),
        # near end lip on floor/ceil so peel reads as volume not a door slab
        (q_wall_z(RZ_NEAR, x0, x1, RY0, RY0 + 0.12), shade(COL_FLOOR, 0.85)),
        (q_wall_z(RZ_NEAR, x0, x1, RY1 - 0.12, RY1), shade(COL_CEIL, 0.9)),
    ]
    for pts, col in peel:
        faces.append((rot_y(pts, ang, pivot), col, "shell", 0.0))

    faces.extend(core_faces())
    return faces


# ---------------------------------------------------------------------------
# E3 — TWO large planes, ONE crease, fold toward LEFT only (not center book)
# ---------------------------------------------------------------------------
def e3_faces(t: float):
    """
    One architectural surface = 2 monumental vertical planes + matching
    floor/ceil strips, one crease. Both fold toward the LEFT (toward -X).
    Not symmetrical leaves. Not a center split.
    """
    # Crease closer to right so mass collapses left; unequal panel widths
    x_a, x_b, x_c = RX0, -0.15, RX1  # left panel wider; crease off-center
    a = t * math.radians(62)

    faces = []
    faces.extend(campaign_faces())

    def chain(pt, panel_i, z_h):
        # panel 0 hinged at x_a; panel 1 hinged at x_b (after panel0 fold)
        p = np.asarray(pt, dtype=float).copy()
        hinges_x = [x_a, x_b]
        for i in range(panel_i, -1, -1):
            hinge = np.array([hinges_x[i], 0.0, z_h], float)
            p = rot_y(p, a, hinge)
        return p

    # Back wall — two unequal planes
    for i, (xa, xb, col) in enumerate(
        [(x_a, x_b, COL_BACK), (x_b, x_c, shade(COL_BACK, 1.1))]
    ):
        rest = q_wall_z(RZ_FAR, xa, xb, RY0, RY1)
        faces.append((np.array([chain(p, i, RZ_FAR) for p in rest]), col, "shell", 0.0))

    # Floor / ceiling strips — same one-sided fold (architecture, not screen leaf)
    for i, (xa, xb) in enumerate([(x_a, x_b), (x_b, x_c)]):
        fl = q_floor(xa, xb, RZ_NEAR, RZ_FAR)
        faces.append(
            (np.array([chain(p, i, RZ_FAR) for p in fl]), shade(COL_FLOOR, 1.0 - 0.04 * i), "shell", 0.0)
        )
        cl = q_ceil(xa, xb, RZ_NEAR, RZ_FAR)
        faces.append(
            (np.array([chain(p, i, RZ_FAR) for p in cl]), shade(COL_CEIL, 1.0 - 0.04 * i), "shell", 0.0)
        )

    left = q_wall_x(RX0, RY0, RY1, RZ_NEAR, RZ_FAR)
    faces.append((np.array([chain(p, 0, RZ_FAR) for p in left]), COL_WALL_L, "shell", 0.0))
    right = q_wall_x(RX1, RY0, RY1, RZ_NEAR, RZ_FAR)
    faces.append((np.array([chain(p, 1, RZ_FAR) for p in right]), COL_WALL_R, "shell", 0.0))

    faces.extend(core_faces())
    return faces


# ---------------------------------------------------------------------------
# Contact sheet + plan diagram
# ---------------------------------------------------------------------------
def make_contact_sheet(rows, out: Path):
    cell_w, cell_h = 320, 200
    pad, label_h = 8, 22
    img_w = 5 * cell_w + 6 * pad
    img_h = 3 * (cell_h + label_h) + 4 * pad + 28
    sheet = Image.new("RGB", (img_w, img_h), (36, 38, 42))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.load_default()
    except Exception:
        font = None
    draw.text((pad, 6), "GATE-01 MECHANISM RESET — E1 / E2 / E3", fill=(190, 190, 190), font=font)
    y = 28 + pad
    for row_label, paths in rows:
        x = pad
        for i, p in enumerate(paths):
            im = Image.open(p).convert("RGB").resize((cell_w, cell_h), Image.Resampling.BILINEAR)
            sheet.paste(im, (x, y))
            draw.text((x + 4, y + cell_h + 4), f"{row_label} {FRAMES[i]}", fill=(170, 170, 170), font=font)
            x += cell_w + pad
        y += cell_h + label_h + pad
    sheet.save(out, quality=92)


def make_plan_diagram(out: Path):
    img = Image.new("RGB", (1200, 720), (40, 42, 46))
    draw = ImageDraw.Draw(img)
    try:
        font = ImageFont.load_default()
    except Exception:
        font = None

    def legend(x, y):
        for i, (c, lab) in enumerate(
            [((110, 114, 120), "moving envelope"), (COL_CORE, "fixed core"), (COL_CAMP_FLOOR, "campaign volume")]
        ):
            yy = y + i * 20
            draw.rectangle([x, yy, x + 16, yy + 12], fill=c, outline=COL_EDGE)
            draw.text((x + 22, yy), lab, fill=(180, 180, 180), font=font)

    def box(x0, y0, title):
        draw.rectangle([x0, y0, x0 + 360, y0 + 480], outline=(90, 90, 96), fill=(50, 52, 56))
        draw.text((x0 + 12, y0 + 10), title, fill=(210, 210, 210), font=font)

    box(40, 50, "E1 ENVELOPE SLIDE")
    ox, oy = 70, 100
    draw.rectangle([ox, oy, ox + 280, oy + 200], fill=COL_CAMP_FLOOR, outline=COL_EDGE)
    draw.rectangle([ox + 40, oy + 30, ox + 240, oy + 170], fill=(110, 114, 120), outline=COL_EDGE)
    draw.rectangle([ox + 130, oy + 70, ox + 150, oy + 120], fill=COL_CORE, outline=COL_EDGE)
    draw.line([(ox + 80, oy + 230), (ox + 230, oy + 230)], fill=(220, 220, 220), width=2)
    draw.polygon([(ox + 230, oy + 230), (ox + 218, oy + 224), (ox + 218, oy + 236)], fill=(220, 220, 220))
    draw.text((ox + 100, oy + 242), "translate +X", fill=(200, 200, 200), font=font)
    draw.text((ox + 20, oy + 270), "floor+walls+ceil+back one body", fill=(160, 160, 160), font=font)
    legend(ox + 20, oy + 310)
    draw.polygon([(ox + 140, oy + 390), (ox + 124, oy + 420), (ox + 156, oy + 420)], outline=(180, 180, 180))
    draw.text((ox + 118, oy + 428), "camera", fill=(150, 150, 150), font=font)

    box(420, 50, "E2 ENVELOPE PEEL")
    ox, oy = 450, 100
    draw.rectangle([ox, oy, ox + 280, oy + 200], fill=COL_CAMP_FLOOR, outline=COL_EDGE)
    draw.rectangle([ox + 40, oy + 30, ox + 130, oy + 170], fill=(100, 104, 110), outline=COL_EDGE)
    draw.rectangle([ox + 150, oy + 30, ox + 250, oy + 170], fill=(110, 114, 120), outline=COL_EDGE)
    draw.rectangle([ox + 130, oy + 70, ox + 150, oy + 120], fill=COL_CORE, outline=COL_EDGE)
    draw.arc([ox + 90, oy + 20, ox + 270, oy + 200], start=260, end=25, fill=(220, 220, 220), width=2)
    draw.text((ox + 60, oy + 242), "rotate right U about core", fill=(200, 200, 200), font=font)
    draw.text((ox + 20, oy + 270), "floor+wall+ceil welded peel", fill=(160, 160, 160), font=font)
    legend(ox + 20, oy + 310)
    draw.polygon([(ox + 140, oy + 390), (ox + 124, oy + 420), (ox + 156, oy + 420)], outline=(180, 180, 180))
    draw.text((ox + 118, oy + 428), "camera", fill=(150, 150, 150), font=font)

    box(800, 50, "E3 ENVELOPE FOLD")
    ox, oy = 830, 100
    draw.rectangle([ox, oy, ox + 280, oy + 200], fill=COL_CAMP_FLOOR, outline=COL_EDGE)
    draw.rectangle([ox + 40, oy + 40, ox + 140, oy + 160], fill=(100, 104, 110), outline=COL_EDGE)
    draw.rectangle([ox + 140, oy + 40, ox + 230, oy + 160], fill=(120, 124, 130), outline=COL_EDGE)
    draw.rectangle([ox + 55, oy + 70, ox + 75, oy + 120], fill=COL_CORE, outline=COL_EDGE)
    draw.line([(ox + 220, oy + 230), (ox + 70, oy + 230)], fill=(220, 220, 220), width=2)
    draw.polygon([(ox + 70, oy + 230), (ox + 82, oy + 224), (ox + 82, oy + 236)], fill=(220, 220, 220))
    draw.text((ox + 70, oy + 242), "one crease, fold LEFT", fill=(200, 200, 200), font=font)
    draw.text((ox + 20, oy + 270), "unequal planes, not center book", fill=(160, 160, 160), font=font)
    legend(ox + 20, oy + 310)
    draw.polygon([(ox + 140, oy + 390), (ox + 124, oy + 420), (ox + 156, oy + 420)], outline=(180, 180, 180))
    draw.text((ox + 118, oy + 428), "camera", fill=(150, 150, 150), font=font)

    draw.text((40, 16), "MECHANISM RESET — PLAN DIAGRAM (top-down)", fill=(210, 210, 210), font=font)
    draw.text((40, 560), "Camera: fixed one-point into room. Locked all frames. No dolly / orbit.", fill=(170, 170, 170), font=font)
    draw.text((40, 580), "Hypothesis: Dream World is a moving architectural envelope. No central doorway.", fill=(170, 170, 170), font=font)
    img.save(out, quality=92)


def save_sequence(name, face_fn, out_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    paths = []
    for fr in FRAMES:
        img = render_scene(face_fn(T[fr]), f"{name} {fr}")
        p = out_dir / f"{fr}.png"
        img.save(p)
        paths.append(p)
        print("wrote", p)
    return paths


def main():
    e1 = save_sequence("E1", e1_faces, ROOT / "E1-envelope-slide")
    e2 = save_sequence("E2", e2_faces, ROOT / "E2-envelope-peel")
    e3 = save_sequence("E3", e3_faces, ROOT / "E3-envelope-fold")
    make_contact_sheet(
        [("E1", e1), ("E2", e2), ("E3", e3)],
        ROOT / "GATE-01-MECHANISM-RESET-CONTACT-SHEET.jpg",
    )
    print("wrote contact sheet")
    make_plan_diagram(ROOT / "MECHANISM-RESET-PLAN-DIAGRAM.jpg")
    print("wrote plan diagram")


if __name__ == "__main__":
    main()
