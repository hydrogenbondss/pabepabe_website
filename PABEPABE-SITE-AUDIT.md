# PabePabe Website Audit & Redesign Brief

**Prepared:** September 2026 · **Scope:** Full audit of pabepabeofficial.com (desktop + mobile), brand read, competitive research, and redesign direction
**Goal of this document:** Give the client a clear picture of what's holding the current site back, and a concrete, design-forward direction to approve before we get Shopify access.

---

## 1. Brand read — who PabePabe is

Before auditing pixels, the brand itself:

- **Art accessories brand, est. 2018, Hong Kong.** Founded by Liu Xing and Logan Chan, both Central Academy of Fine Arts graduates.
- **Concept:** "Ridiculous aesthetic" / "Functional surrealism" — everyday objects (rain boots, power sockets, door knobs, wooden fish, kalimbas, ocarinas) re-made as sculptural leather bags. The name itself means "making strange things."
- **Credibility:** Paris Fashion Week presentation (via Fashion Farm Foundation), stockists have included Selfridges, CLUB21, HBX, K11 MUSEA, SocietyA. Press in Esquire HK, Time Out HK, ELLE.
- **Retail philosophy:** The SoHo store is deliberately run as a **Gallery+Store** — Logan has said expressing the brand image matters more than selling, and lends the space to artists for exhibitions.
- **Product organization:** Collections are numbered like art exhibitions ("Collection 10: Living/Room", "Collection 07: Sound Practice").

**The core tension this audit keeps coming back to:** PabePabe is an art project that sells bags. The Instagram, the products, the gallery — all of it is conceptually strong. The website is the one place where none of that creativity shows up. It looks like a default Shopify template, because it is one.

---

## 2. Executive summary

The current site runs on **Boundless, a free Shopify theme from 2016** (v10.1.0), lightly renamed "Pabe Pabe." Every limitation below traces back to that decision plus content hygiene:

1. **The theme is a decade old.** No mega menu, no image-led navigation, no product image hover-swap, no editorial layouts, page-style cart, no sticky add-to-cart, dated product grid.
2. **Product photography is inconsistent** — a large share of product images are uploaded with raw iPhone filenames (`IMG_6293`, `IMG_0739`…), indicating unedited phone shots mixed with campaign photography.
3. **The catalog is tiny (24 products) but the site makes it feel smaller** — one flat "Products" collection, no storytelling around the numbered collections/series.
4. **Content hygiene issues:** stale 2021–2023 sale/collection pages still live, a typo'd collection URL (`sound-pratice`), a product on sale for **$0**, variant names like "BLACK ( PREORDER- not available now)".
5. **SEO basics are missing:** homepage title is just "PabePabe", no meta description, no alt text strategy.
6. **No trust infrastructure:** no shipping/returns/FAQ pages anywhere on the site, despite shipping internationally with a duties disclaimer.

None of this requires a custom build to fix. The redesign can be done on Shopify with a modern premium theme + custom sections, which is realistic for a freelance scope.

---

## 3. Site inventory (from sitemap, Sept 2026)

**Products (24):** KNOB family (7 SKUs: Script Long/Small/Large, Tote, Mini, Bag Small/Large) · Sound/instrument series (Ocarina, Lyre, Lap Harp Mini, Shaker, Mini Kalimba, MUYU wooden fish, Horn, Flute SOFT) · Rainboot family (Single Rainboot, Rainboot EarPod mini, Ninja Rainboot phone bag) · Socket family (Socket Bag, Socket Boston Small/Large) · On-Off · Scenario Tote · Furniture Print Net bag

**Pages (4):** `about-us` (doubles as contact page) · `contact-us` (duplicate purpose) · `ss21-campaign` (2021, still live) · `catalog`

**Collections (10):** `frontpage` · `all` · `best-seller` · `socket-family` · `ss25-is-here` · `ss21-rafter` (2021) · `collection06` · `collection-07-sound-pratice` (typo in URL) · `discount-2023-april` + `2023-april-sale` + `year-end-sale-2023` (stale sale pages)

**Blog:** 1 blog ("新聞" / News) with ~1 article.

**Navigation (entire site):** Home · Catalog · About Us · Search · Cart · Account. That's all.

---

## 4. Technical audit

| Area | Finding | Severity |
|---|---|---|
| Theme | Boundless v10.1.0 (free, 2016-era, theme store ID 766) | 🔴 Critical |
| SEO | `<title>` is just "PabePabe"; no meta description; OG description is "PabePabe" | 🔴 High |
| Product data | "SINGLE RAINBOOT" listed at **$0** ("$88.48 now $0 Sale") — pricing bug live on site | 🔴 High |
| Images | Product photos uploaded with raw phone filenames (IMG_6293 etc.); 2+ images missing alt text on homepage alone | 🟠 Medium |
| Cart | `cartType: "page"` — full page reload to view cart; no drawer, no upsell | 🟠 Medium |
| Currency | Base HKD with geo-conversion; prices render as odd decimals ($372.14, €279,03) — looks like a converter artifact, not intentional pricing | 🟠 Medium |
| Scripts | Legacy pipeline (theme.scss.css, vendor.js, lazysizes); no modern bundling | 🟡 Low |
| Social | Only Facebook + Instagram linked; no TikTok/Xiaohongshu despite HK/Asia audience | 🟡 Low |
| Analytics | No detectable GA4/GTM/pixel in homepage source | 🟡 Low (verify) |

---

## 5. Desktop audit — findings by area

*(Visual/browser audit — see screenshots in `/audit-screenshots/`)*

