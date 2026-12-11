# CHOKEPOINT: how work flows

Five stages, in order. Each has inputs, steps, outputs and an audit that must pass before the next stage.
A human checkpoint sits after stage 01 (design) and before stage 05 (deploy).

## 01 Design a change
| Inputs | Where | Why |
|---|---|---|
| Element definitions and gaps | docs/DESIGN.md | What exists and what is broken |
| Latest balance run | docs/BALANCE_LOG.md (top section) | Numbers the change must move |
| Rahul's request | the AI Work Tracker row GAME-002, or the chat | Scope |

Steps: 1. Name the element and the measure it should move. 2. Write the expected effect, with [ASM] on any guessed number.
Output: a short note in CHANGELOG.md under "Unreleased". Audit: no working feature is removed. **Checkpoint: Rahul agrees.**

## 02 Build
| Inputs | Where |
|---|---|
| Board page source | board/src/template.html |
| Rules engine (canonical, shared with the v3 playtest) | v3/*.js |
| Map (India official boundary, never regenerate) | src/map-data.js |

Steps: 1. Edit the template or v3/. 2. `npm run build:board` writes board/index.html.
Output: board/index.html. Audit: build prints `ok`; no `%NAME%` placeholder left (stage 03 checks).

## 03 Test
Steps: `npm test` (v1 to v3 suites plus board/tests: build check and four smoke games covering all 7 countries,
both scenarios, cards, retaliations, the national plan and the report).
Output: test summary. Audit: 0 failures. Add a smoke check for every new feature.

## 04 Balance
Steps: `npm run sim:board` (about 2 minutes on 4 cores, 25,088 games). Compare with the top run in BALANCE_LOG.md.
For crisis comeback by seat: `python3 board/tools/comeback.py '<raw results>/sh*.json'`.
Output: a new top section in docs/BALANCE_LOG.md (raw JSON stays out of Git); add what you learned to docs/LEARNINGS.md. Audit: say plainly if any measure got worse.

## 05 Deploy
Live URL: https://rjjainrahul97.github.io/chokepoint/ (Rahul's site repo, folder chokepoint/). Same file also serves at /chokepoint-2040/board/.
Steps: 1. **Checkpoint: Rahul says yes to publish.** 2. Merge to main here. 3. Copy board/index.html to the site repo:
`sed 's|<meta name="claude:search" content=|<meta name="description" content=|' board/index.html > ../rjjainrahul97.github.io/chokepoint/index.html`
4. Commit and push the site repo; check the Pages deployment succeeds. 5. Add a CHANGELOG entry and update the tracker row.
Audit: the live page loads, India's map boundary is unchanged, and the site copy matches this repo's build.
