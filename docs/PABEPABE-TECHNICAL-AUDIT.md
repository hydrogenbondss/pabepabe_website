# PabePabe — Technical Audit

**Date:** 2026-09-10 (repo-verified; technical locks 2026-09-10)  
**Scope:** `prototype/`, root audit files, `docs/` cross-check only. No code changes.  
**Creative law (do not override):** `ART-DIRECTION.md` v3.1 · `JOURNEY-PLAN.md` · `S-TIER-PHASES.md` · `CAMPAIGN-AD-PLAN.md`  
**Status labels:** **EXISTING** | **REQUIRED** | **PROPOSED** | **FUTURE** | **UNKNOWN** | **APPROVED / LOCKED**

Beat names below were retargeted on 27 September 2026 to the fold journey. Technical findings from 10 September 2026 are unchanged. `PHASE-AUDIT.md` is historical and is not current law.

Creative beats ↔ tech states: **dream** = door + empty passage + pier + fold · **campaign** = real campaign after the fold · **shop** = commerce.

---

## 0. APPROVED / LOCKED technical decisions

| Decision | Lock |
|---|---|
| Stack | Static HTML/CSS/vanilla JS — **no React/Next assumption** |
| Campaign media | **SCRUBBED MASTER VIDEO** primary; **VideoMediaAdapter** (`p ↔ currentTime`); controller **0→1 only**; frame-sequence extensible later — do not implement; no scroll-independent autoplay; **do not claim masters exist** |
| Motion | **GSAP + ScrollTrigger** primary; no extra smooth-scroll lib unless later proven; one progress 0→1; no arbitrary scrollY campaign thresholds |
| Container | Reuse **`#journey`**: dream / campaign / campaign UI / transition to shop |
| Door theatre | **`knob-door.js` + `door-threshold.webp` = FROZEN** — do not replace or delete this phase |
| Skip | Plan `<button class="experience-skip" type="button">SKIP</button>`; Skip → exit theatre → SHOP (not seek to end); style CREATIVE UNAPPROVED; **planned, not implemented** |
| Shop threshold | `SHOP_THRESHOLD_EPSILON` configurable (placeholder e.g. `0.98`) — not final |
| States | `DREAM` \| `CAMPAIGN` \| `SHOP`; distinguish progress vs state vs Skip |
| Returning visitors | Retain EXISTING gate architecture; do not implement new return logic unless foundation-only |
| Performance | Poster-first, progressive load, desktop/mobile media — design intent only |

---

## 1. Verdict

This repo is a **static HTML / CSS / vanilla JS prototype** under `prototype/`. There is **no** `package.json`, **no** bundler, **no** React/Next/Vue, and **no** GSAP/ScrollTrigger/Lenis in the shipped prototype.

Commerce is a **localStorage cart demo** driven by `products.js` (16 SKUs with stable string `id`s). Checkout is a stub (`href="#"`).

The homepage theatre is a **CSS mask “walk-in”** owned by `knob-door.js` + live plate `assets/img/door-threshold.webp`. That trip **conflicts** with art law v3.1 (**DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP**). Commerce chrome (PLP, PDP, cart, search, mega menu) is solid prototype material to **preserve**. Door theatre is **FROZEN** (do not replace/delete). Future campaign experience reuses `#journey` and layers dream/campaign/UI/shop transition **without** claiming approved film assets exist yet.

---

## 2. What exists today (EXISTING)

### 2.1 Repo layout

| Path | Role | Label |
|---|---|---|
| `prototype/` | Working site: pages, CSS, JS, product + campaign experiment assets | EXISTING |
| `prototype/tools/` | Python shoot/record/deploy helpers | EXISTING |
| `prototype/preview-shots/` | Regression screenshots + Lighthouse JSON/HTML | EXISTING |
| `docs/` | Creative / phase / copy / Shopify plan + `live-v5/` snapshot | EXISTING |
| `docs/live-v5/` | Minified snapshot of an earlier journey build | EXISTING |
| `PABEPABE-SITE-AUDIT.md` | Live Boundless Shopify store audit | EXISTING |
| `README.md` | Stub | EXISTING |
| `package.json` / `node_modules` / framework app | — | **Absent** |

