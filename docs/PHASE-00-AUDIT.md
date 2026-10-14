# Phase 00 — Audit and Journey Lock

**Date:** 10 October 2026  
**Status:** Technical/repository audit established; its original entrance concept was superseded on 11 October 2026. Production assets remain unapproved.  
**Scope:** Creative hierarchy, current candidate implementation, asset readiness, user paths, technical baseline and phase gates.

This is the working record for the current PabePabe flagship iteration. It records what is established, what conflicts, and what must happen next. It does not approve any unreviewed image or claim that the current branch is launch-ready.

## 1. Governing creative direction

The current entrance is governed by [ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md](./ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md). This audit's earlier architectural-perspective concept and narrative are historical and superseded.

**Current entrance proposition: THE SAME KNOB, TWO JOBS.**

The current opening sequence is:

**ORDINARY DOOR + VERIFIED KNOB HARDWARE → MATCH CUT TO THE SAME RECOGNIZABLE HARDWARE DESIGN ON THE REAL BAG → VERIFIED PRODUCT / REAL CAMPAIGN → CALM COMMERCE**

The earlier impossible-perspective family (A–D and the final C grey test) failed unannotated review and is closed. Do not commission another variation. The entrance art direction is now about recontextualizing a real, recognizable everyday object through a precise edit between authentic images—not about an impossible building.

The opening still must read as a deliberate, physical, authored composition. The door remains ordinary and upright, and its handle uses the verified KNOB hardware design. The match cut must align real source images as closely as possible; no morph, fabricated handle, invented bag or generative product rendering.

Do not call the full product **KNOB Script Long Mini** without verifying its canonical Shopify SKU/variant. The inspected public catalog uses names including KNOB Script Bag Long, KNOB Script Bag Small, Knob Script Large, KNOB bag LARGE, KNOB bag SMALL and KNOB mini. Product name, construction, source photography and any full-bag reveal must be confirmed before production.

The campaign remains a separate real human/editorial production, currently pending. The website walkthrough is not a campaign film, and generated bag imagery is never a substitute for source-accurate product photography.

## 2. Conflicts resolved

The following older directions are superseded for this iteration:

| Older instruction / artifact | Conflict | Current ruling |
|---|---|---|
| Night-sky world, stars and floating installation objects in the old master brief and sequence | Makes the world generic and decorative | Superseded for the opening. Night Navy may remain a brand/UI token but is not a required sky-world scene. |
| PR #9: empty passage, fold as the only spatial wrongness, no product before campaign | Does not align with the current approved story sequence | Treat PR #9 as historical; do not merge or implement it without a fresh technical and creative review. |
| “KNOB Mini” naming in current journey code and cutout | It does not establish that the asset matches the intended target product | Treat as an unresolved asset/product mapping, not an acceptable substitute. |
| Generic luxury corridor / beige room / AI-surreal prop collage | The work could belong to any brand and has no specific point of view | Reject. Use an authored physical setting and an accurate, meaningful context shift around the real KNOB hardware. |

The existing master brief remains the authority for broader brand, product, commerce and launch principles. The 11 October entrance brief governs the door, context match and storyboard wherever older wording conflicts.

## 3. Current implementation findings

The inspected candidate is the GitHub branch cursor/s-tier-pabepabe, not the default branch.

1. **A scroll-driven journey already exists.** The journey module uses one damped camera/state machine, with a reversible scroll journey and separate reduced-motion behavior. Preserve and adapt this where it survives visual and interaction QA; do not rebuild it simply for novelty.
> **SUPERSEDED 15 Oct 2026 by Art Director: not part of the current hard-cut entrance.** The door → flight → match → film journey and the flying bag described in this audit item are history; the old journey is QA-only at `?journey=1`.

2. **The current sequence is not the creative lock.** The journey configuration orders the beats as door, flight, match, film and commerce, while its architecture comments describe an empty world. The HTML and configuration label the flying item “KNOB Mini”. The next work must replace that historical sequence only after the current storyboard and source-asset gates pass; no implementation is authorized yet.
3. **The opening timing needs a rethink after concept approval.** Desktop segment lengths are currently 210 / 34 / 14 / 24 / 22 viewport-heights (304 total); the first segment is about 69% of that scroll distance. This is not a final pacing recommendation. Rebalance against the approved static frames and observed cognition, not arbitrary percentages.
4. **Production plates are not approved.** The asset-approval checklist marks the door, door leaf, fixed jamb, hallway, match plate, mobile crop and derivatives as not approved or still pending.
5. **The hardware is a blocker.** The current hardware image is documented as a provisional 98×98 crop, not a source-accurate high-resolution macro. The existing review candidates must not be silently promoted to production.
6. **The campaign film is missing.** The repository explicitly says the film is pending and the v5 journey MP4 is a walkthrough, not Act III.
7. **Automated tests do not settle art direction.** The project check script runs unit tests, a build and Playwright end-to-end tests. Those checks do not establish that the spatial idea is original, legible, product-accurate or visually S-tier. No local test/build run was performed during this GitHub-only audit.
8. **The merchandising star is a commerce signal.** Preserve scarcity and curation; do not carry stars or floating accents into the entrance sequence as decorative filler.

