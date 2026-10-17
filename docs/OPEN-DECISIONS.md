# Open Decisions and External Dependencies

Items below are not approvals. Current creative authority is [CREATIVE-DIRECTION-RESET-2026-10-18.md](./CREATIVE-DIRECTION-RESET-2026-10-18.md). The earlier hard-cut-only decisions in this file's history are superseded.

## Creative / production

1. **Homepage journey** — restored creator-confirmed direction: centered door in a surreal wall → scroll through the threshold → unreleased PB14 KNOB Script Long Mini flies ahead using its two long handles as wings → hallway gradually becomes PabePabe-esque → seamless transition into the real campaign film → shop. The hard-cut-only runtime is not the current creative target. The detailed storyboard and final treatment still require creative/client review.
2. **Flight object / hardware source** — PB14 references at `references/pb14-products/knob-script-baguette-mini/croc-black/` show the Script Long Mini with twin long handles and a round silver KNOB lock. The files are 800 px web exports; use them for storyboard/blocking only. The full-resolution master is required for final flight motion. The production hardware model/finish must be verified from sharp source evidence; the existing 98×98 crop is provisional. Do not substitute the currently shoppable KNOB Script Bag Long, Black + Canvas as the flight object.
3. **Door and wall composition** — the door sits at the center of the page/view, but its real handle stays near the latch edge at normal handle height. The wall supplies the surreal tension; choose one clear spatial contradiction and let it develop as the visitor scrolls. Final wall material, anomaly and lighting still need an explicit storyboard decision; do not revert to a generic empty corridor.
4. **Hallway's PabePabe evolution** — select a small number of actual product-form/material motifs (for example KNOB hardware, socket/object forms, instrument shapes, rainboot silhouettes, leather/croc texture, canvas, metal and lacquer). The relationship should grow progressively through the hall, not become a random prop collage.
5. **Campaign film and seamless seam** — the actual 18–24 second campaign film is still missing in the repo. The hallway's vanishing point and the flight object's motion should match the film's first approved frame. Design the film's last frame for the shop handoff. Do not call the development plate or website walkthrough the campaign.
6. **Mobile and access** — separately compose the door, flight path and hallway for portrait. Keep native scroll, skip-to-shop, keyboard/touch support, direct commerce URLs and a useful reduced-motion/static route. The current code's normal route hides the old journey; this must be addressed before the restored sequence is treated as implemented.
7. **Product availability truth** — KNOB Script Bag Long, Black + Canvas (Shopify product ID `9071191228568`, variant `48863316902040`) remains a separate public catalog product. The repository's 14 Oct read recorded HK$2,500 and `available: true`; the public page shows “Add to cart” but also a site-wide stock-instability delivery warning and a pre-order notice with a past delivery date (20 June 2026). Current variant-level availability/fulfilment remains **UNRESOLVED** and must be checked through authorized Shopify/admin before launch. Do not use these old facts as proof that the unreleased Script Long Mini is purchasable.
8. **Try-on experience** — proposal: “Try it on” on compatible product pages, prioritizing true-to-scale WebAR with a source-faithful 3D bag asset. WEARFITS Bags AR is the first vendor to evaluate; confirm custom Vite integration, true-to-scale asset creation costs, supported browsers, data/privacy terms and analytics before selecting. The feature is not yet implemented and no vendor has been contacted.
9. **Membership tiers** — proposal: free earned membership, Visitor → Collector → Keeper. Suggested qualifying net fulfilled spend over rolling 12 months: HK$0/free, HK$3,000, HK$8,000 respectively; thresholds must be checked against actual order economics and operating capacity. Prefer early access, archive previews and care/service perks over blanket discounts. No loyalty vendor has been selected or contacted.

## Catalog, operations and domain

10. Confirm any uncertain series/collection mapping in the Shopify catalog before launch.
11. Verify source quality and licensing for all product/body photography; reshoot if the only available image is reseller imagery. Do not alter or regenerate PB14 product reference images; use only as supplied or crop/resize without changing product details.
12. Confirm Instagram and Xiaohongshu handles before linking them.
13. Confirm returns window, dispatch times, shipping policy and whether membership care/shipping benefits can be fulfilled against current business facts.
14. **Canonical domain** — repository docs refer to pabepabe.com while Shopify is on pabepabeofficial.com. Verify canonical storefront, redirects, canonical/SEO URLs and checkout handoff.
15. **Release branch** — reconcile the candidate branch with commits present on cursor/pabepabe-production-2ab4 but absent from cursor/s-tier-pabepabe before production deployment. Do not assume one branch is a drop-in replacement.
16. **Campaign permissions** — confirm release timing/approval of the unreleased Script Long Mini and whether it may appear in public homepage narrative before its product page goes live.

## Technical decisions

- The normal homepage must run the scroll-driven spatial journey, not the two-frame hard cut. The old code uses the current shoppable KNOB Mini as its flight object and hides the journey outside `?journey=1`; it is not yet the creator's intended experience.
- Use the existing single-progress/camera engine as the implementation baseline if it proves sound. Replace the flight asset with the source-accurate PB14 Script Long Mini, improve the hall's object/material progression and connect the scene to real campaign footage.
- Keep direct skip-to-shop, interaction cancellation where needed, reduced-motion handling, keyboard/touch access and direct-to-commerce routes. Commerce must work if the journey or campaign assets fail.
- Try-on and membership enhance the product/account experience; neither should interrupt the cinematic entrance.
- Do not use the generated storyboard as product photography or campaign footage.
- No external supplier/brand outreach, asset purchase, photographer booking, commission, paid generation, loyalty service, or production deployment is approved by these notes.
