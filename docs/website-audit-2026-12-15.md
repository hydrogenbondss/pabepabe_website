# PabePabe storefront and photo try-on audit
**Date:** 15 December 2026  
**Scope:** Public storefront at `pabepabeofficial.com`, the `pabepabe_website` React/Vercel project, and the separately accessible PabePabe operations repository.

## Executive finding

The public customer-facing storefront is already a Shopify storefront. The React/Vite project in this repository is a separate preview/custom storefront; it is not the live Shopify theme and is not currently connected to Shopify commerce. Do not replace the working Shopify storefront with this preview just to add photo try-on.

The recommended integration is a Shopify product-page app block (or a Shopify app proxy-backed integration) that sends the product's Shopify CDN image and the shopper's explicitly consented photo to a private server-side image-generation service. Shopify remains the source of truth for products, variants, inventory, cart, checkout, payments and orders.

## Try-on changes in this branch

- Removed the continuous live-camera / MediaPipe / Three.js bag overlay from the product page.
- Removed the PB14 diagnostic model viewer and its review-only manifest.
- Replaced the product-page action with a photo workflow: take a photo, upload a photo, preview the selected image, explicitly consent, generate, review and save the returned image.
- Added server-side Vercel Function routes at `/api/try-on` and `/api/try-on-status`. The FASHN API key is never placed in browser code. The request uses the FASHN Try-On Max endpoint with base64 input/output to reduce retention of customer photos.
- Updated the preview privacy and terms copy to disclose third-party processing and explain that an AI try-on is illustrative, not a precise fit or product-detail guarantee.

**Not enabled:** The API deliberately returns a clear unavailable response until `PHOTO_TRYON_ENABLED=true` and a server-only `FASHN_API_KEY` are configured. No FASHN key or credits were present in the checked Vercel project environment. The preview deployment is SSO-protected, so it is not a public Shopify-facing API host. Do not enable a public generation endpoint until production hosting, abuse protection/rate limiting and the Shopify integration are in place.

## Commerce audit of the React preview

| Area | Current implementation | Required action |
| --- | --- | --- |
| Product catalog | Hard-coded in `src/data/officialProducts.ts` | Do not treat as live Shopify inventory. If this React app remains in use, map products and variants to Shopify Storefront API data. |
| Shopify adapter | `fetchLiveShopifyInventory` returns the fallback catalog; there is no live sync | Replace with a real Storefront API integration or remove the unused adapter. |
| Cart | React state plus browser local storage | Not a Shopify cart. Use Shopify cart lines / cart permalink or Storefront API cart. |
| Checkout and orders | The drawer creates a local preview reference and clears the local cart | Not a payment, checkout or order submission. Route customers to Shopify checkout. |
| Payment marks | Static payment logos are rendered in the preview | Only show methods actually enabled in Shopify checkout. |
| Inventory / variants | Static values inside the local catalog | Shopify must be authoritative for availability, variant IDs and price. |
| Multi-currency | Hard-coded HKD conversion rates | Use Shopify Markets / presentment prices, not static FX estimates, for checkout-facing prices. |
| Restock alerts | Stored in local storage; no backend email or Shopify flow | Connect to Shopify inventory notifications or a real email/CRM workflow. |
| Privacy / terms | Preview-only wording and policies | The live Shopify policy pages must also disclose photo processing, the AI provider, retention and limitations before the feature launches. |
| SEO / structured data | Generated from the local catalog | Use Shopify product data, canonical product URLs, actual availability and actual prices. |
| Content and navigation | Separate React implementation | Keep product, collection, story, about, contact and policy content aligned with the live Shopify theme. |

## Recommended Shopify architecture

1. Keep the current Shopify theme and store data as the production storefront.
2. Add a "Try on with a photo" app block to the Shopify product template. It reads the selected product image and variant from Shopify.
3. Put the FASHN credential on a server only. The Shopify app proxy or a dedicated public backend forwards the request, validates the store origin and applies abuse controls.
4. Return a temporary generated image to the shopper's current page session. Do not put customer photos or generated images into Shopify product media, customer profiles, order notes or analytics by default.
5. Add consent and a concise privacy explanation beside the photo action. Update the live Shopify privacy policy and terms before enabling the block.

## Product-image preparation

The model needs clean, public product photography for each supported variant. Curate one primary input per colourway: the complete bag in frame, accurate colour and hardware, high enough resolution, a clean uncluttered background, and no other person or bag in the photo. Do not use an existing model/lifestyle photo as the product input. Test every silhouette and carry type separately; bag details can be altered by generative models.

## Launch gates

- Run a controlled image-quality test on representative PabePabe bags, including KNOB, Flute Boston and sculptural/object bags. Human-review hardware, grain, silhouette, straps and carry placement.
- Confirm FASHN's current model lifecycle and commercial terms; the Try-On Max endpoint is marked Preview in its documentation.
- Add server-side rate limiting / usage caps and abuse protection before enabling paid generation.
- Use a publicly reachable backend or Shopify app proxy; the present preview deployment requires Vercel SSO and is not suitable for public storefront traffic.
- Verify Shopify theme app-block placement, mobile camera permissions, image upload, file-size limits, keyboard/screen-reader access, errors and a no-camera fallback.
- Update the live Shopify privacy, AI-preview disclosure, terms and customer support guidance. The React preview's legal copy does not change the production Shopify policies.

## Scope boundary

Changes in this branch affect only the React preview project. They do not change the live Shopify theme, product data, checkout, orders or live policy pages. The live Shopify theme is not present in this repository, and the connected GitHub repositories inspected do not include a Shopify theme/app-extension project.


## Public Shopify storefront audit (15 December 2026)

