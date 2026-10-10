# Open decisions and external dependencies

Items below are not approvals. The phase roadmap determines when each decision must be settled.

## Creative / production

1. **Entrance concept** — One Room, Two Vanishing Points is the lead for exploration; compare the four mechanisms in ENTRANCE-CONCEPT-DEVELOPMENT-2026-10-10.md and approve a visual before asset production. The lead is not yet an approved image.
2. **KNOB Script Long Mini source truth** — confirm the exact Shopify product/variant, canonical title, source packshots, on-body imagery and product cutout. The current “KNOB Mini” flight asset is not assumed to be correct.
3. **Door and architecture** — source-accurate door master/leaf/jamb, approved world plates, a mobile crop and same-camera geometry are still required.
4. **KNOB hardware** — use actual product hardware as the ordinary door handle; current 98×98 crop is provisional. A source-accurate high-resolution macro is required for final compositing. Do not generate a substitute.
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

- Preserve the one-camera/reversible journey implementation where behavior and visual QA justify it.
- Keep a direct skip-to-shop and avoid forcing returning visitors through the cinematic sequence.
- Respect reduced motion, keyboard input and mobile composition.
- Do not use the rejected door-open clip if it morphs the product between shapes.
- Do not promote any plate marked pending/rejected in the asset-approval checklist.
