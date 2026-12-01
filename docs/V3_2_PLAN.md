# CHOKEPOINT v3.2 plan: make the world act on you

Written 29 Nov 2026. Pick-up point for the next session (Claude or Codex).

## Why
In Rahul's first v3.1 play (EU, Calm world) he finished +26.0 vs par (220.7 vs 194.7), missed the goal, hit 1 shock, chose events ABAAAAAAA, and took 13:31, over the 12-minute target.

His verdict: "There were no world events or crises or pacts or research breakthroughs. None of them."

He is right. v3.1 has:
- per-country cards only
- a fiscal crisis that rarely triggers
- shocks only below thresholds
- no pacts
- no breakthroughs

The world feels static.

## Done when (v3.2 acceptance)
A 9-year game, for any playable country, shows all of these, each changing numbers on screen:
1. One **world event** every year (shared by all seven countries), led on the front page.
2. At least two **crisis risks** with a visible meter, warned a year ahead. At least one can be avoided by the player's choices and at least one punishes neglect.
3. At least three **breakthrough announcements** on the researched timeline (docs/V3_BREAKTHROUGHS.md). Each comes with a choice to license, copy, co-develop or skip.
4. At least two **pact offers** reaching the player, plus one pact the player can propose each year. Accepting or breaking a pact has visible costs.
5. The player still finishes in **12 minutes or less**, which needs speed work as well as new content.
6. All existing v3 tests stay green, plus new tests for each item above. The bots still play every system.

## Build steps (one session each, in this order)

