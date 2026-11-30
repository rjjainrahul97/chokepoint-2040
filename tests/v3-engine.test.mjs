import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resolveTurn, previewBudget, scoreOf, worldPressure } from '../v3/engine.js';
import { botDecision } from '../v3/bots.js';
import { COUNTRIES, C } from '../v3/data.js';

// v3.0 matched design/v3-resolver/model2.py to 1e-9 (three countries). v3.1 changed the rules by design
// (seven countries, buildable chips), so these tests check the engine's own invariants instead.
const allBots = (s) => Object.fromEntries(COUNTRIES.map((n) => [n, botDecision(s, n)]));

test('v3.1 budget preview equals the resolved budget, and resolving never mutates the input', () => {
  for (const sc of ['calm', 'race']) {
    let s = newGame({ scenario: sc });
    while (s.turn <= 9) {
      const dec = allBots(s);
      const previews = Object.fromEntries(COUNTRIES.map((n) => [n, previewBudget(s, n, dec[n]).budget]));
      const before = JSON.stringify(s);
      const next = resolveTurn(s, dec);
      assert.equal(JSON.stringify(s), before);
      for (const n of COUNTRIES) assert.ok(Math.abs(next.hist[n].at(-1).budget - previews[n]) < 1e-9, `${n} t${s.turn}`);
      s = next;
    }
    assert.throws(() => resolveTurn(s, allBots(s)));
  }
});

test('v3.1 stocks stay in bounds and chip purchases respect the yearly licence quota', () => {
  let s = newGame({ scenario: 'race' });
  while (s.turn <= 9) {
    const before = Object.fromEntries(COUNTRIES.map((n) => [n, s.st[n].Chip]));
    const dec = allBots(s);
    // Pour everything into infrastructure so chips are the weakest link for chip-poor countries.
    for (const n of ['India', 'Indonesia', 'UAE']) dec[n] = { ...dec[n], spend: [9, 0, 0, 0, 0, 0] };
    const t = s.turn;
    s = resolveTurn(s, dec);
    for (const n of COUNTRIES) {
      const st = s.st[n];
      for (const k of ['Power', 'Grid', 'Water', 'DC', 'Chip', 'H']) assert.ok(st[k] >= 0 && st[k] <= 10, `${n} ${k} ${st[k]}`);
      assert.ok(st.Adopt > 0 && st.Adopt <= 0.95);
      assert.ok(st.Talent >= 0 && st.Talent <= C[n].TalCap + 1e-9);
      // Chip gain from buying is capped; events and shocks can add or remove on top.
      const eventMax = 3 + (t === 7 ? 3 : 0);
      assert.ok(st.Chip - before[n] <= C[n].chipCap + eventMax + 1e-9, `${n} chip jump ${st.Chip - before[n]}`);
    }
  }
});

test('v3.1 world energy pressure rises over a game and is higher in the energy race', () => {
  const path = (sc) => { let s = newGame({ scenario: sc }); const g = []; while (s.turn <= 9) { g.push(worldPressure(s)); s = resolveTurn(s, allBots(s)); } return g; };
  const calm = path('calm'), race = path('race');
  assert.ok(calm.at(-1) > calm[0] + 0.3, `calm ${calm}`);
  race.forEach((g, i) => assert.ok(g > calm[i], `race year ${i + 1}`));
});

test('v3.1 seats: US and China are always bots, unknown seats default to bots', () => {
  const s = newGame({ seats: { India: 'human', US: 'human', China: 'human', EU: 'human' } });
  assert.equal(s.seats.US, 'bot');
  assert.equal(s.seats.China, 'bot');
  assert.equal(s.seats.India, 'human');
  assert.equal(s.seats.EU, 'human');
  assert.equal(s.seats.Indonesia, 'bot');
  assert.ok(Number.isFinite(scoreOf(resolveTurn(s, allBots(s)), 'India').score));
});

test('v3.1 goal text on screen matches the goal the engine checks', async () => {
  const { PROFILE } = await import('../v3/data.js');
  const { goalMet } = await import('../v3/engine.js');
  const base = { Adopt: 0, Talent: 0, Lab: 0, F: 99, interest: 9, HostRent: 0, Innov: 0, Own: 0, compute: 0, Chip: 0, H: 0 };
  const cases = {
    India: { Adopt: 0.45, Talent: 5 }, UAE: { HostRent: 3.5, Innov: 9 }, EU: { Adopt: 0.8, Own: 0.9 },
    Indonesia: { Adopt: 0.45, compute: 6 }, Australia: { Innov: 10, HostRent: 2.5 },
  };
  for (const [n, hit] of Object.entries(cases)) {
    assert.equal(goalMet(n, { ...base, ...hit }), true, `${n} at threshold`);
    for (const [k, v] of Object.entries(hit)) assert.equal(goalMet(n, { ...base, ...hit, [k]: v - 0.01 }), false, `${n} below ${k}`);
    for (const v of Object.values(hit)) {
      const shown = v < 1 ? `${Math.round(v * 100)}%` : String(v);
      assert.ok(PROFILE[n].goal.includes(shown), `${n} goal text should mention ${shown}: ${PROFILE[n].goal}`);
    }
  }
});

test('v3.2 the prosperity flow splits every change exactly into its five drivers', async () => {
  const { explainChange, DRIVERS } = await import('../v3/engine.js?v=6');
  const { botDecision } = await import('../v3/bots.js?v=6');
  for (const sc of ['calm', 'race']) {
    let s = newGame({ scenario: sc, seats: {} });
    while (s.turn <= 9) { const d = {}; for (const n of COUNTRIES) d[n] = botDecision(s, n); s = resolveTurn(s, d); }
    for (const n of COUNTRIES) for (let t = 1; t <= 9; t++) {
      const c = explainChange(n, s.hist[n][t - 1], s.hist[n][t], t - 1, t);
      assert.deepEqual(Object.keys(c), DRIVERS);
      const sum = DRIVERS.reduce((a, k) => a + c[k], 0);
      assert.ok(Math.abs(sum - (s.hist[n][t].P - s.hist[n][t - 1].P)) < 1e-9, `${sc} ${n} ${t}`);
    }
  }
});
