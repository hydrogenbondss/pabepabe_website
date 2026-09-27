# PabePabe — Experience Architecture

**Date:** 2026-09-10 (repo-verified; technical locks 2026-09-10; semantic map 2026-09-27)  
**Role:** Technical canvas for **dream → campaign → shop**.  
**Creative law:** `ART-DIRECTION.md` v3.1 · `JOURNEY-PLAN.md` · `S-TIER-PHASES.md` · `CAMPAIGN-AD-PLAN.md`  
**Creative journey:** DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP  
**Stack assumption:** Progressive enhance static prototype. No framework required. **No React/Next assumption.**  
**Status labels:** **EXISTING** | **REQUIRED** | **PROPOSED** | **FUTURE** | **UNKNOWN** | **APPROVED / LOCKED**

---

## 0. APPROVED / LOCKED technical decisions

| Decision | Lock |
|---|---|
| **Campaign media** | Primary = **SCRUBBED MASTER VIDEO**. `progress ↔ currentTime` via **VideoMediaAdapter**. Experience controller uses normalized **0→1 only**. Extensible later for frame-sequence adapter — **do not implement**. No autoplay independent of scroll. **Do not claim campaign masters exist.** |
| **Motion** | **GSAP + ScrollTrigger** primary. No extra smooth-scroll lib unless later proven. One progress **0→1**; no arbitrary `scrollY` thresholds for campaign. |
| **Container** | Reuse **`#journey`**. Structure: dream / campaign / campaign UI / transition to shop. |
| **Door theatre** | Existing **`knob-door.js` + `door-threshold.webp` = FROZEN** — do not replace or delete this phase. |
| **Skip** | Plan semantic `<button class="experience-skip" type="button">SKIP</button>` in experience structure; JS shows/behaves. Skip → **exit theatre → `SHOP`** (not seek media to end). Wording/style **CREATIVE UNAPPROVED**. Skip **planned, not implemented**. |
| **Shop threshold** | `SHOP_THRESHOLD_EPSILON` configurable (placeholder e.g. `0.98`) — **not final**. |
| **States** | `DREAM` \| `CAMPAIGN` \| `SHOP`. Distinguish **progress** vs **state** vs **Skip**. |
| **Returning visitors** | Retain EXISTING gate architecture; do not implement new return logic unless foundation-only. |
| **Performance** | Poster-first, progressive load, desktop/mobile media — **design intent only**. |

---

## 1. Goals

| Goal | Label |
|---|---|
| One continuous first-visit homepage trip | REQUIRED (creative) |
| One progress value for the trip (not scrollY if-branches) | APPROVED / LOCKED |
| Skip / return / reduced-motion / `?journey=0` land on the **same** quiet shop | REQUIRED |
| Theatre never leaves first-visit homepage | REQUIRED |
| Shop content always in the DOM | EXISTING today; keep |
| Reuse `#journey` as pin host | APPROVED / LOCKED |

---

## 2. Naming map

| Tech `ExperienceState` | Creative beat | Media job |
|---|---|---|
| `dream` (`DREAM`) | Door + empty passage + pier + fold | Frame 0 empty architectural still through fold. Almost no copy. **No product.** Skip planned (**not implemented**; UI **absent** today). |
| `campaign` (`CAMPAIGN`) | Real campaign after the fold | Scrubbed master video via `VideoMediaAdapter` driven by `CampaignProgress` 0→1. Down = forward, up = rewind, stop = freeze. Products / person / building after fold. No independent autoplay. |
| `shop` (`SHOP`) | Conventional commerce | Camperlab-quiet homepage. Header solid. Commerce interactive. |

Do not invent a fourth state. Seam grade-in is still `campaign` progress near the end, then `shop` when `p ≥ SHOP_THRESHOLD_EPSILON` (or Skip). Creative sub-beats (door / empty passage / pier / fold) live inside `dream` progress ranges via config — not separate ExperienceStates.

