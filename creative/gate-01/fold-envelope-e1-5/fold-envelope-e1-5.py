#!/usr/bin/env python3
"""
Gate 01 — E1-5 physical envelope greybox (UNAPPROVED mechanism test).

Dream World = one rigid architectural envelope (floor / walls / ceiling / pier).
Motion = lateral translation only (shell → screen-left / world +X; campaign reveals on right).
No hinge, fold, bend, scale, or center split.
A2-3 photograph is projectively mapped onto interior faces at rest pose.
Campaign volume is a fixed simple 3D space; shell casts a shadow on its floor.

Regenerate: python3 fold-envelope-e1-5.py
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
SRC = ROOT.parent / "round-3" / "A2-3" / "gate01-round3-A2-3-01.png"

W, H = 2752, 1536

# ---------------------------------------------------------------------------
# World — room centered on X. Camera basis: screen-right = world −X,
# so world +X translation moves the shell LEFT on screen.
# ---------------------------------------------------------------------------
ROOM_W = 5.4
RX0, RX1 = -ROOM_W * 0.5, ROOM_W * 0.5
RY0, RY1 = 0.0, 2.55
# Shallower depth so 80–85% W clears to a small edge slice (deep box otherwise sticks)
RZ_NEAR, RZ_FAR = 0.50, 3.85

# Thick enough that cut faces read as slabs, not a hairline matte
T_FLOOR = 0.30
T_CEIL = 0.26
T_WALL = 0.36
T_BACK = 0.28

# Pier — part of envelope (moves with shell), slightly left like A2-3
PIER_X0, PIER_X1 = -0.58, -0.06
PIER_Z0, PIER_Z1 = 1.85, 2.45
PIER_Y0, PIER_Y1 = RY0, RY1

# Campaign — fixed, larger, always present behind/around shell
CAMP_X0, CAMP_X1 = -3.6, 3.6
CAMP_Y0, CAMP_Y1 = -0.05, 2.68
CAMP_Z0, CAMP_Z1 = 0.12, 4.55

# Fractions of room width (shell vacates toward screen-left)
FRAC = {
    "F0": 0.00,
    "F1": 0.10,
    "F2": 0.30,
    "F3": 0.55,
    "F4": 0.84,
}
FRAMES = ["F0", "F1", "F2", "F3", "F4"]

CAM = np.array([0.0, 1.25, -2.10], dtype=np.float64)
LOOK = np.array([0.0, 1.18, 2.60], dtype=np.float64)
FOCAL = 1580.0
NEAR_CLIP = 0.05

LIGHT_DIR = np.array([0.45, -1.0, 0.20], dtype=np.float64)
LIGHT_DIR /= np.linalg.norm(LIGHT_DIR)

COL_BG = (26, 28, 32)
# Cut / thickness faces — mid concrete, not near-black (black → theatre matte)
COL_CUT = (96, 92, 86)
COL_CUT_LO = (78, 74, 70)
COL_CUT_HI = (112, 108, 102)
COL_PIER_CUT = (58, 56, 54)
COL_CAMP_FLOOR = (162, 150, 132)
COL_CAMP_WALL = (140, 130, 116)
COL_CAMP_SIDE_L = (128, 118, 106)
COL_CAMP_SIDE_R = (150, 140, 124)
COL_CAMP_CEIL = (170, 160, 146)
COL_SHADOW = (112, 102, 90)


def camera_basis():
    forward = LOOK - CAM
    forward = forward / np.linalg.norm(forward)
    right = np.cross(forward, np.array([0.0, 1.0, 0.0]))
    right = right / np.linalg.norm(right)
    up = np.cross(right, forward)
    return right, up, forward


RIGHT, UP, FWD = camera_basis()


def project_pts(pts: np.ndarray):
    pts = np.asarray(pts, dtype=np.float64)
    rel = pts - CAM
    z = rel @ FWD
    z_safe = np.maximum(z, NEAR_CLIP)
    sx = W * 0.5 + FOCAL * ((rel @ RIGHT) / z_safe)
    sy = H * 0.5 - FOCAL * ((rel @ UP) / z_safe)
    return sx, sy, z


def shade_rgb(rgb, factor: float):
    return tuple(max(0, min(255, int(c * factor))) for c in rgb)


def quad(a, b, c, d):
    return [np.array([a, b, c], float), np.array([a, c, d], float)]


def box_faces(x0, x1, y0, y1, z0, z1, mats):
    tris = []
    if "-y" in mats:
        for t in quad((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)):
            tris.append((t, mats["-y"]))
    if "+y" in mats:
        for t in quad((x0, y1, z0), (x0, y1, z1), (x1, y1, z1), (x1, y1, z0)):
            tris.append((t, mats["+y"]))
    if "-x" in mats:
        for t in quad((x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)):
            tris.append((t, mats["-x"]))
    if "+x" in mats:
        for t in quad((x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)):
            tris.append((t, mats["+x"]))
    if "-z" in mats:
        for t in quad((x0, y0, z0), (x0, y1, z0), (x1, y1, z0), (x1, y0, z0)):
            tris.append((t, mats["-z"]))
    if "+z" in mats:
        for t in quad((x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)):
            tris.append((t, mats["+z"]))
    return tris


def translate_tris(tris, dx):
    out = []
    for verts, mat in tris:
        v = verts.copy()
        v[:, 0] += dx
        out.append((v, mat))
    return out


def shell_tris_rest():
    """One parented envelope: thick floor, ceiling, L/R walls, back, pier."""
    tris = []
    tex = ("tex",)
    cut = ("solid", COL_CUT)
    cut_lo = ("solid", COL_CUT_LO)
    cut_hi = ("solid", COL_CUT_HI)
    pier_cut = ("solid", COL_PIER_CUT)

    # Floor slab — top textured; all thickness faces solid cut
    tris += box_faces(
        RX0 - T_WALL * 0.15,
        RX1 + T_WALL * 0.15,
        RY0 - T_FLOOR,
        RY0,
        RZ_NEAR - 0.04,
        RZ_FAR + T_BACK * 0.5,
        {
            "+y": tex,
            "-y": cut_lo,
            "-x": cut,
            "+x": cut,
            "-z": cut_hi,  # near lip — must read as slab edge
            "+z": cut_lo,
        },
    )
    # Ceiling slab
    tris += box_faces(
        RX0 - T_WALL * 0.15,
        RX1 + T_WALL * 0.15,
        RY1,
        RY1 + T_CEIL,
        RZ_NEAR - 0.04,
        RZ_FAR + T_BACK * 0.5,
        {
            "-y": tex,
            "+y": cut_lo,
            "-x": cut,
            "+x": cut,
            "-z": cut_hi,
            "+z": cut_lo,
        },
    )
    # Left wall (thickness outward −X)
    tris += box_faces(
        RX0 - T_WALL,
        RX0,
        RY0,
        RY1,
        RZ_NEAR,
        RZ_FAR,
        {
            "+x": tex,
            "-x": cut_lo,
            "-y": cut,
            "+y": cut,
            "-z": cut_hi,  # near jamb thickness
            "+z": cut,
        },
    )
    # Right wall (thickness outward +X) — trailing jamb when shell moves left
    tris += box_faces(
        RX1,
        RX1 + T_WALL,
        RY0,
        RY1,
        RZ_NEAR,
        RZ_FAR,
        {
            "-x": tex,
            "+x": cut_lo,
            "-y": cut,
            "+y": cut,
            "-z": cut_hi,
            "+z": cut,
        },
    )
    # Back wall
    tris += box_faces(
        RX0,
        RX1,
        RY0,
        RY1,
        RZ_FAR,
        RZ_FAR + T_BACK,
        {
            "-z": tex,
            "+z": cut_lo,
            "-x": cut,
            "+x": cut,
            "-y": cut,
            "+y": cut,
        },
    )
    # Pier box — moves with shell
    tris += box_faces(
        PIER_X0,
        PIER_X1,
        PIER_Y0,
        PIER_Y1,
        PIER_Z0,
        PIER_Z1,
        {
            "-z": tex,
            "+z": pier_cut,
            "-x": tex,
            "+x": tex,
            "+y": pier_cut,
            "-y": pier_cut,
        },
    )
    return tris


def campaign_tris():
    tris = []
    for t in quad(
        (CAMP_X0, CAMP_Y0, CAMP_Z0),
        (CAMP_X1, CAMP_Y0, CAMP_Z0),
        (CAMP_X1, CAMP_Y0, CAMP_Z1),
        (CAMP_X0, CAMP_Y0, CAMP_Z1),
    ):
        tris.append((t, ("camp", COL_CAMP_FLOOR)))
    for t in quad(
        (CAMP_X0, CAMP_Y1, CAMP_Z0),
        (CAMP_X0, CAMP_Y1, CAMP_Z1),
        (CAMP_X1, CAMP_Y1, CAMP_Z1),
        (CAMP_X1, CAMP_Y1, CAMP_Z0),
    ):
        tris.append((t, ("camp", COL_CAMP_CEIL)))
    for t in quad(
        (CAMP_X0, CAMP_Y0, CAMP_Z1),
        (CAMP_X1, CAMP_Y0, CAMP_Z1),
        (CAMP_X1, CAMP_Y1, CAMP_Z1),
        (CAMP_X0, CAMP_Y1, CAMP_Z1),
    ):
        tris.append((t, ("camp", COL_CAMP_WALL)))
    for t in quad(
        (CAMP_X0, CAMP_Y0, CAMP_Z0),
        (CAMP_X0, CAMP_Y0, CAMP_Z1),
        (CAMP_X0, CAMP_Y1, CAMP_Z1),
        (CAMP_X0, CAMP_Y1, CAMP_Z0),
    ):
        tris.append((t, ("camp", COL_CAMP_SIDE_L)))
    for t in quad(
        (CAMP_X1, CAMP_Y0, CAMP_Z0),
        (CAMP_X1, CAMP_Y1, CAMP_Z0),
        (CAMP_X1, CAMP_Y1, CAMP_Z1),
        (CAMP_X1, CAMP_Y0, CAMP_Z1),
    ):
        tris.append((t, ("camp", COL_CAMP_SIDE_R)))
    return tris


def shell_shadow_tris(dx: float):
    xs = [RX0 - T_WALL + dx, RX1 + T_WALL + dx]
    zs = [RZ_NEAR - 0.04, RZ_FAR + T_BACK]
    y_src = RY0 + 0.02
    y_floor = CAMP_Y0 + 0.01
    L = LIGHT_DIR
    corners = []
    for x in xs:
        for z in zs:
            t = (y_floor - y_src) / L[1]
            corners.append((x + t * L[0], y_floor, z + t * L[2]))
    c0 = np.array(corners[0], float)
    c1 = np.array(corners[2], float)
    c2 = np.array(corners[3], float)
    c3 = np.array(corners[1], float)
    tris = []
    for t in quad(c0, c1, c2, c3):
        tris.append((t, ("shadow", COL_SHADOW)))
    return tris


def bake_tex_uv(tris):
    baked = []
    for verts, mat in tris:
        if mat[0] != "tex":
            baked.append((verts, mat, None))
            continue
        sx, sy, z = project_pts(verts)
        inv_z = 1.0 / np.maximum(z, NEAR_CLIP)
        uvw = np.stack([sx * inv_z, sy * inv_z, inv_z], axis=-1)
        baked.append((verts, mat, uvw))
    return baked


def rasterize(tris_world, photo: np.ndarray) -> Image.Image:
    color = np.zeros((H, W, 3), dtype=np.float64)
    color[:, :] = COL_BG
    zbuf = np.full((H, W), np.inf, dtype=np.float64)
    ph, pw = photo.shape[:2]

    for verts, mat, uvw in tris_world:
        sx, sy, z = project_pts(verts)
        if np.sum(z < NEAR_CLIP) >= 2:
            continue

        n = np.cross(verts[1] - verts[0], verts[2] - verts[0])
        ln = np.linalg.norm(n)
        if ln < 1e-9:
            continue
        n = n / ln
        # cull faces pointing strongly away from camera (keeps thickness readable)
        view = CAM - verts.mean(axis=0)
        if np.dot(n, view) < -0.02 and mat[0] == "tex":
            continue

        ndl = float(np.dot(n, -LIGHT_DIR))
        light_f = 0.78 + 0.22 * max(0.0, ndl)

        kind = mat[0]
        base = None if kind == "tex" else mat[1]

        minx = max(0, int(np.floor(sx.min())))
        maxx = min(W - 1, int(np.ceil(sx.max())))
        miny = max(0, int(np.floor(sy.min())))
        maxy = min(H - 1, int(np.ceil(sy.max())))
        if minx > maxx or miny > maxy:
            continue

        x0, y0, z0 = float(sx[0]), float(sy[0]), float(z[0])
        x1, y1, z1 = float(sx[1]), float(sy[1]), float(z[1])
        x2, y2, z2 = float(sx[2]), float(sy[2]), float(z[2])
        denom = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(denom) < 1e-8:
            continue

        if uvw is not None:
            u0, v0, w0 = map(float, uvw[0])
            u1, v1, w1 = map(float, uvw[1])
            u2, v2, w2 = map(float, uvw[2])
        else:
            u0 = v0 = w0 = u1 = v1 = w1 = u2 = v2 = w2 = 0.0

        ys = np.arange(miny, maxy + 1)
        xs = np.arange(minx, maxx + 1)
        XX, YY = np.meshgrid(xs, ys)

        w_a = ((y1 - y2) * (XX - x2) + (x2 - x1) * (YY - y2)) / denom
        w_b = ((y2 - y0) * (XX - x2) + (x0 - x2) * (YY - y2)) / denom
        w_c = 1.0 - w_a - w_b
        mask = (w_a >= -1e-4) & (w_b >= -1e-4) & (w_c >= -1e-4)
        if not np.any(mask):
            continue

        depth = w_a * z0 + w_b * z1 + w_c * z2
        sub_z = zbuf[miny : maxy + 1, minx : maxx + 1]
        sub_c = color[miny : maxy + 1, minx : maxx + 1]
        visible = mask & (depth < sub_z) & (depth > NEAR_CLIP)
        if not np.any(visible):
            continue

        if kind == "tex":
            inv = np.maximum(w_a * w0 + w_b * w1 + w_c * w2, 1e-8)
            su = (w_a * u0 + w_b * u1 + w_c * u2) / inv
            sv = (w_a * v0 + w_b * v1 + w_c * v2) / inv
            ix = np.clip(np.round(su).astype(np.int32), 0, pw - 1)
            iy = np.clip(np.round(sv).astype(np.int32), 0, ph - 1)
            outside = (su < -0.5) | (su >= pw - 0.5) | (sv < -0.5) | (sv >= ph - 0.5)
            sampled = photo[iy, ix].astype(np.float64)
            edge = np.array(COL_CUT, dtype=np.float64)
            sampled = np.where(outside[..., None], edge, sampled)
            sampled = sampled * (0.90 + 0.10 * light_f)
            sub_c[visible] = sampled[visible]
        else:
            rgb = np.array(shade_rgb(base, light_f), dtype=np.float64)
            sub_c[visible] = rgb

        sub_z[visible] = depth[visible]

    return Image.fromarray(np.clip(color, 0, 255).astype(np.uint8), "RGB")


def compose_frame(dx: float, photo: np.ndarray, label: str) -> Image.Image:
    camp = bake_tex_uv(campaign_tris())
    shadow = bake_tex_uv(shell_shadow_tris(dx))
    shell = bake_tex_uv(shell_tris_rest())
    shell_m = translate_tris([(v, m) for v, m, _ in shell], dx)
    shell_baked = []
    for (v, m), (_, _, uvw) in zip(shell_m, shell):
        shell_baked.append((v, m, uvw))
    img = rasterize(camp + shadow + shell_baked, photo)
    draw = ImageDraw.Draw(img)
    try:
        font = ImageFont.load_default()
    except Exception:
        font = None
    draw.text((24, 18), label, fill=(210, 210, 210), font=font)
    return img


def contact_sheet(frames: dict) -> Image.Image:
    thumbs = []
    tw, th = 550, 307
    for name in FRAMES:
        thumbs.append(frames[name].resize((tw, th), Image.LANCZOS))
    pad = 16
    label_h = 28
    sheet_w = pad + 5 * (tw + pad)
    sheet_h = pad + label_h + th + pad + 40
    sheet = Image.new("RGB", (sheet_w, sheet_h), (24, 26, 30))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.load_default()
    except Exception:
        font = None
    draw.text(
        (pad, 10),
        "GATE-01 E1-5 — PHYSICAL ENVELOPE (UNAPPROVED)  |  A2-3 projective interior  |  shell screen-LEFT",
        fill=(200, 200, 200),
        font=font,
    )
    for i, name in enumerate(FRAMES):
        x = pad + i * (tw + pad)
        y = pad + label_h
        sheet.paste(thumbs[i], (x, y))
        dx = FRAC[name] * ROOM_W  # world +X magnitude; screen-left
        draw.text(
            (x, y + th + 6),
            f"{name}  dx=+{dx:.3f}  ({FRAC[name]*100:.0f}% W)  screen-left",
            fill=(180, 180, 180),
            font=font,
        )
    return sheet


def main():
    photo_img = Image.open(SRC).convert("RGB")
    if photo_img.size != (W, H):
        raise SystemExit(f"A2-3 size {photo_img.size} != expected {(W, H)}")
    photo = np.array(photo_img)

    print(f"camera RIGHT={RIGHT}  (screen-right = world direction of RIGHT)")
    print("Building shell rest + projective UVs…")
    frames = {}
    for name in FRAMES:
        frac = FRAC[name]
        dx = +frac * ROOM_W  # world +X → screen LEFT
        print(f"  {name}: frac={frac:.2f}  dx_world={dx:+.4f} (screen-left)")
        frames[name] = compose_frame(dx, photo, f"E1-5 {name}")
        out = ROOT / f"{name}.png"
        frames[name].save(out, "PNG")
        print(f"    wrote {out}")

    sheet = contact_sheet(frames)
    sheet_path = ROOT / "E1-5-CONTACT-SHEET.jpg"
    sheet.save(sheet_path, "JPEG", quality=92)
    print(f"wrote {sheet_path}")
    print("done")


if __name__ == "__main__":
    main()
