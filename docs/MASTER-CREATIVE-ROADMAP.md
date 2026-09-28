# PabePabe — Master Creative Roadmap

### 0. Document status
- Version: `v0.1`
- Date: 28 September 2026
- Status: `TENTATIVE EXECUTION ROADMAP`
- Creative law: `ART-DIRECTION.md v3.1`
- Distinction: PR #9 = creative law; this roadmap = execution map; neither claims final Dream World / campaign assets already exist

---

### 1. THE END GOAL

One continuous authored first-visit homepage trip:

**DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP**

| Stage | Creative role |
|---|---|
| **DOOR** | Physical threshold into the Dream World — already inside or at the entrance of a place. Not a portal ceremony, not a hotel close-up as the whole trip. |
| **EMPTY PASSAGE** | Empty physical architectural place. Plausible, almost ordinary. Navy → stone → cream plaster. Night via architectural lighting/darkness. Floor, recess, pier/arch mass and curve. **No product.** |
| **PIER / FOLD** | Spatial tension at the pier/arch. The fold is the **only** spatial wrongness: freeze into one physical sheet, lean, part along the pier. |
| **CAMPAIGN** | Begins **after** the fold. Person, real building, and PabePabe products first appear here. Scroll = timeline. Packshot truth. Seamless grade into shop. |
| **SHOP** | Camperlab-quiet conventional commerce. Returning / Skip / reduced-motion land here. End of campaign grades into first shop paint. |

**Key principle:** The visual world is authored first as photography / film / campaign art; the website is the delivery and interaction layer.

Do **not** frame the goal as more impressive CSS, a prettier scaffold, or engineering spectacle. Spectacle lives in authored imagery and film; the site carries that work and makes it usable.

---

### 2. CREATIVE NORTH STAR

Quality bar (target, not claimed as achieved):

- Art-directed, photograph-grade, physical, cinematic
- Restrained interface — chrome is ordinary; theatre is rationed
- Surrealism through physical relationships (the fold), not UI decoration
- Product truth on freeze — real packshot geometry, materials, hardware
- Commerce clarity after the spectacle
- One continuous trip — not “video over, then website”
- PabePabe-specific (functional surrealism / gallery+store / the knob is the product) rather than generic fashion-luxury pastiche

**Award-reference principle:** imagery / film / environment carry the spectacle; interface carries restraint and usability.

Motion refs (Sol / Apple / Miu Miu) are for scrub pacing feel only — not visual style, UI chrome, or colour worlds.

---

### 3. CURRENT STATE

Honest snapshot as of 28 September 2026.

#### Complete / effectively locked

