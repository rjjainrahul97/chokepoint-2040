import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runPlans, scoreOf, newGame, resolveTurn, previewBudget, DEFAULT_PLANS } from '../v3/engine.js';
import { COUNTRIES } from '../v3/data.js';

const golden = JSON.parse(readFileSync(new URL('./fixtures/v3-golden.json', import.meta.url)));
const close = (a, b, label) => assert.ok(Math.abs(a - b) < 1e-9, `${label}: js ${a} vs python ${b}`);

for (const [name, c] of Object.entries(golden)) {
  test(`v3 engine matches model2.py: ${name}`, () => {
    const state = runPlans(c.plans, c.scenario);
    for (const n of COUNTRIES) {
      const g = c.result[n], s = scoreOf(state, n);
      close(s.score, g.score, `${n} score`);
      assert.equal(s.goal, g.goal, `${n} goal`);
      assert.equal(s.crises, g.crises, `${n} crises`);
      assert.equal(s.flights, g.flights, `${n} flights`);
      assert.deepEqual(s.hits, g.hits, `${n} hits`);
      g.hist.forEach((row, t) => {
        for (const [k, v] of Object.entries(row)) {
          const js = state.hist[n][t][k];
          if (typeof v === 'boolean') assert.equal(Boolean(js), v, `${n} t${t} ${k}`);
          else close(js, v, `${n} t${t} ${k}`);
        }
      });
    }
  });
}

test('v3 budget preview equals the resolved budget and resolving never mutates the input state', () => {
  let state = newGame({ scenario: 'race' });
  for (let t = 1; t <= 9; t++) {
    const dec = {};
    for (const n of COUNTRIES) {
      const p = DEFAULT_PLANS[n];
      dec[n] = { event: p.event[t - 1], borrow: p.borrow[t - 1], target: p.target[t - 1], spend: p.spend[t - 1] };
    }
    const previews = Object.fromEntries(COUNTRIES.map((n) => [n, previewBudget(state, n, dec[n]).budget]));
    const before = JSON.stringify(state);
    const next = resolveTurn(state, dec);
    assert.equal(JSON.stringify(state), before);
    for (const n of COUNTRIES) close(next.hist[n].at(-1).budget, previews[n], `${n} t${t} budget preview`);
    state = next;
  }
  assert.throws(() => resolveTurn(state, {}));
});
