#!/usr/bin/env python3
"""Reopen the deck and verify structure: slide count, notes, image provenance,
shape bounds, palette discipline, and a heuristic text-fit check."""
import hashlib
import math
import os
import sys
from pptx import Presentation
from pptx.util import Emu

ROOT = "/workspace"
DECK = os.path.join(ROOT, "docs", "PabePabe-Redesign-Deck.pptx")
EXPECT_SLIDES = 18
PALETTE = {"0E1B3D", "12245A", "F5EFDD", "1A1A1A", "FFFFFF", "F5F4F2"}

# source image hashes (originals + converted deck-assets)
src_hashes = {}
for base in ("docs/concept-frames", "docs/deck-assets", "prototype/preview-shots/v3",
             "prototype/preview-shots/v3/compare", "prototype/preview-shots/v5",
             "prototype/preview-shots/lighthouse", "audit-screenshots",
             "audit-screenshots/references"):
    d = os.path.join(ROOT, base)
    if not os.path.isdir(d):
        continue
    for f in os.listdir(d):
        p = os.path.join(d, f)
        if os.path.isfile(p) and f.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
            src_hashes[hashlib.sha1(open(p, "rb").read()).hexdigest()] = p

prs = Presentation(DECK)
W = prs.slide_width
H = prs.slide_height
errors, warnings = [], []

n_slides = len(prs.slides._sldIdLst)
if n_slides != EXPECT_SLIDES:
    errors.append(f"slide count {n_slides} != {EXPECT_SLIDES}")

pic_count = 0
for si, slide in enumerate(prs.slides, 1):
    # notes present
    txt = slide.notes_slide.notes_text_frame.text if slide.has_notes_slide else ""
    if len(txt.strip()) < 40:
        errors.append(f"slide {si}: missing/short speaker notes")

    for shape in slide.shapes:
        # bounds check (0.03in tolerance)
        tol = int(0.03 * 914400)
        if shape.left is None:
            continue
        if shape.left < -tol or shape.top < -tol or \
           shape.left + shape.width > W + tol or shape.top + shape.height > H + tol:
            errors.append(f"slide {si}: shape '{shape.shape_type}' out of bounds "
                          f"({Emu(shape.left).inches:.2f},{Emu(shape.top).inches:.2f} "
                          f"{Emu(shape.width).inches:.2f}x{Emu(shape.height).inches:.2f})")
        # image provenance
        if shape.shape_type == 13:  # PICTURE
            pic_count += 1
            h = hashlib.sha1(shape.image.blob).hexdigest()
            if h not in src_hashes:
                errors.append(f"slide {si}: embedded image not found among source files")
        # palette + text-fit checks
        if not shape.has_text_frame:
            continue
        bw = Emu(shape.width).inches
        bh = Emu(shape.height).inches
        need = 0.0
        for p in shape.text_frame.paragraphs:
            sizes = [r.font.size.pt for r in p.runs if r.font.size]
            if not sizes:
                continue
            size = max(sizes)
            bold = any(r.font.bold for r in p.runs)
            nchars = sum(len(r.text) for r in p.runs)
            for r in p.runs:
                try:
                    c = r.font.color.rgb
                    if c is not None and str(c) not in PALETTE:
                        errors.append(f"slide {si}: off-palette text color #{c} in '{r.text[:30]}'")
                except Exception:
                    pass
            cpl = max(1, int(bw * 96.0 / (size * (0.52 if bold else 0.50))))
            lines = max(1, math.ceil(nchars / cpl))
            ls = p.line_spacing if p.line_spacing else 1.0
            need += lines * size * 1.22 * ls / 72.0
            if p.space_after:
                need += p.space_after.pt / 72.0
            if p.space_before:
                need += p.space_before.pt / 72.0
        if need > bh * 1.08 and any(r.text.strip() for p in shape.text_frame.paragraphs for r in p.runs):
            warnings.append(f"slide {si}: text may overflow box "
                            f"(est {need:.2f}in vs {bh:.2f}in): "
                            f"'{shape.text_frame.text[:60].strip()}...'")

print(f"slides: {n_slides} (expected {EXPECT_SLIDES})")
print(f"pictures embedded: {pic_count}")
print(f"file size: {os.path.getsize(DECK) / (1024*1024):.1f} MB")
print()
if warnings:
    print("WARNINGS (heuristic text-fit):")
    for w in warnings:
        print("  " + w)
    print()
if errors:
    print("ERRORS:")
    for e in errors:
        print("  " + e)
    sys.exit(1)
print("ALL CHECKS PASSED")
