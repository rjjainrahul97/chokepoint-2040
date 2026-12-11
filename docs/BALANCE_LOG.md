# CHOKEPOINT board game: balance log

Canonical home for balance runs and decisions. Newest first. How to rerun: [WORKFLOWS.md](WORKFLOWS.md), stage 04.
Method: `board/tools/run-sim.cjs` plays 25,088 games (7 countries x 2 scenarios x 4 postures x 4 plan styles, seeded),
with random card choices. Plan styles: adviser (bot plan), tuned (adviser plus crisis avoidance), random, ignore (no spending).
Weight 0.1 = economy points count as (score - bot pace) / 10 in the standings.

## Run 4, 11 Dec 2026: weak-spot pressure (branch `balance-fixes`, not published)
Rahul picked "add pressure first". 25,088 games, 0 errors, profiles + recovery + pressure on; compared with run 3 (on).
First try (pressure cancelled by the stat itself) failed: every country got a crisis in 100% of games, even with the best
plan, because China's and the US's water and power links reach 10 anyway. Second try (cancelled by public money on the
matching budget line) kept. Files: /mnt/project-files/chokepoint-v4-sim/merged/run4/.

| Player seat | Crises a game, run 3 | Run 4 | Run 4 with the adviser plan | Run 4, no spending |
|---|---|---|---|---|
| US | 0.00 | 0.74 | 0.00 | 2.0 |
| China | 0.00 | 1.17 | 1.0 (tuned plan 0) | 2.0 |
| Australia | 0.00 | 1.17 | 0.00 | 3.0 |
| UAE | 0.12 | 1.53 | 1.0 | 2.0 |
| Indonesia | 0.49 | 1.00 | 0.00 | 2.0 |
| EU | 0.69 avg | 1.30 avg | 0.5 | 2.5 |
| India | 1.68 avg | 2.86 avg | 2.0 | 4.0 |

| Measure | Run 3 | Run 4 |
|---|---|---|
| Field winner range (any seat) | 13 to 16% | 13 to 16% |
| Player catch-up (bottom two in 2029 to top three) | 20% | 18% |
| Win rate: adviser / tuned / random / no spending | 38 / 42 / 14 / 11% | 39 / 44 / 14 / 9% |
| Mean rank US / China / Australia | 1.89 / 1.92 / 1.99 | 1.97 / 1.90 / 2.08 |

Findings: every country now gets its own crisis when it neglects its weak spot, and a good plan avoids most of them.
Planning matters a little more (tuned 44%, no spending 9%). Bot seats: China and UAE get one water crisis a game; US and
Australia bots fund R&D enough to stay safe. UAE still gets one water crisis even with the tuned plan.

## Run 3, 11 Dec 2026: crisis profiles and recovery (branch `balance-fixes`, not published)
25,088 games each way, 0 errors. Same five fixes; profiles and recovery off, then on. Comeback report: `board/tools/comeback.py`.

| Measure | Off | On |
|---|---|---|
| India player, Energy race: crises a game | 4.87 | 3.33 |
| EU player, Energy race: crises a game | 1.62 | 1.25 |
| India crisis damage, all-bot Energy race, in board points | 7.5 | 3.5 |
| India player: mean rank / top-3 rate | 2.44 / 81% | 2.60 / 76% |
| EU player: mean rank | 2.26 | 2.15 |
| Field winner range (any seat) | 13 to 15% | 13 to 16% |
| Player catch-up (bottom two in 2029 to top three) | 19% | 20% |

Findings: recovery halves crisis damage but hardly moves rank, because par (a bot in the same seat) suffers and recovers
the same way. India already ranked well in the Energy race (win 28 to 32%). Crises mostly come from weak plans: with the
adviser's plan, UAE and Indonesia have none. US, China and Australia had no crises in any game. India's rank dips a little
because its par seat recovers too.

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