| Item | Status |
|---|---|
| Creative journey shape | **LOCKED** — DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP (`ART-DIRECTION.md` v3.1) |
| Empty Dream World law | **LOCKED** — no product, accent, Locklight, yellow designed star, floating bag, or product foreshadowing |
| Fold law | **LOCKED** — fold is the only spatial wrongness (freeze → lean → part along pier) |
| Campaign-after-fold law | **LOCKED** — person, building, products first appear after the fold |
| Product truth rules | **LOCKED** — never generate product from nothing; packshot refs in campaign; real packshots in shop |
| Shop direction | **LOCKED** — Camperlab-quiet; still PLP/PDP/cart; hover = packshot → on-body only |
| Technical architecture direction | **LOCKED** — `#journey`, GSAP + ScrollTrigger, VideoMediaAdapter, DREAM / CAMPAIGN / SHOP, no framework migration (`PABEPABE-TECHNICAL-AUDIT.md` §0 + companions) |
| Creative-law documents (PR #9 content) | **LOCKED** in content; PR #9 is **OPEN**, not merged, not approved for merge |

#### Prototype scaffold

| Item | Status |
|---|---|
| Local prototype journey port `0896743` | Technical scaffold — empty journey ported into prototype |
| Painted plate removal `10d9560` | Technical scaffold — painted door/sky plates removed from live prototype journey |
| Production journey reshape `c2f972e` | Technical scaffold — empty passage, no product in Dream World, fold as only spatial wrongness |

**`10d9560` is NOT visually approved.** Production implementation is a technical reference/scaffold only — not visual approval. A temporary Firebase preview (if any) is not approval. Neither scaffold nor production CSS is the final Dream World artwork.

#### Missing

Specific gaps implied by creative + asset authority (not inventing extras):

- Approved **Dream World still / plate family** (16:9, ~2K, empty architecture) — **REQUIRED**, not in repo
- Approved **fold storyboard / fold handoff** (art of the freeze → lean → part event) — law of what the fold *is* is locked; the boards are not approved
- **Campaign keyframes / boards** (GATE 02) — encounter order still **OPEN**
- **Campaign takes** (Runway or equivalent) — blocked until GATE 01–02
- **Final edit** of scrub master (desktop + mobile encodes) — blocked; campaign `src`s stay null / status pending until real files exist
- **Endframe → shop seam** still + crop/light proof — **REQUIRED** when film exists
- Real film assets under proposed `campaign/desktop|mobile|poster|refs/` — **PROPOSED** folders; masters **do not exist**
- Skip UI (planned semantic hook; style CREATIVE UNAPPROVED; **not implemented**)
- GSAP + ScrollTrigger wiring — **BLOCKED** until assets pass (Phase 6)
- Merch ingest of Flute Boston + PB14 crocs into catalog — **OPEN**
- Soft live Large packshot replacement with PB14 lychee truth — hygiene, not GATE 01 unlock

---

### 4. MASTER PHASE MAP

Phase statuses are honest. Creative law content is written in PR #9; PR #9 is **not merged**. Current active gate is **GATE 01**. Later phases are **BLOCKED** or not started. Do not mark later phases complete.

#### PHASE 0 — CREATIVE LOCK

| Field | Content |
|---|---|
| **Status** | Content **LOCKED** in PR #9 (`split/creative-specs`); merge status **not done** (PR #9 OPEN, not approved for merge) |
| **Deliverable** | Settled creative law: journey, empty Dream World, fold-only wrongness, campaign-after-fold, product truth, shop direction |
| **Goal** | Stop renegotiating the trip; freeze vibe kills (Phase 1a/1b, door-open morph, product-accent LAND, Locklight foreshadow) |
| **Inputs** | `ART-DIRECTION.md` v3.1, `JOURNEY-PLAN.md`, `S-TIER-PHASES.md`, companions on PR #9 |
| **Outputs** | Shared law for all downstream gates; no generation, no scrub build |
| **Pass criteria** | Stakeholders treat v3.1 journey as the only current trip; historical papers classified as HISTORICAL |
| **Fail criteria** | Reviving product-accent Dream World, door→sky descent, or Phase 1a/1b as origin |
| **Unlocks** | Authority to run GATE 01 (does not unlock campaign generation by itself) |

#### PHASE 1 — DREAM WORLD ART DIRECTION

| Field | Content |
|---|---|
| **Status** | **CURRENT** (GATE 01). Visual direction not approved. Not a finished plate. |
| **Deliverable** | One approved Dream World still / plate family (16:9, empty architectural place; no product) |
| **Goal** | Author frame 0 as photograph-grade place — not CSS polish on a scaffold |
| **Inputs** | Art law v3.1; Phase 1 brief (round 1 = 4 stills, optional round 2 +4, cap 8, ~250 credit hard cap for stills); constructed-set fallback if generation dies |
| **Outputs** | Contact sheet → one pick or none; print-at-homepage-size proof |
| **Pass criteria** | Stakeholder believes a photographer stood in an empty architectural place; cool night; navy→stone→cream; pier/arch OK; no product; not bunker / empty Ando / Aesop hotel door / portal plate |
| **Fail criteria** | Any product/accent in frame; vibe-kill plates sold as origin; 3:4 master; shipping stills to site before pick |
| **Unlocks** | Fold handoff completion toward GATE 01 pass (with Phase 1B) |

#### PHASE 1B — FOLD / TRANSFORMATION DESIGN

| Field | Content |
|---|---|
| **Status** | **CURRENT** (GATE 01). Fold **law** LOCKED; fold **storyboard/art** OPEN |
| **Deliverable** | Fold storyboard / handoff: freeze into one physical sheet → lean → part along the pier; handoff into campaign space |
| **Goal** | Make the only wrongness readable, physical, and filmable as the bridge out of Dream World |
| **Inputs** | Approved or candidate Dream World plate family; fold law from ART-DIRECTION / JOURNEY-PLAN |
| **Outputs** | Boards or still sequence covering fold mechanics + campaign entry plane |
| **Pass criteria** | Fold reads as one physical sheet event; no second surreal mechanism; no product reveal as the fold |
| **Fail criteria** | Second wrongness; product teaser as fold; Narnia portal; door-swing as primary surreal beat |
| **Unlocks** | **GATE 01** pass → campaign boards (GATE 02) |

#### PHASE 2 — CAMPAIGN WORLD + KEYFRAMES

| Field | Content |
|---|---|
| **Status** | **BLOCKED** until GATE 01 |
| **Deliverable** | Campaign keyframes / boards for post-fold sequence through Reality endframe |
| **Goal** | Lock picture beats, packshot refs, endframe for shop grade — before Runway spend |
| **Inputs** | GATE 01 plate + fold handoff; PB14 大图 refs; Continuity + Campaign Ad Plan + Creative Handoff |
| **Outputs** | Keyframe board set; named lead colorways for this master; listed packshot paths per bag beat |
| **Pass criteria** | Products only after fold; one lead colorway per silhouette; freeze-friendly compositions; endframe designed for shop seam |
| **Fail criteria** | Product in Dream World; morph/sticker plan; unresolved encounter order treated as silently locked |
| **Unlocks** | **GATE 02** → campaign production (GATE 03) |

**Exact campaign product encounter order remains a GATE 02 decision. Status: OPEN.** Do not lock Mini→Lychee→Flute or Lychee→Mini→Flute in this roadmap.

#### PHASE 3 — CAMPAIGN PRODUCTION

| Field | Content |
|---|---|
| **Status** | **BLOCKED** until GATE 02 |
| **Deliverable** | Campaign takes (Runway or equivalent) with PB14 packshot references |
| **Goal** | Produce scrubbable film material that survives freeze QA against packshots |
| **Inputs** | Approved keyframes; Dream World frame 0; PB14 refs; Runway preproduction constraints |
| **Outputs** | Takes + freeze QA notes; no claim of final master until GATE 04 |
| **Pass criteria** | Freeze frames match silhouette / hardware / emboss; scale honest; correct SKUs (no Socket/SOFT for Flute Boston) |
| **Fail criteria** | Morph, melt, recolor leather, invent hardware; product before fold; dual Flute colorway heroes |
| **Unlocks** | **GATE 03** → final edit |

#### PHASE 4 — FINAL EDIT + DREAM → CAMPAIGN → SHOP SEAM

| Field | Content |
|---|---|
| **Status** | **BLOCKED** until GATE 03 |
| **Deliverable** | Final scrub master edit; first/last frame lock; seam still; desktop + mobile encodes when delivered |
| **Goal** | One continuous grade from empty place through fold and campaign into shop first paint |
| **Inputs** | Approved takes; shop first-paint crop/light family; Asset Spec delivery checklist |
| **Outputs** | Master video(s) + poster ≡ frame 0; endframe ↔ shop proof; assets under proposed campaign folders |
| **Pass criteria** | Scrub QA (not autoplay-only); morph-free; endframe grades into shop; poster = Dream World still family |
| **Fail criteria** | Hard cut to unrelated white grid; masters claimed without files; door-open morph revival |
| **Unlocks** | **GATE 04** → web experience wiring (Phase 6) |

#### PHASE 5 — SHOP / COMMERCE READINESS

| Field | Content |
|---|---|
| **Status** | Parallel hygiene **may** proceed; visual seam work waits on GATE 04; not a redesign phase |
| **Deliverable** | Camperlab-quiet shop readiness matching endframe light/crop family; PDP/catalog hygiene |
| **Goal** | Commerce stays clear and still; do not redesign the shop unnecessarily |
| **Inputs** | Existing prototype commerce; PB14 ingest decisions; Creative Handoff bridge notes |
| **Outputs** | Featured row / PDP truth improvements; optional SKU ingest after merch approval |
| **Pass criteria** | Real packshots; unique PDP per SKU (or honest subset); overlay-composite banned; theatre never on PLP/PDP/cart |
| **Fail criteria** | Shop redesign as spectacle; inventing SKU images; Flute Boston sold as Socket/SOFT |
| **Unlocks** | Supports GATE 04 seam + later Shopify port; does **not** unlock Runway or GSAP early |

#### PHASE 6 — WEB EXPERIENCE IMPLEMENTATION

| Field | Content |
|---|---|
| **Status** | **BLOCKED** until GATE 04 (and visual gates before it). Do not start before visual gates pass. |
| **Deliverable** | Scroll-scrub experience on `#journey` delivering the approved trip |
| **Goal** | Website as delivery/interaction layer for authored film — not a CSS Dream World substitute |
| **Inputs** | GATE 04 masters; locked eng architecture |
| **Outputs** | Working first-visit theatre + Skip + gate + reduced motion + mobile behaviour |
| **Technical choices (LOCKED — do not reopen)** | `#journey`; **GSAP + ScrollTrigger**; one normalized progress **0→1**; **VideoMediaAdapter**; states **DREAM / CAMPAIGN / SHOP**; Skip → exit theatre → SHOP (not seek to end); gate architecture retained; reduced motion → SHOP; no React/Next migration |
| **Pass criteria** | First visit plays full trip; return / Skip / `?journey=0` / reduced motion land on same quiet shop; no morphs on device |
| **Fail criteria** | Scrub before assets; new Dream World concepts invented by engineering; framework rewrite; door-mask sold as v3.1 trip |
| **Unlocks** | **GATE 05** → final QA |

#### PHASE 7 — QA / PERFORMANCE / ACCESSIBILITY

| Field | Content |
|---|---|
| **Status** | **BLOCKED** until GATE 05 candidate build exists |
| **Deliverable** | Desktop + mobile scrub QA; performance; a11y; crawler content in DOM |
| **Goal** | Trip feels robust, skippable, reversible; shop content never walled |
| **Inputs** | Wired experience; Motion Spec QA checklist; Asset Spec encode variants |
| **Outputs** | Pass/fail report; encode/fallback notes; gate-write behaviour verified |
| **Pass criteria** | Seek/scrub acceptable on target devices; Skip works; reduced motion works; no audio; DOM commerce always present |
| **Fail criteria** | Mobile jank untreated; gate writes too early without decision; theatre on commerce pages |
| **Unlocks** | Feeds GATE 06 |

#### PHASE 8 — FINAL ART-DIRECTOR REVIEW

| Field | Content |
|---|---|
| **Status** | **BLOCKED** until Phase 7 candidate |
| **Deliverable** | Explicit creative + stakeholder sign-off on the live trip as one work |
| **Goal** | Confirm quality bar questions in §11 are answered in the affirmative as a ship decision |
| **Inputs** | QA-passed build; print/freeze comparisons to packshots |
| **Outputs** | Go / no-go for Shopify port and launch prep |
| **Pass criteria** | Dream / fold / campaign / shop read as one authored trip; brand-specific; commerce clearer after spectacle |
| **Fail criteria** | “Nice prototype” still; scaffold mistaken for final art; product truth fails on freeze |
| **Unlocks** | **GATE 06** → Shopify / launch |

#### PHASE 9 — SHOPIFY PORT

| Field | Content |
|---|---|
| **Status** | **BLOCKED** / FUTURE until GATE 06 |
| **Deliverable** | Production commerce port of the approved experience + catalog |
| **Goal** | Mechanical port after proto scrub is stable — not a creative rewrite |
| **Inputs** | Approved proto experience; catalog truth; Shopify plan docs (outside this execution map’s creative law) |
| **Outputs** | Live store journey + shop |
| **Pass criteria** | Same trip laws; packshot truth; theatre scope preserved |
| **Fail criteria** | Port used as excuse to reopen Dream World concepts or encounter order |
| **Unlocks** | Launch readiness |

#### PHASE 10 — LAUNCH

| Field | Content |
|---|---|
| **Status** | **BLOCKED** until GATE 06 + Shopify readiness |
| **Deliverable** | Public first-visit homepage trip + quiet commerce for returns |
| **Goal** | Ship the continuous authored homepage |
| **Inputs** | Signed GATE 06; production deploy checklist |
| **Outputs** | Live launch |
| **Pass criteria** | Definition of Done in §12 |
| **Fail criteria** | Soft-launch of unapproved plate / morph film / CSS-only Dream World |
| **Unlocks** | — (project complete for this trip) |

---

### 5. GATES

| Gate | Deliverable | Pass means | Unlocks |
|---|---|---|---|
| **01** | Dream World still + fold handoff | Approved 16:9 empty architectural plate family + fold boards that freeze/lean/part along the pier with no product and no second wrongness | Campaign boards (GATE 02) |
| **02** | Campaign keyframes / sequence | Post-fold boards with packshot refs, lead colorways, endframe for shop; **encounter order decided here** | Campaign production (GATE 03) |
| **03** | Campaign takes | Freeze QA pass vs PB14 refs; morph-free | Final edit (GATE 04) |
| **04** | Final edit + seam | Scrub master + poster ≡ frame 0 + endframe↔shop crop/light proof | Web wiring (GATE 05 / Phase 6) |
| **05** | Web experience | GSAP scrub on `#journey`, Skip, gate, reduced motion, mobile — trip works as one continuous scroll | Final QA (GATE 06 prep) |
| **06** | Final QA / art review | Performance, a11y, art-director ship decision | Shopify / launch |

Do not invent additional creative gates. Engineering checkpoints (encode criteria, minify policy, etc.) are **technical**, not new creative gates.

---

### 6. CURRENT GATE

Current gate: **GATE 01 — DREAM WORLD STILL + FOLD HANDOFF**

State (hard):

- Production implementation (`c2f972e` and current `/Users/jeffreytse/pabepabe-production/src/experience/`) is only a **technical reference/scaffold** — empty passage, no product, fold as only spatial wrongness. **Not visual approval.**
- Prototype commits `0896743` / `10d9560` are a **technical scaffold**. **`10d9560` is NOT visually approved.**
- No more CSS beautification before Phase 1 visual direction is approved
- No campaign generation
- No Runway spend
- No GSAP implementation
- No final scrub implementation
- No Shopify port

Until GATE 01 passes: campaign boards, production takes, final edit, and web theatre wiring stay **BLOCKED**.

---

### 7. OPEN CREATIVE DECISIONS

Distinguish **LOCKED laws** from **OPEN casting / casting-adjacent decisions**.

#### LOCKED laws (do not reopen)

- Empty Dream World — no product, accent, Locklight, yellow designed star, floating bag, or product-derived foreshadowing
- Fold is the only spatial wrongness (freeze → lean → part along the pier)
- Products first appear in **CAMPAIGN**, after the fold
- Product pixel truth — packshot refs; no morph; no generate-from-nothing
- Journey shape DOOR → EMPTY PASSAGE → PIER / FOLD → CAMPAIGN → SHOP
- Shop = conventional Camperlab-quiet commerce

#### OPEN / TENTATIVE decisions

| Decision | Status | Notes |
|---|---|---|
| Dream World final visual direction | **OPEN** | Scaffold ≠ approved plate |
| Exact Dream World set composition | **OPEN** | Door/passage/pier placement, plaster values, lighting as final art |
| Fold mechanics / storyboard | **OPEN** | Law of what the fold IS is **LOCKED**; storyboard/art of that event is not approved |
| Campaign product encounter order | **OPEN** (GATE 02) | Continuity / Runway preproduction / Ad Plan sheets disagree or note alignment-at-GATE-02. Neither Mini→Lychee→Flute nor Lychee→Mini→Flute is newly approved by this roadmap |
| Flute Boston lead colorway | **OPEN** | Black croc **or** cream pebble — both exist as product references; campaign lead not settled. Cream Boston is a product reference, not a campaign lock |
| Lychee lead size | **OPEN** | Large vs Small solid black |
| Optional Script inclusion in master film | **OPEN** | Handoff recommends omit; not locked |
| Reality → Shop bridge product | **OPEN** | Handoff **recommends** Lychee Large solid black as safe bridge; Flute alternate if merch-ready. Production shop dock currently uses `knob-bag-large` as an **engineering exit id** — that is **NOT** a creative lock of the bridge product |
| Merch approval of new campaign SKUs | **OPEN** | Flute Boston + PB14 crocs not in live catalog / `products.js` yet |

---

### 8. OPEN TECHNICAL DECISIONS

From `PABEPABE-OPEN-IMPLEMENTATION-QUESTIONS.md` and technical companions. Do not reopen LOCKED eng decisions.

#### Still OPEN

| Topic | Status | Source |
|---|---|---|
| Final desktop/mobile scrub height (`scrollHeightVh`) | **OPEN** | Placeholders (~320 / ~220) and creative band (~280–360 / ~200–240) are not a lock until film duration + scrub feel QA |
| Mobile video behavior / fallback criteria | **OPEN** | Measurable thresholds for video → sequence/poster-only fallback not set; sequence adapter not to implement until criteria exist |
| Gate-write timing | **OPEN** | When to write `pabe_gate_seen` (progress / CAMPAIGN / Skip / SHOP) vs existing early write |
| Endframe → shop ground/seam treatment | **OPEN** | Proto `--cream (#F5EFDD)` vs packshot sweep `#F5F4F2`–white vs endframe-matched crop with no token change |
| Stale minified-file cleanup timing | **OPEN** | Unminified-only vs synced `.min.js` / tiny build step after engine lands |
| Asset quarantine timing | **OPEN** | When to move kill-evidence (`door-open.mp4`, phase1/1b, sky plates) under `campaign/_killed/` vs keep reachable for creative tools |

#### LOCKED (do not reopen)

| Topic | Status | Source |
|---|---|---|
| GSAP + ScrollTrigger primary | **LOCKED** | Technical Audit / Motion Spec / Experience Architecture §0 |
| Video-primary media + VideoMediaAdapter | **LOCKED** | same |
| Reuse `#journey` | **LOCKED** | same |
| Three states DREAM / CAMPAIGN / SHOP | **LOCKED** | same |
| No framework migration (no React/Next assumption) | **LOCKED** | same |
| Skip → exit theatre → SHOP (planned, not seek-to-end) | **LOCKED** as behaviour plan; UI not implemented; style CREATIVE UNAPPROVED | same |
| Door theatre `knob-door.js` + `door-threshold.webp` FROZEN this phase | **LOCKED** | same |

Colour tokens supported by creative law (cite only): Deep Night / navy `#0E1B3D`, Star Cream `#F5EFDD`, Ink `#1A1A1A` (`ART-DIRECTION.md` / Continuity). Do not invent campaign hexes.

---

### 9. PARALLEL WORK

#### Parallel hygiene (may proceed without GATE 01)

Confirm against existing docs — not invented busywork:

- PB14 catalog hygiene / folder-map acknowledgement (lychee 大号 swap)
- Product truth verification vs live soft packshots
- Shop PDP cleanup / unique PDP hygiene (or honest subset)
- Merch decisions (Flute Boston + PB14 crocs ingest — decision only; no false claim of launch)
- Campaign asset folder preparation (proposed `desktop|mobile|poster|refs|_killed` tree — empty structure only)
- Shopify planning (FUTURE planning docs; no port)
- Documentation cleanup / classifying HISTORICAL papers (without editing PR #9 law files from this branch’s scope beyond this roadmap)

#### Creative unlocks (require a gate pass)

| Work | Requires |
|---|---|
| Campaign boards / keyframes | **GATE 01** |
| Runway / campaign production spend | **GATE 02** |
| Final edit | **GATE 03** |
| Web scrub / GSAP wiring | **GATE 04** |
| Ship / Shopify port | **GATE 06** |

---

### 10. DO NOT BUILD YET

Hard list:

- CSS Dream World polish as a substitute for the missing final plate
- Campaign scrub implementation
- GSAP integration (before GATE 04)
- Runway production spend (before GATE 01 + GATE 02)
- Campaign final masters (claimed without files)
- Product reveal in Dream World
- Sky / floating product world
- Locklight
- Product accents in Dream World
- Door-open morph (`door-open.mp4` revival)
- WebGL / framework rewrite
- Shopify migration (before GATE 06)
- New Dream World concepts invented by engineering
- Painted fantasy door/sky plates as approved origin
- Yellow designed star as a Dream World object
- Second surreal mechanism besides the fold

---

### 11. FINAL QUALITY BAR

Review questions — **target**, not achieved:

#### Visual — first frame authored rather than generated/template/CSS
Does frame 0 read as a photographer in an empty architectural place?

#### Spatial — visitor feels physically located
Is there floor, recess, pier/arch mass, camera weight — a place, not a collage?

#### Surrealism — fold is the only impossible event
Does everything else stay plausible until the sheet freezes, leans, and parts?

#### Product — product pixels truthful on freeze
Do campaign freezes match PB14 packshot silhouette, hardware, and emboss?

#### Continuity — Dream → Fold → Campaign → Shop reads as one work
Would a stranger feel a hard cut to “the website,” or one room?

#### Brand — could this be mistaken for another fashion/art brand?
Is it specifically PabePabe (knob/functional surrealism), not generic luxury pastiche?

#### Commerce — shop becomes clearer rather than louder after the spectacle
Is the shop Camperlab-quiet, still, and trustworthy?

#### Technical — fast, reversible, accessible, skippable, robust
Does Skip / return / reduced motion / mobile hold up without trapping the visitor?

---

### 12. LAUNCH DEFINITION OF DONE

All required before this homepage trip is finished:

1. **GATE 01–06** passed with explicit approvals
2. Approved Dream World still + fold handoff in use as frame 0 / pre-campaign hold
3. Campaign master exists as real files (desktop + mobile as delivered); poster ≡ frame 0; morph-free freeze QA passed
4. Endframe grades into shop first paint (crop/light continuous)
5. Web experience on `#journey` with GSAP scrub, Skip, gate, reduced motion, mobile behaviour
6. Shop remains Camperlab-quiet; PLP/PDP/cart still; real packshots; no theatre outside first-visit homepage
7. Product truth held (no generated bags; campaign refs listed; merch-approved SKUs only where claimed)
8. Performance / a11y / crawler content-in-DOM acceptable
9. Art-director ship decision recorded
10. Shopify/production port (if that is the launch surface) preserves the same laws

No vanity awards, scoreboards, or extra “S-tier” claims required for Done — only the trip working under the quality bar above.

---

### 13. CHANGE CONTROL

- Phases in this roadmap are **TENTATIVE** working gates for execution sequencing
- Creative decisions may change **at a gate** with explicit approval
- Downstream work must not be treated as final until its gate passes
- Changing an upstream decision requires re-checking downstream dependencies
- Update this roadmap when a gate is passed or a decision is explicitly changed
- Cursor must never silently convert a tentative plan into a locked creative decision
- PR #9 remains creative law until superseded by a later approved creative-law revision; this file does not override it

---

### 14. SOURCE MAP

| Topic | Authority |
|---|---|
| Creative law | `ART-DIRECTION.md` v3.1 (PR #9), then `JOURNEY-PLAN.md` |
| Phases | this roadmap (execution, TENTATIVE); `S-TIER-PHASES.md` for the phase intent already written |
| Campaign | `PABEPABE-CAMPAIGN-CONTINUITY.md` + `CAMPAIGN-AD-PLAN.md`; encounter order **OPEN** (GATE 02) |
| Product truth | `PABEPABE-PRODUCT-VISUAL-PROFILES.md` + `PABEPABE-ASSET-SPEC.md` (+ `PABEPABE-CREATIVE-PRODUCTION-RULES.md`, `PABEPABE-CREATIVE-HANDOFF.md`) |
| Assets | `PABEPABE-ASSET-SPEC.md` + `PABEPABE-CREATIVE-PRODUCTION-RULES.md` |
| Runway constraints | `PABEPABE-RUNWAY-PREPRODUCTION.md` (spend after GATE 01–02; no final prompts here) |
| Technical architecture | `PABEPABE-EXPERIENCE-ARCHITECTURE.md` + `PABEPABE-TECHNICAL-AUDIT.md` |
| Motion | `PABEPABE-MOTION-SPEC.md` |
| Open eng questions | `PABEPABE-OPEN-IMPLEMENTATION-QUESTIONS.md` |
| Legacy / provenance | `PABEPABE-LAND-CREATIVE-BRIEF.md`, `PABEPABE-LAND-CREATIVE-RESET.md`, Locklight, `door-open.mp4`, Phase 1a/1b — **HISTORICAL**, do not revive |

---

*Execution map only. No generation. No prototype/production edits. No claim that final Dream World or campaign masters already exist.*
