# Phase 00 — Audit and Journey Lock

**Date:** 10 October 2026  
**Status:** Audit established; concept and production assets are not approved by this document.  
**Scope:** Creative hierarchy, current candidate implementation, asset readiness, user paths, technical baseline and phase gates.

This is the working record for the current PabePabe flagship iteration. It records what is established, what conflicts, and what must happen next. It does not approve any unreviewed image or claim that the current branch is launch-ready.

## 1. Governing creative direction

The entrance and world are governed by [PABEPABE-SURREALISM-DIRECTION.md](./PABEPABE-SURREALISM-DIRECTION.md).

**Core proposition: THE WORLD WAS MADE FOR THE OBJECT.**

The homepage opening should read:

**REAL DOOR → THRESHOLD → PHYSICALLY IMPOSSIBLE ARCHITECTURE → KNOB SCRIPT LONG MINI REVEAL → AHA → REAL CAMPAIGN FILM → CALM COMMERCE**

The world must look photographically believable in material, lighting, shadows, scale, perspective, camera and construction while containing an unmistakably impossible architectural relationship. The architecture is the surrealism; it is not a normal hallway plus a weird prop. The space must already be strange before the bag appears. When the Long Mini appears, its silhouette, straps, attachment, seams, closure or KNOB hardware should make the impossible rule suddenly make sense.

The first frame must read as a real architectural threshold: wall, frame, door leaf, floor, depth, light and physical shadows, with source-accurate hardware integrated into the door. The door hints at the world beyond without explaining the whole idea at once.

The product must be named **KNOB Script Long Mini** in the creative brief. That name does not authorize an invented product render: the exact Shopify product/variant, source photographs, product cutout and construction details must be mapped and verified before implementation.

The campaign is a separate real human/editorial production. The intended master is approximately 18–24 seconds. A website walkthrough is not a campaign film, and generated bag imagery is never a substitute for source-accurate product photography.

## 2. Conflicts resolved

The following older directions are superseded for this iteration:

| Older instruction / artifact | Conflict | Current ruling |
|---|---|---|
| Night-sky world, stars and floating installation objects in the old master brief and sequence | Makes the world generic and decorative instead of architecturally object-specific | Superseded for the opening journey. Night Navy can remain part of the brand/UI palette; it is not a required sky-world scene. |
| PR #9: empty passage, fold as the only spatial wrongness, no product before campaign | Prevents the Long Mini reveal and contradicts the agreed object-driven architecture | Do not merge or implement PR #9 as currently described. Its fold-only sequence is superseded. Preserve historical research where useful. |
| “KNOB Mini” naming in current journey code and cutout | It does not establish that the source asset is the target Long Mini | Treat as an unresolved asset/product mapping, not an acceptable substitute. |
| Generic luxury corridor / beige room / AI-surreal prop collage | The world could belong to any brand and has no coherent physical reason | Reject. Build a specific place around one strong architectural impossibility tied to the actual object. |

The existing master brief remains the authority for broader brand, product, commerce and launch principles. This phase record and the specific surrealism direction govern the entrance/world and journey sequence wherever older wording conflicts.

## 3. Current implementation findings

The inspected candidate is the GitHub branch cursor/s-tier-pabepabe, not the default branch.

1. **A scroll-driven journey already exists.** The journey module uses one damped camera/state machine, with a reversible scroll journey and separate reduced-motion behavior. Preserve and adapt this where it survives visual and interaction QA; do not rebuild it simply for novelty.
2. **The current sequence is not the creative lock.** The journey configuration orders the beats as door, flight, match, film and commerce, while its architecture comments describe an empty world. The HTML and configuration label the flying item “KNOB Mini”. The new work must make the approved architecture and the exact Long Mini reveal the source of truth.
3. **The opening timing needs a rethink after concept approval.** Desktop segment lengths are currently 210 / 34 / 14 / 24 / 22 viewport-heights (304 total); the first segment is about 69% of that scroll distance. This is not a final pacing recommendation. Rebalance against the approved static frames and observed cognition, not arbitrary percentages.
4. **Production plates are not approved.** The asset-approval checklist marks the door, door leaf, fixed jamb, hallway, match plate, mobile crop and derivatives as not approved or still pending.
5. **The hardware is a blocker.** The current hardware image is documented as a provisional 98×98 crop, not a source-accurate high-resolution macro. The existing review candidates must not be silently promoted to production.
6. **The campaign film is missing.** The repository explicitly says the film is pending and the v5 journey MP4 is a walkthrough, not Act III.
7. **Automated tests do not settle art direction.** The project check script runs unit tests, a build and Playwright end-to-end tests. Those checks do not establish that the spatial idea is original, legible, product-accurate or visually S-tier. No local test/build run was performed during this GitHub-only audit.
8. **The merchandising star is a commerce signal.** Preserve scarcity and curation; do not carry stars or floating accents into the architectural world as decorative filler.

