# Open decisions and external dependencies

Items below are not approvals. The phase roadmap determines when each decision must be settled.

**Composition issue recorded 17 Oct 2026:** the master creative direction's architectural-threshold opening and the later same-scale hardware-macro brief are in tension under the shortened two-still runtime. The fitting must be physically at normal handle height near the latch edge, never centred on the whole door leaf. Art-director recommendation: a tight but contextual latch-side detail, keeping door-edge/jamb cues, matched to the selected bag's lock close-up. This reconciles readability and visual matching, but the exact composition has **not** been confirmed as final client-approved artwork. Keep all four slots empty until that approval is recorded.

## Creative / production

1. **Entrance concept and product** — The Same Knob, Two Jobs is the selected two-frame concept; runtime is door hold 400 ms → one hard cut → bag-hardware hold 600 ms → shop (1.5 s maximum). The selected product is **KNOB Script Bag Long, Black + Canvas**, Shopify variant ID `48863316902040`. The black croc KNOB Script Long Mini is reference material only and is not an approved substitute. No production image is yet approved.

2. **Target KNOB product source truth** — the locked creative target is **KNOB Script Bag Long, Black + Canvas** (https://pabepabeofficial.com/products/knob-script-bag-long), Shopify product ID `9071191228568`, variant ID `48863316902040`. The 14 Oct 2026 repository read recorded HK$2,500 and `available: true`. The public product page currently displays HK$2,500 and “Add to cart”, while also showing a site-wide stock-instability delivery warning and a pre-order notice promising deliveries after 20 June 2026 (a date now past). Neither the visible button nor the old catalog read establishes current variant inventory or a trustworthy delivery date. Current variant-level purchasability therefore remains **UNRESOLVED**; confirm through an authorized Shopify/admin check before launch. The image set is only 800 × 800 and the lock is too small to verify. Do not substitute the Long Mini or KNOB Mini.
3. **Door / setting photography** — create a deliberate door-and-setting photograph that suits the current storyboard; old door, jamb and impossible-perspective plates remain unapproved/rejected. Plan desktop and portrait compositions separately.
4. **KNOB hardware match** — the current 98×98 crop is provisional. Capture a source-accurate macro at 2048px or more on the long edge and a matching view of the same verified hardware design on the ordinary door. No generation or upscale substitute.
5. **Campaign film** — real 18–24 second human/editorial campaign footage is missing. Do not point the film slot at the website walkthrough MP4.
6. **Film entry and exit frames** — choose the transition from real first/last frames after they exist; do not commit the experience to a placeholder-based match cut.
7. **Launch without the final film** — decide explicitly whether to delay launch or remove/collapse the film beat. Never ship a fake campaign and call the act complete.
8. **Notable products** — current provisional candidates are in the merchandising data; keep the set genuinely curated and capped at five. Confirm exact SKUs and whether this remains manually curated or moves to a Shopify metafield.
9. **Sound** — default silent, with no autoplay audio unless explicitly approved.

## Catalog, operations and domain

10. Confirm any uncertain series/collection mapping in the Shopify catalog before launch.
11. Verify source quality and licensing for all product/body photography; reshoot if the only available image is reseller imagery.
12. Confirm Instagram and Xiaohongshu handles before linking them.
13. Confirm returns window, dispatch times and shipping policy against current business facts.
14. **Canonical domain** — repository docs currently refer to pabepabe.com while Shopify is on pabepabeofficial.com. Verify the canonical storefront, redirects, canonical/SEO URLs and checkout handoff.
15. **Release branch** — reconcile the candidate branch with the six commits present on cursor/pabepabe-production-2ab4 but absent from cursor/s-tier-pabepabe before production deployment.

## Technical decisions already made

- The current entrance is a bounded two-still hard cut, not a one-camera/reversible scroll journey. The legacy camera journey is QA-only at `?journey=1`; preserve the shop-first fallback until assets are approved.
- Keep direct skip-to-shop, user-interaction cancellation and returning-visitor bypass; the campaign film is a separate module, not the entrance transition.
- Respect reduced motion, keyboard input and mobile composition.
- Do not use the rejected door-open clip if it morphs the product between shapes.
- Do not promote any plate marked pending/rejected in the asset-approval checklist.
