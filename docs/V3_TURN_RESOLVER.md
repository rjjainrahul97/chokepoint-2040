# CHOKEPOINT v3 design: country-reality turn resolver

Status (29 Nov 2026): design prototype only. It is not in the shipped game. The browser engine in `src/` is unchanged.

The prototype is a private Google Sheet for India, US and UAE. Its Python twin is in [design/v3-resolver/](../design/v3-resolver/). Both produce the same scores to 3 decimals. The Python is calibration tooling, not a runtime: the shipped game stays deterministic browser JavaScript.

## Thesis
Building a frontier lab is one path, not the finish line. Play your country's real hand.

People misjudge what matters in national AI. Each country starts with different constraints: power, water, grid, data centres, chip access, talent that stays or leaves, capital and debt. Success means fixing your binding constraint and capturing value from AI use. A frontier lab is one option among several.

## Why the redesign
Playtesters of v2.0 reported (summarised, no personal data):
- too many questions per turn, and repeated questions
- no visible outcome for decisions
- flat arithmetic with no compounding gains or losses
- loans that created no pressure
- a busy screen that still did not show what was happening
- wanted: multiplayer with bots filling empty seats, a ranking dashboard, and a different goal for each country

v3 answers this with one event and one budget per year, consequence lines every turn, compounding stocks and warned failure states.

## Turn (one year, 9 years per game)
1. Read one event and choose A or B.
2. Optionally borrow. Debt raises interest, which cuts next year's budget.
3. Pick an incentive target. Private money tilts towards it.
4. Spend your budget on 6 lines: Infrastructure, R&D bets, Talent, Adoption, Frontier lab, Energy security.
5. Read the result, where prosperity came from, any shock, any warning and the forecast for next year.

## Core rules
- **Weakest link.** Compute = MIN(power, grid, water, data centres, chip access). Infrastructure money goes to the weakest physical link.
- **Hybrid control.** The government places only part of the national pool directly: US 15%, India 40%, UAE 75%. Private money places the rest by its own preferences, tilted by the incentive target and scaled by confidence.
- **Value created vs captured.** Adoption across the economy creates value even on rented compute. Owned labs, innovation and hosted compute keep more of it at home.
- **Frontier lab.** It earns rent only at or above a frontier that rises every year. It decays and has upkeep.
- **R&D as bets.** R&D has diminishing returns, while innovation compounds on a logistic curve with a ceiling. Breakthrough cards in years 3 and 6 split their boost among every country that doubles down.
- **Talent.** Talent leaks unless funded, and leaks faster when rivals spend on talent.

## Shared world and failure states
- **World energy pressure:** (rest-of-world demand + last year's demand of all players) / supply. Above 1, power and grid builds cost more and importers pay a fuel bill. India's import dependence is set at 0.6 (design assumption); the UAE exports and gains. China sits inside rest-of-world demand through a scenario multiplier.
- **Energy security** comes online after 2 years. It cuts the fuel bill and build costs.
- **Shock decks** differ by country and are forecast a year ahead. A shock hits only below a stated threshold.
  - India: heatwave (year 4), brain drain (year 8)
  - US: bond revolt (year 6), grid freeze (year 8)
  - UAE: Hormuz closure (year 5), expat exit (year 8)
  - All: Taiwan blockade (year 7), cushioned by your own innovation
- **Fiscal crisis:** debt stress above 0.6 for two years in a row halves the base budget and cuts confidence.
- **Investor flight:** compute below 2.5 from year 4 cuts private money by 30%.

## Goals and scoring
Score = 100 x prosperity growth + 5 x resilience + 25 if the country goal is met. Each country is compared with its par, the score its bot plan gets.
- India: adoption at least 45% and talent at least 5.
- US: lab at or above the frontier, with interest at most 1.6.
- UAE: host rent at least 1.

## Verified results (model2.py and the Sheet agree)
- Default bot plans: India 161.4, US 113.3, UAE 226.8. These are the pars.
- Energy race (rest-of-world demand x1.5; US and UAE fund energy security):
  - India without energy security: 120.1, with 3 crisis years and 5 years of investor flight.
  - India with energy security from year 1: 177.0.
  - In a calm world, the same energy security costs India about 6 points.
- Calm-world sweeps: India's best plan is about 222 (R&D, talent, some energy security). A frontier-lab push is not India's best plan.

## Known limits
- Balance is a first pass. UAE all-in R&D beats its par by about 30%.
- Three countries only. The factor sheet covers 12 (`design/v3-resolver/factors/`) with confidence tags V (verified), A (approximate) and J (judgement).
- The Sheet is a paper-test tool, not the product UI.

## Files
- `design/v3-resolver/model.py`: v1 resolver, still the base for model2.
- `design/v3-resolver/model2.py`: v2 resolver, the source of truth. Run `python3 model2.py`.
- `design/v3-resolver/race.py` and `sweep2.py`: energy-race scenarios and strategy sweeps.
- `design/v3-resolver/gen2.py`: generates the Sheet formulas from model2.
- `design/v3-resolver/factors/`: 12-country factor scores, definitions, lever map and generators.
- `design/v3-resolver/jev_requests.json`: offline-only plan for bot personas and card QA. It holds no API key and must never hold one.

## Next step and acceptance
Paper test with 3 players: one calm game and one energy race. It passes when each player finishes 9 years in under 12 minutes and can explain 2 of 3 consequences. Only rules that pass get ported into the JavaScript engine, with tests. Multiplayer, bots in empty seats and the ranking dashboard come after that.
