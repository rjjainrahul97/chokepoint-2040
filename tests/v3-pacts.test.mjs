import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, resolveTurn, previewBudget, offersOf, answerTo, proposable } from '../v3/engine.js?v=4';
import { botDecision } from '../v3/bots.js?v=4';
import { COUNTRIES, PLAYABLE } from '../v3/data.js?v=4';
import { PACTS, BREAK, WORSE } from '../v3/pacts.js?v=4';

const none = { accept: [], break: [], propose: null };
// Human seats play the bot's budget but answer pacts with `pacts(s, n)` (default: decline everything).
function play(scenario, seats, pacts = () => none, until = 10) {
  let s = newGame({ scenario, seats });
  const offers = Object.fromEntries(COUNTRIES.map((n) => [n, []]));
  while (s.turn <= 9 && s.turn < until) {
    const d = {};
    for (const n of COUNTRIES) {
      offers[n].push(...offersOf(s, n));
      d[n] = botDecision(s, n);
      if (seats[n] === 'human') d[n] = { ...d[n], pact: pacts(s, n) };
    }
    s = resolveTurn(s, d);
  }
  return { s, offers };
}

test('v3.2 every playable country receives at least two pact offers per game', () => {
  for (const sc of ['calm', 'race']) for (const n of PLAYABLE) {
    const { offers } = play(sc, { [n]: 'human' });
    assert.ok(offers[n].length >= 2, `${sc} ${n}: ${offers[n].map((o) => o.id).join(', ')}`);
  }
});

test('v3.2 accepting a pact changes numbers for both sides from next year; breaking costs confidence and cash', () => {
  const seats = { India: 'human' };
  const at2 = play('calm', seats, undefined, 2).s;
  const o = offersOf(at2, 'India').find((x) => x.type === 'energy');
  assert.ok(o, 'UAE offers India energy in 2028');
  const run = (accept) => {
    const d = Object.fromEntries(COUNTRIES.map((n) => [n, botDecision(at2, n)]));
    d.India = { ...d.India, pact: { accept: accept ? [o.id] : [], break: [], propose: null } };
    return resolveTurn(at2, d);
  };
  const yes = run(true), no = run(false);
  const p = yes.pacts.find((x) => x.type === 'energy' && x.member === 'India');
  assert.deepEqual([p.from, p.to], [3, 5]);
  // Signing costs nothing in the signing year; the deal runs from next year.
  assert.equal(yes.hist.India.at(-1).budget, no.hist.India.at(-1).budget);
  const dYes = botDecision(yes, 'India'), q = (st, n, dd) => previewBudget(st, n, { ...dd, pact: none });
  const [m] = PACTS.energy.member.filter(([k]) => k === 'H');
  assert.ok(Math.abs(q(yes, 'India', dYes).e.H - q(no, 'India', dYes).e.H - m[1]) < 1e-9, 'buyer gains energy security');
  assert.ok(q(yes, 'UAE', botDecision(yes, 'UAE')).pactCash > q(no, 'UAE', botDecision(no, 'UAE')).pactCash, 'seller earns');

  // Break it in 2029: costs now, ends after this year, and UAE comes back with worse terms in 2030.
  const keep = q(yes, 'India', dYes);
  const brk = previewBudget(yes, 'India', { ...dYes, pact: { accept: [], break: [p.id], propose: null } });
  assert.ok(Math.abs(brk.budget - keep.budget - BREAK.cash) < 1e-9);
  assert.ok(Math.abs(brk.conf - keep.conf - BREAK.conf) < 1e-9);
  const d3 = Object.fromEntries(COUNTRIES.map((n) => [n, botDecision(yes, n)]));
  d3.India = { ...d3.India, pact: { accept: [], break: [p.id], propose: null } };
  const after = resolveTurn(yes, d3);
  const broken = after.pacts.find((x) => x.id === p.id);
  assert.deepEqual([broken.to, broken.broken, broken.breaker], [3, 3, 'India']);
  const reneg = offersOf(after, 'India').find((x) => x.reneg);
  assert.ok(reneg && reneg.worse && reneg.type === 'energy', 'renegotiation offer on worse terms');
  assert.equal(WORSE, 1.5);
});

test('v3.2 bots answer proposals by rule, and the chip and factory pacts exclude each other', () => {
  const s = play('calm', { India: 'human' }, undefined, 3).s;
  const prop = (type) => proposable(s, 'India').find((o) => o.type === type);
  assert.equal(answerTo(s, 'India', prop('chips')).ok, true, 'US sells India chips');
  // India signs the China factory deal by proposal, then the US refuses its chip pact.
  const d = Object.fromEntries(COUNTRIES.map((n) => [n, botDecision(s, n)]));
  d.India = { ...d.India, pact: { accept: [], break: [], propose: prop('factory').id } };
  assert.equal(answerTo(s, 'India', prop('factory')).ok, true, 'China accepts');
  const s4 = resolveTurn(s, d);
  assert.ok(s4.pacts.some((p) => p.type === 'factory' && p.member === 'India'));
  const chips4 = proposable(s4, 'India').find((o) => o.type === 'chips');
  const ans = answerTo(s4, 'India', chips4);
  assert.equal(ans.ok, false);
  assert.match(ans.why, /China/);
  // Japan always deals; a seller short of power refuses.
  assert.equal(answerTo(s, 'India', prop('allyfab')).ok, true);
  const t = newGame({ seats: { EU: 'human' } });
  const energyFromIndonesia = proposable(t, 'EU').find((o) => o.type === 'energy' && o.host === 'Indonesia');
  assert.equal(answerTo(t, 'EU', energyFromIndonesia).ok, false, 'Indonesia starts with power 2: it keeps it at home');
});

test('v3.2 a proposal to another human player arrives as an offer next year', () => {
  const seats = { India: 'human', UAE: 'human' };
  const s = play('race', seats, undefined, 2).s;
  const o = proposable(s, 'India').find((x) => x.type === 'energy' && x.host === 'UAE');
  assert.equal(answerTo(s, 'India', o).ok, null, 'the other player decides');
  const d = Object.fromEntries(COUNTRIES.map((n) => [n, botDecision(s, n)]));
  d.India = { ...d.India, pact: { accept: [], break: [], propose: o.id } };
  d.UAE = { ...d.UAE, pact: none };
  const s3 = resolveTurn(s, d);
  const inbox = offersOf(s3, 'UAE').find((x) => x.from === 'India');
  assert.ok(inbox, 'UAE sees India’s proposal in 2029');
  const d3 = Object.fromEntries(COUNTRIES.map((n) => [n, botDecision(s3, n)]));
  d3.India = { ...d3.India, pact: none };
  d3.UAE = { ...d3.UAE, pact: { accept: [inbox.id], break: [], propose: null } };
  const s4 = resolveTurn(s3, d3);
  const p = s4.pacts.find((x) => x.type === 'energy' && x.host === 'UAE' && x.member === 'India');
  assert.deepEqual([p.from, p.to], [4, 6]);
});

test('v3.2 bots play the pact system, and bots never sign for a human seat', () => {
  const { s } = play('race', { India: 'human' });
  const signed = s.deals.filter((x) => x.kind === 'signed');
  assert.ok(signed.length >= 5, `${signed.length} pacts signed`);
  assert.ok(signed.every((x) => x.member !== 'India' && x.host !== 'India'), 'India declined everything, so it has no pacts');
  assert.ok(new Set(signed.map((x) => x.type)).size >= 4, 'several kinds of pact');
});
