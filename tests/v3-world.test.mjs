import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resolveTurn, previewBudget, crisisMeters } from '../v3/engine.js?v=7';
import { botDecision } from '../v3/bots.js?v=7';
import { COUNTRIES } from '../v3/data.js?v=7';
import { WORLD, CRISIS_FROM } from '../v3/world.js?v=7';

// The policy country sits in a human seat, so bots never sign pacts on its behalf.
function play(scenario, who, policy) {
  let s = newGame({ scenario, seats: who ? { [who]: 'human' } : {} });
  const log = [];
  while (s.turn <= 9) {
    const dec = {};
    for (const n of COUNTRIES) dec[n] = n === who && policy ? policy(s, n) : botDecision(s, n);
    log.push({ t: s.turn, dec, meters: Object.fromEntries(COUNTRIES.map((n) => [n, crisisMeters(s, n)])) });
    s = resolveTurn(s, dec);
  }
  return { s, log };
}
const shares = (sh, target = 'None') => (s, n) => {
  const ev = botDecision(s, n).event;
  const q = previewBudget(s, n, { event: ev, borrow: 0, target });
  return { event: ev, borrow: 0, target, spend: sh.map((x) => x * Math.max(0, q.budget) * 0.98) };
};
const crisesOf = (s, n) => s.hist[n].slice(1).flatMap((h) => h.crises || []);

test('v3.2 every year has a world event, and every event changes numbers for someone', () => {
  for (const sc of ['calm', 'race']) {
    const { s } = play(sc);
    for (let t = 1; t <= 9; t++) {
      assert.ok(WORLD[t], `calendar year ${t}`);
      assert.ok(s.hist.India[t].world?.name, `${sc} year ${t} world event recorded`);
      // Year 8 only bites when energy is scarce; it still prints its calm headline.
      if (t !== 8 || sc === 'race') assert.ok(COUNTRIES.some((n) => (s.hist[n][t].worldFx || []).length), `${sc} year ${t} changes something`);
    }
  }
});

// For each playable country: one neglect policy that triggers its crisis, one defence that avoids it.
const CASES = [
  ['India', 'race', 'energy', shares([0, 0, 0.2, 0, 0.8, 0], 'Frontier lab'), shares([0.3, 0.1, 0.1, 0.1, 0, 0.4])],
  ['UAE', 'calm', 'cyber', shares([0.1, 0, 0.1, 0.8, 0, 0], 'Adoption'), shares([0.2, 0.6, 0.2, 0, 0, 0], 'R&D bets')],
  ['EU', 'race', 'energy', shares([0, 0, 0.2, 0, 0.8, 0], 'Frontier lab'), shares([0.3, 0.1, 0.1, 0.1, 0, 0.4])],
  ['Indonesia', 'calm', 'water', shares([0, 0, 0.2, 0, 0.8, 0], 'Frontier lab'), shares([0.8, 0.1, 0.1, 0, 0, 0])],
  ['Australia', 'calm', 'cyber', shares([0.1, 0, 0.1, 0.8, 0, 0], 'Adoption'), shares([0.2, 0.6, 0.2, 0, 0, 0], 'R&D bets')],
];
for (const [n, sc, crisis, neglect, defence] of CASES) {
  test(`v3.2 ${n} (${sc}): neglect triggers ${crisis === "energy" ? "an" : "a"} ${crisis} crisis, the right investment avoids it`, () => {
    assert.ok(crisesOf(play(sc, n, neglect).s, n).includes(crisis), `${n} neglect should trigger ${crisis}`);
    assert.ok(!crisesOf(play(sc, n, defence).s, n).includes(crisis), `${n} defence should avoid ${crisis}`);
  });
}

test('v3.2 no crises in years 1-2, and the same crisis never hits two years running', () => {
  for (const sc of ['calm', 'race']) for (const [n, , , neglect] of CASES) {
    const { s } = play(sc, n, neglect);
    for (const m of COUNTRIES) {
      const h = s.hist[m];
      for (let t = 1; t < CRISIS_FROM; t++) assert.deepEqual(h[t].crises, [], `${m} year ${t}`);
      for (let t = 2; t <= 9; t++) for (const c of h[t].crises) assert.ok(!h[t - 1].crises.includes(c), `${m} ${c} in ${t - 1} and ${t}`);
    }
  }
});

test('v3.2 bots react to dangerous meters', () => {
  const { log } = play('race');
  const hit = log.find(({ meters }) => meters.India.energy >= 0.85);
  assert.ok(hit, 'India energy meter should get dangerous in the race');
  assert.ok(hit.dec.India.spend[5] > 0, 'India bot should buy energy security');
  assert.ok(hit.dec.India.why.some((w) => w.includes('blackout risk')), hit.dec.India.why.join('; '));
});

// v4.1 weak-spot pressure: off by default; on, a seat that neglects its matching budget line gets the
// crisis, and a seat that funds it does not.
import * as V41E from '../v3/engine.js?v=7';
import { botDecision as V41bot } from '../v3/bots.js?v=7';
import { COUNTRIES as V41C } from '../v3/data.js?v=7';
import { PRESSURE, pressureOf, guardFrom } from '../v3/world.js?v=7';
test('v4.1 weak-spot pressure: rises from 2029, cancelled by the matching budget line', () => {
  assert.equal(pressureOf('US', 2, []).v, 0);
  assert.ok(Math.abs(pressureOf('US', 9, []).v - PRESSURE.rise * 7) < 1e-9);
  assert.equal(guardFrom([PRESSURE.need, PRESSURE.need]), 1);
  assert.equal(pressureOf('US', 9, [PRESSURE.need, PRESSURE.need]).v, 0);
  assert.equal(V41E.newGame({ scenario: 'calm', seats: {} }).opts.pressure, false);
  const play = (line) => { let s = V41E.newGame({ scenario: 'calm', seats: { US: 'human' }, rules: { profiles: true, recovery: true, pressure: true } }); let cyber = 0;
    while (!V41E.isOver(s)) { const d = {}; for (const n of V41C) d[n] = V41bot(s, n);
      const b = d.US.spend.reduce((a, x) => a + x, 0); d.US.spend = d.US.spend.map((x, i) => (i === 1 ? (line ? b * 0.6 : 0) : (line ? x * 0.4 : x)));
      s = V41E.resolveTurn(s, d); cyber += (s.hist.US.at(-1).crises || []).filter((c) => c === 'cyber').length; }
    return cyber; };
  assert.ok(play(false) >= 1, 'US with no R&D gets a cyber crisis');
  assert.equal(play(true), 0, 'US funding R&D avoids it');
});
