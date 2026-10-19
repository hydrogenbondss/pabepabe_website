# PB14 campaign shoot manifest

> **CREATIVE LOCK — 19 OCTOBER 2026.** This file is historical/reference material, not the active source of truth. Follow the root [PABEPABE_CREATIVE_ROADMAP.md](../PABEPABE_CREATIVE_ROADMAP.md) for the approved four-scene campaign, product assignments, door direction, transitions and execution gates. It supersedes conflicting details below, including the old five-scene/On-Off plan, the flying-Mini route and “The Same Knob, Two Jobs” hard-cut entrance. Do not use this file to reopen or override those decisions.


None of these assets exist. There is no campaign film, no campaign still, and no campaign poster. Do not substitute the homepage development slate, `docs/v5-journey.mp4`, or the product photos in `references/pb14-products/`. Those product photos are the objects. They are not this shoot. Do not recolour them.

The homepage stays: door, dream world, surface, development slate, shop. The slate is a placeholder (`development-placeholder`). The shop is not redesigned here. Until a real final frame exists, the film exit dock stays on `knob-bag-large`.

Data: `src/data/campaign.js`. `status: pending`. `assetsPresent: false`. Every `src` is null. Real files use role `real-campaign`. The slate and the v5 walkthrough stay `development-placeholder` under `NOT_CAMPAIGN`.

## Shared world

One physical event, 18–24 seconds. Not a montage and not a second site. Same place as the dream world, different distance.

One lighting logic. One material family. One architectural vocabulary: the arch, the floor, the night. One camera. Large negative space. Tactile grain. Scarce colour. Yellow is a signal (`#F2CD5C` on navy, `#CC9412` on cream), not a field.

BODY, WORLD, and OBJECT are distances into that place, not three styles. Emphasis, not a quota: OBJECT ~25%, BODY ~40%, WORLD ~35%.

The bag replaces something ordinary. One wrong thing per major frame. Nobody reacts. The person, if present, is deadpan and does not fill the frame.

Type is not baked into the picture. The live site sets it beside the image, in the three faces already loaded:

- Editorial — Instrument Serif, weight 400, literary, scarce.
- Structural — Archivo, including the heavier weight already in use (600), for names and architectural scale.
- Technical — IBM Plex Mono, tiny metadata.

No new face. No second palette.

## Cast

Three heroes, one world. Supporting variants are secondary stills. Teal is excluded (`croc-blue`, the dark teal folders). Do not invent a colour.

| Role | Cast id | Name | Product page | Product reference — not campaign |
|---|---|---|---|---|
| LINE | `knob-script-long` | KNOB Script Long | `knob-script-bag-long` (live) | `references/pb14-products/knob-script-baguette/` |
| SCALE | `knob-script-long-mini` | KNOB Script Long Mini | None. No handle, price, or cart line | `references/pb14-products/knob-script-baguette-mini/` except `croc-blue` |
| MONUMENT | `flute-boston` | Flute Boston | None. No handle, price, or cart line | `references/pb14-products/flute-boston/` — cream is the object already in the dream world. Not campaign photography |

LINE: elongated silhouette against architecture, rails, body, shadow. Graphic, not styled.

SCALE: small object, large serious space. Not cute.

MONUMENT: spatially dominant. Sit without a person is allowed. Do not recolour the cream.

| Cast id | Name | Role | Product page |
|---|---|---|---|
| `knob-croc` | KNOB crocodile | Secondary. Material and colour, selective. Not a hero | None. Exclude `croc-blue`. No cart line |
| `knob` | KNOB | Continuity. Current film exit until the commerce-bridge frame exists | `knob-bag-large` |

Other PB14 colourways in `references/pb14-products/` (Boston black, Script Long Mini cream / black / linen / croc-black / croc-red / grey-white stripe, KNOB mini croc except teal) may appear only as secondary stills inside the same event. They are not equal heroes. Lychee reshoots, Horn Bag, and Ocarina are not this cast.

## Deliverable slots

All unshot. A null in `src/data/campaign.js` is the empty hook. Do not point one at the slate.

| Slot | Stored as | Crop | Status |
|---|---|---|---|
| Hero film | `CAMPAIGN.film` (`source`, `poster`, `crops`) | 16:9 desktop and 9:16 mobile, same event, separate framing. First frame and last frame | pending, null |
| Desktop hero still | `CAMPAIGN.heroes.desktop` | Landscape | unshot, null |
| Mobile hero still | `CAMPAIGN.heroes.mobile` | Portrait. Own framing, not a centre crop of the desktop still | unshot, null |
| Poster / reduced motion | `CAMPAIGN.heroes.poster`, `CAMPAIGN.heroes.reducedMotion`, and each frame `crops.poster` / `crops.reducedMotion` | A still of the same event | unshot, null |
| World, Body, Object, detail | `CAMPAIGN.images.world` / `.body` / `.object` / `.detail`, and the frame `state` below | Distances into one place. Detail is material, not its own scene | empty, unshot |
| Social / portrait crops | Each frame `asset.crops.mobile` and `socialRole` | 9:16 social portrait, and a crop that survives the shop dock (4:5 below 860px). Not a letterboxed 16:9 | unshot, null |
| Commerce bridge | `hold-commerce` (the hold) after `hero-settle` (the match) | Last frame of the film. See below | unshot, null |

