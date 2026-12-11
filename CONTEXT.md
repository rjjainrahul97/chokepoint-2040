# Where to look

Read CLAUDE.md first (rules). Then load only the row you need.

| You want to | Read | Then work in |
|---|---|---|
| Understand the game and its elements | docs/DESIGN.md | |
| Change a rule or feature | docs/WORKFLOWS.md (stages 01 to 03) | board/src/template.html, v3/*.js |
| Check or rerun balance | docs/BALANCE_LOG.md, docs/WORKFLOWS.md (stage 04) | board/tools/ |
| Publish to the live site | docs/WORKFLOWS.md (stage 05) | the site repo, chokepoint/ |
| See what changed and when | CHANGELOG.md | |
| See what worked, what failed, what needs more work | docs/LEARNINGS.md | |
| Check how easy the repo is to pick up | docs/ICM_CHECK.md | |
| Work on the v3 playtest page | docs/V3_TURN_RESOLVER.md, docs/V3_PLAYTEST.md | v3/ |
| Work on the 2035 or 2040 games | BUILD_STATE.md, docs/NEXT_VERSION_PLAN.md | src/, legacy-2040/ |
| Change the map | CLAUDE.md (map rule), tools/make-map.mjs | src/map-data.js |

## Folders
| Folder | What it is | Status |
|---|---|---|
| board/ | The current game: one-file board with the economy underneath. Live at rjjainrahul97.github.io/chokepoint | Current |
| board/src/ | Page source (HTML, CSS, JS in one template) | Edit here |
| board/tests/ | Build check and four smoke games (run by `npm test`) | |
| board/tools/ | Balance runner and report | |
| v3/ | Rules engine, canonical for the board, plus the v3.2.4 playtest page at /chokepoint-2040/v3/ | Current engine |
| src/ | CHOKEPOINT 2035 v2.0 page (root URL) and the shared map data | Older game, kept |
| legacy-2040/ | CHOKEPOINT 2040 v1.3 | Older game, kept |
| review-*/ | Frozen review snapshots | Never edit |
| design/, docs/V*.md, docs/history/ | Earlier design records | Reference |
| tests/, tools/ | Tests and sweeps for v1 to v3 | Kept running |
| test-results/ | Old browser-check output | Archive |
