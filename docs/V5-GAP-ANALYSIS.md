# v5 Preview — Gap Analysis vs Master Creative Direction

**Canonical lock:** [`MASTER-CREATIVE-DIRECTION.md`](./MASTER-CREATIVE-DIRECTION.md)  
**Live preview (reference only):** https://raw.githack.com/hydrogenbondss/pabepabe-preview/main/v5/index.html  
**In-repo mirror:** `docs/live-v5/` · `prototype/`  
**Walkthrough video:** `docs/v5-journey.mp4` — **site walkthrough, NOT the campaign film**

This document is honest about what already matches and what must change in Phase 1–2. It does **not** invent a new brand direction.

---

## Already matches (KEEP as reference)

| Area | What v5 got right |
|---|---|
| Core metaphor | Door / KNOB as entrance into a PabePabe world |
| Continuous scroll journey | Camera-ish door → sky → shop floor (not discrete fade sections) |
| Night + cream language | `#0E1B3D` / `#F5EFDD` present; Instrument Serif + utilitarian sans/mono |
| Floating installation objects | Products discovered in space before priced cards |
| Camper Lab shop calm | White/cream utilitarian grid after the dream |
| Nav restraint | Shop / Series / Art Stories / About + Search / Cart |
| Dry absurd copy direction | Aligned with copy decks |
| Orbit star motif | Early exploration of surreal star language |
| Returning-visitor / reduced-motion skip | Gate not a hard wall — good production instinct |

**KEEP:** narrative bones, type pairing, night/cream, door craft, shop calm attitude, copy voice samples, star SVG DNA.

---

## Conflicts / gaps (REPLACE or extend in Phase 1–2)

### 1. Missing film act (largest creative gap)

| Master | v5 |
|---|---|
| Arrive→Enter→Discover→**Experience (film)**→Desire→Shop | Door→sky→**direct seam to shop** |

v5 has **no Act III campaign film** as emotional centre. The descent ends on the shop floor.

`docs/v5-journey.mp4` records that walkthrough. **Do not mistake it for the campaign film.**

**Phase 2:** insert film with locked entry/exit match principles (`FILM-TREATMENT.md`).

### 2. Cream glow / atmospheric excess

Master forbids **excessive glow** and flashy atmosphere.  
v5 historically carried cream door-open glow (`journey__glow`) and sky atmosphere; polish passes reduced cheap glow but the risk remains.

**Phase 2:** glow only if it serves physical light continuity; default to restraint.

### 3. Architecture — fragmented preview stack (largest technical gap)

Master §17 **LOCKED:** one source → one build → one deploy.

Current preview reality (documented in parent run / live stack):

- Public preview restored via **`v5/boot.js`** that **rehydrates last-good HTML** and injects polish / polished `knob-door.min.js`  
- Base CSS sometimes served from separate Vercel app (`pabe-v5-code.vercel.app`) with polish overrides  
- Asset URLs pointing at `pabepabe-preview.vercel.app` from HTML mirrors  
- Githack / multi-host preview paths  

**This must NOT remain production architecture.**

**REPLACE in Phase 1:** canonical repo source, local assets, single build pipeline, no browser-time HTML replacement, no mystery CDN bundles for core behaviour, no disconnected Vercel services for core site.

`docs/live-v5/` and githack URLs stay **reference / demo only**.

### 4. Shop colour framing

| Master | v5 |
|---|---|
| Near black for commercial interface / product layer | Cream / white commerce grounds dominant |

Camper calm remains the attitude. Token reconciliation (near-black framing vs cream shop floor) is a Phase 1 design-token task under the master rule: products carry colour; UI frames them.

### 5. Star system fidelity

v5 orbit marks exist but are not yet governed by **scarcity + irregular wobble** merchandising rules. Stockist marquee stars are decorative — fine as separators, not as “notable product” language.

**KEEP motif → REPLACE behaviour** per `STAR-SYSTEM.md` in Phase 4 (hooks may land earlier).

### 6. Homepage IA after shop

Master lists film, then editorial ecommerce, notables with stars, discovery, Gallery+Store, Art Stories, stockists/footer. v5 covers many commerce/editorial modules but without film and without a fully locked post-film Desire beat.

---

## KEEP vs REPLACE summary

| Artifact | Verdict |
|---|---|
| Door / KNOB entrance craft | **KEEP** (refine) |
| Scroll-scrubbed sky world | **KEEP** as Act II reference |
| Seam straight into grid | **REPLACE** path — insert Act III film before shop |
| `v5-journey.mp4` | **KEEP** as prototype doc only |
| Campaign film | **CREATE** (missing) |
| Orbit SVG star | **KEEP** DNA → **REPLACE** motion/scarcity rules |
| Cream glow habits | **REPLACE** with restraint |
| `boot.js` CDN rehydrate / multi-Vercel CSS | **REPLACE** entirely in Phase 1 |
| Copy decks / series structure | **KEEP** |
| Shopify plan docs | **KEEP** as later-phase reference — **no Shopify work in Phase 0** |

---

## What would block Phase 1 / 2 if ignored

1. Treating fragmented CDN / `boot.js` as acceptable production.  
2. Building Phase 2 homepage without a plan for the film act (even if film asset is pending).  
3. Shipping glow-heavy “more surreal” polish against the hard no list.  
4. Using the walkthrough MP4 as the campaign film.  
5. Reinventing brand direction instead of extending the locked sequence.

See also [`PHASE-0-CREATIVE-LOCK.md`](./PHASE-0-CREATIVE-LOCK.md) and [`PHASE-ROADMAP.md`](./PHASE-ROADMAP.md).
