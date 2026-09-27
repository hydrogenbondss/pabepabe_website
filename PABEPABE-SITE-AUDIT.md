# PabePabe Website Audit & Redesign Brief

**Prepared:** September 2026 · **Scope:** Full audit of pabepabeofficial.com (desktop + mobile), brand read, competitive research, redesign direction
**Purpose:** Give the client a clear, evidence-backed picture of what's holding the current site back, and a concrete design-forward direction to approve before we get Shopify access.

---

## 1. Brand read — who PabePabe is

Before auditing pixels, the brand itself:

- **Art accessories brand, est. 2018, Hong Kong.** Founded by Liu Xing and Logan Chan, both Central Academy of Fine Arts graduates.
- **Concept:** "Ridiculous aesthetic" / "Functional surrealism" — everyday objects (rain boots, power sockets, door knobs, wooden fish, kalimbas, ocarinas) re-made as sculptural leather bags. The name itself means "making strange things."
- **Credibility:** Paris Fashion Week presentation (via Fashion Farm Foundation); stockists have included Selfridges, CLUB21, HBX, K11 MUSEA, SocietyA; press in Esquire HK, Time Out HK, ELLE.
- **Retail philosophy:** the SoHo store is deliberately run as a **Gallery+Store** — Logan has said expressing the brand image matters more than selling, and lends the space to artists for exhibitions.
- **Product organization:** collections are numbered like art exhibitions ("Collection 10: Living/Room", "Collection 07: Sound Practice").

**The core tension this audit keeps returning to:** PabePabe is an art project that sells bags. The products, the gallery, the Instagram — conceptually strong. The website is the one place where none of that creativity shows up. It looks like a default Shopify template, because it is one.

---

## 2. Executive summary

The site runs on **Boundless — a free Shopify theme from 2016** (v10.1.0), lightly renamed "Pabe Pabe." Nearly every limitation below traces back to that choice, plus content hygiene:

1. **The theme is a decade old.** No mega menu, no image-led navigation, no product hover image-swap, no editorial layouts, page-style cart with full reloads, no sticky add-to-cart, dated product grid.
2. **Product photography is inconsistent** — many product images carry raw iPhone filenames (`IMG_6293`, `IMG_0739`…), i.e. unedited phone shots mixed in with campaign photography, and the grid randomly alternates packshots and model shots.
3. **The catalog is small (24 products) but the site makes it feel smaller** — one flat "Products" page, no storytelling around the numbered collections/series.
4. **Content hygiene:** stale 2021–2023 sale/collection pages still live, a typo'd collection URL (`sound-pratice`), a product on sale for **$0**, variant names like "BLACK ( PREORDER- not available now)".
5. **SEO basics missing:** homepage `<title>` is just "PabePabe", no meta description, no alt-text strategy.
6. **No trust infrastructure:** no shipping / returns / FAQ pages anywhere, despite shipping internationally with a duties disclaimer in the announcement bar.
7. **Mobile is "compressed desktop,"** not mobile-first — the channel where most fashion e-comm traffic actually arrives.

None of this requires a custom build to fix. The redesign is achievable on Shopify with a modern premium theme + custom sections — realistic for a freelance scope.

---

## 3. Site inventory (from sitemap, Sept 2026)

**Products (24):** KNOB family (7 SKUs: Script Long/Small/Large, Tote, Mini, Bag Small/Large) · Sound/instrument series (Ocarina, Lyre, Lap Harp Mini, Shaker, Mini Kalimba, MUYU wooden fish, Horn, Flute SOFT) · Rainboot family (Single Rainboot, Rainboot EarPod mini, Ninja Rainboot phone bag) · Socket family (Socket Bag, Socket Boston Small/Large) · On-Off · Scenario Tote · Furniture Print Net bag

**Pages (4):** `about-us` (doubles as contact page) · `contact-us` (duplicate purpose) · `ss21-campaign` (2021, still live) · `catalog`

**Collections (10):** `frontpage` · `all` · `best-seller` · `socket-family` · `ss25-is-here` · `ss21-rafter` (2021) · `collection06` · `collection-07-sound-pratice` (typo in URL) · `discount-2023-april` + `2023-april-sale` + `year-end-sale-2023` (stale sale pages)

**Blog:** one blog ("新聞" / News) with ~1 article.

**Entire navigation:** Home · Catalog · About Us · Search · Cart · Account. Nothing else.

---

## 4. Desktop audit — findings by area

