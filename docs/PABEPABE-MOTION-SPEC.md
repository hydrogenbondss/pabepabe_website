# PabePabe — Motion Spec

**Date:** 2026-09-10 (repo-verified; technical locks 2026-09-10)  
**Role:** Scrub / pin / reduced-motion / debug / resize contract for Phase 4.  
**Creative law:** `ART-DIRECTION.md` v3.1 · `JOURNEY-PLAN.md` · `CAMPAIGN-AD-PLAN.md`  
**Depends on:** Approved empty-passage / fold still + campaign film after the fold (`S-TIER-PHASES` Phase 4). Do not implement early.  
**Status labels:** **EXISTING** | **REQUIRED** | **PROPOSED** | **FUTURE** | **UNKNOWN** | **APPROVED / LOCKED**  
**No unapproved art decisions** — this doc covers mechanics only.

---

## 0. APPROVED / LOCKED technical decisions

| Decision | Lock |
|---|---|
| **Motion engine** | **GSAP 3 + ScrollTrigger** is the **primary** scrub/pin engine. Native sticky+mapper is **not** primary. |
| **Smooth-scroll libs** | Do **not** add Lenis or other smooth-scroll libs unless later proven necessary. |
| **Progress** | One `CampaignProgress` **0→1**. No arbitrary `scrollY` thresholds for campaign beats. |
| **Media** | Primary = scrubbed master **video** via **VideoMediaAdapter** (`p → currentTime`). Frame-sequence adapter extensible later — **do not implement**. No autoplay independent of scroll. |
| **Container** | Reuse **`#journey`**. |
| **Door theatre** | `knob-door.js` + `door-threshold.webp` = **FROZEN** — do not replace/delete. |
| **Skip** | Planned semantic `experience-skip` button; Skip → exit theatre → `SHOP` (**not** seek to end). **Planned, not implemented.** Style CREATIVE UNAPPROVED. |
| **Shop threshold** | `SHOP_THRESHOLD_EPSILON` configurable (placeholder e.g. `0.98`) — not final. |

---

## 1. What motion exists today (EXISTING)

| Layer | Behaviour | Owner |
|---|---|---|
| Homepage theatre | Sticky `#journey`, `scrollY` → lerped `p`, CSS **mask** widens slit on `door-threshold.webp` | `knob-door.js` (**FROZEN**) |
| Reverse scroll | Supported (lerped scroll position decreases) | `knob-door.js` |
| Freeze | Scroll stop holds mask width | `knob-door.js` |
| Reduced motion at boot | `journey-skip` path | `index.html` head |
| Reduced motion mid-session | `skipJourney()` | `knob-door.js` |
| Resize | Debounced remeasure (~180ms); regionH ≈ `2.05 * vh` | `knob-door.js` |
| Breakpoint | Slit math switches at `innerWidth <= 900` | `knob-door.js` |
| `history.scrollRestoration` | `'manual'` on theatre boot | `knob-door.js` |
| Skip UI | **Absent** (planned only — see §0) | — |
| Film `currentTime` scrub | **Absent** | — |
| GSAP / ScrollTrigger / Lenis | **Not installed** | — |
| Card hover | Image swap via opacity (~`.45s` in CSS) | `main.css` |
| Parallax | Light `[data-parallax]` on desktop hover pointers | `main.js` |

**Park / do not extend as the product trip:** mask-door craft. Frozen phase stays in place — do not replace or delete.

---

## 2. Stack decision (Phase 4) — APPROVED / LOCKED

| Layer | Choice | Label |
|---|---|---|
| Campaign scrub | **GSAP 3 + ScrollTrigger** (`scrub: true` or numeric lag) | APPROVED / LOCKED — **primary** |
| Native sticky + hand-rolled progress mapper | Not primary for campaign | Superseded |
| Shop / cart / PLP / PDP | No GSAP; keep `main.js` | REQUIRED |
| Lenis / smooth-scroll libs | Do not add unless later proven | APPROVED / LOCKED forbid-by-default |
| CDN vs npm | CDN or vendored files under `prototype/js/vendor/` — no bundler required solely for this | PROPOSED |
| Load GSAP | Homepage only, and only when theatre will run | PROPOSED |
| Framework | Static prototype; **no React/Next assumption** | APPROVED / LOCKED |

---

## 3. Core mappings (REQUIRED / LOCKED)

```
scroll in pinned #journey region (GSAP ScrollTrigger)
        ↓
CampaignProgress p ∈ [0, 1]     // single source of truth — controller only
        ↓
VideoMediaAdapter: video.currentTime = p * duration
   (FrameSequenceAdapter: FUTURE only — do not implement)
        ↓
ExperienceState from campaignConfig.scenes + SHOP_THRESHOLD_EPSILON
```

| Event | Mapping |
|---|---|
| **Scroll → timeline progress** | `p = clamp01(…)` from ScrollTrigger / pin range (optional lerp) |
| **Timeline → video.currentTime** | VideoMediaAdapter: `media.currentTime = p * media.duration` every apply; seek; **no** autoplay independent of scroll |
| **Timeline → sequence** | FUTURE adapter only — not primary, not implement now |
| **Reverse** | `p` decreases on scroll up; media seeks backward |
| **Freeze** | Scroll stop → `p` holds → media holds |
| **Skip** | Exit theatre → state `shop`; unpin / collapse region; write gate; scroll shop into place — **do not** seek media to end |
| **Enter shop** | `p ≥ SHOP_THRESHOLD_EPSILON` **or** Skip **or** boot skip path |
| **Exit campaign** | Same as enter shop; destroy listeners / ScrollTrigger; release buffers |
| **Resize** | Remeasure pin height + region; re-apply `p` without resetting gate; debounce |
| **Breakpoints** | Config `scrollHeightVh.desktop|mobile`; crop may differ but **one** progress |
| **Mobile** | Same trip; shorter VH OK; prefer lighter encode; Skip planned (UI absent today) |
| **Reduced motion** | No pin scrub; boot `shop`; mid-session → `destroy()` + `skipToShop()` |

