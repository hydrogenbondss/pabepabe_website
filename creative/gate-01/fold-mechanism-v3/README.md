# UNAPPROVED — MECHANISM TEST ONLY

Status: **FAILED — MECHANISM NOT YET SOLVED**

Deterministic rigid-quad test of an architectural-curtain fold. No Runway. No photograph. No beauty pass. Not approved for campaign use.

Regenerate:

```bash
python3 fold-mechanism-v3.py
```

## Rigid plane count

**10 rigid moving bodies** (minimum 8 + parting pier):

| # | Plane | Role |
|---|--------|------|
| 1 | LEFT inner wall | Hinged on center seam; rotates away from center into the pleat |
| 2 | LEFT outer return | Hinged on outer edge of left inner; folds the opposite way (pleat, not flat leaf) |
| 3 | RIGHT inner wall | Mirror of 1 |
| 4 | RIGHT outer return | Mirror of 2 |
| 5 | LEFT floor plate | Hinged on center seam in the floor |
| 6 | RIGHT floor plate | Mirror of 5 |
| 7 | LEFT ceiling plate | Hinged on center seam in the ceiling |
| 8 | RIGHT ceiling plate | Mirror of 7 |
| 9 | LEFT pier half | Parented to left inner — pier parts at the seam |
| 10 | RIGHT pier half | Parented to right inner |

Wall bodies also expose slab back/edge faces for readable thickness; those are faces of planes 1–4, not extra bodies.

## Hinge / seam arrangement

- **Center seam** at `x = 0`: shared vertical hinge for both inner wall planes and both pier halves; also the crease for floor and ceiling plates.
- **Left outer hinge**: vertical axis at the outer edge of the left inner plane (moves with the inner as it rotates).
- **Right outer hinge**: mirror.
- All motion is **rotation of rigid quads** around those axes. No scale, bend, curve, or mesh warp.
- Fixed one-point camera, centered on the seam. No dolly. No orbit.

## Floor and ceiling

- Left/right **floor plates** pitch around the depth axis at the center seam (visible center valley) and yaw partially with the wall open so the crease tracks the parting.
- Left/right **ceiling plates** do the mirrored crease.
- A single unmoving floor rectangle would fail; here the floor silhouette changes from F0→F4.

## Angles (degrees from closed frontal)

| Frame | Inner | Outer return (abs.) | Floor pitch | Ceiling pitch |
|-------|-------|---------------------|-------------|---------------|
| F0 CLOSED | 0 | 0 | 0 | 0 |
| F1 CENTRAL SEPARATION | 8 | 14 | 5 | 5 |
| F2 FIRST FOLD | 22 | 40 | 11 | 11 |
| F3 CURTAIN OPEN | 48 | 75 | 17 | 17 |
| F4 FULL OPEN | 70 | 108 | 22 | 22 |

Outer return is folded further than the inner (opposite sense on the return hinge) so each side is a **V/Z pleat**, not one coplanar leaf.

## Campaign volume (static, drawn first)

Warm grey-beige spatial volume behind the cool-grey room:

- receding floor plane
- rear vertical plane
- left and right side planes
- ceiling plane

Hidden at F0. Appears only in the **central gap** as both wings fold away. Not a punched window in one wall. No products, sky, fog, glow, textures, or text.

## Outputs

- `F0.png` … `F4.png`
- `fold-mechanism-v3.py`
- `FOLD-PLAN-DIAGRAM.png`
- `FOLD-ELEVATION-DIAGRAM.png`
- `FOLD-MECHANISM-V3-CONTACT-SHEET.jpg`

## Limitations

- Pure schematic shading; depth is perspective + value only.
- Painter’s algorithm on quads; no true occlusion mesh.
- One anti-door correction applied after first pass: stronger floor/ceiling pitch, thinner splitting pier, wall slab thickness faces, outer return pushed to ~108° at F4.

## Acceptance judgment (after reading F0–F4)

Read with the Read tool:

- **F0** — one closed cool-grey room; pier at center; campaign hidden; planes coplanar.
- **F1** — symmetrical ~8° part; pier halves separate; floor/ceiling creases start; warm sliver in the seam.
- **F2** — each side reads as a shallow pleat (inner ≠ outer angle); floor valley clear; campaign depth begins.
- **F3** — wide center opening; campaign volume (floor + rear + sides) visible through the center; wings remain as multi-plane architecture on both sides; no single door leaf in the opening.
- **F4** — center cleared; outer returns folded back; dream-world wings intact on both sides; campaign occupies the revealed central space.

Verdict: the stills read as a folding screen. F0 is a flat rectangle split down the middle, not a room with floor, ceiling, and depth. F1–F4 open that rectangle from the center like double doors or a book. Floor and ceiling show up as small flaps. The beige volume appears in the gap, but the event is still a pair of leaves parting.

**FAILED — MECHANISM NOT YET SOLVED**
