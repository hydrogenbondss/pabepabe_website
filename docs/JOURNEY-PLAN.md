# Journey Plan — DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP

**Date:** 2026-09-27 (journey correction; prior draft 2026-09-10)  
**Status:** Detailed plan only. No generation. No site implementation. No commit-as-win.  
**Law:** `docs/ART-DIRECTION.md` v3.1 · **Phases / spend gates:** `docs/S-TIER-PHASES.md`  
**This file:** expands the locked trip into beats, build, risks, and an honest S-tier verdict. It does not invent a new journey.

---

## What / Why

**Client ask (locked):** One continuous first-visit homepage trip — enter an empty dream place, feel one architectural wrongness (the fold), then watch a campaign film for the bags, then arrive in a quiet shop — not a door ceremony, not product accents before the fold, not “video over, then website.”

| Beat | Job |
|---|---|
| **DOOR** | Threshold into the Dream World. Physical place, already inside or at the entrance. Not a portal ad. |
| **EMPTY PASSAGE** | Empty physical architectural place. Plausible, almost ordinary. Navy → stone → cream plaster. Night. Floor, recess, pier/arch. **No product, accent, Locklight, floating bag, or product foreshadowing.** |
| **PIER / FOLD** | Spatial tension at the pier. Fold = only wrongness: place freezes into one physical sheet, leans, parts along the pier. |
| **CAMPAIGN** | After the fold: person, real building, products. Scroll down = play · stop = freeze · up = rewind. Skip → shop. Bags only via **real packshot** refs. Kill morphs. Seamless grade into shop. |
| **SHOP** | Camperlab-quiet homepage. Returning visitors skip theatre. |

**Why this shape:** Prestige brands earn the first visit with a controlled world; commerce earns the second with calm product truth. Theatre is rationed so it stays special. Shop stays still so money feels safe. Product truth is reserved for campaign after the fold — Dream World stays empty architecture.

**Locked tooling / DNA (do not renegotiate in execution):**

- **World / film tool:** Plan first, then generate. Constructed-set photo is the fallback if generation dies — same empty-passage / pier / fold brief, not 62B street.
- **Master:** 16:9 horizontal. No 3:4 entrance master.
- **Motion refs (feel of scrub / pacing only):** Sol, Apple, Miu Miu campaign sites — *not* their visual style.
- **Visual style:** Empty architectural Dream World → fold → campaign reality. Not Aesop cream-as-origin. Not Camperlab-as-first-paint. Not product-accent LAND (superseded).

---

## How it looks (beat-by-beat)

Plain language. No metaphor captions on the origin.

### Door + empty passage

You land on the homepage. The whole viewport is one photograph-grade place — cool night interior, already inside a slightly too-large architectural passage. Door / threshold may sit in the frame; pier / arch mass and curve may deepen the space. Navy → stone → cream plaster. Floor present. Camera weight, lock-off.

**Nothing from the product line is in the room.** No bag, cutout, knob accent, Locklight, yellow star, or substitute prop. Header logo is enough brand. Copy is nearly absent — a Skip control is enough. No bunker concrete. No empty gallery void. Not a quiet hotel doorway sold as the dream.

### Pier / fold

Spatial tension gathers at the pier. The place freezes into one physical sheet, leans, then parts along the pier. That is the **only** surreal mechanism. No second wrongness.

### Campaign (after the fold)

You continue scrolling. After the fold, the trip becomes the campaign film: person, real building, products. Scroll down = play forward. Stop → freeze. Scroll up → rewind. Audio off.

Bags may enter **only** when each bag is tied to a **real packshot** reference. No melt, warp, sticker-on-sky, or door-open morph (dead evidence: `door-open.mp4`). Cast order follows the campaign transition map (products **after** fold — not discovered in the Dream World).

Skip at any time → jump to SHOP.

### Shop

The last frames of the film grade into the first shop paint: same crop / light family as possible so it does not feel like “video ended, website started.” Then: Camperlab-quiet homepage — real packshots, still commerce, ordinary chrome. Hover on a card may swap packshot → on-body (200ms). That is the only card motion.

If you return later, deep-link, prefer reduced motion, hit Skip, or force `?journey=0`: theatre is gone. Shop only.

---

## When / Where

| Question | Answer |
|---|---|
| **Who gets theatre?** | First visit to the **homepage** only (unless forced for craft). |
| **URL** | Homepage root (`prototype/index.html` → production `/`). Not PLP, PDP, cart, checkout, Art Stories. |
| **Return visitors** | `localStorage` gate (`pabe_gate_seen` or successor). Place already gone → Camperlab shop. |
| **Force theatre (dev)** | `?journey=1` / temporary DEV flag. |
| **Force shop** | `?journey=0`, hash, Skip, `prefers-reduced-motion`, `JOURNEY_ENABLED = false`. |
| **Desktop** | Primary authoring surface. 16:9 master fills the first paint. Scrub region is tall enough to feel like a short film, not a flick. |
| **Mobile** | Same trip, same still as frame 0. Optional soft recrop from the **same** still if needed — do not invent a second portrait master. Touch scrub must stay reversible and Skip must stay obvious. Performance budget is stricter (see How it’s built). |
| **Crawlers / a11y** | Shop content always in the DOM. Gate is never a wall. Reduced motion skips theatre. |
| **Art Stories / Visit** | Not a second gate. Night-blue editorial / 62B live elsewhere — not as homepage world. |

