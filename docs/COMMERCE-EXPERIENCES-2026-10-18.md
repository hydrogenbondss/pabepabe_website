# Commerce Experience Proposal — Bag Try-On + Membership

**Date:** 18 October 2026  
**Status:** Recommendation for product/design review, not yet implemented.  
**Store architecture note:** this repo is a custom Vite storefront with a synced Shopify catalog snapshot, local cart state and a Shopify cart-checkout handoff. A Shopify App Store listing does not automatically mean its theme app block will work on this frontend; a compatible JavaScript/API integration must be verified.

## 1. Virtual bag try-on

### Recommendation

Add a clear **Try it on** action to compatible product-detail pages, near the product gallery—not buried in the footer and not competing with the primary Add to cart action. It should open an uncluttered modal on desktop and a full-screen sheet on mobile.

**Prioritise true-to-scale WebAR over generative photo editing.** A handbag's size, handle/strap drop, body proportions and hardware are the product. A generated image that subtly changes the bag is a poor fit for PabePabe's source-accuracy standards.

### The proposed visitor flow

1. Customer opens a product page and selects a shoppable variant.
2. They tap **Try it on**; only then do we ask for camera permission.
3. They position the camera or use a supported still-image path. The actual, approved 3D model is placed at a measured scale near the shoulder/hand and tracks the view.
4. Controls allow simple position/scale reset and returning to the product page without losing the selected variant.
5. The modal says clearly: “Visual preview. For exact dimensions and capacity, see product details.” It does not claim to predict what fits inside or guarantee fit.

Include **Use a photo instead** only if the chosen vendor supports it reliably and the privacy/retention terms are acceptable. Do not upload a person's image without a clear action and explanation, do not save it to their account by default, and provide an obvious close/reset control. Camera denial must not block browsing or checkout.

### Pilot scope

Start with one or two high-interest, currently shoppable bags that have stable, approved source photography and confirmed dimensions. The new, unreleased Script Long Mini may be used for internal creative prototyping, but must not appear as a purchasable product until the brand confirms its launch and Shopify product/variant truth.

The public PB14 album contains 800 px web exports. Those are not enough by themselves to make a faithful, true-to-scale production 3D asset. For each pilot bag, obtain a high-resolution set of front, back, sides, base, top/interior, handle/strap and hardware views, plus confirmed physical dimensions. Build or commission an approved model from the actual object. Keep the model faithful to each supported colorway/material.

### Vendor to evaluate first: WEARFITS Bags AR

WEARFITS currently advertises a Shopify/web integration for bags, true-to-scale WebAR, support for multiple bag types, and pricing from €49/month. Its own documentation says each model/color/material may require a separate 3D asset and that AR does not replace dimension/capacity notes:
- https://wearfits.com/product/bags
- https://wearfits.com/pages/handbag-ar/

Treat those as vendor claims, not validation. Before subscribing, verify on a test product: mobile Safari and Android support, camera tracking on shoulder/hand, color/material fidelity, loading impact, language/localisation, analytics, consent and image retention, cancellation/data-export, and the exact monthly + asset-production cost. Confirm integration with this repo's custom Vite storefront, not just a standard Shopify theme.

AI photo try-on APIs exist—for example, Perfect Corp documents an AI Bag Virtual Try-On endpoint—but they are a separate, more interpretive path:
- https://docs.perfectcorp.com/reference/ai_bag/section/overview

Do not use a generated photo as the default “fit truth” unless it proves source-faithful across representative bags and body types. If explored later, label it as an illustrative styling preview and compare output against source geometry. Avoid generated results that alter the shopper's body or bag shape.

### Success criteria

Measure try-on starts, successful placements, add-to-cart conversion for enabled SKUs, downstream checkout conversion, page performance, camera-denial rate, and qualitative feedback. The pilot is worth expanding only if customers can recognise the real product and it helps them judge scale. Keep normal gallery/on-body photography and dimensions available for everyone.

## 2. Membership tiers

### Recommendation: Visitor → Collector → Keeper

Launch this as a **free, earned membership**, not a paid monthly subscription. PabePabe is an art/design objects brand with relatively high-priced bags and irregular purchase cycles; access, previews, service and a feeling of belonging to a living collection fit the brand better than a constant discount/points treadmill.

These thresholds are initial hypotheses, not a statement about existing customer economics. Validate them against the store's average order value, gross margin, return rate and repeat-purchase distribution before launch.

| Tier | Entry rule (proposed) | Benefits to test |
|---|---|---|
| **Visitor** | Free account / opt-in | Save objects, wishlist, purchase history, drop notifications, access to Art Stories, and the same basic Try it on feature available to all shoppers. |
| **Collector** | HK$3,000 net fulfilled spend in a rolling 12 months | 24-hour early access to selected drops, collector notes / material stories, invitation to previews, and a member profile showing owned/collected objects. |
| **Keeper** | HK$8,000 net fulfilled spend in a rolling 12 months | 48-hour early access, priority reservation windows for selected limited runs, invitation to small in-store previews, and a yearly care/repair consultation if the brand can operationally support it. |

**Why these names:** Visitor borrows the exhibition experience; Collector makes the product's object/design value explicit; Keeper suggests long-term care and collecting rather than transactional VIP status. These names are a proposal, not confirmed brand copy.

### Economics and operating rules

- Count paid, fulfilled, non-refunded product spend; exclude shipping, tax/duties, canceled orders and returned items. State currency and tier period clearly.
- Recalculate a rolling 12-month tier on a reliable order source, not client-side local storage. A tier should not be awarded on an abandoned checkout or an unreconciled catalog snapshot.
- Benefits should be primarily access and service. Avoid blanket 10–20% discounts, perpetual sale pressure or benefits that require a large operational team.
- Do not promise free shipping, complimentary repairs, reserved inventory or in-store appointments until operations confirms the cost and can honour them.
- No paid membership fee, points exchange rate or recurring billing at launch. First establish whether repeat purchase and membership engagement justify that complexity.

### Technical approach

This storefront is custom-built. Evaluate a Shopify-compatible loyalty provider—Smile.io is one candidate because it advertises points, referrals and VIP tiers on Shopify—but confirm that its customer-account, order-sync and storefront components work with this repo's architecture before selection:
- https://apps.shopify.com/smile-io

Do not build a homemade loyalty ledger in local storage. Customer identity, order value, tier status, refunds and earned benefits must be reconciled server-side against the canonical Shopify order/customer record. Display the current tier in account UI and on a membership page; don't put membership UI into the immersive entrance.

## 3. Sequencing

1. Lock the restored spatial journey and source assets first; never let prototype membership/try-on UI displace it.
2. Confirm whether an approved true-scale model and product dimensions exist for a shoppable pilot bag.
3. Run a WEARFITS technical/cost test before committing to a paid plan or producing 3D assets.
4. Validate the membership thresholds against real order economics and confirm fulfilment capacity for each perk.
5. Integrate features as progressive enhancements: product page remains useful when camera, vendor service, network or membership login is unavailable.

No vendor has been contacted, no plan has been purchased, no product model has been commissioned and no paid service has been activated by this proposal.
