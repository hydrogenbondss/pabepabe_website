# PabePabe — Shopify Build Plan

**Version:** v1.0 · **Date:** September 2026 · **Branch:** `cursor/pabepabe-preview-prototype-2ab4`
**Status:** Ready to execute the moment the client approves the redesign and grants Shopify access.
**Companions:** `PABEPABE-SITE-AUDIT.md` (what's broken) · `docs/ART-DIRECTION.md` (what we're building) · `docs/PHOTOGRAPHY-BRIEF.md` (what we need to shoot) · `docs/COPY-DECK.md` (every word, ready to paste)
**Audience:** the freelancer building it, and the client approving it. Plain language throughout; technical terms are explained where they first appear and in the glossary at the end.

---

## 0. The plan in one paragraph

We rebuild pabepabeofficial.com as a **custom theme built on Dawn** (Shopify's free, officially maintained theme), porting the approved prototype's design and code into Shopify's section system. The build happens on an **unpublished copy** of the store — the live site is never touched until the client has clicked through a preview link and said yes. Publishing is a one-click swap with zero downtime, and the old theme stays in the library as an instant rollback. In parallel, and starting immediately, we run the **P0 data cleanup** from the audit (the $0 product, stale pages, the typo'd URL, SEO basics) directly on the live store — none of that waits for the redesign. The only true dependency is photography, and the plan is phased so the site launches with what exists today and upgrades as each shoot lands.

---

## 1. Access & safety setup

Everything in this section exists so that **nothing can break the live store**, and the client can revoke access at any time.

### 1.1 Collaborator access

The freelancer requests access through their Shopify Partners account; the client approves it from a notification in Shopify admin (Settings → Users). No password sharing, no staff-account seat consumed. Request these permission scopes only:

| Scope | Why it's needed |
|---|---|
| **Themes** | Build the new theme, duplicate the backup, publish at the end |
| **Products** | P0 cleanup (pricing, variants, naming), alt text, image swaps as photography lands |
| **Pages** | Create Shipping / Returns / FAQ, rewrite About, retire stale pages |
| **Navigation** | Rebuild menus by series, set up footer menus, manage URL redirects |
| **Metafields** (Custom data) | Store the structured content the design runs on: series, dimensions, materials, badges, Art Stories entries |

No access to Orders, Customers, or Settings beyond custom data is requested. The freelancer never sees customer or financial data.

### 1.2 Safety rules (agreed before work starts)

