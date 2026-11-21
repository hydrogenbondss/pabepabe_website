# Open decisions and external dependencies

> **CREATIVE LOCK — 19 OCTOBER 2026.** This file is historical/reference material, not the active source of truth. Follow the root [PABEPABE_CREATIVE_ROADMAP.md](../PABEPABE_CREATIVE_ROADMAP.md) for the approved four-scene campaign, product assignments, door direction, transitions and execution gates. It supersedes conflicting details below, including the old five-scene/On-Off plan, the flying-Mini route and “The Same Knob, Two Jobs” hard-cut entrance. Do not use this file to reopen or override those decisions.


Items below are not approvals. The phase roadmap determines when each decision must be settled.

## Creative / production

1. **Entrance concept** — The Same Knob, Two Jobs is the lead for storyboard/asset planning. No final image is approved; follow ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md.
2. **Target KNOB product source truth** — working choice is **KNOB Script Bag Long, Black + Canvas** (https://pabepabeofficial.com/products/knob-script-bag-long). Confirm its exact Shopify variant, current purchasability, price/inventory and approved product photography. The indexed page shows HK$2,500 but retains a pre-order message dated 20 June 2026, so verify the live variant before publishing. Do not infer “Long Mini” or silently substitute KNOB Mini.
3. **Door / setting photography** — create a deliberate door-and-setting photograph that suits the current storyboard; old door, jamb and impossible-perspective plates remain unapproved/rejected. Plan desktop and portrait compositions separately.
4. **KNOB hardware match** — the current 98×98 crop is provisional. Capture a source-accurate macro at 2048px or more on the long edge and a matching view of the same verified hardware design on the ordinary door. No generation or upscale substitute.
5. **Campaign film** — real 18–24 second human/editorial campaign footage is missing. Do not point the film slot at the website walkthrough MP4.
6. **Film entry and exit frames** — choose the transition from real first/last frames after they exist; do not commit the experience to a placeholder-based match cut.
7. **Launch without the final film** — decide explicitly whether to delay launch or remove/collapse the film beat. Never ship a fake campaign and call the act complete.
8. **Notable products** — current provisional candidates are in the merchandising data; keep the set genuinely curated and capped at five. Confirm exact SKUs and whether this remains manually curated or moves to a Shopify metafield.
9. **Sound** — default silent, with no autoplay audio unless explicitly approved.

## Catalog, operations and domain

10. Confirm any uncertain series/collection mapping in the Shopify catalog before launch.
11. Verify source quality and licensing for all product/body photography; reshoot if the only available image is reseller imagery.
12. Confirm Instagram and Xiaohongshu handles before linking them.
13. Confirm returns window, dispatch times and shipping policy against current business facts.
14. **Canonical domain** — repository docs currently refer to pabepabe.com while Shopify is on pabepabeofficial.com. Verify the canonical storefront, redirects, canonical/SEO URLs and checkout handoff. → Site side resolved 2026-11-21: `SITE.url` is the single source every canonical/OG URL derives from; the decision itself is with the client — see [CLIENT-HANDOFF.md](CLIENT-HANDOFF.md) 1.2.
15. **Release branch** — reconcile the candidate branch with the six commits present on cursor/pabepabe-production-2ab4 but absent from cursor/s-tier-pabepabe before production deployment. → Reconciled 2026-11-21 in [BRANCH-RECONCILIATION.md](BRANCH-RECONCILIATION.md): all six are docs-only; cherry-pick the two added files at merge time, the four edits are superseded by the 19 Oct lock.

## Technical decisions already made

- Preserve the one-camera/reversible journey implementation where behavior and visual QA justify it.
- Keep a direct skip-to-shop and avoid forcing returning visitors through the cinematic sequence.
- Respect reduced motion, keyboard input and mobile composition.
- Do not use the rejected door-open clip if it morphs the product between shapes.
- Do not promote any plate marked pending/rejected in the asset-approval checklist.

## Live-store verification — 21 November 2026 (e-commerce finish line)

Evidence gathered by scraping the public Shopify storefront (pabepabeofficial.com). No admin access was used; every fact below is observable from the live store.

### Currency model (resolved)

- Store base currency is USD. HK-market prices derive at a fixed merchant-set internal rate of about 7.6844 (not the market FX rate).
- Unpinned API responses convert to the request IP's geolocated presentment currency (USD, DKK and a Latin-American currency observed across fetches). The sync script correctly pins HK via `country=HK&currency=HKD` query params plus `localization` / `cart_currency` cookies.
- The snapshot's HK prices are consistent with live prices for every product checked (e.g. KNOB Script Bag Long HK$2,500 / HK$3,220 to the cent).
- Consequence: never trust an unpinned fetch for pricing; `npm run sync:catalog` is the only valid price source.

### KNOB Script Bag Long (item 2 — verification part resolved)

- Live HK-market prices match the snapshot to the cent (HK$2,500 canvas / HK$3,220 leather).
- Availability matches the snapshot exactly: Black, Black + Ink Canvas, Coffee + Cream Canvas and Black + Canvas purchasable (4 of 6); Gray and Nubuck Brown unavailable.
- The PDP still carries a stale pre-order banner dated 20 June 2026 — store-side copy issue, flagged for the client below. The photography decisions in item 2 remain open.

### Confirm-marker resolutions (item 10 — partially resolved)

- **Series `furniture`** — RESOLVED. Store PDP copy reads "Collection 10 : Living/Room - Furniture Print Net bag". Marker removed.
- **Series `scenario`** — RESOLVED. "Scenario Tote" is the brand's own product name. Marker removed.
- **Collection `living-room` public name** — RESOLVED. Store PDP copy reads "Collection 10 : Living/Room - KNOB" (knob-bag-small, knob-bag-large) and "Collection 10 : Living/Room - Furniture Print Net bag". `named` flipped to true.
- **Collection `scenario`** — KEPT. Editorial construct with no store equivalent or contradiction; still needs brand sign-off.
- **flute-soft-bag collection** — REMAPPED sound-practice to living-room, marker KEPT. Evidence: Collection 07 Sound Practice has exactly 7 members (shaker, horn, lyre, ocarina, lap-harp-bag-mini, mini-kalimba, muyu-aka-wooden-fish); the store's current KNOB shop-collection (ss25-is-here) lists eight products, all KNOB-series; the flute sits in no store collection. Created 2026-01-15 in the same drop as knob-tote and the new knob-bag-small colours, so it belongs to the current-exhibition era, not Collection 07. Series stays `sound`.
- **scenario-tote** — series confirm removed (brand's own name); collection confirm kept with the scenario-collection decision.

### Snapshot availability patches (verified live 2026-11-21; syncedAt untouched)

- flute-soft-bag Black -> unavailable (sold out live; Suede Brown and Brown still available).
- mini-kalimba Black -> unavailable (only Brown available live).
- knob-tote Black and Black Canvas -> available (all three colours in stock live).
- knob-bag-large: Black -> available; variant 46348304547992 renamed Aged Brown -> "Dark chocolate" by the merchant (same variant id, new photo uploaded 2026-11-11) and made available — its `image` nulled because the old Aged Brown photo is the wrong colourway; the stale "BLACK ( PREORDER- Delivery after 15 Oct, 2026)" variant was deleted in store -> marked unavailable.
- knob-bag-small: preorder variant 49859809509528 (same id) retitled "Black leather ( Delivery after 30 th NOV, 2026)" and made available — still a FUTURE-dated preorder, so the site's preorder logic applies.
- knob-mini: the Black variant was deleted and recreated in store (new id 68024293032088, created 2026-11-16) — id patched; the "Smog blue - PREORDER - delivery after 7th Aug 2026" variant no longer exists -> marked unavailable. Other variant ids are UNVERIFIED and need a full re-sync.

Verified NO drift: knob-script-bag-long, knob-script-bag-small (only Gray), knob-script-large, shaker-bag, ocarina-bag, lap-harp-bag-mini, muyu-aka-wooden-fish (already all-unavailable).

### Coverage gaps and store-side issues for the client

- **NEW product not in our catalog**: knob-mini-fall26-winter-limited-edition (created 2026-11-16; Brown/Burgundy Ostrich; preorder, delivery 7 December 2026). Needs a re-sync plus an editorial overlay entry — merchandising decision, not made here.
- **knob-mini variant structure changed in store** (ids rotated, preorder twin deleted): a full `npm run sync:catalog` is required; only the verified Black id was patched.
- **Stale store PDP copy** (client to fix in Shopify): knob-script-bag-long banner "Deliveries will commence after June, 20 2026"; knob-script-bag-small banner (May 30 / June 30 2026); knob-script-large "SOLD PUT AT THE MOMET AND RESTOCK SOON" [sic] and variant title "Black Leather (Preorder - delivery after 30 July)" (past date, still purchasable); knob-bag-small/large magnetic-closure vs lock disclaimer.
- lap-harp-bag-mini is make-to-order (2-3 weeks) — the overlay already carries the lead time; keep PDP copy aligned.
- muyu-aka-wooden-fish is sold out in all colours; decide whether it stays visible (see also the planned sold-out showcase + restock-notify treatment).
- **The merchant was actively editing the store during verification** (timestamps advancing within the hour). Re-running `npm run sync:catalog` immediately before launch is MANDATORY.

### Caveats

- Sound Practice members 5-7 (lap-harp-bag-mini, mini-kalimba, muyu-aka-wooden-fish) are inferred from exact count arithmetic (4 confirmed members + these 3 sound-family products = the collection's stated 7); the collection API pages for those three could not be fetched directly. Their product-level facts above were verified from their own endpoints.
- Live prices were verified via currency-converted fetches (fixed internal rate of about 7.6844); HK-pinned values matched the snapshot to the cent wherever both were available.
