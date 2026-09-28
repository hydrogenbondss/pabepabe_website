#!/usr/bin/env python3
"""
Gate 01 fold-mechanism v2 — deterministic 2.5D rigid-plane test.
No Runway, no generative models. Pillow + NumPy + OpenCV perspective warp only.
"""

from __future__ import annotations

import math
import shutil
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths / constants
# ---------------------------------------------------------------------------

HERE = Path(__file__).resolve().parent
SOURCE = (
    HERE.parent / "round-3" / "A2-3" / "gate01-round3-A2-3-01.png"
).resolve()

# Hinge through the pier mass at the stepped stone-to-plaster join.
# First render at x=1460 sat on the plaster recess and read too much like a
# door leaf beside a stationary pier. One correction: pull hinge left into the
# lit stone face so masonry texture rides on BOTH halves.
# Left of hinge: left room + majority of stone pier. Right of hinge: stone
# strip at the join + plaster recess + right wall/floor/ceiling.
HINGE_X = 1395

# Moving half = RIGHT columns [HINGE_X : W] — substantial wall+floor+pier stone.
MOVE_RIGHT = True

ANGLES = {
    "F1": 6.0,
    "F2": 25.0,
    "F3": 60.0,
    "F4": 85.0,
}

# Focal length in pixels (locked camera). Architectural wide feel.
FOCAL = 2400.0

# Physical sheet thickness in "world" pixels for the visible side face at hinge.
SHEET_THICKNESS = 22.0


def load_source() -> Image.Image:
    if not SOURCE.is_file():
        raise FileNotFoundError(f"Source still missing: {SOURCE}")
    return Image.open(SOURCE).convert("RGB")


def project(x: float, y: float, hinge_x: float, cy: float, theta_rad: float, f: float):
    """Map a point on the frontal sheet plane through a Y-axis rotation at hinge."""
    dx = x - hinge_x
    x3 = dx * math.cos(theta_rad)
    z3 = dx * math.sin(theta_rad)
    denom = f + z3
    if abs(denom) < 1e-6:
        denom = 1e-6
    u = hinge_x + f * x3 / denom
    v = cy + f * (y - cy) / denom
    return u, v


def moving_quad(w: int, h: int, hinge_x: int, theta_deg: float, f: float):
    """Destination quad for the moving half after rotation into +z (into scene)."""
    cy = h * 0.5
    theta = math.radians(theta_deg)
    if MOVE_RIGHT:
        src = np.float32(
            [[hinge_x, 0], [w - 1, 0], [w - 1, h - 1], [hinge_x, h - 1]]
        )
        corners = [(hinge_x, 0), (w - 1, 0), (w - 1, h - 1), (hinge_x, h - 1)]
    else:
        src = np.float32([[0, 0], [hinge_x, 0], [hinge_x, h - 1], [0, h - 1]])
        corners = [(0, 0), (hinge_x, 0), (hinge_x, h - 1), (0, h - 1)]

    dst = []
    for x, y in corners:
        u, v = project(x, y, hinge_x, cy, theta, f)
        dst.append([u, v])
    return src, np.float32(dst)


