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

## Order

`door-01` closed → `door-01b` half open → `door-02` open → **01 Fruit Weather** (A street, same axis as the open door; B shelter; C catch; transition fruit → envelope) → **02 Unfinished Post** → **03 Script Garden** → **04 Gravity Room** → the real shop (`#shop`, first row = KNOB Mini, Small, Large cards). Exactly four scenes.

## How scrolling works

- One tall track, one sticky stage under the header. **Each step = one viewport of native scroll.** Active step = `round(scrollOffset / viewportHeight)`.
- Swaps are hard: a layer is `visibility: visible` or `hidden`. No fade, blend, tween or morph.
- Touch: native scroll + `scroll-snap-type: y proximity` markers at each step (proximity, so scrolling is never forced).
- Keyboard: ArrowDown / PageDown / Space = next step, ArrowUp / PageUp / Shift+Space = previous, via `window.scrollTo(stepOffset)`. At the last step the key falls through to the browser, so the page carries on into the shop. Keys are ignored in form fields, dialogs, and Space on links/buttons.
- **Skip to shop** is a real `<a href="#shop">` in the HTML, sticky top-right under the header, visible from the first frame.
- `?journey=0` or a visit in the last 30 days starts at `#shop`; `?journey=1` forces the entrance.
- No audio, no video autoplay.

## Reduced motion / no JS

`prefers-reduced-motion: reduce` → no sticky stage, no snap. Plain stacked stills: **door frame 01 and frame 02** (`still: true`), then one still per scene (frame A), with Skip to shop above them. Without JS the skip link and the shop still work.

## Slots and statuses

Every image is a slot `{ id, label, needs, status, src: { desktop, mobile }, still, knob }`.

| status | QA (`?qa=1` or dev server) | Visitors |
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
| desktop | wider than 760 px, not a portrait tablet | 16:9 | 2880×1620 webp (2048 px long edge minimum) |
| mobile | ≤ 760 px, or portrait < 1100 px | 9:16 | 1152×2048 webp (2048 px long edge minimum) |

The box covers the stage (viewport minus header) and is centred; edges crop by screen shape. Keep the door, KNOB and anything that must read inside `SAFE_AREA` (desktop x 4–96 %, y 5–95 %; phone x 10–90 %, y 5–95 %). All frames of one breakpoint must be the same size and camera so the hinge, door edge and KNOB stay put. QA guides draw the door zone (desktop: 60 % of frame height, centred), the KNOB point, the lane-marking lines and the safe area — guides only, not art.

Wiring a delivered frame: put the files in `public/assets/campaign/` and set, e.g.

```js
slot('door-01', { …, status: 'draft', src: { desktop: '/assets/campaign/door-01-16x9.webp', mobile: '/assets/campaign/door-01-9x16.webp' } })
```

Draft first; switch to `'master'` only after Jeffrey approves.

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
- `knob: null` hides it on that frame (default for `door-02`, fully open).
- `provisional: true` — **all current numbers are provisional defaults**; Motion Director supplies the real per-frame values once frames exist. The half-open defaults are `scaleX 0.72, rotateY -28`.

Transform order: `translate(-50%,-50%) perspective(600px) rotateY(…) scaleX(…)`.

## Asset manifest

| Asset | Path | Size | Status | Notes |
|---|---|---|---|---|
| KNOB overlay (front) | `public/assets/hardware/knob-original-7506-front-472.webp` (+ `-236`) | 472 px disc, native pixels | reference | **Original KNOB-family hardware**, cut from Shopify KNOB mini photo IMG_7506 (4960 px). **Not claimed identical to KNOB Script hardware.** Brand confirmation of the door fitting model/finish still open. |
| KNOB side view | `/workspace/pabepabe/knob-hires/knob-side-7535-v2.jpg` (outside repo) | 1073 px | reference | From full IMG_7535. **Depth reference only, never shown.** |
| Older KNOB crop | `public/assets/cutouts/knob-hardware-hires.png` | 98 px | reference | Superseded; not used. |
| Door frames ×3 per breakpoint | — | 2880×1620 / 1152×2048 | **pending** | Owner: Visuals. |
| Fruit Weather A, B, C + transition | — | same | **pending** | Script Large hero (Shopify "Knob Script Large"). |
| Unfinished Post A, B + transition | — | same | **pending** | KNOB Tote "Black" + "Olive Canvas". |
| Script Garden A, B, C + transition | — | same | **pending** | Croc Long and B/W canvas Long Mini are unreleased (PB14 800 px refs only). |
| Gravity Room A, B | — | same | **pending** | KNOB mini / bag SMALL / bag LARGE. |
| Product photos used in fallbacks | `public/assets/products/<handle>/<n>-600.webp` | 800 px Shopify exports | reference | Real catalogue photos. |
