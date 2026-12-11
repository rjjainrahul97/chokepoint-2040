# CHOKEPOINT v3.2.4: red tape and the sovereign lab (separate route)

> Board game (v4, Dec 2026) changes are logged in CHANGELOG.md and docs/BALANCE_LOG.md. This file records v1 to v3.2.4 builds.

Build ID: CP-V3.2.4-20261201
Status: LIVE PLAYTEST ROUTE at /v3/. Older saves are ignored (version v3.2.4).

[SRC] Why: Rahul's thesis (written up after the Sarvam token-factory debate) is that Indian builders face a double whammy, little money and heavy regulation, and that a frontier play should exist without being the only race. The game modelled the money gap and the lab race, but not regulation, and it made every lab below the frontier worthless.

[SRC] What changed:
- **Red tape** (per country, [ASM]): India and EU 30%, Indonesia 20%, Australia and US 15%, UAE and China 5%.
  - That share of infrastructure and lab money waits a year for approvals, and a quarter of it is lost to delays.
  - Private investors put in less, by half the red-tape rate.
  - Optional "Cut red tape": costs 0.5 and 2% confidence, and lowers red tape by 10 points (floor 5%). Bots never cut it.
  - On screen: a red-tape line in "Your hand now", the cut in section 4, the held amount on results, the share line, and reform headlines.
- **Sovereign lab:** below the frontier, a lab earns from home adoption once it reaches 40% of the frontier. The lab help text says so.
- India's real-hand test plan now includes a 10% sovereign lab.

[SRC] Measured, Calm:
- India: no lab 241, 10% sovereign lab 264, early red-tape cuts 271, all-in lab race 156.
- EU: red-tape cuts take it from 268 to 290.
- Pars (Calm): India 226, UAE 413, EU 212, Indonesia 216, Australia 154. Bots still miss every goal; all-bot games have no crises.

[SRC] Tests: npm test, 79 passed (new: sovereign lab beats no lab and the race still loses; red tape holds and releases builds; cuts pay for India; bots never cut). The Chrome check passed, including two red-tape cuts (30% to 10%) and 32 of 32 ghost forecasts.

[GAP] Red-tape rates and the sovereign threshold are design judgement, not sourced. Indonesia's scores swing sharply with small plan changes; that belongs in recalibration. No human has played this.

Rollback: revert this commit; the map fix (01f36f1) is the previous commit.

---

# Map fix: India's official boundary on every route (30 Nov 2026)

Build ID: CP-MAP-IND-20261130
Status: LIVE on /, /v3/, /legacy-2040/, /review-2035/, /review-v12/, /review-v13/. No game rules changed.

[SRC] Why: a tester pointed out that the world map showed India without Gilgit-Baltistan, PoK and Aksai Chin. The map came from Natural Earth's default (de facto) boundaries. In India, publishing a map of India that does not conform to Survey of India maps is punishable with up to six months' imprisonment, a fine, or both (Criminal Law Amendment Act 1961, s.2(2)).

