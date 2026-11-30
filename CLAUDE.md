# CHOKEPOINT contributor entry point

Read [docs/NEXT_VERSION_PLAN.md](docs/NEXT_VERSION_PLAN.md) in full before implementing the next version. It contains Rahul's current goal, inspected gaps, chosen game logic, phases and acceptance tests. Read [BUILD_STATE.md](BUILD_STATE.md) for verified current state and recovery.

Current release: CHOKEPOINT 2040 v1.3, 28 turns; see BUILD_STATE for deployment evidence. Next target: CHOKEPOINT 2035 v2, 18 turns. The next-version plan is specified, not implemented. Pull the latest main branch; do not infer new features from a design preview or an old chat. Latest user instructions take precedence.

Use one deterministic browser JavaScript resolver for actual turns, previews and forecasts. Preserve old saves, current useful assets, the shared public URL and rollback history. Implement real contractual gates, elective borrowing and actor incentives before expanding portraits. No new paid service, runtime LLM, server or Python runtime.

Inspect before changing; test each change; record observed evidence and known gaps. Do not mark planned acceptance tests as passed. Do not copy protected game code/art or upload private feedback screenshots.

Immediate repair note: v1.3 adds elective credit and the thesis/outcome explainer to the current 28-turn game. Fixed-term maturity, new contracts/diplomacy, 18-turn horizon and leadership changes remain pending. Read BUILD_STATE for actual release status. Artwork request and usage: [docs/ART_ASSET_BRIEF.md](docs/ART_ASSET_BRIEF.md); cast: [design/portrait-manifest.json](design/portrait-manifest.json). Do not call requested assets supplied or the broader v2 complete.

Current playability release: CHOKEPOINT 2035 v2.0, 18 turns. Read docs/PRODUCT_REVIEW_V2.md and the latest BUILD_STATE card. The supplied 38 portraits are integrated. The new facade adds encounters/contracts/crises over the retained economic settlement. Keep the 2040 legacy route and both storage keys. Do not report fixed-term debt or a general diplomatic inbox as complete.

Next design direction (29 Nov 2026): read [docs/V3_TURN_RESOLVER.md](docs/V3_TURN_RESOLVER.md). A separate playtest build lives in v3/ (engine, rule-based bots, page) and is served at /v3/. It does not touch src/ or the main game's saves. From v3.1 the browser engine (v3/engine.js) is the source of truth; design/v3-resolver/model2.py records the three-country v3.0 rules. Calibrate with tools/v3-bot-sweep.mjs and keep tests/v3-*.test.mjs passing. Its thesis supersedes the older plan where they conflict. Merge v3 rules into the main game only after the human playtest passes.

Next build: docs/V3_2_PLAN.md, one step per session. Step 1 (world events calendar and crisis meters, v3/world.js) is done (30 Nov 2026). Next is Step 2 (research tracks and breakthroughs), then pacts, then speed work.
