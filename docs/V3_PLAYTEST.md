# CHOKEPOINT v3 playtest guide

Play link: https://rjjainrahul97.github.io/chokepoint-2040/v3/

The existing game at the root URL is unchanged. v3 is a separate playtest build of the country-reality rules in [V3_TURN_RESOLVER.md](V3_TURN_RESOLVER.md).

## What testers get
- Three countries: India, US and UAE. Each has a different starting hand and goal.
- Each seat is a player or a bot. Bots fill every seat nobody plays.
- Pass-and-play: two or three players can share one phone. The game asks you to hand it over between players.
- 9 years. Each year has one event (pick A or B) and one budget split across 6 lines. Borrowing and steering private money are optional.
- After each year, a result card shows where prosperity came from, any shock, warnings, next year's forecast and a league table.
- The final screen ranks everyone by score against par. Par is the score a bot gets playing that country in the same world.
- Two worlds: Calm, and Energy race (China and the rest of the world chase energy 50% harder).
- Progress saves on the device. A reloaded game offers Resume.

## Running the test (3 players)
1. Send the link. Each player opens it on their own phone and picks a different country, with the other two seats as bots. Alternatively, run one shared phone in pass-and-play.
2. Round 1: Calm world. Round 2: Energy race.
3. Do not explain the rules beyond the 30-second "How it works" panel. Note every question players ask.
4. Players copy their result line from the final screen and send it to you. It includes their time.
5. Before you open the "Facilitator: three biggest swings" panel, ask each player why their prosperity moved in their best and worst years. Then reveal the panel and compare.

## Pass criteria (from GAME-002)
- Each player finishes 9 years in under 12 minutes. The result line records the time.
- Each player correctly explains at least 2 of their 3 biggest swings.

## What to record per player
- Country, world, score, par, time (from the result line)
- Swings explained correctly: 0 to 3
- Questions asked and moments of confusion
- Whether they would play again, and why

## Bots
The bots follow fixed rules, so the same situation always gets the same move. Each bot says one thing and does another:
- **India:** says it will build sovereign frontier models. In practice it funds adoption and quick fixes, licenses breakthroughs for cash and keeps R&D thin.
- **US:** says the government will win the AI race. In practice it leaves most bets to private money, guards the grid and defends the frontier lab.
- **UAE:** says it will be a sovereign AI lab. In practice it buys infrastructure, hosts other countries' AI, rents talent and doubles down on breakthroughs.

All bots react to the same signals a player sees:
- next year's shock warning
- world energy pressure
- their weakest link
- debt stress
- the gap between their lab and the frontier

Code: `v3/bots.js`. Calibration: `node tools/v3-bot-sweep.mjs`.

## Known limits
- No online multiplayer. Each phone plays its own world; pass-and-play shares one.
- Balance is a first pass. In Calm, a plan built on India's real hand (R&D, talent, some energy security) scores about 215 against an India par of about 148.
- The numbers are designed and partly sourced, not a forecast.
