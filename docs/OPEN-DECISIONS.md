# Open decisions

Human decisions the build is waiting on. Everything below has a working default so development is not blocked; none of the defaults should be read as the decision.

## Creative / production

1. **Campaign film** — shoot, cast, edit, deliver (`docs/FILM-INTEGRATION.md`). Until then the slot plays a labelled development plate.
2. **Film entry mechanism** — `push` (camera push, frame fills) or `object` (KNOB approaches, leather fills). Both built; compare with `?entry=push` and `?entry=object`. Default: `push`. Final choice needs the real first frame.
3. **Notable (star) products** — provisional set in `src/data/merchandising.js`: KNOB Bag Large, KNOB Script Bag Long, Ocarina Bag. Cap: 5. Also decide whether this stays hand-curated per drop or moves to a Shopify metafield.
4. **Sound on the film** — default silent, no audio track.
5. **Launch without film?** — `whenPending: 'collapse'` exists if needed.

## Catalog mapping (made during the rebuild — confirm)

6. **Series for Furniture Print Net Bag and Scenario Tote** — created as series *Furniture Print* and *Scenario*.
7. **Collection for KNOB Script (all three)** — assigned to Collection 10 — Living/Room.
8. **Collection for Flute SOFT Bag** — assigned to Collection 07 — Sound Practice.
9. **Scenario Tote's collection** — placed in a standalone *Scenario* entry (hidden from the exhibition archive until confirmed).
10. **Single Rainboot photography** — the audit flagged reseller imagery. The site shows only Shopify images 0–3 (≥ 800 px); a reshoot is still recommended.
11. **World cutouts** — the journey uses the existing product cutouts (cleaned of floor remnants). Studio cutouts from the PB14 masters would be sharper at close range.

## Operational facts

12. **Free shipping threshold** — HK$1,500 (`src/data/site.js`), carried over from the prototype.
13. **Instagram / Xiaohongshu handles** — not linked until confirmed.
14. **Returns window and dispatch times** — policy copy avoids specific numbers until confirmed.
15. **Production domain** — `SITE.url` is `https://pabepabe.com` for canonical URLs.

## Technical decisions already made

- Scrub playback by default: it guarantees the final frame is on screen when the dock begins. `playback: 'play'` is available if the edit's timing suffers under scrubbing.
- Door-open clip from the prototype (`door-open.mp4`) not used: it morphs the bag between shapes mid-clip, which breaks the product-fidelity rule. The journey opens the door by cross-fading the two painted plates during the camera push.
- Bag-free door plates used, so no AI-rendered product appears on the entrance. The painted brass knob is the integrated KNOB.
