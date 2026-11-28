#!/usr/bin/env python3
"""Create a source-accurate transparent KNOB clasp cutout.

This is deliberately deterministic: it preserves the original product pixels
and creates transparency from a manually reviewed polygon. It does not invent
surface detail. The 2048px output is a layout canvas, not a claim that the
150px source crop contains 2048px of real detail.

Usage:
  python3 manual_knob_mask.py \
    --source public/assets/products/knob-bag-large/0-1200.webp \
    --output build/knob-hardware-manual-2048.png

For production, replace SOURCE_POINTS after reviewing the source image at 200%
and have a retoucher refine the alpha edge around the real clasp.
"""
from __future__ import annotations

import argparse
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

SOURCE_POINTS = [
    (317, 521), (321, 511), (329, 503), (339, 498),
    (350, 497), (361, 501), (371, 508), (378, 518),
    (382, 529), (380, 540), (374, 549), (366, 556),
    (355, 560), (344, 559), (333, 555), (324, 548),
    (319, 538),
]

OUTPUT_SIZE = 2048
MAX_SUBJECT = 1500


def build_mask(size: tuple[int, int], points: list[tuple[int, int]]) -> Image.Image:
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    return mask.filter(ImageFilter.GaussianBlur(radius=0.65))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--mask-preview", type=Path)
    args = parser.parse_args()

    source = Image.open(args.source).convert("RGB")
    if source.width < 800 or source.height < 800:
        raise ValueError(f"Expected the official 800px source, got {source.size}")

    mask = build_mask(source.size, SOURCE_POINTS)
    if args.mask_preview:
        preview = source.convert("RGBA")
        preview.putalpha(mask)
        args.mask_preview.parent.mkdir(parents=True, exist_ok=True)
        preview.save(args.mask_preview, "PNG", optimize=True)

    cutout = source.convert("RGBA")
    cutout.putalpha(mask)
    bbox = mask.getbbox()
    if bbox is None:
        raise RuntimeError("Manual polygon produced an empty mask")
    cutout = cutout.crop(bbox)

    scale = min(MAX_SUBJECT / cutout.width, MAX_SUBJECT / cutout.height, 1.0)
    if scale != 1.0:
        cutout = cutout.resize(
            (round(cutout.width * scale), round(cutout.height * scale)),
            Image.Resampling.LANCZOS,
        )

    canvas = Image.new("RGBA", (OUTPUT_SIZE, OUTPUT_SIZE), (0, 0, 0, 0))
    offset = ((OUTPUT_SIZE - cutout.width) // 2, (OUTPUT_SIZE - cutout.height) // 2)
    canvas.alpha_composite(cutout, offset)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(args.output, "PNG", optimize=True)
    result = Image.open(args.output).convert("RGBA")
    assert result.size == (OUTPUT_SIZE, OUTPUT_SIZE)
    assert result.getchannel("A").getbbox() is not None
    print(f"wrote {args.output} — size={result.size}, alpha_bbox={result.getchannel('A').getbbox()}")


if __name__ == "__main__":
    main()
