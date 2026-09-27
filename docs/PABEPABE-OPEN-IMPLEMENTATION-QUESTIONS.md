# PabePabe — Open Implementation Questions

**Date:** 2026-09-10  
**Purpose:** Genuine unresolved **technical** decisions before Phase 4 code. No creative filler.  
**Depends on:** Approved empty-passage / fold still + campaign film (after the fold) before any scrub implementation (`S-TIER-PHASES.md`).  
**Status labels:** **EXISTING** | **REQUIRED** | **PROPOSED** | **FUTURE** | **UNKNOWN** | **APPROVED / LOCKED**  
**Companion docs:** Technical Audit · Experience Architecture · Asset Spec · Motion Spec

---

## Resolved enough to not ask again

| Topic | Resolution | Label |
|---|---|---|
| Stack for now | Static HTML/CSS/vanilla JS prototype — no framework migration; no React/Next assumption | APPROVED / LOCKED |
| Ecommerce | Preserve cart/PDP/PLP/`products.js` ids | EXISTING |
| Theatre owner today | `knob-door.js` + `door-threshold.webp` = **FROZEN** — do not replace/delete this phase | APPROVED / LOCKED |
| Creative trip | DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP | APPROVED / LOCKED |
| Campaign media primary | **SCRUBBED MASTER VIDEO**; `progress ↔ currentTime` via **VideoMediaAdapter**; controller uses normalized **0→1 only**; frame-sequence adapter extensible later (**do not implement**); no autoplay independent of scroll; **do not claim masters exist** | APPROVED / LOCKED |
| Motion engine | **GSAP + ScrollTrigger** primary; no extra smooth-scroll lib unless later proven; one progress 0→1; no arbitrary scrollY thresholds for campaign | APPROVED / LOCKED |
| Container | Reuse **`#journey`**. Structure: dream / campaign / campaign UI / transition to shop | APPROVED / LOCKED |
| Skip | Plan semantic `<button class="experience-skip" type="button">SKIP</button>`; JS shows/behaves; Skip → **exit theatre → SHOP** (not seek to end); wording/style **CREATIVE UNAPPROVED**; **planned, not implemented** | APPROVED / LOCKED |
| Shop threshold | `SHOP_THRESHOLD_EPSILON` configurable (placeholder e.g. `0.98`) — **not final** | APPROVED / LOCKED |
| Experience states | `DREAM` \| `CAMPAIGN` \| `SHOP`; distinguish **progress** vs **state** vs **Skip** | APPROVED / LOCKED |
| Returning visitors | Retain EXISTING gate architecture; do not implement new return logic unless foundation-only | APPROVED / LOCKED |
| Performance intent | Poster-first, progressive load, desktop/mobile media variants — **design intent only** | APPROVED / LOCKED |
| GSAP for shop chrome | No | APPROVED / LOCKED |
| Audio | Off | REQUIRED |
| Aspect | 16:9 master | REQUIRED |

---

## Open questions (technical only)

### 1. Pin scroll height until film is locked

**Question:** What are the **locked** `scrollHeightVh.desktop` / `.mobile` values for the approved film?

**Why open:** Placeholders (~320 / ~220) and creative band (~280–360 / ~200–240 in `CAMPAIGN-AD-PLAN.md`) are not a lock. Final values depend on film duration + scrub feel QA.

**Blocks:** Config ship; cannot treat placeholders as production constants.

---

### 2. Mobile seek failure criteria → sequence fallback

**Question:** What measurable QA thresholds force mobile **video** → short WebP sequence (or poster-only eased scrub)? e.g. seek latency, dropped frames, memory, specific devices.

**Why open:** Primary media is scrubbed master **video** (LOCKED). Sequence remains an **extensible fallback adapter only** — not primary, not to implement until criteria exist. Motion Spec names the fallback but not pass/fail numbers.

**Blocks:** Dual-asset encode budget; `campaignConfig` mobile adapter switching.

---

### 3. Quarantine timing for kill-evidence assets

**Question:** Move `door-open.mp4`, phase1/phase1b, sky plates under `campaign/_killed/` **before** Phase 4, or leave in place until live HTML never references them and Phase 1 pick tools are done?

**Why open:** Files are EXISTING and unlinked from homepage, but contact-sheet `pick.html` tools may still need relative paths. Quarantine is PROPOSED; timing affects creative workflow vs eng hygiene.

**Blocks:** Asset Spec folder migration; accidental deep-link risk.

---

### 4. Seam ground: site `--cream` vs packshot sweep

**Question:** For endframe → SHOP grade, does engineering target proto `--cream (#F5EFDD)`, photography-brief sweep (`#F5F4F2`–white), or an explicit endframe-matched crop with no token change?

**Why open:** Two different “cream” references exist. Choosing wrong ground creates a fake hard cut even if opacity grades. This is a **technical seam** question, not a new brand palette exercise.

**Blocks:** Seam CSS variables; shop first-paint crop proof checklist.

---

### 5. Minified JS policy for homepage scripts

**Question:** After engine lands, do we ship unminified sources only (current index pattern for `main.js` / `knob-door.js`), or require synced `.min.js` / a tiny build step?

**Why open:** EXISTING minify drift (`knob-door.min.js` stale; `main.min.js` older than `main.js`). New files amplify the risk.

**Blocks:** Deploy checklist; which script `src`s `index.html` uses.

---

### 6. Gate write timing vs shop threshold

**Question:** When does the new engine write `pabe_gate_seen` — on first meaningful progress, on entering `CAMPAIGN`, on Skip only, or on reaching `SHOP` (`p ≥ SHOP_THRESHOLD_EPSILON`)?

**Why open:** `SHOP_THRESHOLD_EPSILON` (placeholder ~0.98) is LOCKED as configurable for **state** crossing — not the gate-write policy. EXISTING `knob-door.js` writes at `p > 0.01`. For a longer scrub, early write may mark return visitors too soon.

**Blocks:** `campaignConfig` gate behaviour; return-visitor QA once `DEV_ALWAYS_JOURNEY` flips false.

---

## Not open (deferred / out of scope)

| Topic | Why not here |
|---|---|
| Which Dream World still / campaign film wins | Creative gate — not eng |
| Runway prompts / bag casting | Creative — see Campaign Ad Plan |
| Skip wording / visual style | CREATIVE UNAPPROVED — semantic hook planned only |
| Shopify Dawn / Hydrogen timeline | FUTURE after proto scrub stable |
| Catalog expansion (Flute Boston, etc.) | Merch decision + content ingest |
| Visual redesign of header/cards | Explicitly out of scope |
| Implementing frame-sequence primary | Superseded — video primary; sequence extensible later |
| Native scroll as primary scrub engine | Superseded — GSAP + ScrollTrigger primary |
| New `#campaign-stage` instead of `#journey` | Superseded — reuse `#journey` |

---

*Update this file when a question is decided; move the decision into Audit / Architecture / Asset / Motion as labeled EXISTING, REQUIRED, or APPROVED / LOCKED.*
