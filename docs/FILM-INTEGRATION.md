> **CURRENT RULING (17 Oct 2026):** The entrance is a two-frame hard cut that ends at the shop; the campaign film is a separate homepage deliverable. Do not connect the door-to-bag cut directly to the film or reintroduce the old camera-push/object-fill treatment. This file describes future film-module needs only and is not an approval to implement them.

---

# Dropping in the campaign film

The homepage already contains Act III as a real component. While the film is in production it plays a **development plate** — a timecoded slate labelled *not footage* — so entry, scrub and exit can be judged at real duration. It must never be presented as the campaign.

## Deliverables

| File | Spec |
|---|---|
| `campaign-16x9.mp4` | H.264, 1920×1080, 24 fps, **keyframe every 6 frames** (`-g 6`) so scrubbing is smooth, `+faststart`, no audio track. Target ≤ 6 MB. |
| `campaign-16x9.webm` | Optional VP9 equivalent. |
| `campaign-9x16.mp4` / `.webm` | Phone cut, 1080×1920, same encode rules. Same narrative, phone-first framing (not a centre crop). |
| `campaign-first.webp` | Exact first frame, 1600 px wide, once the film itself and its homepage placement are approved. No entrance match-cut is assumed. |
| `campaign-last.webp` | Exact last frame. The exit dock resolves to this; it becomes the first shop image. |
| `campaign-poster.webp` | Still for reduced motion and slow connections. |

Put them in `public/assets/film/`.

## Switch it on

Do not switch the film to `ready`, or choose an `entry`/ `exit` mechanism, until the genuine cut, approved poster/frames, actual homepage placement and current configuration schema have been reviewed. The `push` and `object` approaches below are historical options, not currently approved settings.

Before enabling the module, verify the implementation against the actual film assets, then run the current project checks and review the rendered result on desktop and a real phone. The legacy entrance journey at `?journey=1` is QA-only; it is not a film integration route.

## Matching the frames

- **First frame** must be selected after the real film exists and its homepage placement is approved. The door-to-bag entrance ends at the shop and does not flow into the campaign film. Do not assume the first film frame should match either entrance still.
- **Last frame** must hold still (or near still) on a recognisable object on a clear surface. It is shown in the dock at 4:5 on phones and roughly 3:4 on desktop, cropped with `object-fit: cover` — keep the object inside the central 60%.

## Launching without the film

`whenPending: 'collapse'` removes the film module if the current implementation supports that state. Treat this as a separate homepage/content decision; it does not control the two-frame entrance. Do not delay the entrance asset work or make an empty film slot obstruct commerce.

To regenerate the development plate: `npm run assets:dev-plate`.
