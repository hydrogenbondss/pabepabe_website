# Phase Roadmap — Acceptance Gates

**Canonical:** [`MASTER-CREATIVE-DIRECTION.md`](./MASTER-CREATIVE-DIRECTION.md) §§22–24  
**Rule:** Do **not** advance until the current phase passes its acceptance criteria.  
**Working rule:** Prefer restraint over effects; preserve PabePabe personality without sacrificing usability.

---

## PHASE 0 — Creative Lock

**Status:** Documentation package in progress / ready for human acknowledgement.

### Deliver

- Homepage visual direction  
- Exact experience sequence  
- Film treatment  
- First-frame transition principles  
- Final-frame transition principles  
- Star system  
- Typography  
- Palette  
- Motion rules  
- No-go list  

### Acceptance

- [x] Master brief in repo as source of truth  
- [x] Actionable Phase 0 package docs exist  
- [ ] Humans acknowledge open decisions (film assets / match-cut / scarcity SKUs)  
- [ ] Explicit go to Phase 1  

**No major code implementation until this is coherent.**

Docs: `PHASE-0-CREATIVE-LOCK.md`, `HOMEPAGE-SEQUENCE.md`, `FILM-TREATMENT.md`, `STAR-SYSTEM.md`, `VISUAL-SYSTEM.md`, `V5-GAP-ANALYSIS.md`.

---

## PHASE 1 — Technical Foundation

### Deliver

- Canonical production codebase  
- Clean product data model  
- Routing  
- Asset structure  
- Reusable components  
- Responsive foundation  
- Deployment pipeline  

### Acceptance

The project can be developed **without depending on the old v5 loader architecture** (`boot.js` rehydrate, pinned CDN HTML, mystery CSS/JS bundles, disconnected Vercel core behaviour).

**LOCKED requirement:** one source → one build → one deploy.

---

## PHASE 2 — Homepage Experience

### Build

**door → dream → film → shop**

### Acceptance

Transitions feel like **one continuous piece**.  
Film feels native (not an inserted player).  
Mobile preserves the same narrative with phone-specific composition.

Blocked if campaign film assets are missing — scaffold only with explicit human approval; do not fake Act III with `v5-journey.mp4`.

---

## PHASE 3 — Commerce

### Build

- Collection  
- Filtering / sorting  
- PDPs  
- Variants  
- Cart  
- Checkout handoff  
- Related products  
- Stock states  

### Acceptance

Every shopping path works independently.  
Product routing is data-driven (no hardcoded single-product pages).

---

## PHASE 4 — Visual Personality

### Add

- Surreal stars (scarcity + wobble)  
- Editorial moments  
- Micro-interactions  
- Refined copy  
- Photography treatments (OBJECT / BODY / WORLD)  
- Remaining graphic vocabulary  

No feature added merely because it looks impressive.

---

## PHASE 5 — Full QA

### Test

First visit · returning visit · deep links · mouse scroll · trackpad · mobile · tablet · desktop · reduced motion · slow network · all product pages · cart · filters · navigation · broken links · performance · accessibility  

### Finished only when (§23)

| Gate | Standard |
|---|---|
| **BRAND** | Unmistakably PabePabe |
| **EXPERIENCE** | Homepage is one continuous journey |
| **FILM** | Native to the site, not inserted |
| **COMMERCE** | Frictionless shopping |
| **PERSONALITY** | Own graphic / copy language |
| **RESTRAINT** | Nothing exists only to show off tech |
| **MEMORABILITY** | Visitor remembers entrance, world, film, strange products |

---

## Out of scope reminders

- Phase 0: no Shopify theme build, no reinvented brand direction, no flashy effect pass.  
- Do not polish around architectural problems — fix Phase 1 foundation first.  
- Do not reinterpret the brand during implementation.
