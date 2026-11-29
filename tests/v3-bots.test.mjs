import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resolveTurn, scoreOf, plan, worldPressure } from '../v3/engine.js';
import { botDecision } from '../v3/bots.js';
import { COUNTRIES, BUCKETS } from '../v3/data.js';

function play(scenario, humans = {}) {
  let s = newGame({ scenario });
  const decisions = [];
  while (s.turn <= 9) {
    const t = s.turn, dec = {};
    for (const n of COUNTRIES) {
      const p = humans[n];
      dec[n] = p ? { event: p.event[t - 1], borrow: p.borrow[t - 1], target: p.target[t - 1], spend: p.spend[t - 1] } : botDecision(s, n);
    }
    decisions.push({ Gp: worldPressure(s), dec });
    s = resolveTurn(s, dec);
  }
  return { s, decisions };
}

test('v3 bots are deterministic, valid and never overspend', () => {
  for (const sc of ['calm', 'race']) {
    const a = play(sc), b = play(sc);
    assert.equal(JSON.stringify(a.s), JSON.stringify(b.s));
    for (const { dec } of a.decisions) for (const n of COUNTRIES) {
      assert.ok(['A', 'B'].includes(dec[n].event));
      assert.ok(BUCKETS.includes(dec[n].target));
      assert.equal(dec[n].spend.length, 6);
      assert.ok(dec[n].spend.every((x) => x >= 0));
    }
    for (const n of COUNTRIES) assert.ok(a.s.hist[n].slice(1).every((h) => h.scale === 1), `${n} ${sc} overspent`);
  }
});

test('v3 bots react to world energy pressure', () => {
  const { decisions } = play('race');
  const scarce = decisions.find((d) => d.Gp > 1.1);
  assert.ok(scarce, 'race scenario should reach scarce energy');
  assert.ok(scarce.dec.India.spend[5] > 0, 'India bot should buy energy security when energy is scarce');
});

test('v3 thesis holds against bots: a real-hand plan beats India par, a lab push and doing nothing do not', () => {
  const par = scoreOf(play('calm').s, 'India').score;
  const realHand = scoreOf(play('calm', { India: plan('AAAABAAAA', 0, 'Talent', [0.5, 0.8, 0.6, 0.3, 0, 0.5]) }).s, 'India').score;
  const labPush = scoreOf(play('calm', { India: plan('AAABBAAAB', 1, 'Frontier lab', [0.3, 0.3, 0.3, 0, 1.8, 0]) }).s, 'India').score;
  const nothing = scoreOf(play('calm', { India: plan('BBBBBBBBB', 0, 'None', [0, 0, 0, 0, 0, 0]) }).s, 'India').score;
  assert.ok(realHand > par + 20, `real hand ${realHand} vs par ${par}`);
  assert.ok(labPush < par, `lab push ${labPush} vs par ${par}`);
  assert.ok(nothing < par - 50, `do nothing ${nothing} vs par ${par}`);
});