---

## 3. ExperienceState vs progress vs Skip

```js
/** @typedef {'dream' | 'campaign' | 'shop'} ExperienceState */
```

**APPROVED / LOCKED** naming: `DREAM` | `CAMPAIGN` | `SHOP` (same three values; casing in code may be lowercase strings).

**PROPOSED** as a named API — not implemented today. Today’s closest signals: `html.journey-want` / `journey-skip` / `is-inside` + mask progress inside `knob-door.js` (wrong creative trip; **FROZEN**).

### Distinguish three concepts (LOCKED)

| Concept | Meaning |
|---|---|
| **Progress** (`CampaignProgress`) | Normalized **0→1** only. Owned by experience controller. Media adapters map from `p`; controller never owns `currentTime` / frame index. |
| **State** (`ExperienceState`) | Derived from progress + boot path + Skip: `dream` / `campaign` / `shop`. Crossing into `shop` uses `SHOP_THRESHOLD_EPSILON` (configurable; placeholder ~0.98 — not final). |
| **Skip** | Explicit user exit: **exit theatre → `SHOP`**. Does **not** seek media to end. Does not fake `p = 1` as the story finish. |

### Transition rules

| From | To | Trigger | Label |
|---|---|---|---|
| (boot) | `dream` | First visit, motion OK, journey enabled, not skip-gated | REQUIRED |
| `dream` | `campaign` | `CampaignProgress` crosses dream scene end (config) | REQUIRED |
| `campaign` | `shop` | Progress ≥ `SHOP_THRESHOLD_EPSILON` **or** scrub complete settle | REQUIRED |
| (boot) | `shop` | Return visitor / reduced motion / `?journey=0` / hash / `JOURNEY_ENABLED === false` | EXISTING pattern — retain; do not re-implement unless foundation-only |
| any theatre | `shop` | Skip control → exit theatre → SHOP | APPROVED / LOCKED (planned, **not implemented**) |

Once in `shop` for a session after intentional Skip or completion, do not auto-re-enter theatre without `?journey=1` or cleared gate.

**Derived UI** (header solid, announce visibility, film layer opacity) must read from `ExperienceState` + progress — not ad-hoc flags that drift.

---

## 4. CampaignProgress (0 → 1)

```js
/** @type {number} CampaignProgress — clamped 0..1 */
```

| Rule | Label |
|---|---|
| `0` = Dream World still ≡ film frame 0 (empty place) | REQUIRED |
| Near `1` / ≥ `SHOP_THRESHOLD_EPSILON` = endframe graded; state may become `shop` | APPROVED / LOCKED (ε placeholder) |
| Scroll down ↑ progress; up ↓ (rewind); stop = freeze | REQUIRED |
| Engine owns pin-region scroll → single progress 0→1 (GSAP ScrollTrigger) | APPROVED / LOCKED |
| Optional lerp smoothing allowed | PROPOSED |
| No second progress for “door open” vs “film time” | REQUIRED (forbid) |
| No arbitrary page-level `scrollY` thresholds for campaign beats | APPROVED / LOCKED |

Debug HUD (`?debug=true`) **PROPOSED**: show `ExperienceState`, `CampaignProgress` (3 decimals), active scene id, pin metrics.

---

## 5. Media adapter (APPROVED / LOCKED primary)

Experience controller emits **only** normalized progress. Adapters map media:

| Adapter | Job | Label |
|---|---|---|
| **VideoMediaAdapter** | `currentTime = p * duration` (seek; no independent autoplay) | APPROVED / LOCKED — **primary** |
| FrameSequenceAdapter | `frameIndex = round(p * (n-1))` | FUTURE extensibility — **do not implement** |

**Do not claim** approved scrub masters or poster files exist under `campaign/desktop|mobile|poster/` until delivered.

---

## 6. Master timeline (config-driven)

