# PabePabe — Campaign Continuity System

**Date:** 2026-09-27 (GATE 01 / Dream World corrected)  
**Pass:** Consistency system for Dream World (empty) → fold → campaign → Reality → Shop.  
**Law:** `ART-DIRECTION.md` v3.1 · `JOURNEY-PLAN.md`  
**Journey:** DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP  
**No unapproved colours or fonts. No final art direction. No generation.**

**Companions:**  
`PABEPABE-LAND-TECHNICAL-REFERENCE.md` (frozen theatre inventory) · `PABEPABE-LAND-CREATIVE-BRIEF.md` (historical) · `PABEPABE-CAMPAIGN-TRANSITION-MAP.md` · `PABEPABE-RUNWAY-PREPRODUCTION.md` · `ART-DIRECTION.md` · `PABEPABE-CREATIVE-PRODUCTION-RULES.md`

---

## 1. Continuity law (one sentence)

**One trip: empty architectural Dream World, fold as only wrongness, then campaign with honest product references after the fold, then quiet shop. Product photographs are truth; AI may stage atmosphere only; no product in Dream World. Exact campaign encounter order is a separate campaign-direction decision, to be locked at GATE 02.**

---

## 2. CREATIVE GATES 01–05 (hard stop)

**Do not proceed to the next gate without explicit approval.**

| Gate | Deliverable | Approves | Blocks if missing |
|---|---|---|---|
| **01** | **Dream World still + fold handoff** (16:9 empty architectural place; no product; fold = only wrongness; handoff into campaign) | Creative + stakeholder | All film / Runway / web scrub |
| **02** | **Keyframes / boards** (post-fold campaign product sequence + Reality endframe; exact encounter order to be locked at this gate) | Creative | Runway spend |
| **03** | **Runway takes** (refs = PB14 大图; freeze QA pass) | Creative + fidelity QA | Final edit |
| **04** | **Final edit** (grade, first/last frame lock, seam still) | Creative + eng seam check | Web wiring |
| **05** | **Web scroll** (GSAP scrub on `#journey`, Skip, gate) | Eng + creative spot-check | Public theatre |

Handoff note: Phase spend order follows `S-TIER-PHASES.md`. Existing door mask theatre stays **FROZEN** until GATE 05 replaces behaviour — do not delete. LAND accent foreshadow is **superseded** — GATE 01 is empty place + fold, not product teaser.

---

## 3. Product continuity

### Campaign cast (product truth; encounter order not locked in this PR)

- Mini Door-Lock **鳄鱼纹黑色** — campaign candidate  
- Lychee KNOB **solid black** (Large preferred; Small solid black alt) — campaign candidate  
- Flute Boston — **one** lead colorway (black croc **or** cream — decision open) — campaign candidate  
- Mini Script — **SHOP** primarily  

### Identity must not drift

| Trait | Hold |
|---|---|
| Silhouette | Match packshot outline on freeze |
| Hardware | Knob/lock/key (Mini, Lychee); flute tube + holes (Flute) |
| Emboss | Croc vs lychee vs cream pebble — never morph |
| Scale | Mini < Large in shared frame |
| Colorway count | One lead per silhouette in master film |

### Strongest refs (do not modify)

| Product | Path |
|---|---|
| Mini | `/Users/jeffreytse/Downloads/PB14季度产品图/大图/门锁包迷你款/鳄鱼纹黑色/IMG_3309.JPG` |
| Lychee | `/Users/jeffreytse/Downloads/PB14季度产品图/门锁包三款荔枝纹重拍/大图/大号/新建文件夹/IMG_1580.JPG` |
| Flute | `/Users/jeffreytse/Downloads/PB14季度产品图/大图/长笛波士顿包/IMG_3391.JPG` |

**Folder trap:** 大号 lychee `新建文件夹` = solid black; `新建文件夹 (2)` = bicolor — inverted vs 小号/中号. Identify by eye.

---

## 4. Spatial continuity