## Frames

All rows are unshot. Timing can change when footage exists. Desktop crop, mobile crop, poster, and reduced-motion fallback on every row are empty hooks (`asset.crops`).

| Id | Product | State | Orientation | Website role | Social role | Film | Framing |
|---|---|---|---|---|---|---|---|
| `threshold-knob` | KNOB (`knob-bag-large`) | WORLD | landscape | Film open | Still | 00–03 | The product is the door’s knob. Doorway, real knob height. Person absent, or deadpan and small. Type space: yes |
| `boston-monument` | Flute Boston — MONUMENT | OBJECT | landscape | Object still | Still | 03–07 | Sitting, no person required. Monumental against the one curve. Type space: yes |
| `boston-world` | Flute Boston — MONUMENT | WORLD | landscape | Brand still | Still | 03–07 | Same placement, further back, so the bag occupies the architecture. Type space: yes |
| `script-long-object` | KNOB Script Long — LINE | OBJECT | landscape | Object still | Still | 07–11 | Closer on the same pass. Sculpture on a ledge or in a doorway. Elongated silhouette. Type space: yes |
| `script-long-body` | KNOB Script Long — LINE | BODY | landscape | Worn still | Still | 07–11 | Worn or carried. The line of the bag against the body and the architecture. Model does not dominate. Type space: yes |
| `long-mini-object` | KNOB Script Long Mini — SCALE | OBJECT | landscape | Object still | Still | 11–14 | Closer, still serious. Not cute. Type space: yes |
| `long-mini-body` | KNOB Script Long Mini — SCALE | BODY | landscape | Worn still | Still | 11–14 | Carried. Deadpan. The room stays large. Type space: yes |
| `long-mini-scale` | KNOB Script Long Mini — SCALE | WORLD | landscape | Brand still | Still | 11–14 | Small object, large space. Same room. Type space: yes |
| `coexistence` | The cast together | WORLD | landscape | Brand still | Still | 14–18 | The objects share the room. Nobody reacts. One domestic cue still in place. Type space: yes |
| `hero-settle` | Not assigned | OBJECT | landscape | Match before the bridge — not built | Still | 18–22 | Stable. One recognisable product. Do not choose the SKU until this frame exists. Type space: yes. No type in the file |
| `hold-commerce` | Same object as `hero-settle` | OBJECT | landscape | Commerce bridge — not built | Still | 22–24 | The hero frame held. Shop dock stays `knob-bag-large` until this file exists. Type space: yes. No type in the file |
| `croc-material` | KNOB crocodile, teal excluded | OBJECT | detail | Detail | Detail | Not its own band. A still inside the same event | Material and colour only. Selective. Not a colour story. Type space: no |

12 rows. All unshot. All `worksAsStill`.

## Mobile

The live site already splits the entrance. The shoot has to match that, not centre-crop the desktop.

- Phone, width ≤ 760: cropped door plate, the mobile world (fewer, larger objects), film `plate-9x16` while pending. Campaign file: `campaign-9x16`, own framing.
- Tablet portrait, width 761–1099 and taller than wide: mobile world, wide door plate. Do not assume the phone door crop is the tablet door.
- Shop dock below 860px is 4:5, `object-fit: cover`. On desktop the dock is the left column, about 3:4, also covered. Keep the object inside the central 60%.

Required mobile files, all unshot: mobile hero still, 9:16 film, per-frame `crops.mobile`, and a commerce-bridge frame that survives the 4:5 dock.

## Commerce bridge

`hold-commerce` is the frame that must enter the existing shop. It replaces the slate’s last frame in the dock (`/assets/film/dev/plate-last.webp` today). It does not replace the shop.

The dock sits on cream `#F5EFDD`, tile ground `#ECE4CD`. Type stays in the column beside it: Instrument Serif for the literary line, Archivo 600 for the product name, IBM Plex Mono for the metadata. A frame with type inside it will be cropped, as the slate’s caption already is.

The object has to be still, recognisable, and on a clear surface, in the same light and material as the rest of the event. Navy `#0E1B3D` may remain the night behind it. It must not introduce a white seamless, a second palette, or yellow as a field.

`FILM.exit.productId` stays `knob-bag-large` until this frame exists. Do not retarget the dock in advance.

## What this is not

- No separate locations and no cutaway montage.
- No teal. No Living/Room. No Collection 10. Those names are not shoot direction.
- No prices or product pages for Flute Boston, Script Long Mini, or the croc colourways.
- No website effect, development slate, or v5 walkthrough standing in for the shoot.
- No type set onto the photograph.