All scene boundaries live in **`prototype/js/campaignConfig.js`** (**PROPOSED** — file does not exist yet). Timing is **configurable only** — change pacing by editing config, not rewriting scroll branches.

### 6.1 Config shape (illustrative — PLACEHOLDER ranges)

Ranges below are **PROPOSED placeholders**. Align order-of-magnitude with `CAMPAIGN-AD-PLAN.md` (~280–360 vh desktop, ~200–240 vh mobile; film ~10–12 s) once film length is locked. Until then treat numbers as editable defaults, not approved timing.

```js
// prototype/js/campaignConfig.js — PROPOSED
window.PABE_CAMPAIGN = {
  version: 1,
  enabled: true,                 // mirrors JOURNEY_ENABLED intent
  gateKey: 'pabe_gate_seen',     // EXISTING key
  gateTtlMs: 2592e6,             // EXISTING 30-day window
  masterAspect: '16:9',          // REQUIRED by creative
  scrollHeightVh: { desktop: 320, mobile: 220 }, // PLACEHOLDER — tune after film (OPEN)
  SHOP_THRESHOLD_EPSILON: 0.98,  // APPROVED / LOCKED configurable; placeholder — not final
  scrub: {
    engine: 'gsap',              // APPROVED / LOCKED — GSAP + ScrollTrigger
    smoothMs: 120,
    audio: false                 // REQUIRED off
  },
  assets: {
    // Paths PROPOSED; files do not exist until creative delivery
    poster: 'assets/campaign/poster/land-frame0.webp',
    desktop: {
      type: 'video',             // APPROVED / LOCKED primary
      src: 'assets/campaign/desktop/scrub.mp4',
      stillFallback: 'assets/campaign/stills/frame-0000.webp'
    },
    mobile: {
      type: 'video',
      src: 'assets/campaign/mobile/scrub.mp4',
      stillFallback: 'assets/campaign/stills/frame-0000.webp'
    }
  },
  scenes: [
    { id: 'dream',    state: 'dream',    range: [0.00, 0.08] },
    { id: 'campaign', state: 'campaign', range: [0.08, 0.88] },
    { id: 'seam',     state: 'campaign', range: [0.88, 0.96] },
    { id: 'shop',     state: 'shop',     range: [0.96, 1.00] }
  ],
  markers: {
    // optional debug ticks — PROPOSED; not separate scroll handlers
  }
};
```

**Rules:**

1. Scene `range` is `[start, end)` except the last includes `1`.
2. `stateForProgress(p)` → `ExperienceState` (respect `SHOP_THRESHOLD_EPSILON`).
3. Film seek via **VideoMediaAdapter**: `currentTime = p * duration`. Sequence adapter is FUTURE only.
4. Seam drives **opacity/transform grade** into shop only — no cutscene CTA.
5. Changing pacing = edit config only.

---

## 7. Boot decision (pre-paint)

**EXISTING** head pattern in `index.html` — keep / adapt (returning-visitor architecture **retained**; no new implementation unless foundation-only):

```
JOURNEY_ENABLED && motionOK && !forceOff && (forceOn || DEV_ALWAYS || !returning)
  → theatre path (today: journey-want; future: dream @ progress 0)
else
  → shop (journey-skip)
```

| Input | Effect | Label |
|---|---|---|
| `?journey=1` | Force theatre | EXISTING |
| `?journey=0` or hash | Force shop | EXISTING |
| `prefers-reduced-motion: reduce` | Shop; no scrub | EXISTING |
| `localStorage[gateKey]` within TTL | Returning → shop | EXISTING — retain architecture |
| `DEV_ALWAYS_JOURNEY` | Forces theatre (true today) | EXISTING — must flip false for return QA |
| Skip button | Exit theatre → `shop` (not seek to end); set gate | APPROVED / LOCKED — **planned, not implemented** |
| `?debug=true` | HUD | PROPOSED |

Gate write today: `knob-door.js` calls `rememberVisit()` when progress `> 0.01`. Future gate-write policy vs `SHOP_THRESHOLD_EPSILON` remains **OPEN** (see Open Implementation Questions).