**PENDING — filled from browser audit**

## 6. Mobile audit

**PENDING — filled from browser audit**

---

## 7. Content & copy issues

- **Announcement bar** does triple duty (stock delays + contact-via-Instagram + customs/tax warning) — negative, operational tone is the first thing a visitor reads.
- **PDP copy** is generic retail-speak ("Don't miss out on this signature piece—it's the perfect accessory for anyone with attitude!") — off-brand for an art label; reads like a dropshipping template.
- **Variant naming** is internal-facing: "BLACK ( PREORDER- not available now)", "Black + Canvas".
- **Product naming inconsistent:** "KNOB bag LARGE" vs "Knob Script Large" vs "KNOB mini".
- **Materials transparency issue:** "Second Layered Leather" (split leather) disclosed inconsistently across colorways.
- **No shipping, returns, FAQ, size/dimensions guide, or stockist pages** — the duties warning exists but there's no policy page backing it up.
- **About page** is one paragraph (EN + CN) + a contact form. The brand story — CAFA, Paris Fashion Week, the gallery, artist collabs — is nowhere.

---

## 8. Reference research

### JW Anderson (client's chosen north star)
What makes jwanderson.com work, decoded into patterns:
- **Mega-menu navigation** with imagery, product counts per category (`Bags [58]`), and clear hierarchy: Collaborations / Bags / Mens / Womens / Shoes / Accessories / Home.
- **Editorial homepage modules:** "The Denim Edit", "Men's New In", "Loafer Bags" — campaign banners alternate with product rails.
- **Product cards with hover swap** — packshot → on-model shot, `[New]` badges, "3 colours" swatch meta, price on hover/under title.
- **Restraint:** white ground, black text, product-first. The weirdness lives in the product photography, not the UI chrome.

### Other benchmarks
- **Jacquemus** (Awwwards SOTD) — proof that a playful/surrealist brand can run a minimal, editorial e-comm; big background imagery, clean transitions.
- **Coperni** (site by DVTK) — closest peer in "conceptual accessory as cultural object"; product page as gallery.
- **Anya Hindmarch** — the closest *product* analog (everyday objects as luxury bags); note how they keep the site polished and let products carry the humor.
- **Moncler.com 2026** (R/GA; Webby Best Navigation honoree) — current state of the art: fluid non-grid layouts, editorial pacing, contextual mobile nav docked at screen bottom.
- **Shopify-realistic references:** Aimé Leon Dore (editorial storefront standard on Shopify), Cuyana, Sophie Bille Brahe (sculptural product, minimal site), Staud. These prove the ceiling is high *within* Shopify.

### Theme/platform reality check
Modern alternatives to Boundless that support the JWA-style patterns out of the box: **Prestige** (luxury editorial), **Stiletto** (editorial/drops), **Impulse** (strong merchandising), or a custom build on **Dawn/Horizon** (free, mobile-first, fast). Hover image-swap, mega menus, lookbook sections, and sticky ATC are standard in all of these.

---

## 9. Prioritized action list

### P0 — Fix immediately (even before redesign)
- [ ] Fix the **$0 "SALE" price** on SINGLE RAINBOOT
- [ ] Add proper SEO title + meta descriptions; add alt text to all imagery
- [ ] Unpublish/redirect stale pages: `discount-2023-april`, `2023-april-sale`, `year-end-sale-2023`, `ss21-rafter`, `ss21-campaign`
- [ ] Fix `collection-07-sound-pratice` URL typo (redirect to corrected handle)
- [ ] Clean variant names; hide sold-out preorders; standardize product name capitalization
- [ ] Create Shipping / Returns / FAQ pages and link them in footer (the announcement bar already warns about duties — back it up)

### P1 — The redesign (what we show the client)
- [ ] Replace Boundless with a modern editorial theme (or custom Dawn build)
- [ ] JWA-style navigation: image-led mega menu organized by **series** (KNOB / Sound / Rainboot / Socket) not just "Catalog"
- [ ] Product card hover: packshot → on-body/model shot (requires shooting on-body photography — flag as a content need)
- [ ] Homepage rebuilt as editorial modules: hero campaign → series banners → product rails → gallery/story block → stockist/social proof
- [ ] PDP rebuild: consistent studio photography, dimensions + "what fits" info, materials, shipping/returns accordions, sticky ATC on mobile
- [ ] Cart drawer with cross-sell (EarPod mini bags are perfect add-ons)
- [ ] Mobile-first pass on everything (majority of fashion e-comm traffic is mobile)

### P2 — Elevate later
- [ ] Journal/News revival (exhibitions, artist collabs, PFW recap) — SEO + brand depth
- [ ] Lookbook/archive section for past numbered collections (they're art shows — treat them like it)
- [ ] TikTok / Xiaohongshu links; newsletter with actual incentive
- [ ] AR "view in your space" for hero bags (Shopify supports 3D models natively — Cambridge Satchel does this)
- [ ] Wholesale/stockist page (Selfridges, CLUB21, HBX logos = instant credibility)

---

## 10. Proposed next steps (no Shopify access needed yet)

1. **Align on this audit** with the client.
2. **Build a clickable preview** of the new homepage + PDP + mobile nav as a static prototype (we can mock it with real PabePabe imagery pulled from their current site/IG) — this is the "preview of what we can do" to win the approval.
3. On approval → get Shopify collaborator access → rebuild on the chosen theme, migrate/clean content per P0 list, reshoot or curate photography.

*Screenshot evidence: `/audit-screenshots/`*
