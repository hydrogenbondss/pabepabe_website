# Dropping in the campaign film

The homepage already contains Act III as a real component. While the film is in production it plays a **development plate** — a timecoded slate labelled *not footage* — so entry, scrub and exit can be judged at real duration. It must never be presented as the campaign.

## Deliverables

| File | Spec |
|---|---|
| `campaign-16x9.mp4` | H.264, 1920×1080, 24 fps, **keyframe every 6 frames** (`-g 6`) so scrubbing is smooth, `+faststart`, no audio track. Target ≤ 6 MB. |
| `campaign-16x9.webm` | Optional VP9 equivalent. |
| `campaign-9x16.mp4` / `.webm` | Phone cut, 1080×1920, same encode rules. Same narrative, phone-first framing (not a centre crop). |
| `campaign-first.webp` | Exact first frame, 1600 px wide. The entry match-cut lands on this. |
| `campaign-last.webp` | Exact last frame. The exit dock resolves to this; it becomes the first shop image. |
| `campaign-poster.webp` | Still for reduced motion and slow connections. |

Put them in `public/assets/film/`.

## Switch it on

In `src/data/film.js`:

```js
status: 'ready',
durationSeconds: 22,        // the real cut
entry: { mechanism: 'push' }, // or 'object' — decide after viewing both with ?entry=push / ?entry=object
exit: { productId: '<handle of the object in the last frame>' },
```

Nothing else changes. Run `npm run check` and review `?journey=1` on desktop and a phone.

## Matching the frames

- **First frame** must continue the last world state: night navy, cream highlights, camera heading straight on, subject centred. With `push`, the frame arrives as a feathered plane whose edges harden as it fills the view; a first frame that shares the sky's palette will read as the world changing state. With `object`, the KNOB approaches until its leather fills the view — the first frame should open on that leather.
- **Last frame** must hold still (or near still) on a recognisable object on a clear surface. It is shown in the dock at 4:5 on phones and roughly 3:4 on desktop, cropped with `object-fit: cover` — keep the object inside the central 60%.

## Launching without the film

`whenPending: 'collapse'` removes Act III: the world goes straight to the shop. Use this only if the site must launch before the film exists.

To regenerate the development plate: `npm run assets:dev-plate`.
