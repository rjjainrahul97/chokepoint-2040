// CHOKEPOINT v3.1 turn resolver. Deterministic, no randomness, no network.
// v3.0 (three countries) matched design/v3-resolver/model2.py to 1e-9. From v3.1 this file is the source of truth.
// v3.1 changes: seven countries (US and China bot-only), chips are a buildable link, events can move
// energy security (H) and world energy supply (Supply).
import { COUNTRIES, BOT_ONLY, BUCKETS, LINKS, TURNS, C, G, DECK, SHOCKS, VARS, SCENARIOS } from './data.js?v=3';
import { WORLD, CRISES, CRISIS_FROM, meters, waterCostMult, worldEvent } from './world.js?v=3';

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const sum = (a) => a.reduce((x, y) => x + y, 0);
const argminFirst = (a) => { let i = 0; for (let j = 1; j < a.length; j++) if (a[j] < a[i]) i = j; return i; };
const zeroEffects = () => Object.fromEntries(VARS.map((v) => [v, 0]));

export const VERSION = 'v3.2';
export const frontier = (t) => G.F0 + G.Fstep * (t - 1);

export function outcomes(n, s, t, interest) {
  const k = C[n];
  const compute = Math.min(s.Power, s.Grid, s.Water, s.DC, s.Chip);
  const F = frontier(t);
  const labRent = s.Lab >= F ? Math.min(G.rentMax, G.rentBase + G.rentStep * (s.Lab - F)) : 0.05 * s.Lab;
  const vc = k.E * s.Adopt * (G.vcBase + G.vcC * compute);
  const demand = G.demandCoef * k.E * s.Adopt;
  const host = G.hostCoef * Math.max(0, compute - demand);
  const cap = labRent - G.upkeep * s.Lab + G.innovRent * s.Innov + host;
  const own = Math.min(1, (compute + s.Lab / 2 + s.Innov / 2) / G.ownDiv);
  const rentOut = G.rentShare * vc * (1 - own);
  const P = vc + cap - rentOut;
  const res = (s.Chip + compute + Math.min(10, s.Innov)) / 3 - 2 * s.Hosted - Math.min(3, interest);
  return { P, VC: vc, Cap: cap, RentOut: rentOut, LabRent: labRent, HostRent: host, Own: own, Res: res, F,
    Lab: s.Lab, Adopt: s.Adopt, Talent: s.Talent, Innov: s.Innov, compute, interest, Chip: s.Chip, Conf: s.Conf,
    Power: s.Power, Grid: s.Grid, Water: s.Water, DC: s.DC, Debt: s.Debt, H: s.H };
}

export function eventEffects(state, n, t, choice) {
  const eff = zeroEffects();
  if (choice !== 'A' && choice !== 'B') return eff;
  const card = DECK[n][t];
  for (const [v, size0] of (choice === 'A' ? card[3] : card[4])) {
    let size = size0;
    if (size === 'US4') size = state.choices.US[3] === 'A' ? 3 : 1;
    eff[v] += size;
  }
  return eff;
}

function metric(name, s, interest) {
  return { Power: s.Power, Talent: s.Talent, Interest: interest, Grid: s.Grid, Water: s.Water, Innov: s.Innov, H: s.H,
    Adopt: s.Adopt, Always: 0 }[name];
}

export function newGame({ scenario = 'calm', seats = { India: 'human' } } = {}) {
  seats = Object.fromEntries(COUNTRIES.map((n) => [n, seats[n] === 'human' && !BOT_ONLY.includes(n) ? 'human' : 'bot']));
  const rowMult = (SCENARIOS[scenario] || SCENARIOS.calm).rowMult;
  const state = { version: VERSION, scenario, rowMult, turn: 1, seats: { ...seats }, supplyBonus: 0, cool: {},
    choices: {}, st: {}, hist: {}, rec: {}, boostAdded: {}, log: [] };
  for (const n of COUNTRIES) {
    const k = C[n];
    const s = { Power: k.Power0, Grid: k.Grid0, Water: k.Water0, DC: k.DC0, Chip: k.Chip0, Talent: k.Talent0,
      Innov: k.Innov0, Lab: k.Lab0, Adopt: k.Adopt0, Debt: k.Debt0, Rate: k.Rate0, Conf: 1.0, Hosted: 0, H: k.H0, target: 'None' };
    const o = outcomes(n, s, 0, s.Debt * s.Rate);
    state.st[n] = s;
    state.hist[n] = [o];
    state.rec[n] = { demand: [G.aiEnergy * k.E * s.Adopt], Etal: [], Ehedge: [0, 0], stress: [0, 0], compute: [o.compute] };
    state.boostAdded[n] = [];
    state.choices[n] = [];
    state.cool[n] = { energy: 0, water: 0, cyber: 0 };
  }
  return state;
}

