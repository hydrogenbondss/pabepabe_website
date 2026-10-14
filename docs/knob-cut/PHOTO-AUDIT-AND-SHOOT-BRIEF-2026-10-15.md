# The Same Knob, Two Jobs: photo audit and shoot brief (15 Oct 2026)

Product: KNOB Script Bag Long, Black + Canvas (Shopify variant 48863316902040).
Concept: a real door knob, one hard cut, the same KNOB hardware on the bag, then the shop.

## 1. Does a genuine matched photo pair exist? No.

| Source | What was checked | Result |
|---|---|---|
| Live Shopify, `pabepabeofficial.com/products/knob-script-bag-long.json`, read 14 Oct 2026 23:59 HKT | All 52 product images | Every image is 800 × 800. The Black + Canvas variant photo is `IMG_6288.jpg`; its lock is about 30 px wide. Too small for the cut (needs ≥ 2048 px short side). |
| Repo `references/pb14-products/` | All 211 images, measured | Only 2 images reach 2048 px (horn bag, ocarina); neither is a KNOB product. Everything else is an 800 px web export. There is no KNOB Script Bag Long folder at all. `IMG_3662` (KNOB Script baguette mini, black) is 800 px. |
| PB14 full-size masters (`大图`, ~743 MB) | Named in `references/pb14-products/README.md`, not in the repo | Held by the brand. They are PB14 products, so they would not contain the Bag Long either. |
| Door photo | Any photo of a real KNOB lock fitted as a door handle | None exists anywhere. |

Evidence only (not usable as final photography): `IMG_6288` (Shopify) shows a round all-silver lock with a keyhole on a pointed black flap, the same style as `IMG_3565` / `IMG_3662`. Hardware match: likely, not verified, until a close-up of the Bag Long's own lock exists.

## 2. Missing shots (both required)

1. **Bag shot.** The real KNOB Script Bag Long, Black + Canvas. Macro, straight-on, KNOB centred, lock in the closed position.
2. **Door shot.** The genuine production KNOB lock (same part as the bag) fitted at the edge of a real door where a handle sits. Not a lookalike knob, not a copy.

Each in two framings: tall (phone, 9:16) and wide (desktop, 16:9). Source ≥ 2048 px on the short side. No text, price or logo overlay.

## 3. Shoot brief

- Same camera on a locked tripod, same macro lens, same focal length, same working distance, same straight-on angle for both shots.
- KNOB at the exact same point in frame (centre); keyhole at the same rotation.
- One soft key light from the same side in both, so the highlight on the polished silver sits in the same place.
- Shoot the bag first; that frame is also the close-up that confirms the hardware match against `IMG_3662`. If the lock differs, stop before the door shot.
- Deliver: `door-phone`, `door-desktop`, `bag-phone`, `bag-desktop` as full-res masters plus WebP exports, into `public/assets/knob-cut/`, then fill `src/experience/knob-cut-config.js` (after approval per `docs/ASSET-APPROVAL.md`).
- Retouching: dust and exposure only. No AI alteration of the hardware.

## 4. Hardware sourcing: message to the brand (DRAFT, NOT SENT)

No supplier or brand-stock contact is recorded in the repo or the team notes. This draft is for Jeffrey to approve and to say who it goes to.

> Hi, for the PabePabe website entrance we need to photograph the real KNOB turn-lock fitted to a door. Could you supply one spare production KNOB lock (the round polished-silver turn-lock with keyhole used on the KNOB Script Bag Long, Black + Canvas), loaned or bought? We'd also like one KNOB Script Bag Long in Black + Canvas for a macro shoot of the same lock. If you have full-resolution masters of the Bag Long (the IMG_52xx / IMG_62xx series on the store), those would help too. Thank you.

## 5. Next production step

Jeffrey approves the draft above and names the recipient; once the lock and the bag are in hand, the Photo Shoot Producer shortlists photographers for his approval. Nothing is bought, booked or sent until then.
