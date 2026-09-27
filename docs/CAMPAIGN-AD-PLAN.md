# Campaign Ad Plan — campaign film (after the fold)

**Date:** 2026-09-27 (opening / Dream World corrected; cast retained from 2026-09-10)  
**Status:** Film plan only. No generation. No site build. No commit.  
**Law:** `docs/ART-DIRECTION.md` v3.1 · `docs/JOURNEY-PLAN.md` · `docs/S-TIER-PHASES.md`  
**Journey:** DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP. Campaign product appearances begin **after** the fold.  
**Why film plan first:** End frame must grade into Camperlab SHOP. Dream World (Frame 0) is empty architecture — not product accents. Authoring campaign beats before spending Phase 1 stills prevents a pretty plate that cannot become a prestige ad.

**Sources checked:** ART-DIRECTION · JOURNEY-PLAN · COPY-DECK · PHASE-AUDIT · CLIENT-DECK v5 · PHOTOGRAPHY-BRIEF · S-TIER-PHASES · live `pabepabeofficial.com` · IG `@pabepabeofficial` (browser + recent captions) · PB14 drop folder · user Magritte night-door ref · Esquire HK / PFW press (brand voice, not inventing artist DNA)

---

## 1. Brand alignment — steal / don’t steal

### What IG + site actually do (steal)

| Truth | Evidence |
|---|---|
| **The object stays recognizable; the logic leaves.** | Bio: “Functional surrealism. Harmonizing sculptural art and everyday objects.” Products are knobs / flutes / sockets remade as bags — not abstract sculpture. |
| **Product is the joke; frame stays sober.** | Recent grid: black KNOB on stair rail + on white wall; packshot pairs; celebrity / staff wear. Weirdness lives in the *object*, not UI chrome or melt effects. |
| **Gallery+Store is real, not metaphor.** | Highlights: Gallery+Store, KNOB FAM, Socket, Flute, Rainboot. K11 “Winter Lullaby” install post. Shop at 62B Staunton. Bags live among art. |
| **Packshot honesty on black or quiet walls.** | PB14 大图/800: black void studio packshots (Flute Boston, croc Mini, lychee KNOB). Live site hero: stacked KNOBs on lime furniture — sculptural still life, not floating merch sky. |
| **Hardware as jewelry.** | Knob + hanging key are the recurring motif across KNOB line and PB14 lychee/croc reshoots. |

### What the brand named recently (artists / styles — research, not invention)

| Named / shown | Where | Use for campaign film |
|---|---|---|
| **Salvador Dalí** + **Robert Wilson** (dark, romantic theatrical stage / minimalist theatre) | IG 2026-09-05 K11 Winter Lullaby caption | Atmosphere / install energy *if* the world dreams — not floating-bag Chagall. |
| **Ridiculous aesthetic / 荒誕美學** · ready-mades · HK daily life | Esquire HK interview · ModeOnline · PFW “Pabelectrician” / Sound Practice | Tone: dry absurdism, concert/object remakes — not painter pastiche. |
| **Stockists / culture tags** | Bio: @club21 @hbx @empty.seoul · posts: Tiger Strolling Glass bag, Emily in Paris Lyre, Heart Evangelista | Prestige adjacency; keep film product-true enough for those frames. |

**Dream World Frame 0** follows `ART-DIRECTION.md` v3.1: empty physical architectural place (cool night, plaster, pier/arch OK) — **not** Magritte furniture collage as set law, **not** product accents. Do not claim the brand “is Magritte” in client copy.

**Chagall / Ernst sky-float** lives in **CLIENT-DECK v5** pitch language and is **parked** by ART-DIRECTION. Do not rebuild orbit-star bag merch as campaign film.

### Don’t steal

