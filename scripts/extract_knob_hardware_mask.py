#!/usr/bin/env python3
"""Create a transparent, source-accurate KNOB hardware cutout.

This script does not hallucinate or restore detail. It preserves pixels from the
provided official product image, applies a manually reviewed polygon/ellipse
mask, and packages the result on a 2048x2048 transparent canvas.

Example:
  python3 extract_knob_hardware_mask.py \\
    --source references/knob-source.png \\
    --points points.json \\
    --output build/knob-hardware-2048.png \\
    --preview build/knob-hardware-preview.png

Create points.json in source-image pixel coordinates:
  [[317,521], [321,511], [329,503], ...]

The 2048px output is a layout canvas. It is not proof that a small source crop
contains 2048px of real product detail. Do not promote the output to production
unless the source detail is genuinely sharp at the intended rendered size.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Iterable

from PIL import Image, ImageDraw, ImageFilter

OUTPUT_SIZE = 2048
MAX_SUBJECT = 1600


def load_points(path: Path) -> list[tuple[int, int]]:
    raw = json.loads(path.read_text())
    if not isinstance(raw, list) or len(raw) < 3:
        raise ValueError("points JSON must be a list containing at least 3 [x, y] points")
    points: list[tuple[int, int]] = []
    for item in raw:
        if not isinstance(item, list) or len(item) != 2:
            raise ValueError(f"invalid point: {item!r}")
        x, y = int(item[0]), int(item[1])
        points.append((x, y))
    return points


def validate_points(points: Iterable[tuple[int, int]], size: tuple[int, int]) -> None:
    width, height = size
    for x, y in points:
        if not (0 <= x < width and 0 <= y < height):
            raise ValueError(f"point {(x, y)} lies outside source bounds {size}")


def polygon_mask(size: tuple[int, int], points: list[tuple[int, int]], feather: float) -> Image.Image:
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    if feather > 0:
        mask = mask.filter(ImageFilter.GaussianBlur(radius=feather))
    return mask


def make_preview(source: Image.Image, mask: Image.Image, path: Path) -> None:
    preview = source.convert("RGBA")
    preview.putalpha(mask)
    path.parent.mkdir(parents=True, exist_ok=True)
    preview.save(path, format="PNG", optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--points", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--preview", type=Path)
    parser.add_argument("--feather", type=float, default=0.7)
    parser.add_argument("--max-subject", type=int, default=MAX_SUBJECT)
    args = parser.parse_args()

    source = Image.open(args.source).convert("RGB")
    points = load_points(args.points)
    validate_points(points, source.size)
    mask = polygon_mask(source.size, points, args.feather)

    if args.preview:
        make_preview(source, mask, args.preview)

    cutout = source.convert("RGBA")
    cutout.putalpha(mask)
    bbox = mask.getbbox()
    if bbox is None:
        raise RuntimeError("mask is empty; check the polygon coordinates")
    cutout = cutout.crop(bbox)

    scale = min(args.max_subject / cutout.width, args.max_subject / cutout.height)
    if scale < 1:
        cutout = cutout.resize(
            (round(cutout.width * scale), round(cutout.height * scale)),
            Image.Resampling.LANCZOS,
        )

    canvas = Image.new("RGBA", (OUTPUT_SIZE, OUTPUT_SIZE), (0, 0, 0, 0))
    offset = ((OUTPUT_SIZE - cutout.width) // 2, (OUTPUT_SIZE - cutout.height) // 2)
    canvas.alpha_composite(cutout, offset)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(args.output, format="PNG", optimize=True)

    result = Image.open(args.output).convert("RGBA")
    alpha_bbox = result.getchannel("A").getbbox()
    if result.size != (OUTPUT_SIZE, OUTPUT_SIZE):
        raise RuntimeError(f"unexpected output size: {result.size}")
    if alpha_bbox is None:
        raise RuntimeError("output alpha is empty")

    print(f"source={args.source} source_size={source.size}")
    print(f"output={args.output} output_size={result.size} alpha_bbox={alpha_bbox}")
    if args.preview:
        print(f"preview={args.preview}")


if __name__ == "__main__":
    main()
