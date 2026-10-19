# Threshold runtime — door → four scenes → shop

**Status:** runtime built 19 Oct 2026 on `cursor/s-tier-pabepabe`. No campaign image exists yet; every slot is pending. Governed by [PABEPABE_CREATIVE_ROADMAP.md](../PABEPABE_CREATIVE_ROADMAP.md).

| File | What it is |
|---|---|
| `src/data/threshold.js` | All slots, frames, KNOB overlay numbers, scene products. **Edit this to drop in assets.** |
| `src/experience/frame-sequence.js` | Scroll-stepped held-frame controller (generic; Motion Director's hook). |
| `src/experience/threshold.js` | Builds steps per breakpoint, renders layers, fallbacks, QA view. |
| `src/styles/threshold.css` | Stage, frame box, fallbacks, QA guides, reduced motion. |
| `tests/unit/threshold.test.js`, `tests/e2e/threshold.spec.js` | Tests. |

Removed from the active path (deleted, still in git history): `journey.js`, `unified-door.js`, `architecture.js`, `film-slot.js`, `config.js`, `storytelling-controller.js` and their CSS/tests — the night door → KNOB Mini flight → match → film → commerce route. Nothing from PR #11 ("Same Knob, Two Jobs") is used.

## Gate — who sees it (read first)

**Today, normal visitors never see the threshold.** `/` with no query is the shop: the `<section data-threshold>` ships with `hidden` in the HTML, so the first paint is the header and then "The KNOB family" cards at `scrollY = 0`. There's no door page, no contents page and no "Campaign photograph in production" screen. The runtime decides with `thresholdGate()` in `src/experience/threshold.js`:

| Condition | Result |
|---|---|
| `?qa=1` (sticky for the tab via sessionStorage; `?qa=0` clears it) | **open**: full threshold + four scenes, slots labelled |
| `THRESHOLD_PUBLIC` in `src/data/threshold.js` is not `true` (ships `false`) | closed → shop |
| `THRESHOLD_PUBLIC = true` but any door slot of the active door mode, at either breakpoint, is not `master` with a file | closed → shop (automatic; no one has to remember) |
| public + master door, but the URL has a hash (`/#shop`) or the visitor saw it in the last 30 days | closed → shop |
| otherwise | open for visitors (visitors still only see `master` art; scenes without master show the product-photo fallback) |

- `?door=leaf`, `leafSrc=`, `bgSrc=` and `edgeSrc=` only take effect together with `?qa=1`. Without it they're ignored and the shop shows.
- `?qa=1&as=visitor` opens the gate but renders exactly what visitors would get once public (no pending slots, honest fallbacks). The visitor e2e tests use it.
- The dev server is **no longer** QA by default. Use `?qa=1` there too.
- When closed, the shop has no header-clearance padding (the header is sticky and in flow), so there's no blank band. That was the old journey-section offset bug.
- **`?journey=` is gone.** It was a leftover from the deleted night-journey runtime (`?journey=1` forced the door for returning visitors, `?journey=0` skipped it). It now does nothing; a test checks that `/?journey=1` lands on the shop.

## Scene product cards — price and stock

- **There is no runtime live product source in this repo.** I checked `src/lib/catalog.js`, `cart.js`, `checkout.js`, `vercel.json` and `src/` for any fetch or Storefront call. The shop, the cart and the scene cards all build from `src/data/catalog.snapshot.json`. That file is written by `scripts/sync-catalog.mjs` (public `products.json`, nightly `catalog-sync.yml`, which only runs once it's on the default branch). Checkout is a Shopify cart permalink, and Shopify re-checks stock and price there.
- Scene cards therefore show **price only** and never a stock label. `resolveProduct()` returns `available: null, stockSource: 'none'`. Tests check that no scene markup says sold out / in stock.
- If a live source is added later (e.g. Storefront API with a public token), it would plug into `resolveProduct()`. That isn't built.

## Order

`door-01` closed → `door-01b` half open → `door-02` open → **01 Fruit Weather** (A street, same axis as the open door; B shelter; C catch; transition fruit → envelope) → **02 Unfinished Post** → **03 Script Garden** → **04 Gravity Room** → the real shop (`#shop`, first row = KNOB Mini, Small, Large cards). Exactly four scenes.

## How scrolling works

- One tall track, one sticky stage under the header. **Each step = one viewport of native scroll.** Active step = `round(scrollOffset / viewportHeight)`.
- Swaps are hard: a layer is `visibility: visible` or `hidden`. No fade, blend, tween or morph.
- Touch: native scroll + `scroll-snap-type: y proximity` markers at each step (proximity, so scrolling is never forced).
- Keyboard: ArrowDown / PageDown / Space = next step, ArrowUp / PageUp / Shift+Space = previous, via `window.scrollTo(stepOffset)`. At the last step the key falls through to the browser, so the page carries on into the shop. Keys are ignored in form fields, dialogs, and Space on links/buttons.
- **Skip to shop** is a real `<a href="#shop">` in the HTML, sticky top-right under the header, visible from the first frame.
- Who sees the threshold at all: see **Gate** above.
- No audio, no video autoplay.

## Reduced motion / no JS

`prefers-reduced-motion: reduce` → no sticky stage, no snap. Plain stacked stills: **door frame 01 and frame 02** (`still: true`), then one still per scene (frame A), with Skip to shop above them. Without JS the skip link and the shop still work.

## Slots and statuses

Every image is a slot `{ id, label, needs, status, src: { desktop, mobile }, still, knob }`.

| status | QA (`?qa=1`) | Visitors (only once the gate is public) |
|---|---|---|
| `null` (pending) | striped "Asset pending" panel + guides | never shown |
| `'reference'` | shown, badged | never as campaign art |
| `'draft'` | shown, badged | **never shown** |
| `'master'` | shown, badged green | shown |

When a scene has no `master` frame for a breakpoint, visitors get **one honest fallback step**: scene number, title, one line, "Campaign photograph in production. Shown here: product photographs.", and the real Shopify product photos with live price and link. Unreleased bags (black croc Script Long, black + white canvas Script Long Mini) show a text tile "Not on sale yet", no photo, no link — their PB14 references are not shipped publicly. With no door master, visitors get a typographic contents page of the four scenes.

QA mode sticks for the browser tab (`sessionStorage`); `?qa=0` turns it off. A yellow HUD bottom-left shows `step/total · id · status`.

## Frame box (for Visuals)

Each breakpoint has its own composition — the phone frames are **not** crops of the desktop frames.

| breakpoint | when | frame | deliver |
|---|---|---|---|
| desktop | wider than 760 px, not a portrait tablet | 2688×1520 (≈16:9) | 2688×1520 webp |
| mobile | ≤ 760 px, or portrait < 1100 px | 1520×2688 (≈9:16) | 1520×2688 webp |

The box aspect comes from `BREAKPOINTS[bp].aspect` in `src/data/threshold.js` (set to Visuals' draft frame size, 19 Oct). Change it there if the final size differs; CSS follows.

The box covers the stage (viewport minus header) and is centred; edges crop by screen shape. Keep the door, KNOB and anything that must read inside `SAFE_AREA` (desktop x 4–96 %, y 5–95 %; phone x 10–90 %, y 5–95 %). All frames of one breakpoint must be the same size and camera so the hinge, door edge and KNOB stay put. QA guides draw the door zone (the leaf rect: desktop 62 %, phone 60 % of frame height, centred; see Door geometry), the KNOB point, the lane-marking lines and the safe area — guides only, not art.

Wiring a delivered frame: put the files in `public/assets/campaign/` and set, e.g.

```js
slot('door-01', { …, status: 'draft', src: { desktop: '/assets/campaign/door-01-16x9.webp', mobile: '/assets/campaign/door-01-9x16.webp' } })
```

Draft first; switch to `'master'` only after Jeffrey approves.

## Door geometry — compose all door art to this (approved 19 Oct)

An ordinary full wooden door, 90 × 210 cm (width : height = 0.4286), centred
horizontally, standing on the same floor line as the v1 drafts. It is reached
by uniform scaling only. The leaf box has the door's real aspect, and the leaf
image is drawn with `object-fit: contain` (bottom-aligned), so it is never
stretched. Source: `doorRect()` and `LEAF` in `src/data/threshold.js`. Unit
tests pin the height, centring and ratio.

Values are in frame-box pixels, origin top-left, closed door.

| | desktop 2688×1520 | phone 1520×2688 |
|---|---|---|
| door height | 62 % = 942.4 px | 60 % = 1612.8 px |
| door rect x, y, w, h | 1142.1, 266.0, 403.9, 942.4 | 414.4, 510.7, 691.2, 1612.8 |
| floor line (door foot) y | 1208.4 | 2123.5 |
| hinge x (left edge) | 1142.1 | 414.4 |
| latch edge x | 1545.9 | 1105.6 |
| vanishing point (doorway centre at KNOB height) | 1344.0, 714.8 | 760.0, 1233.8 |
| KNOB centre / diameter | 1497.5, 714.8 / 41.9 | 1055.0, 1233.8 / 60.0 |
| wall reveal depth (11 cm wall) | 48.5 | 82.9 |
| latch-edge thickness (4 cm) | 17.8 | 30.4 |
| camera distance (`perspective` × box width) | 4300.8 | 2432.0 |

Deliverables needed to this geometry:
- **Leaf**, per breakpoint: flat and front-on, transparent, 404×942 px
  (desktop) and 691×1613 px (phone) at frame scale, or any larger size with
  exactly the same 0.4286 aspect. Leave the KNOB position clean.
- **Background**, per breakpoint: the set plus the doorway view with no leaf.
  The doorway opening is exactly the door rect above, at 2688×1520 and
  1520×2688.
- **Door frames 01 / 01b / 02** (frames mode, QA reference only): the same
  camera.

The existing frames and the v1 drafts were composed to the old 0.187-ratio
rect. They stay drafts and do **not** match this geometry.

## Two door modes

`ENTRANCE.mode` in `src/data/threshold.js` — **`'leaf'` is the primary door (approved 19 Oct)**; `'frames'` remains for QA / reference only. In QA, `?door=frames` / `?door=leaf` forces either without editing config (ignored for visitors).

**(a) leaf — primary** — `ENTRANCE.leaf.desktop` / `.mobile` (all numbers provisional; Motion Director owns final values):

```js
{
  background: { src, status },   // fixed set + doorway view, NO leaf in it
  leaf:       { src, status },   // flat, front-on closed leaf, transparent, same pixel scale
  edge: { src, thickness: 0.044, color: '#9E8F77', sampleEdge: true, sampleDarken: 0.78 },
  shadow: { band: 0.035, blur: 0.06, color: '0, 0, 0' },
  contact: { depth: 0.05, opacity: 0.6, blur: 0.4, color: '0, 0, 0' }, // steps[].contact.opacity overrides
  rect: doorRect(box, heightFrac, floorY), // closed leaf in the frame box (fractions), 90×210 cm aspect
  vanish: { x, y },              // perspective-origin: doorway centre at KNOB height
  reveal: { depth: 0.12, color, shade }, // wall thickness, × leaf width
  hinge: 'left' | 'right',
  perspective: 1.6,              // camera distance × frame-box width
  knob: { x, y, size, depth: 0.05, shadow: { x: 1, y: 2, blur: 2.5, opacity: .45 } },
  steps: [ // = LEAF_STEPS in src/data/threshold.js
    { id: 'closed', angle: 0, still: true, face: { darken: 0, gradient: 0.05 }, edge: { darken: 0.45, lighten: 0 }, shadow: { opacity: 0.38, spread: 1 }, contact: { opacity: 0.6 } },
    { id: 'cracked', angle: 18, face: { darken: 0.07, gradient: 0.1 }, edge: { darken: 0.22, lighten: 0 }, shadow: { opacity: 0.34, spread: 1.1 }, contact: { opacity: 0.58 } },
    { id: 'half', angle: 48, face: { darken: 0.18, gradient: 0.16 }, edge: { darken: 0.1, lighten: 0.04 }, shadow: { opacity: 0.3, spread: 1.25 }, contact: { opacity: 0.52 } },
    { id: 'open', angle: 78, still: true, face: { darken: 0.32, gradient: 0.2 }, edge: { darken: 0, lighten: 0.12 }, shadow: { opacity: 0.24, spread: 1.4 }, contact: { opacity: 0.45 } },
  ],
}
```

**(b) frames — QA / reference only** — full pre-rendered draft frames per breakpoint + a separate KNOB overlay per frame (below). Not the production path; the existing frames are drafts composed to the old geometry.

What each step renders (one held frame each; swaps are hard, no tween between angles):

- **Leaf** — `rotateY(angle)` about the hinge edge (`transform-origin` at that edge), `perspective` on the stage, `transform-style: preserve-3d`. Positive angles swing the latch edge away from the viewer, into the doorway (the leaf hangs at the back of the wall reveal, `translateZ(-reveal)`), and the stage is clipped to the doorway opening.
- **Thickness face** — a child on the leaf's free edge, `rotateY(90deg)` from that edge, width `edge.thickness` × leaf width (default 4.4 %, a 4 cm door). Texture = `edge.src` if given; else the latch-edge column of the leaf image, averaged and darkened by `sampleDarken` (only works for same-origin images); else `edge.color`.
- **Face light** — black overlay at `face.darken`, plus `face.gradient` extra at the hinge side fading to the latch edge.
- **Edge light** — black at `edge.darken` and white at `edge.lighten` over the thickness face.
- **Contact shadow** — on the floor, not rotated: a band from the hinge foot to the projected foot of the free edge (`leafFootprint()` mirrors the CSS projection), height `shadow.band` × leaf height × `step.shadow.spread`, blurred by `shadow.blur` × leaf width, opacity `step.shadow.opacity`.
- **Contact line** — a sharp, thin dark strip lying in the floor plane (`rotateX(90deg)`) as a child of the leaf, centred on its bottom edge and spanning leaf + edge face, so it turns with the leaf. Depth `contact.depth` × leaf width, blur `contact.blur` px, darkness `steps[].contact.opacity` (0.6 → 0.45 as it opens). The half behind the leaf is hidden by the leaf. It adds to the soft floor shadow.
- **Knob** — child of the leaf, so it turns with it; `translateZ(depth × leaf width)` so it stands proud of the face, plus a `drop-shadow`.
- **Gap** — nothing covers the doorway except the leaf, so the background's street shows through at every open step (browser test checks a point just inside the latch-side jamb at half and open).

Visitors only get leaf steps when **both** background and leaf are `master`. Without files, QA draws a neutral placeholder background (doorway in grey) and a neutral placeholder leaf, both labelled "not art".

### Loading a test leaf without committing it (Motion Director)

Either way, the layers are marked `local`: QA only, never shown to visitors.

1. **URL (any build, QA only).** Put the file under `public/_local/` (gitignored) and run `npm run dev` (or `npm run build && npm run preview`), then open
   `/?qa=1&door=leaf&leafSrc=/_local/my-leaf.png`
   Also `bgSrc=` (background) and `edgeSrc=` (edge texture). Paths must be same-origin and start with `/` (no `//`, no `..`, no other site); anything else is ignored. Applies to both breakpoints.
2. **Local config file (dev server only, still needs `?qa=1`).** Create `src/data/threshold.local.js` (gitignored):
   ```js
   export default {
     desktop: { leaf: { src: '/_local/leaf-16x9.png' }, background: { src: '/_local/bg-16x9.png' }, rect: { x: .42, y: .12, w: .13, h: .68 } },
     mobile:  { leaf: { src: '/_local/leaf-9x16.png' } },
   };
   ```
   It is deep-merged over `ENTRANCE.leaf`, so you can also try `rect`, `knob`, `perspective`, `edge`, `shadow` or `steps` numbers. It is loaded only by `npm run dev` and is not in production builds (checked: a marker in the file did not appear in `dist/`). Note `public/_local/` files are copied into a local `dist/` by `npm run build` but are never committed, so they never reach Vercel.

## WebKit — the leaf looks flat in Playwright's WebKit (read before "fixing" it)

**What QA sees.** In the Playwright `iphone` project (WebKit), the half-open leaf
has no taper: its far edge is the same height as the hinge edge.

**Root cause (Likely, from the evidence below; not verified on a device).**
Playwright's Linux WebKit build (26.x, GTK/WPE, no GPU: no `/dev/dri` on the
test box) *paints* 3D transforms using only their affine part. Its *layout*
geometry is projective and matches Chromium's to within 0.1 px, so the bug is
in the paint step, not our CSS.

Evidence:

- **Layout matches.** `getBoundingClientRect()` of the leaf, the edge face and
  the contact strip is identical in Chromium and WebKit at every step. One
  example, iPhone half step: contact top 523.0 vs 523.1, edge bottom 524.3.
- **Paint differs.** Fill the leaf with magenta and count pixels per column.
  Same page, iPhone viewport, DPR 1, half step:
  - Chromium: hinge 405 px, free edge 365 px.
  - WebKit: hinge 413 px, free edge 413 px.
- **No CSS form fixes it.** All of these paint flat in WebKit:
  - `perspective` on the stage;
  - `perspective()` in the element's own transform;
  - a `perspective()` wrapper with `preserve-3d`;
  - `will-change`, `translateZ(0)` and `backface-visibility`;
  - Motion's translated perspective,
    `translate(Δ) perspective(P) translate(−Δ)`, with Δ = vanishing point −
    transform-origin.

  In a minimal repro, Chromium paints the translated form pixel-identically to
  the parent `perspective` (+48°: 198/180 px; −48°: 200/224 px). WebKit paints
  every variant flat (199/200 px).
- **The environment doesn't change it.** These made no difference:
  `WEBKIT_FORCE_COMPOSITING_MODE`, `LIBGL_ALWAYS_SOFTWARE`,
  `WEBKIT_DISABLE_DMABUF_RENDERER`, and headed mode.
- **The "inline" version isn't real perspective.** QA's "inlineFn" capture shows
  a parallelogram, which is affine shear, not foreshortening.

**Decision.** Keep the stage-`perspective` CSS. Motion's translated form
renders the same in Chromium and fixes nothing in WebKit, so adopting it would
only add complexity.

**Tests.**
- The leaf v2 test asserts projective *layout* in both engines: the receding
  edge face is shorter than the hinge edge.
- `leaf v2: PAINTED perspective` asserts the painted taper. It is a real check
  in Chromium and marked `test.fail` in WebKit. Playwright flags it if WebKit
  ever starts passing; remove the mark then.

**Outstanding.** Check on a real iPhone (Safari composites on the GPU, so it
Likely renders correctly). Until then, do not judge the door's depth from
WebKit screenshots.

## Door frames (for Motion Director)

`ENTRANCE.frames.desktop` / `.mobile` — arrays of slots, **default 3** (closed, half open, open) per breakpoint; 2 also works (drop `door-01b`). Frame count may differ per breakpoint; steps rebuild when the breakpoint changes. `still: true` marks which frames appear in reduced motion.

`createFrameSequence({ track, stage, steps, onStep })` is generic: any stage with children `[data-step-layer="i"]` and a `steps` array. It returns `{ index, steps, offsetOf(i), localOffsetOf(i), goTo(i), refresh(), destroy() }` and calls `onStep(step, i, prev)` on every swap. If you need extra per-frame behaviour, use `onStep` (in `threshold.js`) rather than adding tweens.

## KNOB overlay (replaceable, not baked in)

The door art must leave the KNOB position clean. The real KNOB is a separate `<img data-knob-overlay>` layer on each door frame, from `KNOB_OVERLAY` + the frame's `knob`:

```js
knob: { x: 0.565, y: 0.54, size: 0.026, scaleX: 1, rotateY: 0, provisional: true }
```

- `x`, `y` — knob centre as a fraction of frame width / height.
- `size` — knob diameter as a fraction of frame **height**.
- `scaleX` — horizontal narrowing (1 = face on).
- `rotateY` — degrees, applied with `perspective(600px)` for a turning door.
- `knob: null` hides it on that frame.
- `provisional: true` — **all current numbers are provisional defaults**, taken from Visuals' v1 drafts (`/workspace/pabepabe/door-frames-v1/knob-positions.json`: closed desktop centre 1424,667 Ø46 of 2688×1520; half 1130,640 squashed 36/46; open 994,617; phone closed 823,1256 Ø44 of 1520×2688; half 580,1226; open 496,1222, squash 36/44), converted to fractions so they scale. The v1 frame images are **not** shipped (3 of 6 failed QA). Motion Director supplies final numbers.

Transform order: `translate(-50%,-50%) perspective(600px) rotateY(…) scaleX(…)`.

## Asset manifest

| Asset | Path | Size | Status | Notes |
|---|---|---|---|---|
| KNOB overlay (front) | `public/assets/hardware/knob-original-7506-front-472.webp` (+ `-236`) | 472 px disc, native pixels | reference | **Original KNOB-family hardware**, cut from Shopify KNOB mini photo IMG_7506 (4960 px). **Not claimed identical to KNOB Script hardware.** Brand confirmation of the door fitting model/finish still open. |
| KNOB side view | `/workspace/pabepabe/knob-hires/knob-side-7535-v2.jpg` (outside repo) | 1073 px | reference | From full IMG_7535. **Depth reference only, never shown.** |
| Older KNOB crop | `public/assets/cutouts/knob-hardware-hires.png` | 98 px | reference | Superseded; not used. |
| Door frames ×3 per breakpoint (frames mode) | — | 2688×1520 / 1520×2688 | **pending** | Owner: Visuals. v1 drafts exist outside the repo; not wired (3 of 6 failed QA). |
| Door background + flat leaf per breakpoint (leaf mode) | — | same | **pending** | Alternative build; runtime ready. |
| Fruit Weather A, B, C + transition | — | same | **pending** | Script Large hero (Shopify "Knob Script Large"). |
| Unfinished Post A, B + transition | — | same | **pending** | KNOB Tote "Black" + "Olive Canvas". |
| Script Garden A, B, C + transition | — | same | **pending** | Croc Long and B/W canvas Long Mini are unreleased (PB14 800 px refs only). |
| Gravity Room A, B | — | same | **pending** | KNOB mini / bag SMALL / bag LARGE. |
| Product photos used in fallbacks | `public/assets/products/<handle>/<n>-600.webp` | 800 px Shopify exports | reference | Real catalogue photos. |
