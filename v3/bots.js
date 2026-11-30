// Rule-based bots for CHOKEPOINT v3. Deterministic: same state, same decision.
// Each bot has a persona: what the country says it will do versus what it actually does.
// Rules read only what a human player can see on screen (state, budget preview, next year's warning, world pressure).
import { BUCKETS, C, DECK, LINKS, LINK_KEYS } from './data.js?v=5';
import { previewBudget, shockWarning, worldPressure, frontier, crisisMeters, offersOf, stressOf } from './engine.js?v=5';
import { landing, ownerOf, pendingTracks, BT } from './research.js?v=5';
import { accepts, PACTS } from './pacts.js?v=5';

// tracks: where each bot aims its research, in order. bt: how it gets a breakthrough it does not own
// (falls back to `cheap` when the licence is unaffordable or debt stress is high).
export const PERSONA = {
  India: { target: 'Adoption', base: [0.35, 0.15, 0.25, 0.25, 0, 0], tracks: ['Bio', 'AI', 'Water'],
    bt: (b) => (b.id === 'drug' ? 'copy' : 'license'), cheap: 'copy',
    value: { Boost: 8, Lab: 0.4, Host: 0.3 } }, // short-termist: licenses breakthroughs, tolerates dependence, copies drugs
  US: { target: 'Infrastructure', base: [0.55, 0.2, 0, 0, 0.25, 0], tracks: ['AI', 'Security', 'Compute'],
    bt: () => 'license', cheap: 'skip',
    value: { Boost: 30, Lab: 1.2, Host: 0 } }, // private money leads; government guards grid and lab
  UAE: { target: 'Infrastructure', base: [0.32, 0.16, 0.16, 0.16, 0.16, 0.04], tracks: ['Water', 'AI', 'Energy'],
    bt: () => 'license', cheap: 'codev',
    value: { Boost: 30, Lab: 0.4, Host: 0.2 } }, // cash rich: doubles down, buys infrastructure, rents talent
  EU: { target: 'R&D bets', base: [0.25, 0.3, 0.15, 0.1, 0.1, 0.1], tracks: ['Bio', 'Energy', 'AI'],
    bt: () => 'license', cheap: 'codev',
    value: { Boost: 12, Lab: 0.8, Host: -0.5, Adopt: 12 } }, // says trustworthy AI; funds research, rents US clouds
  Indonesia: { target: 'Infrastructure', base: [0.45, 0.05, 0.15, 0.3, 0, 0.05], tracks: ['Water', 'Energy'],
    bt: () => 'codev', cheap: 'copy',
    value: { Boost: 6, Lab: 0.2, Host: 0.3 } }, // hub talk; sells land and power, chases adoption, takes cash now
  Australia: { target: 'None', base: [0.3, 0.25, 0.15, 0.2, 0, 0.1], tracks: ['Security', 'Energy'],
    bt: (b, owner) => (owner === 'China' ? 'codev' : 'license'), cheap: 'codev',
    value: { Boost: 10, Lab: 0.2, Host: 0.2 } }, // superpower talk; hosts others, ships raw minerals
  China: { target: 'Infrastructure', base: [0.4, 0.3, 0.1, 0.05, 0.15, 0], tracks: ['Energy', 'Compute', 'AI'],
    bt: (b, owner) => (owner === 'US' ? 'copy' : 'codev'), cheap: 'copy',
    value: { Boost: 30, Lab: 1.0, Host: -0.5 } }, // self-reliance: state money into chips, power and labs
};

// Research direction: the first persona track with a breakthrough still to come; meters can override.
export function botTrack(state, n) {
  const open = pendingTracks(state, state.turn), m = crisisMeters(state, n, state.turn);
  if (m.cyber >= 0.6 && open.includes('Security')) return 'Security';
  if (m.water >= 0.6 && open.includes('Water')) return 'Water';
  return PERSONA[n].tracks.find((tr) => open.includes(tr)) || open[0] || PERSONA[n].tracks[0];
}