export const isOver = (state) => state.turn > TURNS;

// World energy pressure for the coming turn: set by last year's demand of all players plus the rest of the world.
export function worldPressure(state, t = state.turn) {
  return (state.rowMult * (G.rowE0 + G.rowEstep * t) + sum(COUNTRIES.map((n) => state.rec[n].demand.at(-1)))) /
    (G.supE0 + G.supEstep * t + (state.supplyBonus || 0));
}

// Money available this turn, given this country's own event choice, borrowing and incentive target.
// Everything else it depends on is already known at the start of the turn, so the preview equals the resolved budget.
export function previewBudget(state, n, { event, borrow = 0, target = 'None' }) {
  const t = state.turn, k = C[n], s = state.st[n], rec = state.rec[n];
  const e = eventEffects(state, n, t, event);
  const sh = SHOCKS[n][t];
  let hit = false;
  if (sh) {
    const v = metric(sh[2], s, state.hist[n].at(-1).interest);
    hit = sh[3] === '<' ? v < sh[4] : v > sh[4];
    if (hit) for (const [v2, size] of sh[5]) e[v2] += size;
  }
  if (t === G.taiwanTurn) e.Chip += G.taiwanSize * Math.min(1, s.Innov / 30);
  const Gp = worldPressure(state, t);
  // The world event hits every country, scaled by its exposure at the start of the year.
  const worldFx = WORLD[t] ? WORLD[t].effects({ n, s, Gp }) : [];
  for (const [v2, size] of worldFx) e[v2] += size;
  // Crisis meters: full at the start of the year means the crisis hits this year (not twice in a row).
  const m = crisisMeters(state, n, t);
  const crises = t < CRISIS_FROM ? [] : Object.keys(CRISES).filter((c) => m[c] >= 1 && t > (state.cool?.[n]?.[c] ?? 0));
  for (const c of crises) for (const [v2, size] of CRISES[c].effects) e[v2] += size;
  const rate = s.Rate + e.Rate;
  const debt = s.Debt + borrow;
  const interest = debt * rate;
  const fuel = G.fuelCoef * k.N * Math.max(0, Gp - 1) * (k.importDep * (1 - s.H / 10) - k.exportGain);
  const crisis = rec.stress.at(-1) > G.crisisThr && rec.stress.at(-2) > G.crisisThr;
  const rev = t > 1 && target !== s.target ? G.reversal : 0;
  const conf = Math.min(1.2, Math.max(0.5, s.Conf + G.drift - rev + e.Conf - (crisis ? G.crisisConf : 0)));
  const inc = target === 'None' ? 0 : G.incCost;
  const base = k.d * k.N * (crisis ? G.crisisCut : 1);
  const budget = base + borrow - interest - fuel + e.Cash - inc;
  const flight = t >= G.flightFrom && rec.compute.at(-1) < G.flightThr ? G.flightMult : 1;
  const pv = (1 - k.d) * k.N * conf * flight;
  return { e, hit, shock: sh ? sh[0] : '', Gp, rate, debt, interest, fuel, crisis, rev, conf, inc, base, budget, flight, pv,
    eventCash: e.Cash, world: worldEvent(t, Gp), worldFx, meters: m, crises };
}

// Crisis meters for a country at the start of year t (what the player sees while deciding).
export function crisisMeters(state, n, t = state.turn) {
  const rec = state.rec[n];
  return meters({ n, s: state.st[n], Gp: worldPressure(state, t), t, stress: rec.stress.at(-1), crisisThr: G.crisisThr,
    pendingH: G.hedgeCoef * (rec.Ehedge.at(-1) + rec.Ehedge.at(-2)) });
}

