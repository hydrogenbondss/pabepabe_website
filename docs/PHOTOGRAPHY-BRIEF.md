# PabePabe — Photography & Art-Direction Brief

**Prepared:** September 2026 · **Companion to:** `PABEPABE-SITE-AUDIT.md`
**Purpose:** Tell the client exactly what product photography exists today, what the redesign needs, and the cheapest practical route to get it. This is written for a small brand shooting in-house or with one local photographer — not a production house.

---

## 1. Why this brief exists

The redesign's signature interaction is a product-card hover that swaps **packshot → on-body shot** (the JW Anderson pattern the client chose as north star). That one interaction imposes a hard content requirement: **every SKU in the grid needs both a clean packshot and an on-body frame, shot to the same standard.**

The audit found the current library can't support it: raw iPhone uploads (`IMG_XXXX`) are mixed with campaign photography, grids alternate packshots and model shots at random, and — verified against the live catalog this week — **only 8 of 24 SKUs have any on-body photography at all.**

The good news from the inventory: the problem is **inconsistency, not equipment or talent.** Many of the iPhone-shot packshots are genuinely good — clean white background, soft shadow, correct angle. The brand does not need a big production. It needs a **standard**, a **shot list**, and **one disciplined shoot day per batch.**

---

## 2. Current-state inventory (verified 7 Sep 2026)

Method: pulled the full catalog via the public Shopify products feed (`/collections/all/products.json`), classified all 720 images by filename pattern, resolution and aspect ratio, then spot-checked ~35 images visually to confirm classifications.

**Filename forensics — what the library is actually made of:**

| Pattern | What it is | Where it shows up |
|---|---|---|
| `IMG_XXXX.jpg` | iPhone uploads, mostly unedited | ~85% of the library |
| `20230726pabeXXXXX.jpg` (3800×5067 portrait) | **July 2023 campaign shoot** — professional, on-model | Horn, Lyre, Ocarina, Shaker (9–16 imgs each) |
| `Rayxchung_…` / `PABEPABE_XX.jpg` (~800–900px wide) | **2024 photographer shots — saved at web resolution only** | KNOB Large |
| `23XXYX-XX` / `24STN-XX` | Supplier/factory-coded packshots per colorway | Rainboot EarPod, Scenario Tote |
| `O1CN01…_400x400` | **Taobao reseller listing images** | SINGLE RAINBOOT (4 of its 10 images) |
| `image_<uuid>` / `<UUID>.jpg` | Renamed/misc uploads, some only 580px | Socket, On-Off, Mini Kalimba, MUYU |
| `20250312…` / `20260519…` | Dated phone uploads | KNOB Small, Rainboot EarPod |

### Per-product coverage table

Legend — Packshot / On-body / Detail: ✓ exists and usable · ~ exists but compromised (low-res or off-standard) · ✗ missing.