### 4.1 Announcement bar
- Black bar with tiny white text doing triple duty: stock-delay warning + "reach out on Instagram or Facebook" + customs/duties disclaimer.
- **The first thing a visitor reads is three operational apologies.** Negative tone, zero brand voice, and it competes with the hero for attention.

### 4.2 Header / navigation
- Sticker-style logo left; three text links right (Home / Catalog / About Us) + search, account, cart icons.
- **No dropdowns, no mega menu, no imagery, no series navigation.** For a brand whose products are organized as art collections, the nav flattens everything into "Catalog."
- Sticky-header state shrinks awkwardly — logo collapses to a barely-legible mini version.
- Compare JW Anderson: image-led mega menu with product counts per category (`Bags [58]`), collaborations surfaced as a top-level destination.

### 4.3 Hero
- Full-bleed slideshow of campaign photographs; the `" Functional surrealism "` tagline section sits against the hero — on some slides it renders as white serif text directly over busy photography.
- **No CTA button anywhere in the hero.** The strongest campaign imagery on the site doesn't lead anywhere.
- Text-over-photo legibility is fragile on the overlaid slides — on mobile it degrades further.

### 4.4 Homepage body
- Structure: hero slideshow → KNOB product rail → full-width typographic banners (orange "KNOB MINI", red "The new KNOB SCRIPT") → product grid → newsletter → footer.
- **The typographic banners are the best brand asset on the site** — bold, confident, ownable. The redesign should build the whole art direction around this energy.
- But banners and product rails alternate without editorial logic — no story, no lookbook, no "inside the collection" content, no gallery/artist-collab presence.

### 4.5 Product cards (homepage + PLP)
- White cards, small centered images, **inconsistent aspect ratios**, and a random mix of packshots and on-model shots from card to card.
- **No hover behavior** — verified: hovering a card changes nothing. No image swap to a model shot (the exact JWA pattern the client wants), no quick-add, no second image.
- Product name + price in small, low-contrast type; "Sold out" tag exists but no "New" / series badges.
- Cards feel empty — the product doesn't fill the frame, so a $370 sculptural bag reads like a $30 gadget.

### 4.6 Collection page (PLP)
- Bare "Products" title, a sort dropdown, and a grid. **No filters** (series, color, price, availability), no collection banner or intro copy, no merchandising.
- Grid is 4-across with the same inconsistent card imagery.
- All 24 products live in one flat list — the series structure (KNOB / Sound / Rainboot / Socket) is invisible to shoppers.

### 4.7 Product page (PDP)
- Layout: gallery left, details right — standard Boundless, functional but plain.
- Gallery mixes lifestyle campaign shots with packshots; no zoom, no video, no scale reference (how big is a KNOB Large on a body?).
- **Variant chaos:** five text pills, four marked "Sold out" inline, one named "BLACK ( PREORDER- not available now)". Only 1 of 5 variants is actually purchasable — the page advertises its own stock problems.
- "Shipping calculated at checkout" is the only logistics info — no delivery estimates, no returns summary, no policy links.
- Description is a wall of generic retail copy ("Don't miss out on this signature piece—it's the perfect accessory for anyone with attitude!") — off-brand for an art label.
- Materials disclosed inconsistently per colorway ("Second Layered Leather" appears on some).
- Variant UI is inconsistent between products: text pills on KNOB Large, a dropdown on KNOB Mini.
- Gallery is a plain vertical scroll — no zoom, no thumbnails, no video, no scale reference. Shop Pay dynamic checkout button exists (good), alongside a dated Share/Tweet/Pin-it social row.
- No breadcrumbs, no related-products rail, no reviews, no recently-viewed.

### 4.8 Search
- Full-screen overlay with a large input — visually one of the better components.
- **No predictive search**: typing "knob" yields no autocomplete or product suggestions; requires manual submit. Modern e-comm standard is instant results with thumbnails.

### 4.9 Cart
- **Page-type cart** (`cartType: "page"`) — full page reload to view the cart; no drawer.
- Bare table layout: thumbnail, name, price, qty, total + "Order Special Instructions" box.
- No cross-sell (EarPod mini bags at ~$49 are perfect add-ons), no free-shipping progress, no express payment buttons, no payment/trust badges.

### 4.10 About page
- Red typographic banner (good), then one EN paragraph + one CN paragraph + a bare contact form.
- **Nothing** about CAFA, Paris Fashion Week, the Gallery+Store concept, artist collaborations, or press. The brand's best story is untold on its own site.

