# Production architecture

**One source → one build → one deployment.** This replaces the V5 preview stack (pinned CDN HTML, `boot.js` rehydration, CSS/JS from separate Vercel apps). Nothing here fetches HTML, CSS or JS from anywhere else at runtime.

## Stack

- **Vite**, multi-page. Vanilla ES modules. No framework — the pages are documents with a few interactive regions, and the homepage journey is hand-written rendering that a framework would not help with.
- **Build-time composition** (`build/partials.js`): `<!-- @include header -->` inlines a partial, `<!-- @render seriesNav -->` renders chrome from `src/data`. The output in `dist/` is complete static HTML.
- **Fonts** self-hosted through `@fontsource` (Archivo, IBM Plex Mono, Instrument Serif). No Google Fonts request.
- **Deploy**: Vercel static hosting of `dist/` (`vercel.json`). Hashed bundles in `/build/` are immutable; `/assets/` revalidates daily because the catalog sync can replace product images under the same name.

## External services (deliberate)

| Service | Used for | Where |
|---|---|---|
| Shopify (`pabepabeofficial.com`) | Commerce source of truth: variant ids, prices, availability, product photography. Checkout, payment, shipping, duties. Mailing-list signup. | `scripts/sync-catalog.mjs`, `src/lib/checkout.js`, `src/app/newsletter.js` |

That is the only one. Shopify is never called at page load: prices and stock come from the committed snapshot; checkout hands the cart over with a cart permalink, and Shopify re-validates stock and price at that moment, so a stale snapshot cannot oversell.

## Data

```
Shopify ──sync-catalog──▶ src/data/catalog.snapshot.json   (commerce facts)
                          public/assets/products/<handle>/  (OBJECT photography)
src/data/products.js      (editorial: name, series, collection, copy, image curation, related)
src/data/series.js · collections.js · merchandising.js · film.js · site.js
                 └──────────────▶ src/lib/catalog.js ──▶ every page
```

- A product's `id` is its Shopify handle. `product.html?id=<handle>` works for every product; the PDP is one reusable template.
- `catalog.js` normalises Shopify's variant titles (`BLACK ( PREORDER- Delivery after 28 Sept, 2026)` → name *Black*, preorder, ship window *after 28 Sept 2026*) and hides the sold-out twin a preorder variant replaces.
- Availability per product: *available*, *partial* (“2 of 5 available”), *preorder*, *sold out*; per variant on the PDP. `leadTime` in the overlay marks made-to-order items.
- `validateCatalog()` (run by the unit tests) fails if a Shopify product has no editorial entry, an image reference is missing, a related product does not exist, or the notable list outgrows its scarcity cap.
- **Sync**: `npm run sync:catalog` locally, or the nightly GitHub Action, which opens a PR when anything changed. The sync pins the Hong Kong market — Shopify geo-prices by IP and returned EUR from a European runner during development — and aborts if the store returns another currency.

  **Known gap (19 Oct 2026).** The nightly action has never run for this site.
  `catalog-sync.yml` is triggered by `schedule`, and GitHub only runs scheduled
  workflows from the **default branch**. The default branch is `main`, which
  holds only a README. As a result the snapshot stayed at 24 Sep while Shopify
  stock changed (for example Flute SOFT Brown, KNOB bag SMALL Black and KNOB
  mini Black were shown sold out). It was re-synced by hand on 19 Oct.

  Fix, not done here: put the site, and therefore the workflow, on the default
  branch, or make the site branch the default. A manual `workflow_dispatch`
  run is a stopgap. The Actions billing block on this account also stops any
  run until it is resolved.

  Guard: `tests/unit/catalog-sync.test.js` fails when `syncedAt` is more than
  7 days old (`CATALOG_MAX_AGE_DAYS`). It also checks, with a fixture, that the
  sync copies Shopify availability verbatim, and that the site model keeps
  every variant's snapshot availability. `tests/e2e/commerce.spec.js`, "stock
  shown matches the synced Shopify snapshot", checks the same on the PDPs.

## Photography: OBJECT → BODY → WORLD

| State | Source | Treatment |
|---|---|---|
| OBJECT | Shopify packshots (synced) | Multiplied onto the cream tile so studio white disappears into the archive ground |
| BODY | `assets-src/body/` (on-model shots) | Full-bleed, as card hover and PDP gallery frames |
| WORLD | `assets-src/editorial/`, door/sky plates | Series tiles, Art Stories, Gallery+Store, the journey |

The sync classifies each Shopify image as OBJECT or scene by its border; the overlay decides the final order. World cutouts are cleaned of studio-floor remnants by `scripts/build-world-assets.mjs`. Product geometry is never altered or generated.

## Homepage journey (`src/experience/`)

- **One progress value** for the whole trip, read from scroll and damped (`DAMPING` in `config.js`) so the camera has weight. Reversible: scroll up rewinds everything, including the film.
- **One perspective camera.** Every element is a plane at depth `z`; screen position = centre + (world − camera) / distance. The door plate is `z = 1`; its lit gap is cut out with a mask so the world behind is seen *through* the door, and the frame passes around the viewer.
- **Segments** (`COMPOSITIONS` in `config.js`, in vh of scroll): door, world, film entry, film, exit. Separate desktop and mobile compositions — mobile has fewer, larger, more central objects and a shorter trip.
- **The painted knob** turns with the first scroll and on hover; clicking it enters.
- **Act III** is the `FilmSlot` (`film-slot.js`), configured by `src/data/film.js`. Entry mechanism `push` or `object` (switchable per visit with `?entry=`), playback `scrub` or `play`, exit `dock`: the final frame pulls back into the first shop frame while the navy ground ends at the rising edge of the shop floor.
- **Superseded (19 Oct 2026):** the homepage threshold is gated. See docs/THRESHOLD-RUNTIME.md § Gate; `?journey=` no longer exists.
- **States (old journey, historical)**: first visit starts at the door. Returning visitors (30 days), `?journey=0`, a hash, or *Skip to the shop* start in the shop with the journey still above. `?journey=1` forces the door. `prefers-reduced-motion` renders a static door, a poster with a user-started film, then the shop. Without JavaScript the same static version renders.
- **QA handle**: `window.__journey.scrollToProgress(p)`.

## Surreal star (`src/components/star.js`)

One master path (`#pabe-star` symbol in `partials/overlays.html`). Three stars circle a flattened ellipse around the upper third of the object; angular speed breathes, and every 4–8 s the orbit eases almost to a stop before continuing. Each object is seeded so no two orbit alike. One shared animation loop, running only for orbits on screen. Reduced motion: static arrangement. Navy on the cream shop, cream in the world. Only products in `merchandising.js` receive it (max 5, test-enforced).

## Tests

- `tests/unit` — catalog integrity and model, variant normalisation, queries, cart rules, checkout URL, currency guard.
- `tests/e2e` — every product route, card → PDP, filters/sort/deep links, empty state, cart + persistence + checkout handoff, sold-out and preorder variants, search, internal link check, no horizontal overflow, journey act order, film scrub + rewind, shop reachable and clickable, skip + returning visitor, star scarcity, reduced motion. Desktop Chrome, iPhone 14 (WebKit), tablet.
- `scripts/shoot.mjs` — screenshots for visual review, including `--progress=0.1,0.3` along the journey.