| # | SKU | Series | Imgs | Packshot | On-body | Detail | Verdict |
|---|---|---|---|---|---|---|---|
| 1 | KNOB bag SMALL | KNOB | 71 | ✓ | ✓ (2025 lifestyle, suede brown) | ✓ | **Ready** — mixed res; re-crop to 4:5 |
| 2 | KNOB bag LARGE | KNOB | 37 | ✓ | ~ (2024 campaign, only ~850px wide) | ✓ | **Ready** — on-body usable at card size, no zoom |
| 3 | KNOB mini | KNOB | 63 | ✓ (hi-res studio set) | ✗ | ✓ (hardware macro, interior) | **Needs on-body** |
| 4 | KNOB Script Bag Long | KNOB | 52 | ✓ (800px only) | ✗ | ✓ | **Needs on-body** (+ hi-res packshots) |
| 5 | KNOB Script Bag Small | KNOB | 50 | ✓ (800px only) | ✗ | ✓ | **Needs on-body** (+ hi-res packshots) |
| 6 | Knob Script Large | KNOB | 35 | ✓ (800px only) | ✗ | ✓ | **Needs on-body** (+ hi-res packshots) |
| 7 | KNOB Tote | KNOB | 23 | ✓ (800px only) | ✗ | ✓ | **Needs on-body** (+ hi-res packshots) |
| 8 | Flute SOFT bag | Sound | 25 | ✓ (hi-res, excellent) | ✗ | ✓ | **Needs on-body** |
| 9 | Horn Bag | Sound | 26 | ✓ | ✓ (2023 campaign) | ✓ | **Ready** |
| 10 | Lyre Bag | Sound | 24 | ✓ | ✓ (2023 campaign) | ✓ | **Ready** |
| 11 | Ocarina Bag | Sound | 25 | ✓ | ✓ (2023 campaign) | ✓ | **Ready** |
| 12 | Shaker Bag | Sound | 57 | ✓ | ✓ (2023 campaign) | ✓ | **Ready** |
| 13 | Lap Harp Bag Mini | Sound | 11 | ✓ (hi-res) | ✗ | ~ | **Needs on-body** |
| 14 | Mini Kalimba | Sound | 10 | ✓ (800px only) | ✗ | ✗ | **Needs on-body** (+ hi-res) |
| 15 | MUYU aka Wooden Fish | Sound | 14 | ✓ (800px only) | ✗ | ✗ | **Needs on-body** (+ hi-res) |
| 16 | Ninja Rainboot Phone bag | Rainboot | 25 | ✓ (800px only) | ✗ | ~ | **Needs on-body** |
| 17 | Rainboot EarPod mini bag | Rainboot | 18 | ✓ (factory-coded per colorway) | ✗ | ✓ | **Needs on-body** — in-hand frame is critical (EarPod-sized) |
| 18 | SINGLE RAINBOOT | Rainboot | 10 | ~ (4 of 10 are Taobao reseller images) | ✗ | ✗ | **Needs full reshoot** — reseller images on a live store are a brand risk |
| 19 | Socket Boston Large | Socket | 43 | ✓ (800px) | ✓ (model shoot, 2300×3450) | ✓ | **Ready** |
| 20 | Socket Boston Small | Socket | 40 | ✓ (800px) | ✓ (model shoot, 2300×3450) | ✓ | **Ready** |
| 21 | Socket | Socket | 10 | ~ (580px masters) | ✗ | ~ | **Needs full reshoot** — 580px is below any modern standard |
| 22 | On-Off | Socket-adjacent | 8 | ~ (580px masters) | ✗ | ~ | **Needs full reshoot** — thinnest coverage in the catalog |
| 23 | Scenario Tote | Other | 9 | ✓ (800px only) | ✗ | ✓ (interior) | **Needs on-body** (+ hi-res) |
| 24 | Furniture Print Net bag | Other | 34 | ✓ (800px only) | ✗ | ✓ | **Needs on-body** (+ hi-res) |

### The headline numbers

- **8 SKUs ready** (both states exist): KNOB Small, KNOB Large, Horn, Lyre, Ocarina, Shaker, Socket Boston L + S.
- **13 SKUs need on-body photography** (packshot is fine): all 5 remaining KNOB SKUs, Flute SOFT, Lap Harp, Mini Kalimba, MUYU, Ninja Rainboot, Rainboot EarPod, Scenario Tote, Furniture Net.
- **3 SKUs need a full reshoot:** SINGLE RAINBOOT (Taobao reseller images), Socket + On-Off (580px masters).
- **Resolution split:** 10 products have no image wider than 1000px (Furniture Net, KNOB Large, both KNOB Script bags, Knob Script Large, KNOB Tote, Mini Kalimba, MUYU, Ninja Rainboot, Scenario Tote) — fine for grid cards, too small for PDP zoom. Flute SOFT, Horn, Lyre, Ocarina, Shaker, Lap Harp and the KNOB mini hi-res set are 3000–5000px and future-proof.
- **Colorway exposure:** 109 variants across 24 SKUs. KNOB mini alone has 9 colorways; SINGLE RAINBOOT has 11 colorways and 10 total images. Per-colorway coverage is the hidden scope multiplier.

---

## 3. The shot standard for the redesign

Everything below exists to make one moment feel expensive: **hover a card, the packshot becomes a body.** That only works if both frames share background, light and crop logic.

### 3.1 Packshot spec (the grid's resting state)

