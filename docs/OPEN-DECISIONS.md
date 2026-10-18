# Open Decisions and External Dependencies

**Current visual authority:** [PABEPABE-VISUAL-GRAMMAR-RESEARCH-2026-10-18.md](./PABEPABE-VISUAL-GRAMMAR-RESEARCH-2026-10-18.md) and [ENTRANCE-CONCEPT-HYPOTHESES-2026-10-18.md](./ENTRANCE-CONCEPT-HYPOTHESES-2026-10-18.md). **Current product authority:** [EVERGREEN-KNOB-CAMPAIGN-REVIEW-2026-10-18.md](./EVERGREEN-KNOB-CAMPAIGN-REVIEW-2026-10-18.md). The four-scene evergreen KNOB assignment supersedes earlier five-scene plans. These are working decisions, not final artwork approval.

## Creative decisions and production gates

1. **Homepage experience — current direction.** Wall-first entrance with one impossible architectural reveal → plain wooden door with source-faithful KNOB hardware on the right third → scroll-controlled approach/opening/crossing → four-scene evergreen KNOB editorial campaign → collection resolves into real ecommerce imagery. The door is not centred as the hero; the wall carries the image. The flying Script Long Mini guide/hallway interstitial is removed. PR #11's hard-cut-only route and PR #12's old flight-led implementation are not approved production experiences.
2. **Entrance concept — current direction selected for development, not approved art.** Develop **The Wall Refuses to Turn** using [the current concept/still brief](./ENTRANCE-CONCEPT-DECISION-2026-10-18.md). The wall carries one deep reveal that passes behind its near corner, re-emerges through the front plane, then aligns horizontally with the KNOB's height. The door is plain wood in the right third. The silver product detail is a round backplate plus short protruding cylindrical lock with a key-slot face—not a generic round doorknob. Test the still at thumbnail size and in perspective before any video.
3. **Reference hierarchy.** Tim Walker is the primary photography/world-building reference; Shona Heath is a key reference for physical set design. Carlijn Jacobs informs contemporary editorial wit and Viviane Sassen informs colour/shadow selectively. References should guide principles, not produce imitation.
4. **Campaign film — four-scene evergreen KNOB allocation (current).**
   - Fruit Weather — **KNOB Script Bag Small + KNOB Script Large**. No Mini, Long or Long Mini in this scene.
   - The Unfinished Post — **Olive Canvas KNOB Tote + all-leather KNOB Tote**.
   - Script Garden — **KNOB Script Bag Long + KNOB Script Long Mini**. Source the new/unreleased Long Mini from PB14; its public name is KNOB Script Long Mini, not “Baguette”. Exclude the unsold croc-blue sample.
   - The KNOB Collection — **KNOB Mini + KNOB bag SMALL + KNOB bag LARGE**.
   - **On-Off is excluded from this campaign**, though it remains an ordinary catalogue product.
5. **Wardrobe.** Phoebe Philo-inspired restraint with selective Comme des Garçons-inspired silhouette disruption. This is a styling principle, not copied looks. Final garments, casting and scene-by-scene outfits remain open.
6. **Social image system.** The entrance and each campaign scene need independently composed website landscape, Instagram-feed portrait and 9:16 vertical assets, plus supporting stills/carousel sequences. No single image should be blindly cropped to every placement. Exact export crops to be confirmed at publish time.
7. **Source-quality bag/hardware assets.** Verify the actual silver hardware model and finish from a sharp source. Existing 98×98 KNOB crop is provisional. PB14 product photos are object references, not campaign photography; 800 px exports are for blocking only. Do not regenerate, transplant or distort the hardware or bag.
8. **Film timing and seams.** Target 18–24 seconds, subject to edit. Plan door-to-first-scene and final-scene-to-ecommerce compositions together using actual approved frames. No generated placeholder or website walkthrough may be represented as campaign footage.
9. **Current code mismatch.** The campaign data/runtime still reflects earlier flight/hard-cut assumptions. Retarget implementation and tests only after entrance composition and the four-scene evergreen KNOB storyboard have been approved. PR #12 currently has one CI unit-test failure: tests expect the older beat order; this is not a green release candidate.
10. **Product availability truth.** KNOB Script Bag Long, Black + Canvas is a separate publicly listed catalogue item (product ID 9071191228568 / variant ID 48863316902040). Older repository reads reported HK$2,500 and available=true, but the public page previously showed a past-dated pre-order notice and stock-instability warning. Current variant-level inventory/fulfilment must be verified through authorized Shopify/admin before launch. KNOB Script Long Mini is new/unreleased and should be sourced from PB14 product references, not inferred from the older Long listing. Confirm planned release variant and launch status before publication.
11. **Try-on experience.** Proposal: a “Try it on” enhancement on compatible product pages, prioritizing true-to-scale WebAR with source-faithful 3D assets. Vendor, asset cost, integration, browser support, privacy and analytics remain unverified. It is not implemented and no vendor has been contacted.
12. **Membership.** Proposal: Visitor → Collector → Keeper, with benefits such as early access, archive previews and care/service perks rather than blanket discounts. Proposed rolling 12-month spend thresholds need validation against actual margins and operational ability before implementation.

## Remaining catalog, operations and release checks

- Verify exact product/variant names, colourways, stock, prices and product-page claims before shooting and launch.
- Confirm licensing, model releases and source ownership for any existing editorial imagery.
- Confirm social handles, canonical domain, redirects, SEO URLs, returns window, dispatch times and shipping policy.
- Reconcile branch divergence and the current CI failure; no merge or production deployment is approved by this document.
- Maintain direct product/cart routes, a clear skip-to-shop action, reduced-motion alternative and separately composed portrait layouts.
