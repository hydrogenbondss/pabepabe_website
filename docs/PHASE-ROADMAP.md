# PabePabe Phase Roadmap — Acceptance Gates

**Source of truth:** [CREATIVE-DIRECTION-RESET-2026-10-18.md](./CREATIVE-DIRECTION-RESET-2026-10-18.md) and [MASTER-CREATIVE-DIRECTION.md](./MASTER-CREATIVE-DIRECTION.md).  
**Commerce proposal:** [COMMERCE-EXPERIENCES-2026-10-18.md](./COMMERCE-EXPERIENCES-2026-10-18.md).  
**Rule:** existing code does not bypass creative, product-source or asset approval.

## Current baseline

- The current branch has a functioning scroll/camera journey in src/experience/journey.js, but the normal homepage currently hides it outside the QA path and initiates the hard-cut bypass instead.
- That hard-cut-only approach in PR #11 is **not** the accepted creative experience and must not be merged as the production entrance.
- The legacy journey is a useful implementation base, but currently uses the store KNOB Mini as its flying object, shows an under-developed/generic corridor and does not implement the creator's full intended progression.
- The actual Script Long Mini is in PB14 reference assets, but current image exports are 800 px. The full-resolution master and exact hardware confirmation are still required.
- The real campaign film is still marked pending. A development slate is not campaign footage.
- Last executable hard-cut candidate CI passed, but those tests verify code behavior—not the intended creative. No real iPhone/Safari or screen-reader sign-off is claimed.

## PHASE 00 — Restore the source of truth

**Deliver**
- One canonical brief for door → surreal wall → scroll through the threshold → Script Long Mini in flight (handles as wings) → hallway progressively becomes PabePabe → real campaign film → shop.
- A clear source-asset map that distinguishes the unreleased flight object from the currently shoppable KNOB Script Bag Long, Black + Canvas.
- The visual references and surrealism rules; commerce try-on and membership proposals; current repository/code baseline.
- A conflict register marking hard-cut-only restrictions as superseded rather than as client decisions.

**Acceptance**
- No authoritative file claims the door journey must stop after a 1.5-second hard cut.
- The Script Long Mini—not the current shoppable KNOB Mini—is the named flight object.
- Campaign transition and shop handoff are part of the sequence.
- Final client artwork approval is not falsely claimed.

## PHASE 01 — Art direction and storyboarding

**Deliver**
- Beat-by-beat storyboard at real viewport proportions (desktop and portrait): central door, surreal wall, threshold crossing, flight, hallway transformation, campaign entry, shop handoff.
- Specific visual thesis for the wall and hallway. Start plausible, add controlled dream contradictions, and grow the material/product language gradually.
- Motion map for scroll progress: camera trajectory, door operation, bag position/scale/handle movement, hall transformation and film match.
- Source-quality asset request list for the Script Long Mini, hardware, door and campaign film. The concept image is a mood reference only, not product/campaign footage.

**Acceptance**
- The surrealism is meaningful and tied to ordinary object/function relationships, not random props.
- The same KNOB hardware is recognizable without faking a physically different fitting.
- The long handles operate as wing forms while the real bag construction remains faithful.
- The hallway becomes clearly PabePabe-specific before the film.
- The sequence feels continuous as a still and in motion.
- No paid generation, supplier contact, commissioning or deployment until separately approved.

## PHASE 02 — Source assets and campaign capture

**Deliver**
- Full-resolution brand master/cutout of the actual unreleased Script Long Mini, plus source photos of its hardware and two long handles.
- Verified production hardware model/finish; source-quality macro and physical door-hardware evidence.
- Real authored wall/door background, passage/corridor assets and light/shadow continuity.
- Real 18–24 second campaign film, with opening frame designed to continue the hall/flight trajectory and ending frame designed to resolve into shop.
- Desktop and mobile compositions, asset manifest and explicit approved/rejected/pending states.

**Acceptance**
- No fabricated/redrawn bag hardware or distorted product shape.
- Image dimensions are adequate for the intended use; 800 px PB14 exports are not promoted as final full-screen source masters.
- The campaign transitions are matched to real approved footage.
- Unreleased product use and publication timing are approved by the brand/client.

## PHASE 03 — Restore and test the scroll journey

**Build**
- Make the spatial journey the normal first-visit homepage again.
- Reuse the existing single-progress/camera engine if QA confirms it; do not stack a second scroll engine.
- Swap the current KNOB Mini flight object for the verified PB14 Script Long Mini source.
- Develop the wall/hall material and object progression; align the campaign entry/exit.
- Preserve a visible Skip to shop action, direct product/cart bypass, keyboard/touch behavior, returning-visitor quick route and a deliberate reduced-motion version.
- Keep a safe commerce fallback if any critical source asset or the real campaign film is unavailable; never show a blank block or call placeholder content final.

**Acceptance**
- Desktop, tablet and portrait compositions tell the same story with intentional pacing.
- Scroll remains native and reversible; it is not hijacked.
- Door placement is physically plausible; surreal tension is in the wall/space.
- Handles-as-wings motion preserves the real bag silhouette and construction.
- The hallway-to-film and film-to-shop transitions are validated at their actual frame boundaries.
- Current-head CI plus rendered screenshot review passes. Automated tests are not art-direction approval.

## PHASE 04 — Commerce enhancements

**Try-on pilot**
- Add Try it on to selected, shoppable PDPs using source-faithful, true-to-scale WebAR if a pilot vendor passes due diligence.
- Validate WebAR in this custom Vite storefront, camera permission flow, privacy/retention, asset cost, real scale, performance and supported devices.
- Keep all standard dimensions, on-body editorial photography, variants, prices, stock state, cart and checkout usable when try-on is unavailable.

**Membership**
- Validate Visitor → Collector → Keeper thresholds against real AOV, margin and repeat-purchase behavior.
- Confirm fulfilment capacity for early access, previews, reservations and care services.
- Select a loyalty provider only after integration with the custom storefront and canonical Shopify customer/order records is verified. Never build tier status solely in browser local storage.

## PHASE 05 — QA and launch

Verify product truth, variant availability, PDPs, try-on, customer account/tier logic, cart persistence, Shopify checkout handoff, direct links, accessibility, responsive layouts, reduced motion, performance, SEO/canonical links, analytics and deployment. Reconcile release branches and confirm canonical domain. Record which tests were automated and which were performed on a real iPhone/Safari and screen reader.

**Acceptance:** the memorable journey is coherent and accurate; commerce is frictionless; membership benefits are operationally sustainable; only approved images/footage are public; rollback is understood. Do not advance a gate because the code exists.
