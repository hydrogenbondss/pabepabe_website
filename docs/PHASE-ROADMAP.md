# PabePabe Phase Roadmap — Acceptance Gates

> **CREATIVE LOCK — 19 OCTOBER 2026.** This file is historical/reference material, not the active source of truth. Follow the root [PABEPABE_CREATIVE_ROADMAP.md](../PABEPABE_CREATIVE_ROADMAP.md) for the approved four-scene campaign, product assignments, door direction, transitions and execution gates. It supersedes conflicting details below, including the old five-scene/On-Off plan, the flying-Mini route and “The Same Knob, Two Jobs” hard-cut entrance. Do not use this file to reopen or override those decisions.


**Rule:** do not skip a gate because the code already exists. The code is a means to deliver the approved world, not a substitute for it.  
**Audit record:** [PHASE-00-AUDIT.md](./PHASE-00-AUDIT.md)  
**Entrance authority:** [ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md](./ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md)

## PHASE 00 — Audit and journey lock

**Purpose:** establish the actual repo baseline, resolve creative conflicts and lock the complete user journey.

### Deliver
- Current source-of-truth hierarchy and conflict register.
- Normal door with verified KNOB hardware → same-knob context match cut → verified product/real campaign → shop sequence.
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
- Six-beat storyboard: door still → hardware focus → same-knob match cut → real full-product reveal → genuine campaign bridge if available → commerce.
- A side-by-side visual route comparison retained in the creative direction document: typography-led (Wrong Manual), object/counterpart, and same-knob context match (lead).
- Exact catalog SKU/variant check, actual hardware image audit, door-hardware capture brief, real product image availability, and campaign asset status.
- Desktop/portrait composition plan, motion-off fallback, interaction purpose and direct-to-shop flow.
- A review pack with a simple storyboard schematic and explicit blockers.

### Acceptance
- The opening still works with motion disabled and looks authored for PabePabe rather than generic luxury fashion.
- The same recognizable hardware design can be matched between the real door and real bag without a morph or invented detail.
- Product SKU, hardware source and campaign assets are verified or clearly recorded as blocked.
- The design does not rely on impossible-perspective architecture, night sky, floating objects or product-derived building geometry.
- Human approval is recorded before final image production begins.

No paid image generation, motion build, homepage code changes, asset promotion or deployment during the storyboard phase.

## PHASE 02 — Asset production and approval

**Purpose:** build the real source material for the approved concept.

### Deliver
- Human-approved door/setting photograph and separately composed portrait composition.
- Source-accurate KNOB hardware macro at 2048 pixels or more; no enlargement of the provisional 98×98 crop.
- Matched door-handle and bag-hardware frames, with production-size WebP/AVIF derivatives.
- Exact target KNOB product SKU/variant and source packshots/body images mapped to catalog truth.
- Real campaign film (approximately 18–24 seconds) or an agreed production plan, plus first/last frames deliberately matched to the web sequence and shop.
- Asset manifest documenting source, crop, approval and intended use.

### Acceptance
- Every production plate is approved; review candidates are not mistaken for final assets.
- Product silhouette, hardware, seams and construction are not invented or distorted.
- The handle-to-bag match is legible with both desktop and separately art-directed mobile compositions.
- Campaign remains real human/editorial product work, not generated substitute footage.
- If the necessary images/film are unavailable, stop at the gate instead of faking completion.

## PHASE 03 — Build the complete homepage journey

**Purpose:** adapt the working camera/state machine to the approved narrative and source assets.

### Build
- Architectural door/threshold and continuous camera pass.
- Source-accurate match cut from the real door's KNOB hardware to the same recognizable hardware design on the verified bag, then into real product/campaign content.
- Reversible scroll progression into the real campaign, with designed entry and exit matches.
- Campaign-to-shop landing, with a clear direct skip and returning-visitor bypass.
- Separate mobile composition, reduced-motion/static fallback, keyboard/touch support.
- Accurate beat labels, product names and asset mappings; remove misleading KNOB Mini references when they do not identify the target SKU.

### Acceptance
- Every beat is understandable at real scroll pace, and the context match uses genuine, source-accurate images rather than a morph.
- Scrolling down advances; scrolling up reverses predictably where motion is used.
- Skip, direct URLs, returning visitors, reduced-motion and no-JavaScript paths work.
- The door-hardware / bag-hardware correspondence remains legible and the full product reveal uses a verified SKU and source imagery.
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
