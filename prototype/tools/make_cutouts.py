#!/usr/bin/env python3
"""PabePabe v4 — packshot background removal.

Flood-fill-from-edges + global near-white pass, hole closing, fringe erode,
feather, crop, resize, quantize. Outputs PNG cutouts to assets/img/cutouts/
and a night-blue contact sheet to tools/cutout-contact.png for inspection.
"""
import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img')
OUT = os.path.join(SRC, 'cutouts')
os.makedirs(OUT, exist_ok=True)

# name, source, target width, per-image tuning
JOBS = [
    ('knob-large', 'knob-bag-large-a.jpg', 760, {'erode': 2}),
    ('knob-mini', 'knob-mini-a.jpg', 460, {'erode': 2}),
    ('ocarina', 'ocarina-bag-a.jpg', 580, {}),
    ('lyre', 'lyre-bag-a.jpg', 580, {}),
    ('rainboot', 'single-rainboot-a.jpg', 580, {}),
    ('socket', 'socket-boston-large-a.jpg', 580, {}),
    ('kalimba', 'mini-kalimba-a.jpg', 400, {'erode': 2}),
]

# the real knob hardware as a circular medallion (knob + keyhole plate on a
# disc of door-leather) — the "plain prop" that crossfades into the KNOB Mini.
KNOB_SRC = 'knob-bag-large-a.jpg'
KNOB_BOX = (312, 268, 492, 448)   # 180x180 around the knob assembly
KNOB_OUT_W = 300


def knob_hardware():
    from PIL import ImageDraw
    im = Image.open(os.path.join(SRC, KNOB_SRC)).convert('RGB').crop(KNOB_BOX)
    im = im.resize((KNOB_OUT_W, KNOB_OUT_W), Image.LANCZOS)
    mask = Image.new('L', (KNOB_OUT_W, KNOB_OUT_W), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse((5, 5, KNOB_OUT_W - 5, KNOB_OUT_W - 5), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(2.2))
    out = im.convert('RGBA')
    out.putalpha(mask)
    out = out.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
    path = os.path.join(OUT, 'knob-hardware.png')
    out.save(path, optimize=True)
    print('knob-hardware:', out.size, os.path.getsize(path) // 1024, 'KB')

DEFAULTS = dict(
    flood_min=238,   # border-connected bg: min channel >= this
    flood_rng=20,    # ... and channel range <= this
    white_min=247,   # global near-white (enclosed gaps): min channel
    white_rng=12,
    close=11,        # hole-closing kernel (specular highlights)
    erode=1,         # fringe erosion px
    feather=1.1,     # alpha gaussian sigma
    min_area=240,    # drop fg specks smaller than this
    pad=10,
)


def cutout(src_path, width, cfg):
    c = dict(DEFAULTS, **cfg)
    im = Image.open(src_path).convert('RGB')
    a = np.asarray(im).astype(np.int16)
    mn = a.min(axis=2)
    rng = a.max(axis=2) - mn

    bgish = (mn >= c['flood_min']) & (rng <= c['flood_rng'])
    lab, n = ndimage.label(bgish)
    border = np.unique(np.concatenate([lab[0, :], lab[-1, :], lab[:, 0], lab[:, -1]]))
    border = border[border > 0]
    flood_bg = np.isin(lab, border)

    near_white = (mn >= c['white_min']) & (rng <= c['white_rng'])
    bg = flood_bg | near_white
    fg = ~bg

    fg = ndimage.binary_closing(fg, structure=np.ones((c['close'], c['close'])))
    flab, fn = ndimage.label(fg)
    if fn > 1:
        sizes = ndimage.sum(fg, flab, range(1, fn + 1))
        keep = {i + 1 for i, s in enumerate(sizes) if s >= c['min_area']}
        fg = np.isin(flab, list(keep))
    if c['erode']:
        fg = ndimage.binary_erosion(fg, iterations=c['erode'])

    # defringe: push nearest solid-core colors outward into the feathered band
    core = ndimage.binary_erosion(fg, iterations=3)
    if not core.any():
        core = fg
    _, idx = ndimage.distance_transform_edt(~core, return_indices=True)
    rgb = np.asarray(im).astype(np.uint8)
    rgb = rgb[idx[0], idx[1]]

    alpha = Image.fromarray((fg * 255).astype(np.uint8))
    alpha = alpha.filter(ImageFilter.GaussianBlur(c['feather']))

    out = Image.fromarray(rgb, 'RGB').convert('RGBA')
    out.putalpha(alpha)

    bbox = alpha.getbbox()
    if bbox:
        p = c['pad']
        bbox = (max(0, bbox[0] - p), max(0, bbox[1] - p),
                min(out.width, bbox[2] + p), min(out.height, bbox[3] + p))
        out = out.crop(bbox)

    ratio = width / out.width
    out = out.resize((width, max(1, round(out.height * ratio))), Image.LANCZOS)
    out = out.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
    return out


def main():
    knob_hardware()
    sheet_tiles = []
    total = 0
    for name, src, width, cfg in JOBS:
        cut = cutout(os.path.join(SRC, src), width, cfg)
        path = os.path.join(OUT, name + '.png')
        cut.save(path, optimize=True)
        kb = os.path.getsize(path) // 1024
        total += kb
        print(f'{name}: {cut.size} {kb}KB')
        # tile for contact sheet: 400px wide on night blue
        tile = cut.convert('RGBA')
        t400 = tile.resize((400, round(tile.height * 400 / tile.width)), Image.LANCZOS)
        bg = Image.new('RGBA', (440, t400.height + 40), (18, 36, 90, 255))
        bg.paste(t400, (20, 20), t400)
        sheet_tiles.append((name, bg))
    print(f'TOTAL: {total}KB')

    # contact sheet, 2 cols
    cols = 2
    rows = (len(sheet_tiles) + cols - 1) // cols
    cw = max(t.width for _, t in sheet_tiles)
    ch = max(t.height for _, t in sheet_tiles)
    sheet = Image.new('RGB', (cw * cols, ch * rows), (14, 27, 61))
    for i, (name, tile) in enumerate(sheet_tiles):
        sheet.paste(tile.convert('RGB'), ((i % cols) * cw, (i // cols) * ch))
    sheet_path = os.path.join(os.path.dirname(__file__), 'cutout-contact.png')
    sheet.save(sheet_path)
    print('contact sheet:', sheet_path)


if __name__ == '__main__':
    main()