- Door-open bag morph (`door-open.mp4`) — dead evidence.
- Phase 1a bunker / Phase 1b empty Ando as origin.
- Live `door-threshold.webp` painterly portal as “new.”
- Aesop cream hotel door as first paint.
- Furniture collage sphere / cone / stairs as Dream World set law (ART-DIRECTION kill).
- Any product, hardware accent, Locklight, floating bag, or product foreshadowing in Dream World / Frame 0.
- Overlay-composite stickers; generate bag from nothing; melt / warp / recolor product.
- Warm gold Narnia spill as the origin light (warmth = SHOP / late campaign settle).
- Live-site retail clichés (“Go mini with summer outfits!”) as film titles.

---

## 2. Campaign cast (PB14 focus)

User lock: **Flute Boston · crocs · KNOB**. Live Shopify (Sep 2026) still lists **Flute SOFT**, not Flute Boston — treat Boston as **drop / campaign hero** from PB14 folder, not as already-on-site SKU.

| Role | Product | Why |
|---|---|---|
| **Signature** | **Lychee-grain KNOB** (门锁包三款荔枝纹 — prefer Large or Small as lead) | Brand mark; knob + key; first appears in **campaign after the fold** (not Dream World). |
| **Texture / mini** | **Croc Mini** (门锁包迷你款 鳄鱼纹) and/or **Croc Script Mini** (门锁剧本包法棍迷你款 鳄鱼纹) | PB14 texture story; reads as family with Flute croc colorway. |
| **Sound hero** | **Flute Boston** (长笛波士顿包 — black croc + cream 米白) | Campaign peak; instrument-as-hardware = Sound Objects DNA without needing full orchestra cast. |

**Out of cast for this ad:** Rainboot lineup, Socket Boston (different “Boston”), Glass bag, full Sound Practice orchestra — keep length short.

---

## 3. Duration & scroll length (scrub)

| Spec | Recommendation |
|---|---|
| **Film duration** | **10–12 s** at 24 fps (~240–288 frames) if image-sequence; or one scrubbable master at 24/30 fps. Prestige ad length — Sol/Apple/Miu Miu *pacing*, Magritte *picture*. |
| **Desktop scrub height** | **~280–360 vh** sticky region (≈ 3–4 viewports). Enough to “play” the ad, not a flick. |
| **Mobile scrub height** | **~200–240 vh**; same assets; poster = Dream World still (empty place). |
| **Audio** | Off. |
| **QA rule** | Approve under **wheel scrub + freeze frames on bags**, not autoplay-only. |

> **Technical locks (engineering — do not rewrite creative):** Delivery/runtime primary = scrubbed master **video** (frame-sequence not primary). Motion engine = **GSAP + ScrollTrigger**. VH bands above remain creative placeholders until film lock. Full locks: `PABEPABE-TECHNICAL-AUDIT.md` §0 · Asset / Motion / Experience Architecture. **Do not claim campaign masters exist in repo.**

Shorter (8 s / ~220 vh) only if morph risk stays high — never pad with floaters.

---

## 4. Beat sheet (timed)

Assume **12.0 s** master. Scroll maps linearly: `t = scrollProgress × 12s`.

| t (s) | Beat | Picture | Product |
|---|---|---|---|
| **0.0** | **Dream World lock** | Exact approved Phase 1 still. Empty architectural place — cool night, slightly too large, already inside. Door / empty passage / pier mass OK. **No product, accent, Locklight, or foreshadowing.** Almost no type; Skip visible. | **None** |
| **0.0–1.5** | **Hold / breathe** | Lock-off. Micro light settle only. No camera swing. Empty place. | **None** |
| **1.5–3.5** | **Pier / fold** | Spatial tension at the pier. Place freezes into one physical sheet, leans, parts along the pier. **Only** wrongness. Handoff into campaign reality begins. | **None** (until after fold) |
| **3.5–5.5** | **Campaign: KNOB enters** | After fold: person / real building energy. Full **lychee KNOB** as **true packshot-referenced** object. Prefer settle-from-stillness over fly-in. | **KNOB (lychee)** |
| **5.5–7.5** | **Crocs join** | **Croc Mini** (and optional Script Mini as second beat, not simultaneous clutter). Same light family; scale readable (mini must read small vs KNOB). | **Croc Mini / Script Mini** |
| **7.5–9.5** | **Flute Boston** | **Flute Boston** (lead colorway: black croc *or* cream — pick one hero for clarity; second colorway only if freeze frames stay true). Flute hardware must match packshot metal. | **Flute Boston** |
| **9.5–11.0** | **Settle / empty ground energy** | Campaign grades down: night cool → sweep light. Bags come to rest on **empty ground / product-on-ground** — Camperlab quiet, not sky orbit. Negative space grows for shop chrome. | Full cast grounded |
| **11.0–12.0** | **SHOP seam** | Endframe crop/light ≈ first shop paint (featured row / split panels). White/sweep `#F5F4F2` family. No “video ends” card. | Packshot energy |

