# CHOKEPOINT: start here

A free, mobile-first strategy game about national AI: play your country's real hand. Owner: Rahul (rjjainrahul97).
The current game is the board in `board/` (live at https://rjjainrahul97.github.io/chokepoint/). Next: read CONTEXT.md.

## Rules for any person or AI working here
1. Latest request from Rahul governs. Planned features are not shipped features; never mark an untested check as passed.
2. One home per fact: rules in docs/DESIGN.md, balance in docs/BALANCE_LOG.md, steps in docs/WORKFLOWS.md, history in CHANGELOG.md.
3. One copy of the rules engine: `v3/`. The board bundles it at build time; do not fork it.
4. Never remove a working feature. Add a smoke check for every new one (board/tests/).
5. Run `npm test` before every commit. Run `npm run sim:board` after any balance change and log it.
6. Publish to the live site only after Rahul says yes. Deploy steps: docs/WORKFLOWS.md stage 05.
7. Static HTML, CSS and JS only. No server, runtime LLM, paid service or tracking. Node and Python are dev tools only.
8. Characters are original archetypes, not real leaders. Respect every country. Original art only.
9. Preserve old saves, old routes (/, /v3/, /legacy-2040/) and history. Never edit review-*/. Delete nothing without asking.
10. Keep private feedback, screenshots and personal identifiers out of this public repo.

## Map rule (legal)
India's external boundary must match the Government of India's official depiction (Survey of India; publishing a
non-conforming map of India is an offence under the Criminal Law Amendment Act 1961, s.2(2)). src/map-data.js is built
by tools/make-map.mjs from Natural Earth's India point-of-view data and copied to legacy-2040/ and review-*/;
tests/map-india.test.mjs guards it. The board reads the same file. Never regenerate it from default world boundaries.

Earlier, longer versions of this file: docs/history/.
