# Client handoff — what PabePabe must do before (and after) launch

Everything the site needs from the brand, in one place. Ordered by urgency. Each item says *who* can do it (usually: whoever runs the Shopify admin) and *why*. Written 2026-11-21; the evidence behind every store fact is in [OPEN-DECISIONS.md](OPEN-DECISIONS.md) ("Live-store verification — 21 November 2026").

---

## 1. Before launch — blocking

### 1.1 Tell us the real shipping threshold
The cart shows "free shipping over HK$1,500" (`freeShippingThresholdCents` in `src/data/site.js`, marked `confirm` from day one). If the store's actual free-shipping rate differs, send the correct amount (and whether it applies worldwide or HK-only) — it is a one-line change.

### 1.2 Confirm the canonical domain
The site is built for **pabepabe.com**; the store lives at **pabepabeofficial.com**. `pabepabe.com` currently resolves to nothing public. Decide:
- **Option A (assumed):** PabePabe points `pabepabe.com` at the new site (Vercel). Nothing in the code changes.
- **Option B:** the site launches on another domain — we change one constant (`SITE.url` in `src/data/site.js`) and every canonical/OG URL follows.
Until this is decided, `public/robots.txt` deliberately ships without a sitemap line.

### 1.3 Re-sync the catalogue on launch day — mandatory
The site reads a snapshot of the Shopify catalogue (prices, variants, availability). The merchant edits the store frequently — variants were renamed, deleted and recreated *during* our 21 Nov verification. **Run `npm run sync:catalog` and merge the resulting PR on launch day, every launch day.** A nightly GitHub Actions workflow (`catalog-sync.yml`) already does this automatically — make sure it is enabled on `main` and its PRs get merged (the snapshot on this branch was 33 days old, so it has not been running or its PRs were not merged).

### 1.4 Legal entity name
The privacy policy and terms name **PabePabe (Hong Kong) Limited**, G/F 62B Staunton Street, Central, Hong Kong, info@pabepabeofficial.com. Confirm this is the exact registered entity name for contracts. The policies already cover HK PDPO and EU/UK GDPR wording, including the 14-day distance-selling withdrawal right and its made-to-order exemption.

---

## 2. Store-side copy to fix in Shopify (visible to customers today)

These live on pabepabeofficial.com, not in this repository — we cannot change them:

- **KNOB Script Bag Long** — PDP still says "Deliveries will commence after June, 20 2026". The bags are in stock; the banner is five months stale.
- **KNOB Script Bag Small** — stale preorder banner (May 30 / June 30 2026 dates).
- **KNOB Script Large** — description reads "SOLD PUT AT THE MOMET AND RESTOCK SOON" [sic], and the variant title "Black Leather (Preorder - delivery after 30 July)" is a past date while still purchasable.
- **KNOB Bag Small / Large** — magnetic-closure vs lock disclaimer copy needs a read-through.
- **Xiaohongshu (RED) handle** — the site's footer links Instagram and Facebook (confirmed from the store footer 21 Nov). Xiaohongshu is not linked anywhere public; send the handle and we add it.

---

## 3. Merchandising decisions

- **FALL26 gap:** `knob-mini-fall26-winter-limited-edition` (Brown / Burgundy Ostrich, preorder, delivery 7 Dec 2026, created 16 Nov) exists in the store but not yet in the site catalogue. The launch-day re-sync (1.3) pulls in the facts; the editorial entry (name, description, series/collection placement) is a brand decision — send the copy or approve ours.
- **knob-mini variant structure changed in store** (ids rotated 16 Nov). Only the verified Black id was hand-patched; the launch-day re-sync resolves the rest automatically.
- **Sold-out objects are now showcased, not hidden** (requested 21 Nov): every object stays on the grid with a Sold out state, and its product page offers an email field — "Sold out — leave an email and the list will reach you when this object returns." This includes muyu-aka-wooden-fish (sold out in all colours) and any future sellouts. If the brand would rather hide specific sold-out objects, that is a one-line data change per object.
- **Restock emails:** the signup goes into the *same Shopify customer list* as the newsletter, tagged `newsletter, restock-<product-handle>` — so the brand can see exactly which object each address is waiting for (Shopify admin → Customers → filter by tag) and email that segment with Shopify Email when stock returns. If you want *automatic* back-in-stock emails, install a back-in-stock app from the Shopify App Store; the tags our form adds remain compatible either way.
- **Scenario collection:** the site groups a few objects under an editorial "Scenario" collection that has no store equivalent. Kept deliberately, flagged for brand sign-off.
- **lap-harp-bag-mini** is made-to-order (2–3 weeks) — the site says so; keep store copy aligned.

---

## 4. After launch — routine

- **Merge the nightly catalog-sync PRs** (see 1.3). Prices and stock on the site are only as fresh as the last merged sync; the product pages say so honestly ("price and availability at checkout are the ones that count").
- **Unsubscribe hygiene:** newsletter and restock signups are Shopify customers tagged `newsletter`; every marketing email must keep the unsubscribe link (Shopify Email does this by default).
- **Testing note for developers:** the test suite refuses a snapshot older than 7 days (`CATALOG_MAX_AGE_DAYS`). If tests fail with a catalogue-age error, the fix is the re-sync, not a code change.
