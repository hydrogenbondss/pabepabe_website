# Branch reconciliation

Resolves [OPEN-DECISIONS.md](OPEN-DECISIONS.md) item 15. Written 2026-11-21, ahead of the release merge. **No branch has been changed by this document** — it is analysis plus a recommended sequence. Merging is a separate, confirmed step.

## The four branches that matter

| Branch | Tip | Role |
| --- | --- | --- |
| `main` | `0fa67a33` | Deploy target. |
| `kimi/ecom-legal-security-ux` | `9f97065b` | Release candidate. Descends from the `cursor/s-tier-pabepabe` line (19 Oct threshold work) plus the e-commerce, legal, security and UX work of 19 Oct – 21 Nov. PR #17. |
| `cursor/s-tier-pabepabe` | `87e1907b` | Ancestor line of the candidate. Fully contained in it. |
| `cursor/pabepabe-production-2ab4` | `7d469d79` | Diverged 24 Sep. Carries six commits that never entered the s-tier line. |

## The six stranded commits (all documentation, zero code)

Oldest first, exactly as they sit on `cursor/pabepabe-production-2ab4`:

| Commit | Date | Change |
| --- | --- | --- |
| `733381e2` | 25 Sep | **Adds** `docs/PHASE-1B-SIGNATURE-DIRECTION.md` (+387) |
| `8e977245` | 25 Sep | **Adds** `docs/PB14-CAMPAIGN-DIRECTION.md` (+257) |
| `8926edef` | 25 Sep | Edits `docs/README.md` — wires Phase 1B / PB14 sources of truth (±44 lines) |
| `0234c783` | 25 Sep | Edits `docs/PHASE-ROADMAP.md` — Phase 1B creative acceptance gate (±205 lines) |
| `56ff4d90` | 27 Sep | Edits `docs/SHOPIFY-BUILD-PLAN.md` — points the plan at the then-approved journey (±25 lines) |
| `7d469d79` | 27 Sep | Edits `docs/AWARD-REFERENCES.md` — marks superseded journey research (±4 lines) |

Verified 2026-11-21 via the GitHub API: the two added files do not exist on the candidate branch; the four edited files exist there but without these edits.

## Assessment

- **Nothing here blocks the e-commerce work or the build.** All six commits touch only `docs/`.
- The two **added** files (`PHASE-1B-SIGNATURE-DIRECTION.md`, `PB14-CAMPAIGN-DIRECTION.md`) are self-contained. They cannot conflict, and the PB14 campaign direction still feeds the entrance/campaign workstream.
- The four **edits** landed on files that have evolved since on the release line, and parts of what they record were superseded by the 19 October creative lock (see the header of `docs/OPEN-DECISIONS.md`: the root `PABEPABE_CREATIVE_ROADMAP.md` is now the source of truth for the journey). In particular, `56ff4d90` points the Shopify plan at the pre-19-Oct journey.

## Recommended sequence (at merge time, with the user's confirmation)

1. Cherry-pick the two self-contained additions — no conflicts are possible:
   ```
   git cherry-pick 733381e2 8e977245
   ```
2. Skip `8926edef`, `0234c783`, `56ff4d90`, `7d469d79` unless the entrance workstream wants them for history; their content is superseded by the 19 Oct lock and the current roadmap. If wanted, cherry-pick in date order and expect trivial conflicts in `docs/README.md` and `docs/PHASE-ROADMAP.md`.
3. After the release merge, delete the stale experiment branches. Fully merged or abandoned as of 2026-11-21: `fix/storefront-heading-catalog` (tip `0a973dad` is already in the candidate), `cursor/pabepabe-creative-lock-2ab4`, `cursor/pabepabe-preview-prototype-2ab4`, `cursor/pabepabe-site-audit-2ab4`, `cursor/pabepabe-master-roadmap`, `assistant/*`, `audit/*`, `circleci-project-setup`, `docs/*`, `grok/*`, `proposal/*`, `qa/*`, `reference-assets/*`, `restore/*`, `split/*`, `visual-review-*`. Keep `cursor/pabepabe-production-2ab4` until step 1 is done, and keep `cursor/s-tier-pabepabe` until the release merge is complete.

## What was NOT done

- No cherry-pick, merge, branch deletion or force-push. Repository state changes happen only on explicit confirmation, and the final merge belongs to the Kimi Code step.