export function shockWarning(n, t) {
  const sh = SHOCKS[n][t];
  return sh ? { name: sh[0], text: sh[1], metric: sh[2], cmp: sh[3], threshold: sh[4] } : null;
}

// decisions[n] = { event: 'A'|'B', borrow: number, target: string, spend: [6 numbers] }
export function resolveTurn(prev, decisions) {
  if (isOver(prev)) throw new Error('Game is over');
  const state = structuredClone(prev);
  const t = state.turn;
  for (const n of COUNTRIES) state.choices[n][t - 1] = decisions[n].event;
  const crowd = (t === 3 || t === 6) ? Math.max(1, COUNTRIES.filter((n) => decisions[n].event === 'A').length) : 1;
  const Gp = worldPressure(state, t);
  const pre = {};
  for (const n of COUNTRIES) { // pass 1: money and effective spend
    const k = C[n], d = decisions[n];
    const spend = d.spend.map((x) => Math.max(0, Number(x) || 0));
    const borrow = Math.max(0, Number(d.borrow) || 0);
    const target = d.target || 'None';
    const q = previewBudget(state, n, { event: d.event, borrow, target });
    const w = k.pref.map((pr, i) => (target !== 'None' ? (1 - G.tilt) * pr + G.tilt * (BUCKETS[i] === target ? 1 : 0) : pr));
    const spent = sum(spend);
    const scale = spent <= 0 ? 1 : Math.min(1, Math.max(0, q.budget) / spent);
    const E = spend.map((x, i) => x * scale * (1 - 0.25 * k.d) + q.pv * w[i]);
    pre[n] = { ...q, target, borrow, spend, spent, scale, E, w };
    state.rec[n].Etal.push(E[2]);
  }
  const report = { turn: t, Gp, crowd, countries: {} };
  for (const n of COUNTRIES) { // pass 2: stocks and outcomes
    const k = C[n], s = state.st[n], q = pre[n], e = q.e, E = q.E, rec = state.rec[n];
    rec.Ehedge.push(E[5]);
    const H = Math.min(10, Math.max(0, s.H + G.hedgeCoef * rec.Ehedge[rec.Ehedge.length - 3] + e.H));
    const M = 1 + Math.max(0, Gp - 1) * G.mCoef * k.importDep * (1 - H / 10);
    const erosion = Math.max(0, Gp - 1) * k.importDep * (1 - H / 10) * G.erosion;
    // Five links: power, grid, water, data centres, chips. Infrastructure money builds the weakest one.
    const links = [s.Power + e.Power - erosion + G.hedgePower * (H - s.H), s.Grid + e.Grid, s.Water + e.Water, s.DC + e.DC,
      s.Chip + e.Chip];
    const wi = argminFirst(links);
    const costs = [k.cost[0] * M, k.cost[1] * M, k.cost[2] * waterCostMult(t), k.cost[3], k.cost[4]];
    // Chips can only be bought up to the yearly export-licence quota (chipCap). Money left over
    // spills to the next weakest physical link.
    let money = E[0], powerBuild = 0, chipBought = 0;
    const build = (i) => {
      let pts = money / costs[i];
      if (i === 4) pts = Math.min(pts, Math.max(0, k.chipCap - chipBought));
      pts = Math.min(pts, Math.max(0, 10 - links[i]));
      links[i] += pts; money -= pts * costs[i];
      if (i === 4) chipBought += pts;
      if (i === 0) powerBuild += pts * costs[i];
    };
    build(wi);
    if (money > 1e-9) build(argminFirst(links.map((v, i) => (i === wi ? Infinity : v))));
    for (let i = 0; i < 5; i++) links[i] = clamp(links[i], 0, 10);
    const chip = links[4];
    const compute = Math.min(...links);
    const others = sum(COUNTRIES.filter((m) => m !== n).map((m) => state.rec[m].Etal.at(-1)));
    const leak = Math.max(0, k.leak0 - G.retain * E[2]) + G.poach * others;
    const talent = Math.min(k.TalCap, Math.max(0, s.Talent * (1 - leak) + G.talCoef * E[2] + e.Talent));
    state.boostAdded[n].push(e.Boost / crowd);
    const boost = sum(state.boostAdded[n].slice(-3));
    const tf = Math.min(1, talent / 8);
    const innov = s.Innov + s.Innov * (G.g0 + boost) * tf * (1 - s.Innov / G.Imax) +
      G.rdCoef * Math.max(0, E[1]) ** G.rdPower * Math.min(1, talent / 10) + e.Innov;
    const lab = s.Lab * G.labDecay + G.labCoef * E[4] * Math.min(1, talent / G.labCap, compute / G.labCap) + e.Lab;
    const hosted = Math.min(1, s.Hosted + e.Host);
    const access = G.accBase + G.accC * compute + G.hostBonus * hosted;
    const adopt = Math.min(0.95, s.Adopt + G.adoptRate * access * s.Adopt * (1 - s.Adopt) + G.adoptCoef * E[3] + e.Adopt);
    const s2 = { Power: links[0], Grid: links[1], Water: links[2], DC: links[3], Chip: chip, Talent: talent, Innov: innov,
      Lab: lab, Adopt: adopt, Debt: q.debt, Rate: q.rate, Conf: q.conf, Hosted: hosted, H, target: q.target };
    state.st[n] = s2;
    const o = outcomes(n, s2, t, q.interest);
    Object.assign(o, { budget: q.budget, fuel: q.fuel, crisis: q.crisis, flight: q.flight, hit: q.hit, shock: q.shock,
      G: Gp, M, leak, weakest: LINKS[argminFirst(links)], built: LINKS[wi], spent: q.spent,
      world: q.world, worldFx: q.worldFx, meters: q.meters, crises: q.crises,
      scale: q.scale, E, pv: q.pv, borrow: q.borrow, target: q.target });
    state.hist[n].push(o);
    rec.demand.push(G.aiEnergy * k.E * adopt + G.buildDemand * powerBuild + G.hedgeDemand * E[5]);
    state.supplyBonus = (state.supplyBonus || 0) + e.Supply;
    rec.stress.push((q.interest + Math.max(0, q.fuel)) / (k.d * k.N));
    for (const c of q.crises) state.cool[n][c] = t + 1;
    rec.compute.push(compute);
    report.countries[n] = { decision: { event: decisions[n].event, borrow: q.borrow, target: q.target, spend: q.spend },
      stress: rec.stress.at(-1) };
  }
  state.log.push(report);
  state.turn = t + 1;
  return state;
}

