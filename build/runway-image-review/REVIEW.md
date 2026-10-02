# PabePabe image review — candidates only

Human approval is still required. Nothing in this folder replaces a live plate.

Checkpoint: `50fa1339374b07f47cfe79678f37109ff2c46c49` on `cursor/s-tier-pabepabe`  
Message: `feat: restore reachable journey and commerce composition`  
Production files `public/assets/world/door-master.webp` and `door-leaf.webp` are unchanged from that commit.

Preview: `http://127.0.0.1:4180/` was not listening. Ports 4173 and 4174 were left running. No new server was started. Review was done by opening the PNGs.

Runway credits: 1637 before, 1457 after. Nine image generations. No video. No credit purchase.

All plates are 2752×1536 (16:9). Palette checks below are sampled pixels, not a full grade.

## door-master-candidate-01.png — PASS

- Prompt: A
- Pixels: 2752×1536 RGB
- Layer: closed/ajar threshold master
- Acceptable: one charcoal timber door in a night void, two-panel moulding, a narrow warm opening, a few stars, a floor shadow, no lock, no text, no moon, no stairs, no cone, no sphere. Night sample near #0B1627, door charcoal, opening warm cream.
- Not acceptable: the render is smooth and slightly plastic, and the corridor is a conventional hall rather than a strongly impossible proportion.
- Verdict: PASS. No hardware to mask.

## door-leaf-candidate-01.png — FAIL

- Prompt: B, with the master as a reference
- Pixels: 2752×1536 RGB
- Layer: intended moving leaf
- Acceptable: nothing that can be composited
- Not acceptable: this is a different door. It is frontal, the panel layout does not match the master, hinge knuckles are visible, and the checkerboard is painted into an RGB file. There is no alpha channel.
- Verdict: FAIL. Do not treat this as the same door.

## door-leaf-candidate-02.png — PASS

- Prompt: local cut of door-master-candidate-01, not a second generation
- Pixels: 2752×1536 RGBA
- Layer: moving leaf, same frame as the master
- Acceptable: the timber slab only, same two-panel moulding and camera as the master, real transparency around it, warm opening edge kept, floor shadow left out, no lock.
- Not acceptable: the edge is a mask, so a one-pixel fringe is possible. It is not an independent photograph.
- Verdict: PASS for review. Use this leaf, not candidate 01.

## door-jamb-candidate-01.png — FAIL

- Prompt: C, with the master as a reference
- Pixels: 2752×1536 RGB
- Layer: intended fixed reveal behind the leaf
- Acceptable: night blue on the left, warm cream corridor, dark wood jamb, no lock, no text, no people.
- Not acceptable: the camera is a different, tighter view than the master. It will not sit behind the master leaf.
- Verdict: FAIL. Best of the two jamb fails, which is why it is on the contact sheet.

## door-jamb-candidate-02.png — FAIL

- Prompt: local removal of the leaf from the master
- Pixels: 2752×1536 RGB
- Layer: attempted fixed reveal in the master camera
- Acceptable: the warm opening and the right jamb stay in the master's frame, and there is no lock.
- Not acceptable: the hole where the leaf was is still a visible lighter rectangle, and the floor shadow is smeared.
- Verdict: FAIL.

## hallway-candidate-01.png — FAIL

- Prompt: D
- Pixels: 2752×1536 RGB
- Layer: gallery corridor
- Acceptable: night blue, a central lane, no people, no products, no text.
- Not acceptable: it is an infinite nested portal with a glowing arch. That is the generic corridor the negative list rejects, and there are more than two thresholds.
- Verdict: FAIL.

## hallway-candidate-02.png — PASS

- Prompt: D, regenerated once with a stronger avoid line
- Pixels: 2752×1536 RGB
- Layer: gallery corridor / travel lane
- Acceptable: one warm slot of light, two nested thresholds, a floor that rises slightly, hairline marks, an empty central lane, no people, no products, no moon, no stairs. Wall sample near #152038.
- Not acceptable: the floor has a mild sheen, and the left wall has a bright vertical slit.
- Verdict: PASS.

## match-plate-candidate-01.png — FAIL

- Prompt: E
- Pixels: 2752×1536 RGB
- Layer: campaign first frame / match cut
- Acceptable: low camera, night corridor, warm opening, no text.
- Not acceptable: Runway invented a boxy tote with one handle and a spout. That is a new bag, not an empty lane for the real KNOB Mini.
- Verdict: FAIL. Best of the two match fails. Shown on the contact sheet so the invented bag is visible.

## match-plate-candidate-02.png — FAIL

- Prompt: E, regenerated once with a stronger empty-lane avoid line
- Pixels: 2752×1536 RGB
- Layer: campaign first frame / match cut
- Acceptable: the blue corridor and warm side light are in palette. Wall sample near #0D1A34.
- Not acceptable: a person-like figure with outstretched arms, motion blur, and a floor shadow. No empty lane.
- Verdict: FAIL. Both match slots are used. No third generation.

## commerce-bridge-candidate-01.png — PASS

- Prompt: F
- Pixels: 2752×1536 RGB
- Layer: sweep surface plus night-blue band, for a later product cutout
- Acceptable: no bag, no text, no buttons, a flat warm ground, one soft contact shadow, a night-blue band. Band sample near #132859.
- Not acceptable: the band is a flat diagonal wedge, not a receding room. The sweep sample is about #CCCBC6, darker than Sweep #F5F4F2.
- Verdict: PASS under the empty-sweep rule. A human can still reject the wedge.

## commerce-bridge-candidate-02.png — FAIL

- Prompt: F, regenerated once with a stronger avoid line
- Pixels: 2752×1536 RGB
- Layer: sweep plus architectural band
- Acceptable: the blue blocks do recede, and the ground is warm.
- Not acceptable: Runway drew a new black envelope clutch. A newly designed bag is a fail.
- Verdict: FAIL. Both commerce slots are used.

## contact-sheet.png

2320×1010. One tile per slot: the pass where there is one, otherwise the best fail. The leaf tile is the RGBA cut placed on Deep Night so the transparency is visible. The file on disk is still transparent.

## Hardware

`public/assets/cutouts/knob-hardware-hires.png` is still 98×98. It was not upscaled, renamed, or replaced.

Official product files in the repo are too small to yield a clean 2048 clasp. The largest cutout checked, `assets-src/cutouts/knob-large.png`, is 760×1427, and the metal cluster on it is on the order of a couple of hundred pixels, including highlights that are not the clasp. `public/assets/products/knob-bag-large` and `knob-mini` are not in this repo. No fake 2048 was written into `public/`.

`src/experience/config.js` now has unread fields only: `hardwareStatus: 'provisional-source-crop'`, `hardwareSource: 'official KNOB product photography'`, `hardwareRequiredMinimum: 2048`. Anchors were not moved. Tests still pass (49). This config edit is not in the checkpoint commit.

Dependency: a dedicated macro photograph or render of the real KNOB clasp. Do not ship the 98px crop as final hardware.
