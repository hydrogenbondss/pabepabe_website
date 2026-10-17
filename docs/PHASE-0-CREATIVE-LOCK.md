# Phase 00 — Audit and Creative Lock Checklist

**Purpose:** establish one coherent brief, a trustworthy technical baseline and a user journey before concept production or code changes.  
**Audit record:** [PHASE-00-AUDIT.md](./PHASE-00-AUDIT.md)  
**Current entrance concept authority:** [ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md](./ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md)

| # | Deliverable | Status | Gate |
|---|---|---|---|
| 1 | Brand and world principle | **LOCKED** | Functional surrealism expressed through real everyday objects, authored context shifts and source-accurate product imagery. |
| 2 | Homepage entrance | **RUNTIME LOCKED; ASSETS BLOCKED** | Ordinary door + verified production KNOB hardware (400 ms) → one hard cut to matching hardware on KNOB Script Bag Long, Black + Canvas (600 ms) → shop; maximum 1.5 seconds. Campaign film is a separate homepage deliverable. |
| 3 | Entrance creative concept | **LEAD FOR STORYBOARD** | The Same Knob, Two Jobs; the former perspective-junction family is closed after A–D and final C failed. No visual asset is approved. |
| 4 | Product source truth | **SKU SELECTED; PURCHASABILITY / ASSET / HARDWARE BLOCKED** | KNOB Script Bag Long, Black + Canvas, Shopify product 9071191228568 / variant 48863316902040. The 17 Oct public PDP shows HK$2,500 / “Add to cart” but also an outdated pre-order notice; variant-level purchasability remains unresolved. Existing 800×800 images cannot verify the exact lock or support the production macro. Do not substitute Long Mini or KNOB Mini. |
| 5 | Door / setting / hardware assets | **NOT APPROVED** | Old plates are rejected or pending; source-accurate KNOB macro and matching door shot are required. |
| 6 | Campaign film | **MISSING / SEPARATE DELIVERABLE** | Real 18–24 second editorial film is pending. Its placement and any film-specific entry/exit treatment are independent of the 1.5-second entrance; the walkthrough MP4 is not Act III. |
| 7 | Typography, palette and ecommerce personality | **RETAIN WITH SCOPE** | Preserve the broader system where it serves the brand; no night-sky palette or old entrance artwork is approved for this background. Sample current approved brand assets before locking scene materials/colours. |
| 8 | Motion and access rules | **HARD-CUT CODE IN PR; MANUAL QA PENDING** | One hard cut only; retain shop-first fallback, preload failure/user-interaction cancellation, skip, returning-visitor bypass, reduced motion, keyboard and touch. The old camera journey is QA-only at `?journey=1`. Real-phone/Safari and screen-reader checks are not claimed. |
| 9 | Commerce and direct routes | **PRESERVE, THEN QA** | A visitor may shop directly; the narrative must never become a mandatory gate. |
| 10 | Branch and release baseline | **BLOCKED FOR DEPLOYMENT** | Reconcile the branch divergence and verify CI/build before selecting a release base. |

## Phase 00 acceptance

- [x] Current conflicts and approved creative principle recorded.
- [x] Existing implementation and asset blockers inspected.
- [x] Phase gates and user-path rules recorded.
- [x] Target KNOB catalog identity selected and Shopify product/variant IDs recorded.
- [ ] Source-quality image pair and exact production hardware model/finish verified; current images are insufficient.
- [x] Perspective-junction family A–D and final C test recorded as rejected.
- [x] New lead direction and story sequence recorded in ENTRANCE-CREATIVE-DIRECTION-2026-10-11.md.
- [ ] Source-quality hardware macro and door photograph reviewed and approved; the current 800×800 images do not verify the production hardware.
- [x] CI/build/E2E passed on code commit `8d5c4e5`; latest docs-only PR commits do not have a new CI run.
- [ ] Production branch lineage, canonical domain, real-device/accessibility QA and the current PR head verified before release.

**This checklist does not authorize asset promotion, merge or deployment.** The bounded hard-cut implementation is present in unmerged PR #11 and safely falls back to the shop while all four production image slots are empty. The next production gate is source-accurate photography and hardware verification—not another entrance concept or motion-library build.