### Cast order (current working plan; not re-locked by this Dream World correction)

1. **Empty Dream World + fold (no product)** → 2. **Lychee KNOB** → 3. **Croc Mini** (+ optional Script Mini) → 4. **Flute Boston** → 5. **Grounded settle → shop**.

**Campaign-order status:** The timing above is a **current working sequence for planning**, not a new creative lock from this Dream World correction. The final encounter order will be decided at **GATE 02**. This PR does not choose or re-lock a campaign product order; products still begin **only after the fold**.

---

## 5. Start frame (Dream World — empty; Frame 0)

**Exact brief for frame 0 / Phase 1 still / pre-fold hold:**

- **Aspect:** 16:9 horizontal, ~2K. Eye-level ~35 mm lock-off. Standing height ~1.55 m. Never overhead/CCTV.
- **Place:** Empty physical architectural place — cool night, slightly too large, already inside. Navy → stone → cream plaster. Floor / recess / pier-arch OK. Not bunker, not empty gallery, not Aesop hotel doorway.
- **Door / passage:** May sit as threshold into empty architecture. Closed or barely ajar **without** warm Narnia spill as the hero light. Cool still light wins.
- **Product:** **None.** No accents, Locklight, cutouts, yellow designed star, or product-derived cues.
- **Wrongness:** Reserved for the **fold** (next beat) — not painted into Frame 0 as a second mechanism.
- **Copy:** Nearly none. Header logo only. Skip control OK. No “Functional Surrealism” stack on the still (shop/Art Stories later).
- **Valid atmosphere:** night calm, door-as-threshold vibe, quiet theatrical air, deep cool palette, camera weight.  
- **Don’t use for frame 0:** hanging full bag, sphere/cone/stairs furniture collage, crescent+star sticker sky, warm gold interior as key light, product foreshadowing.

Frame 0 **≡** approved Dream World still (pixel family). Campaign product cast begins **after** the fold.

---

## 6. Middle — packshot-ref rules

| Rule | Practice |
|---|---|
| **Refs** | Every bag beat uses **real PB14 packshot(s)** as Runway reference. Prefer 大图 masters; 800 for secondary angles. |
| **Kill** | Morph, interpolate between unlike shapes, sticker composite, recolor leather, melt hardware, generate bag from nothing. |
| **World may dream** | Soft parallax / light grade / spatial calm — **not** Chagall float merch. |
| **Order / pacing** | One hero at a time; ≥1.5–2 s readable dwell per bag under scrub freeze. |
| **Scale** | Mini vs Large must stay honest — no moon-sized Mini. |
| **Colorways** | Pick **one lead per silhouette** for the master film. Extra colorways = SHOP grid / PDP, not mid-ad chaos. Suggested leads: lychee black KNOB · croc black Mini · Flute Boston black **or** cream (not both as simultaneous heroes). |

---

## 7. End frame (must seam to Camperlab SHOP)

**Exact brief for final ~0.8–1.5 s / last still:**

- **Crop:** Horizontal, eye-level still compatible with homepage first shop paint (featured “New from Collection 10” row or quiet split — white ground, ink type waiting off-film).
- **Light:** Cool campaign **graded into** soft shop light / sweep. Warmth arrives here — not in Dream World Frame 0.
- **Ground:** **Empty floor / product-on-ground energy.** Bags rest as commerce objects (packshot truth), not floating. Prefer soft contact shadow on sweep `#F5F4F2`–white family.
- **Composition:** Leave **negative space** for nav/logo/type that already exist in SHOP — film should not fight chrome.
- **No hard cut to “website.”** No title card. No door slam. No sky fade-to-grid with orbit stars (v5 kill).
- **Continuity test:** Scrub to end → opacity grade into live shop DOM; stranger should feel one room, not two sites taped.