### 2.2 Pages & routing

Multi-page static site. Routing = filenames + query strings. No client router.

| Page | Path | Job |
|---|---|---|
| Home | `prototype/index.html` | Journey region + featured grid + series splits + visit block |
| PLP | `prototype/collection.html` | Filters by `?series=` |
| PDP | `prototype/product.html` | `?id=<product-id>` |
| Editorial | `prototype/art-stories.html` | Night-blue Art Stories |

Shared chrome is **duplicated per HTML file** (header, mega, cart, search, mobile menu, quick view).

### 2.3 Scripts & styling (file owners)

| File | Loads on | Owns | Label |
|---|---|---|---|
| `js/products.js` (+ `.min.js`) | All pages via `products.min.js` | Catalog, `productById`, `formatPrice`, `IMG_DIMS`, `FREE_SHIPPING_THRESHOLD` | EXISTING |
| `js/main.js` (+ `.min.js`) | All pages via **unminified** `main.js` | Cart, search, quick view, menus, filters, `renderCard`, light parallax | EXISTING |
| `js/knob-door.js` (+ `.min.js`) | Homepage only via **unminified** `knob-door.js` | Sticky scrub: scroll → lerped `p` → CSS **mask** slit on door plate | EXISTING — **FROZEN** (do not replace/delete) |
| `css/main.css` (+ `.min.css`) | All pages | Design system (~1177 lines) | EXISTING |
| `js/campaignConfig.js` | — | — | **Absent** (PROPOSED later) |
| GSAP / ScrollTrigger / Lenis | — | — | **Absent** today; GSAP+ST **APPROVED / LOCKED** for future Phase 4 primary |

**Minify drift (verified):**

- Index/PLP/PDP/Art Stories load `products.min.js` + `main.js` (not `main.min.js`).
- Homepage loads `knob-door.js` (not `.min`).
- `knob-door.min.js` is **stale** vs source (older translate-based craft; source is mask-based).
- `main.min.js` is older than `main.js` (date drift). Treat **source `.js` as truth** for behaviour.

### 2.4 Homepage behaviour (EXISTING)

**Pre-paint gate** in `index.html` `<head>`:

- `window.JOURNEY_ENABLED` (true)
- `prefers-reduced-motion` → `motion-ok` or skip path
- `localStorage` key `pabe_gate_seen` (30-day window = `2592e6` ms)
- `?journey=1` / `?journey=0` / hash force
- Classes: `journey-want` | `journey-skip`; later `is-inside` from JS
- **`DEV_ALWAYS_JOURNEY = true`** forces theatre every load (masks return-visitor QA)

**Theatre DOM:** `#journey` → `#j-sticky` → `#series` (shop split as “room”) + `#j-door` plate (`door-threshold.webp`).  
**Owner:** `knob-door.js` — sticky region ~`2.05 * vh`, scroll maps to mask width; reverse scroll works via lerped scroll position; reduced-motion change calls `skipJourney()`.

**Not present on homepage today:**

- Visible **Skip** control (creative **REQUIRED**; semantic hook **planned** — `<button class="experience-skip" type="button">SKIP</button>`; **not implemented**; style CREATIVE UNAPPROVED)
- Film / video scrub timeline / VideoMediaAdapter
- `campaignConfig` / ExperienceState machine as named API
- Approved campaign masters under `campaign/desktop|mobile|poster/` (**do not claim they exist**)

### 2.5 Ecommerce (EXISTING — preserve)

| Capability | Reality |
|---|---|
| Catalog | **16** SKUs in `PRODUCTS` |
| Series | `knob`, `script`, `sound`, `rainboot`, `socket` |
| Prices | HKD integers; `formatPrice` → `HK$…` |
| Cart key | `localStorage` `pabe_cart_v1`; line key = `id::variant` |
| Free shipping | `FREE_SHIPPING_THRESHOLD = 1500` |
| Checkout | **Stub** — `href="#"` “Check out” |
| PDP | `product.html?id=` + `productById` |
| Quick view | `#qv` |
| Search | Overlay; filters `PRODUCTS` client-side |
| PLP filters | Series / color / availability on `collection.html` |

