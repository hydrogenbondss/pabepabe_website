# PabePabe — Asset Spec

**Date:** 2026-09-10 (repo-verified; technical locks 2026-09-10; journey language 2026-09-27)  
**Role:** Folder contract + fidelity rules for Dream World / campaign / shop media and product truth.  
**Creative law:** `ART-DIRECTION.md` v3.1 · `JOURNEY-PLAN.md` · `PHOTOGRAPHY-BRIEF.md` · `S-TIER-PHASES.md` · `CAMPAIGN-AD-PLAN.md`  
**Journey:** DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP  
**Does not:** invent products, colours, surreal plates, or copy.  
**Status labels:** **EXISTING** | **REQUIRED** | **PROPOSED** | **FUTURE** | **UNKNOWN** | **APPROVED / LOCKED**

---

## 0. APPROVED / LOCKED (media delivery)

| Decision | Lock |
|---|---|
| **Primary campaign media** | **SCRUBBED MASTER VIDEO** (desktop + mobile encodes when delivered). |
| **Adapter** | Progress ↔ `currentTime` via **VideoMediaAdapter**; experience controller uses **0→1 only**. |
| **Frame sequence** | Extensible later as fallback adapter — **do not implement**; **not** primary. |
| **Autoplay** | No autoplay independent of scroll. |
| **Existence** | Approved Dream World / campaign masters **do not exist** in repo — do not claim otherwise. |
| **Performance intent** | Poster-first, progressive load, desktop/mobile media variants — design intent only. |
| **Door plate** | Live `door-threshold.webp` + `knob-door.js` theatre = **FROZEN** — not new Dream World origin; do not replace/delete. |

---

## 1. Where products live NOW (EXISTING)

| Location | Contents |
|---|---|
| `prototype/js/products.js` | Catalog truth: 16 SKUs, prices, variants, series, image paths |
| `prototype/assets/img/*.webp` (and related) | Packshots / on-body / editorial used by cards, PDP, splits |
| `prototype/assets/img/cutouts/` | Transparent PNG/WebP cutouts (kalimba, knob-*, lyre, ocarina, rainboot, socket) — **legacy craft**, not Dream World content and not campaign stickers |
| `IMG_DIMS` in `products.js` | Intrinsic width/height map for CLS |

**Stable ids (EXISTING):**  
`knob-bag-large`, `knob-bag-small`, `knob-mini`, `knob-tote`, `knob-script-bag-long`, `knob-script-bag-small`, `ocarina-bag`, `lyre-bag`, `mini-kalimba`, `muyu-aka-wooden-fish`, `single-rainboot`, `rainboot-earpod-mini-bag-exclusive-pink`, `ninja-rainboot-phone-bag`, `socket-boston-large`, `socket-boston-small`, `on-off`

When imagery is replaced: **swap files / paths**, keep ids. New SKUs only after merch decision.

---

## 2. Where campaign assets live NOW (EXISTING — not approved trip media)

```
prototype/assets/campaign/          ← EXISTS
  door-ajar.png, door-closed.png
  door-empty-ajar.png, door-empty-closed.png
  door-open.mp4                     ← kill evidence (bag-morph)
  sky-backdrop.png
  phase1/                           ← contact sheet + pick.html (vibe kills per art law)
  phase1b/                          ← contact sheet + pick.html (vibe kills)
  qa/                               ← door scrub stills (door-00/33/66/99.png)
```

| Claim | Label |
|---|---|
| These files exist on disk | EXISTING |
| Linked from live homepage HTML | **No** (homepage uses `assets/img/door-threshold.webp`) |
| Approved Dream World / campaign masters | **Do not exist** |
| `campaign/desktop|mobile|poster|stills|refs|_killed/` | **Absent** — PROPOSED target |

Live door plate for current theatre: `prototype/assets/img/door-threshold.webp` (**EXISTING**; **not** the v3.1 Dream World origin).

---

## 3. Where campaign assets WILL live (PROPOSED / REQUIRED after approval)

Prototype path today is `prototype/assets/…`. Mirror relative layout so a later Shopify `assets/` or `public/` port is mechanical (**FUTURE**).

```
prototype/assets/campaign/
  desktop/          # primary 16:9 scrubbed master VIDEO                PROPOSED
  mobile/           # same trip; budget VIDEO encode — not new creative PROPOSED
  poster/           # Dream World frame 0 — empty place (LCP / reduced-motion / pre-decode)  PROPOSED
  stills/           # optional extracted frames for QA / FUTURE fallback PROPOSED
  refs/             # Runway reference packshots used in film           PROPOSED
  _killed/          # quarantine for dead experiments                   PROPOSED
```

When a root `public/` exists (FUTURE app): `/public/campaign/desktop|mobile|poster|stills|refs|_killed`. Static prototype remains the assumption — **no React/Next** path required for this contract.

**Do not** ship Phase 1a/1b contact sheets or `door-open.mp4` as live origin. Moving them under `_killed/` is **PROPOSED** quarantine (timing OPEN — may keep contact sheets reachable for creative pick tools until Phase 1 closes).

---

## 4. Campaign media roles (REQUIRED when delivered)

| Slot | Aspect | Spec | Label |
|---|---|---|---|
| **Poster / Dream World** | **16:9** master | ~2K class; photograph-grade; **empty architecture** (no product, accent, Locklight) | REQUIRED — **not in repo** |
| **Desktop scrub** | 16:9 | **Scrubbed master video** (primary; fold → campaign) | APPROVED / LOCKED primary; REQUIRED when delivered — **not in repo** |
| **Mobile scrub** | Same picture | Lighter **video** encode OK | APPROVED / LOCKED primary; REQUIRED when delivered — **not in repo** |
| **Stills** | Match master | QA extracts; FUTURE sequence fallback only | PROPOSED — not primary |
| **Endframe** | Matches shop crop/light family | Last scrub frame | REQUIRED (creative) |