### 4.11 Footer
- Store address + hours, FB/IG icons, email, "© 2025 PabePabe" (**a year stale**).
- No footer navigation, no policy links (shipping/returns/privacy), no newsletter, no payment badges, no stockist logos.

---

## 5. Mobile audit

- **Announcement bar wraps to ~3 lines**, eating a fifth of the first viewport with bad news.
- Header is standard (hamburger / logo / cart) — fine.
- **Hero:** white serif text over a busy photo — legibility is poor on small screens; still no CTA. (Mobile best practice for this kind of brand: copy on solid ground, image below — never washed-out text on the photo.)
- **Header is not sticky** — scroll down and navigation, search, and cart are gone. Sticky header (or a bottom-docked contextual nav, à la Moncler 2026) is table stakes for mobile e-comm.
- **Menu:** full-screen white overlay with three huge links and nothing else — no imagery, no categories, no series entry points. A missed brand moment; the menu could be a gallery.
- **Product grid:** 2-across, workable but images are small and cards feel empty.
- **PDP:** variant pills wrap onto 3 lines ("BLACK ( PREORDER- not available now) - Sold out"); description is an unscannable text wall; gallery swipes but has no position indicators; **no sticky add-to-cart** — the buy button scrolls away.
- **Cart:** functional page cart, same gaps as desktop.
- **Overall:** the site is technically responsive, but it's compressed desktop. Nothing about the mobile experience is designed *for* mobile.

---

## 6. Technical audit

| Area | Finding | Severity |
|---|---|---|
| Theme | Boundless v10.1.0 — free, 2016-era (theme store ID 766) | 🔴 Critical |
| SEO | `<title>` is just "PabePabe"; no meta description; OG description "PabePabe" | 🔴 High |
| Pricing bug | "SINGLE RAINBOOT" live at **$0** ("$88.48 now $0 Sale") | 🔴 High |
| Imagery | Raw iPhone filenames on product images (IMG_6293 etc.); missing alt text | 🟠 Medium |
| Cart | Page-type cart, full reloads, no drawer/upsell | 🟠 Medium |
| Currency | Geo-converted prices render as odd decimals ($372.14 / €279,03) — converter artifact, not intentional price points | 🟠 Medium |
| Frontend | Legacy pipeline (theme.scss.css, vendor.js, lazysizes); no custom fonts | 🟡 Low |
| Social | Only Facebook + Instagram; no TikTok/Xiaohongshu despite HK/Asia audience | 🟡 Low |
| Analytics | No GA4/GTM/pixel detectable in homepage source | 🟡 Low — verify |
| Chat | A generic "Chat" widget floats bottom-right — unstyled, adds template feel | 🟡 Low |

---

## 7. Content & copy issues

- Announcement bar tone (see 4.1).
- **Newsletter copy, verbatim:** "Want to get closely to our Promotions, new products and sales? Directly to your inbox :D" — typo ("get closely to"), stray capitalization, and a ":D" emoji on a luxury-adjacent brand.
- **About page typo:** "inspired by daily life and object" (should be "objects") — the brand's single paragraph of self-description has a grammar error.
- **Seasonal copy gone stale:** "Go mini with summer outfits!" still live in September.
- PDP copy is template retail-speak; brand voice absent.
- Variant naming is internal-facing and exposes stock problems.
- Product naming inconsistent: "KNOB bag LARGE" vs "Knob Script Large" vs "KNOB mini".
- No shipping, returns, FAQ, dimensions guide, or stockist pages.
- About page undersells the brand (see 4.10).
- Stale URLs still public: `ss21-campaign`, `ss21-rafter`, `discount-2023-april`, `2023-april-sale`, `year-end-sale-2023`, `collection06`, and typo'd `collection-07-sound-pratice`.

---

## 8. Reference research

### JW Anderson (client's chosen north star) — pattern decode
- **Mega-menu navigation** with category imagery and product counts; Collaborations elevated to a top-level destination.
- **Editorial homepage modules:** "The Denim Edit", "Men's New In", "Loafer Bags" — campaign banners alternate with product rails, each with a clear point of view.
- **Product cards with hover swap** — packshot → on-model shot; `[New]` badges; "3 colours" swatch meta; clean price display.
- **Quick-view slide-out drawer** on the PLP — shoppers can inspect a product without leaving the grid.
- **Restraint elsewhere:** white ground, black text, product-first. The weirdness lives in the photography, not the UI chrome. *This is the key lesson for PabePabe: the stranger the product, the calmer the frame.*

