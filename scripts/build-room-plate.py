#!/usr/bin/env python3
"""Room plates for the 22s sequence prototype.

Constructed only from pixels already on disk:
  - door timber (assets-src/world/door-closed.webp), knob and sky excluded
  - chalky plaster (the empty wall in public/assets/editorial/editorial-wall-1600.webp)

No image model. No product. Overwrites room-night.webp (the flat gradient stand-in).
Does not touch the door plates.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
DOOR = ROOT / 'assets-src/world/door-closed.webp'
WALL = ROOT / 'public/assets/editorial/editorial-wall-1600.webp'
OUT_PUBLIC = ROOT / 'public/assets/world'
OUT_SRC = ROOT / 'assets-src/world'

W, H = 2400, 1350
# Fractions shared with the sequence layout in journey.css
CORNICE = 0.155
FLOOR = 0.625
LEFT = 0.108
ARCH_CX = 0.735
ARCH_RX = 0.112

NAVY = np.array([14, 18, 32], np.float32)
WARM = np.array([186, 142, 92], np.float32)


def load_timber():
    door = Image.open(DOOR).convert('RGB')
    # Interior of the flat panel only. The stile and the panel edge stay out.
    crop = door.crop((1324, 460, 1408, 680))
    arr = np.asarray(crop).astype(np.float32)
    lum = arr.mean(axis=2, keepdims=True)
    # The panel is so dark it reads blue. Keep the grain, tint it timber.
    brown = lum * np.array([1.08, 0.78, 0.52], np.float32)
    brown *= 78 / (brown.mean() + 1e-3)
    blur = np.asarray(
        Image.fromarray(np.clip(brown, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))
    ).astype(np.float32)
    detail = brown - blur
    # Grain runs along a board. The door grain is vertical.
    return np.rot90(brown, 1), np.rot90(detail, 1)


def load_plaster():
    wall = np.asarray(Image.open(WALL).convert('RGB'))
    # Top of the frame is empty wall. Skip the faint seam near x=381.
    crop = wall[0:140, 420:980].astype(np.float32)
    return crop


def plaster_field(crop, height, width, amount):
    """One resize of the real wall. Tiling it made a repeating pattern."""
    im = Image.fromarray(np.clip(crop, 0, 255).astype(np.uint8)).resize((width, height), Image.Resampling.BICUBIC)
    # The source wall is only ~140px. Blur after the scale so JPEG blocks don't become a pattern.
    im = im.filter(ImageFilter.GaussianBlur(22))
    arr = np.asarray(im).astype(np.float32)
    lum = arr.mean(axis=2)
    lum = (lum - lum.mean()) / (lum.std() + 1e-3)
    return lum[..., None] * amount


def tile_to(src, h, w):
    th, tw = src.shape[:2]
    reps_y = int(np.ceil(h / th))
    reps_x = int(np.ceil(w / tw))
    tiled = np.tile(src, (reps_y, reps_x, 1))
    return tiled[:h, :w]


def arch_mask(h, w):
    """True inside the recess opening."""
    yy, xx = np.mgrid[0:h, 0:w]
    cx = ARCH_CX * w
    rx = ARCH_RX * w
    top = 0.30 * h
    spring = top + rx * 0.9
    floor = FLOOR * h
    in_x = np.abs(xx - cx) <= rx
    rect = in_x & (yy >= spring) & (yy <= floor + 1)
    cap = ((xx - cx) ** 2 + (yy - spring) ** 2) <= rx ** 2
    cap &= yy <= spring
    cap &= yy >= top - 2
    return rect | cap


def grain_strip(detail, y0, thickness, width):
    """One full-width board from the door grain. No repeated vertical seam."""
    th, tw = detail.shape[:2]
    y0 = y0 % th
    band = detail[y0:y0 + max(4, th // 8)]
    if band.shape[0] < 2:
        band = detail[: max(4, th // 6)]
    im = Image.fromarray(np.clip(band + 128, 0, 255).astype(np.uint8))
    im = im.resize((width, thickness), Image.Resampling.BICUBIC)
    return np.asarray(im).astype(np.float32) - 128


def build_room(timber, detail, plaster_hf):
    img = np.zeros((H, W, 3), np.float32)
    img[:] = NAVY

    hf = plaster_field(plaster_hf, H, W, 5.0)
    xs = np.linspace(0, 1, W, dtype=np.float32)[None, :]
    # Warm key, camera-left. Falls off across the surfaces. Not a veil.
    key = (np.clip(1 - xs / 0.62, 0, 1) ** 1.2)[..., None]

    cornice = int(CORNICE * H)
    floor_y = int(FLOOR * H)
    left = int(LEFT * W)

    # Ceiling. Deep navy. Grain stays under the point where it would read as stars.
    ceil = NAVY + np.clip(hf[:cornice], -3, 3) * 0.35
    ceil += WARM * key * 0.035
    img[:cornice] = ceil

    # Back wall — chalky plaster, photographic grain, warmer toward the key.
    plaster_base = np.array([62, 57, 51], np.float32)
    wall = plaster_base + (WARM - plaster_base) * key * 0.22
    wall = wall * (0.82 + 0.28 * key)
    wall = wall + hf[cornice:floor_y] * 1.15
    img[cornice:floor_y] = wall

    # Recess. The opening runs to the floor. Interior is plaster sunk into navy.
    mask = arch_mask(H, W)
    mask[:cornice] = False
    mask[floor_y:] = False
    recess = NAVY * 0.92 + np.array([28, 24, 22], np.float32) * 0.08
    recess = recess + np.clip(hf, -4, 4) * 0.25
    # Shadow inside the opening, cast by the left jamb. Short, on the surface.
    xx = np.linspace(0, 1, W, dtype=np.float32)
    inner = np.clip((xx - (ARCH_CX - ARCH_RX)) / 0.10, 0, 1)[..., None]
    sunk = recess * (0.55 + 0.45 * inner)
    img[mask] = sunk[mask]

    # Reveal: a few pixels of wall thickness around the opening.
    mimg = Image.fromarray((mask.astype(np.uint8) * 255))
    dil = np.asarray(mimg.filter(ImageFilter.MaxFilter(11))) > 0
    reveal = dil & ~mask
    reveal[:cornice] = False
    reveal[floor_y + 1:] = False
    # Left side of the reveal takes the key. Right side stays dark.
    lit = reveal.copy()
    lit[:, int(ARCH_CX * W):] = False
    dark = reveal & ~lit
    img[lit] = np.array([148, 118, 82], np.float32)
    img[dark] = np.array([32, 26, 22], np.float32)

    # Left wall — the door's own timber, a closer plane, with a dark return.
    wood = Image.fromarray(np.clip(timber, 0, 255).astype(np.uint8)).resize((left, H - cornice), Image.Resampling.BICUBIC)
    wood = np.asarray(wood).astype(np.float32)
    wood = wood / (wood.mean() + 1e-3) * np.array([62, 44, 30], np.float32)
    wood += detail_resize(detail, left, H - cornice) * 0.35
    img[cornice:, :left] = np.clip(wood, 0, 200)
    ret = slice(left, min(W, left + 8))
    img[cornice:, ret] *= 0.35

    # Floor — a few hard planks, grain running across, no tiled seam.
    span = W - left
    y = floor_y
    band_i = 0
    while y < H - 2:
        t = (y - floor_y) / max(1, H - floor_y)
        thick = max(14, int(16 + (t ** 1.35) * 92))
        y1 = min(H, y + thick)
        g = grain_strip(detail, band_i * 23, y1 - y, span)
        tone = np.array([54, 40, 28], np.float32) * (0.55 + 0.7 * t)
        tone = tone * (0.72 + 0.55 * key[0, left:])
        plank = tone + g * (0.22 + 0.15 * t)
        plank = plank + WARM * key[0, left:] * 0.08
        img[y:y1, left:] = np.clip(plank, 0, 200)
        img[y1 - 1:y1, left:] *= 0.45
        y = y1
        band_i += 1

    img[floor_y:, :left] = img[floor_y:, :left]  # left wall already full height
    img[cornice:, ret] = np.array([24, 18, 14], np.float32)

    # Cornice. Hard.
    c = cornice
    corn = np.array([86, 72, 56], np.float32) * (0.5 + 0.85 * key)
    img[c:c + 2] = np.broadcast_to(corn, (2, W, 3))
    img[c + 2:c + 4] *= 0.5

    # Wall meets floor. A sharp shadow, not a glow.
    img[floor_y - 3:floor_y, left:] *= 0.4

    img = np.clip(img, 0, 210)
    return Image.fromarray(img.astype(np.uint8), 'RGB')


def detail_resize(detail, width, height):
    im = Image.fromarray(np.clip(detail + 128, 0, 255).astype(np.uint8))
    im = im.resize((width, height), Image.Resampling.BICUBIC)
    return np.asarray(im).astype(np.float32) - 128


def build_plaster(crop):
    """One pale plaster surface. The rupture beat. No second colour."""
    field = plaster_field(crop, H, W, 3.2)
    # The source wall is near-white. Bring it down to chalk so it is not a sweep.
    chalk = np.array([206, 199, 186], np.float32)
    img = np.clip(chalk + field, 168, 224)
    return Image.fromarray(img.astype(np.uint8), 'RGB')


def main():
    timber, detail = load_timber()
    plaster = load_plaster()
    room = build_room(timber, detail, plaster)
    pale = build_plaster(plaster)
    OUT_PUBLIC.mkdir(parents=True, exist_ok=True)
    for dest in (OUT_PUBLIC / 'room-night.webp', OUT_SRC / 'room-night.webp'):
        room.save(dest, 'WEBP', quality=82, method=6)
    pale_path = OUT_PUBLIC / 'plaster-pale.webp'
    pale.save(pale_path, 'WEBP', quality=80, method=6)
    preview = room.resize((1200, 675), Image.Resampling.LANCZOS)
    preview.save('/tmp/pabe-inspect/room-plate.jpg', quality=80)
    pale.resize((800, 450), Image.Resampling.LANCZOS).save('/tmp/pabe-inspect/plaster-pale.jpg', quality=75)
    print('wrote', OUT_PUBLIC / 'room-night.webp', room.size)
    print('anchors floor', FLOOR, 'left', LEFT, 'arch', ARCH_CX, 'jamb', round(ARCH_CX - ARCH_RX, 3))


if __name__ == '__main__':
    main()
