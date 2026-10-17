# The Same Knob, Two Jobs: photo audit and shoot brief (15 Oct 2026)

> **Product decision locked (17 Oct 2026):** use the shoppable **KNOB Script Bag Long, Black + Canvas**, Shopify product ID `9071191228568`, variant ID `48863316902040`. This supersedes the conflicting Long Mini change added to later working notes; no approved change to the selected SKU was established. Minimum source resolution: **2048 px on the long edge**. The selected product's current Shopify images remain 800 × 800 and are not production-quality for this macro.

Entrance product: KNOB Script Bag Long, Black + Canvas. The 14 Oct 2026 Shopify read reported HK$2,500 and `available: true`. The public PDP currently displays HK$2,500 and “Add to cart”, but also shows a site-wide notice that delivery may be longer due to stock instability and a pre-order notice promising delivery after 20 June 2026, a date now past. Those storefront controls do not establish current variant inventory or a reliable fulfilment date. Treat variant-level purchasability as **UNRESOLVED** until confirmed through an authorized Shopify/admin check. The black croc KNOB Script Long Mini images under `references/pb14-products/knob-script-baguette-mini/croc-black/` are comparison-only reference assets, each 800 px, and are **not** the selected entrance product.
Shop only (not the entrance): Flute Boston Croc, black (`references/pb14-products/flute-boston/black/`). Its hardware is the flute bar, not KNOB. **Not on Shopify yet.**
Concept: an ordinary, upright door with genuine verified KNOB production hardware, a 400 ms hold, one hard cut, the same verified hardware design on the actual selected bag held 600 ms, then shop (1.5 s maximum). All four photo slots stay empty until real images are approved.

**Visual capture aid:** [Frame-alignment board](./FRAME-ALIGNMENT-BOARD.svg) — technical schematic only, not a product rendering, reference photograph or approved launch asset. It separates the hardware's normal physical position on the door from its screen-space position inside a close-up crop.

**Hard rule:** the door must use a genuine production hardware unit whose model and finish have been verified against the selected Bag Long. Match the photographed hardware through real camera position, scale and light; do not digitally transplant, redraw or fabricate it. The two shots must show the same hardware design, but do not claim they show the same individual physical unit unless that is true.

## 1. Does a genuine matched photo pair exist? No.

| Source | What was checked | Result |
|---|---|---|
| Live Shopify, `pabepabeofficial.com/products/knob-script-bag-long.json`, read 14 Oct 2026 23:59 HKT | All 52 images for the selected Black + Canvas target | Every image is 800 × 800. The variant photo is `IMG_6288.jpg`; its lock is about 30 px wide. Too small for the cut (needs ≥ 2048 px on the long edge). |
| Repo `references/pb14-products/` | All 211 images, measured | Only 2 images reach 2048 px (horn bag, ocarina); neither is a KNOB product. Everything else is an 800 px web export. There is no KNOB Script Bag Long folder at all. `IMG_3662` (KNOB Script baguette mini, black) is 800 px. |
| PB14 full-size masters (`大图`, ~743 MB) | Named in `references/pb14-products/README.md`, not in the repo | Held by the brand. They are PB14 products, so they would not contain the Bag Long either. |
| Door photo | Any photo of a real KNOB lock fitted as a door handle | None exists anywhere. |

Evidence only (not usable as final photography): `IMG_6288` (Shopify) shows a round all-silver lock with a keyhole on a pointed black flap, the same style as `IMG_3565` / `IMG_3662`. Hardware match: likely, not verified, until a close-up of the Bag Long's own lock exists.

## 2. Missing shots (both required)

1. **Bag shot.** The real KNOB Script Bag Long, Black + Canvas. Capture a high-resolution macro, straight-on, KNOB centred, lock in the closed position.
2. **Door shot.** A normal, upright door fitted with a genuine spare of the exact production hardware model/finish verified on the selected bag. Match size, angle and lighting to the bag macro. No lookalike and no digital cut-out substituted for the physical door hardware.