// How a bot gets a breakthrough it does not own. Skips what it does not need.
export function botResponse(state, n, b, owner, budget, stressed) {
  const s = state.st[n], m = crisisMeters(state, n, state.turn);
  const useless = (b.id === 'shield' && m.cyber < 0.3 && s.Adopt < 0.4) || (b.id === 'desal' && s.Water >= 7)
    || (b.id === 'smr' && C[n].importDep < 0.1 && s.H >= 7) || (b.id === 'neuro' && s.Chip >= 8);
  if (useless) return 'skip';
  let pick = PERSONA[n].bt(b, owner);
  const cost = pick === 'license' ? b.fee : pick === 'codev' ? b.fee / 2 : 0;
  if (stressed || cost > 0.35 * Math.max(0, budget)) pick = PERSONA[n].cheap;
  if (pick === 'codev' && b.fee / 2 > 0.35 * Math.max(0, budget)) pick = n === 'US' ? 'skip' : 'copy';
  // Copying from the US costs chip quota: only China (by persona) or the chip-rich take that risk.
  if (pick === 'copy' && owner === 'US' && n !== 'China' && s.Chip < 7) pick = 'skip';
  return pick;
}

const VALUE = { Cash: 1, Chip: 0.6, Conf: 4, Rate: -60, Talent: 0.7, Water: 0.6, Grid: 0.6, DC: 0.6, Power: 0.6,
  Adopt: 20, Innov: 0.8, H: 0.8, Supply: 0.3 };

function weakestLink(s) {
  const links = LINK_KEYS.map((k) => s[k]);
  let i = 0; for (let j = 1; j < links.length; j++) if (links[j] < links[i]) i = j;
  return { name: LINKS[i], key: LINK_KEYS[i], value: links[i] };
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
    v += unit * size;
  }
  return v;
}