[SRC] What changed:
- tools/make-map.mjs now builds from Natural Earth 10m countries, India point of view (public domain).
  - That data places Jammu and Kashmir and Ladakh in full (including Gilgit-Baltistan, PoK and Aksai Chin) and Arunachal Pradesh inside India.
  - It is simplified to about the old size (58 KB) and fitted to the old projection, so every label, crop and arc stays put (India's label moved 1 px).
- The same src/map-data.js is copied to all five map copies. Cache versions bumped: map v=2; v3 modules v=6.
- tests/map-india.test.mjs:
  - checks that Gilgit, Muzaffarabad, Aksai Chin, Leh, Itanagar and Delhi fall inside India and outside China on the drawn map (the old map fails this check)
  - checks that all five copies are identical
- CLAUDE.md and AGENTS.md carry the rule so no agent regenerates from default boundaries.

[SRC] Tests: npm test passed; the v3 Chrome check passed; all six routes load with no page errors.

[GAP] Natural Earth's India view is a faithful small-scale rendering of India's claim, not a Survey of India-certified outline. Around the Shaksgam valley (Trans-Karakoram Tract) it gives part of the tract to China; at game scale that is about a pixel. Not legal advice.

Rollback: revert this commit (not advised: it restores the non-conforming map).

---

# CHOKEPOINT v3.2 Step 4, part 1: clarity visuals and speed folds (separate route)

Build ID: CP-V3.2-S4A-20261130
Status: LIVE PLAYTEST ROUTE at /v3/. Game rules unchanged (version v3.2.3, saves compatible). Main 2035 game unchanged.

[SRC] What changed (Rahul chose bundle A):
- **Weakest-link chain** (turn and result screens): five links, thicker when stronger. The weakest one glows with a crack. On results, each link shows what was built, and last year's weak link snaps whole once fixed.
- **"Why prosperity moved" flow chart** (results): money by line feeds five driver boxes (compute, adoption, innovation, frontier lab, the frontier moving on), and bands into prosperity show each driver's share.
  - `explainChange` in v3/engine.js splits the change exactly (Shapley values over the five inputs of the prosperity formula), so the parts always add up.
  - The facilitator's swing panel now names the top driver.
- **Ghost bars on crisis meters:**
  - Turn screen: next year's meter if you keep this plan, assuming players who have not moved yet play as bots. It refreshes when you release a slider. A crisis projected for next year raises an alert.
  - Results: where each meter was.
- **League:** ranked against bot pace, with movement arrows. Rows slide to their new rank, and the result card shows a rank badge. Final scores count up.
- **Speed:**
  - From 2029, explanations fold away; a Help button brings them back.
  - Breakthrough and pact results show a summary with the details folded.
  - Measured at 390x844 over a 9-year game: turn screen 3,101 px on average, down from 3,485 (11%). Results about 3,170 px against 3,285 before.
- Animations are CSS and SVG, under 800 ms, never block a tap, and switch off under reduce-motion. Cache version bumped to v=5.

[SRC] Tests: npm test, 75 passed. The new test checks that the flow split sums exactly for every country and year in both worlds. tools/v3-browser-check.mjs passed in Chrome at 390x844:
- chain, flow, ranked league and ghost bars present every year
- 32 of 32 ghost forecasts matched the next year's real meter
- the pass-and-play game ran with reduced motion

[GAP] Human time and comprehension are unmeasured. Recalibration and the 3-player playtest are still open. The flow chart labels can crowd when five money lines are small; watch in play.

Rollback: revert this commit. Steps 2 and 3 are the previous v3 commit (c13a0b9).

---

# CHOKEPOINT v3.2 Steps 2 and 3: breakthroughs and pacts (separate route)

Build ID: CP-V3.2-S23-20261130
Status: LIVE PLAYTEST ROUTE at /v3/. The main 2035 game is unchanged. Older v3 saves are ignored (version v3.2.3).

[SRC] What changed:
- **v3/research.js (Step 2):**
  - Six research tracks.
  - Seven breakthroughs: cyber defence 2029, AI-designed drug 2030, AI research agents 2031, desalination 2032, factory-built reactors 2033, brain-cell compute 2034, and fusion after 2035 unless pulled in by an all-in push.
  - World funding pulls a breakthrough forward one year. Desalination slips a year if nobody funds water.
  - The top funder owns the IP and earns royalties for 3 years.
  - Other countries license, copy (generics style, with trade retaliation and a US chip-quota cut when the owner is the US), co-develop (half price, arrives next year) or skip.
  - Sales scale with factories: own, China or Japan.
- **v3/pacts.js (Step 3):**
  - Six pact types: US chips, China factories, energy supply, talent, water tech, Japan factories.
  - Offers from bots and Japan from 2028 to 2034. Bots only offer what they would sign.
  - One proposal a year; bots answer by rule and the screen shows the answer first.
  - Breaking costs confidence and cash, and brings a worse-terms renegotiation.
  - In pass-and-play, a proposal to another human arrives on their next turn.
  - Pacts start the year after signing, so the budget preview stays exact.
- **Engine and bots:**
  - The budget now shows cash from research and from pacts.
  - Bots pick tracks and answer breakthroughs and offers by persona; they avoid copying US tech when short of chips.
- **Moved out of the world events:** the first AI drug and cheap desalination became breakthroughs. Cyber defence also softens the 2028 ransomware and 2030 quantum hits.
- **Page:**
  - A "Breakthroughs and pacts" card, plus an R&D track picker and research race in the budget.
  - On the result screen: who got each breakthrough, a pact list and a map with pact lines.
  - Breakthroughs and offers due next year appear in "Looking ahead".
  - The share line now includes IP owned and held, and pacts signed.
- **News:** breakthrough lines (landing, owner, licence, copy, co-develop, skip) and pact lines with hypocrisy. Jokes do not repeat within a game.

[SRC] Calibration in Calm, all bots:
- Every breakthrough lands on its base year.
- IP owners: UAE (cyber defence, desalination), EU (drug), US (agents, brain-cell compute), China (reactors).
- Pars: India 206, UAE 425, EU 222, Indonesia 207, Australia 155.
- Goals raised so bots still narrowly miss them: UAE innovation 9, EU adoption 80%, Australia innovation 10.
- Every real-hand plan meets its goal and beats par by more than 20 (India +57, UAE +46, EU +69, Indonesia +144, Australia +32). A frontier-lab push does worse; doing nothing loses to par.
- All-bot games now have no crises.

[SRC] Tests: npm test, 74 passed (new: v3-research 6, v3-pacts 5). tools/v3-browser-check.mjs passed in Chrome at 390x844:
- a solo game answering breakthroughs, accepting offers and proposing to Japan
- a pass-and-play race where India's proposal reached the UAE player, who accepted (pact 2030 to 2032)
- reload and resume

[GAP] Step 4 (speed, recalibration, 3-player playtest) is not built. Turns are longer now; expect over 12 minutes. No human has played Steps 2 and 3. Crises are rarer for bots, so the paper shows fewer crises for other countries.

Rollback: revert this commit. v3.2 Step 1 is the previous v3 commit on main (3e543f0, docs 4ad64a9).

---

# CHOKEPOINT v3.2 Step 1: world events and crisis meters (separate route)

Build ID: CP-V3.2-S1-20261130
Status: LIVE PLAYTEST ROUTE at /v3/. The main 2035 game is unchanged. Older v3 saves are ignored (version check).

[SRC] What changed: v3/world.js.
- One shared world event a year, effects scaled by exposure:
  - 2027: AI agents
  - 2028: ransomware wave
  - 2029: Chinese reactor exports (adds world energy supply)
  - 2030: quantum scare plus the first AI drug
  - 2031: the late Western small reactor
  - 2032: water shortages plus cheap desalination (water builds 40% cheaper from then)
  - 2033: brain-cell computers
  - 2034: energy spike when pressure is above 1.5
  - 2035: elections
- Crisis meters for energy, water and cyber, plus the existing debt rule. Energy security already paid for counts half before it comes online.
  - No crises in years 1 and 2; the same crisis never hits two years running.
  - Per-country weak spots [ASM]: EU energy x2.2; Indonesia water x2.0 and energy x1.3; Australia cyber x1.25; UAE water x1.1.
  - EU's starting energy security is now 4 and its private energy-security share 0.03; Indonesia's starting water is now 4.
- Bots react to meters at 70% (India's bot at 85%).
- The page shows:
  - a world event card on the turn screen
  - a meter heatmap with fix hints; meters on cooldown are marked "safe this year"
  - next year's world event on the results
  - a world lead story in the paper, crisis headlines for any country, and headline variants so the home paper does not repeat itself
- Prefilled budgets round down so they never overspend.

[SRC] Calibration with all bots in Calm: one UAE cyber crisis. In the Energy race: one India energy crisis plus the UAE cyber crisis. The neglect and defence pairs are in docs/V3_2_PLAN.md Step 1.

[SRC] Tests: npm test, 63 passed (v3-world adds 8). tools/v3-browser-check.mjs passed in Chrome at 390x844 (solo game, pass-and-play race, reload and resume).

[GAP] Steps 2 to 4 (breakthroughs, pacts, speed) are not built. Human retest of v3.2 has not been run.

Rollback: revert this commit. v3.1 is the previous v3 commit on main.

---

# CHOKEPOINT v3.1 playtest build (separate route)

Build ID: CP-V3.1-PLAYTEST-20261129
Status: LIVE PLAYTEST ROUTE at /v3/. The main 2035 game, src/ engine, saves and root URL are unchanged.
Public URL: https://rjjainrahul97.github.io/chokepoint-2040/v3/

[SRC] What changed since v3.0, following Rahul's 29 Nov playtest notes:
- **Roster:** seven countries. India, UAE, EU, Indonesia and Australia are playable; the US and China are bot-only. New country hands come from the 12-country factor sheet; numbers marked [ASM] in v3/data.js are judgement.
- **Cards:** all event cards rewritten as real dilemmas. The India data-centre card now offers fast-tracking (more data centres, water strain) against Indian partners (fewer data centres, more innovation).
- **Chips:** chips are the fifth link. Infrastructure money builds the weakest link, and chips are capped by a yearly licence quota, with leftover money spilling to the next weakest link. Events can move energy security and world energy supply.
- **Newspaper:** v3/news.js prints up to three clippings a year from eight made-up outlets, each with the factual effect underneath. Lines follow Rahul's ratings of 20 sample headlines.
- **Visuals:** a world map of the seven countries, coloured by role and by this year's change; the existing cartoon envoys as portraits; animated clippings.

[SRC] Calibration (tools/v3-bot-sweep.mjs plus policy searches). Pars in Calm: India 148, UAE 402, EU 195, Indonesia 221, Australia 140. Every playable country has:
- a stretch goal its own bot narrowly misses
- a real-hand plan that beats its par by more than 20
- a frontier-lab push that does worse than that plan
- doing nothing scoring below par

World energy pressure rises from about 0.87 to 1.60 in Calm and runs higher in the Energy race.

[SRC] Tests: npm test, 55 passed. The v3.0 golden parity test against model2.py was retired on purpose because the rules changed; v3.1 invariants, bot behaviour, per-country thesis and goal-text checks replace it. tools/v3-browser-check.mjs ran a solo game and a pass-and-play race (with reload and resume) in Chrome at 390x844, with newspaper clippings, portraits and map present every year and no errors or overflow.

[SRC] First human play of v3.1 (Rahul, 29 Nov 2026): EU, Calm world, score 220.7 vs par 194.7 (+26.0), goal missed, 1 shock hit, time 13:31 (above the 12-minute target), events ABAAAAAAA. His verdict: no world events, crises, pacts or breakthroughs were visible.

[GAP] World events, crisis meters, breakthroughs and pacts are not built. Plan: docs/V3_2_PLAN.md. The 3-player playtest has not been run.

Rollback: revert the v3.1 commit; the v3.0 build is the previous commit on main.

---

# CHOKEPOINT v3 playtest build (separate route)

Build ID: CP-V3-PLAYTEST-20261129
Status: LIVE PLAYTEST ROUTE at /v3/. The main 2035 game, src/ engine, saves and root URL are unchanged.
Public URL: https://rjjainrahul97.github.io/chokepoint-2040/v3/

[SRC] Rules: the country-reality turn resolver in docs/V3_TURN_RESOLVER.md, with three countries (India, US, UAE) over 9 years. It includes a shared energy market, country shock decks, fiscal crisis and investor flight. v3/engine.js ports design/v3-resolver/model2.py. tests/v3-engine.test.mjs matches every recorded value to 1e-9 in the calm, race-without-energy-security and race-with-energy-security scenarios (golden fixture from export_golden.py). Budget preview equals the resolved budget, and resolving never mutates the input state.

[SRC] Bots: v3/bots.js is rule-based and deterministic, with a persona per country (stated vs real behaviour). Bots react to next year's warning, world energy pressure, the weakest link, debt stress and the lab gap. tests/v3-bots.test.mjs checks that bots:
- are deterministic, never overspend and choose valid options
- buy energy security when energy is scarce
- preserve the thesis: India's real-hand plan beats par by more than 20, while a lab push and doing nothing score below par.

All-bot pars (calm): India 148.3, US 122.3, UAE 236.3. Race: 136.0, 110.0, 259.0.

[SRC] UI: v3/index.html, app.js and style.css, mobile-first:
- seat setup (player or bot) with pass-and-play
- each year: one event, a budget preview with every term shown, six sliders and an optional borrowing/steering panel
- after each year: a result card (where prosperity came from, shock hit or miss, warnings, next-year forecast, league, what the bots did)
- final screen: ranking against par, prosperity chart, facilitator swing panel, copyable result line with time
- save/resume under key chokepoint_v3_save; device leaderboard under chokepoint_v3_runs.

tools/v3-browser-check.mjs played a full solo calm game and a two-player pass-and-play energy race in Chrome at 390x844. The race game was reloaded and resumed in year 4. No console errors, no horizontal overflow.

[SRC] Full suite: npm test, 50 tests (43 existing plus 7 v3) passed.

[GAP] Human playtest not yet run. Pass criteria: under 12 minutes per 9-year run, and 2 of 3 swings explained (docs/V3_PLAYTEST.md). No online multiplayer. Balance is a first pass. Physical phone timing is unverified.

Rollback: delete the v3/ folder in a new commit. Nothing else depends on it.

---

# CHOKEPOINT 2035 playability release

Build ID: CP2035-20261114-PLAYABILITY
Status: DEPLOYED / PUBLIC ROOT VERIFIED
Ruleset: schema 4, 18 half-years, 2027 H1 through 2035 H2
Public URL: https://rjjainrahul97.github.io/chokepoint-2040/

[SRC] Baseline b7aeb9328522b0e78c07a4ad9893462b37af4172 included all 38 supplied originals. Created rollback/pre-2035-playability before changes. Originals are preserved; small PNGs load only for active encounters. Product/design/player heuristic review: docs/PRODUCT_REVIEW_V2.md.

[SRC] Implemented: state-ranked non-repeating encounters; capability-based production partnership packages; royalty obligations and foreign IP; real Atlas tender blocks and paid buyout; mandate/representative continuity; conditional fiscal/social/food failure counters and rescue briefs; a credit-crisis scenario; concise reports and selectable actual/conditional indicator tracks. The same settlement runs decisions and forecasts.

[SRC] Legacy regression plus modern tests: 43 passed. Scenario fixtures demonstrate warned credit failure and successful restructuring; contract tests prove blocks and buyouts. Final matrix: 3,168 campaigns, 57,024 transitions and 684,288 government ledger checks. Every country/seed had at least one tested route scoring 50 or higher. Per-country CSVs and balance summary are in test-results/v2/. Public release 6b2b5e7979d37a39394c1e0e326213fef0333a71 deployed through Pages run 43599453682 (SUCCESS). All ten public runtime hashes match the tested release. An isolated candidate completed 18 India turns, seed 17, including a JV, successor portrait, save recovery and outcome-card rendering, with no game-source console errors. Narrow client/scroll widths both 305px within a 320px fixture.

[SRC] Public runtime acceptance: completed all 18 India turns on seed 17 with a production partnership, Atlas concession and buyout, mandate changes, turn-9 reload and rendered outcome-card preview. Switched the indicator graph. Portrait loaded at 512px natural width. At 320px, client/scroll widths both measured 305px. No game-source console errors. In the public credit-crisis scenario, repayment followed by inaction failed exactly at the warned 2027 H2 boundary; replaying with restructuring retired 7.64 principal and continued to turn 3 with debt 30.56. The legacy route freshly loaded the old 2040 save/outcome. Evidence: test-results/v2/public-browser.json and public-assets.json.

[GAP] Fixed maturity, general proactive diplomacy, personal political dispositions and all proposed legal/data clauses remain unimplemented. Parameters are fictional. Physical mobile timing and external human enjoyment are unverified. This release improves playable depth without claiming the complete longer-term design contract is finished.

Rollback: restore prior runtime files from rollback/pre-2035-playability in a new commit. Preserve chokepoint_2035_save_v4 and chokepoint_2040_save_v3 separately. The original 2040 runtime is available at legacy-2040/; no destructive save migration occurs.

---

## Historical build records

# Current release card: elective debt, thesis and cartoon asset brief

Build ID: CP2040-20261114-DEBT-BRIEF
Status: DEPLOYED / PUBLIC ROOT VERIFIED
Version: 1.3 (current 28-turn ruleset; broader 2035 v2 remains pending)
Public URL: https://rjjainrahul97.github.io/chokepoint-2040/

## Changes and observed evidence

- [SRC] Upfront gap/full project credit is implemented with explicit consent, finite discretionary credit, a 3.5% half-year rate, first interest next half-year and voluntary repayment. It is an interest-only credit line; no fixed maturity/default system is claimed.
- [SRC] Exact reported case acceptance: cost 7.06, cash 4.66, chosen loan 2.40. Engine applies the project rather than rejecting the choice. Borrowing is recorded separately from tax/royalty income.
- [SRC] Home brief now states Rahul's AI/R&D thesis and describes possible campaign outcomes. Artwork request and usage plan: [docs/ART_ASSET_BRIEF.md](docs/ART_ASSET_BRIEF.md); requested cast: [design/portrait-manifest.json](design/portrait-manifest.json).
- [SRC] 36/36 tests passed. Forty-eight prior-release campaign hashes remain byte-equivalent; financed campaigns validate and replay with unchanged forecasts/history. A device backup before the first v1.3 decision supports rollback recovery.
- [SRC] Finance sweep: 576 complete campaigns, 16,128 transitions, 193,536 ledgers, 4,192 chosen loans and 2,553 repayment turns. Credit rejected 5,485 over-limit options. See test-results/v1.3/finance-sweep.json.
- [SRC] One complete normal-report candidate browser campaign: 28 India turns, seed 2040; loan cancellation, gap credit, repayment, turn-14 reload, ending and optional full credit/quick-report flow verified. Candidate ran on existing Pages after local preview failed with ERR_CONNECTION_REFUSED. No game-source console errors; unrelated browser-extension metadata errors observed.
- [SRC] Candidate at 390px and 320px: no horizontal overflow; narrow document client/scroll widths both 305px, excluding its scrollbar. Physical iPhone/Safari and old-phone timing remain unverified.
- [CALC] Locally estimated gzip total 66,533 bytes, zero runtime libraries, no portraits loaded. Desktop Node choice-preview/trajectory median 9.26ms, p95 11.85ms; these are not physical-phone measurements.

## Acceptance and remaining work

[SRC] Candidate snapshot: `1ab280e97e6519dab0fc8c8101de98022818209d`; Pages run `43587493944` SUCCESS. Production release: `bed08a49074ae217a30a902c179ac9f23662538b`; Pages run `43588410634` SUCCESS. Fresh public root loaded `app.js?v=4.7`. Eight deployed runtime files match local hashes (`test-results/v1.3/public-assets.json`). Existing production root remained untouched during candidate QA.

[SRC] Public acceptance: finished a normal-report campaign by resuming a valid v1.2 save after turn 1 and playing the remaining 27 turns, including a loan, turn-14 reload and rendered PNG outcome preview. Then played all 28 turns of a fresh same-world quick replay with optional full financing, a turn-19 reload and a different ending: fiscal exhaustion (30.83 debt, 97.4 production) versus diversification (0 debt, 51.4 production). No game-source console errors. Narrow root layout also had equal client/scroll widths. Final root explainer read back the exact thesis and possible outcomes. Full records: test-results/v1.3/public-browser.json. Three complete campaign histories were exercised across candidate and production, with 83 campaign decisions applied through the UI plus the additional full-credit quick-flow probe.

[GAP] Art is requested, not supplied or integrated. Political/board succession, negotiations, enforced exclusivity, fixed-maturity debt, failure countdowns and CHOKEPOINT 2035/18 turns are still pending in the canonical next-version contract. The current release repairs borrowing and explanation without claiming those broader criteria.

Rollback: `rollback/pre-elective-debt-20261114` -> `69738d4b4e360fc80370682be7d3f8d88aa8f01a`. Restore prior runtime files with a new commit, preserving history, new saves, candidate snapshots and supplied assets. Financed saves need the updated engine; a prior snapshot is retained at the save key plus `_before_v13`. Keep both before any recovery. No paid service, account permission change, runtime AI or new hosting.

Next action: continue the canonical 2035 vertical slice and import batch-1 portraits when supplied. Current debt/explainer repair is verified; the broader v2 acceptance contract remains open.

---

## Historical planning and release records

# Next-version build card: CHOKEPOINT 2035

Build ID: CP2035-20261114-RULES
Status: RULES SPECIFIED / IMPLEMENTATION PENDING
Date: 14 November 2026
Canonical contract: [docs/NEXT_VERSION_PLAN.md](docs/NEXT_VERSION_PLAN.md)
Claude entry point: [CLAUDE.md](CLAUDE.md); repository instructions: [AGENTS.md](AGENTS.md).

- [SRC] Inspected v1.2 at `5cd457918621c99b31846bcc8ea99d5b89b56a42`. Fresh baseline suite: 29/29 tests passed. Low-cash action probe confirms no elective project loan; first card remains identical across tested seeds.
- [SRC] Current source already has deficit borrowing, interest costs, shared markets, NPC investment and a conditional history graph. Exclusive concessions lack scoped action gates; most foreign events lack negotiable response windows.
- [ASM] Chosen next target: CHOKEPOINT 2035, 18 half-years, same repository/public URL, pure browser JavaScript. Detailed debt, contracts, diplomacy, failure timers, characters, event selection and release criteria are in the canonical contract.
- [SRC] This change is documentation only. Current live runtime remains CHOKEPOINT 2040 v1.2. Existing production assets and saves are unchanged.
- [GAP] No v2 feature or acceptance test is implemented/passed. Country numeric targets, new balance sweep, new browser acceptance and production rollout remain pending.
- Next action: P1 playable finance/contracts/India-Germany-China vertical slice, then full content, mobile verification and deployment. No new infrastructure is required.
- Planning checkpoint: `5cd457918621c99b31846bcc8ea99d5b89b56a42`; undo only the planning commit with a new revert commit. Existing production rollback below remains valid.
- Public feedback is paraphrased; private screenshot and personal contact details are excluded.

---

# Build completion capsule: CHOKEPOINT 2040 v1.2

Build ID: CP2040-20261114-VISUAL-REVIEW
Status: DEPLOYED / PUBLIC ROOT VERIFIED
Date: 14 November 2026 (India)
Public URL: https://rjjainrahul97.github.io/chokepoint-2040/

## Scope and inspected state

[SRC] Reviewed Claude's visual-system-v1.2 at `1c262da544bb098a9b8b7d3523d32a0f98602a85` against main `31c7b77819ef97e74d36751c36b22f2ee0ce48ec`. Preserved Claude's visual and storytelling improvements; added only corrections and the user's subsequent turn-graph/debt-visibility requirements.

[SRC] Rollback created: `rollback/pre-v1.2-20261114`, commit `31c7b77819ef97e74d36751c36b22f2ee0ce48ec`. The original Claude branch remains preserved. No paid service, new runtime dependency, credential exposure or permission change.

## Changes and verification

- [SRC] Fixed forecast-cache contamination across different replays. History charts use recorded changes and the shared score formula rather than replaying the whole campaign.
- [SRC] Restored exact financial precision, corrected corporate supply denominators, removed unsupported coercion-immunity claims, fixed duplicate SVG marker IDs and removed duplicated CSS.
- [SRC] Added top-of-turn actual progress plus a dotted, conditional committed-project outlook. It uses the actual settlement engine on clones, assumes no new player policy, includes world actors and running bills, and stops at 2040.
- [SRC] Verified automatic deficit borrowing and interest servicing. Reports explicitly show tax revenue less interest, outstanding principal and next-period servicing at the current balance. Upfront project borrowing is not implemented; that existing affordability rule is unchanged.
- [SRC] 29/29 tests passed, including replay isolation, historical-score equality, project outlook, saves, debt, horizon and immutability checks.
- [SRC] 1,128 complete simulations, 31,584 transitions and 354,816 government ledger checks passed. Underlying campaign results match the prior simulation.
- [SRC] Two full mobile browser campaigns passed on the isolated candidate: normal reports and a differently played quick replay; graph lengths, mid-game reload, changed outcomes and PNG preview checked. No game-source console errors.
- [SRC] 390px and 320px layouts fit. The final 2040 report has 29 historical points and no dotted future beyond the horizon.
- [SRC] Actual UI borrowing witness: debt 2.66; taxes 3.99; interest 0.09; tax receipts net of servicing 3.90; new deficit borrowing 0.05.
- [SRC] About 63 KB locally estimated gzip payload, zero runtime libraries. Desktop Node render including three option previews and six-step outlook: median about 11 ms, p95 about 24 ms. Physical old-phone timings are unverified.

Review and evidence: `docs/V1_2_REVIEW.md`, `test-results/v1.2/`, `test-results/visual-performance.json`, `test-results/balance.json`.

## Limits, recovery and deployment

[GAP] Physical iOS/Safari, Android and old-phone performance remain untested. Human pacing/enjoyment remain open. Dotted paths are conditional scenarios, not probable outcomes. The AI-stack and sovereignty-ladder examples are labelled design-only and are not shown as campaign facts.

[SRC] Local headless Chromium still fails on process socket permissions; actual shared Chrome tested real Pages modules in a phone-sized frame. Candidate snapshots are retained under review-v12/; production root was unchanged during acceptance.

Rollback by restoring game files from `rollback/pre-v1.2-20261114` in a new main commit; preserve history and save keys. No server migration is required.

[SRC] Merged release: `e51996876711f2db0dbea9a3372c072b8d3ba037`. GitHub Pages run [43580227322](https://github.com/rjjainrahul97/chokepoint-2040/actions/runs/43580227322) completed SUCCESS.

[SRC] Opened the exact public root URL after deployment; it loaded `src/app.js?v=4.5` and the new graph. Completed all 28 China turns on seed 17 on the public root, including a successful reload after turn 14 (15 history points). This is the third full browser campaign in this review, after two candidate campaigns. No game-source console errors were observed. Captured the phone graph using the deployed root assets. The public root was left ready to review.

[SRC] Final asset readback and hashes are in `test-results/v1.2/public-assets.json`; public campaign actions are in `test-results/v1.2/live-campaign.json`. Documentation-only closure does not change the tested product modules.

---

## Archived v1.0 build record

# Build completion capsule: CHOKEPOINT 2040 v1.0

Build ID: **CP2040-20261113-REBUILD**
Status: **DEPLOYED / TECHNICAL ACCEPTANCE VERIFIED / HUMAN PLAYTEST OPEN**
Date: 13 November 2026 (India)
Public game: https://rjjainrahul97.github.io/chokepoint-2040/
Product commit: `38fde46c9153961c41a7ec1e009790c85c4337aa`
Product Pages run: https://github.com/rjjainrahul97/chokepoint-2040/actions/runs/43461783120 (SUCCESS)

## Goal and authority

Rebuild a mobile-first, 28-decision game about whether sovereign AI and accelerated science can reduce industrial dependence without destroying the foundations of prosperity. This is entertainment with educational value, not forecasting.

The user authorised source changes, testing and the existing public GitHub Pages deployment. No paid service, access change, credential publication or unrelated deletion occurred.

## Inspected reality and preserved assets

[SRC] Inspected main at `9ebb104499f0f58907d6080c72935e4c6ff087ae`, live game, source, tests, dependency configuration and prior build state. Existing 9/9 tests passed before changes. Public HTTP returned 200. Browser observed country selection and the first decision.

[SRC] Weaknesses confirmed in source: three common move types; scalar technology without commercialisation stages; largely hash-selected NPC policies; generic corporate influence; artificial capital cap. Country profiles, deterministic replay, static hosting and the ledger concept were useful foundations.

[SRC] Existing 12 profiles, MIT licence, favicon and `.nojekyll` were preserved. No runtime dependency was added.

## Final architecture and decisions

- Plain JavaScript, SVG/canvas, browser storage and Node's built-in test runner. No server, login, database, runtime AI or analytics.
- Twelve countries in one world, with common production, research, resource and budget calculations. Eleven foreign governments choose investments by utility on staggered cycles.
- Six supply/demand markets; seven fictional firms with persistent assets, interests, power, relationships and contracts.
- Discovery work → owned IP → process know-how → commercial production → value retained, with separate state and complementary capabilities.
- Cheap imports create immediate benefits, supplier concentration, switching friction and missing domestic capability. Reliable access remains useful; autonomy is not a universal goal.
- Finite power, water, food, logistics, skills and execution capacity. Infrastructure can reduce costs and resource stress across sectors.
- Nineteen policy actions, three per brief, delayed projects and resource/finance/access crises. Final turns avoid long new projects; unfinished assets receive no premature production credit.
- A compact cabinet screen, consequence report, exact capital ledger and optional system view. Quick play, saves, same-world replay, prior-run comparison, text sharing and previewable downloadable PNG cards (SVG fallback).
- Old v2 saves remain under their old key. v3 saves validate by deterministic action replay; no migration pretends that the two engines are equivalent.

[ASM] Country starts, budgets, utility functions, market coefficients and scientific thresholds are fictional design assumptions. Markets are an aggregate approximation, not bilateral general equilibrium. Corporate supply assets are pooled; full per-firm financial/resource accounts are out of scope.

Primary-source research and rejected complexity: `docs/DESIGN_RESEARCH.md`. General game engines, OpenTTD/Freeciv integration and SDEverywhere compilation were rejected because they add burden for this small browser game. No proprietary source or assets were copied.

## Acceptance and observed proof

| Acceptance criterion | Result and evidence |
|---|---|
| Meaningful sovereign AI and R&D | PASS. Distinct discovery, IP, engineering, production and capture. Compute accelerates discoveries with complements; operating costs and resource stress can make it underperform. Scenario tests and sweep. |
| Imports create long-term dependence | PASS. Immediate growth, persistent supplier concentration and switching costs, actual export-control exposure and licence fees. Scenario tests and public consequences. |
| Resource/infrastructure trade-offs | PASS. Power/water/food/skills constrain production and politics; infrastructure reduces unit costs. Controlled tests and varied starting conditions. |
| Governments and corporations change one world | PASS. NPC projects, export restrictions, price defence, corporate asset expansion, contract repricing and regulation alter supply, prices, relationships and budgets. |
| Visible domestic/global consequences | PASS. Public browser observed country/company reactions, project arrivals, risks and exact ledger; optional explanations fit narrow frames. |
| Different strategies produce different outcomes | PASS within tested scope. Ten primary ending types, several policy winners across countries/seeds; endings trace campaign state and history. |
| Full 28-turn automated campaigns | PASS. 20 scenario tests; broad sweep of 1,128 campaigns, 31,584 turns and 354,816 government ledger checks. |
| Actual browser campaigns | PASS. Four full UI campaigns, including identical-action replay and the final China seed-17 run. Mid-game and end-state reload, share text and PNG download checked. |
| Phone usability | PASS for Chrome viewport scope. 390×844 frame; no overflow on all 28 final campaign turns. Expanded detail at 320px and tablet at 768px also fit. Large choice targets. Physical devices remain untested. |
| Existing public Pages deployment | PASS. Product and fixture Actions runs succeeded; five public asset bodies matched tested files byte-for-byte. Root URL opened in Chrome with final module `app.js?v=3.2`. |
| Durable state and rollback | PASS. Source, research, test evidence, screenshots and this capsule committed in the existing repository. Rollback branch preserved. |
| Human enjoyment and 5-7 minute pacing | OPEN. Design target; cannot be inferred from automated playthroughs. No human playtest conducted. |

Detailed evidence: `docs/VERIFICATION.md`, `test-results/balance.json`, `test-results/campaigns.csv`, `test-results/browser.json`, `test-results/browser-china.json`, `test-results/public-assets.json` and `test-results/proof/`.

## Last repairs and fresh results

[SRC] Browser evidence exposed apparent ledger mismatch from one-decimal display, unsupported arrow glyphs, seed input not always applied before start, and an immediate download that was difficult to observe. Fixed exact financial precision and glyphs; start now reads and validates the field and updates the campaign URL; outcome cards now preview as PNG with an explicit download link.

[SRC] Final UI completed China seed 17 through 2040. Reload at turn 14 resumed 2034 H1, decision 15/28. New seed retained. All 28 phone layouts stayed within the viewport. Public PNG download rendered 800×1000 and produced a valid 100,435-byte file. Displayed ledger reconciled: `14 - 7.03 - 1.91 + 4.68 = 9.74`.

[SRC] Identical India replay produced identical results. Text sharing copied the correct outcome and challenge link. No game-source console errors were observed. Browser-extension metadata errors were separated from application errors.

## Known limitations and debt

[INF] Adaptive and infrastructure policies often perform well. Science, industry and network policies win other tested worlds, but finite sweeps cannot prove the absence of a dominant exploit. Further balance changes should rerun the harness rather than rely on a few anecdotes.

[GAP] Human fun, first-time comprehension and 5-7 minute pacing are unmeasured. Safari/iOS and Android browser behaviour are not physically tested. Formal LCP was unavailable through the read-only browser surface; approximately 80 KB of product source, no external runtime assets and responsive observed interactions are narrower evidence.

[RISK] Governments are incentive archetypes, not realistic geopolitical forecasting agents. Defence, exchange rates, elections, detailed land use, population demographics and full climate physics are excluded. Corporate finance and market clearing remain aggregate approximations.

## Failed tooling and resolved build defects

- [SRC] Local headless Chromium launch: `socket() failed: Operation not permitted`. Used actual shared Chrome and real public mobile browsing contexts; no sandbox weakening.
- [SRC] Native Git push dry-run: shell has no GitHub credential. Published atomically through the authorised GitHub connector; no token was exposed or persisted.
- [SRC] Browser automation originally attempted a long replay/download batch and timed out. Re-inspected state, split bounded operations, and captured the final explicit PNG download successfully.
- [SRC] Browser summary role matching and Control+Home automation were unsupported in this interface. Used observed summary selectors for disclosures; these were tooling failures, not game errors.
- [SRC] Formal browser Performance API read was unsupported. No fabricated speed benchmark is reported.

## Recovery and handoff

Rollback reference: **`rollback/pre-v1-20261113`**, commit **`9ebb104499f0f58907d6080c72935e4c6ff087ae`**.

Restore its tracked game files in a new commit on main to trigger the existing Pages rollback. Do not force-push or delete history. Preserve old and new save keys for forward recovery. No server-side migration is needed.

There is no blocking user action for the deployed technical build. Next useful validation is a small human playtest focused on decision comprehension, duration, replay desire and whether resource feedback feels fair. That validation remains open rather than being labelled completed.