SHOP itself (after seam): Camperlab-quiet — real packshots, still commerce, hover = packshot→on-body only. Theatre gone for returns / Skip / reduced motion.

---

## 8. Skip behavior

| Trigger | Result |
|---|---|
| **Skip control** (always during theatre) | Jump to SHOP; set visit gate; shop in place. |
| **`?journey=0` / hash / kill switch** | No theatre. |
| **`prefers-reduced-motion`** | SHOP immediately. |
| **Return visit** | Gate remembered → quiet shop. |
| **Deep link PLP/PDP/cart** | Still commerce always — no film. |

Skip must land on the **same** shop endframe family as finishing the scrub — not a third state.

---

## 9. Asset list — PB14 `大图` / `800`

Root (local, not in repo):  
`/Users/jeffreytse/Downloads/PB14季度产品图/`

Use **大图** as Runway primary refs; **800** as secondary / lighter encodes. Filenames below are **catalogued from disk** — pick front/45° packshots after visual QA; do not invent paths.

### Flute Boston — `长笛波士顿包` (+ cream `长笛波士顿包（米白）`)

| Role | Folder | Example files (verify on open) |
|---|---|---|
| Black Flute Boston packshots | `大图/长笛波士顿包/` · `800/长笛波士顿包/` | `IMG_3391.JPG`, `IMG_3397.JPG`, `IMG_3399.JPG`, `IMG_3401.JPG`, `IMG_3403.JPG` (+ `.png`), `IMG_3410.JPG`, `IMG_3412.JPG` |
| Cream Flute Boston packshots | `大图/长笛波士顿包（米白）/` (+ nested `800/`) | `IMG_5053.JPG`, `IMG_5059.JPG`, `IMG_5061.JPG` (+ `.png`), `IMG_5065.JPG`, `IMG_5066.JPG`, `IMG_5068.JPG`, `IMG_5070.JPG` |

**Film role:** climax hero; flute metal must match ref; choose one lead colorway for master.

### Crocs — Mini + Script Mini

| Role | Folder | Colorways on disk |
|---|---|---|
| **KNOB Mini croc** | `大图/门锁包迷你款/` · `800/门锁包迷你款/` | `鳄鱼纹黑色` · `鳄鱼纹红色` · `鳄鱼纹蓝色` |
| Black Mini samples | `…/鳄鱼纹黑色/` | `IMG_3309`, `IMG_3315`, `IMG_3340`, `IMG_3353`, `IMG_3354`, `IMG_3364`, `IMG_3376`, `IMG_3386` (+ png pairs) |
| **Script Mini (法棍迷你) croc + others** | `大图/门锁剧本包法棍迷你款/` · `800/…` | `鳄鱼纹黑色` · `红色` · `蓝色` · `灰白条` · plus `米白色` · `黑色` · `黑白亚麻` |
| Script Mini black samples | `…/鳄鱼纹黑色/` | `IMG_3541`, `IMG_3608`–`IMG_3637` range (mixed JPG/PNG) |
| Script baguette (non-mini, optional) | `大图/门锁剧本包-法棍款包/` | `IMG_3553`, `IMG_3565`, `IMG_3569`, `IMG_3571`, `IMG_3582`, `IMG_3584`, `IMG_3595` |

**Film role:** mid-cast texture; lead **鳄鱼纹黑色 Mini** unless campaign wants red/blue accent beat (keep to one).

### Lychee KNOB — `门锁包三款荔枝纹重拍`

