# Repository working instructions

- Current direction (30 Nov 2026): read [README.md](README.md) and [docs/V3_TURN_RESOLVER.md](docs/V3_TURN_RESOLVER.md) for the game's philosophy, rules and roadmap. Then read [docs/V3_2_PLAN.md](docs/V3_2_PLAN.md) for the next step and [BUILD_STATE.md](BUILD_STATE.md) for verified state. [docs/NEXT_VERSION_PLAN.md](docs/NEXT_VERSION_PLAN.md) covers only the older 2035 game in `src/`. The latest user request governs.
- Current v1.3 repair retains 2040/28 turns and adds elective credit plus the thesis/outcome brief. See BUILD_STATE for release verification. Target v2 is CHOKEPOINT 2035, 18 half-years, 2027 H1 through 2035 H2. Planned mechanics are not shipped mechanics.
- Preserve the existing public URL, useful assets, legacy saves and rollback history. No unrelated deletions, permission changes or paid services.
- Keep deterministic JavaScript rules authoritative across turns, gates, forecasts and tests. No server/Python/runtime LLM needed.
- Prioritise elective project finance, enforceable scoped contracts, negotiating actors, varied state-driven decisions and warned preventable failures. Follow the plan's causal vertical slice before content/art expansion.
- Run relevant tests, verify actual browser behaviour before deployment, verify deployed root after deployment, and update durable build evidence. Never claim a planned test passed.
- Keep private feedback screenshots and personal identifiers out of the public repository. Use original art and fictional representatives.

Current revision: CHOKEPOINT 2035 v2.0 uses schema 4 and 18 turns. Read docs/PRODUCT_REVIEW_V2.md and the newest BUILD_STATE entry before the historical planning records. Preserve legacy-2040/ and its separate save key. Existing *.test.mjs regression files now target engine-legacy.js; modern.test.mjs targets the new engine facade.
- Next design direction (29 Nov 2026): [docs/V3_TURN_RESOLVER.md](docs/V3_TURN_RESOLVER.md). Playtest build in `v3/` served at /v3/, separate from `src/`. From v3.1 `v3/engine.js` is the source of truth; `design/v3-resolver/` Python records v3.0 and is never a runtime. Do not report v3 rules as part of the main game.

Maps: India's external boundary must match the Government of India's official depiction (Survey of India; publishing a non-conforming map of India is an offence under the Criminal Law Amendment Act 1961, s.2(2)). src/map-data.js is built by tools/make-map.mjs from Natural Earth's India point-of-view data and copied to legacy-2040/ and review-*/; tests/map-india.test.mjs guards it. Never regenerate it from default world boundaries.
