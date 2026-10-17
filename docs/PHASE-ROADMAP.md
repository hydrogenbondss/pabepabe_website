# PabePabe Phase Roadmap — Acceptance Gates

**Rule:** do not skip a gate because the code already exists. The code is a means to deliver the approved world, not a substitute for it.  
**Audit record:** [PHASE-00-AUDIT.md](./PHASE-00-AUDIT.md)  
**Entrance authority:** [ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md](./ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md)  
**Runtime authority:** [knob-cut/PHOTO-AUDIT-AND-SHOOT-BRIEF-2026-10-15.md](./knob-cut/PHOTO-AUDIT-AND-SHOOT-BRIEF-2026-10-15.md). PR #11's last executable code commit is `8d5c4e59`; CI run [38601266383](https://github.com/hydrogenbondss/pabepabe_website/actions/runs/38601266383) passed on that commit. The PR remains unmerged. The current implementation safely bypasses the entrance because approved production photos do not exist.

## PHASE 00 — Audit and journey lock

**Purpose:** establish the actual repo baseline, resolve creative conflicts and lock the complete user journey.

### Deliver
- Current source-of-truth hierarchy and conflict register.
- Current entrance runtime: ordinary door still (400 ms) → one hard cut to the same verified hardware design on the selected bag (600 ms) → shop. Maximum 1.5 seconds; no camera walk-in or campaign-film transition in this entrance.
- Audit of current camera/state machine, asset checklist, product identity, commerce routes, motion/access paths and test coverage.
- Branch lineage, CI/build status, production-domain dependencies and release risks.
- Phase gates that distinguish creative approval from technical reachability.

### Acceptance
- [x] Current creative conflict documented and superseded instructions named.
- [x] Journey and user-access rules recorded.
- [x] Asset and implementation blockers recorded.
- [ ] Exact product SKU/variant and real source imagery mapped.
- [ ] Candidate release base and unmerged branch differences reconciled before deployment.
- [ ] Actual CI/build/E2E results obtained in a project runtime.

No major visual implementation is part of Phase 00.

## PHASE 01 — Entrance storyboard and source-asset audit

**Purpose:** translate the new lead concept, The Same Knob, Two Jobs, into a source-accurate storyboard before final art or implementation.

### Deliver
- Two-frame entrance composition and capture plan: door with genuine production KNOB hardware → close-up of that verified hardware design in its actual position on KNOB Script Bag Long, Black + Canvas → shop. The older six-beat/camera-push sequence is historical, not the current runtime.
- A side-by-side visual route comparison retained in the creative direction document: typography-led (Wrong Manual), object/counterpart, and same-knob context match (lead).
- Exact catalog SKU/variant check, actual hardware image audit, door-hardware capture brief, real product image availability, and campaign asset status.
- Separate desktop/portrait compositions for the two frames, reduced-motion/skip behavior, and the unconditional safe direct-to-shop fallback until all four approved image slots are populated.
- A review pack with a simple storyboard schematic and explicit blockers.

### Acceptance
- The opening still works with motion disabled and looks authored for PabePabe rather than generic luxury fashion.
- The selected SKU is KNOB Script Bag Long, Black + Canvas (variant ID `48863316902040`). Exact hardware identity is either verified from a source-quality macro or explicitly blocked; it must never be inferred from the 800 px store image.
- Product SKU, hardware source and campaign assets are verified or clearly recorded as blocked.
- The design does not rely on impossible-perspective architecture, night sky, floating objects or product-derived building geometry.
- Human approval is recorded before final image production begins.

No paid image generation, motion build, homepage code changes, asset promotion or deployment during the storyboard phase.

## PHASE 02 — Asset production and approval

**Purpose:** build the real source material for the approved concept.

### Deliver
- Human-approved door/setting photograph and separately composed portrait composition.
- Source-accurate macro of the selected Bag Long's production hardware at 2048 px or more on the long edge; no enlargement of the provisional 98×98 crop.
- Matched door-handle and bag-hardware frames, with production-size WebP/AVIF derivatives.
- Exact target KNOB product SKU/variant and source packshots/body images mapped to catalog truth.
- A separate real 18–24 second campaign film or an approved production plan. This film is not a prerequisite for or transition inside the 1.5-second entrance; its later homepage placement and film-to-commerce treatment are a separate decision.
- Asset manifest documenting source, crop, approval and intended use.

### Acceptance
- Every production plate is approved; review candidates are not mistaken for final assets.
- Product silhouette, hardware, seams and construction are not invented or distorted.
- The handle-to-bag match is legible with both desktop and separately art-directed mobile compositions.
- Campaign remains real human/editorial product work, not generated substitute footage.
- If the necessary images/film are unavailable, stop at the gate instead of faking completion.

## PHASE 03 — Complete the hard-cut entrance and verify the storefront

**Purpose:** finish the approved two-frame entrance only after production photography is available; do not rebuild it as a scroll-driven camera journey.

### Build / verify
- Retain PR #11's bounded hard-cut implementation as the current candidate. It is not merged and is not enabled with empty production assets.
- Supply the actual selected Bag Long macro and a real door photograph using the verified matching production hardware design, with independently art-directed phone and desktop crops.
- Populate the four production slots only after human asset approval; until then keep the shop-first bypass.
- Verify skip, preload cancellation, keyboard/touch interaction, reduced-motion, returning-visitor bypass, direct commerce routes and failure/time-out behavior.
- Keep the campaign film separate. Do not reintroduce the old walk-in, flying-bag or film-transition beats into the entrance.

### Acceptance
- Both real stills read clearly at actual viewport size and their hardware identity is verified from source evidence.
- The door-to-bag correspondence is legible without a morph, digital hardware transplant or invented product detail.
- All visitors can reach the shop immediately; no blank cover or late entrance appears after failed preload or user interaction.
- Current-head CI and manual screenshot review are recorded. Automated tests are not claimed as art-direction sign-off.
- No placeholder or review image is labelled production-ready.

The campaign film, its own entry/exit treatment, and any wider homepage storytelling remain separate deliverables with independent approval gates.

## PHASE 04 — Commerce, QA and launch

**Purpose:** ensure the distinctive entrance resolves into a reliable storefront.

### Deliver
- Search, collection/series pages, PDPs, product options/variants, current price/availability, cart quantities/removal/persistence and Shopify checkout handoff.
- Independent direct routes from search, social, emails and product links.
- Curated notable product set (stars are a scarce signal, not decoration on every card).
- Desktop/tablet/mobile screenshot review of the safe shop bypass, approved two-frame entrance when available, shop, collection, PDP and cart. A real-iPhone/Safari and screen-reader check must be reported as unperformed until actually completed.
- Accessibility, keyboard/touch, reduced-motion, performance, SEO/canonical links, broken-route and checkout smoke checks.
- Passing project test suite, production build and E2E run; final branch/domain/deployment verification.

### Acceptance
- Shopping is never blocked by the story.
- Product truth, prices, variants and availability come from the canonical Shopify/catalog source.
- Site remains clear and fast after the cinematic sequence.
- Branch lineage is reconciled, canonical domain/redirects are confirmed, production assets are approved and rollback is understood.
- No launch claim is made on the basis of automated tests alone; human visual QA is complete.

## Non-negotiable release rule

A technically reachable sequence is not a creative pass. A beautiful still is not an approved asset. A green test suite is not a visual QA pass. Each phase advances only after its own acceptance criteria pass.
