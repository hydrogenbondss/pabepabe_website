> **ENTRANCE UPDATE (2026-10-11):** The former night-sky/architectural-world entry description below is historical and must not be used as the entrance art direction. Current authority: [ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md](./ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md). The new direction proposes a match cut between verified KNOB hardware on an ordinary door and the same recognizable hardware design on the real bag. This film integration spec must be revisited after the storyboard, source assets and campaign footage are approved; do not implement any previous entry mechanism based on the old sky-world instructions.

---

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

- **First frame** must be selected after the current entrance storyboard is approved. The previous night-sky assumptions and entry mechanisms are not current instructions. The leading idea is a source-accurate cut between KNOB hardware on the ordinary door and the recognizable hardware on the real bag; do not commit to a transition until both source images and the campaign's actual first frame have been reviewed.
- **Last frame** must hold still (or near still) on a recognisable object on a clear surface. It is shown in the dock at 4:5 on phones and roughly 3:4 on desktop, cropped with `object-fit: cover` — keep the object inside the central 60%.

## Launching without the film

`whenPending: 'collapse'` removes Act III: the world goes straight to the shop. Use this only if the site must launch before the film exists.

To regenerate the development plate: `npm run assets:dev-plate`.
