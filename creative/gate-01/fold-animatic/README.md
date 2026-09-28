# Gate 01 — Fold Animatic (Greybox Mechanics Proof)

**Status:** **FAILED — MECHANISM NOT YET SOLVED** · **UNAPPROVED** as art  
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

**Intended edge:** the pier’s right vertical edge at `(x=0, z=4)`, with one `rot_y` on the sheet. **What the stills show:** a black vertical stroke in the back wall, and a left-hand pier that does not join the moving panel. That stroke reads as a drawn line, not as structural mass.

## Rigid plane (what rotates)

**ONE rigid folding body** only:

- a wall plane (thin box)
- a floor flap rigidly parented to that wall

Both share a single `rot_y` around the hinge. **No** scale animation, bend, lattice, shape keys, cloth, wave, or solidify animation. Dimensions are constant.

**What stays put:** static floor slab, left passage wall, right passage mass, ceiling strip, and the pier.

## Campaign handoff

A flat pale block sits behind the closed sheet. In F3 and F4 it appears as a rectangle inside the remaining back opening. That reads as a window, not as a world uncovered because a sheet moved aside.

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
| 1 | What the architectural sheet is | **PARTIAL** — F3 shows a light panel swinging; F0–F2 read as a static back wall |
| 2 | The hinge | **FAIL** — black stroke in the back wall; the pier does not read as the hinge |
| 3 | Which portion rotates | **PARTIAL** — the panel and floor flap move in F3–F4 |
| 4 | Rotating portion stays rigid | **PASS** — the panel keeps a straight box edge; no wave or stretch |
| 5 | Nothing stretches or breaks | **PASS** — no rubble, crack, or melt |
| 6 | Original room stays understandable | **PARTIAL** — floor and side masses remain; F2 is not distinct from F0 |
| 7 | Campaign revealed because sheet moved aside | **FAIL** — pale rectangle sits in the back opening like a window |
| 8 | One continuous physical event | **PARTIAL** — the mp4 is one rotation; the stills do not show the hinge before the swing |

**Overall:** **FAILED — MECHANISM NOT YET SOLVED.** Criteria 2 and 7 fail. Still **UNAPPROVED** as art. Not a design direction.

---

## Relation to failed storyboard

The previous Runway stills in `creative/gate-01/fold-storyboard/` are marked **FAILED — MECHANISM TEST** (gap / elastic wave / broken hole+rubble / portal). Those PNG/JPG pixels are retained unchanged as a failed record. This animatic replaces the *test method*, not the round art.