| Element | Rule |
|---|---|
| Camera height / FOV family | Locked from Dream World through hold; no CCTV |
| Floor / ground | Present early enough that Reality settle is not a new set |
| Doorway | Threshold into empty architecture if present; not the interaction model |
| Pier / fold | Fold = only spatial wrongness; no second surreal mechanism |
| Negative space | Preserve for SHOP chrome |
| Travel | Scroll = time; not lateral door ceremony |

---

## 5. Light continuity

| Stage | Light |
|---|---|
| Dream World / early hold | Cool still; empty place |
| Fold → campaign open | Cool continuity; products only after fold |
| Mid cast | Slow drift only |
| Late / Reality | Warmth arrives toward shop |
| Shop | Soft sweep / cream UI ground |

Do not paint warm Narnia key light into GATE 01. Do not paint product accents into GATE 01.

---

## 6. Colour tokens (approved only)

From `ART-DIRECTION.md` + live `prototype/css/main.css` `:root`. **Do not invent campaign hexes.**

| Token | Hex | Use |
|---|---|---|
| Night Blue | `#12245A` | Announce, Art Stories, editorial zones |
| Deep Night | `#0E1B3D` | Footer, deep chrome |
| Star Cream | `#F5EFDD` (`--cream`) | Site ground / type on blue |
| Cream-2 | `#EFE7D0` | Wells only |
| Ink | `#1A1A1A` | Body / UI on light — **never grey body** |
| White | `#FFFFFF` | PLP / PDP / cart / checkout |
| Sweep | `#F5F4F2` | Packshot / Reality ground family |
| Line | `rgba(26,26,26,.22)` / `.12` | Rules |

Film grade must **arrive** at shop sweep/cream family — not introduce purple gradients, terracotta systems, or unapproved accent palettes.

---

## 7. Type tokens (approved only)

| Role | Family | CSS |
|---|---|---|
| Shop / UI | Archivo | `--sans` |
| Gallery titles | Instrument Serif | `--serif` |
| Sketch / meta | IBM Plex Mono | `--mono` |

**Rules:** No redundant “PabePabe” wordmark in Dream World type stack (header logo enough). Almost no copy on Dream World. No text on photography without Deep Night scrim. Do not introduce Inter/Roboto/system-default as brand faces.

---

## 8. Chrome / state continuity

| Signal | Continuity job |
|---|---|
| `DREAM` / `CAMPAIGN` / `SHOP` | Three states only (experience architecture) |
| Skip | Exit → SHOP (not seek to film end) — planned, not shipped |
| Return / `?journey=0` / reduced motion | Same quiet shop |
| Endframe → first shop paint | Crop/light continuous |
| Live door mask | Frozen; not the continuity model for GATE 05 |

---

## 9. Method continuity (A/B/C/D)

| Code | Meaning | Continuity use |
|---|---|---|
| **A** | Still + DOM | Dream World, endframe, shop |
| **B** | Runway video | Scrub master after 01–02 |
| **C** | Cutout + env | Keyframe lock; official PNGs |
| **D** | Edit / ecom photo | Reality, PDP, grade |

Overlay-composite (sticker bag on unrelated gen) = **banned**.

---

## 10. Open decisions (do not silent-pick)

1. Flute lead colorway (black vs cream)  
2. Lychee lead size (Large vs Small solid black)  
3. ~~LAND accent foreshadow~~ — **closed:** Dream World is empty; macros are campaign detail only  
4. Reality→Shop bridge = Lychee (safe) vs Flute (needs merch)  
5. Merch ingest of Flute Boston + PB14 crocs into catalog  

---

## 11. Blockers (continuity)

| Blocker | Impact |
|---|---|
| No approved Dream World still / fold handoff | GATE 01 open — all downstream blocked |
| Older beat sheets (Lychee-first) | Must not execute; use Transition Map |
| Flute not in `products.js` | Climax→shop fidelity risk |
| Soft live Large packshot | Seam risk vs `IMG_1580` |
| Skip UI absent | GATE 05 incomplete vs experience law |
| GSAP not installed | Expected until GATE 05 |

---

## 12. Confirmations

- Continuity system documented only.  
- No colours/fonts beyond approved tokens.  
- No homepage / GSAP / theatre / AI / commit in this pass.

---

*Stop at each gate. Approval is the unlock.*