**Stable product ids (do not renumber casually):**  
`knob-bag-large`, `knob-bag-small`, `knob-mini`, `knob-tote`, `knob-script-bag-long`, `knob-script-bag-small`, `ocarina-bag`, `lyre-bag`, `mini-kalimba`, `muyu-aka-wooden-fish`, `single-rainboot`, `rainboot-earpod-mini-bag-exclusive-pink`, `ninja-rainboot-phone-bag`, `socket-boston-large`, `socket-boston-small`, `on-off`

### 2.6 Animation / motion libs

| Item | Status |
|---|---|
| GSAP / ScrollTrigger / Lenis / Motion One | **Not installed** |
| Homepage motion | Custom `requestAnimationFrame` lerp + CSS mask (`knob-door.js`) |
| Shop motion | CSS hover image swap (~`opacity .45s` on `.card__media img`), tiny `[data-parallax]` in `main.js`, announce rotation |
| Creative “200ms hover” | Creative target in art law; **proto CSS uses ~0.45s** — do not claim 200ms is shipped |

### 2.7 Assets (EXISTING)

```
prototype/assets/
  logo-*, flower-*, favicon, apple-touch-icon
  img/                 product webps, editorial, door-* plates including door-threshold.webp
  img/cutouts/         transparent product cutouts (legacy craft)
  campaign/            experiment / kill-evidence (~90MB+)
    door-*.png, sky-backdrop.png, door-open.mp4
    phase1/, phase1b/  contact sheets + pick.html
    qa/                door scrub stills
```

**No** approved Dream World still, **no** campaign master under `campaign/desktop|mobile|poster/`. Those folders are **PROPOSED** (see Asset Spec).  
`door-open.mp4` / phase1 / phase1b are **not** linked from live HTML pages (only tools / contact sheets). Live homepage links `door-threshold.webp` only.

### 2.8 Responsive / SEO / performance / analytics

| Area | Finding | Label |
|---|---|---|
| Breakpoints | CSS `@media (max-width: 1100px)` and `900px`; journey slit adjusts at ≤900 in JS | EXISTING |
| SEO | title, description, basic OG/Twitter; OG URL → `pabepabe-preview.vercel.app` | EXISTING |
| Lighthouse | Lab reports under `preview-shots/lighthouse/` (e.g. v5-index ~98/100/100/100) — **without** film scrub | EXISTING |
| Analytics / GTM / pixels | None in prototype source | EXISTING (absent) |
| A11y | Focus rings, `inert` on drawers; reduced-motion skip path for journey | EXISTING |

### 2.9 Production outside this repo

| Item | Label |
|---|---|
| Live store: Shopify Boundless (see root audit) | EXISTING (external) |
| Dawn custom theme port | FUTURE (`docs/SHOPIFY-BUILD-PLAN.md` — journey language aligned 27 Sep 2026 to the fold trip) |

---

## 3. Preserve / freeze

| Item | Action |
|---|---|
| Cart, PDP, PLP, search, mega, `renderCard`, product `id`s, tokens, fonts | **Reuse / preserve** |
| Journey gate pattern (`JOURNEY_ENABLED`, `pabe_gate_seen`, query flags, reduced-motion) | **Reuse** (adapt for film trip) |
| Sticky homepage region `#journey` | **Reuse** as pin container (dream / campaign / campaign UI / transition to shop) — APPROVED / LOCKED |
| `knob-door.js` mask-through-jamb | **FROZEN** — do not replace or delete this phase |
| `door-threshold.webp` as the new Dream World plate | **FROZEN / do not promote** — plate stays with frozen theatre |
| `campaign/door-open.mp4`, phase1, phase1b as origin | **Freeze** (kill evidence) |

---

## 4. Problems / risks (verified)

