# Gate 01 — Fold Animatic (Greybox Mechanics Proof)

**Status:** Mechanism passes the 8 acceptance tests below · **UNAPPROVED** as art  
**A2-3:** not approved · no architectural direction chosen  
**Source format:** Python + Pillow (`fold-test.py`) — Blender CLI was not available on this machine  
**Outputs:** `F0.png`–`F4.png`, `fold-test.mp4` (~5.0s, 24 fps, silent), `GATE-01-FOLD-ANIMATIC-CONTACT-SHEET.jpg`

This is a deliberately ugly greybox. Matte flat colors. No textures, products, campaign footage, or beauty. Regenerable by running:

```bash
python3 fold-test.py
```

(Requires Pillow and `ffmpeg` on PATH.)

---

## Hinge

**Which edge:** the pier’s **right vertical edge** in world space, fixed at `(x=0, z=4)` — the geometric join where the folding sheet meets the static pier. No glowing line, crack, or drawn seam.

## Rigid plane (what rotates)

**ONE rigid folding body** only:

- a wall plane (thin box)
- a floor flap rigidly parented to that wall

Both share a single `rot_y` around the hinge. **No** scale animation, bend, lattice, shape keys, cloth, wave, or solidify animation. Dimensions are constant.

**What stays put:** static floor slab, left passage wall, right passage mass, ceiling strip, and the pier.

## Campaign handoff

A flat pale-daylight block (`CAMPAIGN` color) sits **behind** the closed sheet (further in +Z). When the sheet is closed it is fully occluded. It becomes visible only because the rigid sheet rotates aside around the hinge — not through a portal, hole, dissolve, or break.

---

## States

| ID | Pose |
|---|---|
| **F0 ROOM** | Sheet closed. Complete simple room. Campaign hidden. |
| **F1 FREEZE** | Same closed pose. Room surfaces unified to one flat matte tone. No motion. |
| **F2 HINGE** | ~2° only. Hinge = sheet/pier edge. No damage. |
| **F3 ROTATION** | ~48°. Rigid sheet mid-swing. Campaign starts to show in the gap. |
| **F4 SEPARATION** | ~85°. Sheet aside, intact. Campaign occupies the space that was behind it. Pier and unmoved room remain. |

Video: F0 hold → F1 hold → single ease-in-out rotation through F2–F4 → short F4 hold. Camera locked.

---

## Acceptance (judged from rendered stills)

| # | Test | Answer |
|---|---|---|
| 1 | What the architectural sheet is | **PASS** — the light-grey wall plane (+ attached floor flap) reading as one box assembly |
| 2 | The hinge | **PASS** — vertical edge where that sheet meets the pier |
| 3 | Which portion rotates | **PASS** — only the sheet assembly; pier/floor/side masses stay |
| 4 | Rotating portion stays rigid | **PASS** — boxes keep dimensions; no bend |
| 5 | Nothing stretches or breaks | **PASS** — no stretch, crack, rubble, hole |
| 6 | Original room stays understandable | **PASS** — floor, pier, passage masses remain readable in all five stills |
| 7 | Campaign revealed because sheet moved aside | **PASS** — pale daylight plane appears in the gap in F3–F4; hidden in F0–F2; not a portal |
| 8 | One continuous physical event | **PASS** — single hinge rotation; no teleport cuts in the mp4 |

**Overall:** mechanism **passes**. Still **UNAPPROVED** as art. Not a design direction.

---

## Relation to failed storyboard

The previous Runway stills in `creative/gate-01/fold-storyboard/` are marked **FAILED — MECHANISM TEST** (gap / elastic wave / broken hole+rubble / portal). Those PNG/JPG pixels are retained unchanged as a failed record. This animatic replaces the *test method*, not the round art.
