# CHOKEPOINT board game: balance log

Canonical home for balance runs and decisions. Newest first. How to rerun: [WORKFLOWS.md](WORKFLOWS.md), stage 04.
Method: `board/tools/run-sim.cjs` plays 25,088 games (7 countries x 2 scenarios x 4 postures x 4 plan styles, seeded),
with random card choices. Plan styles: adviser (bot plan), tuned (adviser plus crisis avoidance), random, ignore (no spending).
Weight 0.1 = economy points count as (score - bot pace) / 10 in the standings.

## Run 2, 11 Dec 2026: five fixes on branch `balance-fixes` (not live)
Fixes: 1 random rival pace each game; 2 Defend earns 1.0 a year, not 0.6; 3 bottom-two rivals get catch-up (+0.5 points);
4 one rival proposes a rule change at each summit (passes 6 times in 10 [ASM]); 5 Energy race demand x2.0, not x1.5.

| Measure | Run 1 (live) | Run 2 (fixes) |
|---|---|---|
| Field winner | UAE 77%, EU 12%, others 2-3% | 13-15% each |
| Player win rate by country | 14-36% (UAE 36%) | 20-31% (UAE 20%) |
| Win rate: Build / Deal / Defend | 36% / 17% / 3% | 36% / 17% / 26% |
| Bottom two in 2029 who finish top 3: player / all seats | 10% / 0% | 19% / 1% |
| Rule changes a game | 1.8 (all player) | 3.3 (1.8 by rivals) |
| Player energy crises a game, Energy race | 0.14 (any country) | India 3.4, EU 1.6, others about 0 |
| Plan matters (mean rank: adviser / random / none) | 1.92 / 3.34 / 3.57 | 1.73 / 3.11 / 3.52 |

Made worse: India in the Energy race gets about 3 energy crises a game even with the adviser or tuned plan, so no plan
avoids them; EU race wins fall from 28% to 16%. A milder x1.75 still gave India 3.1. UAE becomes the weakest seat (mean rank 3.6).
Still weak: rival catch-up (1%). Decision pending (Rahul): publish fixes 1-4, all five, or hold.

## Run 1, 11 Dec 2026: live merged game (board + v3.2.4 economy)
- 25,088 games, 0 errors.
- Rival UAE wins 84% of games it does not play; field winner UAE 77%.
- Defend wins 3%; catch-up never works for rivals.
- Crises are rare for players with a sound plan and absent for bots.
- Economy weight: 0.1 kept. At 0 a random plan ranks as well as the adviser's; at 0.2 the economy swamps the board.

## Before the board (v3.2.4 playtest, 1 Dec 2026)
See `BUILD_STATE.md` (top card) and `tools/v3-bot-sweep.mjs`. Bots miss every goal; all-bot games have no crises.
