// CHOKEPOINT v3.2 world layer: one shared world event a year, plus crisis meters.
// Pure data and functions; the engine calls them while building each country's effects for the turn.
// Timings follow docs/V3_BREAKTHROUGHS.md. Sizes are design judgement [ASM], calibrated with tools/v3-bot-sweep.mjs.
import { C } from './data.js?v=3';

const add = (list, k, v) => { if (Math.abs(v) > 1e-9) list.push([k, v]); };
const compute = (s) => Math.min(s.Power, s.Grid, s.Water, s.DC, s.Chip);

// ctx = { n, s (state at the start of the year), Gp (world energy pressure this year) }
export const WORLD = {
  1: { name: 'AI agents go mainstream', text: 'Agents start doing real office work. Countries with compute to run them adopt fastest.',
    effects: ({ s }) => { const out = []; add(out, 'Adopt', 0.02 * Math.min(1, compute(s) / 6)); return out; } },
  2: { name: 'AI-powered ransomware wave', text: 'Attackers use AI to break in faster. Heavy AI users with thin research defences pay most.',
    effects: ({ s }) => { const x = s.Adopt * (1 - Math.min(1, s.Innov / 12)); const out = []; add(out, 'Cash', -2.5 * x); add(out, 'Conf', -0.1 * x); return out; } },
  3: { name: 'China sells small reactors abroad', text: 'Cheap reactors add energy to the world market. China earns, everyone gets a little relief.',
    effects: ({ n }) => { const out = []; if (n === 'China') { add(out, 'Cash', 1); add(out, 'Supply', 0.6); } return out; } },
  4: { name: 'Quantum code-breaking scare, and the first AI-designed drug', text: 'Old encryption looks breakable, so heavy AI users scramble. Research-rich countries cash in on AI drugs; India sells the generics.',
    effects: ({ n, s }) => { const out = []; add(out, 'Cash', -1.5 * s.Adopt * (1 - Math.min(1, s.Innov / 10)) + (s.Innov >= 8 ? 1 : 0) + (n === 'India' ? 0.5 : 0)); return out; } },
  5: { name: 'The first Western small reactor switches on, years late', text: 'Countries that already built energy security plug the know-how in. The rest get a head start on paper.',
    effects: ({ s }) => { const out = []; if (s.H >= 6) add(out, 'Power', 1); else add(out, 'H', 0.3); return out; } },
  6: { name: 'Water shortages hit three continents; cheap desalination unveiled', text: 'Dry countries lose water this year. From now on, water costs 40% less to build for everyone.',
    effects: ({ s }) => { const out = []; if (s.Water < 5) add(out, 'Water', -1); return out; }, waterCost: 0.6 },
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

export function waterCostMult(t) {
  return Object.entries(WORLD).some(([k, w]) => w.waterCost && Number(k) <= t) ? WORLD[6].waterCost : 1;
}

// Crisis meters, 0 to 1+. A meter at 1 or more at the start of a year triggers that crisis this year.
// No crisis can hit in years 1 and 2 (time to read the meters). After a crisis, the same one cannot hit again the next year.
export const CRISIS_FROM = 3;
export const CRISES = {
  energy: { name: 'Rolling blackouts', label: 'Energy', fix: 'energy security and power',
    effects: [['Power', -1.5], ['Adopt', -0.01], ['Conf', -0.1]] },
  water: { name: 'Water protests against data centres', label: 'Water', fix: 'infrastructure while water is your weakest link',
    effects: [['DC', -1], ['Cash', -1], ['Conf', -0.15]] },
  cyber: { name: 'Major AI-enabled breach', label: 'Cyber', fix: 'R&D bets (innovation)',
    effects: [['Cash', -1.5], ['Adopt', -0.02], ['Conf', -0.1]] },
};

// Each country's distinctive weak spot [ASM]: the EU's gas dependence, Java's thin grid and Jakarta's sinking
// groundwater, Australia's exposed online economy, the Gulf's water. 1 = average exposure.
export const EXPOSURE = { EU: { energy: 2.2 }, Indonesia: { energy: 1.3, water: 2.0 }, Australia: { cyber: 1.25 }, UAE: { water: 1.1 } };

export function meters({ n, s, Gp, t, stress, crisisThr, pendingH = 0 }) {
  const k = C[n], x = { energy: 1, water: 1, cyber: 1, ...(EXPOSURE[n] || {}) };
  // Energy security already contracted (paid for, not yet online) counts half: markets see it coming.
  const H = Math.min(10, s.H + 0.5 * pendingH);
  return {
    fiscal: stress / crisisThr,
    energy: x.energy * (Math.max(0, Gp - 1) * k.importDep * (1 - H / 10) * 2.6 + Math.max(0, 4 - s.Power) / 4 * 0.9),
    water: x.water * (Math.max(0, (5 - s.Water) / 5) * (0.7 + 0.6 * s.Adopt) + (t >= 6 ? 0.35 : 0)),
    cyber: x.cyber * (s.Adopt * (1 - Math.min(1, s.Innov / 10)) * 1.4 + (t >= 2 ? 0.1 : 0) + (t >= 4 && s.Innov < 6 ? 0.25 : 0)),
  };
}