---

## How it’s built

### Assets pipeline (order is law)

```
Approved Dream World still (16:9, empty passage / pier; no product)
        ↓  fold (only wrongness)
Campaign film (packshot refs for any bag; no morphs; products after fold)
        ↓  endframe grades into
Shop first paint (Camperlab-quiet; real packshots)
```

| Asset | Spec | Kill if |
|---|---|---|
| **Dream World still** | 16:9 · ~2K · eye-level ~35 mm lock-off · cool empty architecture · pier/arch OK · **no product** | Bunker / empty Ando / Aesop hotel door / any product accent / Locklight / furniture collage / sparkle-sky merch / live `door-threshold.webp` as “new” |
| **Fold** | Freeze → lean → part along pier; only surreal mechanism | Second surreal device; product reveal as the fold |
| **Film** | Campaign after fold · bags only with packshot refs | Morph / interpolate / sticker composite / generate bag from nothing / revive `door-open.mp4` / bags inside Dream World |
| **Endframe → shop** | Matching crop/light family to first shop hero / featured row | Hard cut to unrelated white grid |

**Fallback:** If generation dies after the Phase 1 cap → constructed-set photograph of the same empty-passage / pier / fold brief. Film still starts from that plate family — or there is no film.

### Tech (after assets pass — motion last)

| Piece | Intent |
|---|---|
| **Scrub** | Scroll position maps to film time. Down = forward · stop = freeze · up = rewind. Prefer a **canvas / image-sequence** or well-encoded scrubbable video with frame-accurate seek — not CSS door masks. Existing `knob-door.js` mask/hole craft is **frozen evidence**, not the v3.1 brief. |
| **ScrollTrigger / scrub** | GSAP ScrollTrigger *or* plain sticky + scroll math (proto already has sticky journey region). Mechanic must match Aesop-style scrub feel; first paint must not look Aesop. |
| **Skip** | Always visible during theatre. Jumps to SHOP, sets gate, scrolls shop into place. |
| **localStorage gate** | Remember visit (`pabe_gate_seen` today). Returning → `journey-skip`. Clear only for intentional re-demo. |
| **Kill switch** | `window.JOURNEY_ENABLED` in homepage `<head>` (mirrored in journey JS). |
| **Seam** | Film endframe and shop first paint share crop/light; opacity/transform grade only — no second world. |
| **Mobile** | Shorter scrub height OK; same assets; watch decode/memory — sequence length capped; poster = Dream World still. |
| **Reduced motion** | No scrub. SHOP immediately. |

> **Technical locks (engineering — supersede open tech options above):** See `PABEPABE-TECHNICAL-AUDIT.md` §0 and companion eng specs. **APPROVED / LOCKED:** primary media = scrubbed master **video** (`VideoMediaAdapter`); motion = **GSAP + ScrollTrigger** (native not primary); reuse **`#journey`**; door theatre **FROZEN**; Skip planned (exit → SHOP, not seek to end) — not implemented; no React/Next assumption. Creative beat language in this file is unchanged.

**Do not implement scrub until Phase 1 still and Phase 1.5/2 film both pass.** CSS cannot rescue a bad plate.

### Seam requirements (non-negotiable)

1. Dream World still family holds through door / empty passage / pier; fold is the only break into campaign.
2. Film endframe grades into shop first paint (crop/light continuous).
3. One downward scroll path; no interstitial “Enter the Gallery” cutscene.
4. Skip / return / reduced motion all land on the **same** quiet shop, not a third state.
5. No product appears before the fold.

---

## Phases (with exit criteria)

Aligned with `docs/S-TIER-PHASES.md`. Exit criteria are hard gates.

### Phase 0 — Freeze

- No demo of live portal plate as new work.
- No picking Phase 1a bunker or Phase 1b portrait as origin.
- No revive of bag-morph film. No scrub build. No Runway spend.
- No product-accent LAND revival.

**Exit:** This plan + ART-DIRECTION v3.1 + S-TIER-PHASES approved (or explicitly rejected).

### Phase 1 — Empty passage / pier / fold

- Round 1: 4 × 16:9 stills (or boards covering empty place + fold). Pick one direction or none. Round 2 only if close: +4. Cap 8. Credit hard cap ~250 for stills.
- Print at homepage size. Empty architectural place; fold = only wrongness; **no product**.

**Exit:** You approve **one** Dream World / fold plate family as the trip origin — or stop and shoot constructed set — or reject brief. **No campaign film until that pick.**

### Phase 1.5 / 2 — CAMPAIGN film

- One campaign film after the fold.
- Bags only with real packshot refs. Kill morphs.
- Endframe designed for shop grade-in.
- Film budget named **after** still approval.