1. **Duplicate the live theme first.** Online Store → Themes → ⋯ → Duplicate. Rename the copy `Boundless — LIVE BACKUP (do not edit)`. This is the frozen snapshot of the store as it works today.
2. **Nothing changes on the live site until publish.** All design work happens on a separate, unpublished theme in the theme library. Visitors, Google, and checkout see the current site the entire time.
3. **P0 content cleanup is the only exception** — and it is deliberately done on the live store (§4), because those items are active liabilities (a $0 product, stale sale pages, a typo'd URL). Each is a small, reversible admin edit, not a design change.
4. **Redirects before deletions.** Nothing with a URL is removed without a 301 redirect in place first (§4, step 3).
5. **The client can revoke collaborator access at any moment** from Settings → Users. Everything built remains in the store.

---

## 2. Theme strategy decision

### The choice

| | **A. Custom theme on Dawn** ✅ recommended | **B. Premium theme (Prestige, ~$400) + customization** |
|---|---|---|
| Cost | $0 — Dawn is free and maintained by Shopify | ~$400 one-time, plus paid-app likelihood |
| The gate & descent | Custom either way — no theme on earth ships the Knob Door | Custom either way |
| Commerce patterns (filters, hover swap, quick view, sticky add-to-cart, cart drawer) | Dawn covers most natively or via free first-party apps; the rest are small custom pieces | Ships more of these built-in |
| Fit to the art direction | Clean baseline — we add exactly what the design specifies | We pay for features, then restyle or strip them to meet the "zero intensity in commerce" rules |
| Code quality | The prototype's CSS/JS ports directly into a lean, known structure | Heavy vendor JS to work around; overrides pile up |
| Long-term maintenance | Dawn is Shopify's reference theme — first to receive platform updates | Third-party update cadence; customizations can conflict with updates |

### Recommendation: **A — custom theme on Dawn**

Reasoning, plainly:

1. **The signature work is custom no matter what.** The Knob Door gate and the parallax descent are the heart of the redesign, and they must be hand-built in either scenario. A premium theme buys us nothing there.
2. **The shop side is deliberately simple.** The art direction (§8, zoned intensity) specifies a calm, white, Camperlab-style commerce zone with almost no moving parts. Prestige's selling points — animation-rich merchandising chrome — are largely things this design explicitly forbids. Paying $400 for features we would then disable is backwards.
3. **Dawn is free, fast, and officially maintained.** It is an Online Store 2.0 theme, which means **JSON templates**: every page type (home, collection, product, page) is a configurable list of sections, so the prototype's modules map one-to-one onto custom sections we can reorder, show, or hide from the visual editor — the client gains a store they can rearrange without touching code.
4. **The prototype's code ports over.** The preview was built as plain HTML/CSS/JS precisely so this step is mechanical: HTML becomes Liquid sections and snippets, the stylesheet becomes theme assets, the gate/descent JavaScript (GSAP ScrollTrigger + Lenis) ships as deferred theme assets. No rewrite, no translation loss between "the thing the client approved" and "the thing that ships."
5. **The decision is reversible until launch.** Shopify lets a premium theme be installed and customized free of charge — payment is only due if we publish it. If the Dawn build hits an unforeseen wall, Prestige remains a fallback that costs nothing to evaluate.

**Working name in the theme library:** `PabePabe 2026 — Knob Door`.

---

## 3. Feature-to-build map

How each approved prototype feature becomes a Shopify reality. Complexity: **S** = settings or a small snippet, no new template system · **M** = one custom section/template plus wiring · **L** = a custom multi-part system with its own JavaScript lifecycle.

| Prototype feature | Shopify implementation | Complexity |
|---|---|---|
| **Knob Door gate** | Custom section on the homepage template (`index.json`); the prototype's pre-paint decision script ports verbatim into the theme head (returning-visitor memory via localStorage, deep-link bypass, reduced-motion path). Knob macro photo already exists in the KNOB mini asset set. | **L** |
| **Descent parallax** | Custom section: five parallax layers + ground plane, GSAP ScrollTrigger + Lenis shipped as theme assets, `scrub: 1.2`, transforms/opacity only. Floating cutouts masked from existing sweep packshots. Mobile gets the art direction's §7.7 fallback: three static chapters, no pinned scroll. | **L** |
| **Mega menu** | Custom header section reading Shopify Navigation menus restructured by series (KNOB / Sound Objects / Rainboot / Socket); menu tile images stored as collection metafields. | **M** |
| **Hover swap (packshot → on-body)** | Product-card snippet swaps to the product's second media item (or an explicit `hover_image` metafield) on hover — 200ms, the only animation allowed on a card. Works sitewide on day one via the interim second image (§5). | **S** |
| **Quick view** | Custom modal snippet on the card; pulls product data from Shopify's product JSON endpoint and reuses the PDP variant-picker markup. | **M** |
| **Cart drawer** | Dawn's native drawer cart, styled to spec, plus a cross-sell block (Shopify's product-recommendations API — EarPod minis as the add-on) and the express payment buttons the store already has. | **M** |
| **Filters** | Shopify's free first-party **Search & Discovery** app provides series/colour/price/availability filters; collection template renders them to the Camperlab-grid spec. | **S** |
| **Search overlay** | Dawn's built-in predictive search (instant results with thumbnails) restyled as the full-screen overlay; placeholder and no-results copy from COPY-DECK §8. | **S–M** |
| **Sticky add-to-cart** | Custom PDP snippet, mobile-first: appears when the main buy button scrolls out of view. | **S** |
| **Art Stories page** | Dedicated page template + an "Art Story" **metaobject** (number, label, title, two paragraphs, image, link) so entries are editable content, not code. Entries 01–04 are already written in COPY-DECK §9. | **M** |
| **Favicon** | Theme settings upload; assets already produced for the prototype. | **S** |
| **Badges (New / Sold out / Preorder)** | `Sold out` is automatic from inventory; `New` from a tag or date window; `Preorder` from a variant metafield carrying the ship window, formatted per COPY-DECK §8 (`Black — Preorder · ships late October`). | **S** |
| Announcement bar | Dawn section; the three-message rotation from COPY-DECK §1 replaces the triple-apology bar. | **S** |
| Series banners / editorial modules | Custom sections (Rauschenberg combines, tilted banner type 2–4°) placed via the JSON template; copy from COPY-DECK §2. | **M** |
| PDP accordions (Details / Materials & Care / Shipping & Returns) | Metafield-driven collapsible rows; content templates already written in COPY-DECK §4.2–4.3. | **S** |
| Related products | Dawn's native recommendations section, styled to the grid. | **S** |
| Footer | Deep Night ground, four columns per COPY-DECK §7.2, one Mucha hairline, `© 2026`. | **S** |

