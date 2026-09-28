#!/usr/bin/env python3
"""
Gate 01 fold animatic — greybox mechanics proof (Pillow source).
Blender was not available; this script is the regenerable source.

Rigid architecture only: one rotation about the pier's vertical hinge edge.
No scale, bend, lattice, cloth, wave, morph, portal, or destruction.
"""

from __future__ import annotations

import math
import os
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent
W, H = 1280, 720
FPS = 24

# Colors — flat matte greybox, deliberately ugly
BG = (55, 55, 58)
FLOOR = (95, 95, 98)
WALL_L = (120, 120, 124)
WALL_R = (110, 110, 114)
CEIL = (80, 80, 84)
PIER = (70, 70, 74)
SHEET_WALL = (145, 145, 150)
SHEET_EDGE = (125, 125, 130)
SHEET_FLOOR = (105, 105, 108)
CAMPAIGN = (198, 210, 220)  # pale daylight block
F1_UNIFIED = (130, 130, 134)

# Hinge: right vertical edge of the pier (world XZ)
HX, HZ = 0.0, 4.0
SHEET_WIDTH = 3.0
SHEET_HEIGHT = 3.0
SHEET_THICK = 0.12
FLOOR_FLAP_DEPTH = 2.2


def ease_in_out(t: float) -> float:
    if t <= 0:
        return 0.0
    if t >= 1:
        return 1.0
    return 0.5 - 0.5 * math.cos(math.pi * t)


def rot_y(x: float, z: float, angle: float) -> tuple[float, float]:
    """Rotate (x,z) around hinge (HX, HZ) by angle radians (opens toward camera / -Z)."""
    dx, dz = x - HX, z - HZ
    c, s = math.cos(angle), math.sin(angle)
    # Positive angle swings sheet toward -Z (toward camera) and then -X
    return HX + dx * c + dz * s, HZ - dx * s + dz * c


def project(x: float, y: float, z: float) -> tuple[float, float, float]:
    """Fixed eye-level perspective camera. Returns (sx, sy, depth)."""
    # Offset to the right so the hinge and the opening gap both read;
    # locked for the whole shot (no dolly/orbit).
    cam = (2.6, 1.55, -1.4)
    fx, fy, fz = x - cam[0], y - cam[1], z - cam[2]
    if fz < 0.05:
        fz = 0.05
    fov = 1.05
    sx = W * 0.42 + (fx / fz) * (H * fov)
    sy = H * 0.42 - (fy / fz) * (H * fov)
    return sx, sy, fz


def face(pts, color, faces):
    """pts: list of (x,y,z); append projected polygon with depth."""
    proj = [project(*p) for p in pts]
    depth = sum(p[2] for p in proj) / len(proj)
    faces.append((depth, [(p[0], p[1]) for p in proj], color))


def box_faces(corners, colors, faces, skip=()):
    """
    corners: 8 points in order:
      0: front-bottom-left, 1: front-bottom-right, 2: front-top-right, 3: front-top-left
      4: back-bottom-left,  5: back-bottom-right,  6: back-top-right,  7: back-top-left
    colors: dict face_name -> rgb
    """
    indices = {
        "front": (0, 1, 2, 3),
        "back": (5, 4, 7, 6),
        "left": (4, 0, 3, 7),
        "right": (1, 5, 6, 2),
        "top": (3, 2, 6, 7),
        "bottom": (4, 5, 1, 0),
    }
    for name, idx in indices.items():
        if name in skip:
            continue
        pts = [corners[i] for i in idx]
        face(pts, colors.get(name, colors.get("default", (128, 128, 128))), faces)