---

## 8. Continuous timeline behaviours

| Case | Behaviour | Label |
|---|---|---|
| First visit | `dream` at 0 → scrub → `shop` | REQUIRED |
| Reverse scroll | Progress decreases; media seeks backward | REQUIRED |
| Freeze | Scroll stop holds frame | REQUIRED |
| Skip anytime | Exit theatre → `shop` (same shop as complete; **not** seek to end) | APPROVED / LOCKED (planned) |
| Complete scrub past ε | Gate → `shop` | REQUIRED |
| Return within TTL | Boot `shop` | EXISTING intent — retain |
| Craft re-demo | `?journey=1` or clear `pabe_gate_seen` | EXISTING |
| Reduced motion mid-session | Tear down scrub → `shop` | EXISTING in door JS; keep for engine |
| Mobile | Same trip; shorter scrub height OK; same still DNA | REQUIRED |
| PLP / PDP / cart | No theatre | EXISTING / REQUIRED |

---

## 9. DOM responsibilities (conceptual — no visual redesign)

| Layer | Role | Label |
|---|---|---|
| **`#journey`** (reuse) | Pin host; structure: dream / campaign / campaign UI / transition to shop | APPROVED / LOCKED |
| Poster / scrubbed master video | Driven solely by `CampaignProgress` via VideoMediaAdapter | APPROVED / LOCKED primary; assets **not claimed existing** |
| Door theatre (`knob-door.js` + `door-threshold.webp`) | **FROZEN** — do not replace or delete this phase | APPROVED / LOCKED |
| Shop sections | Always in DOM; interactive in `shop` | EXISTING |
| Skip control | Planned: `<button class="experience-skip" type="button">SKIP</button>`; visible while `dream` \| `campaign` when implemented | APPROVED / LOCKED planned; **not implemented**; style CREATIVE UNAPPROVED |
| Site header | Over theatre until `shop` / `is-inside` equivalent | EXISTING pattern |

---

## 10. Engine API (PROPOSED)

Suggested surface (`campaignEngine.js` name flexible):

```js
initCampaign(config)
getProgress()             // 0..1 only
setProgress(p, {immediate})
getState()                // ExperienceState
skipToShop()              // exit theatre → SHOP; do not seek media to end
destroy()
```

Consumers subscribe to state changes — **no** page-level `if (scrollY > …)` chains.

Media: controller → adapters (**VideoMediaAdapter** primary).

---

## 11. What this architecture forbids

- Dozens of scrollY thresholds for story beats  
- Separate progress for “door” and “film”  
- Theatre on PLP / PDP / cart  
- Hard cut “video ended → website starts” without seam range  
- Implementing engine before approved still + film (`S-TIER-PHASES` Phase 4)  
- Implying Skip UI or film assets exist before they do  
- Native scroll mapper as **primary** campaign engine (superseded by GSAP + ScrollTrigger)  
- Frame sequence as **primary** campaign media (video primary; sequence FUTURE only)  
- Replacing/deleting frozen `knob-door.js` / `door-threshold.webp` phase  
- Skip that seeks media to end instead of exiting to SHOP  
- React / Next / framework migration as a prerequisite  

---

## 12. Mapping to creative docs

| Creative | Tech |
|---|---|
| DOOR → EMPTY PASSAGE → PIER / FOLD | `ExperienceState === 'dream'` |
| CAMPAIGN (after the fold) | `campaign` (+ seam progress) |
| SHOP | `shop` |
| Kill switch | `JOURNEY_ENABLED` / `PABE_CAMPAIGN.enabled` |
| Motion refs Sol/Apple/Miu Miu | Pacing only — not UI chrome |

---

*Architecture only. Config ranges are placeholders. Skip UI and campaign assets are not claimed as existing. Door theatre is FROZEN. No homepage rebuild in this doc.*
