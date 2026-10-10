# PabePabe Phase Roadmap — Acceptance Gates

**Rule:** do not skip a gate because the code already exists. The code is a means to deliver the approved world, not a substitute for it.  
**Audit record:** [PHASE-00-AUDIT.md](./PHASE-00-AUDIT.md)  
**Entrance authority:** [ENTRANCE-CONCEPT-DEVELOPMENT-2026-10-10.md](./ENTRANCE-CONCEPT-DEVELOPMENT-2026-10-10.md)

## PHASE 00 — Audit and journey lock

**Purpose:** establish the actual repo baseline, resolve creative conflicts and lock the complete user journey.

### Deliver
- Current source-of-truth hierarchy and conflict register.
- Normal door with real KNOB hardware → impossible architecture → campaign/product experience → shop sequence.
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

## PHASE 01 — Concept design

**Purpose:** choose a singular, memorable world before spending effort on production assets or animation.

### Deliver
- 4–6 genuinely different static architectural concepts, not small variations of one hallway.
- Each concept explains its physical typology, one coherent impossibility, threshold/door logic, camera composition, lighting/materials and mobile feasibility. The background's geometry is independent of the bag; the normal door uses the actual KNOB hardware.
- A side-by-side contact sheet and written evaluation using spatial legibility, photographic credibility, originality, composition, PabePabe fit, mobile feasibility and buildability.
- A selected concept—or an explicit rejection of all concepts.

### Acceptance
- A person understands the place as physical and notices the impossibility without explanatory copy.
- The architectural impossibility reads without explanatory copy and does not require a product to explain it.
- It avoids generic AI surrealism, hotel/gallery clichés, cosmic decoration and literal bag-shaped rooms.
- Human approval is recorded before asset production starts.

No motion build, homepage code changes or final asset promotion during Phase 01.

## PHASE 02 — Asset production and approval

**Purpose:** build the real source material for the approved concept.

### Deliver
- Human-approved door master, leaf, frame/jamb, threshold and mobile crop, all aligned to the same camera/geometry.
- Source-accurate KNOB hardware macro at 2048 pixels or more; no enlargement of the provisional 98×98 crop.
- Approved world/architecture plates and match frames, with production-size WebP/AVIF derivatives.
- Exact Long Mini SKU/variant and source packshots/body images mapped to catalog truth.
- Real campaign film (approximately 18–24 seconds) or an agreed production plan, plus first/last frames deliberately matched to the web sequence and shop.
- Asset manifest documenting source, crop, approval and intended use.

### Acceptance
- Every production plate is approved; review candidates are not mistaken for final assets.
- Product silhouette, straps, closure, hardware, seams and construction are not invented or distorted.
- Desktop and mobile crops preserve the architectural idea.
- Campaign remains real human/editorial product work, not generated substitute footage.
- If the necessary images/film are unavailable, stop at the gate instead of faking completion.

## PHASE 03 — Build the complete homepage journey

**Purpose:** adapt the working camera/state machine to the approved narrative and source assets.

### Build
- Architectural door/threshold and continuous camera pass.
- Impossible-world reveal, followed by independently art-directed and source-accurate product/campaign content; the product does not explain or dictate the architectural rule.
- Reversible scroll progression into the real campaign, with designed entry and exit matches.
- Campaign-to-shop landing, with a clear direct skip and returning-visitor bypass.
- Separate mobile composition, reduced-motion/static fallback, keyboard/touch support.
- Accurate beat labels, product names and asset mappings; remove misleading KNOB Mini references when they do not identify the target SKU.

### Acceptance
- Every beat is understandable at real scroll pace, with no sudden crossfade into an unrelated template.
- Scrolling down advances; scrolling up reverses predictably.
- Skip, direct URLs, returning visitors, reduced-motion and no-JavaScript paths work.
- The architecture remains legible, the real KNOB hardware is source-accurate, and any later product reveal remains source-accurate.
- Unit and E2E coverage verifies behavior, while manual rendered-frame review verifies the art direction.
- No placeholder or review image is labelled production-ready.

Reuse the current implementation only where it passes these gates; do not preserve code solely because it is already written.

## PHASE 04 — Commerce, QA and launch

**Purpose:** ensure the distinctive entrance resolves into a reliable storefront.

### Deliver
- Search, collection/series pages, PDPs, product options/variants, current price/availability, cart quantities/removal/persistence and Shopify checkout handoff.
- Independent direct routes from search, social, emails and product links.
- Curated notable product set (stars are a scarce signal, not decoration on every card).
- Desktop/tablet/mobile screenshot review of the opening, each reveal, campaign transition, shop, collection, PDP and cart.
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
