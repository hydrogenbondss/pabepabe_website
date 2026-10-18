# PabePabe Phase Roadmap — Acceptance Gates

**Current visual source of truth:** [PABEPABE-VISUAL-GRAMMAR-RESEARCH-2026-10-18.md](./PABEPABE-VISUAL-GRAMMAR-RESEARCH-2026-10-18.md) and [ENTRANCE-CONCEPT-HYPOTHESES-2026-10-18.md](./ENTRANCE-CONCEPT-HYPOTHESES-2026-10-18.md). **Campaign/product authority:** [EVERGREEN-KNOB-CAMPAIGN-REVIEW-2026-10-18.md](./EVERGREEN-KNOB-CAMPAIGN-REVIEW-2026-10-18.md) and [MASTER-CREATIVE-DIRECTION.md](./MASTER-CREATIVE-DIRECTION.md). Older entrance route docs are historical, not selected art direction.  
**Commerce proposals:** [COMMERCE-EXPERIENCES-2026-10-18.md](./COMMERCE-EXPERIENCES-2026-10-18.md).  
**Rule:** prototypes, existing code and automated tests do not bypass creative approval or product-source verification.

## Current baseline

- Current experience target: centered functional door → product-specific surreal premise (not selected yet) → scroll opening and physical threshold crossing → four-scene evergreen KNOB campaign → real ecommerce. Deco guides compositional order; the object-related contradiction carries the surreal idea.
- The Script Long Mini flight-guide interstitial is no longer in the current creative.
- PR #11 implements the superseded hard-cut-only entrance. PR #12 contains an older flight-led scroll journey and campaign data that must be retargeted before production.
- Last observed CI on PR #12 head 2f12f08987093365ae0867bcc3922117f3fe2407 failed one unit assertion in `tests/unit/journey-segments.test.js`: its expected beat order is stale relative to the code's added world beat. Build and E2E steps were skipped after the unit-test failure. Recheck status after the next code change.
- The entrance hardware's exact production model/finish is not verified from the provisional 98×98 crop. The real four-scene campaign and responsive social image family are unshot/unapproved.
- Product/variant naming and current availability must be verified before the shoot and checkout handoff.

## PHASE 00 — Source of truth

Deliver one canonical brief for the impossible threshold, four-scene campaign and ecommerce handoff; explicit product-family assignments; photography/set-design hierarchy; a multi-format image plan; and a source/branch/test-state register.

Acceptance: no current source document describes the old Mini-flight guide or hard-cut-only entry as the desired experience. All unresolved SKU/variant, hardware, image and CI gaps remain explicit.

## PHASE 01 — Entrance art direction

First choose a product-specific surreal rule using the visual grammar and concept hypotheses; then define the set. Preserve the centered functional door and exact right-latch, normal-height hardware placement; once the concept passes, develop material/light/depth studies and independent wide/portrait composition plans.

Acceptance: the impossible relationship reads from the first still and is tied to a real PabePabe object/function. Asymmetry, palette or texture alone do not count. The door is centered, the hardware is placed at real handle height on the right latch edge, the still works without motion, and a physical set builder can explain how it is made.

## PHASE 02 — Campaign storyboard and social system

Deliver four scene treatments in canonical order: Script Small + Large fruit weather; Olive Canvas + all-leather Tote mailroom; Script Long + new Script Long Mini Script Garden (PB14 source for Long Mini); regular KNOB Mini/Small/Large collection reveal. On-Off is excluded from this campaign. Include placement, exact source/variant truth, transitions and website/feed/9:16/carousel assets.

Acceptance: every scene has a primary product, no unnecessary competing bag, one photographic identity and verified product sources. Social assets work independently.

## PHASE 03 — Real assets and production

Deliver source-accurate hardware and bag masters, entrance set/door images, scene stills and film, final first/last frames, poster, responsive versions and asset manifest.

Acceptance: source provenance, dimensions, product variant, usage rights and approval are recorded. Generated images are not misrepresented as product photography or final campaign assets. Mobile framing is authored, not a blind centre crop.

## PHASE 04 — Implement the current journey

Replace the former flight-led segment model with door → campaign scenes → ecommerce. Update the campaign data, journey runtime, tests and fallback behaviour to the approved scene order. Preserve native scroll, direct-shop routes, skip, reduced motion, keyboard/touch and no audio autoplay.

Acceptance: CI passes including unit, build and browser suites. Door-to-scene-01 and scene-05-to-ecommerce transitions are reviewed as rendered image/video. No empty stage or development plate is presented as the real campaign. Real-device and accessibility checks are performed and separately recorded.

## PHASE 05 — Commerce and launch QA

Verify product discovery, search, product pages, options, prices, stock/fulfilment, try-on if approved, membership if approved, cart/checkout, returns/shipping, analytics, canonical domain and release lineage.

Acceptance: commerce remains clear and reliable; direct purchase paths bypass the cinematic experience; all user-facing states and production assets are verified before release.
