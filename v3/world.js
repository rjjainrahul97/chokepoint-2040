// CHOKEPOINT v3.2 world layer: one shared world event a year, plus crisis meters.
// Cyber-defence holders (Shield, from the research layer) take smaller cyber hits.
// Pure data and functions; the engine calls them while building each country's effects for the turn.
// Timings follow docs/V3_BREAKTHROUGHS.md. Sizes are design judgement [ASM], calibrated with tools/v3-bot-sweep.mjs.
import { C } from './data.js?v=7';

const add = (list, k, v) => { if (Math.abs(v) > 1e-9) list.push([k, v]); };
const compute = (s) => Math.min(s.Power, s.Grid, s.Water, s.DC, s.Chip);

// ctx = { n, s (state at the start of the year), Gp (world energy pressure this year) }
export const WORLD = {
  1: { name: 'AI agents go mainstream', text: 'Agents start doing real office work. Countries with compute to run them adopt fastest.',
    effects: ({ s }) => { const out = []; add(out, 'Adopt', 0.02 * Math.min(1, compute(s) / 6)); return out; } },
  2: { name: 'AI-powered ransomware wave', text: 'Attackers use AI to break in faster. Heavy AI users with thin research defences pay most.',
    effects: ({ s }) => { const x = s.Adopt * (1 - Math.min(1, s.Innov / 12)) * (1 - (s.Shield || 0)); const out = []; add(out, 'Cash', -2.5 * x); add(out, 'Conf', -0.1 * x); return out; } },
  3: { name: 'China sells small reactors abroad', text: 'Cheap reactors add energy to the world market. China earns, everyone gets a little relief.',
    effects: ({ n }) => { const out = []; if (n === 'China') { add(out, 'Cash', 1); add(out, 'Supply', 0.6); } return out; } },
  4: { name: 'Quantum code-breaking scare', text: 'Old encryption suddenly looks breakable. Heavy AI users with thin research and no cyber defences pay to re-lock everything.',
    effects: ({ s }) => { const out = []; add(out, 'Cash', -1.5 * s.Adopt * (1 - Math.min(1, s.Innov / 10)) * (1 - (s.Shield || 0))); return out; } },
  5: { name: 'The first Western small reactor switches on, years late', text: 'Countries that already built energy security plug the know-how in. The rest get a head start on paper.',
    effects: ({ s }) => { const out = []; if (s.H >= 6) add(out, 'Power', 1); else add(out, 'H', 0.3); return out; } },
  6: { name: 'Water shortages hit three continents', text: 'Dry countries (water below 5) lose water this year. Whoever funded water research is selling the fix.',
    effects: ({ s }) => { const out = []; if (s.Water < 5) add(out, 'Water', -1); return out; } },
  7: { name: 'Brain-cell computers draw crowds and ethicists', text: 'Living-neuron racks go from lab to pilot. Only research-rich countries with data centres get usable compute from them.',
    effects: ({ s }) => { const out = []; if (s.Innov >= 8 && s.DC >= 6) add(out, 'Chip', 0.5); return out; } },
  8: { name: 'Energy price spike', calm: 'Energy markets hold', text: 'If world energy pressure is above 1.5, importers pay and exporters earn. Below it, nothing happens.',
    effects: ({ n, s, Gp }) => { const k = C[n], out = []; if (Gp > 1.5) { add(out, 'Cash', -2 * k.importDep * (1 - s.H / 10) + (k.exportGain / 0.3)); add(out, 'Conf', -0.05 * k.importDep); } return out; } },
  9: { name: 'Election year everywhere', text: 'Voters judge AI budgets. Governments that lost investor confidence pay for it; the rest get a bounce.',
    effects: ({ s }) => { const out = []; if (s.Conf < 0.8) { add(out, 'Conf', -0.1); add(out, 'Rate', 0.005); } else add(out, 'Conf', 0.05); return out; } },
};

export function worldEvent(t, Gp) {
  const w = WORLD[t];
  if (!w) return null;
  return { turn: t, name: t === 8 && Gp <= 1.5 ? w.calm : w.name, text: w.text };
}

// Crisis meters, 0 to 1+. A meter at 1 or more at the start of a year triggers that crisis this year.
// No crisis can hit in years 1 and 2 (time to read the meters). After a crisis, the same one cannot hit again the next year.
export const CRISIS_FROM = 3;
export const CRISES = {
  energy: { name: 'Rolling blackouts', label: 'Energy', fix: 'energy security and power',
    effects: [['Power', -1.5], ['Adopt', -0.01], ['Conf', -0.1]] },
  water: { name: 'Water protests against data centres', label: 'Water', fix: 'infrastructure while water is your weakest link',
    effects: [['DC', -1], ['Cash', -1], ['Conf', -0.15]] },
  cyber: { name: 'Major AI-enabled breach', label: 'Cyber', fix: 'R&D bets (innovation), or holding the cyber-defence breakthrough',
    effects: [['Cash', -1.5], ['Adopt', -0.02], ['Conf', -0.1]] },
};