**Audio:** off (art law).  
**Formats (PROPOSED engineering defaults):** poster/stills → WebP (or AVIF if tooling exists — **UNKNOWN** until encode pipeline chosen); video → MP4 (H.264) with dense keyframes for seek, or WebM if QA proves seek parity. **Do not claim encodes exist.**

**Loading (design intent — APPROVED / LOCKED direction):**

- Poster-first: preload poster when theatre will show (`journey-want` / dream boot).
- Progressive load; desktop vs mobile media variants.
- Do not decode a desktop frame sequence on mobile (sequence is FUTURE fallback only).
- After Skip / shop boot: release video buffers where possible.
- Never autoplay independent of scroll; never autoplay with sound.

**Kill / never use as live origin (EXISTING files, banned role):**

- `door-threshold.webp` sold as new Dream World origin  
- `campaign/phase1/*`, `phase1b/*`  
- `door-open.mp4` and bag-morph strips  
- Overlay-composite bags on generated worlds  

---

## 5. Resolution / naming / desktop vs mobile

| Rule | Label |
|---|---|
| Master authoring aspect **16:9** | REQUIRED (creative) |
| Mobile = same creative DNA; optional soft recrop from **same** still — no second 3:4 master | REQUIRED |
| Sequence frame names `frame-XXXX.webp` (zero-padded) | PROPOSED — FUTURE fallback only; not primary |
| Poster suggested name `land-frame0.webp` | PROPOSED |
| Desktop scrub `desktop/scrub.mp4` | PROPOSED — **video primary** (LOCKED) |
| Mobile scrub `mobile/scrub.mp4` | PROPOSED — **video primary** (LOCKED) |
| Shop filename convention going forward: `pabepabe_[series]_[sku]_[colorway]_[shot].ext` | PROPOSED (from `PHOTOGRAPHY-BRIEF.md`) — not applied to all EXISTING files |

**Shop ground note:** Photography brief packshot sweep `#FFFFFF–#F5F4F2`. Proto CSS token `--cream: #F5EFDD` is the **site chrome** cream — do not conflate the two without a deliberate decision (**OPEN** if seam grading needs a shared ground).

---

## 6. Product PNG / packshot fidelity

| Context | Allowed imagery | Label |
|---|---|---|
| Dream World (door / empty passage / pier / fold) | **No product.** No accent, cutout, or product-derived cue. | REQUIRED (creative) |
| Campaign film (after fold) | Bags only if tied to a **real packshot** ref. Kill morphs. | REQUIRED (creative) |
| SHOP / PLP / PDP / cart | Real packshots + approved on-body. No generated products. | EXISTING intent in proto |

**Shop checklist:**

1. Prefer studio packshot on sweep (`PHOTOGRAPHY-BRIEF`).  
2. Transparent cutouts are for selective craft — **not** sky composites.  
3. Hover: packshot → on-body. Creative asks ~200ms; **EXISTING CSS** uses ~`opacity .45s` — treat timing alignment as a later shop hygiene choice, not a shipped fact.  
4. Keep `IMG_DIMS` updated when swapping files.  
5. **Never** invent a SKU image for the catalog.

---

## 7. PB14 packshot roles (EXTERNAL — verified on disk 2026-09-10)

**Path (outside repo):** `~/Downloads/PB14季度产品图/` — **EXISTING on author machine; not in git.**

| Source folder | Role | Use |
|---|---|---|
| `PB14…/800` | Web squares | PLP / cards / cart thumbs after ingest |
| `PB14…/大图` | Large masters | PDP gallery, Runway refs |
| `PB14…/门锁包三款荔枝纹重拍` | KNOB S/M/L lychee-grain reshoot | Prefer when replacing soft packshots |

**Product lines observed in PB14 (do not invent beyond this list):**

| Line | Role |
|---|---|
| 长笛波士顿包 / Flute Boston (+ 米白) | Candidate **new SKU** — **not** in `products.js` yet |
| 门锁剧本包-法棍款 | Script family refresh |
| 门锁包迷你款 (+ croc colorways in drop) | Mini family refresh |
| 门锁包荔枝纹 S/M/L | Classic KNOB sizes |

Wire into `products.js` / Shopify **only when merch approves**. PB14 hardware macros = **campaign detail** only — never Dream World Frame 0.

---

## 8. Delivery checklist (before Phase 4 motion)

- [ ] One approved Dream World still in `poster/` (16:9, empty place) — REQUIRED, currently absent  
- [ ] Scrubbed master **video** encode in `desktop/` (+ `mobile/` budget video) — REQUIRED, currently absent  
- [ ] Poster ≡ frame 0 proof  
- [ ] Endframe ↔ shop first-paint crop/light proof  
- [ ] Any bag in film listed with packshot ref under `refs/`  
- [ ] Killed assets quarantined / unlinked from any live path  
- [ ] Featured-row images remain real packshots (`assets/img` or ingested PB14)

---

## 9. Config pointers

`campaignConfig.js` `assets.poster|desktop|mobile` (**PROPOSED**) must point only at this tree; `type: 'video'` primary via **VideoMediaAdapter**. See `PABEPABE-EXPERIENCE-ARCHITECTURE.md`.

---

*Asset contract only. No Runway generation. No file ingest performed by this doc. Do not claim approved campaign masters exist until they appear under the proposed folders.*