1. Creative law vs live theatre conflict (mask door ≠ DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP).
2. **Skip UI missing** despite creative requirement (planned semantic button only — not implemented).
3. `DEV_ALWAYS_JOURNEY = true` blocks honest return-visitor testing (retain architecture; no new return logic unless foundation-only).
4. Checkout stub — fine for proto; Shopify port must keep cart UX patterns.
5. Catalog is 16 SKUs vs live ~24; PB14 drop is **external** (`~/Downloads/PB14季度产品图/`) — not in repo.
6. Heavy raw campaign PNGs/MP4 in repo — risk if accidentally linked.
7. Minified JS drift (`knob-door.min.js`, `main.min.js`).
8. Duplicated chrome HTML across four pages.
9. React/framework rewrite now would not unlock still/film approval gates (and is **not** assumed).

---

## 5. Minimum technical change for approved DREAM → CAMPAIGN → SHOP

Do **not** rebuild homepage chrome or ecommerce. Do **not** implement scrub before Phase 1 still + Phase 1.5/2 film pass (`S-TIER-PHASES.md`). Do **not** delete frozen door theatre.

**Minimum path (after assets approved):**

1. **Keep** static multi-page HTML + `products.js` + `main.js` cart/PDP unchanged in behaviour.
2. Drop approved poster + scrubbed master **video** encodes into the Asset Spec tree under `prototype/assets/campaign/` (**REQUIRED** folders; currently absent — do not claim existing).
3. Add config + engine (**PROPOSED** filenames: `campaignConfig.js` + `campaignEngine.js`) that:
   - pin **`#journey`** with **GSAP + ScrollTrigger**
   - map scroll → single `CampaignProgress` 0..1
   - seek via **VideoMediaAdapter** (`currentTime = p * duration`); no scroll-independent autoplay
   - emit `ExperienceState`: `dream` | `campaign` | `shop` (respect `SHOP_THRESHOLD_EPSILON`, placeholder ~0.98)
4. Plan minimal accessible **Skip** (`experience-skip`) — **planned, not implemented** here — that exits theatre → `shop` (not seek to end) and sets gate.
5. Wire existing gate / reduced-motion / `?journey=` patterns (retain returning-visitor architecture).
6. Keep frozen `knob-door.js` + `door-threshold.webp` phase intact.
7. Flip `DEV_ALWAYS_JOURNEY` to `false` for return-visitor QA when ready.

**Motion lock:** GSAP 3 + ScrollTrigger homepage-only when theatre runs — see Motion Spec. **Native scroll is not the primary campaign engine.** No Lenis/smooth-scroll unless later proven.

**Out of scope for this minimum:** framework migration, Shopify theme port, visual redesign, inventing SKUs, generating campaign art from eng docs, implementing frame-sequence primary.

---

## 6. Recommended architecture label

| Path | Label | When |
|---|---|---|
| Progressive enhance prototype (config + scrub engine; keep shop; reuse `#journey`) | **PROPOSED — recommended now** | After asset gates |
| TypeScript / React / Hydrogen | **FUTURE** — not assumed | Only if Shopify/headless needs force it later |
| Port shop + new journey section to Dawn | **FUTURE** | After proto scrub stable |

---

## 7. Implementation order (engineering follows assets)

| Order | Work | Label |
|---|---|---|
| 0 | Freeze wrong theatre as FROZEN phase; docs alignment | APPROVED / LOCKED / ongoing |
| 1–2 | Approve empty-passage / fold still + campaign film | Creative gates (not eng) |
| 3 | Shop hygiene / PB14 ingest as merch decides | Parallel OK — content |
| 4 | Drop video + poster into campaign folder contract | REQUIRED after approval |
| 5 | Ship config + ExperienceState engine + planned Skip/gate | PROPOSED |
| 6 | Wire GSAP+ST scrub + VideoMediaAdapter on `#journey` | PROPOSED |
| 7 | Mobile encode/memory pass; `?debug=true`; flip `DEV_ALWAYS_JOURNEY` | PROPOSED |
| 8 | Shopify Dawn port of shop + journey | FUTURE |

---

*Audit only. Verified against `prototype/` HTML/JS/CSS/assets. Technical locks recorded. No homepage rebuild. No commit.*