**The honest summary of this table:** two L items (the gate and the descent — the art piece), a handful of M items, and everything else is configuration. The build risk lives exactly where the design value lives, and nowhere else.

---

## 4. Data cleanup runbook (P0)

From the audit's P0 list. **These items are liabilities on the live store today** and are fixed directly in admin as soon as collaborator access is granted — they do not wait for the new theme. Ordered by risk. Each is a small, reversible edit.

### Phase A — same-day fixes (live store)

- [ ] **1. SINGLE RAINBOOT at $0.** Products → SINGLE RAINBOOT: correct the price or unpublish. Recommendation: **unpublish until reshot** — 4 of its 10 images are 400px Taobao reseller photos, a brand risk on a live store (PHOTOGRAPHY-BRIEF §2). One product, one decision, minutes.
- [ ] **2. Retire stale pages and collections.** Unpublish `discount-2023-april`, `2023-april-sale`, `year-end-sale-2023`, `ss21-rafter` (collections) and `ss21-campaign` (page). **Before unpublishing**, add 301 redirects (Online Store → Navigation → URL Redirects): sale collections → `/collections/all`; `ss21-campaign` → `/pages/about` (repoint to Art Stories once live).
- [ ] **3. Fix the typo'd collection URL.** On `collection-07-sound-pratice`: Edit website SEO → change handle to `collection-07-sound-practice` → tick "Create a URL redirect." Shopify generates the 301 automatically.
- [ ] **4. Variant and naming cleanup.** Rename variants to the COPY-DECK §8 format (`[Colour] — Preorder · ships [window]` — never "not available now"); hide sold-out preorder variants; standardize product-name capitalization (one KNOB convention across `KNOB bag LARGE` / `Knob Script Large` / `KNOB mini`).
- [ ] **5. Copy fixes.** Newsletter line → COPY-DECK §2.5 ("The Mailing List"); About page → full rewrite ready in §5 (fixes "daily life and object" among everything else); remove the stale "Go mini with summer outfits!" line; announcement bar → the three-message rotation in §1.
- [ ] **6. Footer © 2025 → 2026.** Fix on the live Boundless theme now (one line); permanent in the new theme.

### Phase B — SEO & trust (runs in parallel with the theme build)

