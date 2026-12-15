# PabePabe Photo Try-On — Shopify app scaffold

This folder is the Shopify theme-app-extension source for a client-owned Shopify store. The developer does not need to own a merchant store or connect a personal Shopify account. The client retains store/app ownership and authorises development access. See [CLIENT-ACCESS.md](./CLIENT-ACCESS.md) before setup. The storefront remains Shopify-native; this app adds a product-page block and uses Shopify's App Proxy for the secure request path.

## What is here

- `extensions/pabepabe-photo-tryon/blocks/photo-try-on.liquid`: product-page app block. It uses the actual selected Shopify variant and its featured image.
- `extensions/pabepabe-photo-tryon/assets/photo-try-on.js`: browser-side camera capture, file upload, consent, preview and generation UI.
- `extensions/pabepabe-photo-tryon/assets/photo-try-on.css`: responsive modal styling.
- `../api/proxy/try-on.ts` and `../api/proxy/status.ts`: Vercel Node Functions reached through the Shopify App Proxy.
- `../api/_lib/photo-try-on.ts`: Shopify HMAC validation, request size checks, nonce replay prevention and Upstash usage limits.

## Required accounts and configuration

The source is prepared, but installation and live generation require:

1. A Shopify app owned by the client's organisation in Shopify Dev Dashboard, with its **Client ID** and **Client secret**. The client may assign the developer the App developer role, or manage app deployment themselves.
2. A public HTTPS backend hostname that does not require Vercel SSO or end-user login. The current `pabepabe-preview` Vercel project is SSO-protected and must not be used as the public app-proxy host.
3. A FASHN API key.
4. An Upstash Redis REST database for durable request limits. The generation route fails closed if this is not configured.
5. Shopify theme app-block support. The block must be added to the product information section in the theme editor after the app is installed.

Never put Shopify's app secret, the FASHN API key, or Upstash credentials in the theme extension or browser JavaScript.

## Shopify app configuration

Edit `shopify.app.toml` with the Client ID and a public backend hostname. Set the same hostname in both `application_url` and `app_proxy.url`. The app proxy defaults to:

- Storefront path: `/apps/pabepabe-photo-tryon`
- Backend base path: `/api/proxy`

Shopify's app proxy requires the `write_app_proxy` scope. If the merchant customises the proxy path, update `SHOPIFY_APP_PROXY_PATH` on the backend to match the `path_prefix` sent by Shopify.

## Backend environment variables

Set these as **server-side secrets** on the public backend:

| Variable | Purpose |
| --- | --- |
| `SHOPIFY_API_SECRET` | Shopify app client secret used to verify App Proxy HMAC signatures |
| `SHOPIFY_STORE_DOMAIN` | Exact `*.myshopify.com` domain for PabePabe |
| `SHOPIFY_APP_PROXY_PATH` | Defaults to `/apps/pabepabe-photo-tryon` |
| `FASHN_API_KEY` | FASHN API credential |
| `PHOTO_TRYON_ENABLED` | Must be set to `true` only after all launch gates pass |
| `UPSTASH_REDIS_REST_URL` | Upstash REST endpoint used for rate limits and replay protection |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash REST token |

The generation endpoint allows up to 3 generations per IP per 15 minutes and 10 per IP per day. The status endpoint is limited to 90 requests per IP per minute. IP addresses are HMAC-hashed before they are used in Redis keys. If the rate-limit service is unavailable, generation fails closed.

## Local validation and Shopify install

From this directory, after adding the real Client ID and public backend hostname:

```bash
shopify app config link
shopify app dev
shopify app deploy
```

Use a Shopify development theme or unpublished theme for the first install. Add **Photo try-on** from the Apps block picker in the product-information section. Do not publish it to the live theme until the image-quality, privacy, cost-limit and mobile tests are signed off.

## Privacy and image handling

The browser asks for camera permission only after the shopper clicks **Take a photo**. Upload is a separate explicit action. The photo is compressed in memory and is not written to local storage, Shopify files, customer records or order notes. It is sent to FASHN only after the shopper checks the consent box and clicks Generate photo.

FASHN receives the shopper photo as a base64 data URI and the selected Shopify CDN product image as a URL. The request sets `return_base64: true`, which FASHN documents as a 60-minute output window. FASHN says base64 input copies are used for processing and the temporary processing copy is deleted when the job finishes, with a one-day cleanup backstop. Request metadata is retained and there is no API deletion endpoint. Read FASHN's current data-retention policy and terms before launch:
https://docs.fashn.ai/api-overview/data-retention-privacy

The generated image remains in browser memory for the open dialog only. Closing the dialog clears it. The UI states that the result is an AI visual preview, not a fit or measurement guarantee.
