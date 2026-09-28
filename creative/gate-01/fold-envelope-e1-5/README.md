# **UNAPPROVED — ENVELOPE MECHANISM TEST**

Status: **FAILED — ENVELOPE STILL READS AS OBJECT**

E1 envelope slide greybox with A2-3 projective interior. Not approved. Mechanism hypothesis only.

## Architectural source

`creative/gate-01/round-3/A2-3/gate01-round3-A2-3-01.png` (2752×1536). A2-3 is **not** approved; working image only. File bytes were not modified.

## Shell components (one rigid parented body)

- Floor slab with thickness
- Ceiling slab with thickness
- Left wall with thickness
- Right wall with thickness
- Back wall with thickness
- Pier as a 3D box standing in the room (moves **with** the shell)

All motion is a single lateral translation. No hinge, center split, fold, bend, stretch, or scale.

## Translation

- Direction: shell moves **screen-left** (world **+X**; camera `RIGHT = (−1,0,0)` so +X maps left). Campaign reveals on the **right**.
- Room width `W = 5.4` world units.

| Frame | Fraction of W | Displacement (world +X) |
|-------|---------------|-------------------------|
| F0    | 0.00          | +0.000                  |
| F1    | 0.10          | +0.540                  |
| F2    | 0.30          | +1.620                  |
| F3    | 0.55          | +2.970                  |
| F4    | 0.84          | +4.536                  |

Camera fixed every frame (no dolly / orbit).

## Campaign volume

Fixed simple box: receding floor, rear wall, left/right sides, ceiling. Restrained one-value light shift per face (warm beige family). Cast shadow of shell AABB projected onto campaign floor along a soft downward light.

## Interior appearance

A2-3 is projectively mapped onto shell interior faces (and pier front/sides) from the rest-pose camera. Thickness / exterior cut faces are solid mid-concrete, not photo.

## Limitations

- Painter’s projective glue makes the occupied interior read as a photo-filled opening; when the shell translates, the trailing cut often collapses to a **large flat grey vertical** (wall face / jamb) rather than a clear section of floor + ceiling + wall thickness in perspective.
- At F3–F4 the remnant can read as a **doorway / pier slab** beside the campaign corner instead of a whole place vacating.
- Campaign depth is schematic (few planes, flat fills); shadow is a projected quad, not soft contact.
- Pure NumPy/Pillow z-buffer; no true mesh ray tracer.

## Verdict (after reading F0.png–F4.png)

**FAILED — ENVELOPE STILL READS AS OBJECT** — Despite real box geometry and a shared translation, mid/late frames still present the moving envelope as a grey slab / framed diorama edge (and at F4 a pier-or-doorway remnant) rather than a place cleanly vacating its position with unmistakable floor–ceiling–wall co-motion and honest thickness.

Regenerate: `python3 fold-envelope-e1-5.py`
