# Grok Bot — Phase 02: The Same Knob, Two Jobs

> **CREATIVE LOCK — 19 OCTOBER 2026.** This file is historical/reference material, not the active source of truth. Follow the root [PABEPABE_CREATIVE_ROADMAP.md](../PABEPABE_CREATIVE_ROADMAP.md) for the approved four-scene campaign, product assignments, door direction, transitions and execution gates. It supersedes conflicting details below, including the old five-scene/On-Off plan, the flying-Mini route and “The Same Knob, Two Jobs” hard-cut entrance. Do not use this file to reopen or override those decisions.

**Repository:** `hydrogenbondss/pabepabe_website`  
**Branch:** `assistant/phase-00-creative-lock`  
**Task:** storyboard and source-asset audit only. No final image generation, no paid credits, no application changes, no deployment.

## Read first
1. `docs/ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md` — current creative source of truth.
2. `docs/ASSET-APPROVAL.md` — approved/rejected assets and hardware dependency.
3. `docs/MASTER-CREATIVE-DIRECTION.md` — overall brand, campaign and commerce rules.
4. `docs/HOMEPAGE-SEQUENCE.md` — the current sequence and direct-shop/access requirements.

The failed perspective-junction family (A–D and C's last grey test) is closed. Preserve it as rejected history; do not revisit or polish it.

## Assignment
Build a decision-quality **storyboard pack** for the direction **THE SAME KNOB, TWO JOBS**. The idea is that recognizable PabePabe KNOB hardware appears in two functional contexts: as the handle on an ordinary door and in its real position on the actual bag. A carefully composed match cut lets the viewer recognize the relationship. This is a cut between real, source-accurate images—not a morph or fake transformation.

### Required beats
1. **The door, as a still:** ordinary upright door in a physically convincing and deliberately art-directed setting. The actual KNOB hardware design is visible on it. The static frame must stand on its own.
2. **Attention to hardware:** an intentional approach/crop toward the hardware. Don't assume a flat image can support arbitrary 3D camera movement.
3. **The match:** cut to a real macro of the same recognizable hardware design on the real bag, aligned in scale, position, angle and light as closely as source photography permits.
4. **Reveal the object:** show the full, verified bag in its actual construction using real source photography; no generative product.
5. **Campaign bridge:** plan a transition only if real, approved campaign media exists. The repository currently marks the campaign film as pending. The site-walkthrough MP4 is not campaign footage.
6. **Commerce:** resolve into the real, usable product/collection experience. Preserve direct shop access, skip, reduced motion, keyboard/touch and mobile support.

### Before drawing the storyboard, audit the sources
- Inspect `docs/ASSET-APPROVAL.md` and the actual files tracked in the repository.
- **Working product choice from creative direction: KNOB Script Bag Long — Black + Canvas.** Confirm this exact Shopify variant exists, is currently purchasable and has the correct live price/inventory. The public product page is https://pabepabeofficial.com/products/knob-script-bag-long. Do not use “KNOB Script Long Mini” unless an independently verified canonical SKU and live product route are supplied. Do not silently relabel a product or substitute KNOB Mini.
- The current `knob-hardware-hires.png` is only a provisional 98×98 crop, according to the asset-approval doc. Confirm if a separate approved macro genuinely exists. Do not claim one exists unless you inspect it.
- Record current door/threshold plates as unapproved unless the asset manifest says otherwise.
- Record campaign footage as pending unless genuine approved footage exists.
- Do not use generated images to fill source-asset gaps. Do not treat public web shop images as approved production assets simply because they are public.

## What to create
Create a new review package under:
`docs/concept-frames/2026-10-11-same-knob-two-jobs/`

It must contain:
- `STORYBOARD.md`: frame-by-frame description of all six beats, with screen composition, focal point, transition and interaction purpose, desktop and portrait framing, reduced-motion fallback, and direct shop path.
- `storyboard.svg`: a clean schematic storyboard with six panels. Use simplified shapes and labeled placeholders only; it must be clearly identified as a planning schematic, not proposed final artwork. Do not draw a fake photoreal door, bag or knob.
- `ASSET-AUDIT.md`: exact file paths/URLs inspected, SKU evidence, dimensions where actually measured, approved/rejected/pending status, and unresolved source questions.
- `PHOTOGRAPHY-SHOTLIST.md`: a precise capture brief for (a) source-accurate macro of the real KNOB hardware on the bag at 2048 px or more on the long edge, (b) matching door-handle close-up using the same verified design, (c) the full verified bag photograph, and (d) genuine campaign match frames if needed. Specify consistent camera angle, position, focal length character, light direction, focus, scale and negative space. Don't assume one photo can substitute for all these shots.
- `READYMAG-REFERENCE-NOTES.md`: concise analysis of these primary sources and what each teaches, without copying their visual styles:
  - https://blog.readymag.com/interactive-websites-still-need-creative-judgment-designing-with-readymag/
  - https://blog.readymag.com/rethinking-whats-possible-with-readymag/
  - https://hayalhakikat.cemreyesil.com/
  - https://hewillnevergohungry.com/
  Apply the lessons of idea-first interaction, authored rhythm and meaningful visual sequencing to PabePabe. Don't copy cursors, color schemes, animation or layouts from these sites.

## Non-negotiable guardrails
- No impossible-perspective room, no more variants of the rejected perspective/junction family.
- No night sky, stars, moons, clouds, cosmic void, floating objects, generic portals, empty beige boxes, hotel/gallery corridors, neon/glow, generic AI surrealist props or luxury CGI.
- No architecture derived from bag silhouette, seams, straps, panels, closure or construction.
- The door remains ordinary, upright and recognizable. The hardware design on it must match verified PabePabe hardware.
- No generated/retouched/redrawn product or hardware.
- Don't lock color or door finish until current approved PabePabe visual references have been inspected. The old Night Navy sky/void direction is superseded.
- Do not embed text in source photographs; labels may appear in the storyboard schematic or page-layer spec.
- The storyboard should work even if all motion is disabled. Motion is a possible enhancement, not a requirement.

## Acceptance gate
The storyboard is complete only when:
1. The concept is explained in one plain sentence without using words like “surreal,” “dreamlike” or “unexpected” as the explanation.
2. The first still has a specific visual identity independent of animation.
3. The hardware match is supported by real source-asset evidence, or explicitly marked blocked pending photography.
4. The target product name/SKU is sourced rather than inferred.
5. No beat relies on a fake product, a generated knob, a morph, or unavailable campaign footage.
6. Desktop and portrait treatments are both planned.
7. Direct shop access and reduced-motion behavior are preserved.

## Repository and safety rules
- Do not edit app source, CSS, routes, state machine, package files, build/deployment settings, production assets, Shopify or live hosting.
- Do not spend image-generation credits; no final hero image is being requested yet.
- Preserve the existing local work. Do not push from a working copy with unrelated changes.
- Do not claim files have been committed unless you verify the branch contents and commit SHA. If your local environment lacks GitHub write access, prepare the review package and an additive patch only; don't request passwords or touch the user's Mac without explicit approval.
- Report exact filenames, verified facts, remaining blockers and what the team needs to capture next.
