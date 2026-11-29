// Calibration check for v3.1: all-bot games, and fixed human plans against bots.
// Run: node tools/v3-bot-sweep.mjs
import { newGame, resolveTurn, scoreOf, plan, worldPressure } from '../v3/engine.js';
import { botDecision } from '../v3/bots.js';
import { COUNTRIES, PLAYABLE } from '../v3/data.js';

export function play(scenario, humanPlans = {}) {
  let s = newGame({ scenario });
  const events = Object.fromEntries(COUNTRIES.map((n) => [n, '']));
  const G = [];
  while (s.turn <= 9) {
    const t = s.turn, dec = {};
    G.push(worldPressure(s));
    for (const n of COUNTRIES) {
      const hp = humanPlans[n];
      dec[n] = hp ? { event: hp.event[t - 1], borrow: hp.borrow[t - 1], target: hp.target[t - 1], spend: hp.spend[t - 1] } : botDecision(s, n);
      events[n] += dec[n].event;
    }
    s = resolveTurn(s, dec);
  }
  return { s, events, G };
}
const fmt = (s, n) => { const r = scoreOf(s, n), h = s.hist[n].at(-1); return `${r.score.toFixed(1).padStart(6)} goal ${String(r.goal).padEnd(5)} crises ${r.crises} flights ${r.flights} hits [${r.hits}] P ${s.hist[n][0].P.toFixed(2)}->${h.P.toFixed(2)} comp ${h.compute.toFixed(1)} (${h.weakest}) adopt ${(h.Adopt*100).toFixed(0)}% innov ${h.Innov.toFixed(1)} host ${h.HostRent.toFixed(2)} own ${h.Own.toFixed(2)} H ${h.H.toFixed(1)}`; };
const scen = process.argv[2] ? [process.argv[2]] : ['calm', 'race'];
for (const sc of scen) {
  const { s, events, G } = play(sc);
  console.log(`\n== all bots, ${sc}  G path ${G.map((g) => g.toFixed(2)).join(' ')}`);
  for (const n of COUNTRIES) console.log(n.padEnd(9), fmt(s, n), events[n]);
  const tests = {
    'real hand (R&D, talent, infra, hedge)': plan('AAAABAAAA', 0, 'R&D bets', [0.35, 0.3, 0.15, 0.1, 0, 0.1]),
    'frontier-lab push': plan('AAABBAAAB', 1, 'Frontier lab', [0.15, 0.15, 0.1, 0, 0.6, 0]),
    'do nothing': plan('BBBBBBBBB', 0, 'None', [0, 0, 0, 0, 0, 0]),
  };
  for (const n of PLAYABLE) {
    for (const [label, p] of Object.entries(tests)) {
      // scale the share plan to this country's base budget so the plan fits
      const k = (await import('../v3/data.js')).C[n];
      const sp = p.spend.map((row) => row.map((x) => Math.round(x * k.d * k.N * 0.8 * 100) / 100));
      console.log(`  ${n.padEnd(9)} ${label.padEnd(38)}`, fmt(play(sc, { [n]: { ...p, spend: sp } }).s, n));
    }
  }
}