- [ ] **7. SEO titles and meta descriptions.** Homepage title/description are already written (in the prototype's `<head>`: "PabePabe — Functional Surrealism | Sculptural Leather Objects" + description); then all 24 products, the surviving collections, and all pages. Set a proper OG image while there.
- [ ] **8. Alt text on all imagery.** Sweep every product image; pair with re-uploads as photography phases land so new assets arrive with alt text from day one.
- [ ] **9. Create Shipping, Returns and FAQ pages.** Copy exists in COPY-DECK §4.3 (Shipping & Returns) and can be expanded into the FAQ from the same source. **Client must confirm the bracketed operational values** — dispatch window, delivery estimates, returns email, preorder/sale-item policy — before publish. Link all three in the footer.
- [ ] **10. Fix currency display.** Settings → Markets: set price rounding so geo-converted prices stop rendering as `$372.14` / `€279,03` artifacts.
- [ ] **11. Chat widget decision.** Restyle, replace with Shopify Inbox (free), or remove — the current unstyled widget undermines the template feel we're eliminating.

---

## 5. Content dependencies — photography

Per PHOTOGRAPHY-BRIEF: **8 SKUs ready · 13 need on-body frames · 3 need a full reshoot.** The plan is built so photography never blocks launch.

### Launches on day one, no new photos required

- **The gate** — the door's knob is the actual KNOB hardware macro, and usable macro frames already exist in the KNOB mini set.
- **The descent** — floating cutouts are masked from existing sweep packshots (ART-DIRECTION §6.2); the current exhibition (KNOB) has the strongest packshot coverage in the catalog.
- **Mega menu, cart drawer, filters, search, sticky ATC, Art Stories, badges, favicon, all P0 cleanup** — code, configuration, and existing campaign imagery.
- **True packshot → on-body hover on the 8 ready SKUs** (KNOB Small, KNOB Large, Horn, Lyre, Ocarina, Shaker, Socket Boston L + S) — the 2023/2024 campaign assets are on-standard now; re-crop to 4:5 and ship.
- **Hover everywhere else via the interim state** (PHOTOGRAPHY-BRIEF §5.2): a consistent 45° packshot or styled flat-lay as every other card's second image. The interaction works sitewide from day one; cards upgrade to true on-body as each SKU is shot. What we refuse to ship is the current random mixing.

### Waits for photography (upgrades after launch, no rebuild needed)

| Waiting on | What it unlocks |
|---|---|
| **Phase 1 shoot** — 7 KNOB SKUs + Flute SOFT, one model, one sweep (~70 final frames) | True on-body hover on the commercially important grid positions; KNOB PDP scale frames |
| **Phase 2 reshoots** — SINGLE RAINBOOT, Socket, On-Off | SINGLE RAINBOOT relisting (it stays unpublished until then); Socket/On-Off imagery above the 580px floor |
| **Phase 3 on-body** — remaining 8 SKUs | Full-grid true hover |
| Hi-res packshots for the 10 SKUs with nothing wider than 1000px | PDP zoom on those products |

**The critical path is the camera, not the code.** Every photographic gap has a designed interim state, so the site ships complete and gets better as shoots land. Also adopted from the brief: the `pabepabe_[series]_[sku]_[colorway]_[shot]_[angle].jpg` filename convention applies to every upload from day one, so the library never again needs a forensic audit.

---

## 6. Rollout sequence

A sequence, not a schedule — each step gates the next, and the client approves at step 5 before anything the public can see changes.

1. **Access + backup.** Collaborator access granted (§1.1); live theme duplicated as `Boundless — LIVE BACKUP (do not edit)`.
2. **Track A — P0 cleanup on the live store** (§4). Starts immediately, independent of the redesign.
3. **Track B — build the new theme.** Add Dawn to the theme library (unpublished), rename `PabePabe 2026 — Knob Door`, and build: port the prototype into sections and JSON templates, configure navigation/metafields/Search & Discovery, load copy from COPY-DECK and imagery per §5.
4. **Preview link to the client.** Shopify generates a shareable preview link for the unpublished theme — the client clicks through the real store (real products, real cart) on phone and desktop. Nothing public changes.
5. **Revisions.** Feedback rounds happen against the preview link until the client approves.
6. **Pre-publish checklist.** Redirects live and tested · analytics snippets ready · alt text swept · policies created and linked · `© 2026` · performance budgets verified (§7).
7. **Publish.** One click in Themes. The new design is live instantly.
8. **Post-launch watch** (§8).

### Why there is no downtime — in plain language

A Shopify store is the products, the cart, the checkout, the domain, and the customer accounts — plus a **theme**, which is only the design layer wrapped around them. Publishing a theme swaps the wrapping and nothing else. The domain never moves, the checkout never closes, no product or order is touched, and there is no "migration" moment where the shop is offline. The change is instant in both directions: if anything misbehaves after publish, the Boundless backup is still sitting in the theme library and can be **republished in one click** while we fix forward. The worst case is a few minutes of the old design, not a broken store.

---

## 7. Risks & honest constraints

**Gate/descent performance on mobile — the one real technical risk.**
The art direction sets hard budgets and they are treated as launch criteria, not aspirations: **LCP ≤ 2.5s · INP ≤ 200ms · CLS ≤ 0.1 · gate interactive within 1.5s of first paint · total gate passage ≤ 5s.** The mitigations are already designed in: transforms-and-opacity-only animation, statically rendered hero, everything below the fold lazy-loaded, images served as WebP from Shopify's CDN, and the mobile translation that *compresses rather than ports* — three static chapters or one muted ≤6s loop, no pinned scroll scenes, halved durations, tested on a mid-tier Android rather than a flagship. If a budget can't be met on real devices, the design degrades gracefully to its reduced-motion states — the shop is never held hostage by the sky.

**The gate adds one gesture for first-time visitors — acknowledged.**
That is the concept, and the safeguards are specified: an always-visible "Enter the Gallery" control, ESC to bypass, returning visitors remembered for 30 days, deep links arriving with the door open, and crawlers never blocked (the gate is an overlay, never a wall). First impressions get theatre; everything after the first visit is a fast, ordinary, excellent shop.

**App costs: target $0/month.**
Filters and predictive search come from Shopify's free first-party Search & Discovery app; chat, if kept, is Shopify Inbox (free). Reviews are **not** in the launch scope (Shopify's own reviews app was retired in 2024; if reviews are wanted later, Judge.me has a capable free tier). Avoiding the premium theme saves ~$400. Every third-party app injects JavaScript into every page — app discipline is part of the performance budget, so nothing is installed without a reason.

