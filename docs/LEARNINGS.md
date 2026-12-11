# Learnings log

What worked, what failed, and what needs more work for it to actually work. Newest first. One line each; the evidence
is in docs/BALANCE_LOG.md. Rahul (11 Dec 2026): the last pickup clean-up waits until all features are in and this log is current.

## Worked
- Random rival pace per game: the field winner went from UAE 77% to 13 to 16% for every country (run 2).
- Defend at 1.0 a year: it went from 3% to 26% of player wins (run 2).
- Rivals proposing at summits: rule changes rose to 3.3 a game, and rules now move without the player (run 2).
- One engine copy: the board bundles `v3/` directly, so a rule change lands in one place (v4.0).
- Recovery after a crisis: India's crises in the Energy race fell from 4.9 to 3.3 a game, and their damage roughly halved (run 3).

## Failed or weak
- Rival catch-up: rivals in the bottom two in 2029 reach the top three in 1% of games (runs 1 to 3).
- Recovery does not change the standings: par suffers and recovers the same way, so rank hardly moves (run 3).
- Crisis profiles for US, China and Australia: no crisis in 25,088 games, so their weak spot is a label only (run 3).
- Country goals: met in 26% of games by UAE, 1% by Australia, never by the other five (run 2).

## Needs more work
- Weak spots that bite for every country: needs a rising pressure on each weak spot, then a rerun.
- Region control does not score, and the 2035 summit's "counts double" has no effect in the code.
- Two treaty systems (board offer cards and plan pacts) do not share state.
- Rivals' points come from a pace, not from their actions.
