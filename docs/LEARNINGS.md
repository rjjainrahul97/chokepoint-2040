# Learnings log

What worked, what failed, and what needs more work for it to actually work. Newest first. One line each; the evidence
is in docs/BALANCE_LOG.md. Rahul (11 Dec 2026): the last pickup clean-up waits until all features are in and this log is current.

## Worked
- Random rival pace per game: the field winner went from UAE 77% to 13 to 16% for every country (run 2).
- Defend at 1.0 a year: it went from 3% to 26% of player wins (run 2).
- Rivals proposing at summits: rule changes rose to 3.3 a game, and rules now move without the player (run 2).
- One engine copy: the board bundles `v3/` directly, so a rule change lands in one place (v4.0).
- Weak-spot pressure paid for by the matching budget line: US, China and Australia now get crises when they neglect it (0 to 2 to 3 a game), and good plans avoid most (run 4).
- Recovery after a crisis: India's crises in the Energy race fell from 4.9 to 3.3 a game, and their damage roughly halved (run 3).

## Failed or weak
- Rival catch-up: rivals in the bottom two in 2029 reach the top three in 1% of games (runs 1 to 3).
- Recovery does not change the standings: par suffers and recovers the same way, so rank hardly moves (run 3).
- Crisis profiles alone for US, China and Australia: no crisis in 25,088 games, so their weak spot was a label only (run 3). Fixed in run 4.
- Pressure cancelled by a stat (water link, energy security level): every country hit in 100% of games, even with the best plan, because big countries max those stats anyway (run 4, first try).
- Country goals: met in 26% of games by UAE, 1% by Australia, never by the other five (run 2).

## Needs more work
- UAE gets one water crisis even with the best plan, and India two: check whether that is a feature or needs a softer start.
- The plan says "50% of your budget" for full cover: a playtest should check that this reads as a choice, not a tax.
- Region control does not score, and the 2035 summit's "counts double" has no effect in the code.
- Two treaty systems (board offer cards and plan pacts) do not share state.
- Rivals' points come from a pace, not from their actions.
