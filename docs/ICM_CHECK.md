# Pickup check (ICM)

How easily a new person or AI can pick this repo up, scored against the Interpretable Context Methodology
(github.com/RinDig/Interpretable-Context-Methodology): layered context, routing files under 80 lines, reference
files under 200 lines, one home per fact, stage contracts with audits and checkpoints, outputs kept apart from sources.
ICM is built for AI workflow folders, so the checks are adapted to a code repo. Each check scores 0, 1 or 2.

| Check | 30 Nov 2026 | 11 Dec 2026 | Evidence now |
|---|---|---|---|
| 1. Orientation file is short and current (layer 0) | 1 | 2 | CLAUDE.md, 24 lines |
| 2. A routing file says what to load for each task (layer 1) | 0 | 2 | CONTEXT.md, 29 lines |
| 3. One home per fact, no duplicate sources | 0 | 2 | Engine only in v3/; AGENTS.md points to CLAUDE.md |
| 4. The current version's source is in the repo | 0 | 2 | board/ (was only in a Claude project folder) |
| 5. Stage contracts: inputs, steps, outputs, audit, checkpoints | 1 | 2 | docs/WORKFLOWS.md |
| 6. Routing files under 80 lines, references under 200 | 1 | 1 | BUILD_STATE.md 448, NEXT_VERSION_PLAN.md 328, V3_TURN_RESOLVER.md 209 |
| 7. A design reference defines every element | 1 | 2 | docs/DESIGN.md |
| 8. One command runs every audit | 1 | 2 | `npm test`, 85 tests including the board |
| 9. Outputs kept apart from sources | 1 | 1 | test-results/ (old output) still committed; board/index.html is committed because Pages serves it |
| 10. Change and decision history | 1 | 2 | CHANGELOG.md, docs/BALANCE_LOG.md |
| **Total (of 20)** | **7** | **18** | |

To reach 20: split BUILD_STATE.md and the two long plans into dated files under docs/history/, and move test-results/
there too (both need Rahul's yes, since links and history would move).
