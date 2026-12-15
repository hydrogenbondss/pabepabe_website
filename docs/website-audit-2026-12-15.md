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
