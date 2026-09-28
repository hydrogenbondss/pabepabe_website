# UNAPPROVED — MECHANISM R&D

## E1 — Envelope Slide

Status: **PASS**

### Rigid components
- Dream World shell as one parented assembly: floor, left wall, right wall, back wall, ceiling (5 rigid quads).
- All motion is translation on +X only. No rotation, scale, bend.

### Fixed components
- Pier/core (vertical volume at room center). Does not travel.
- Camera: fixed one-point, looking into the room. Locked all frames.

### Axis / direction
- Translation along world +X.
- F0 → F4: shell shifts right as one body; campaign volume appears in the space the shell vacates beside the core.

### What reveals the campaign world
- Lateral clearance: as the intact shell moves aside, the warmer campaign spatial volume (floor, rear, sides, ceiling) occupies the uncovered region next to the fixed core. No central doorway cut.

### Known limitation
- Painter’s algorithm / depth ties can leave thin seam leaks of campaign tone at floor–back and ceil–back junctions at early frames.
- Schematic only; no true occlusion mesh.

### Verdict (after reading F0–F4.png)
**PASS** — F0 reads as a coherent interior volume (receding floor, ceiling, side walls, back, fixed pier), not a flat panel elevation. Across F1–F4 the floor and ceiling travel with the walls as one shell; the sequence does not read as a door, folding screen, shutter, window, or portal.
