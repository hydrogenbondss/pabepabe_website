**UNAPPROVED — MECHANISM R&D**

# Gate 01 — fold-mechanism-v4 (spatial reorientation)

Deterministic interior test. Python + NumPy + Pillow only. No Runway. No Blender. No A2-3.

## Verdict

**FAILED — WRONG MECHANISM FAMILY**

After reading `F0.png`–`F4.png`: the sequence shows a large rigid slab/assembly tilting around the pier and uncovering a warm volume through a wedge-shaped gap. That reads as a moving architectural prop / panel / shutter opening, not as one continuous place whose configuration reorients so the campaign world becomes the depth you are looking into. Campaign appears as a corner recess under the tilted mass, not as the reoriented forward spatial condition of the same room. No partial success.

## Exact rotation axis

- **Direction:** `+Z` (away from the viewer / along room depth)
- **Passes through:** pier centerline at world `(x=0, y=1.20 m)` — `AXIS = (0.0, 1.20, *)`
- **Motion:** right-hand roll about that axis only (no translation, no scale, no bend)
- **Angles:** F0 `0°`, F1 `8°`, F2 `25°`, F3 `50°`, F4 `70°`

## Moving components (one rigid assembly)

- Large right wall plane (with thickness)
- Ceiling plane attached to that wall (spans toward the left abutment)
- Full-width far structural return (closes the dream room at θ=0; rolls with the L)
- Near-end wall return + mid-height structural web (mass continuity, not a door leaf)

## Fixed components

- Near-field and continuing cool floor under the camera (planted)
- Left side wall (+ far-edge abutment strip)
- Near ceiling strip overhead at the camera
- Near right lower wrap
- Pier core (hinge mass along depth)

## Campaign volume

Built as a real spatial depth **behind** the dream far return (`z ≈ 3.55 → 6.80`):

- receding warm floor
- far wall
- left/right side continuity
- ceiling
- mid-depth side buttresses (depth markers, not a portal frame)

Tone is a different neutral (warm) from the cool dream room. Intended to be **exposed by the turn**, not slid in as a second room box. In the rendered frames it still reads as a wedge reveal under a tilted mass — hence the fail.

## Camera

Locked inside. Eye ≈ `1.55 m`. ~35–38 mm horizontal FOV. Look forward along `+Z`. No dolly, no orbit, no exterior pullback.

## Limitations

- Software z-buffer rasterizer; flat matte Lambert only
- Roll about `+Z` on a far return inevitably clears a sectoral gap in the picture — hard to avoid “opening / panel” reading
- Does not achieve “ROOM → REORIENTATION → NEW SPATIAL CONDITION” without reading as prop/gap
- Axis was kept depth-wise (`+Z` through pier); not a picture-plane vertical door hinge

## Regenerate

```bash
python3 fold-mechanism-v4.py
```

## Outputs

- `F0.png` … `F4.png`
- `fold-mechanism-v4.py`
- `FOLD-PLAN-DIAGRAM.png`
- `FOLD-ELEVATION-DIAGRAM.png`
- `FOLD-MECHANISM-V4-CONTACT-SHEET.jpg`
- `README.md`
