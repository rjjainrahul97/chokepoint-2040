# Changelog

Newest first. Board game = `board/`. Earlier releases have detailed build cards in BUILD_STATE.md.

## Board v4.1, 11 Dec 2026: every country has a weak spot (live)
- Five balance fixes: random rival pace, Defend worth 1.0 a year, rival catch-up, rival summit proposals, harsher Energy race.
- Crisis profiles: every country has a named weak spot, shown in its plan (Rahul, 11 Dec: uneven crises are a feature).
- Recovery after a crisis: half the damage returns next year, then that meter reads 30% lower for two years.
- Screen fixes (Rahul, 11 Dec: publish with screen fixes): country pick and Start first on a phone; Build, Deal and Defend keep their labels; named map-guide and posture buttons; "Plan budget" label; larger map labels on a phone; year-end panel fits its content; plan sheet shows the budget first and folds the 12 numbers; page title "Chokepoint".
- Weak-spot pressure: from 2029 the weak spot rises 0.2 a year unless you fund its budget line (Rahul, 11 Dec: add pressure first).
- Engine: profiles, recovery and pressure are opt-in rules in `v3/` (`newGame({ rules })`), off for the v3.2 playtest. New smoke test: crisis-recovery.
- Published on Rahul's yes (11 Dec: "With screen fixes"). See docs/BALANCE_LOG.md runs 3 and 4.

- Live check on a phone-size screen found two small things, fixed the same day: the weak-spot sentence read "because of it imports" for some countries, and the folded "All 12 numbers" had no open marker.

## Board v4.0, 11 Dec 2026: one repo
- The board game's source, build, tests and balance runner moved here from a Claude project folder (`board/`).
- The board now bundles the engine straight from `v3/`, so there is one copy of the rules.
- New docs: CONTEXT.md, docs/DESIGN.md, docs/BALANCE_LOG.md, docs/WORKFLOWS.md, this changelog. CLAUDE.md and AGENTS.md
  shortened; their 30 Nov text is kept in docs/history/.
- Build output is byte-identical to the live page at rjjainrahul97.github.io/chokepoint (checked 11 Dec 2026).

## Board v4.0, 11 Dec 2026: economy merged (site commit b564744)
- The v3.2.4 economy runs under the board: national plan, crisis meters, research race, pacts, bots, end-of-year report.
- Standings = board points + economy vs bot pace (/10). Calm world and Energy race scenarios.

## Board mock, 11 Dec 2026 (site commits c556f5a, c26cd95)
- One-screen world board: 7 regions, tokens, postures, 21 cards, retaliations, 5 world rules, summits, disasters.
- Start in 2027; play any of the 7 countries.

## v3.2.4 playtest, 1 Dec 2026 (commit 06ad75d)
- Red tape per country and the sovereign lab. Served at /chokepoint-2040/v3/. Last state before the board moved in.

## Earlier
- CHOKEPOINT 2035 v2.0 (root URL) and CHOKEPOINT 2040 v1.3 (legacy-2040/): see BUILD_STATE.md.