## 4. Repository and release risk

- The default branch main currently contains only a minimal README. The application candidate is on feature branches, not on main.
- cursor/s-tier-pabepabe is 68 commits ahead of main.
- Compared with cursor/pabepabe-production-2ab4, cursor/s-tier-pabepabe is 37 commits ahead and 6 commits behind. These branches have diverged. Before any production merge or deployment, inspect and reconcile the six commits present only on the other branch; do not assume the current creative branch is a drop-in replacement.
- PR #9 remains open and its declared empty-passage/fold-only direction conflicts with this agreed creative lock. It must not be treated as an approval gate passed.
- Repository documents refer to both pabepabe.com and the Shopify host pabepabeofficial.com. Canonical domain, redirects and checkout handoff must be verified before launch.

This audit does not merge branches, deploy, switch the live storefront or promote any production asset.

## 5. User journey rules

The cinematic journey is an invitation, never a toll gate.

- First visit: ordinary door + KNOB hardware → same-knob context match → verified product / real campaign → shop.
- Returning visitor: bypass the intro by default; do not replay the theatre on every visit.
- Any visitor: offer an explicit skip-to-shop path. Respect reduced-motion preferences, keyboard access and a usable static/no-JavaScript fallback.
- Product and campaign links from search, social, email and direct URLs must land on their destination—not force a homepage animation first.
- Header/navigation and all shopping paths remain understandable outside the cinematic story.
- The film-to-shop transition should resolve into a real product grid, not leave the visitor trapped in an animation.
- Mobile is a separate composition and pacing decision, not desktop scaled down.

## 6. Phase plan and gates

### Phase 00 — Audit and journey lock
**Deliver:** one authoritative sequence; conflict register; current code/branch baseline; product/asset dependency list; acceptance gates.  
**Pass when:** all directions agree, and branch lineage plus production asset gaps are documented. No visual concept is yet approved.

### Phase 01 — Concept design
Develop the six-beat storyboard and source-asset/capture plan specified in ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md. Verify the target SKU, current hardware source and campaign status. Do not generate final imagery, animate, or code before the storyboard and source requirements are reviewed.

### Phase 02 — Asset production and approval
Only after the storyboard is approved, prepare an authored door/setting photograph, source-accurate hardware macro of at least 2048 px on the long edge, a matching door-handle frame, verified product photography, separately composed desktop/portrait assets and optimized derivatives. Verify the exact product SKU/variant and source imagery. Supply or commission the real campaign film and match frames. No walkthrough MP4, invented bag, unapproved review plate or placeholder may be called final.

### Phase 03 — Build the complete homepage journey
Adapt the existing camera/state-machine implementation around approved assets only. Implement the door still, hardware focus, same-knob match cut, verified product/campaign transition and shop landing as one reversible journey. Rebalance timing from the actual frames. Keep skip, returning-visitor bypass, reduced motion, keyboard/touch and direct-commerce paths. Retain existing code only when it passes tests and visual review.

### Phase 04 — Commerce, QA and launch
Validate navigation, series/collections, search/filter, product pages, variant state, price/availability, cart editing, persistence and Shopify checkout handoff. Curate notable products rather than starring every card. Test direct links, desktop, tablet and real phones; review screenshots at every journey beat; run unit tests, production build and E2E tests; check accessibility, performance, broken routes and deployment. Reconcile branches and canonical domain before release.

## 7. Phase 00 acceptance checklist

- [x] Agreed creative proposition and narrative sequence recorded.
- [x] Conflicting night-sky and fold-only instructions identified as superseded.
- [x] Failed A–D / final C perspective-junction studies marked rejected; current route is the same-knob context match.
- [x] Existing journey architecture and naming/timing issues recorded.
- [x] Unapproved production assets and missing campaign film recorded.
- [x] Repository branch divergence and unrun test baseline disclosed.
- [ ] Exact target KNOB source product/variant and image assets mapped to catalog truth.
- [ ] Storyboard and source-accurate hardware/door images reviewed before final art.
- [ ] Real campaign film source/shoot and transition frames approved before the experience is called complete.

**Phase 00 is a documentation and decision gate, not a claim that the site is ready.** The next work is Phase 01: concept design—not animation polish, production coding or deployment.