export function goalMet(n, last) {
  return { India: last.Adopt >= 0.45 && last.Talent >= 5, US: last.Lab >= last.F && last.interest <= 1.6,
    UAE: last.HostRent >= 3.5 && last.Innov >= 8, EU: last.Adopt >= 0.75 && last.Own >= 0.9,
    Indonesia: last.Adopt >= 0.45 && last.compute >= 6,
    Australia: last.Innov >= 7 && last.HostRent >= 2.5, China: last.Lab >= last.F - 1 && last.Chip >= 6 }[n];
}

export function scoreOf(state, n) {
  const h = state.hist[n], last = h.at(-1);
  const goal = goalMet(n, last);
  const growth = last.P / h[0].P - 1;
  return { score: 100 * growth + 5 * last.Res + 25 * (goal ? 1 : 0), growth, res: last.Res, goal,
    crises: h.slice(1).filter((x) => x.crisis).length, flights: h.slice(1).filter((x) => x.flight < 1).length,
    hits: h.map((x, i) => (x.hit ? i : null)).filter((x) => x !== null) };
}

// Run fixed plans (used by tests and the Python parity check). plans[n] = { event:[9], borrow:[9], target:[9], spend:[[6]x9] }
export function runPlans(plans, scenario = 'calm') {
  let state = newGame({ scenario, seats: Object.fromEntries(COUNTRIES.map((n) => [n, 'bot'])) });
  for (let t = 1; t <= TURNS; t++) {
    const dec = {};
    for (const n of COUNTRIES) {
      const p = plans[n];
      dec[n] = { event: p.event[t - 1], borrow: p.borrow[t - 1], target: p.target[t - 1], spend: p.spend[t - 1] };
    }
    state = resolveTurn(state, dec);
  }
  return state;
}

export function plan(event, borrow, target, spend) {
  return { event: [...event], borrow: Array(9).fill(borrow), target: Array(9).fill(target), spend: Array(9).fill(spend) };
}
