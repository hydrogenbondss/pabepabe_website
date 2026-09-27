# PabePabe — Creative Production Rules

**Status:** Working rules for campaign / web creative · 2026-09-11  
**Companion:** `PABEPABE-PRODUCT-VISUAL-PROFILES.md` · `PABEPABE-ASSET-QA.md` · `PABEPABE-CREATIVE-HANDOFF.md`

---

## 0. One sentence

**The real product photograph is the source of truth. AI may stage atmosphere around verified product geometry; AI must not invent, morph, or “improve” the bag.**

---

## 1. REAL PRODUCT = SOURCE OF TRUTH

### Must use as truth
- PB14 packshots under `~/Downloads/PB14季度产品图/` (prefer **大图** masters; **800** for web encodes).
- Lychee reshoot under `门锁包三款荔枝纹重拍/` when refreshing classic KNOB.
- Live `prototype/assets/img/*-a.jpg` packshots **only** when they still match the SKU that ships — verify against PB14 before campaign use.

### Truth hierarchy
1. Physical product / client-approved sample  
2. PB14 大图 packshot of that exact SKU + colorway  
3. Matching 800 / transparent PNG cutout derived from same frame  
4. Live site image (may be outdated — check QA)  
5. Lifestyle / on-body (`*-b.jpg`) — silhouette & scale only, not hardware macro truth  

### Identify by eye, not only by folder
- Especially lychee `新建文件夹` vs `(2)` — **大号 is swapped** vs S/M (see Asset QA).
- Flute Boston cream is **pebbled**, black is **croc** — do not treat as recolor.

---

## 2. AI MAY

| Allowed | Conditions |
|---|---|
| Generate **environment / set / light atmosphere** (door, empty passage, pier, night architectural mood) | Dream World stays **product-free**; cutouts only in **campaign after fold** |
| Composite **verified cutouts** (PB14 PNG or masked JPG) into approved **campaign** env | Lock/flute/key geometry unaltered; scale honest; never into Dream World Frame 0 |
| Grade / color match frames for continuity | Do not recolor leather to a non-existent SKU |
| Subtle secondary motion on straps/key in video tools | No melting, morphing, or “smoothing” emboss |
| Upscale **for encode** if needed | Prefer starting from 大图; reject plastic AI upscale artifacts on hardware |
| Campaign detail macros from real packshots (`IMG_3397` flute; lychee lock crops) | **Campaign only** after fold — not Dream World accents |

---

## 3. AI MUST NOT

| Forbidden | Why |
|---|---|
| Invent a Flute Boston / KNOB / Mini that “looks like” the brand | Form drift kills prestige on freeze |
| Swap Socket Boston / Flute SOFT for Flute Boston | Different products (see Asset QA CRITICAL) |
| Morph croc ↔ lychee ↔ smooth leather | Material is SKU identity |
| Redesign lock, key, flute holes, strap count, clochette | Hardware is the brand mark |
| Place any product, product cutout, hardware accent, or product-derived visual cue in the Dream World | Dream World = empty architecture; fold = only wrongness (`ART-DIRECTION.md` v3.1) |
| Hang full bags / Locklight / yellow designed star as Dream World content | Same — products begin in campaign after the fold |
| Use craft placeholders (`cutouts/knob-hardware.png` vignette) as product truth | Soft, stylized, not packshot |
| Flood film with every colorway | One lead per silhouette |
| Generate CSAM / prohibited content | Hard ban (general) |
| Claim AI still is “the product photo” on PDP | Shop must show real photography |

---

## 4. Static vs video production modes

Label every beat with one mode:

| Code | Mode | When |
|---|---|---|
| **A** | Still + DOM | Dream World poster (empty), endframe, shop first paint, UI overlays |
| **B** | Runway (or equiv.) video | Scrub master only after still frame-0 locked; refs = 大图 packshots |
| **C** | Cutout + environment | Mid campaign composites; PNG from PB14 |
| **D** | Pure ecom photo | PDP, PLP, Reality gallery, cart |

**Rule:** Film freeze-frames must survive comparison to mode **D** packshots of the same SKU.

---

## 5. Compositing rules

1. Prefer official PNG cutouts paired with the JPG hero (e.g. `IMG_3403.png`, `IMG_1580.png`, `IMG_3309.png`).
2. Keep contact shadow logic consistent — either real sweep shadow or one deliberate ground plane; don’t double-shadow.
3. Do not stretch non-square macros (`IMG_3397`) into 1:1.
4. Trailing straps: preserve length; don’t crop into “stub” straps that invent a new design.
5. Metal: preserve silver/gunmetal as in ref — no gold swaps unless SKU exists (**UNKNOWN** if gold variants exist — not seen in this drop).

---

## 6. Family-specific locks

| Family | Lock |
|---|---|
| Flute Boston | Flute must match `IMG_3391`/`IMG_5053` geometry; cream ≠ croc recolor |
| Lychee KNOB | Use reshoot; solid black lead preferred; respect folder swap |
| Mini Door-Lock croc | Key often exposed; don’t replace with Script clochette |
| Script / Mini Script | Cylinder lock + clochette grammar; don’t mix grey live Script Long into croc film without label |
| Live prototype cutouts | Craft only until replaced |

---

## 7. Journey object honesty (no art direction here)

Object order may evolve; **product identity may not**. If the beat says “Lychee Large black,” the pixels must match `大号` solid black packshots — not Mini, not bicolor, not smooth grey Script.

---

## 8. Handoff gates (must pass before generation spend)

- [ ] Lead SKUs + colorways written with **absolute or unambiguous paths**
- [ ] Frame-0 still approved (A) before scrub video (B)
- [ ] Each bag in film listed with packshot ref
- [ ] Lychee folder map acknowledged
- [ ] No Socket/SOFT substituted for Flute Boston
- [ ] Shop endframe graded toward real packshot / live first paint — not a new invented bag

---

## 9. What this doc does not authorize

- Building homepage / GSAP / replacing door theatre  
- Generating final campaign masters  
- Modifying source images in Downloads  
- Committing binary assets without merch approval  

---

*Rules for humans and models. Source of truth remains the photograph.*
