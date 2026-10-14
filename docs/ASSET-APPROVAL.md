> **Current entrance direction (2026-10-11):** The live creative direction is [ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md](./ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md). The former impossible-perspective studies are rejected. The ordinary door + KNOB hardware match-cut route requires a source-accurate hardware macro (≥2048px on long edge) and a matching door-handle view. The current 98×98 crop is not production-ready. No door/setting, product macro or campaign image is newly approved by this note.

# Asset approval

The journey is reachable. These production assets are not approved. Do not replace `public/assets/world/door-master.webp`, `public/assets/world/door-leaf.webp`, or `public/assets/cutouts/knob-hardware-hires.png` from the Runway review folder.

Review plates live in git history at `7ce2b5d`. On this branch only `build/runway-image-review/REVIEW.md` and `build/runway-image-review/contact-sheet.webp` stay tracked. The large PNGs are gitignored with `build/` and must not be copied into `public/` or emitted into `dist/`.

Film status stays `pending`. Do not point the film slot at `docs/v5-journey.mp4`.

## Checklist

- [ ] door master approved by human
- [ ] leaf derived from same camera/geometry
- [ ] fixed jamb matches master camera
- [ ] hardware source-accurate macro supplied
- [ ] mobile crop approved
- [ ] hallway plate approved
- [ ] match plate contains no invented product
- [ ] production WebP/AVIF derivatives generated
- [ ] desktop and mobile screenshots reviewed

## Decided review verdicts

These are not approvals.

- door-master-candidate-01: reference direction only, not approved for production. Conventional, slightly plastic.
- door-leaf-candidate-02: correct extraction type, edge fringe must be fixed before any production use. Not approved.
- door-leaf-candidate-01: rejected, different door.
- both jambs: rejected, camera does not match.
- hallway-candidate-02: plate reference only, not approved. Bright left slit competes with the product path.
- hallway-candidate-01: rejected. Infinite nested portal.
- both match plates: rejected (invented bag / person).
- commerce-bridge-candidate-01: empty compositing test only, diagonal wedge is not the final bridge.
- commerce-bridge-candidate-02: rejected. Invented bag.

## Hardware

`hardwareProvisional` stays true while `knob-hardware-hires.png` is the 98×98 source crop. A source-accurate clasp macro of at least 2048 px on the long edge is an external dependency. Product photography in this repo does not contain that crop.

The gate for replacing provisional threshold plates is not passed.
