# Client-owned Shopify setup — PabePabe Photo Try-On

**This integration is for the PabePabe client's existing Shopify store. The developer does not need to own or connect a Shopify merchant store.**

## Recommended ownership model

The client retains ownership of:
- The Shopify store, billing, products, variants, theme and checkout.
- The custom app registration and its client ID / client secret.
- The public backend's production secrets and FASHN / Upstash billing accounts, unless a different written arrangement is agreed.
- Approval to install the app and add its product-page block to the live theme.

The developer works under named, revocable access. Never ask the client to share their Shopify password.

## Route A — app created inside the client's Shopify organisation (recommended)

1. The client/store organisation owner creates the custom app in Shopify Dev Dashboard.
2. The client assigns the developer the **App developer** role for app development. Collaborator access alone does not grant Dev Dashboard app-management access.
3. Separately, the client grants the specific store permissions needed for theme access and app installation/review (for example via a collaborator account). Only request the minimum necessary store permissions.
4. The client shares the app's non-secret Client ID through the agreed secure channel. The Client secret must be placed directly into the public backend's secret manager by the client or an authorised administrator. Do not commit it to GitHub, paste it into chat, or place it in `shopify.app.toml`.
5. The developer links the Shopify CLI configuration to the client-owned app, completes the app proxy configuration and deploys the theme extension to an unpublished/development theme first.
6. The client reviews and approves the installation and adds the **Photo try-on** app block to the chosen product template.
7. Only after image-quality, mobile, privacy, rate-limit and cost tests are signed off should the client publish the theme change and enable generation.

The Shopify organisation's App developer role and the store-level collaborator permissions are separate. The client can grant and revoke them independently.

## Route B — developer-owned Partner organisation and app transfer

If the developer prefers to own the development workflow, they can create their own Shopify Partner organisation and develop the custom app there. The app can then be distributed to the client's store, installed by the client, and transferred to the client's organisation when ready. The client organisation owner must accept the transfer. This is a formal Shopify handover, not a transfer of store ownership.

This route is optional. It does not require the developer to own a Shopify merchant store, but does require the developer to create and maintain a Shopify Partner/Dev Dashboard account.

## What to ask the client for

Before any client-side setup:
- Confirmation of the exact store domain (the `*.myshopify.com` domain, not just the public website URL).
- An invitation granting the required named access, or confirmation that the client will create/manage the app and deploy it.
- Agreement on who pays FASHN generation usage and the Upstash service.
- Approval of the FASHN AI photo-processing disclosure and the live Shopify privacy-policy amendment.
- Approval to test on an unpublished theme and one agreed pilot product.

The current candidate is **Flute SOFT bag**, because it exists in the live Shopify catalogue and has published dimensions. Every variant still needs an approved, matching product-only input image.

## Credentials and services — never commit secrets

The following belong only in the public backend's production secret manager:

- `SHOPIFY_API_SECRET`
- `SHOPIFY_STORE_DOMAIN`
- `SHOPIFY_APP_PROXY_PATH`
- `FASHN_API_KEY`
- `PHOTO_TRYON_ENABLED`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

The `shopify.app.toml` file intentionally has placeholders. Replace the Client ID and public host only in the appropriate deployment configuration. Do not commit Client secrets or production tokens.

## What is not required

- The developer does not need their own Shopify merchant store.
- The developer does not need to connect a personal Shopify shop to ChatGPT.
- The client must not share their password.
- The photo try-on must not be tested first on the live published theme.