// Each country's distinctive weak spot [ASM]: the EU's gas dependence, Java's thin grid and Jakarta's sinking
// groundwater, Australia's exposed online economy, the Gulf's water. 1 = average exposure.
export const EXPOSURE = { EU: { energy: 2.2 }, Indonesia: { energy: 1.3, water: 2.0 }, Australia: { cyber: 1.25 }, UAE: { water: 1.1 } };

// Crisis profiles (opt-in, used by the board from v4.1): every country has one named weak spot, so each faces
// different crises. India's energy exposure already comes from its fuel imports, so it needs no extra multiplier. [ASM]
export const CRISIS_PROFILE = {
  US: { weak: 'cyber', why: 'it is the largest online economy to attack', exp: { cyber: 1.3 } },
  China: { weak: 'water', why: 'its dry north holds much of its industry and compute', exp: { water: 1.4 } },
  EU: { weak: 'energy', why: 'it imports most of its gas', exp: { energy: 2.2 } },
  India: { weak: 'energy', why: 'it imports most of its oil and gas', exp: {} },
  UAE: { weak: 'water', why: 'almost every litre comes from desalination', exp: { water: 1.4 } },
  Indonesia: { weak: 'water', why: "Jakarta's groundwater is sinking and Java's grid is thin", exp: { energy: 1.3, water: 2.0 } },
  Australia: { weak: 'cyber', why: 'its online economy is exposed', exp: { cyber: 1.25 } },
};

// Recovery (opt-in): the year after a crisis, half the main damage comes back and confidence bounces; for the two
// years after that, the same meter reads 30% lower (lessons learned). This is the comeback after a crisis. [ASM]
export const RECOVERY = {
  energy: { fx: [['Power', 0.75], ['Conf', 0.05]], text: 'emergency power build-out' },
  water: { fx: [['DC', 0.5], ['Conf', 0.05]], text: 'water recycling for data centres' },
  cyber: { fx: [['Cash', 0.75], ['Conf', 0.05]], text: 'insurance pay-outs and rebuilt systems' },
};
export const LESSON = 0.7, LESSON_YEARS = 2;
// Weak-spot pressure (opt-in): from 2029 each country's weak-spot meter rises every year, so every
// country must defend its weak spot. Public money on the matching budget line (energy security for
// energy, infrastructure for water, R&D for cyber), averaged over the last two years, cancels it:
// `need` a year cancels all of it. Private money does not count: defence is a government choice.
export const PRESSURE = { from: 3, rise: 0.2, need: 0.5 };
export const GUARD_LINE = { energy: 5, water: 0, cyber: 1 };
export const guardFrom = (spent = []) => Math.min(1, ((spent.at(-1) || 0) + (spent.at(-2) || 0)) / (2 * PRESSURE.need));
export const pressureOf = (n, t, spent = []) => { const c = CRISIS_PROFILE[n]?.weak;
  return c ? { c, v: PRESSURE.rise * Math.max(0, t - PRESSURE.from + 1) * (1 - guardFrom(spent)), guard: guardFrom(spent) } : { c: null, v: 0, guard: 0 }; };

export function meters({ n, s, Gp, t, stress, crisisThr, pendingH = 0, profiles = false, lessons = {}, pressure = false, guardSpent = [] }) {
  const k = C[n], x = { energy: 1, water: 1, cyber: 1, ...((profiles ? CRISIS_PROFILE[n]?.exp : EXPOSURE[n]) || {}) };
  for (const c of Object.keys(lessons)) if (lessons[c] >= t) x[c] *= LESSON;
  // Energy security already contracted (paid for, not yet online) counts half: markets see it coming.
  const H = Math.min(10, s.H + 0.5 * pendingH);
  const out = {
    fiscal: stress / crisisThr,
    energy: x.energy * (Math.max(0, Gp - 1) * k.importDep * (1 - H / 10) * 2.6 + Math.max(0, 4 - s.Power) / 4 * 0.9),
    water: x.water * (Math.max(0, (5 - s.Water) / 5) * (0.7 + 0.6 * s.Adopt) + (t >= 6 ? 0.35 : 0)),
    cyber: x.cyber * (1 - (s.Shield || 0)) * (s.Adopt * (1 - Math.min(1, s.Innov / 10)) * 1.4 + (t >= 2 ? 0.1 : 0) + (t >= 4 && s.Innov < 6 ? 0.25 : 0)),
  };
  if (pressure) { const p = pressureOf(n, t, guardSpent); if (p.c) out[p.c] += p.v * (lessons[p.c] >= t ? LESSON : 1); }
  return out;
}
