# PabePabe — LAND Technical Reference (what exists)

**Date:** 2026-09-11  
**Pass:** Preproduction inspection only. No replacement proposal. No visual quality judgment.  
**Scope:** Document the shipped `#journey` door theatre as mechanics.  
**Sources:** `prototype/index.html` · `prototype/js/knob-door.js` · `prototype/css/main.css` (§ THE WALK-IN) · `prototype/assets/img/door-threshold.webp`

**Status of this theatre vs creative law:** Frozen evidence of a prior “walk-in / mask slit” trip. This file inventories those legacy mechanics only. It does **not** set the current creative lock, and it does **not** propose how to replace the frozen theatre. Current lock is `ART-DIRECTION.md` v3.1 / `JOURNEY-PLAN.md`: **DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP**.

---

## 1. Container & DOM

| Node | ID / class | Role |
|---|---|---|
| Section | `#journey` / `.journey` | Scroll-height host; `aria-label="Entrance"` |
| Sticky stage | `#j-sticky` / `.journey__sticky` | Viewport pin while journey runs |
| Room (shop under door) | `#series` / `.journey__room` | Split panels already in DOM (KNOB + Sound Objects) |
| Door plate | `#j-door` / `.journey__door` | Absolute overlay; CSS + JS mask |
| Door frame | `#j-door-frame` / `.journey__door-frame` | Image crop host |
| Door image | `#j-door-closed` / `.journey__door-img` | `door-threshold.webp` |
| Grain | `#j-grain` / `.journey__grain` | Soft-light noise over door only |

Markup lives as first child of `<main id="main">`. Shop content below `#journey` is ordinary homepage sections (product row, splits, visit, stockists).

---

## 2. Asset — door plate

| Property | Value |
|---|---|
| Path | `prototype/assets/img/door-threshold.webp` |
| Intrinsic | **891 × 1267** (WebP VP8) |
| HTML attrs | `width="891" height="1267"` · `fetchpriority="high"` · `alt=""` · `aria-hidden` on parent |
| Preload | `<link rel="preload" as="image" href="assets/img/door-threshold.webp">` |
| CSS display crop | Desktop: `width:180%; height:112%; left:-80%; top:-5%; object-fit:cover; object-position:82% 42%` |
| Mobile ≤900 | `width:190%; height:114%; left:-90%; top:-6%; object-position:82% 40%` |
| Grade filter | `saturate(.68) contrast(.92) brightness(.88)` |

Room imagery under the door (not the LAND plate): `editorial-tiles.webp` (1024×1536), `lyre-bag-b.webp` (1024×1365), each with `data-parallax="0.08"`.

---

## 3. Viewport, dimensions, positioning

| Concern | Behaviour |
|---|---|
| Sticky stage height | `100vh` / `100svh` when `html.journey-want` |
| Scroll region height | CSS default `205vh`; JS sets `regionH = round(VH * 2.05)` in px |
| Scrollable scrub range | `Smax = max(1, regionH − VH)` ≈ **1.05 × viewport height** |
| Door / room layout | Both `position:absolute; inset:0` inside sticky (journey-want) |
| Z-index | `.journey` z=3 · room z=1 · door z=10 · grain z=2 (inside door) |
| Main pull-up | `html.journey-want main { margin-top: calc(-1 * (var(--head-h) + var(--bar-h))) }` so stage sits under announce+header chrome |
| Tokens | `--head-h: 60px` (54px ≤900) · `--bar-h: 30px` |

**No** translate/scale on the door plate during scrub. File header and `apply()` explicitly clear transforms: `door.style.transform = ''`; `doorFrame.style.transform = ''`.

---

## 4. Layering & masks

### Static CSS mask (first paint / before JS)

```
--slit-x: 67.6%   (mobile ≤900: 66%)
--slit-w0: 3.2%   (mobile: 3.8%)
linear-gradient(to right):
  opaque → transparent band centered on slit → opaque
```

Mask size 100%×100%, no-repeat. Transparent band = hole; shop shows through.

### JS-driven mask (scrub)

- Progress `p = clamp01(ss / Smax)` where `ss` is lerped scroll within journey.
- Opening ease: `pass = easeInOutCubic(seg(p, 0.14, 0.72))` — hold until ~14%, finish open by ~72%.
- Slit center: desktop `0.676`, mobile `0.66`.
- Half-width: `slitW0/2 + pass * 0.78` → hole grows horizontally from crack.
- Applied as `maskImage` + `webkitMaskImage` string on `#j-door`.
- At `pass >= 0.995`: door `visibility: hidden`.
- At `pass > 0.18`: door `pointer-events: none`.
- Grain opacity: `0.035 * (1 − pass)`.