**Audio:** always muted / omitted.

---

## 4. Pin behaviour

| Rule | Label |
|---|---|
| Pin `#journey` / campaign stage for configured scroll height | APPROVED / LOCKED container |
| `scrollHeightVh` placeholder until film locked (~320 desktop / ~220 mobile suggested; creative band ~280–360 / ~200–240) | PROPOSED placeholders — **OPEN** final values |
| Shop sections in normal document flow after pin release / skip | REQUIRED |
| Keep `history.scrollRestoration = 'manual'` on theatre boot | EXISTING pattern — keep |
| Do not pin PLP/PDP | REQUIRED |
| Do not build multi-scene pins with separate scrollY gates | APPROVED / LOCKED |

---

## 5. Seam (campaign → shop)

Config scene `seam` + `SHOP_THRESHOLD_EPSILON` (placeholder ~0.98 — not final):

- Drive only **opacity / light transform** so endframe grades into first shop paint.  
- One trip — not “video element ends then page appears.”  
- No “Enter the Gallery” interstitial.

---

## 6. Reduced motion

| Signal | Behaviour | Label |
|---|---|---|
| `prefers-reduced-motion: reduce` at boot | `journey-skip` / state `shop` | EXISTING pattern |
| Preference flips mid-session | `destroy()` → `skipToShop()` | EXISTING in door JS; keep |
| CSS under reduced-motion | Avoid scrub transforms; card hover may simplify | PROPOSED hygiene |

Poster-as-static-hero under reduced motion is **optional** and needs art approval — default quiet shop (**REQUIRED** default).

---

## 7. Mobile vs desktop

| | Desktop | Mobile |
|---|---|---|
| Master | 16:9 authoring | Same still/film DNA |
| Scrub height | Taller placeholder VH | Shorter OK |
| Encode | Higher bitrate OK | Cap resolution/fps/length; poster first (**design intent**) |
| Touch | Scroll drives scrub via ScrollTrigger | Same; Skip planned once UI exists |
| Memory | Prefer single video | Prefer single video with keyframe density for seek |

If seek on mobile video is janky: fall back to **short** webp sequence or poster + eased scrub of fewer frames — decide in QA (**OPEN** criteria). Sequence is fallback only, not primary.

---

## 8. Debug mode — `?debug=true` (PROPOSED)

When present (homepage):

1. Fixed HUD: `state`, `p`, scene `id`, pin start/end, media time, gate flag, reduced-motion flag.  
2. Optional markers from `campaignConfig.markers`.  
3. Optional hotkeys: `S` skip, `[` / `]` nudge progress — craft only.  
4. No HUD without the query param.  
5. Combine with `?journey=1` for forced theatre while debugging return-gate logic.

Flip `DEV_ALWAYS_JOURNEY` **false** once scrub exists; use query flags for craft.

---

## 9. Performance budgets (engineering — design intent)

| Budget | Label |
|---|---|
| LCP: poster-first; preload when theatre will show | Design intent — APPROVED / LOCKED direction |
| Progressive load; desktop vs mobile media variants | Design intent — APPROVED / LOCKED direction |
| Avoid decoding full desktop sequence on mobile | REQUIRED (if sequence ever used as fallback) |
| One ScrollTrigger timeline — no page-level scroll forests | APPROVED / LOCKED |
| GSAP loads only on homepage when theatre will run | PROPOSED |
| After Skip / shop boot: release video buffers | PROPOSED |
| Re-measure Lighthouse **after** scrub lands on real devices | REQUIRED later |

Proto Lighthouse is strong **without** film — not a prediction of scrub scores. **Do not claim campaign masters exist.**

---

## 10. Parked motion (do not build)

From art law §7:

- Knob-turn ceremony · door swing · Narnia gold-spill  
- CSS scale-as-dolly · 400vh floating-bag sky  
- “Enter the Gallery” cutscene  
- Extending `knob-door.js` mask as the product trip  

**FROZEN:** `knob-door.js` + `door-threshold.webp` remain — do not replace or delete this phase.

---

## 11. Implementation sketch (order only)

1. Land assets per `PABEPABE-ASSET-SPEC.md` (when approved — not claimed existing).  
2. Add `campaignConfig.js` with placeholder ranges + `SHOP_THRESHOLD_EPSILON`.  
3. Vendor **GSAP + ScrollTrigger** (primary).  
4. Implement: pin `#journey` → `p` → VideoMediaAdapter seek → state.  
5. Wire planned Skip / gate / reduced motion / resize / debug (Skip markup planned, not designed).  
6. Do **not** delete frozen door theatre phase.  
7. Tune `scenes` + `scrollHeightVh` against approved film (**config only**).

---

*Motion contract only. No engine implementation in this pass. No Runway. No art direction changes.*