def sample_edge_color(arr: np.ndarray, hinge_x: int) -> tuple[int, int, int]:
    """Matte stone/plaster tone from the pier seam — not black."""
    h, w = arr.shape[:2]
    xs = np.clip(np.arange(hinge_x - 6, hinge_x + 7), 0, w - 1)
    ys = np.arange(h // 4, 3 * h // 4)
    patch = arr[np.ix_(ys, xs)].astype(np.float32)
    mean = patch.reshape(-1, 3).mean(axis=0)
    # Bias slightly warmer / lighter so the edge reads as material, not void.
    mean = np.clip(mean * 0.85 + np.array([28, 24, 18], dtype=np.float32), 40, 200)
    return tuple(int(c) for c in mean)


def draw_campaign_volume(w: int, h: int) -> Image.Image:
    """
    Matte campaign volume in 3D-ish perspective behind the sheet.
    Floor + rear vertical + side planes. Warm daylight stone / pale grey-beige.
    Deeper recession than a frontal card so it does not fill a hole like a doorway.
    NOT a white card. No products / sky / fog / glow.
    """
    img = Image.new("RGB", (w, h), (108, 102, 92))
    draw = ImageDraw.Draw(img)

    # Push the rear plane deeper / narrower so depth is measurable, not a flat fill.
    rear_top = int(h * 0.34)
    rear_bot = int(h * 0.58)
    rear_left = int(w * 0.38)
    rear_right = int(w * 0.58)
    vp_x = (rear_left + rear_right) // 2

    # FLOOR plane (strong recession)
    floor = [
        (0, h - 1),
        (w - 1, h - 1),
        (rear_right, rear_bot),
        (rear_left, rear_bot),
    ]
    draw.polygon(floor, fill=(142, 132, 116))

    for t in (0.2, 0.38, 0.55, 0.7, 0.84):
        y = int((1 - t) * (h - 1) + t * rear_bot)
        x0 = int((1 - t) * 0 + t * rear_left)
        x1 = int((1 - t) * (w - 1) + t * rear_right)
        tone = int(142 - 18 * t)
        draw.line([(x0, y), (x1, y)], fill=(tone, tone - 10, tone - 20), width=2)

    # LEFT side plane (primary depth wall)
    side = [
        (0, int(h * 0.12)),
        (rear_left, rear_top),
        (rear_left, rear_bot),
        (0, h - 1),
    ]
    draw.polygon(side, fill=(124, 116, 102))

    # RIGHT side plane
    side_r = [
        (w - 1, int(h * 0.14)),
        (rear_right, rear_top),
        (rear_right, rear_bot),
        (w - 1, h - 1),
    ]
    draw.polygon(side_r, fill=(130, 122, 108))

    # Ceiling
    ceil = [
        (0, 0),
        (w - 1, 0),
        (rear_right, rear_top),
        (rear_left, rear_top),
    ]
    draw.polygon(ceil, fill=(100, 96, 88))

    # REAR vertical plane (smaller, deeper — not a bright doorway card)
    rear = [
        (rear_left, rear_top),
        (rear_right, rear_top),
        (rear_right, rear_bot),
        (rear_left, rear_bot),
    ]
    draw.polygon(rear, fill=(158, 148, 132))

    rear_arr = np.array(img)
    for x in range(rear_left, rear_right):
        shade = 0.92 - 0.06 * abs(x - vp_x) / max((rear_right - rear_left) / 2, 1)
        rear_arr[rear_top:rear_bot, x] = np.clip(
            rear_arr[rear_top:rear_bot, x].astype(np.float32) * shade, 0, 255
        ).astype(np.uint8)
    img = Image.fromarray(rear_arr)
    draw = ImageDraw.Draw(img)

    edge = (88, 82, 72)
    draw.line([(rear_left, rear_top), (rear_left, rear_bot)], fill=edge, width=2)
    draw.line([(rear_right, rear_top), (rear_right, rear_bot)], fill=edge, width=2)
    draw.line([(rear_left, rear_bot), (rear_right, rear_bot)], fill=edge, width=2)
    draw.line([(rear_left, rear_top), (rear_right, rear_top)], fill=edge, width=2)
    draw.line([(0, h - 1), (rear_left, rear_bot)], fill=edge, width=1)
    draw.line([(w - 1, h - 1), (rear_right, rear_bot)], fill=edge, width=1)
    draw.line([(0, int(h * 0.12)), (rear_left, rear_top)], fill=edge, width=1)
    draw.line([(w - 1, int(h * 0.14)), (rear_right, rear_top)], fill=edge, width=1)

    return img


def warp_moving_half(
    photo: Image.Image, hinge_x: int, theta_deg: float, f: float
) -> Image.Image:
    """Perspective-correct warp of the moving half onto the rotated plane."""
    w, h = photo.size
    arr = np.array(photo)
    src, dst = moving_quad(w, h, hinge_x, theta_deg, f)
    M = cv2.getPerspectiveTransform(src, dst)

    # Isolate moving texture
    tex = arr.copy()
    if MOVE_RIGHT:
        tex[:, :hinge_x] = 0
    else:
        tex[:, hinge_x:] = 0

    warped = cv2.warpPerspective(
        tex,
        M,
        (w, h),
        flags=cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_CONSTANT,
        borderValue=(0, 0, 0),
    )

    # Mask of valid warped pixels (non-black from warp of textured region)
    mask_src = np.zeros((h, w), dtype=np.uint8)
    if MOVE_RIGHT:
        mask_src[:, hinge_x:] = 255
    else:
        mask_src[:, :hinge_x] = 255
    mask = cv2.warpPerspective(
        mask_src,
        M,
        (w, h),
        flags=cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_CONSTANT,
        borderValue=0,
    )
    return Image.fromarray(warped), Image.fromarray(mask)


def draw_hinge_edge_face(
    canvas: Image.Image,
    hinge_x: int,
    theta_deg: float,
    f: float,
    edge_rgb: tuple[int, int, int],
) -> None:
    """
    Thin physical side-face of the sheet at the hinge cut.
    Visible as matte stone/plaster tone once the plane turns — never a black crack.
    """
    w, h = canvas.size
    cy = h * 0.5
    theta = math.radians(theta_deg)
    if theta_deg < 0.5:
        return

    # Front of cut (on image plane at hinge) and back of cut (thickness into +z
    # after rotation of the moving half's near edge).
    # Approximate: edge face spans from hinge along the rotated plane normal.
    # Width on screen ≈ thickness * sin(theta) projected.
    draw = ImageDraw.Draw(canvas)

    # Four corners of a thin vertical rectangle representing the sheet edge.
    # Outer (viewer-facing) edge sits just off the hinge toward the moving side
    # after rotation of a near-hinge column at dx = SHEET_THICKNESS.
    dx = SHEET_THICKNESS
    # Point A: hinge line on original plane (fixed cut)
    # Point B: near-hinge point on moving plane after rotation
    b_top = project(hinge_x + (dx if MOVE_RIGHT else -dx), 0, hinge_x, cy, theta, f)
    b_bot = project(
        hinge_x + (dx if MOVE_RIGHT else -dx), h - 1, hinge_x, cy, theta, f
    )
    a_top = (float(hinge_x), 0.0)
    a_bot = (float(hinge_x), float(h - 1))

    # Only draw if there is a measurable separation
    sep = abs(b_top[0] - a_top[0])
    if sep < 0.75:
        return

    quad = [a_top, b_top, b_bot, a_bot]
    # Darken slightly with angle so it reads as a side face, still not black
    shade = max(0.55, 1.0 - 0.35 * (theta_deg / 90.0))
    face = tuple(max(36, min(210, int(c * shade))) for c in edge_rgb)
    draw.polygon(quad, fill=face)


def render_frame(
    photo: Image.Image,
    volume: Image.Image,
    hinge_x: int,
    theta_deg: float,
    f: float,
    edge_rgb: tuple[int, int, int],
) -> Image.Image:
    w, h = photo.size
    # 1) Campaign volume first (behind everything)
    canvas = volume.copy()

    if theta_deg <= 0.01:
        return photo.copy()

    # 2) Fixed architectural half — unwarped paste
    fixed = photo.copy()
    if MOVE_RIGHT:
        # keep left, clear right
        fixed_arr = np.array(fixed)
        vol_arr = np.array(canvas)
        out = vol_arr.copy()
        out[:, :hinge_x] = fixed_arr[:, :hinge_x]
        canvas = Image.fromarray(out)
    else:
        fixed_arr = np.array(fixed)
        vol_arr = np.array(canvas)
        out = vol_arr.copy()
        out[:, hinge_x:] = fixed_arr[:, hinge_x:]
        canvas = Image.fromarray(out)

    # 3) Hinge edge face (between fixed and moving)
    draw_hinge_edge_face(canvas, hinge_x, theta_deg, f, edge_rgb)

    # 4) Moving half — rigid perspective quad warp
    warped, mask = warp_moving_half(photo, hinge_x, theta_deg, f)
    base = np.array(canvas).astype(np.float32)
    overlay = np.array(warped).astype(np.float32)
    m = np.array(mask).astype(np.float32) / 255.0
    if m.ndim == 2:
        m = m[..., None]
    composed = base * (1.0 - m) + overlay * m
    return Image.fromarray(composed.astype(np.uint8))


def make_plan_diagram(w: int = 1600, h: int = 1000) -> Image.Image:
    """Top-down technical diagram — labels and arrows only, not a design asset."""
    img = Image.new("RGB", (w, h), (245, 243, 238))
    draw = ImageDraw.Draw(img)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 22)
        font_sm = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 18)
        font_title = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 28)
    except OSError:
        font = ImageFont.load_default()
        font_sm = font
        font_title = font

    draw.text((40, 30), "FOLD-PLAN-DIAGRAM — top-down (mechanism test)", fill=(30, 30, 30), font=font_title)

    # Sheet as two rectangles sharing hinge
    sheet_y0, sheet_y1 = 180, 420
    hinge_x = 700
    fixed_x0, fixed_x1 = 120, hinge_x
    move_x0, move_x1 = hinge_x, 1280

    # Fixed half
    draw.rectangle([fixed_x0, sheet_y0, fixed_x1, sheet_y1], outline=(40, 40, 40), width=3, fill=(210, 205, 195))
    draw.text((fixed_x0 + 40, sheet_y0 + 90), "FIXED architectural half", fill=(20, 20, 20), font=font)
    draw.text((fixed_x0 + 40, sheet_y0 + 120), "(photo texture, unwarped)", fill=(60, 60, 60), font=font_sm)

    # Moving half (shown slightly rotated in plan — open angle)
    # Draw as parallelogram suggesting rotation
    open_pts = [
        (hinge_x, sheet_y0),
        (hinge_x + 380, sheet_y0 - 80),
        (hinge_x + 380, sheet_y1 - 80),
        (hinge_x, sheet_y1),
    ]
    draw.polygon(open_pts, outline=(40, 40, 40), fill=(190, 185, 175))
    draw.line(open_pts + [open_pts[0]], fill=(40, 40, 40), width=3)
    draw.text((hinge_x + 60, sheet_y0 + 40), "MOVING architectural half", fill=(20, 20, 20), font=font)
    draw.text((hinge_x + 60, sheet_y0 + 70), "(photo texture on rigid plane)", fill=(60, 60, 60), font=font_sm)

    # Hinge / pier axis
    draw.line([(hinge_x, sheet_y0 - 40), (hinge_x, sheet_y1 + 40)], fill=(160, 60, 40), width=4)
    draw.ellipse([hinge_x - 8, (sheet_y0 + sheet_y1) // 2 - 8, hinge_x + 8, (sheet_y0 + sheet_y1) // 2 + 8], fill=(160, 60, 40))
    draw.text((hinge_x - 70, sheet_y1 + 50), "pier / hinge axis", fill=(160, 60, 40), font=font)

    # Rotation arrow
    draw.arc([hinge_x - 30, sheet_y0 - 100, hinge_x + 160, sheet_y0 + 40], start=200, end=340, fill=(20, 80, 140), width=3)
    draw.polygon(
        [(hinge_x + 150, sheet_y0 - 70), (hinge_x + 175, sheet_y0 - 55), (hinge_x + 145, sheet_y0 - 45)],
        fill=(20, 80, 140),
    )
    draw.text((hinge_x + 180, sheet_y0 - 90), "rotation (into depth)", fill=(20, 80, 140), font=font)

    # Campaign volume behind sheet
    vol = [
        (200, 520),
        (1200, 520),
        (1100, 860),
        (300, 860),
    ]
    draw.polygon(vol, outline=(90, 80, 60), width=3, fill=(175, 165, 148))
    # Rear plane mark
    draw.line([(350, 700), (1050, 700)], fill=(90, 80, 60), width=2)
    draw.line([(350, 700), (300, 860)], fill=(90, 80, 60), width=2)
    draw.line([(1050, 700), (1100, 860)], fill=(90, 80, 60), width=2)
    draw.text((480, 620), "campaign volume", fill=(40, 35, 25), font=font)
    draw.text((480, 650), "floor (receding) + rear plane + side depth", fill=(60, 55, 45), font=font_sm)

    # Camera note
    draw.text((40, 920), "Camera locked. Sheet = photographed room as two rigid vertical planes.", fill=(50, 50, 50), font=font_sm)
    draw.text((40, 950), f"Hinge pixel x = {HINGE_X} (through pier stone/plaster seam). Moving = RIGHT half.", fill=(50, 50, 50), font=font_sm)

    return img


def make_contact_sheet(frames: dict[str, Image.Image], plan: Image.Image) -> Image.Image:
    """F0–F4 in order plus plan. Labels only, plain."""
    order = ["F0", "F1", "F2", "F3", "F4"]
    thumbs = []
    tw, th = 640, 358
    for name in order:
        im = frames[name].copy()
        im.thumbnail((tw, th), Image.Resampling.LANCZOS)
        labeled = Image.new("RGB", (tw, th + 36), (235, 233, 228))
        labeled.paste(im, (0, 36))
        d = ImageDraw.Draw(labeled)
        try:
            font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 20)
        except OSError:
            font = ImageFont.load_default()
        label = name if name == "F0" else f"{name}  {ANGLES[name]:.0f} deg"
        if name == "F0":
            label = "F0  closed"
        d.text((8, 8), label, fill=(20, 20, 20), font=font)
        thumbs.append(labeled)

    plan_thumb = plan.copy()
    plan_thumb.thumbnail((tw, th), Image.Resampling.LANCZOS)
    plan_cell = Image.new("RGB", (tw, th + 36), (235, 233, 228))
    plan_cell.paste(plan_thumb, ((tw - plan_thumb.width) // 2, 36 + (th - plan_thumb.height) // 2))
    d = ImageDraw.Draw(plan_cell)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 20)
    except OSError:
        font = ImageFont.load_default()
    d.text((8, 8), "PLAN", fill=(20, 20, 20), font=font)
    thumbs.append(plan_cell)

    # 3 x 2 grid
    cols, rows = 3, 2
    pad = 12
    cell_w, cell_h = tw, th + 36
    sheet_w = cols * cell_w + (cols + 1) * pad
    sheet_h = rows * cell_h + (rows + 1) * pad + 40
    sheet = Image.new("RGB", (sheet_w, sheet_h), (220, 218, 212))
    d = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 22)
    except OSError:
        font = ImageFont.load_default()
    d.text((pad, 10), "FOLD-MECHANISM-V2 — contact sheet (mechanism test only)", fill=(20, 20, 20), font=font)

    for i, thumb in enumerate(thumbs):
        r, c = divmod(i, cols)
        x = pad + c * (cell_w + pad)
        y = 40 + pad + r * (cell_h + pad)
        sheet.paste(thumb, (x, y))

    return sheet.convert("RGB")


def main() -> None:
    HERE.mkdir(parents=True, exist_ok=True)
    photo = load_source()
    w, h = photo.size
    print(f"source: {SOURCE}")
    print(f"size: {w}x{h}")
    print(f"hinge_x: {HINGE_X} (through pier stone-to-plaster seam)")
    print(f"moving: {'RIGHT' if MOVE_RIGHT else 'LEFT'} half")
    print(f"focal: {FOCAL}")

    # F0 — byte-identical copy
    f0_path = HERE / "F0.png"
    shutil.copy2(SOURCE, f0_path)
    # Verify
    import subprocess

    r = subprocess.run(["cmp", str(SOURCE), str(f0_path)], capture_output=True)
    if r.returncode != 0:
        raise RuntimeError("F0.png is not byte-identical to source")
    print("F0: byte-identical OK")

    volume = draw_campaign_volume(w, h)
    edge_rgb = sample_edge_color(np.array(photo), HINGE_X)
    print(f"edge face tone RGB{edge_rgb}")

    frames = {"F0": photo}
    for name, angle in ANGLES.items():
        print(f"rendering {name} @ {angle} deg ...")
        frame = render_frame(photo, volume, HINGE_X, angle, FOCAL, edge_rgb)
        assert frame.size == (w, h)
        out = HERE / f"{name}.png"
        frame.save(out, "PNG")
        frames[name] = frame
        print(f"  wrote {out}")

    plan = make_plan_diagram()
    plan_path = HERE / "FOLD-PLAN-DIAGRAM.png"
    plan.save(plan_path, "PNG")
    print(f"wrote {plan_path}")

    contact = make_contact_sheet(frames, plan)
    contact_path = HERE / "FOLD-MECHANISM-V2-CONTACT-SHEET.jpg"
    contact.save(contact_path, "JPEG", quality=92)
    print(f"wrote {contact_path}")

    print("done.")


if __name__ == "__main__":
    main()