### Step 1. World events calendar plus crisis meters (biggest gap): DONE 30 Nov 2026
- **Built:**
  - v3/world.js holds the nine-event calendar, the three crisis meters (energy, water, cyber) plus the debt meter, and per-country weak spots.
  - Crises cannot hit in years 1 and 2, and the same crisis never hits two years running.
  - Bots act on meters at 70% (India's bot waits until 85%).
  - The page shows the world event card, a meter heatmap with fix hints and next year's world event. The paper leads with the world story, and crisis headlines appear for any country.
- **Neglect and defence pairs** (tests/v3-world.test.mjs):

| Country | Neglect triggers | Avoided by |
|---|---|---|
| India (race) | energy crisis | energy security |
| UAE | cyber crisis | R&D bets |
| EU (race) | energy crisis | energy security |
| Indonesia | water crisis | infrastructure |
| Australia | cyber crisis | R&D bets |

- **What:** v3/world.js holds a fixed calendar, one global event a year, gated by conditions. The game stays deterministic.
- **The calendar:**
  - 2027: AI agent wave
  - 2028: AI cyber wave, and fusion headlines
  - 2029: China offers small reactors abroad
  - 2030: quantum code-breaking scare, and the first AI-designed drug approval
  - 2031: the first Western small reactor arrives late
  - 2032: water shortages, then cheap desalination if anyone funded water
  - 2033: biological computing hype
  - 2034: energy price spike if world pressure is above 1.6
  - 2035: election year everywhere
- **Exposure:** each event hits countries by their exposure (adoption, security, energy imports, water) instead of evenly.
- **Crisis meters:** four meters per country (fiscal, energy, water unrest, cyber), shown as a heatmap row on the turn screen. Each fills from state. A full meter triggers a crisis:
  - water unrest: confidence crash and budget cut
  - energy rationing: power cut
  - cyber breach: adoption and cash loss
  - fiscal: as now
- **Warnings:** each crisis is warned in "Looking ahead".
- **Done when:**
  - Tests: every year has a world event.
  - Tests: each crisis is reachable by neglect and avoidable by a known policy.
  - Tests: the bots respond to the meters.

### Step 2. Research tracks and breakthroughs: DONE 30 Nov 2026
- **Built:** `v3/research.js` holds six tracks, seven breakthroughs (six inside the game, fusion as a long shot), the four responses and the scaling routes. Full rules: [V3_TURN_RESOLVER.md](V3_TURN_RESOLVER.md).
  - All-bot games: every breakthrough lands on its base year; owners are spread (UAE cyber defence and desalination, EU drug, US agents and brain-cell compute, China reactors).
  - A player can change that: an EU player aiming at Security brings cyber defence into 2028 and owns it; an Australian player aiming at Compute brings brain-cell compute into 2033 and owns it; if nobody funds water, desalination slips to 2033.
  - Copying from the US costs chip quota, so bots only copy US tech when chip-rich (China copies anyway, by persona).
  - Desalination and the "first AI drug" moved out of the world events into breakthroughs, so they now depend on who funds them.
- **Tests:** tests/v3-research.test.mjs (windows, pull-forward, slip, response costs, royalties, retaliation, shield and water effects, bots play the system).

The original brief, kept for reference:
- **Tracks:** R&D money gets a direction: AI, Security (cyber and quantum), Energy (reactors and fusion), Water, Bio (drugs and proteins) or Compute (chips and biological computing).
- **Timing:** each breakthrough has a base year from docs/V3_BREAKTHROUGHS.md. Cumulative world investment in its track pulls it forward by up to 1 year. The top funder owns the IP.
- **Curves:** S-curve for AI, spikes for cyber, hockey stick for quantum and water, slow-then-steady for reactors, beyond the game for fusion.
- **Owner:** earns royalties.
- **Everyone else chooses:**
  - license: pay a royalty
  - copy, generics style: cheap, but angers the patent owners and cuts chip quota or trade
  - co-develop: shared cost
  - skip
- **Scaling:** needs manufacturing. A China deal is fast and cheap, but the US cuts the chip quota. An ally is slower. Your own factories need talent plus data centres.
- **Done when:**
  - Tests: breakthroughs land in their window plus or minus 1 year.
  - Tests: investing pulls a breakthrough forward.
  - Tests: each response has its stated cost.
  - Tests: the thesis tests still hold.

### Step 3. Pacts: DONE 30 Nov 2026
- **Built:** `v3/pacts.js` holds six pact types (US chips, China factories, energy supply, talent, water technology, allied factories in Japan), offers, proposals, breaks with renegotiation, and the bots' rules. Pacts start the year after signing so every budget preview stays exact.
  - Each playable country gets 3 to 8 offers a game. Bots only offer what they would sign; humans reach each other through proposals that arrive on the other player's next turn.
  - On screen: pact offers and your pacts on the turn screen, a pact map and deal list on the result screen, offers waiting next year in "Looking ahead", and hypocrisy headlines.
- **Calibration after Steps 2 and 3:** every bot got stronger, so three goals were raised (UAE innovation 9, EU adoption 80%, Australia innovation 10). All bots still narrowly miss their goals, every real-hand plan meets its goal and beats par by more than 20, and doing nothing still loses to par. All-bot games now have no crises (the bots use the new tools), so crises come from the player's own neglect.
- **Tests:** tests/v3-pacts.test.mjs (offers per country, accept and break effects, renegotiation, bot answers, chip and factory exclusion, human-to-human inbox, bots never sign for a human). The Chrome check proposes to Japan and passes a proposal between two human players.

The original brief, kept for reference:
- **Offers:** they arrive from bots and from non-player partners (Japan as a partner, not a player). Types:
  - US chip alignment: quota up, China trade penalty
  - China factory scale-up: fast scaling, US quota cut
  - energy supply from UAE, Australia or Indonesia: buyer's energy security up, seller's cash up
  - talent exchange
  - water technology
- **Mechanics:** pacts last 3 years. Breaking one costs confidence and opens a renegotiation event.
- **Proposals:** the player can propose one pact a year. Bots accept by rule (fit with their persona), and other human seats see an offer screen in pass-and-play.
- **On screen:** pact arcs on the world map (a linkage view), and newspaper lines on hypocrisy (a country scolding a pact it signed itself).
- **Done when:**
  - Tests: at least 2 offers per player per game.
  - Tests: accepting or breaking changes numbers.
  - Tests: bots accept by rule.
  - Tests: pass-and-play offers work in the browser check.

### Step 4. Speed, calibration, playtest: IN PROGRESS
- **Done 30 Nov 2026 (clarity bundle A, chosen by Rahul, plus speed folds):**
  - weakest-link chain: five links, thicker when stronger; the weakest glows with a crack; on results, links show what was built and last year's weak link snaps whole once fixed
  - "Why prosperity moved" flow chart: money by line feeds the five drivers (compute, adoption, innovation, frontier lab, the frontier moving on), and each driver's exact share of the change flows into prosperity. The split is exact (Shapley values, engine `explainChange`), so the parts always add up.
  - ghost bars on crisis meters: on the turn screen, next year's meter if you keep this plan (a projection that matched the real next year in 32 of 32 checks); on results, where each meter was
  - rank badge and a league ranked against bot pace, with rows sliding to their new rank and arrows for movement; score count-ups on the final screen
  - speed: explanations fold away from 2029 (a Help button brings them back); breakthrough and pact results show a summary line with details folded
  - measured at 390x844: the turn screen averages 3,101 px, down from 3,485 (11% shorter); results hold at about 3,170 px because the flow chart replaces what the folds saved
  - every animation is under 800 ms, never blocks a tap, and switches off with the phone's reduce-motion setting
- **Done 1 Dec 2026 (thesis gaps Rahul asked to close):** red tape as a standing drag with a paid cut, and a sovereign lab that earns from home adoption below the frontier. India's real hand now includes a 10% sovereign lab.
- **Still open:** recalibration and the 3-player playtest. Human time is unmeasured.
- **Original brief:**
- **Speed:**
  - prefill the budget with last year's split by default
  - a one-tap "same as last year"
  - collapse help text after year 2
  - a compact result card with a "details" fold
  - target: 9 years in 10 to 12 minutes for a first-timer
- **Calibration:** rerun tools/v3-bot-sweep.mjs and the per-country policy search. Keep stretch goals narrowly missed by bots.
- **Playtest:** 3 players, one Calm and one Energy race game each, using docs/V3_PLAYTEST.md.

## Defaults, unless Rahul says otherwise [ASM]
- **IP royalties:** last 3 years after a breakthrough, not forever.
- **Pacts between two human players:** come in Step 3 through the offer screen. Bot pacts come first.
- **Japan:** a partner who offers pacts, not a playable country.
- **Breakthrough dates:** follow the research doc and are fixed per world, so testers can compare runs.

## Rules that stay
- deterministic browser JavaScript
- no runtime LLM, server or paid service
- main game in src/ untouched
- satire hits every country
- made-up outlets only
- Jev parked; rule-based bots for now

## Pick-up prompt for a new session
"Continue CHOKEPOINT v3.2 in rjjainrahul97/chokepoint-2040. Read CLAUDE.md, docs/V3_2_PLAN.md, docs/V3_TURN_RESOLVER.md and the latest BUILD_STATE card. Finish Step 4 (recalibration and playtest prep; the clarity visuals and speed folds are done) with tests, a Chrome check at 390x844, and a push to main. Then update AI Work Tracker GAME-002 and the Claude project build record."