Each in two framings: tall (phone, 9:16) and wide (desktop, 16:9). Source ≥ 2048 px on the long edge. Door and knob inside the middle third so they survive the phone crop. No text, price or logo overlay.

## 2A. Composition correction and remaining client approval

The door hardware belongs at ordinary handle height on the latch-side stile, near the door edge. It must **not** be installed in the centre of the full door leaf. "Centred in frame" means only the location of the hardware inside a photograph's close-up crop.

There is a genuine tension in the working documents: the master creative direction describes a full architectural threshold (wall, frame, door leaf, floor, depth and light), while the later 2-frame brief asks for closely matched hardware macros. A wide shot makes this small fitting hard to recognize—especially on a phone—whereas an abstract macro would lose the ordinary-door context.

**Art-director recommendation:** photograph a tight architectural detail around the latch-side stile at its normal physical position. Retain the real door edge/jamb, door-leaf surface and enough environmental light/context for it to read as an ordinary door; align the hardware within the crop to the same screen-space target and apparent scale as the bag lock. Do not add an intermediate zoom or a third runtime frame.

This is a recommended reconciliation, **not evidence of final client approval**. If the client requires the full door to be visible in the first still, the scale-match requirement must be reconsidered rather than silently implying that a wide establishing shot and a same-scale macro satisfy both constraints. The final compositions must be explicitly approved before the four production slots are populated.

## 3. Shoot brief

- Same camera on a locked tripod, same macro lens, same focal length, same working distance, same straight-on angle for both shots.
- Align the hardware to the same marked screen-space point within the two close-up crops; match keyhole rotation. This target is a crop alignment rule only—the fitting remains physically near the latch edge at normal handle height on the door.
- One soft key light from the same side in both, so the highlight on the polished silver sits in the same place.
- Shoot the bag first; that frame is also the close-up that confirms the hardware match against the croc-black references (`IMG_3608`–`IMG_3637`). If the lock differs, stop before the door shot.
- Deliver: `door-phone`, `door-desktop`, `bag-phone`, `bag-desktop` as full-res masters plus WebP exports, into `public/assets/knob-cut/`, then fill `src/experience/knob-cut-config.js` (after approval per `docs/ASSET-APPROVAL.md`).
- Retouching: dust and exposure only. No AI alteration of the hardware.

## 4. Hardware sourcing and production dependency (no contact authorized)

The target remains KNOB Script Bag Long, Black + Canvas. The public Shopify photo is too small to establish the exact hardware model/finish, so the part must be verified from a sharp bag macro or reliable production source before the door is photographed. The Long Mini reference imagery is not sufficient evidence to declare the selected product's part identical.

No supplier or brand contact, purchase, loan request, photographer booking or paid commission is authorized by this brief. Do not ask the user to source the part. The next internal step is to establish the production hardware identity and prepare a specific sourcing recommendation for approval; do not contact anyone or spend money without explicit authorization.

The following remains an **unapproved, unsent draft only** and must not be sent until both the hardware model and recipient are verified:

> Hi, for the PabePabe website entrance we need to photograph the real KNOB turn-lock fitted to a door. Could you supply one spare production KNOB lock (the round polished-silver turn-lock with keyhole used on the KNOB Script Bag Long, Black + Canvas), loaned or bought? We'd also like one KNOB Script Bag Long in Black + Canvas for a macro shoot of the same lock. If you have full-resolution masters of the Bag Long (the IMG_52xx / IMG_62xx series on the store), those would help too. Thank you.

## 5. Next production step

Blocker: source-quality photography of the selected Bag Long and a verified matching production hardware unit are not available in the repository. Keep the four production slots empty. Only after the exact hardware is verified and external outreach/spend is explicitly approved should a producer plan the capture; nothing is bought, booked, commissioned or sent by this document.