def make_box(x0, y0, z0, x1, y1, z1):
    """Axis-aligned box corners."""
    return [
        (x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
        (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1),
    ]


def transform_box(corners, angle):
    out = []
    for x, y, z in corners:
        nx, nz = rot_y(x, z, angle)
        out.append((nx, y, nz))
    return out


def shade(rgb, factor):
    return tuple(max(0, min(255, int(c * factor))) for c in rgb)


def build_scene(angle: float, f1_mode: bool = False) -> Image.Image:
    """
    angle: hinge rotation in radians (0 = closed).
    f1_mode: unify room surface tones to one matte (still closed pose).
    """
    faces = []

    floor_c = F1_UNIFIED if f1_mode else FLOOR
    wall_l_c = F1_UNIFIED if f1_mode else WALL_L
    wall_r_c = F1_UNIFIED if f1_mode else WALL_R
    ceil_c = F1_UNIFIED if f1_mode else CEIL
    pier_c = F1_UNIFIED if f1_mode else PIER
    sheet_w = F1_UNIFIED if f1_mode else SHEET_WALL
    sheet_e = F1_UNIFIED if f1_mode else SHEET_EDGE
    sheet_f = F1_UNIFIED if f1_mode else SHEET_FLOOR

    # --- Static floor slab (stays; room readable) ---
    # Main floor: full passage underfoot, with a notch conceptually under the moving flap
    # Drawn as one slab from x=-2.2..4.5, z=0..7.5
    static_floor = make_box(-2.2, -0.05, 0.0, 4.5, 0.0, 7.5)
    box_faces(
        static_floor,
        {
            "top": floor_c,
            "front": shade(floor_c, 0.85),
            "default": shade(floor_c, 0.75),
        },
        faces,
        skip=("bottom",),
    )

    # --- Static left wall / passage mass ---
    left_wall = make_box(-2.2, 0.0, 0.5, -1.5, 3.2, 7.0)
    box_faces(
        left_wall,
        {
            "right": wall_l_c,
            "front": shade(wall_l_c, 0.9),
            "top": shade(wall_l_c, 0.8),
            "default": shade(wall_l_c, 0.7),
        },
        faces,
        skip=("left", "bottom"),
    )

    # --- Static right rear passage mass (keeps room readable) ---
    right_mass = make_box(3.4, 0.0, 5.5, 4.5, 3.2, 7.2)
    box_faces(
        right_mass,
        {
            "left": wall_r_c,
            "front": shade(wall_r_c, 0.88),
            "default": shade(wall_r_c, 0.72),
        },
        faces,
        skip=("right", "bottom"),
    )

    # Ceiling strip (static, optional mass so volume reads)
    ceiling = make_box(-2.2, 3.15, 0.5, 4.5, 3.35, 7.2)
    box_faces(
        ceiling,
        {"bottom": ceil_c, "front": shade(ceil_c, 0.85), "default": shade(ceil_c, 0.7)},
        faces,
        skip=("top",),
    )

    # --- Campaign world plane BEHIND the closed sheet (pale daylight) ---
    # Always present in the scene; occluded by the sheet when closed.
    # Slightly oversized so the gap reads clearly once the sheet moves aside.
    campaign = make_box(0.15, 0.0, 6.2, 3.05, 3.05, 6.35)
    box_faces(
        campaign,
        {
            "front": CAMPAIGN,
            "left": shade(CAMPAIGN, 0.92),
            "right": shade(CAMPAIGN, 0.9),
            "top": shade(CAMPAIGN, 0.95),
            "default": shade(CAMPAIGN, 0.88),
        },
        faces,
        skip=("back", "bottom"),
    )

    # --- Static pier (vertical box). Hinge = pier's RIGHT vertical edge at (HX, HZ). ---
    # Pier occupies x=-0.85..0.0, z=3.55..4.45
    pier = make_box(-0.85, 0.0, 3.55, 0.0, 3.2, 4.45)
    box_faces(
        pier,
        {
            "front": pier_c,
            "right": shade(pier_c, 1.05),  # hinge face — slightly distinct
            "left": shade(pier_c, 0.85),
            "top": shade(pier_c, 0.9),
            "back": shade(pier_c, 0.8),
            "default": shade(pier_c, 0.75),
        },
        faces,
        skip=("bottom",),
    )

    # --- ONE rigid folding body: wall plane + floor flap, parented, only rot_y ---
    # Closed: wall plane sits in front of campaign, extending +X from hinge.
    # Wall thin in Z, from x=0..SHEET_WIDTH, y=0..SHEET_HEIGHT, z≈HZ
    z_front = HZ - SHEET_THICK * 0.5
    z_back = HZ + SHEET_THICK * 0.5
    sheet_wall_local = make_box(-0.02, 0.0, z_front, SHEET_WIDTH, SHEET_HEIGHT, z_back)
    sheet_wall = transform_box(sheet_wall_local, angle)
    box_faces(
        sheet_wall,
        {
            "front": sheet_w,
            "back": shade(sheet_w, 0.82),
            "right": sheet_e,
            "left": shade(sheet_e, 0.9),  # hinge edge of sheet
            "top": shade(sheet_w, 0.88),
            "default": shade(sheet_w, 0.8),
        },
        faces,
        skip=("bottom",),
    )

    # Floor flap rigidly attached to the sheet's base, extends behind (+Z) when closed
    flap_local = make_box(
        -0.02, 0.0, z_back,
        SHEET_WIDTH, 0.1, z_back + FLOOR_FLAP_DEPTH,
    )
    flap = transform_box(flap_local, angle)
    box_faces(
        flap,
        {
            "top": sheet_f,
            "front": shade(sheet_f, 0.9),
            "right": shade(sheet_f, 0.85),
            "back": shade(sheet_f, 0.8),
            "default": shade(sheet_f, 0.75),
        },
        faces,
        skip=("bottom", "left"),
    )

    # Painter's algorithm: far to near
    faces.sort(key=lambda f: -f[0])

    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)
    for _, poly, color in faces:
        if len(poly) < 3:
            continue
        draw.polygon(poly, fill=color, outline=shade(color, 0.65))

    return img


