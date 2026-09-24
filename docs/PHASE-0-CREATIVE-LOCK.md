# Phase 0 — Creative Lock Checklist

**Purpose:** Make the master brief actionable without writing production site code.  
**Canonical source:** [`MASTER-CREATIVE-DIRECTION.md`](./MASTER-CREATIVE-DIRECTION.md)  
**Rule:** No Phase 1 major implementation until every **LOCKED** row below is coherent and every **NEEDS DECISION** / **GAP** is acknowledged.

Status legend:

| Status | Meaning |
|---|---|
| **LOCKED** | Direction settled; implementers must follow |
| **NEEDS DECISION** | Creative/product choice still requires human input before build |
| **GAP vs v5** | Current v5 preview does not yet match the lock |

---

## Deliverables from the brief (§22 Phase 0)

| # | Deliverable | Doc | Status | Notes |
|---|---|---|---|---|
| 1 | Homepage visual direction | `VISUAL-SYSTEM.md`, `MASTER` §§01–03, 07–16 | **LOCKED** | Night Navy / Warm Cream / near-black commerce; door → world → film → shop |
| 2 | Exact experience sequence | `HOMEPAGE-SEQUENCE.md` | **LOCKED** | Arrive→Enter→Discover→Experience→Desire→Shop mapped to Acts I–IV |
| 3 | Film treatment (18–24s) | `FILM-TREATMENT.md` | **LOCKED** (brief) / **NEEDS DECISION** (assets) | Brief locked; campaign film does not exist yet |
| 4 | First-frame transition (entry match) | `FILM-TREATMENT.md`, `HOMEPAGE-SEQUENCE.md` | **LOCKED** (principle) / **NEEDS DECISION** (mechanism) | Principle locked: no sudden video player; pick cleanest match-cut after tests |
| 5 | Final-frame transition (exit to shop) | `FILM-TREATMENT.md`, `HOMEPAGE-SEQUENCE.md` | **LOCKED** (principle) / **NEEDS DECISION** (end frame) | Final frame + first shop frame designed together |
| 6 | Star system | `STAR-SYSTEM.md` | **LOCKED** | Scarcity + irregular orbit/wobble; not BEST SELLER badge |
| 7 | Typography | `VISUAL-SYSTEM.md` | **LOCKED** | Utilitarian sans/mono + Instrument Serif editorial |
| 8 | Palette | `VISUAL-SYSTEM.md` | **LOCKED** | `#0E1B3D` Night Navy · `#F5EFDD` Warm Cream · near black for commerce |
| 9 | Motion rules | `MASTER` §03, `HOMEPAGE-SEQUENCE.md` | **LOCKED** | Physical, slow, camera-based; avoid glow/particles/neon |
| 10 | No-go list | `MASTER` §21 | **LOCKED** | Hard nos unchanged |

---

## Architecture lock (must carry into Phase 1)

| Requirement | Status | Notes |
|---|---|---|
| One source → one build → one deploy | **LOCKED** | Production must not keep v5 loader architecture |
| No pinned CDN HTML snapshots / browser-time HTML replacement | **LOCKED** | See `V5-GAP-ANALYSIS.md` (`boot.js` rehydrate) |
| No mystery external CSS/JS bundles for core behaviour | **LOCKED** | |
| No disconnected Vercel services for core site behaviour | **LOCKED** | Fragmented preview stack is reference-only |
| Product data model + independent product routing | **LOCKED** (requirement) | Implementation is Phase 1 |

---

## Gaps vs current v5 preview (honest)

| Topic | Status vs v5 |
|---|---|
| Door → surreal world → shop continuous scroll | **GAP vs v5** partially: v5 has door→sky→shop **without** campaign film act |
| Campaign film as emotional centre | **GAP vs v5** — missing entirely |
| `docs/v5-journey.mp4` | **GAP vs v5** — this is a **site walkthrough**, not the campaign film |
| Cream glow / excessive atmosphere | **GAP vs v5** — polish reduced it; master still forbids excessive glow |
| Star as merchandising + environment | Partial match — orbit motif exists; scarcity/wobble rules need Phase 4 fidelity |
| Commerce calm (Camper Lab discipline) | Largely aligned as reference — keep attitude, not copy |
| Production architecture | **GAP vs v5** — fragmented CDN / `boot.js` / multi-Vercel |

Full map: [`V5-GAP-ANALYSIS.md`](./V5-GAP-ANALYSIS.md).

---

## What still needs a human before Phase 2 (homepage experience)

1. **Commission / schedule the real Collection campaign film** (18–24s) — or approve a temporary placeholder policy for Phase 2 scaffolding only.
2. **Choose entry match-cut option** after tests (camera push / object-fills-frame / other).
3. **Design film exit frame + shop first frame as a pair.**
4. **Confirm which SKUs get surreal-star scarcity** (few, not many).
5. **Confirm commerce ground:** near-black interface framing vs v5’s cream/white shop — master locks near black for commercial interface; reconcile with Camper-calm reference in Phase 1 tokens.

---

## Phase 0 exit criteria

Phase 0 passes when:

- [x] Master brief is in-repo as canonical document
- [x] Sequence, film, star, visual, gap, and roadmap docs exist
- [x] Architecture one-source rule is documented as **LOCKED**
- [ ] Humans acknowledge **NEEDS DECISION** items (film assets / shoot / match-cut choice)
- [ ] Explicit go / no-go to start Phase 1 technical foundation only

**No major homepage rebuild and no Shopify theme work in Phase 0.**
