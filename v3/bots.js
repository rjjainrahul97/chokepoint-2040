// Rule-based bots for CHOKEPOINT v3. Deterministic: same state, same decision.
// Each bot has a persona: what the country says it will do versus what it actually does.
// Rules read only what a human player can see on screen (state, budget preview, next year's warning, world pressure).
import { BUCKETS, C, DECK, LINKS } from './data.js';
import { previewBudget, shockWarning, worldPressure, frontier } from './engine.js';

export const PERSONA = {
  India: { target: 'Adoption', base: [0.35, 0.15, 0.25, 0.25, 0, 0],
    value: { Boost: 8, Lab: 0.4, Host: 0.3 } }, // short-termist: licenses breakthroughs, tolerates dependence
  US: { target: 'Infrastructure', base: [0.55, 0.2, 0, 0, 0.25, 0],
    value: { Boost: 30, Lab: 1.2, Host: 0 } }, // private money leads; government guards grid and lab
  UAE: { target: 'Infrastructure', base: [0.32, 0.16, 0.16, 0.16, 0.16, 0.04],
    value: { Boost: 30, Lab: 0.4, Host: 0.2 } }, // cash rich: doubles down, buys infrastructure, rents talent
};

const VALUE = { Cash: 1, Chip: 0.5, Conf: 4, Rate: -60, Talent: 0.7, Water: 0.6, Grid: 0.6, DC: 0.6, Power: 0.6,
  Adopt: 20, Innov: 0.8 };

function weakestLink(s) {
  const links = [s.Power, s.Grid, s.Water, s.DC];
  let i = 0; for (let j = 1; j < 4; j++) if (links[j] < links[i]) i = j;
  return { name: LINKS[i], key: ['Power', 'Grid', 'Water', 'DC'][i], value: links[i] };
}

function eventValue(state, n, option, stressed) {
  const card = DECK[n][state.turn];
  const p = PERSONA[n], s = state.st[n], weak = weakestLink(s);
  let v = 0;
  for (const [k, size0] of (option === 'A' ? card[3] : card[4])) {
    const size = size0 === 'US4' ? (state.choices.US[3] === 'A' ? 3 : 1) : size0;
    let unit = p.value[k] ?? VALUE[k] ?? 0;
    if (k === 'Cash' && stressed) unit *= 1.6;
    if (k === weak.key) unit += 0.8;
    if (k === 'Chip' && s.Chip <= weak.value) unit += 0.5;
    v += unit * size;
  }
  return v;
}

const stressOf = (state, n) => state.rec[n].stress.at(-1);

export function botDecision(state, n) {
  const t = state.turn, k = C[n], p = PERSONA[n], s = state.st[n];
  const why = [];
  const stressed = stressOf(state, n) > 0.45;
  const a = eventValue(state, n, 'A', stressed), b = eventValue(state, n, 'B', stressed);
  const event = a >= b ? 'A' : 'B';

  const target = p.target;
  let borrow = 0;
  const trial = previewBudget(state, n, { event, borrow: 0, target });
  if (!stressed && trial.budget < 0.5 * k.d * k.N && stressOf(state, n) < 0.3) {
    borrow = 1;
    why.push('borrowed 1 because the budget was thin and debt stress was low');
  }
  const q = previewBudget(state, n, { event, borrow, target });

  const w = [...p.base];
  const warn = shockWarning(n, t + 1);
  if (warn && warn.metric !== 'Always') {
    const now = warn.metric === 'Interest' ? state.hist[n].at(-1).interest : s[warn.metric];
    const failing = warn.cmp === '<' ? now < warn.threshold : now > warn.threshold;
    if (failing && ['Power', 'Grid', 'Water'].includes(warn.metric)) { w[0] += 0.4; why.push(`built infrastructure against the ${warn.name.toLowerCase()} warning`); }
    if (failing && warn.metric === 'Talent') { w[2] += 0.3; why.push(`funded talent against the ${warn.name.toLowerCase()} warning`); }
  }
  const Gp = worldPressure(state, t);
  if (Gp > 1.1 && k.importDep > 0.05) { w[5] += 0.25 * Math.min(2, Gp); why.push(`bought energy security because world energy pressure is ${Gp.toFixed(2)}`); }
  if (n === 'US' && Gp > 1.3) { w[5] += 0.3; why.push('locked in energy as the world scrambles for it'); }
  if (Math.min(s.Power, s.Grid, s.Water, s.DC, s.Chip) < 3) { w[0] += 0.3; why.push(`fixed the weakest link (${weakestLink(s).name})`); }
  if (n !== 'US' && (s.Talent < 6 || state.hist[n].at(-1).Talent < 6)) { w[2] += 0.15; }
  const F = frontier(t);
  if (n !== 'US' && s.Lab < F - 3) w[4] = 0;
  if (n === 'US' && s.Lab < F + 1) { w[4] += 0.2; why.push('defended the frontier lab'); }

  const total = w.reduce((x, y) => x + y, 0) || 1;
  const pot = Math.max(0, q.budget) * (stressed ? 0.9 : 0.98);
  const spend = w.map((x) => Math.round((pot * x / total) * 100) / 100);
  if (stressed) why.push('held back 10% because debt stress is high');
  return { event, borrow, target, spend, why };
}

export function botLine(n, d) {
  const top = d.spend.map((x, i) => [x, BUCKETS[i]]).filter(([x]) => x > 0.05).sort((x, y) => y[0] - x[0]).slice(0, 2)
    .map(([x, name]) => `${name} ${x.toFixed(1)}`).join(', ');
  return `${n} chose ${d.event}${d.borrow ? `, borrowed ${d.borrow}` : ''}; most money to ${top || 'nothing'}.` +
    (d.why.length ? ` Why: ${d.why.slice(0, 2).join('; ')}.` : '');
}