| Attribute | Standard |
|---|---|
| Background | Seamless off-white sweep (paper or cove), #FFFFFF–#F5F4F2. No visible wall/floor seam, no household surfaces. |
| Shadow | Soft natural contact shadow under the product. **No floating cutouts, no hard flash shadows on walls** (both exist in the current library). |
| Angle set (per SKU) | ① Front, eye-level — the grid hero · ② 45° three-quarter · ③ Side profile · ④ Signature-hardware macro (the knob, the socket, the flute, the strings) · ⑤ Interior top-down, open, showing lining + pockets |
| Aspect ratio | **4:5 portrait. Hard minimum 2048 px on the long edge (standard set 15 Oct 2026); 2400×3000px preferred.** Compose centered with generous headroom — straps and handles must survive a center crop to 1:1 for legacy placements. (Current library is 1:1; the 2023 campaign portraits at 3800×5067 crop cleanly to 4:5.) |
| Lighting | One large soft key from upper left + white fill card opposite. Goal: leather grain readable, hardware highlights controlled, no specular blowout on the metal. |
| Capture | RAW/ProRAW, tripod, fixed distance marks taped on the floor per product size class so every bag sits at the same scale in-frame. |
| Color | sRGB, one shared edit preset (white balance locked to the sweep, not auto). |

### 3.2 On-body spec (the hover state)

| Attribute | Standard |
|---|---|
| Framing | **Cropped torso: neck to mid-thigh.** Head out of frame. This is the JWA pattern — the bag is the subject, the body is a scale ruler. Full-body is reserved for hero/campaign use only. |
| Model | **One model, all SKUs, same day.** Grid consistency collapses if skin tone, posture or body type changes card to card. |
| Styling | Neutral monochrome only — black, white, cream, grey. No prints, no logos, no color that fights the bag. (The 2023 campaign got this exactly right: cream knits, white shirts.) |
| Backdrop | The **same off-white sweep as the packshots.** This is what makes the hover swap feel like one object changing state instead of two unrelated photos. |
| Pose | Deadpan, standing, bag worn as intended (shoulder / crossbody / top-handle). One hand may touch the hardware — these bags are meant to be played with. |
| Aspect / light | 4:5, 2400×3000 min, same lighting temperature as packshots so the swap doesn't flicker warmer/cooler. |

### 3.3 Scale reference (non-negotiable, one frame per SKU)

These are sculptural objects — a rainboot bag reads as a full-size boot at thumbnail size. Every SKU needs **one frame that resolves scale unambiguously:**

- **Bags:** worn crossbody, torso crop (this doubles as the hover frame).
- **Minis and charms** (Rainboot EarPod, Mini Kalimba, KNOB mini): **held in one open hand**, fingers visible. For the EarPod bag specifically this is the single most important frame — it is EarPod-sized and currently impossible to read.
- **Oversized** (KNOB Large, Scenario Tote): worn, showing the bag against hip and thigh.

### 3.4 Series mood notes

Keep the "ridiculous aesthetic," shoot it dead clean. The joke is the object; the photography stays serious.

- **KNOB (door/hardware wit):** shoot the doorknob like jewelry — tight macro on the knob and key charm; on-body posed deadpan-frontal, passport-photo energy, as if carrying a door is the most normal thing in the world.
- **Sound Objects (instrument series):** hands in contact — fingers on the kalimba tines, lyre strings plucked, flute held to the lips (cropped). The instrument gesture *is* the art direction; keep backgrounds silent.
- **Rainboot:** the side profile is the money shot (it reads instantly as "boot"). One allowed prop: a wet-look floor or single puddle reflection. Everything else clinical.
- **Socket / On-Off:** appliance-deadpan. Straight-on, cord and plug composed as a deliberate graphic line, like a product manual diagram. On-body keeps the plug visibly plugged in.

### 3.5 Hero / banner art direction (homepage modules)

The audit found the site's strongest brand asset is its **bold typographic banners** — hero photography should be built to *pair with type*, not fight it:

- Single product + single model, off-center composition, **generous negative space on one side** for headline type.
- Same off-white sweep world as the product imagery; campaign color enters through the product (red Rainboot, orange EarPod charm) and type, not through set design.
- 16:9 or 3:1 crops; hard minimum 2048 px on the long edge (15 Oct 2026), 3000px+ wide preferred; shoot loose so both desktop hero and mobile crop survive.
- One hero per series per season is enough — 4 heroes cover the homepage.

---

## 4. Prioritized shot list

**Priority 1 — KNOB series (current commercial focus), 7 SKUs.**
The homepage already merchandises KNOB first; it's where the hover pattern will be judged.