| Size | 大图 / 800 |
|---|---|
| Large `大号` | Nested `新建文件夹` / `新建文件夹 (2)` — e.g. `IMG_1580`, `IMG_1589`, `IMG_1591`, `IMG_1593`, `IMG_1595`, `IMG_1597`, `IMG_1609`, `IMG_1611`, `IMG_1614`, `IMG_1617`, `IMG_1623`, `IMG_1627`, `IMG_1630`, `IMG_1632` |
| Medium `中号` | e.g. `IMG_1515`–`IMG_1576`, `IMG_2016` range |
| Small `小号` | Parallel structure under `小号/` |

**Film role:** first full bag; knob + key must stay true; prefer **Large or Small** as single lead.

### Campaign detail stills (after fold — not Dream World)

- Hardware macros from lychee or Mini / Flute sets are **campaign** detail refs only — never Dream World Frame 0 content.
- Prototype cutouts (`prototype/assets/img/cutouts/knob-hardware.*`) are craft references only — validate before packshot ref use.

### Explicit non-assets for this film

- Live Flute SOFT catalog shots ≠ Flute Boston.
- `door-open.mp4`, Phase 1a/1b stills, `door-threshold.webp` as hero plate.

---

## 10. Risks

| Risk | Why it kills | Mitigation |
|---|---|---|
| **Bag morph** | Prestige dies on freeze | Packshot refs; reject melt frames; scrub QA |
| **Brand drift to Chagall float** | Revives parked v5 sky merch | Grounded settle; no orbit stars; Dalí/Wilson theatrical calm ≠ floaters |
| **Product in Dream World** | Violates empty-place law | Frame 0 = empty architecture; products only after fold |
| **Hard cut to white shop** | Two sites taped | Design endframe + SHOP paint as one grade |
| **Flute Boston ≠ live Flute SOFT** | Wrong product truth | Use PB14 Boston refs only; don’t substitute SOFT |
| **Too many colorways** | Scrub becomes catalog | One lead per silhouette |
| **Planning film before still, then ignoring seam** | Pretty ad that can’t start empty | Frame 0 = Dream World still; no film spend until still pick |
| **Door ceremony relapse** | Wrong journey | Door is threshold; journey is DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP |
| **Mobile sequence weight** | Trip feels broken | Cap frames; poster still; test devices |
| **CLIENT-DECK v5 still sold in room** | Approves old door/sky while briefing fold journey | Pitch must match ART-DIRECTION v3.1 |

---

## 11. Honest: does planning the ad first change Phase 1?

**Yes — narrow constraints, not a new journey.**

Phase 1 locks stay: **16:9 · empty architectural Dream World · no product · fold = only wrongness · cool light · cap 8.**

**What changes / tightens because campaign is authored first:**

1. **Still must be filmable as frame 0** — empty place with pier/arch depth that can fold, then hand off into campaign without rewriting the set.
2. **No accent foreshadow** — cast enters only after the fold; Dream World stays empty.
3. **Light path is planned** — cool origin that can grade warm into SHOP; no painted-in shop warmth on frame 0.
4. **Camera lock-off is non-negotiable** — scrub hates handheld / CCTV angles.
5. **Do not pick a still that only works as a poster** (empty Ando beauty, bunker drama, hotel door, product teaser) — it must survive fold + 10–12 s of product-true campaign entry.

**What does *not* change:** spend gate (no film until still approved); morph kills; Skip/SHOP rules; Camperlab as shop only; valid PB14 cast.

**Phase order remains:** approve Dream World still → generate campaign film after fold with PB14 refs → grade SHOP → motion last.

Planning the ad first is **pre-production for Phase 1.5/2**, and a **constraint pass on Phase 1** — not permission to skip the still.

---

## 12. Approval checklist (before any Runway spend)

- [ ] Client pitch / deck language matches DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP (not v5 door→sky; not product-accent LAND).
- [ ] Phase 1 still approved as frame 0 (empty Dream World; no product).
- [ ] Cast + lead colorways locked; PB14 refs selected and opened; products only after fold.
- [ ] Endframe still mock (even a grade composite) matches planned SHOP crop/light.
- [ ] You say go on film budget (`S-TIER-PHASES.md`).

---

*Plan only. No generation. No site. No commit.*
