# CHOKEPOINT board game: design reference

Canonical home for what each game element is for and how it works. Code is the final word; each row names where.
Version: board v4.0 as live on 11 Dec 2026 (`board/src/template.html`, engine `v3/`). Pending balance fixes: [BALANCE_LOG.md](BALANCE_LOG.md).

## Thesis
Building a frontier lab is one path, not the finish line. A country wins by fixing its binding constraint, getting AI used
across its economy and owning enough of the stack to keep the value at home, while other countries pull on the same chips,
energy, talent and rules. The game has two layers that run each year:
- **The board** (fast, visual): tokens on a world map, cards, posture, summits. One-screen play, about 20 to 40 seconds a year.
- **The economy** (deep): the v3.2.4 rules engine runs every country's national budget underneath. Optional to open; an adviser drafts it.

## Elements
| Element | Purpose in the design | How it works now | Code |
|---|---|---|---|
| Countries (7) | Unequal real hands, so no single "AI race" strategy fits all | India, US, China, EU, UAE, Indonesia, Australia. The player picks any one; the other six are bots. Each has a sourced starting hand (table below) | `v3/data.js` PROFILE |
| Country goal | Gives each hand its own definition of success | One goal per country (table below). Met at the end of 2035: +25 economy score | `v3/engine.js` goalMet |
| Year and turn | A short, readable arc | 2027 to 2035, one turn a year, 9 turns. Summits in 2029, 2032, 2035 | template `newYear` |
| Board and regions | Make geopolitics visible at a glance | 7 regions, each a country's home: Americas (US), Europe (EU), Gulf (UAE), South Asia (India), East Asia (China), South-east Asia (Indonesia), Oceania (Australia). 6 links between neighbours | template `HOME`, `LINKS` |
| Tokens | Show presence and influence in a region | Permanent tokens (set at start) and up to 3 temporary tokens per region; a 4th pushes out the oldest. Control: most tokens; home permanent tokens count double and home wins ties | template `start`, `control`, `place` |
| Posture | The one strategic choice each year | Build: +1.2 board points, +0.6 budget, 2 tokens. Deal: +1.0 points, +2 influence, 2 tokens, reach all neighbours. Defend: +0.6 points, 1 token, halves disaster damage | template posture handler, `newYear` |
| Reach | Limits where you can act | Home plus one neighbour; Deal reaches home plus all neighbours | template `reach` |
| Budget (board) | Pays for cards and preparation | Starts 6.2; +1.6 a year, +0.6 with Build; cut by disasters and retaliations | template `start`, `newYear` |
| Influence | Pays for summit proposals | Starts 3; +2 a year with Deal, +1 otherwise. A proposal costs 2, or 3 for the top two (scrutiny) | template `propCost` |
| Cards and hand | Turn events into quick choices | 21 cards: 7 offers, 6 breakthroughs, 6 disaster warnings, a budget choice, the summit vote. Up to 3 dealt a year: a warning, the summit (summit years), a breakthrough, then an offer or the budget choice | template `DECK`, `deal` |
| Offers (board) | Show that help from big powers has strings | Accept or decline: US chip pact, China fab deal, Japan supplier deal, Gulf, Australian and Indonesian energy pacts, EU talent deal. Accept adds board points, may cost budget, may add a token a year; runs 3 years | template `PACTS`, `play` |
| Hidden agenda | Teach that deals carry later costs | Some cards carry a catch (for example, a vote demand at the next summit). The adviser spots it only 6 times in 10 | template `agenda`, `deal` |
| Breakthroughs (board) | Make research spill across borders | License (pay the fee), co-develop (half fee, more points), copy (free, triggers retaliation) or skip (lose points). Your own country's breakthroughs never come to you | template `BTS`, `play` |
| Retaliations | Make choices against a power cost something later | 4 kinds: US chip-quota cut, patent fine (bigger as Patents moves to Locked), trust loss, broken pact (US chip pact and China fab deal exclude each other). Land at year end | template `RETAL`, `retal` |
| World rules | Show that rules, not only money, shape outcomes | 5 rules, each at one of 3 settings: Chips, Liability, Data, Patents, Visas. Start in the middle | template `RULES` |
| Summits | Let the player change the rules | 2029, 2032, 2035. Spend influence to move one rule one step toward your country's preference: +0.6 points. Or abstain | template summit card |
| Rival moves | Let the player respond before the year ends | Each year two rivals show a token move a year ahead; it happens when you press End | template `MOVES`, `setupYear` |
| Disasters | Physical risk to AI infrastructure | Heatwave, flood or cyclone, drought, chip-hub earthquake, grid cyberattack, closed shipping lane. Warned a year ahead; strike 7 times in 10. Loss 1.4 budget at home, 0.8 elsewhere, 0.6 when shared; halved by Defend and halved again by preparing (1 budget); removes your temporary token there | template `DIS`, End handler |
| Catch-up | Keep a losing player in the game | Bottom two in the standings: +1 budget next year | template `newYear` |
| Scrutiny | Slow the leader | Top two pay 3 influence, not 2, to propose | template `propCost` |
| National plan | The economy decision, one per year | Adviser drafts what a bot would do; the player may change: budget split, event A or B, borrowing, steering private money, R&D track, breakthrough responses, pacts, cutting red tape | template `planHTML`, `draftPlan` |
| Budget lines | Where national money goes | Six lines: Infrastructure, R&D bets, Talent, Adoption, Frontier lab, Energy security. Unspent money is lost; overspend is scaled down | `v3/data.js` BUCKETS |
| Weakest link | The core lesson | Compute is capped by the weakest of power, grid, water, data centres and chips | `v3/engine.js` |
| Red tape | Regulation as a real cost | A share of infrastructure and lab money waits a year and a quarter of it is lost (India and EU 30%, UAE and China 5%). Cutting it costs 0.5 and 2% confidence | `v3/data.js` G, PROFILE |
| Research and breakthroughs (economy) | Funding pulls the future forward | Six tracks (AI, Security, Energy, Water, Bio, Compute). Six breakthroughs land on a timeline from 2029; the top funder owns the IP and earns royalties | `v3/research.js` |
| Pacts (economy) | Bilateral deals with strings, run by rules | Bots and Japan offer 3-year pacts from 2028 to 2034 on fixed triggers; a bot offers only what it would sign. The player accepts or declines and may propose one a year; the other side answers by rule. Breaking: -0.1 confidence, -0.5 cash, partner returns with terms 1.5 times worse | `v3/pacts.js` |
| World events | A shared world that moves | One event a year (AI agents, ransomware, small reactors, quantum scare, water shortages, energy spike, elections and more) | `v3/world.js` |
| Crisis meters | Warn before damage | Debt (fiscal), energy, water, cyber. A meter at 1 or more at the start of a year triggers that crisis; none in the first two years; no repeat the next year. Ghost bars show next year's meters | `v3/world.js` meters |
| Crisis profile (v4.1) | Each country faces different issues | Every country has one named weak spot, shown in its plan: US cyber, China water, EU energy, India energy, UAE water, Indonesia water, Australia cyber. The weak spot's meter is multiplied (for example EU energy x2.2); India's comes from its fuel imports | `v3/world.js` CRISIS_PROFILE |
| Weak-spot pressure (v4.1) | Every country must defend its weak spot | From 2029 the weak-spot meter rises 0.2 a year. Public money on the matching budget line cancels it: Energy security for energy, Infrastructure for water, R&D for cyber. 50% of the budget there, averaged over two years, cancels all of it; less cancels part. Private money does not count | `v3/world.js` PRESSURE, GUARD_LINE, pressureOf |
| Recovery (v4.1) | A way back after a crisis | The year after a crisis, half its main damage returns and confidence rises 0.05; for the two years after that, the same meter reads 30% lower. Bots recover the same way, so par includes it | `v3/world.js` RECOVERY, `v3/engine.js` |
| Bots | Six believable rivals | Board: each rival gains points at its own pace a year plus noise, and makes the token moves it shows. Economy: rule-based budget, pact and breakthrough choices; they say one thing and do another | template `TREND`, `v3/bots.js` |
| Par and bot pace | A fair yardstick across unequal hands | Par is an all-bot game of the same scenario. Economy points = (your economy score minus a bot's score in your seat that year) / 10 | template `parFor`, `econ` |
| Scenarios | Replay with a different world | Calm world (normal energy demand) or Energy race (world energy demand 1.5 times faster) | `v3/data.js` SCENARIOS |
| Economy score | Measures real prosperity | 100 x prosperity growth since 2027 + 5 x resilience + 25 if the goal is met | `v3/engine.js` scoreOf |
| Standings and win rule | One clear winner | Standing = board points + economy points. After 2035, rank 1 of 7 wins. No fixed target score | template `RIVALS` |
| Adviser, tour, sheets, watch list | Teach without a rulebook | A 7-step tour; sheets for cards, rules, standings, years, your numbers and the map; a watch list of everything that lands at year end | template `TOUR`, `SHEETS` |

## Countries
| Country | Starting hand | Goal |
|---|---|---|
| India | Talent and a huge market; thin power and water; talent that leaves | 45% AI adoption and talent of 5 or more |
| US | Frontier labs, chips and money; slow grid; heavy interest bill | Lab at or above the frontier, interest 1.6 or less |
| China | Factories, a fast grid and state money; cut off from the best chips | Lab within 1 of the frontier, chips 6 or more |
| EU | Talent, rules and rich customers; costly power; thin venture money | 80% AI adoption, owning 90% of the AI stack |
| UAE | Cash, cheap power, fast approvals; little water; borrowed chips | 3.5 a year from hosting, innovation 9 |
| Indonesia | Land, nickel, a young population; thin power on Java | 45% AI adoption, compute 6 |
| Australia | Sun, land, minerals, allied chips; small talent base | Innovation 10, 2.5 a year from hosting |

## Known design gaps (11 Dec 2026)
- US, China and Australia never hit a crisis (their weak-spot meters stay under 60%), so their profile is a label only.
- A crisis barely moves the standings, because each country is scored against a bot in its own seat that suffers the same crisis.
1. Region control does not score. Tokens show presence and soak disaster losses, but holding a region adds no points.
2. The 2035 summit is labelled "counts double" but scores the same as the others.
3. Goals are rarely met: in 25,088 test games UAE met its goal 26% of the time, Australia 1%, the other five never.
4. Two treaty systems: board offer cards and economy pacts run side by side and do not share state.
5. Rivals' board points come from a fixed pace, not from playing cards or holding regions.
6. Balance issues and pending fixes: [BALANCE_LOG.md](BALANCE_LOG.md).