| Order | SKU | Frames to shoot | Notes |
|---|---|---|---|
| 1 | KNOB mini | 6 | 9 colorways — lead colorway (Black) full set; front + 45° only for the other 8 |
| 2 | KNOB Script Bag Long | 6 | + 2 frames per extra colorway (5) |
| 3 | KNOB Script Bag Small | 6 | + 2 per extra colorway (5) |
| 4 | Knob Script Large | 6 | + 2 per extra colorway (4) |
| 5 | KNOB Tote | 6 | + 2 per extra colorway (2) |
| 6 | KNOB bag SMALL | 1–2 | On-body exists for suede brown only — add black on-body; re-crop existing |
| 7 | KNOB bag LARGE | 1 | Black on-body to match new standard (existing 2024 shot is low-res) |

**Priority 2 — the reshoots (brand-risk items), 3 SKUs.**
SINGLE RAINBOOT (replace all Taobao reseller images; 11 colorways — shoot the 4–5 live colorways only), Socket, On-Off. 6 frames each, lead colorway.

**Priority 3 — Sound + Rainboot + others needing on-body, 8 SKUs.**
Flute SOFT, Lap Harp, Mini Kalimba, MUYU (Sound); Ninja Rainboot, Rainboot EarPod (Rainboot); Scenario Tote, Furniture Net. On-body + scale frame each (2–3 frames); packshots already pass.

**Priority 4 — already ready, 8 SKUs.** Re-crop existing 2023/2024 campaign and packshot assets to 4:5, re-export, done. No shoot.

**Scope reality check:** the full standard is **24 SKUs × 6 frames ≈ 144 final frames**, plus ~2 packshots per additional colorway (109 variants − 24 leads ≈ 85 extra colorways ≈ 170 frames) — roughly **310 delivered images** at complete coverage, from maybe 600–900 raw captures. That is the whole catalog. Phased as above, Phase 1 (P1+P2) is ~70 final frames — achievable in **two shoot days**: one packshot day, one on-body day.

---

## 5. Budget-conscious options

1. **Phase the on-body work: shoot only the 8 hero SKUs first** (7 KNOB + Flute SOFT). One model, one sweep, one half-day. The hover interaction launches where it matters commercially; the rest of the grid ships with the interim state below.
2. **Interim hover state for everything else:** a consistent **45° packshot or styled flat-lay** as the card's second image. The interaction still works sitewide on day one; cards upgrade to true on-body as each SKU is shot. What to avoid is the current state — random mixing with no rule.
3. **Phone cameras are acceptable — the standard is not negotiable.** The current library's problem is inconsistency, not equipment; several existing iPhone packshots already pass this brief. If shooting in-house on a phone: ProRAW/RAW, tripod, the same sweep, the same light (one softbox or a north-facing window + white foamcore fill), taped floor marks for distance, and one shared edit preset. If any of those five conditions can't be met, that's the moment to book a local photographer for one day instead.
4. **Sweat the assets that already exist.** The July 2023 campaign (Horn, Lyre, Ocarina, Shaker — 3800×5067 portraits) and the Socket Boston model shoot are on-standard right now: crop to 4:5 and ship. That's 8 SKUs covered at zero shoot cost.
5. **Fix the SINGLE RAINBOOT immediately and cheaply.** Reseller images scraped from Taobao (400×400, watermarked-origin filenames) are the only truly indefensible assets in the store. One product, one hour, one sweep — do it even before Phase 1.
6. **Adopt a filename convention from this shoot forward** — `pabepabe_[series]_[sku]_[colorway]_[shot]_[angle].jpg` (e.g. `pabepabe_knob_mini_black_packshot_45.jpg`). Today's `IMG_XXXX` / UUID / hash soup is why nobody could tell what coverage existed without a forensic audit. Free to do, pays off every season.

---

## 6. Definition of done (per SKU)

- [ ] 5 packshots (front / 45° / side / hardware macro / interior), 4:5, ≥2400×3000
- [ ] 1 on-body torso frame on the standard sweep (the hover state)
- [ ] 1 unambiguous scale frame (in-hand or worn — may be the same frame as above)
- [ ] Front + 45° packshot for every additional live colorway
- [ ] All files named to convention, sRGB, exported to Shopify at consistent quality
- [ ] Grid test: card hover swaps packshot → on-body with no visible jump in background or light
