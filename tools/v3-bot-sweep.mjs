// Calibration check for v3 bots: all-bot games in each scenario, plus fixed plans against bots.
// Run: node tools/v3-bot-sweep.mjs
import { newGame, resolveTurn, scoreOf, DEFAULT_PLANS, runPlans, plan } from '../v3/engine.js';
import { botDecision } from '../v3/bots.js';
import { COUNTRIES } from '../v3/data.js';

export function play(scenario, humanPlans = {}) {
  let s = newGame({ scenario });
  const events = Object.fromEntries(COUNTRIES.map((n) => [n, '']));
  while (s.turn <= 9) {
    const t = s.turn, dec = {};
    for (const n of COUNTRIES) {
      const hp = humanPlans[n];
      dec[n] = hp ? { event: hp.event[t - 1], borrow: hp.borrow[t - 1], target: hp.target[t - 1], spend: hp.spend[t - 1] } : botDecision(s, n);
      events[n] += dec[n].event;
    }
    s = resolveTurn(s, dec);
  }
  return { s, events };
}
const fmt = (s, n) => { const r = scoreOf(s, n); return `${r.score.toFixed(1).padStart(6)} goal ${String(r.goal).padEnd(5)} crises ${r.crises} flights ${r.flights} hits [${r.hits}]`; };
for (const sc of ['calm', 'race']) {
  const { s, events } = play(sc);
  console.log(`\n== all bots, ${sc}`);
  for (const n of COUNTRIES) console.log(n.padEnd(6), fmt(s, n), 'events', events[n], 'P9', s.hist[n].at(-1).P.toFixed(2));
  const f = runPlans(DEFAULT_PLANS, sc);
  console.log('fixed Sheet plans:', COUNTRIES.map((n) => `${n} ${scoreOf(f, n).score.toFixed(1)}`).join(' | '));
  for (const n of COUNTRIES) {
    const r = play(sc, { [n]: DEFAULT_PLANS[n] });
    console.log(`  ${n} on its Sheet plan vs bots:`, fmt(r.s, n));
  }
  const tests = {
    'India R&D+talent+hedge': plan('AAAABAAAA', 0, 'Talent', [0.5, 0.8, 0.6, 0.3, 0, 0.5]),
    'India frontier-lab push': plan('AAABBAAAB', 1, 'Frontier lab', [0.3, 0.3, 0.3, 0, 1.8, 0]),
    'India do nothing': plan('BBBBBBBBB', 0, 'None', [0, 0, 0, 0, 0, 0]),
  };
  for (const [label, p] of Object.entries(tests)) console.log(`  ${label}:`, fmt(play(sc, { India: p }).s, 'India'));
}
