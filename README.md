# PabePabe website

Door → dream world → campaign film → shop. One source, one build, one deployment.

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # unit tests (catalog integrity, cart, checkout)
npm run build        # → dist/
npm run test:e2e     # browser tests against the built site (desktop, iPhone, tablet)
npm run check        # all of the above
```

| Where | What |
|---|---|
| `src/*.html` | Pages. Plain HTML; shared chrome is inlined at build time. |
| `src/partials/` | Header, footer, overlays (cart, search, menu), head meta. |
| `src/data/` | Content. Products, series, collections, merchandising, film, site facts. |
| `src/lib/` | Catalog model, cart, checkout handoff, formatting, media resolution. |
| `src/components/` | Product card, editorial tile, the surreal star. |
| `src/app/` | Shared page behaviour: overlays, cart drawer, search, header, newsletter. |
| `src/experience/` | Homepage journey (camera, door, world) and the film slot. |
| `src/pages/` | One entry script per page. |
| `src/styles/` | Tokens, base, chrome, commerce, journey, home, editorial. |
| `public/assets/` | Generated images and film plates. Never hand-edited. |
| `assets-src/` | Masters the generated assets are built from. |
| `scripts/` | Catalog sync, asset builds, dev film plate, screenshot helper. |
| `build/` | The Vite plugin that composes partials. |
| `tests/` | `unit/` (Vitest) and `e2e/` (Playwright). |

Full explanation: [`docs/PRODUCTION-ARCHITECTURE.md`](docs/PRODUCTION-ARCHITECTURE.md).
Creative source of truth: [`docs/MASTER-CREATIVE-DIRECTION.md`](docs/MASTER-CREATIVE-DIRECTION.md).
Decisions waiting on people: [`docs/OPEN-DECISIONS.md`](docs/OPEN-DECISIONS.md).

`prototype/` and `docs/live-v5/` are the V5 prototype, kept as visual reference only. Nothing in the production site depends on them.