### Other benchmarks
- **Jacquemus** (Awwwards SOTD) — proof a playful/surrealist brand can run minimal, editorial e-comm.
- **Coperni** (site by DVTK) — closest peer in "conceptual accessory as cultural object"; PDP treated as gallery.
- **Anya Hindmarch** — closest *product* analog (everyday objects as luxury bags); site stays polished and lets product carry the humor.
- **Moncler.com 2026** (R/GA — Webby Best Navigation honoree) — current state of the art: fluid non-grid layouts, editorial pacing, contextual bottom-docked mobile nav.
- **Shopify-realistic:** Aimé Leon Dore (editorial storefront standard on Shopify), Cuyana, Sophie Bille Brahe (sculptural product, minimal site), Staud. Proof the ceiling is high *within* Shopify.

### Platform reality check
Modern themes that ship the JWA patterns out of the box: **Prestige** (luxury editorial), **Stiletto** (editorial/drops), **Impulse** (merchandising), or a custom build on **Dawn/Horizon** (free, mobile-first, fast). Hover image-swap, mega menus, lookbook sections, sticky ATC are standard in all of them.

---

## 9. Prioritized action list

### P0 — Fix immediately (even before the redesign)
- [ ] Fix the **$0 "sale" price** on SINGLE RAINBOOT — and note its imagery is currently **400px Taobao reseller photos** (see `docs/PHOTOGRAPHY-BRIEF.md`); unpublish the product until reshot
- [ ] SEO titles + meta descriptions; alt text on all imagery
- [ ] Unpublish/redirect stale pages and collections (`discount-2023-april`, `2023-april-sale`, `year-end-sale-2023`, `ss21-rafter`, `ss21-campaign`)
- [ ] Fix the `collection-07-sound-pratice` URL typo (301 to corrected handle)
- [ ] Clean variant names; hide sold-out preorder variants; standardize product-name capitalization
- [ ] Fix copy errors: newsletter ("get closely to" + ":D"), About page ("daily life and object"), stale "summer outfits" seasonal line
- [ ] Create Shipping / Returns / FAQ pages; link in footer; update © 2025 → 2026

### P1 — The redesign (what we present)
- [ ] Replace Boundless with a modern editorial theme (or custom Dawn/Horizon build)
- [ ] JWA-style navigation: image-led mega menu organized by **series** (KNOB / Sound / Rainboot / Socket), not a flat "Catalog"
- [ ] Product-card hover: packshot → on-body shot (**requires shooting on-body photography — flag as a content need**)
- [ ] Homepage as editorial modules: hero campaign w/ CTA → series banners (extend the existing typographic-banner language) → product rails → gallery/story block → stockist/press proof
- [ ] PDP rebuild: consistent studio + on-body photography, dimensions & "what fits", materials, shipping/returns accordions, related products, sticky ATC on mobile
- [ ] Cart drawer with cross-sell and express payments
- [ ] Mobile-first pass on everything (menu with imagery, legible hero, sticky ATC)

### P2 — Elevate later
- [ ] Journal/News revival (exhibitions, artist collabs, PFW recap) — SEO + brand depth
- [ ] Archive section for past numbered collections — they're art shows; treat them like it
- [ ] TikTok / Xiaohongshu presence; newsletter with an actual incentive
- [ ] 3D/AR "view in your space" for hero bags (Shopify supports 3D models natively)
- [ ] Stockists page (Selfridges / CLUB21 / HBX logos = instant credibility)

---

## 10. Proposed next steps (no Shopify access needed yet)

1. **Align on this audit** with the client.
2. **Build a clickable preview** of the new homepage + PLP + PDP + mobile nav as a static prototype, using real PabePabe imagery from the current site/IG — the "preview of what we can do" that wins approval.
3. On approval → Shopify collaborator access → rebuild on the chosen theme, execute the P0 content cleanup, and commission/curate the on-body photography the hover pattern needs.

---

## Appendix — evidence

- 39 annotated screenshots in `/audit-screenshots/` (desktop + mobile, all key templates, plus JW Anderson reference captures)
- Key captures: `desktop-home-top.png` (hero text-over-photo), `desktop-product-hover-1.png` (no hover state), `desktop-plp-top.png` (mixed card imagery), `desktop-pdp-top.png` (variant chaos), `mobile-menu-open.png` (bare menu), `mobile-pdp-details.png` (3-line variant pills), `desktop-cart.png` (page cart), `desktop-home-footer.png` (© 2025)
