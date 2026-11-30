# CHOKEPOINT v3: the game, its philosophy and its rules

**Status (30 Nov 2026):** v3.2 Step 1 is live as a playtest at [/v3/](https://rjjainrahul97.github.io/chokepoint-2040/v3/).
- The older 2035 game at the root URL is unchanged.
- The browser engine `v3/engine.js` is the source of truth, with `v3/world.js` for world events and crises.
- Tester guide: [V3_PLAYTEST.md](V3_PLAYTEST.md). Build plan: [V3_2_PLAN.md](V3_2_PLAN.md). Breakthrough research: [V3_BREAKTHROUGHS.md](V3_BREAKTHROUGHS.md).

## Philosophy

**Thesis:** building a frontier lab is one path, not the finish line. Play your country's real hand.

People misjudge what matters in national AI. Commentators ask why India has no frontier model, or why Europe regulates instead of building. Those are the wrong scoreboards.

A country's AI prosperity depends on its real constraints:
- power, water, grid hook-ups, data centres and chip access
- talent that stays or leaves
- capital and debt
- what other countries do to the same markets

The game rewards three things:
- fixing your binding constraint
- getting AI used across your economy
- owning enough of the stack to keep the value at home

A frontier lab is a legitimate play for some countries. It is never required, and it is never a guarantee.

### Design pillars
1. **Real hands, not a level field.** Each country starts with sourced strengths and weaknesses from a 12-country factor sheet, and gets a goal that fits it. Scores are judged against par, the score a rule-based bot gets with the same hand.
2. **Weakest link beats biggest number.** Compute is capped by the weakest of power, grid, water, data centres and chips. Money spent anywhere else is wasted until the weak link is fixed.
3. **Value created is not value captured.** Using AI creates value even on rented compute. Owning labs, innovation and data centres keeps more of it at home; renting sends some abroad.
4. **R&D is a bet.** Returns are slow and uncertain, but innovation compounds. When a bet shows promise, everyone piles in and shares the boost.
5. **Governments do not control everything.** A government places only part of the national money directly (US 15%, Australia 35%, India 40%, Indonesia 50%, China 70%, UAE 75%). Private money places the rest, and you can only steer it.
6. **What countries say is not what they do.** Every bot has a stated line and a real habit; the EU, for example, says "trustworthy AI" but rents American clouds.
7. **The world acts on you.** Players share one energy market. Every year brings a world event and shocks are forecast a year ahead, and full crisis meters turn into crises. Other countries' choices raise your costs.
8. **Consequences you can see.** Every year ends with where prosperity came from, what hit you, a forecast and a satirical newspaper. The newspaper uses made-up outlets and mocks every government's hypocrisy equally.

## A game
Nine years, 2027 to 2035, about 10 minutes. Each year:
1. See your hand, the world event, the crisis meters and any shock forecast.
2. Choose A or B on one event card. Each option has a real cost.
3. Split your budget across six lines: Infrastructure, R&D bets, Talent, Adoption, Frontier lab and Energy security. Borrowing and steering private money are optional.
4. Read the result: prosperity change by source, shocks and crises, warnings, next year's world event, the newspaper and the league.

Seats can be players or bots. Two or three players can share one phone (pass-and-play). Two worlds are available: Calm, and Energy race (the rest of the world chases energy 50% harder).

## Countries
| Country | Seat | Real hand | Goal |
|---|---|---|---|
| India | playable | Talent and a huge market; thin power and water; talent leaves | 45% adoption and talent 5 |
| UAE | playable | Cash, cheap power, fast approvals; little water, few researchers, borrowed chips | Hosting income 3.5 and innovation 8 |
| EU | playable | Talent, rules, rich customers; costly power, slow grid hook-ups, gas dependence | 75% adoption and owning 90% of the stack |
| Indonesia | playable | Land, nickel, young population; thin power on Java, sinking groundwater | 45% adoption and compute 6 |
| Australia | playable | Sun, land, minerals, allied chips; small talent base, few factories | Innovation 7 and hosting income 2.5 |
| US | always bot | Frontier labs, chips, money; slow grid, heavy interest bill | (bot) |
| China | always bot | Factories, fast grid, state money; cut off from the best chips | (bot) |

Each country's bot narrowly misses its own goal, so the goals are stretch targets.

## Rules

**Physical capacity**
- **Compute** is the minimum of power, grid, water, data centres and chips.
- **Infrastructure money** builds the weakest link.
- **Chips** can only be bought up to a yearly export-licence quota: US 3, EU and Australia 1.5, India and UAE 1, Indonesia 0.8, China 0.6. Leftover money spills to the next weakest link.

**Money**
- **Budget** = your share of the national pool − interest − fuel bill + event cash − steering cost.
- The budget preview always equals what resolves.
- Unspent money is lost; overspending scales every line down.

**Growth**
- **Innovation** compounds on a logistic curve, fed by R&D with diminishing returns and limited by talent.
- **Talent** leaks unless funded, and leaks faster when rivals spend on talent.
- **The frontier lab** earns real rent only at or above a frontier that rises every year. It decays and has upkeep.

**Shared world**
- **World energy pressure** is all seven countries' demand plus the rest of the world, divided by supply.
  - Above 1, power and grid builds cost more and importers pay a fuel bill. Exporters (UAE, Australia, Indonesia) earn.
  - Energy security comes online after 2 years.

**World events** (v3.2): one a year for everyone, timed from research and scaled by each country's exposure.

| Year | Event |
|---|---|
| 2027 | AI agents go mainstream |
| 2028 | AI-powered ransomware |
| 2029 | China sells small reactors abroad |
| 2030 | Quantum code-breaking scare, and the first AI-designed drug |
| 2031 | The late Western small reactor |
| 2032 | Water shortages, then cheap desalination (water builds 40% cheaper afterwards) |
| 2033 | Brain-cell computers |
| 2034 | Energy price spike, if pressure is above 1.5 |
| 2035 | Elections everywhere |

**Shocks:** each country has its own deck, forecast a year ahead. A shock hits only below a stated threshold; for example India's heatwave needs power at 4 or more. The Taiwan blockade in 2033 hits everyone, cushioned by your own innovation.

**Crisis meters** (v3.2): energy, water and cyber. A meter at 100% at the start of a year means that crisis hits that year.
- No crises in the first two years, and the same crisis never hits twice in a row.
- Each country has a weak spot: EU energy, Indonesia water, Australia cyber, UAE water and cyber, India energy and water.

**Failure states**
- **Fiscal crisis:** debt stress above the line two years running halves the base budget.
- **Investor flight:** compute below 2.5 from 2030 cuts private money by 30%.

**Score** = 100 × prosperity growth + 5 × resilience + 25 if the goal is met.
- Compare each player with their own par, not with other countries: growth from a low base scores higher.

## What the tests guarantee
`npm test` runs these v3 checks:
- **Determinism:** resolving never mutates the input state, the budget preview equals the resolved budget, and stocks stay in bounds.
- **Chips:** purchases respect the licence quota.
- **Energy:** the energy race runs hotter than Calm.
- **Bots:** they are deterministic, never overspend, buy energy security when energy is scarce, and act on dangerous meters.
- **Thesis, for each playable country:**
  - a real-hand plan beats par by more than 20
  - a frontier-lab push does worse than that plan
  - doing nothing loses to par
- **Crises, for each playable country:** neglect triggers its crisis and the right investment avoids it.
- **World:** every year has a world event that changes numbers for someone.
- **Goals:** the on-screen goal text matches the rule the engine checks.

`tools/v3-browser-check.mjs` plays a solo game and a pass-and-play race in Chrome at phone size, including reload and resume.

## Roadmap (docs/V3_2_PLAN.md)
1. Done: world events calendar and crisis meters.
2. Next: research tracks and breakthroughs. R&D gets a direction. The top funder owns the IP; others license it, copy it, co-develop it or skip it. Scaling it up runs through China (fast, but the US cuts your chips) or through allies (slower).
3. Pacts: chip alignment, Chinese factory deals, energy supply, talent and water tech. They last 3 years and cost you if broken. Bots accept or refuse by rule; you can propose one pact a year.
4. Speed (10 to 12 minutes), recalibration and a 3-player playtest.

## History
- **v3.0 (29 Nov 2026):** three countries (India, US, UAE). The Google Sheet prototype, `design/v3-resolver/model2.py` and the browser engine matched to 1e-9.
- **v3.1 (29 Nov 2026):** seven countries, with the US and China bot-only; buildable chips; rewritten cards; the newspaper; the map and portraits.
- **v3.2 Step 1 (30 Nov 2026):** world events and crisis meters.
- **Rahul's first v3.1 play:** EU, +26 against par, 13:31 (over the 12-minute target). His verdict was "no world events or crises or pacts or research breakthroughs", which v3.2 answers step by step.
- **v2.0 feedback that led to v3:**
  - too many questions per turn
  - outcomes not visible
  - flat arithmetic
  - loans without pressure
  - a busy screen
  - requests for multiplayer with bots, a ranking dashboard and a different goal for each country

## Files
- `v3/data.js`: countries, cards, shocks and constants. Values marked [ASM] are judgement from `design/v3-resolver/factors/`.
- `v3/engine.js`: the turn resolver.
- `v3/world.js`: world events and crisis meters.
- `v3/bots.js`: rule-based bots.
- `v3/news.js`: the newspaper.
- `v3/app.js`, `index.html` and `style.css`: the page.
- `tools/v3-bot-sweep.mjs` (calibration) and `tools/v3-browser-check.mjs` (Chrome check).
- `design/v3-resolver/`: the v3.0 Python model, the factor sheet and lever map, and the offline Jev plan. Jev is parked and is never a runtime dependency.