**Deliberately de-scoped for launch** (the audit's P2 list — good ideas, none of which sell a bag today):
journal/news revival · the full numbered-collection archive (Art Stories carries the archive function at launch) · TikTok/Xiaohongshu integration · 3D/AR "view in your space" · a dedicated stockists page (the homepage stockist strip from COPY-DECK §2.6 stays). These are sequenced *after* launch deliberately: launch sooner, measure, extend.

**Checkout stays Shopify-standard.**
On the store's current plan, checkout styling is limited to Shopify's supported branding options. This happens to align exactly with the art direction — cart and checkout are designated zero-intensity zones — so it is a constraint that costs the design nothing.

**Photography is the critical path.**
If the Phase 1 shoot slips, launch does not — the interim hover state ships — but the full effect of the grid waits on the camera. That is the dependency to protect.

---

## 8. Post-launch

1. **Analytics — starting from zero.** No GA4, GTM, or Meta pixel is detectable on the current site, so nothing is migrated and nothing is lost; measurement begins at launch. Install GA4 via Shopify's Google & YouTube channel and the Meta pixel via the Facebook & Instagram channel on publish day, so the new site's baseline is clean from the first session.
2. **Google Search Console.** Verify the property, submit the auto-generated `sitemap.xml`, and watch the coverage report as Google re-crawls the new templates.
3. **301 verification.** Crawl the full retired-URL list — the three 2023 sale pages, `ss21-rafter`, `ss21-campaign`, and `collection-07-sound-pratice` — and confirm each lands on its new destination. This is checked at publish and again inside the watch period.
4. **Two-week watch period.** For the first two weeks after publish: review analytics daily in week one (traffic, bounce, checkout starts — watching for anything the redesign surprised), monitor Search Console for crawl errors and 404s, re-test speed on real mid-tier devices against the §7 budgets, and fix small issues forward. The Boundless backup remains one click away throughout — and stays in the library permanently as the store's insurance policy.

---

## Appendix — plain-language glossary

- **Collaborator access** — a Shopify-approved way to grant a freelancer admin access to specific parts of the store, revocable at any time, without sharing a password.
- **Theme** — the design layer of the store. Products, orders, customers, domain and checkout exist independently of it.
- **Dawn** — Shopify's own free theme, actively maintained, and the clean baseline we build on.
- **Section / snippet** — reusable building blocks of a theme. Sections are client-editable in the visual editor; snippets are smaller includes.
- **JSON template (Online Store 2.0)** — a page defined as a list of sections, so pages can be rearranged visually without code.
- **Metafield / metaobject** — custom structured fields attached to products, collections, or pages (e.g. dimensions, series, an Art Story entry) — editable content, not code.
- **301 redirect** — a permanent forward from an old URL to a new one, preserving SEO value and preventing dead links.
- **Preview link** — a shareable URL that shows the unpublished theme running on the real store, visible only to people who have the link.
- **Publish** — the one-click action that makes a theme the live design of the store. Instant, and reversible by republishing the backup.
- **LCP / INP / CLS** — Google's Core Web Vitals: how fast the main content appears, how fast the page reacts to input, and how little it jumps around while loading.