def state_angles():
    """Exact angles (radians) for F0–F4 stills."""
    return {
        "F0": 0.0,
        "F1": 0.0,  # same pose; f1_mode tone
        "F2": math.radians(2.0),
        "F3": math.radians(48.0),  # mid-open: campaign must start to show in the gap
        "F4": math.radians(85.0),
    }


def render_stills():
    angles = state_angles()
    paths = {}
    for name, ang in angles.items():
        img = build_scene(ang, f1_mode=(name == "F1"))
        path = OUT / f"{name}.png"
        img.save(path, "PNG")
        paths[name] = path
        print(f"wrote {path}")
    return paths


def render_video_frames(tmpdir: Path):
    """
    Timeline (~5.0s @ 24fps = 120 frames):
      0–23   F0 hold (closed)
      24–47  F1 hold (unified tone, still closed)
      48–107 single ease-in-out rotation 0 → 82° (covers F2–F4)
      108–119 final hold at F4
    """
    n0, n1, n_rot, n_hold = 24, 24, 60, 12
    total = n0 + n1 + n_rot + n_hold
    max_ang = math.radians(85.0)
    frame_paths = []

    for i in range(total):
        if i < n0:
            img = build_scene(0.0, f1_mode=False)
        elif i < n0 + n1:
            img = build_scene(0.0, f1_mode=True)
        elif i < n0 + n1 + n_rot:
            t = (i - (n0 + n1)) / (n_rot - 1)
            ang = max_ang * ease_in_out(t)
            img = build_scene(ang, f1_mode=False)
        else:
            img = build_scene(max_ang, f1_mode=False)

        fp = tmpdir / f"frame_{i:04d}.png"
        img.save(fp, "PNG")
        frame_paths.append(fp)
    return frame_paths, total


def encode_mp4(tmpdir: Path, total: int):
    mp4 = OUT / "fold-test.mp4"
    cmd = [
        "ffmpeg", "-y",
        "-framerate", str(FPS),
        "-i", str(tmpdir / "frame_%04d.png"),
        "-frames:v", str(total),
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-an",
        "-movflags", "+faststart",
        str(mp4),
    ]
    subprocess.run(cmd, check=True, capture_output=True)
    print(f"wrote {mp4}")
    return mp4


def contact_sheet(still_paths: dict):
    labels = ["F0", "F1", "F2", "F3", "F4"]
    thumbs = []
    tw, th = 320, 180
    for lab in labels:
        im = Image.open(still_paths[lab]).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        thumbs.append((lab, im))

    pad = 12
    label_h = 28
    sheet_w = pad + len(labels) * (tw + pad)
    sheet_h = pad + th + label_h + pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), (240, 240, 240))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 18)
    except OSError:
        font = ImageFont.load_default()

    x = pad
    for lab, im in thumbs:
        sheet.paste(im, (x, pad))
        bbox = draw.textbbox((0, 0), lab, font=font)
        tw_text = bbox[2] - bbox[0]
        draw.text((x + (tw - tw_text) // 2, pad + th + 4), lab, fill=(20, 20, 20), font=font)
        x += tw + pad

    out = OUT / "GATE-01-FOLD-ANIMATIC-CONTACT-SHEET.jpg"
    sheet.save(out, "JPEG", quality=92)
    print(f"wrote {out}")
    return out


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    stills = render_stills()
    contact_sheet(stills)

    tmpdir = OUT / "_frames"
    tmpdir.mkdir(exist_ok=True)
    _, total = render_video_frames(tmpdir)
    encode_mp4(tmpdir, total)

    # Clean temp frames
    for f in tmpdir.glob("*.png"):
        f.unlink()
    tmpdir.rmdir()
    print("done")


if __name__ == "__main__":
    main()
