# Homepage Sequence — Current Creative Direction

**Overall authority:** [MASTER-CREATIVE-DIRECTION.md](./MASTER-CREATIVE-DIRECTION.md)  
**Entrance authority:** [ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md](./ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md)  
**Runtime / asset status:** [knob-cut/PHOTO-AUDIT-AND-SHOOT-BRIEF-2026-10-15.md](./knob-cut/PHOTO-AUDIT-AND-SHOOT-BRIEF-2026-10-15.md)  
**Status (17 Oct 2026):** concept and runtime are selected; production photography is blocked. PR #11 remains unmerged.

## The entrance — locked runtime

**ORDINARY DOOR + VERIFIED PRODUCTION KNOB HARDWARE (400 ms) → ONE HARD CUT TO THE SELECTED BAG'S MATCHING HARDWARE (600 ms) → SHOP**

The full sequence is capped at **1.5 seconds**. It does not scroll through a camera journey, fly a bag into frame, morph the hardware, or transition into the campaign film. The intro resolves to the shop.

The selected product is **KNOB Script Bag Long, Black + Canvas**, Shopify product ID `9071191228568`, variant ID `48863316902040`. The 14 Oct 2026 catalog read reported HK$2,500 and `available: true`; a 17 Oct public PDP check still showed HK$2,500 and “Add to cart” but also a pre-order notice dated for delivery after 20 June 2026. Current variant-level purchasability is **UNRESOLVED** until verified directly. This selection must not be silently replaced by the unreleased black croc KNOB Script Long Mini.

| Frame | Job | Production requirement |
|---|---|---|
| Door still | Establish a real, ordinary upright door and a memorable, functional KNOB handle. | Real authored setting; hardware model and finish verified against the selected Bag Long; no lookalike or invented details. |
| Bag-hardware still | Let the visitor recognize that same hardware design in its actual product context. | Real macro of the selected Bag Long's own hardware, at least 2048 px on the long edge; exact part identity confirmed before the door is photographed. |
| Shop | Resolve immediately into the working store. | Correct product information and direct purchase routes; no empty blocking layer. |

### Runtime and access rules

- Hold the door frame for 400 ms, cut once, hold the bag-hardware frame for 600 ms, then land on the shop; never exceed 1.5 seconds.
- Deliver separate desktop and phone compositions. Do not rely on a desktop crop as the final mobile art direction.
- Preload/decode all required images before showing the entrance. If any image is missing, fails or times out, or if the visitor interacts before the cut begins, bypass permanently to the shop; do not reveal a late entrance.
- Respect reduced motion, keyboard/touch use, skip-to-shop and returning-visitor bypass. The legacy camera journey is QA-only at `?journey=1`.
- The campaign film remains a separate, real editorial homepage deliverable. Its placement and any film-specific entry/exit treatment are undecided and must not be attached to this entrance.

## What is blocked

No genuine matched production pair exists in the current repository. The available Shopify / reference images are 800 × 800; the selected Bag Long's lock occupies only about 30 px in the recorded store image. The existing 98 × 98 hardware crop is provisional. It is not enough to establish the production part, finish or keyhole orientation, and it cannot be enlarged into acceptable source photography.

The four production slots (door desktop, door phone, bag desktop, bag phone) **must remain empty until approved real images exist**. Therefore the site's current shop-first screen is a safe fallback, not approval of the entrance's final visual design.

## Creative law

- **Concept before effect.** The same-knob context shift is the idea; no extra motion library is needed for one hard cut.
- **Source accuracy.** No generated/reconstructed hardware, digital knob transplant, redrawn product, distorted product details or morph. Do not say the door and bag use the identical physical part unless that is true.
- **Authored setting.** The door must have a deliberate PabePabe identity through material, composition, light and restrained graphic framing—not generic luxury styling, impossible perspective or random surreal props.
- **Static clarity.** Each frame must make sense alone; motion is not allowed to rescue a weak image.
- **Commerce first.** A visitor must be able to bypass the intro and reach shop/product routes directly.

## Approval gates

1. Confirm the actual production hardware model/finish on the selected Bag Long from a high-resolution source or reliable production evidence.
2. Produce the Bag Long macro and matching real door-hardware photograph, plus independently composed desktop and phone frames. Minimum source resolution for the hardware macro: 2048 px on the long edge.
3. Review all four actual production-size images; approve source, crop, focus, scale, keyhole rotation, lighting and product identity before filling the live configuration.
4. Run current CI and rendered-frame review after asset configuration. Automated tests do not substitute for art-direction sign-off. Real-device/Safari and screen-reader testing must be reported as unperformed until actually done.
5. Do not merge or deploy without the separate release review and approval.

Until these gates pass, keep the production image slots empty and the shop-first fallback active.
