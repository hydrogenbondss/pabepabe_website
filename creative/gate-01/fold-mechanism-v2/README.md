# UNAPPROVED — MECHANISM TEST ONLY

Status: **FAILED — MECHANISM NOT YET SOLVED**

This folder is a deterministic 2.5D fold-mechanism probe. Not art direction. Not a beauty pass. Not approved.

## Source

`creative/gate-01/round-3/A2-3/gate01-round3-A2-3-01.png`

`F0.png` is a byte-identical copy of that PNG (`cmp` clean). The source file is read only; never modified.

## Transform method

Python 3 + Pillow + NumPy + OpenCV `cv2.warpPerspective` (perspective-correct quad warp only).

- Treat the photograph as a texture on **two rigid vertical planes** that share one vertical hinge.
- **Fixed half:** columns `0 : hinge_x`, pasted unwarped, facing the camera.
- **Moving half:** columns `hinge_x : W` as one rigid rectangle. Rotate around the vertical axis at the hinge (into scene depth, +z). Destination corners from a pinhole projection; warp with `getPerspectiveTransform` + `warpPerspective`.
- No mesh bend, sinusoid, liquify, scale-stretch, page-curl, Runway, or generative imagery.
- Campaign volume is drawn first (behind), then fixed half, then a thin matte sheet-edge face at the hinge, then the warped moving half.

Regenerate:

```bash
python3 fold-mechanism-v2.py
```

## Hinge

**`hinge_x = 1395`**

Chosen by inspecting A2-3: the stepped stone-to-plaster join on the central pier. The axis runs **through the pier mass** so stone sits on both halves (not a hinge drawn beside a stationary pier).

First render used `1460` (plaster recess). That left almost no stone on the moving half and read too much like a door leaf. **One correction:** pulled left into the lit stone face to `1395`. Volume rear plane also pushed deeper/narrower for measurable depth.

## Moving half

**RIGHT** side (`1395 : 2752`).

Carries photo texture of: a vertical strip of pier stone at the join, the plaster recess on the pier, right-hand walls, floor, and ceiling. Substantial piece of the room — not a thin strip.

## Rotation angles (camera locked, same frame size 2752×1536)

| Frame | Angle |
|-------|-------|
| F0 | 0° (closed, byte-identical source) |
| F1 | 6° |
| F2 | 25° |
| F3 | 60° |
| F4 | 85° |

Focal length used for the projection: **2400 px**. Sheet edge face thickness: **22** world-px (matte stone tone sampled near the seam — not black, no glow, no drawn hinge stroke).

## Campaign volume

Drawn in 3D-ish perspective **behind** the sheet, matte warm daylight stone / pale grey-beige:

- receding **floor** plane
- deeper, narrower **rear** vertical plane
- **left and right side** planes + ceiling so depth is measurable

Occluded by both halves when closed; becomes visible in the gap as the moving half rotates aside. Not a white rectangle, not a street photo, no products / sky / fog / glow.

## Outputs

- `F0.png` … `F4.png`
- `FOLD-PLAN-DIAGRAM.png` — top-down technical labels only
- `FOLD-MECHANISM-V2-CONTACT-SHEET.jpg` — F0–F4 + plan, plain labels
- `fold-mechanism-v2.py` — regenerator

## Limitations

- The photo already has its own perspective; a frontal-plane fold is an approximation.
- Cream plaster foreshortens into a nearly featureless plane, so the moving leaf can still look like a blank panel even when it is photo texture.
- At 85° the leaf is nearly edge-on (~tens of px wide), so F4 is dominated by the revealed volume.

## Acceptance judgment (after reading F0–F4)

| # | Criterion | Verdict |
|---|-----------|---------|
| 1 | Pier is the hinge | **HOLD** — hinge cuts the pier; stone on both sides |
| 2 | Moving portion is original room photo | **WEAK / FAIL** — technically photo-warped, but the cream wall reads as a separate flat leaf |
| 3 | Portion stays rigid | **HOLD** — straight edges, no rubber/wave |
| 4 | Rotates (foreshortens), does not morph | **HOLD** |
| 5 | Campaign has floor, rear, depth | **HOLD** — visible in F2–F4 |

**Door / window / opening reading:** **FAIL.** F3–F4 still read as a wall opening or door swinging aside to expose a grey room, even with the pier cut and photo texture on the leaf. That is the same class of failure as the earlier greybox, despite the corrected hinge placement.

### Overall

**FAILED — MECHANISM NOT YET SOLVED**

Failed: door/wall-opening reading; criterion 2 does not read clearly without a caption. Not approved as art or direction.