**Exit:** You approve the film at scrub length (watch it scrubbed, not only as autoplay). Morph / plastic / hard cut to shop / products before fold = fail.

### Phase 3 — SHOP + table stakes (parallel hygiene OK)

- Camperlab-quiet shop land matching endframe light/crop family.
- Unique PDP per SKU (or honest subset first). Curated featured row. Real packshots. Overlay-composite banned.

**Exit:** Shop first paint feels like the room the film walked into; PDPs are not all pointing at one bag.

### Phase 4 — Motion last

- Wire scrub + Skip + gate + reduced-motion per this plan.
- No new ceremony. No door swing. No sky-float revival. No product in Dream World.

**Exit:** First visit plays DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP as one trip; return visit is quiet shop; Skip works; no morphs on device.

---

## Risks & kills

| Risk | Why it kills S-tier | Kill / mitigation |
|---|---|---|
| Bad Dream World still | Whole trip is framed by frame 0 | Cap 8 → shoot; never ship bunker / empty gallery / Aesop door / product accents |
| Product before fold | Breaks empty-place law | No accents, Locklight, cutouts in Dream World |
| Film morph on bags | Prestige dies instantly | Packshot refs only; reject melt |
| Hard cut film → shop | Feels like two sites taped together | Design endframe + shop paint as one grade |
| Scrub before assets | Polished demo of a weak plate | Motion last |
| Portrait 3:4 master | Soft on desktop hero | 16:9 wins |
| Theatre on PLP/PDP | Shop feels unsafe / noisy | Still commerce always |
| Copy overload on origin | Breaks calm | Almost none; Skip OK |
| Sol/Apple/Miu Miu as *look* | Wrong brand DNA | Motion refs only |
| Mobile jank / heavy sequence | Trip feels broken | Cap frames, poster still, test real devices |
| Treating proto door mask as the plan | Builds yesterday’s ceremony | Frozen craft; new scrub is film timeline |
| Spending Runway early | Burns credits on wrong brief | Phase gates; you say go |
| Second surreal mechanism | Dilutes the fold | Fold only |

---

## S-tier analysis (brutal honesty)

### What this plan DOES get right for S-tier

- **Correct prestige structure:** one rationed first-visit world, then quiet commerce — without stealing Sol/Apple/Miu Miu look.
- **Asset-first discipline:** empty place → fold → campaign → shop → motion last.
- **Product truth rules:** zero product in Dream World; packshot-referenced bags in campaign; real packshots in shop.
- **Scope control:** theatre only on first-visit homepage; Skip / return / reduced motion; PLP/PDP still.
- **Explicit kills:** bunker, empty gallery, morph film, Aesop-as-origin, 3:4 master, product-accent LAND, Locklight foreshadow.

### What it does NOT guarantee

- **Still / fold quality.** The plan can demand empty architecture + one fold; it cannot promise Round 1–2 yields a plate that prints as S-tier.
- **Film morph / coherence.** Packshot refs reduce morph risk; approval is human.
- **Seam.** Endframe ↔ shop grade is a design/production problem.
- **Copy / PDP hygiene.** Journey plan does not write shop voice or unique PDPs.
- **Performance.** Scrub sequences on mid phones can fail if length/encoding are ignored.

### Conditions under which this becomes S-tier vs stays “nice prototype”

**Becomes S-tier only if all of these hold:**

1. Approved Dream World still reads as a photographer in an empty architectural place (not AI-bunker, not hotel door, not product teaser).
2. Fold is the only wrongness and reads as physical sheet mechanics.
3. Campaign after fold: bags stay true to packshots; no morph shame frames; no product before fold.
4. Film end → shop first paint is continuous enough that strangers do not feel a cut.
5. Shop is Camperlab-quiet with real products and unique (or honestly scoped) PDPs.
6. Motion is implemented after 1–5, on real desktop + mobile, with Skip and return gate working.

**Stays nice prototype if:** the still is merely better than Phase 1a/1b; products sneak into Dream World; the film morphs; the seam is a fade to unrelated white; scrub ships early for demo heat.

### Verdict: can the *plan* bring S-tier, or only make it possible?

**This plan can make S-tier possible; it cannot bring S-tier by itself.**  
It locks the right journey, the right aspect, the right product rules, and the right phase order — necessary architecture, not sufficient art.  
S-tier lives or dies in the approved empty place, the fold, the morph-free campaign, the seam, and the quiet shop underneath.

---

## Doc map

| Doc | Role |
|---|---|
| `ART-DIRECTION.md` | Law (what is / is not allowed) |
| `S-TIER-PHASES.md` | Spend / generation gates and phase caps |
| **This file** | Journey detail, build, risks, S-tier honesty |
| `PHOTOGRAPHY-BRIEF.md` | Packshot / product truth |
| `COPY-DECK.md` | Words (Dream World stays nearly silent) |

If older paper disagrees with ART-DIRECTION v3.1 + this journey, **v3.1 wins**. Historical LAND → SCRUB → ARRIVE / product-accent papers are not current law.
