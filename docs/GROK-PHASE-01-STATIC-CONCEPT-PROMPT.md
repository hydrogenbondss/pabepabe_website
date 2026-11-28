> **SUPERSEDED (2026-10-11):** Do not run this prompt. The four architectural-perspective concepts failed. Current work is governed by [GROK-PHASE-02-SAME-KNOB-TWO-JOBS.md](./GROK-PHASE-02-SAME-KNOB-TWO-JOBS.md) and [ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md](./ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md). Retained for provenance only.

---

# Grok Bot — Phase 01 Static Entrance Concept Study

**Repository:** `hydrogenbondss/pabepabe_website`  
**Working branch:** `assistant/phase-00-creative-lock`  
**Task type:** Visual concept study only — do not implement or deploy the website.

## Read first

1. `docs/ENTRANCE-CONCEPT-DEVELOPMENT-2026-10-10.md` — current entrance art-direction authority.
2. `docs/PHASE-01-CONCEPT-REVIEW.md` — concept comparison and acceptance gate.
3. `docs/MASTER-CREATIVE-DIRECTION.md` — overall brand, journey, product and commerce constraints.
4. `docs/ASSET-APPROVAL.md` — source-asset status and approval restrictions.

The current entrance concept document overrides any older conflicting instructions. `docs/PABEPABE-SURREALISM-DIRECTION.md` is a redirect; `docs/ART-DIRECTION.md` contains a superseded night-sky concept. Do not revive either old visual direction.

## Your assignment

Create **four genuinely different, text-free 16:9 static entrance-background studies** for the four spatial mechanisms in the current brief. The lead to refine most carefully is **A — One Room, Two Vanishing Points**, but still render the other three so the mechanisms can be compared honestly.

### Fixed constraints — do not reinterpret these

- The door is an ordinary, upright, recognisable door, with normal construction and proportions.
- Its handle must use the actual KNOB hardware from the PabePabe bag if an approved source image of that hardware is available.
- Do not redesign the door around the product.
- Do not derive the building or room geometry from the bag silhouette, straps, seams, panels, closure or construction.
- The background must stand on its own. The bag must not explain, resolve or dictate the spatial impossibility.
- No night sky, celestial imagery, stars, moons, clouds, cosmic setting or floating objects.
- No literal bag-shaped rooms, generic portals, endless portal rows, hotel/luxury corridors, generic gallery corridors, empty beige boxes, neon/glow, glossy CGI, decorative particles, random surreal props or fog/darkness used to hide weak geometry.
- No embedded type, logos, UI, buttons, captions or labels inside the concept images.

### Source-asset verification

Inspect the approved source assets and `docs/ASSET-APPROVAL.md` before compositing the hardware. Do not draw, synthesize, approximate, recolour or substitute a generic knob. If the exact hardware image is unavailable at sufficient quality, produce clearly labelled architecture-only studies outside the artwork and report the missing hardware dependency separately. Never describe those studies as final entrance images.

### Produce these four studies

**A — One Room, Two Vanishing Points (lead):** one continuous, physically credible interior contains two locally coherent perspective systems. The wall/floor junction, returns and architectural trim join without a visible collage edge, yet the combined geometry cannot exist in one real room. The continuous trim is a clue, not the entire idea.

**B — The Corner That Won't Stay a Corner:** one continuous construction detail returns at an incompatible depth. Make the whole spatial composition strong enough that the concept does not depend on a tiny optical trick.

**C — The Wall With Two Fronts:** a solid wall simultaneously presents surfaces that should occupy opposite sides of the same construction. Keep it photographic; do not turn it into a dollhouse, diagram or CGI cutaway.

**D — The Floor That Changes Its Destination:** a continuous floor grid arrives at an incompatible orientation. Avoid videogame geometry, an Escher imitation, or a texture simply projected onto an arbitrary surface.

## Fair-comparison rules

- Use a consistent camera height, lens/perspective character, door scale, broad framing, material restraint and lighting approach across the four plates wherever possible.
- Make each concept's core contradiction large and legible in the full frame, not hidden in a detail.
- Every local surface should look physically credible: wall thickness, floor/ceiling relation, reveals, joints, contact shadows, material response and believable scale.
- One spatial rule per concept. Do not combine all four into one scene.
- Sample the colour/material language from current approved PabePabe website, campaign and product imagery. Do not invent a palette to signal “surrealism”; do not force Night Navy into the image simply because an old spec says so.
- Desktop studies are 16:9. Do not pretend a desktop crop will automatically work on mobile; comment on mobile viability separately.
- A still must work before any movement is proposed. Do not code camera movement or parallax during this task.

## Repository and output rules

1. Inspect the repository state before changing anything. Preserve all existing user work and unapproved assets.
2. Save four separate, full-resolution studies into a new dated folder under `docs/concept-frames/`, with descriptive filenames. Keep embedded typography out of the plates.
3. Create a separate review note containing a side-by-side comparison and a scorecard for each concept. Labels may live in the review note, never in the artwork.
4. Score 1–5 on: spatial legibility, photographic credibility, compositional strength, originality versus generic AI-surrealism, PabePabe fit without literal product imitation, and mobile feasibility.
5. State the strongest and weakest quality of each. Recommend one lead and explain why; if none passes, say so. Do not ask the user to invent another direction.
6. Update only the concept-study documentation and the new study files. Do **not** modify app source, CSS, routes, state machine, existing published assets, package files, build configuration, deployment configuration, Shopify, or live hosting.
7. Do not deploy. Do not mark any generated plate approved or production-ready.
8. Run only appropriate checks for the files you create (for example, verify image dimensions and that all four plates exist). Report exact output paths, what source imagery was used, what remains missing, and any failed checks.

## Completion report

Return:
- the four study filenames;
- the review-note filename;
- a concise comparison and your recommended lead;
- confirmation that source files and live site were not modified;
- the exact hardware-asset status;
- any tool/production limitation that prevented a proper study.

The deliverable is a decision-quality visual comparison, not website implementation.
