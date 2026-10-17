> **CURRENT RULING (18 Oct 2026):** The restored spatial journey leads from the centered door through the surreal hallway and flying PB14 Script Long Mini into the real campaign film. The transition is part of the intended homepage narrative. The film's first frame must be art-directed with the hallway/flight trajectory; its last frame must prepare the shop handoff. The actual film remains pending.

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

Before enabling the module, verify the implementation against the actual film assets, then run the current project checks and review the rendered result on desktop and a real phone. The spatial journey is intended to run on the normal first-visit homepage. The current branch hides it outside `?journey=1`; that is a code gap to fix, not the desired release behavior.

## Matching the frames

- **First frame** must be planned with the final hallway composition. Match the camera axis, vanishing point, light direction, scale and direction of travel of the Script Long Mini so the hallway arrives naturally inside the real film.
- **Last frame** must hold still (or near still) on a recognisable object on a clear surface. It is shown in the dock at 4:5 on phones and roughly 3:4 on desktop, cropped with `object-fit: cover` — keep the object inside the central 60%.

## Launching without the film

`whenPending: 'collapse'` or an approved static poster/campaign-entry card may provide the safe fallback while the real film is missing. Do not simulate a seamless transition into an obvious placeholder. Give visitors a clear Skip to shop route and never block commerce.

To regenerate the development plate: `npm run assets:dev-plate`.
