import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resolveTurn, previewBudget, runPlans, plan, crisisMeters } from '../v3/engine.js?v=7';
import { botDecision } from '../v3/bots.js?v=7';
import { COUNTRIES } from '../v3/data.js?v=7';
import { BREAKTHROUGHS, BT, COPY, CODEV, ROUTE, ROYALTY_YEARS, landing, ownerOf } from '../v3/research.js?v=7';
import { routeOf } from '../v3/pacts.js?v=7';

// who sits in a human seat and plays the bot's moves with an override (for example a research track).
function play(scenario, who, override) {
  let s = newGame({ scenario, seats: who ? { [who]: 'human' } : {} });
  const states = [];
  while (s.turn <= 9) {
    const d = {};
    for (const n of COUNTRIES) d[n] = botDecision(s, n);
    if (who && override) d[who] = { ...d[who], ...override(s, d[who]) };
    states.push(s);
    s = resolveTurn(s, d);
  }
  return { s, states };
}
const stateAt = (states, t) => states.find((x) => x.turn === t);

test('v3.2 breakthroughs land in their researched window (base year ±1), at least three per game', () => {
  for (const sc of ['calm', 'race']) {
    const { s } = play(sc);
    let landed = 0;
    for (const b of BREAKTHROUGHS) {
      const r = s.bt[b.id];
      if (b.base > 9) { assert.ok(!r || r.year === 9, `${b.id} only lands inside the game if pulled`); continue; }
      assert.ok(r, `${sc}: ${b.id} should land`);
      assert.ok(Math.abs(r.year - b.base) <= 1, `${sc}: ${b.id} landed ${r.year}, base ${b.base}`);
      landed++;
    }
    assert.ok(landed >= 3, `${sc}: ${landed} breakthroughs`);
  }
});

test('v3.2 investing pulls a breakthrough forward and the top funder owns it', () => {
  const base = play('calm').s;
  assert.equal(base.bt.shield.year, 3);
  const eu = play('calm', 'EU', () => ({ track: 'Security' })).s;
  assert.equal(eu.bt.shield.year, 2, 'EU aiming all R&D at Security pulls cyber defence into 2028');
  assert.equal(eu.bt.shield.owner, 'EU');
  const au = play('calm', 'Australia', () => ({ track: 'Compute' })).s;
  assert.equal(au.bt.neuro.year, 7);
  assert.equal(au.bt.neuro.owner, 'Australia');
});

test('v3.2 a breakthrough nobody funds slips a year, and nobody owns it', () => {
  // Everyone aims research at AI (the default track): desalination slips, AI agents arrive early.
  const s = runPlans(Object.fromEntries(COUNTRIES.map((n) => [n, plan('AAAAAAAAA', 0, 'None', [0.5, 0.5, 0, 0, 0, 0])])));
  assert.equal(s.bt.desal.year, BT.desal.base + 1);
  assert.equal(s.bt.desal.owner, null);
  assert.equal(s.bt.agents.year, BT.agents.base - 1);
});

test('v3.2 each response has its stated cost, and the owner earns royalties', () => {
  // AI agents land in 2031 (year 5), owned by the US. India's choices, previewed from the same start-of-year state.
  const { states } = play('calm', 'India');
  const s = stateAt(states, 5);
  assert.deepEqual(landing(s).map((b) => b.id), ['agents']);
  assert.equal(ownerOf(s, BT.agents), 'US');
  const dec = botDecision(s, 'India');
  const at = (kind) => previewBudget(s, 'India', { ...dec, bt: { agents: kind } });
  const route = ROUTE[routeOf(s, 'India', 5)], b = BT.agents;
  const skip = at('skip'), lic = at('license'), copy = at('copy'), codev = at('codev');
  assert.ok(Math.abs(lic.budget - skip.budget - (-b.fee + b.scale * route)) < 1e-9, 'licence: fee now, sales start now');
  assert.ok(Math.abs(copy.budget - skip.budget - b.scale * 0.7 * route) < 1e-9, 'copy: no fee, 70% of sales');
  assert.ok(Math.abs(copy.conf - skip.conf - COPY.conf) < 1e-9, 'copy: confidence falls');
  assert.ok(Math.abs(codev.budget - skip.budget + b.fee * CODEV.feeShare) < 1e-9, 'co-develop: half the fee, no sales yet');
  assert.ok(codev.e.Innov - skip.e.Innov >= CODEV.Innov - 1e-9, 'co-develop: know-how now');

  // Resolve with India copying: retaliation comes in later years, and the US owner earns royalties for 3 years.
  const d = Object.fromEntries(COUNTRIES.map((n) => [n, botDecision(s, n)]));
  d.India = { ...d.India, bt: { agents: 'copy' } };
  const next = resolveTurn(s, d);
  const later = (n, why) => next.sched[n].filter((x) => x.why === why).map((x) => x.t);
  assert.deepEqual(later('India', 'agents.copy.US'), [6, 7, 6, 7, 8], 'two years of trade friction plus three years of smaller US chip quota');
  assert.deepEqual(later('US', 'agents.royalty'), [6, 7, 8]);
  assert.equal(next.sched.US.filter((x) => x.why === 'agents.royalty').length, ROYALTY_YEARS);
  assert.equal(next.bt.agents.resp.India, 'copy');
  // The chip quota cut bites: India's quota next year is below its normal cap.
  const n6 = resolveTurn(next, Object.fromEntries(COUNTRIES.map((n) => [n, botDecision(next, n)])));
  assert.ok(n6.hist.India.at(-1).chipCap < 1, `India quota ${n6.hist.India.at(-1).chipCap}`);

  // Co-develop: the technology arrives the following year.
  const d2 = { ...d, India: { ...d.India, bt: { agents: 'codev' } } };
  const cd = resolveTurn(s, d2);
  assert.ok(cd.sched.India.some((x) => x.t === 6 && x.why === 'agents.codev'));
  assert.ok(cd.hold.India.some((h) => h.id === 'agents' && h.kind === 'codev' && h.from === 6));
});

test('v3.2 holding cyber defence halves the cyber meter; desalination cuts water costs for holders, less for others', () => {
  const s = newGame({ scenario: 'calm' });
  const before = crisisMeters(s, 'UAE', 4).cyber;
  s.st.UAE.Shield = 0.5;
  assert.ok(Math.abs(crisisMeters(s, 'UAE', 4).cyber - before * 0.5) < 1e-9);
  const { s: end } = play('calm');
  const resp = end.bt.desal.resp;
  for (const n of COUNTRIES) {
    const cut = end.st[n].WaterCut;
    if (['own', 'license'].includes(resp[n])) assert.ok(cut >= 0.4 - 1e-9, `${n} holder cut ${cut}`);
    if (resp[n] === 'skip') assert.ok(Math.abs(cut - 0.15) < 1e-9, `${n} skipper cut ${cut}`);
  }
});

test('v3.2 bots play the research system: every bot answers breakthroughs and aims research somewhere', () => {
  const { s } = play('race');
  for (const n of COUNTRIES) {
    assert.ok(Object.values(s.bt).some((r) => r.resp[n] !== 'skip'), `${n} took up at least one breakthrough`);
    assert.ok(Object.values(s.rd[n]).some((v) => v > 0), `${n} funded a track`);
  }
  assert.ok(new Set(Object.values(s.bt).map((r) => r.owner).filter(Boolean)).size >= 3, 'IP is spread across at least three owners');
});