Overlay-composite of a bag on the door is **not** present; banned in comments.

---

## 5. Transforms, transitions, chrome

| Element | Motion |
|---|---|
| Door plate | Mask only (no CSS transition on mask) |
| Door image | Static crop + filter; no animation |
| Split labels / panel `::after` | Opacity 0 until `html.is-inside`, then 1 (CSS) |
| Announce + header | Opacity 0 / `pointer-events:none` while `journey-want:not(.is-inside)`; `:focus-within` restores header |
| Header solid | Toggled when `pass > 0.80` → `html.is-inside` + `#site-header.is-solid` |
| Logo cream/night swap | CSS rules under `journey-skip` / `is-inside` |

Parallax on room images is owned by `main.js` (`[data-parallax]`), not `knob-door.js`.

---

## 6. Scroll & timing

| Mechanism | Detail |
|---|---|
| Engine | Plain JS; **no** GSAP / ScrollTrigger / Lenis |
| Loop | `requestAnimationFrame`; scroll listener only starts loop |
| Lerp | `ss += (target − ss) * (1 − exp(−dt/400))`; snap if `|target−ss| < 0.05` |
| `dt` clamp | max 64 ms |
| Boot | `history.scrollRestoration = 'manual'`; `scrollTo(0,0)` |
| Resize | Debounce 180 ms; remeasure if width changed or `|h−VH| ≥ 120` |
| Gate remember | `localStorage pabe_gate_seen` when `p > 0.01` once |

---

## 7. Journey flags (boot)

Set in `index.html` `<head>` before paint:

| Flag / class | Meaning |
|---|---|
| `window.JOURNEY_ENABLED` | Master kill (`true` today); mirrored check in `knob-door.js` |
| `motion-ok` | Added if not `prefers-reduced-motion: reduce` |
| `journey-want` | Theatre will run |
| `journey-skip` | Skip theatre; shop chrome immediately |
| `DEV_ALWAYS_JOURNEY` | `true` — forces want even for returning visitors |
| `?journey=1` | Force on |
| `?journey=0` or hash | Force off |
| Returning | `pabe_gate_seen` within **30 days** (`2592e6` ms) → skip unless DEV/force |

`knob-door.js` early-exits to `skipJourney()` if: `JOURNEY_ENABLED !== true`, missing `journey-want`, or missing `motion-ok`. Mid-session reduced-motion change also calls `skipJourney()`.

`skipJourney()`: removes `journey-want`, adds `journey-skip` + `is-inside`, clears journey height, solid header.

---

## 8. Responsive

| Breakpoint | Effect |
|---|---|
| `≤900` | Slit CSS/JS values; door-img crop; room split → 1 col / 2 rows |
| `≥901` | Room split panels `height:100%` |
| `prefers-reduced-motion` | Boot skip; global animation nuke in CSS; journey mid-session skip |

---

## 9. Dependencies

| Dep | Present? |
|---|---|
| `knob-door.js` | Yes — sole theatre owner |
| GSAP / ScrollTrigger | **Not** installed |
| Video / canvas scrub | **Absent** |
| Skip UI button | **Absent** (planned in experience docs only) |
| External for door | None (local WebP + CSS mask) |

Script order (end of `index.html`): products → main → **knob-door.js** last among journey-critical.

---

## 10. Reusable (for later campaign wiring — inventory only)

Mechanics that already exist and are reusable as **patterns**, not as creative law:

1. **`#journey` sticky pin host** — container reuse is locked in experience architecture.
2. **Gate triad:** `JOURNEY_ENABLED` · `?journey=` · `pabe_gate_seen` · reduced motion.
3. **Chrome deferral:** hide announce/header until “inside,” then solid shop chrome.
4. **Shop already in DOM under theatre** — SEO/a11y: room is real links, not a fake wall.
5. **Lerped scroll progress 0→1** — same idea as future `CampaignProgress` (different mapping target today: mask vs video).
6. **Reversible scrub** — scroll up narrows hole / rewinds progress.
7. **Kill / skip path** that lands on one shop state (`is-inside` + solid header).

Not reusable as the product trip: CSS door-mask hole as the SCRUB film.

---

## 11. Confirm

- Inspection only. No homepage build, no GSAP install, no theatre replacement, no asset edits, no commit.
