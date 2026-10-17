# Phase 00 — Audit and Journey Lock

**Date:** 10 October 2026  
**Status:** Technical/repository audit established; its original entrance concept was superseded on 11 October 2026. Production assets remain unapproved.  
**Scope:** Creative hierarchy, current candidate implementation, asset readiness, user paths, technical baseline and phase gates.

This is the working record for the current PabePabe flagship iteration. It records what is established, what conflicts, and what must happen next. It does not approve any unreviewed image or claim that the current branch is launch-ready.

## 1. Governing creative direction

The current entrance is governed by [ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md](./ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md). This audit's earlier architectural-perspective concept and narrative are historical and superseded.

**Current entrance proposition: THE SAME KNOB, TWO JOBS.**

The current opening sequence is:

**ORDINARY DOOR + VERIFIED KNOB HARDWARE (400 ms) → ONE HARD CUT TO THE SAME VERIFIED HARDWARE DESIGN ON THE SELECTED BAG (600 ms) → SHOP**

The entrance is capped at 1.5 seconds. It contains no camera walk-in or campaign-film transition. The campaign film is a separate homepage deliverable. Until all four approved production image slots exist, the site bypasses the entrance and shows the shop.

The earlier impossible-perspective family (A–D and the final C grey test) failed unannotated review and is closed. Do not commission another variation. The entrance art direction is now about recontextualizing a real, recognizable everyday object through a precise edit between authentic images—not about an impossible building.

The opening still must read as a deliberate, physical, authored composition. The door remains ordinary and upright, and its handle uses the verified KNOB hardware design. The match cut must align real source images as closely as possible; no morph, fabricated handle, invented bag or generative product rendering.

The locked entrance product is **KNOB Script Bag Long, Black + Canvas**, Shopify product ID `9071191228568`, variant ID `48863316902040`. The 14 Oct 2026 repository catalog read reported HK$2,500 and `available: true`. On 17 Oct, the public PDP still showed HK$2,500 and “Add to cart”, but its pre-order notice promises delivery after 20 June 2026, a date already past; current variant-level purchasability is **UNRESOLVED** and must be verified before launch. The selected product's source images are only 800 × 800 and do not verify the exact hardware identity. The black croc KNOB Script Long Mini remains a comparison reference only, not an approved substitution.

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

2. **The current PR implements the bounded hard-cut entry.** PR #11 adds the two-still cut and safe shop bypass while all four production slots remain empty; the legacy camera journey is QA-only at `?journey=1`. The entrance is 400 ms door hold, one hard cut, 600 ms bag-hardware hold, then shop, maximum 1.5 seconds. Do not restore the flying-bag or film-transition sequence as part of this entrance.
3. **Timing is locked; source imagery is not.** No motion library or camera movement is needed for this two-frame entrance. The selected bag's hardware remains too small in current sources to confirm the exact production part; the stills cannot be approved until the product macro and matching real door-hardware shot exist.
4. **Production plates are not approved.** The asset-approval checklist marks the door, door leaf, fixed jamb, hallway, match plate, mobile crop and derivatives as not approved or still pending.
5. **The hardware is a blocker.** The current hardware image is documented as a provisional 98×98 crop, not a source-accurate high-resolution macro. The existing review candidates must not be silently promoted to production.
6. **The campaign film is missing.** The repository explicitly says the film is pending and the v5 journey MP4 is a walkthrough, not Act III.
7. **Automated tests do not settle art direction.** CI run [38601266383](https://github.com/hydrogenbondss/pabepabe_website/actions/runs/38601266383) passed on code commit `8d5c4e59d056d349171f24e028277feaa4560daa`: 67 unit tests passed, build passed, 166 browser tests passed, 22 skipped, 0 failed. Later PR commits are documentation-only; no new CI run exists for the latest docs-only head. No claim is made of real-iPhone/Safari or screen-reader sign-off. The tests show the bypass mechanics work in automated coverage, not that the final creative is launch-ready.
8. **The merchandising star is a commerce signal.** Preserve scarcity and curation; do not carry stars or floating accents into the entrance sequence as decorative filler.

## 4. Repository and release risk

- The default branch main currently contains only a minimal README. The application candidate is on feature branches, not on main.
- cursor/s-tier-pabepabe is 69 commits ahead of main, as compared on 17 Oct 2026.
- Compared with cursor/pabepabe-production-2ab4, cursor/s-tier-pabepabe is 38 commits ahead and 6 commits behind. These branches have diverged. Before any production merge or deployment, inspect and reconcile the six commits present only on the other branch; do not assume the current creative branch is a drop-in replacement.
- PR #9 remains open and its declared empty-passage/fold-only direction conflicts with this agreed creative lock. It must not be treated as an approval gate passed.
- Repository documents refer to both pabepabe.com and the Shopify host pabepabeofficial.com. Canonical domain, redirects and checkout handoff must be verified before launch.

This audit does not merge branches, deploy, switch the live storefront or promote any production asset.

## 5. User journey rules

The cinematic journey is an invitation, never a toll gate.

- First visit, once approved images exist: ordinary door + real KNOB hardware (400 ms) → one hard cut to the same verified hardware design on the selected bag (600 ms) → shop, within 1.5 seconds. While any production slot is missing or fails to preload, go straight to the shop.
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

### Phase 01 — Verify the two-frame entrance asset plan
The creative idea and runtime are locked: ordinary door still (400 ms), one hard cut, selected bag-hardware still (600 ms), then shop. Confirm the exact hardware model/finish against the selected KNOB Script Bag Long, Black + Canvas. Do not add a camera walk-in, flying bag or film transition to the entrance.

### Phase 02 — Produce and approve real assets
Capture the selected Bag Long's hardware macro and the matching hardware installed on a real, ordinary door, with separately composed phone and desktop frames. Source minimum is 2048 px on the long edge. No digital hardware transplant, generated product details or enlargement of the provisional 98×98 crop. The campaign film is a separate deliverable and does not block the entrance-specific implementation gate.

### Phase 03 — Enable the hard cut only after asset approval
The candidate code is already in PR #11 and currently bypasses safely while image slots are empty. Once all four production images are approved and configured, review the rendered pair at actual desktop and phone sizes; then verify preload/failure behavior, user-interaction cancellation, skip, keyboard/touch and reduced-motion paths. No merge, public enablement or deployment is implied by this audit.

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
