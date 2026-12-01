import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resolveTurn, scoreOf, previewBudget, worldPressure } from '../v3/engine.js';
import { botDecision } from '../v3/bots.js';
import { COUNTRIES, PLAYABLE, BUCKETS, C, G } from '../v3/data.js';

// The policy country sits in a human seat, so bots never sign pacts on its behalf.
function play(scenario, who, policy) {
  let s = newGame({ scenario, seats: who ? { [who]: 'human' } : {} });
  const log = [];
  while (s.turn <= 9) {
    const dec = {};
    for (const n of COUNTRIES) dec[n] = n === who && policy ? policy(s, n) : botDecision(s, n);
    log.push({ Gp: worldPressure(s), dec });
    s = resolveTurn(s, dec);
  }
  return { s, log };
}
// A share-based policy: split this year's budget by fixed shares. Research direction, breakthrough answers and
// pacts follow the country's bot, so the thesis tests compare budget choices only.
const shares = (sh, target = 'None', event = 'A', reformUntil = 0) => (s, n) => {
  const bot = botDecision(s, n);
  const base = { event: event === 'bot' ? bot.event : event, borrow: 0, target, track: bot.track, bt: bot.bt, pact: bot.pact, reform: s.turn <= reformUntil };
  const q = previewBudget(s, n, base);
  return { ...base, spend: sh.map((x) => x * Math.max(0, q.budget) * 0.98) };
};

test('v3.1 bots are deterministic, valid and never overspend', () => {
  for (const sc of ['calm', 'race']) {
    const a = play(sc), b = play(sc);
    assert.equal(JSON.stringify(a.s), JSON.stringify(b.s));
    for (const { dec } of a.log) for (const n of COUNTRIES) {
      assert.ok(['A', 'B'].includes(dec[n].event));
      assert.ok(['None', ...BUCKETS].includes(dec[n].target));
      assert.equal(dec[n].spend.length, 6);
      assert.ok(dec[n].spend.every((x) => x >= 0));
    }
    for (const n of COUNTRIES) assert.ok(a.s.hist[n].slice(1).every((h) => h.scale === 1), `${n} ${sc} overspent`);
  }
});

test('v3.1 bots react to world energy pressure', () => {
  const { log } = play('race');
  const scarce = log.find((d) => d.Gp > 1.1);
  assert.ok(scarce, 'race scenario should reach scarce energy');
  assert.ok(scarce.dec.India.spend[5] > 0 && scarce.dec.EU.spend[5] > 0, 'importers buy energy security when energy is scarce');
});

// The real-hand plan for each country, found by tools/v3-bot-sweep.mjs style searches (calm world).
const REAL_HAND = {
  // India's real hand includes a small sovereign lab (Sarvam-style), not a frontier race.
  India: shares([0.36, 0, 0.18, 0, 0.1, 0.36], 'Talent', 'bot'),
  UAE: shares([0.33, 0.67, 0, 0, 0, 0], 'Talent', 'bot'),
  EU: shares([0.2, 0, 0.2, 0.4, 0, 0.2], 'None', 'A'),
  Indonesia: shares([1, 0, 0, 0, 0, 0], 'None', 'B'),
  Australia: shares([0, 0.5, 0.5, 0, 0, 0], 'None', 'A'),
};
const LAB_PUSH = shares([0.1, 0.1, 0.1, 0, 0.7, 0], 'Frontier lab', 'A');
const NOTHING = () => ({ event: 'B', borrow: 0, target: 'None', spend: [0, 0, 0, 0, 0, 0] });

for (const n of PLAYABLE) {
  test(`v3.1 thesis for ${n}: its real hand beats par, a lab push does worse than the real hand, doing nothing loses to par`, () => {
    const par = scoreOf(play('calm', n).s, n).score;
    const real = scoreOf(play('calm', n, REAL_HAND[n]).s, n).score;
    const lab = scoreOf(play('calm', n, LAB_PUSH).s, n).score;
    const nothing = scoreOf(play('calm', n, NOTHING).s, n).score;
    assert.ok(real > par + 20, `real ${real} par ${par}`);
    assert.ok(lab < real - 20, `lab ${lab} real ${real}`);
    assert.ok(nothing < par, `nothing ${nothing} par ${par}`);
  });
}

// v3.2.4: the middle path and the double whammy. All numbers measured in Calm against the same bots.
test('v3.2 India: a small sovereign lab beats no lab, and the all-in lab race still loses', () => {
  const noLab = scoreOf(play('calm', 'India', shares([0.4, 0, 0.2, 0, 0, 0.4], 'Talent', 'bot')).s, 'India').score;
  const sovereign = scoreOf(play('calm', 'India', REAL_HAND.India).s, 'India').score;
  const race = scoreOf(play('calm', 'India', LAB_PUSH).s, 'India').score;
  assert.ok(sovereign > noLab + 5, `sovereign ${sovereign} vs no lab ${noLab}`);
  assert.ok(race < sovereign - 20, `race ${race} vs sovereign ${sovereign}`);
});

test('v3.2 red tape: India\'s builds wait a year, and cutting red tape pays for India', () => {
  const plan = [0.36, 0, 0.18, 0, 0.1, 0.36];
  const g = play('calm', 'India', shares(plan, 'Talent', 'bot')).s;
  const h1 = g.hist.India[1];
  assert.equal(h1.red, 0.3);
  assert.ok(Math.abs(h1.heldOut[0] - 0.3 * h1.E[0]) < 1e-9, 'a third of infrastructure money waits for approvals');
  assert.ok(Math.abs(g.hist.India[2].heldIn[0] - h1.heldOut[0] * (1 - G.redLoss)) < 1e-9, 'and arrives the next year, minus delay costs');
  const cut = play('calm', 'India', shares(plan, 'Talent', 'bot', 3)).s;
  assert.ok(cut.hist.India[3].red <= G.redFloor + 1e-9, `red after 3 cuts ${cut.hist.India[3].red}`);
  assert.ok(scoreOf(cut, 'India').score > scoreOf(g, 'India').score, 'three early cuts pay for themselves');
  // Bots never cut red tape, so par keeps the double whammy.
  const bots = play('calm').s;
  for (const n of ['India', 'EU']) assert.equal(bots.st[n].Red, C[n].red);
});
