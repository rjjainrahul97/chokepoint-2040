# CHOKEPOINT v3: the game, its philosophy and its rules

**Status (30 Nov 2026):** v3.2 Steps 1 to 3 are live as a playtest at [/v3/](https://rjjainrahul97.github.io/chokepoint-2040/v3/): world events and crisis meters, research breakthroughs, and pacts. Step 4 (speed and recalibration) is next.
- The older 2035 game at the root URL is unchanged.
- The browser engine `v3/engine.js` is the source of truth, with `v3/world.js` (world events, crises), `v3/research.js` (tracks, breakthroughs) and `v3/pacts.js` (pacts).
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
8. **Invent, or get it another way.** Breakthroughs land on a researched timeline. The top funder owns each one; everyone else licenses it, copies it (generics style), co-develops it or skips it. Copying is cheap and angers the owner. Making it at scale needs factories: your own, China's (fast, and the US cuts your chips) or Japan's (slower).
9. **Deals have strings.** Pacts trade one strength for another for 3 years. Breaking one costs confidence and cash, and the partner comes back with worse terms.
10. **Consequences you can see.** Every year ends with a flow chart of why prosperity moved (money into drivers into prosperity, split exactly), your weakest-link chain, what hit you, a forecast and a satirical newspaper. Crisis meters show next year's reading for your current plan before you commit. The newspaper uses made-up outlets and mocks every government's hypocrisy equally.

## A game
Nine years, 2027 to 2035, about 12 to 15 minutes until the Step 4 speed work. Each year:
1. See your hand, the world event, the crisis meters and any shock forecast.
2. Choose A or B on one event card. Each option has a real cost.
3. If a breakthrough lands, choose how to get it. Accept or decline any pact offers, break a pact, or propose one.
4. Split your budget across six lines: Infrastructure, R&D bets, Talent, Adoption, Frontier lab and Energy security, and aim your R&D at one of six tracks. Borrowing and steering private money are optional.
5. Read the result: prosperity change by source, shocks and crises, who got each breakthrough, pacts signed and broken (with a map of who is tied to whom), next year's world event and offers, the newspaper and the league.

Seats can be players or bots. Two or three players can share one phone (pass-and-play). Two worlds are available: Calm, and Energy race (the rest of the world chases energy 50% harder).

## Countries
| Country | Seat | Real hand | Goal |
|---|---|---|---|
| India | playable | Talent and a huge market; thin power and water; talent leaves | 45% adoption and talent 5 |
| UAE | playable | Cash, cheap power, fast approvals; little water, few researchers, borrowed chips | Hosting income 3.5 and innovation 9 |
| EU | playable | Talent, rules, rich customers; costly power, slow grid hook-ups, gas dependence | 80% adoption and owning 90% of the stack |
| Indonesia | playable | Land, nickel, young population; thin power on Java, sinking groundwater | 45% adoption and compute 6 |
| Australia | playable | Sun, land, minerals, allied chips; small talent base, few factories | Innovation 10 and hosting income 2.5 |
| US | always bot | Frontier labs, chips, money; slow grid, heavy interest bill | (bot) |
| China | always bot | Factories, fast grid, state money; cut off from the best chips | (bot) |

Each country's bot narrowly misses its own goal, so the goals are stretch targets. Steps 2 and 3 made every bot stronger, so the UAE, EU and Australia goals were raised on 30 Nov 2026.

## Rules

**Physical capacity**
- **Compute** is the minimum of power, grid, water, data centres and chips.
- **Infrastructure money** builds the weakest link.
- **Chips** can only be bought up to a yearly export-licence quota: US 3, EU and Australia 1.5, India and UAE 1, Indonesia 0.8, China 0.6. Leftover money spills to the next weakest link.

**Money**
- **Budget** = your share of the national pool − interest − fuel bill + cash from events, research and pacts − steering cost.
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
| 2030 | Quantum code-breaking scare (softer for holders of the cyber-defence breakthrough) |
| 2031 | The late Western small reactor |
| 2032 | Water shortages (cheap desalination is now a breakthrough you research) |
| 2033 | Brain-cell computers |
| 2034 | Energy price spike, if pressure is above 1.5 |
| 2035 | Elections everywhere |

**Shocks:** each country has its own deck, forecast a year ahead. A shock hits only below a stated threshold; for example India's heatwave needs power at 4 or more. The Taiwan blockade in 2033 hits everyone, cushioned by your own innovation.

**Crisis meters** (v3.2): energy, water and cyber. A meter at 100% at the start of a year means that crisis hits that year.
- No crises in the first two years, and the same crisis never hits twice in a row.
- Each country has a weak spot: EU energy, Indonesia water, Australia cyber, UAE water and cyber, India energy and water.

**Research tracks and breakthroughs** (v3.2 Step 2, `v3/research.js`)
- Each year your R&D money (yours plus private) is aimed at one track: AI, Security, Energy, Water, Bio or Compute. It still raises innovation as before; the track decides whose breakthrough you are racing for.
- Breakthroughs land at the start of a year on the researched timeline ([V3_BREAKTHROUGHS.md](V3_BREAKTHROUGHS.md)). World funding in the track pulls one forward a year; desalination slips a year if nobody funds water.

| Base year | Breakthrough | Track | Pull-forward funding | What holding it does |
|---|---|---|---|---|
| 2029 | AI cyber-defence agents | Security | 4 | cyber risk halved for good; smaller ransomware and quantum hits |
| 2030 | First AI-designed drug approved | Bio | 14 | innovation +0.5, faster innovation |
| 2031 | AI research agents | AI | 12 | faster innovation for 3 years, adoption +2% |
| 2032 | Cheap solar desalination | Water | 13 (slips without 4) | water 40% cheaper to build, water +1; others 15% cheaper |
| 2033 | Factory-built small reactors | Energy | 40 | energy security +1.5, power +1; protests if confidence is low |
| 2034 | Brain-cell compute racks | Compute | 8 | chips +1 outside any quota (+0.5 without data centres at 5) |
| after 2035 | Fusion power on the grid | Energy | 60 | only an all-in energy push brings it into 2035 |

- **Owner:** the top funder of the track so far (a global consortium if nobody funded it). Full effect, sales for 3 years, and royalties for 3 years: a fixed amount from the rest of the world plus a third of every fee paid by others.
- **Everyone else chooses**, in the landing year:
  - **License:** pay the fee now, full effect now.
  - **Copy (generics style):** free, 70% of the effect, confidence −5%. The owner retaliates: −0.3 a year in trade for 2 years, and if the owner is the US, chip quota −0.3 for 3 years.
  - **Co-develop:** half the fee now, innovation +0.4 and talent +0.3 now, full effect next year.
  - **Skip:** nothing (except 15% cheaper water once desalination is published).
- **Scaling:** holders earn sales for 3 years, at 100% with their own factories (talent 7 and data centres 7) or a China factory pact, 60% with Japan's factories, 30% without either.

**Pacts** (v3.2 Step 3, `v3/pacts.js`)
- Pacts start the year after signing and run 3 years. Offers arrive from 2028 to 2034, at most two a year, from bots and from Japan (a partner, not a player). Bots only offer what they would sign themselves; human players reach each other through proposals.

| Pact | Offered by | You get each year | The other side gets |
|---|---|---|---|
| US chip alignment | US (2028, 2031) to chip-short countries | chip quota +0.4, cash −0.3 (China cuts trade) | cash +0.3 |
| China factory scale-up | China (2029, 2032) | full-scale manufacturing, cash +0.4, chip quota −0.4 (the US retaliates) | cash +0.3 |
| Energy supply | sellers (UAE to India, Australia to EU, Indonesia to China) or buyers asking | buyer: energy security +0.4, cash −0.4 | seller: cash +0.4, power −0.2 |
| Talent exchange | EU, or Japan for the EU (2030) | talent +0.25, cash −0.3 | EU: talent +0.15, cash −0.2 |
| Water technology | Japan, or the desalination owner (2031, 2033) | water +0.5, cash −0.4 | cash +0.4 |
| Allied factories | Japan (2030, 2033), if you hold a breakthrough | manufacturing at 60%, cash −0.3 | |

- The US chip pact and the China factory pact cannot run together.
- **Breaking** a pact costs confidence −10% and 0.5 now; it ends after this year, and a bot partner comes back next year with the same pact on worse terms (your costs +50%).
- **Proposing:** one a year, to anyone. Bots and Japan answer at once by rule, and the screen shows the answer before you commit (for example, the US refuses a chip pact while you build with China; a seller short of power keeps it at home). A proposal to another human player arrives as an offer on their next turn.
- **Bots** accept by persona: India stays non-aligned; the UAE and Australia take US chips; Indonesia takes Chinese factories unless it is short of chips; everyone takes energy when it is getting tight.
- **On screen:** a map of running pacts, and newspaper lines on hypocrisy (a country that signed a pact scolding the next one to sign it).

**Red tape and the sovereign lab** (v3.2.4, 1 Dec 2026) [ASM]
- **Red tape:** each country holds a share of its infrastructure and lab money in approvals for a year: India and the EU 30%, Indonesia 20%, Australia and the US 15%, the UAE and China 5%. A quarter of held money is lost to delays, and private investors put in less (half the red-tape rate). This is the second half of India's double whammy: little money and heavy regulation.
- **Cut red tape:** an optional action costing 0.5 and 2% confidence that lowers red tape by 10 points (floor 5%). Bots never cut it, so par keeps the drag.
- **Sovereign lab:** a lab below the frontier now earns from home adoption once it reaches 40% of the frontier (local, good-enough models). A frontier race still loses; a small sovereign lab is a real option.
- **Measured in Calm:**
  - India: no lab 241, a 10% sovereign-lab slice 264, early red-tape cuts 271, the all-in lab race 156.
  - EU: early red-tape cuts take it from 268 to 290.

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
- **Research:** breakthroughs land within a year of their base year, at least three per game; funding pulls one forward and the top funder owns it; an unfunded one slips; each response costs what the screen says; owners earn royalties; copying from the US cuts chip quota; every bot takes up breakthroughs.
- **Pacts:** every playable country gets at least two offers per game; accepting changes both sides' numbers from next year; breaking costs confidence and cash and brings worse terms; bots answer proposals by rule; the chip and factory pacts exclude each other; a proposal to another human arrives next year; bots never sign for a human seat.
- **Goals:** the on-screen goal text matches the rule the engine checks.
- **Sovereign lab and red tape:** for India, a small sovereign lab beats no lab and the all-in lab race still loses by 20+; India's builds wait a year at its red-tape rate; three early cuts pay for themselves; bots never cut red tape.
- **Prosperity flow:** each year's change splits exactly into its five drivers (compute, adoption, innovation, lab, frontier moving), for every country and year.

`tools/v3-browser-check.mjs` plays a solo game and a pass-and-play race in Chrome at phone size, including reload and resume, answering breakthroughs, accepting offers, proposing a pact to Japan, and checking that India's proposal reaches the UAE player. It also checks the chain, the flow chart, the ranked league and the meter ghost bars, confirms each ghost forecast against the next year's real meter, and runs the pass-and-play game with reduced motion.

## Roadmap (docs/V3_2_PLAN.md)
1. Done: world events calendar and crisis meters.
2. Done: research tracks and breakthroughs.
3. Done: pacts.
4. In progress: the clarity visuals and speed folds are done (30 Nov 2026); recalibration and a 3-player playtest remain.

## History
- **v3.0 (29 Nov 2026):** three countries (India, US, UAE). The Google Sheet prototype, `design/v3-resolver/model2.py` and the browser engine matched to 1e-9.
- **v3.1 (29 Nov 2026):** seven countries, with the US and China bot-only; buildable chips; rewritten cards; the newspaper; the map and portraits.
- **v3.2 Step 1 (30 Nov 2026):** world events and crisis meters.
- **v3.2 Steps 2 and 3 (30 Nov 2026):** research tracks, seven breakthroughs and four responses; six kinds of pact with offers, proposals, breaks and renegotiation; pact map and hypocrisy headlines.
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
- `v3/research.js`: research tracks, breakthroughs, responses and scaling.
- `v3/pacts.js`: pacts, offers, proposals and the bots' answers.
- `v3/bots.js`: rule-based bots.
- `v3/news.js`: the newspaper.
- `v3/app.js`, `index.html` and `style.css`: the page.
- `tools/v3-bot-sweep.mjs` (calibration) and `tools/v3-browser-check.mjs` (Chrome check).
- `design/v3-resolver/`: the v3.0 Python model, the factor sheet and lever map, and the offline Jev plan. Jev is parked and is never a runtime dependency.