## 4. Repository and release risk

- The default branch main currently contains only a minimal README. The application candidate is on feature branches, not on main.
- cursor/s-tier-pabepabe is 68 commits ahead of main.
- Compared with cursor/pabepabe-production-2ab4, cursor/s-tier-pabepabe is 37 commits ahead and 6 commits behind. These branches have diverged. Before any production merge or deployment, inspect and reconcile the six commits present only on the other branch; do not assume the current creative branch is a drop-in replacement.
- PR #9 remains open and its declared empty-passage/fold-only direction conflicts with this agreed creative lock. It must not be treated as an approval gate passed.
- Repository documents refer to both pabepabe.com and the Shopify host pabepabeofficial.com. Canonical domain, redirects and checkout handoff must be verified before launch.

This audit does not merge branches, deploy, switch the live storefront or promote any production asset.

## 5. User journey rules

The cinematic journey is an invitation, never a toll gate.

- First visit: door → impossible architecture → Long Mini realization → real campaign → shop.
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
Create **4–6 genuinely different static architectural concepts**. Each must define the physical place, its single coherent impossibility, why that rule belongs to the KNOB Script Long Mini, the door/threshold relationship, composition, light/material logic and mobile feasibility. Judge concepts side by side. Do not animate or code the concepts. Select one—or reject all—before production asset work.

### Phase 02 — Asset production and approval
Only after a concept is selected, prepare source-accurate door master/leaf/jamb, at least 2048-pixel hardware detail, approved architectural world plates, matching camera/composition plates, responsive crops and optimized derivatives. Verify the exact product SKU/variant and source imagery. Supply or commission the real campaign film and design its entry/exit frames with the web scene and shop landing. No walkthrough MP4, invented bag, unapproved review plate or placeholder may be called final.

### Phase 03 — Build the complete homepage journey
Adapt the existing camera/state-machine implementation around the approved assets. Implement the door threshold, architectural reveal, exact Long Mini beat, match into the real campaign, campaign exit and shop landing as one reversible journey. Rebalance timing from the actual frames. Keep skip, returning-visitor bypass, reduced motion, keyboard/touch and direct-commerce paths. Retain existing code only when it passes tests and visual review.

### Phase 04 — Commerce, QA and launch
Validate navigation, series/collections, search/filter, product pages, variant state, price/availability, cart editing, persistence and Shopify checkout handoff. Curate notable products rather than starring every card. Test direct links, desktop, tablet and real phones; review screenshots at every journey beat; run unit tests, production build and E2E tests; check accessibility, performance, broken routes and deployment. Reconcile branches and canonical domain before release.

## 7. Phase 00 acceptance checklist

- [x] Agreed creative proposition and narrative sequence recorded.
- [x] Conflicting night-sky and fold-only instructions identified as superseded.
- [x] Existing journey architecture and naming/timing issues recorded.
- [x] Unapproved production assets and missing campaign film recorded.
- [x] Repository branch divergence and unrun test baseline disclosed.
- [ ] Exact Long Mini source product/variant and image assets mapped to catalog truth.
- [ ] Phase 01 concepts prepared and reviewed before selecting a direction.
- [ ] Real campaign film source/shoot and transition frames approved before the experience is called complete.

**Phase 00 is a documentation and decision gate, not a claim that the site is ready.** The next work is Phase 01: concept design—not animation polish, production coding or deployment.
