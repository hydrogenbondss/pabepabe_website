#!/usr/bin/env python3
"""Extract/package the real KNOB hardware for the PabePabe entrance.

Important: this script performs deterministic cropping, alpha validation, and
canvas packaging. It does not invent missing detail with a pixel resizer.
Use the generated transparent refinement as --cleaned for the final 2048 asset.

Example:
  python extract_knob_hardware.py \
    --source public/assets/products/knob-bag-large/0-1200.webp \
    --crop-out build/knob-hardware-reference-crop.png \
    --cleaned build/knob-hardware-hires-generated.png \
    --output public/assets/cutouts/knob-hardware-hires.png
"""
from __future__ import annotations

import argparse
from pathlib import Path
from PIL import Image, ImageChops

SOURCE_CROP = (275, 455, 425, 605)
CANVAS = (2048, 2048)


def crop_reference(source: Path, crop_out: Path) -> None:
    image = Image.open(source).convert("RGB")
    if image.width < 800 or image.height < 800:
        raise ValueError(f"Expected an official 800px-or-larger product image, got {image.size}")
    crop = image.crop(SOURCE_CROP)
    crop_out.parent.mkdir(parents=True, exist_ok=True)
    crop.save(crop_out, "PNG", optimize=True)


def package_cleaned(cleaned: Path, output: Path) -> None:
    image = Image.open(cleaned).convert("RGBA")
    alpha = image.getchannel("A")
    if alpha.getextrema() == (255, 255):
        raise ValueError("Cleaned asset has no transparency; refuse to package a background")
    if alpha.getbbox() is None:
        raise ValueError("Cleaned asset is fully transparent")

    bbox = alpha.getbbox()
    subject = image.crop(bbox)
    max_subject = 1500
    scale = min(max_subject / subject.width, max_subject / subject.height, 1.0)
    if scale != 1.0:
        subject = subject.resize(
            (round(subject.width * scale), round(subject.height * scale)),
            Image.Resampling.LANCZOS,
        )

    canvas = Image.new("RGBA", CANVAS, (0, 0, 0, 0))
    x = (CANVAS[0] - subject.width) // 2
    y = (CANVAS[1] - subject.height) // 2
    canvas.alpha_composite(subject, (x, y))
    output.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(output, "PNG", optimize=True)

    result = Image.open(output).convert("RGBA")
    if result.size != CANVAS or result.getchannel("A").getbbox() is None:
        raise RuntimeError("Packaged output failed the 2048px/alpha validation")
    print(f"wrote {output} — {result.size}, alpha bbox={result.getchannel('A').getbbox()}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--crop-out", type=Path, required=True)
    parser.add_argument("--cleaned", type=Path, required=True,
                        help="AI-refined transparent PNG that preserves the real hardware")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()

    crop_reference(args.source, args.crop_out)
    package_cleaned(args.cleaned, args.output)


if __name__ == "__main__":
    main()