export function botDecision(state, n) {
  const t = state.turn, k = C[n], p = PERSONA[n], s = state.st[n];
  const why = [];
  const stressed = stressOf(state, n) > 0.45;
  const a = eventValue(state, n, 'A', stressed), b = eventValue(state, n, 'B', stressed);
  const event = a >= b ? 'A' : 'B';

  const target = p.target;
  // Research and pacts first: they change this year's money.
  const track = botTrack(state, n);
  const base0 = previewBudget(state, n, { event, borrow: 0, target }).budget;
  const bt = {};
  for (const b of landing(state, t)) {
    const owner = ownerOf(state, b);
    if (owner === n) { why.push(`owns the breakthrough ${BT[b.id].name}`); continue; }
    bt[b.id] = botResponse(state, n, b, owner, base0, stressed);
    if (bt[b.id] !== 'skip') why.push(`${{ license: 'licensed', copy: 'copied', codev: 'co-developed' }[bt[b.id]]} ${BT[b.id].name}`);
  }
  const Gp0 = worldPressure(state, t), accept = [], taken = new Set();
  for (const o of offersOf(state, n, t)) {
    const ex = PACTS[o.type].excl;
    if (taken.has(o.type) || (ex && taken.has(ex))) continue;
    if (accepts(state, n, o, { stressed, Gp: Gp0 }).ok) {
      accept.push(o.id); taken.add(o.type);
      why.push(`signed the ${PACTS[o.type].name} pact with ${o.host === n ? o.member : o.host}`);
    }
  }
  const pact = { accept, break: [], propose: null };
  let borrow = 0;
  const trial = previewBudget(state, n, { event, borrow: 0, target, bt, pact });
  if (!stressed && trial.budget < 0.5 * k.d * k.N && stressOf(state, n) < 0.3) {
    borrow = 1;
    why.push('borrowed 1 because the budget was thin and debt stress was low');
  }
  const q = previewBudget(state, n, { event, borrow, target, bt, pact });

  const w = [...p.base];
  const warn = shockWarning(n, t + 1);
  if (warn && warn.metric !== 'Always') {
    const now = warn.metric === 'Interest' ? state.hist[n].at(-1).interest : s[warn.metric];
    const failing = warn.cmp === '<' ? now < warn.threshold : now > warn.threshold;
    if (failing && ['Power', 'Grid', 'Water'].includes(warn.metric)) { w[0] += 0.4; why.push(`built infrastructure against the ${warn.name.toLowerCase()} warning`); }
    if (failing && warn.metric === 'Talent') { w[2] += 0.3; why.push(`funded talent against the ${warn.name.toLowerCase()} warning`); }
    if (failing && warn.metric === 'Innov') { w[1] += 0.3; why.push(`funded research against the ${warn.name.toLowerCase()} warning`); }
    if (failing && warn.metric === 'H') { w[5] += 0.4; why.push(`bought energy security against the ${warn.name.toLowerCase()} warning`); }
    if (failing && warn.metric === 'Adopt') { w[3] += 0.3; why.push(`pushed adoption against the ${warn.name.toLowerCase()} warning`); }
  }
  // Crisis meters: bots act once a meter looks dangerous. India's short-termist bot waits longer.
  const m = crisisMeters(state, n, t), alarm = n === 'India' ? 0.85 : 0.7;
  if (m.energy >= alarm) { w[5] += 0.35; why.push(`bought energy security: blackout risk at ${Math.round(m.energy * 100)}%`); }
  if (m.water >= alarm) { w[0] += 0.3; why.push(`built infrastructure: water unrest risk at ${Math.round(m.water * 100)}%`); }
  if (m.cyber >= alarm) { w[1] += 0.3; why.push(`funded research: cyber risk at ${Math.round(m.cyber * 100)}%`); }
  const Gp = worldPressure(state, t);
  if (Gp > 1.1 && k.importDep > 0.05) { w[5] += 0.25 * Math.min(2, Gp); why.push(`bought energy security because world energy pressure is ${Gp.toFixed(2)}`); }
  if ((n === 'US' || n === 'China') && Gp > 1.3) { w[5] += 0.3; why.push('locked in energy as the world scrambles for it'); }
  const weak = weakestLink(s);
  if (weak.value < 3) { w[0] += 0.3; why.push(`fixed the weakest link (${weak.name})`); }
  if (weak.value >= 8) { w[1] += w[0] * 0.6; w[0] *= 0.4; why.push('moved money from infrastructure to research: the links are already strong'); }
  if (n !== 'US' && s.Talent < 6) { w[2] += 0.15; }
  const F = frontier(t);
  const labBots = ['US', 'China'];
  if (!labBots.includes(n) && s.Lab < F - 3) w[4] = 0;
  if (labBots.includes(n) && s.Lab < F + 1) { w[4] += 0.2; why.push('defended the frontier lab'); }

  const total = w.reduce((x, y) => x + y, 0) || 1;
  const pot = Math.max(0, q.budget) * (stressed ? 0.9 : 0.98);
  const spend = w.map((x) => Math.floor((pot * x / total) * 100) / 100); // round down so rounding never overspends
  if (stressed) why.push('held back 10% because debt stress is high');
  return { event, borrow, target, spend, why, track, bt, pact };
}

export function botLine(n, d) {
  const top = d.spend.map((x, i) => [x, BUCKETS[i]]).filter(([x]) => x > 0.05).sort((x, y) => y[0] - x[0]).slice(0, 2)
    .map(([x, name]) => `${name} ${x.toFixed(1)}`).join(', ');
  const deals = d.why.filter((w) => /^(licensed|copied|co-developed|owns|signed)/.test(w));
  const rest = d.why.filter((w) => !deals.includes(w));
  return `${n} chose ${d.event}${d.borrow ? `, borrowed ${d.borrow}` : ''}; most money to ${top || 'nothing'}; research aimed at ${d.track || 'AI'}.` +
    (deals.length ? ` ${deals.join('; ')}.` : '') + (rest.length ? ` Why: ${rest.slice(0, 2).join('; ')}.` : '');
}
