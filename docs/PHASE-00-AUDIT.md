# Phase 00 — Repository and Creative Audit (18 October 2026)

**Status:** The original creator-directed spatial journey has been restored as the working creative source of truth. Final art, full-resolution source assets and the real campaign film remain unapproved or unavailable.  
**Creative authority:** [CREATIVE-DIRECTION-RESET-2026-10-18.md](./CREATIVE-DIRECTION-RESET-2026-10-18.md)  
**Commerce plan:** [COMMERCE-EXPERIENCES-2026-10-18.md](./COMMERCE-EXPERIENCES-2026-10-18.md)  
**Roadmap:** [PHASE-ROADMAP.md](./PHASE-ROADMAP.md)

## 1. Current intended journey

**Centered door in a surreal wall → scroll through the threshold → PB14 Script Long Mini flies ahead, its two long handles acting as wings → hallway progressively becomes PabePabe's object-world → seamless transition to the real campaign film → ecommerce.**

The creator says this is the same idea they have consistently described. The 11–17 October hard-cut-only restriction, no-scroll instruction, removal of the flying bag, and separation of the campaign film were assistant-authored narrowing. They are superseded and must not be repeated as client decisions.

## 2. Code reality

- The repository already contains a scroll/camera journey in src/experience/journey.js and a journey configuration in src/experience/config.js.
- The normal homepage currently hides that journey outside ?journey=1, and the separate hard-cut module bypasses to the shop while its photo slots are empty.
- The current legacy flight selector points to /assets/cutouts/knob-mini.webp. That is the current store KNOB Mini, not the unreleased Script Long Mini the creator specified for the flight.
- Current world assets are not yet the intended final world. The door uses a separate door master/wall plate plus a door-leaf plate; the wider hallway is currently underdeveloped and does not yet grow progressively into PabePabe's object-world.
- The campaign config marks real campaign footage as pending. A development slate or web walkthrough is not the actual campaign.
- The hard-cut candidate's CI history verifies that its fallback/interaction implementation works; it does not prove that the hard-cut concept is correct or launch-ready.

## 3. Product and asset facts

- The PB14 assets under references/pb14-products/knob-script-baguette-mini/croc-black/ include the Script Long Mini reference, with two long handles and a round silver KNOB fitting. IMG_3608.JPG and IMG_3608.png are 800 px web assets/cutout reference; use them for analysis and blocking only.
- Obtain the full-resolution brand master for final flight, a source-quality macro to verify the precise hardware model/finish, and real source-accurate door/hall/campaign assets. Do not fabricate or redraw hardware or distort the bag's body/handles.
- The publicly listed KNOB Script Bag Long, Black + Canvas (variant 48863316902040) is a separate commerce product. Its current fulfilment is unresolved due the storefront's stock-instability warning and an old pre-order date. Do not treat it as the new flight object or assume it is currently fulfilable.
- Final client approval for the exact wall-surrealism treatment, hallway beat design and campaign seam has not been established by code or existing notes.

## 4. What changed in the source of truth

- [MASTER-CREATIVE-DIRECTION.md](./MASTER-CREATIVE-DIRECTION.md) now describes the scroll-led door → flight → hallway → campaign → shop narrative.
- [ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md](./ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md) is now an archival redirect; its hard-cut-only conclusions are not current.
- [HOMEPAGE-SEQUENCE.md](./HOMEPAGE-SEQUENCE.md) and [PHASE-ROADMAP.md](./PHASE-ROADMAP.md) define the restored journey and explicit production gates.
- [COMMERCE-EXPERIENCES-2026-10-18.md](./COMMERCE-EXPERIENCES-2026-10-18.md) proposes the PDP try-on pilot and Visitor → Collector → Keeper membership tiers.

## 5. Required next gates

1. Approve the narrative/storyboard logic and specific surreal wall/hall treatment before final visual asset production.
2. Obtain the actual Script Long Mini source master and verify the hardware match.
3. Plan and produce the real 18–24 second campaign film so its opening continues the hallway and its end can hand off to commerce.
4. Restore the scroll journey on normal visits, use the correct flight object and test the complete progression.
5. Pilot try-on with a currently shoppable bag and validate membership thresholds/operations before implementing a loyalty service.
6. Pass current CI and manual rendered-frame review. Real iPhone/Safari and screen-reader checks remain unperformed until actually performed.

No production merge, deploy, supplier contact, purchase, commission or paid-service signup is authorized by this audit.
