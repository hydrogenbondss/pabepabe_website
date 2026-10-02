# PabePabe image review — candidates only

Human approval is still required. Nothing in this folder replaces a live plate.

The large candidate PNGs were recorded in `7ce2b5d` (`Add runway review candidates, not the live door plates.`). They are no longer tracked on this branch. `build/` ignores them. This file and `contact-sheet.webp` stay tracked so the review can be read without shipping multi-megabyte plates. Do not copy any candidate into `public/` or `dist/`.

Production files `public/assets/world/door-master.webp` and `door-leaf.webp` are unchanged. `public/assets/cutouts/knob-hardware-hires.png` is still 98×98.

Preview of the candidates was done from the PNGs. No new Runway generation was made for this note.

All original plates are 2752×1536 (16:9). `contact-sheet.webp` is a lightweight recompress of the contact sheet (about 16KB) for the index. The full PNGs remain in commit `7ce2b5d`.

## Approval checklist

Every item stays unchecked until a human approves the real production file. See `docs/ASSET-APPROVAL.md`.

- [ ] door master approved by human
- [ ] leaf derived from same camera/geometry
- [ ] fixed jamb matches master camera
- [ ] hardware source-accurate macro supplied
- [ ] mobile crop approved
- [ ] hallway plate approved
- [ ] match plate contains no invented product
- [ ] production WebP/AVIF derivatives generated
- [ ] desktop and mobile screenshots reviewed

## Verdicts

- door-master-candidate-01: reference direction only, not approved for production. Conventional, slightly plastic.
- door-leaf-candidate-02: correct extraction type, edge fringe must be fixed before any production use. Not approved.
- door-leaf-candidate-01: rejected, different door.
- both jambs: rejected, camera does not match.
- hallway-candidate-02: plate reference only, not approved. Bright left slit competes with the product path.
- hallway-candidate-01: rejected. Infinite nested portal, more than two thresholds.
- both match plates: rejected (invented bag / person).
- commerce-bridge-candidate-01: empty compositing test only, diagonal wedge is not the final bridge.
- commerce-bridge-candidate-02: rejected. Invented black envelope clutch.

## door-master-candidate-01.png — not approved

- Prompt: A
- Pixels: 2752×1536 RGB
- Layer: closed/ajar threshold master
- Notes: one charcoal timber door in a night void, two-panel moulding, a narrow warm opening, a few stars, a floor shadow, no lock, no text, no moon, no stairs, no cone, no sphere. Night sample near #0B1627, door charcoal, opening warm cream. The render is smooth and slightly plastic, and the corridor is a conventional hall.
- Verdict: reference direction only, not approved for production. Conventional, slightly plastic.

## door-leaf-candidate-01.png — rejected

- Prompt: B, with the master as a reference
- Pixels: 2752×1536 RGB
- Layer: intended moving leaf
- Notes: this is a different door. It is frontal, the panel layout does not match the master, hinge knuckles are visible, and the checkerboard is painted into an RGB file. There is no alpha channel.
- Verdict: rejected, different door.

## door-leaf-candidate-02.png — not approved

- Prompt: local cut of door-master-candidate-01, not a second generation
- Pixels: 2752×1536 RGBA
- Layer: moving leaf, same frame as the master
- Notes: the timber slab only, same two-panel moulding and camera as the master, real transparency around it. The edge is a mask, so a fringe must be fixed before any production use.
- Verdict: correct extraction type, edge fringe must be fixed before any production use. Not approved.

## door-jamb-candidate-01.png — rejected

- Prompt: C, with the master as a reference
- Pixels: 2752×1536 RGB
- Layer: intended fixed reveal behind the leaf
- Notes: night blue on the left, warm cream corridor, dark wood jamb. The camera is a different, tighter view than the master.
- Verdict: rejected, camera does not match.

## door-jamb-candidate-02.png — rejected

- Prompt: local removal of the leaf from the master
- Pixels: 2752×1536 RGB
- Layer: attempted fixed reveal in the master camera
- Notes: the hole where the leaf was is still a visible lighter rectangle, and the floor shadow is smeared. It does not match the master camera as a finished jamb.
- Verdict: rejected, camera does not match.

## hallway-candidate-01.png — rejected

- Prompt: D
- Pixels: 2752×1536 RGB
- Notes: infinite nested portal with a glowing arch. More than two thresholds.
- Verdict: rejected.

## hallway-candidate-02.png — not approved

- Prompt: D, regenerated once with a stronger avoid line
- Pixels: 2752×1536 RGB
- Notes: one warm slot of light, two nested thresholds, a floor that rises slightly, an empty central lane. The left wall has a bright vertical slit that competes with the product path.
- Verdict: plate reference only, not approved. Bright left slit competes with the product path.

## match-plate-candidate-01.png — rejected

- Prompt: E
- Pixels: 2752×1536 RGB
- Notes: Runway invented a boxy tote with one handle and a spout.
- Verdict: rejected (invented bag).

## match-plate-candidate-02.png — rejected

- Prompt: E, regenerated once with a stronger empty-lane avoid line
- Pixels: 2752×1536 RGB
- Notes: a person-like figure with outstretched arms, motion blur, and a floor shadow.
- Verdict: rejected (invented person).

## commerce-bridge-candidate-01.png — not approved

- Prompt: F
- Pixels: 2752×1536 RGB
- Notes: no bag, no text, no buttons, a flat warm ground, one soft contact shadow, a night-blue band. The band is a flat diagonal wedge, not a receding room.
- Verdict: empty compositing test only, diagonal wedge is not the final bridge.

## commerce-bridge-candidate-02.png — rejected

- Prompt: F, regenerated once with a stronger avoid line
- Pixels: 2752×1536 RGB
- Notes: Runway drew a new black envelope clutch.
- Verdict: rejected.

## contact-sheet.webp

Lightweight contact sheet kept in the index. One tile per slot from the original `contact-sheet.png` in `7ce2b5d`. The large PNG is no longer tracked.

## Hardware

`public/assets/cutouts/knob-hardware-hires.png` is still 98×98. It was not upscaled, renamed, or replaced. No clasp was generated. No 2048 file was written into `public/`.

Official product files in the repo are too small to yield a clean 2048 clasp. The largest cutout checked, `assets-src/cutouts/knob-large.png`, is 760×1427. Published KNOB frames top out at 1200px on the long side and are full-product photographs, not a clasp macro. `src/experience/config.js` keeps `hardwareProvisional: true` and `hardwareStatus: 'provisional-source-crop'`.

Dependency: a dedicated macro photograph or render of the real KNOB clasp, at least 2048px on the measured edge. Do not ship the 98px crop as final hardware.
