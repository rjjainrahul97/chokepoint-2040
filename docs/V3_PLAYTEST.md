# CHOKEPOINT v3 playtest guide

Play link: https://rjjainrahul97.github.io/chokepoint-2040/v3/

The existing game at the root URL is unchanged. v3 is a separate playtest build of the country-reality rules in [V3_TURN_RESOLVER.md](V3_TURN_RESOLVER.md).

## What testers get (v3.2)
- Five playable countries: India, UAE, EU, Indonesia and Australia. Each has a different starting hand and a stretch goal that its own bot narrowly misses.
- The US and China are always bots: too strong to hand to a player.
- Each seat is a player or a bot. Bots fill every seat nobody plays.
- Chips are a link like power or water. Infrastructure money builds the weakest link. Chips can only be bought up to a yearly licence quota (US 3, EU and Australia 1.5, India and UAE 1, Indonesia 0.8, China 0.6).
- A newspaper each year: three clippings from made-up outlets react to what you and others did and suffered, with the effect underneath.
- A world map, the existing cartoon envoys as portraits, and the league for all seven countries.
- (v3.2) One world event a year for everyone, on a calendar drawn from research:
  - 2027: AI agents
  - 2028: ransomware wave
  - 2029: China sells small reactors abroad
  - 2030: quantum code-breaking scare
  - 2031: the first Western small reactor
  - 2032: water shortages
  - 2033: brain-cell computers
  - 2034: energy price spike
  - 2035: elections everywhere

  Each event hits countries by exposure, and next year's event is shown in advance.
- (v3.2) Crisis meters for debt, energy, water and cyber, shown as a heatmap. A meter at 100% at the start of a year means that crisis hits. Each country has a weak spot: India energy, the EU gas, Indonesia water, Australia and the UAE cyber.
- (v3.2) Research breakthroughs. Aim your R&D at one of six tracks (AI, Security, Energy, Water, Bio, Compute). Six breakthroughs land from 2029 to 2034 (cyber defence, an AI-designed drug, AI research agents, cheap desalination, factory-built reactors, brain-cell computers), fusion only with an all-in push. Funding pulls them a year earlier. The top funder owns each one and earns royalties; everyone else licenses, copies, co-develops or skips, and the year cannot end until you choose.
- (v3.2) Pacts. The US, China, energy sellers and buyers, the EU and Japan offer 3-year deals with strings. You can propose one a year, and the screen tells you before you commit whether a bot will say yes. Breaking one costs confidence and cash. In pass-and-play, a proposal to another player shows up on their next turn.
- Pass-and-play: two or three players can share one phone. The game asks you to hand it over between players.
- 9 years. Each year has one event (pick A or B) and one budget split across 6 lines. Borrowing and steering private money are optional.
- After each year, a result card shows where prosperity came from, any shock, warnings, who got each breakthrough and how, pacts signed and broken on a map, next year's forecast (including breakthroughs and offers due) and a league table.
- The final screen ranks everyone by score against par. Par is the score a bot gets playing that country in the same world.
- Two worlds: Calm, and Energy race (China and the rest of the world chase energy 50% harder).
- Progress saves on the device. A reloaded game offers Resume.

## Running the test (3 players)
1. Send the link. Each player opens it on their own phone and picks a different country, with the other two seats as bots. Alternatively, run one shared phone in pass-and-play.
2. Round 1: Calm world. Round 2: Energy race.
3. Do not explain the rules beyond the 30-second "How it works" panel. Note every question players ask.
4. Players copy their result line from the final screen and send it to you. It includes their time.
5. Before you open the "Facilitator: three biggest swings" panel, ask each player why their prosperity moved in their best and worst years. Then reveal the panel and compare.

## What to watch in v3.2
- Do players use the "Why prosperity moved" chart to explain their swings? That is the pass test.
- Do players notice the breakthrough choice and understand license, copy, co-develop and skip?
- Does anyone aim R&D at a track on purpose to own a breakthrough?
- Do players read pact offers, and does anyone propose or break one?
- Time per year: the turn screen is longer, so note where players slow down (Step 4 is the speed fix).

## Pass criteria (from GAME-002)
- Each player finishes 9 years in under 12 minutes. The result line records the time.
- Each player correctly explains at least 2 of their 3 biggest swings.

## What to record per player
- Country, world, score, par, time (from the result line)
- Swings explained correctly: 0 to 3
- Questions asked and moments of confusion
- Whether they would play again, and why

## Bots
The bots follow fixed rules, so the same situation always gets the same move. Each bot says one thing and does another (the full list is on the start screen):
- **India:** says it will build sovereign frontier models. In practice it funds adoption and quick fixes, licenses breakthroughs for cash and keeps R&D thin.
- **US:** says the government will win the AI race. In practice it leaves most bets to private money, guards the grid and defends the frontier lab.
- **UAE:** says it will be a sovereign AI lab. In practice it buys infrastructure, hosts other countries' AI, rents talent and doubles down on breakthroughs.
- **EU:** says it will lead with trustworthy AI. In practice it regulates first, funds research and rents American clouds.
- **Indonesia:** says it will be Southeast Asia's AI hub. In practice it sells land and power to neighbours' data centres and chases adoption.
- **Australia:** says it will be a clean-energy AI superpower. In practice it hosts others' data centres and ships raw minerals.
- **China:** says self-reliance in every layer. In practice it pours state money into chips and power and gives models away to win users.

All bots react to the same signals a player sees:
- next year's shock warning
- world energy pressure
- their weakest link
- debt stress
- the gap between their lab and the frontier

Code: `v3/bots.js`. Calibration: `node tools/v3-bot-sweep.mjs`.

## Known limits
- No online multiplayer. Each phone plays its own world; pass-and-play shares one.
- Balance is a first pass. In Calm, every playable country has a real-hand plan that beats its par by more than 20, and a frontier-lab push does worse than that plan (tests/v3-bots.test.mjs). Pars in Calm after Steps 2 and 3: India 206, UAE 425, EU 222, Indonesia 207, Australia 155. Scores compare growth, so compare each player with their own par, not with each other.
- Bots now use breakthroughs and pacts well enough that all-bot games have no crises; crises come from a player's own neglect.
- Turns may still take longer than the 12-minute target; explanations fold away from 2029 to help.
- The numbers are designed and partly sourced, not a forecast.