Reviewed the public home page, product collection, About Us page, one representative product page, and the shipping policy.

### Fix before adding photo try-on

- **Stale preorder promise:** the KNOB mini (FALL26 Winter limited edition) product page still says “Preordering, delivery date 7th of December, 2026”. That date has passed. Confirm whether orders have shipped, then replace the text with the actual current fulfilment status/date or remove the outdated promise.
- **Shipping expectations are too vague:** the site-wide notice says delivery times may be longer due to stock instability, but gives no range or explanation. The published Shipping policy only asks for an English address and a deliverable email, then explains import taxes. Add current processing time, dispatch estimate, delivery estimate by region, shipping charges/free-shipping thresholds if any, tracking, preorder handling, customs responsibility and who to contact when a parcel is delayed.
- **Returns/exchanges and privacy need a live check:** the public policy URLs for refund and privacy/terms were not readable in the audit browser. Verify the actual Shopify policy pages in Admin before adding photo uploads. Do not assume the updated React preview policy is applied to Shopify.
- **Newsletter copy needs editing:** the homepage currently says “Want to get closely to our Promotions, new products and sales? Directly to your inbox :D”. Rewrite this to fluent brand-appropriate English and check the actual opt-in message/consent text.
- **About Us copy needs a copy-edit:** the English paragraph has visible punctuation/spacing and grammar issues (“object , we create design…”). Keep the bilingual meaning and PabePabe's own tone, but edit the English with care rather than replacing it with generic brand language.
- **Product information should be standardised:** the audited KNOB mini page gives height, width, depth, top-handle and detachable-strap measurements, which is useful. Confirm every product page has the same structured set where applicable: dimensions, handle drop, detachable strap range, materials, lining, closure/hardware, what fits, care and colour/material variation. Clearly distinguish model measurements from physical product measurements.
- **Variant source photos need preparation:** for AI try-on, each supported colour/material variant needs one approved product-only image that accurately shows the selected bag. A general lifestyle/model photo or another colourway must not be silently substituted.
- **Homepage and collection alignment:** the home page features a subset of the catalogue while the collection lists a broader range. Review featured products, sold-out/preorder status, price and collection ordering together so promotional placements match current stock and availability.
- **Contact form data:** the About Us form asks for a phone number. Confirm whether it is truly necessary; make it optional or remove it if email is sufficient, and ensure the live privacy notice explains its use.

### What looked in place

- The public store has a conventional product collection, product pages with variant selection and HKD pricing, a native Add to cart action, and Shopify shipping information at checkout.
- The audited KNOB mini page already shows useful physical dimensions and strap lengths.
- The home page displays the SOHO shop address and published opening hours; confirm these remain accurate before promoting store visits.

### Updated priority order

1. Correct the past-dated preorder line and clarify delivery expectations.
2. Verify and improve live Shopify refund, privacy and terms pages.
3. Curate per-variant product-only try-on input images and pilot one suitable bag.
4. Build the Shopify theme app block and server-side app-proxy/backend integration.
5. Complete consent, provider retention, generation limits/rate limiting and output disclaimers before launch.
6. Standardise PDP measurements/material/care information and proofread the English copy.
7. Improve React preview performance and complete its Shopify commerce integration only if the custom React storefront is still intended to replace the native Shopify theme.


### Photo try-on pilot product correction

The earlier React-only asset was named Flute Boston, but the current public Shopify product catalogue reviewed on 15 December 2026 does not list a Flute Boston product. The live listing is **Flute SOFT bag**. Its product page lists a 34 × 15.5 × 13 cm body, 25 cm handle and ox leather (with lamp leather for Brown). This is a better first pilot candidate, subject to confirming every variant has a matching product-only source image and confirming any missing strap/drop specifications.

### Additional live-store consistency findings

- **KNOB bag SMALL price mismatch:** the homepage lists HK$1,980, while the product page reviewed on 15 December 2026 shows HK$2,420. Confirm the intended price in Shopify Admin and make the homepage price dynamic rather than separately typed.
- **KNOB bag SMALL version imagery:** the product description says the new version uses a magnetic closure rather than the lock shown in the product page imagery. Replace outdated photos or clearly distinguish the previous version.
- **Store opening-hours mismatch:** the homepage lists Tuesday–Sunday, 14:00–19:00. The contact page lists Tuesday–Friday, 13:00–19:00 and weekends, 12:00–20:00 (Monday closed). Confirm the authoritative hours and align both pages.
- **Contact form data:** the About Us form requires name, email, phone number and message. Confirm whether phone is necessary for enquiries; remove it or make it optional if email is enough.


## Shopify implementation progress

A Shopify theme app extension scaffold is now in this branch under `shopify-app/`. The product-page app block uses selected-variant Shopify media and provides camera capture, photo upload, explicit generation consent, result preview and a save-image action. The backend is exposed through Shopify App Proxy routes under `api/proxy/`.

The App Proxy backend verifies Shopify's SHA-256 HMAC signature, checks the configured store domain and path, rejects stale/replayed requests, validates Shopify CDN product images, and requires Upstash-based request limits before calling FASHN. The older unsigned direct generation routes have been removed. The separate React/Vercel preview is explicitly marked as a non-generating design preview.

**Not installed or live:** No Shopify Dev Dashboard Client ID/secret, public non-SSO backend hostname, FASHN API key or Upstash Redis credentials are configured. The extension has not been deployed to Shopify or added to a published theme. The current Vercel preview project is SSO-protected and is not an acceptable public App Proxy backend. No live product, price, order, policy or theme settings have been edited.

See `shopify-app/README.md` for the deployment checklist and `shopify-app/docs/live-storefront-copy-review-2026-12-15.md` for ready-to-review copy and policy updates.
