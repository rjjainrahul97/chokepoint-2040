// CHOKEPOINT v3.2 research layer: R&D money gets a direction (a track), breakthroughs land on the researched
// timeline (docs/V3_BREAKTHROUGHS.md), and everyone who does not own one chooses how to get it.
// Deterministic: dates move only with money, never with chance. Sizes are design judgement [ASM].
import { COUNTRIES } from './data.js?v=4';

export const TRACKS = ['AI', 'Security', 'Energy', 'Water', 'Bio', 'Compute'];
export const TRACK_HELP = {
  AI: 'AI research agents', Security: 'cyber defence and post-quantum locks', Energy: 'small reactors, then fusion',
  Water: 'cheap desalination', Bio: 'AI-designed drugs and proteins', Compute: 'brain-cell and low-power chips',
};

// base: the year it lands with ordinary funding (1 = 2027). pull: world funding in the track, summed to the end of the
// year before, that brings it forward one year. min: below this at its base year, it slips one year.
// fee: licence price. scale: cash a year for 3 years once you can manufacture it. row: royalties the owner earns
// from the rest of the world each year for 3 years. tech: what holding it does to you (copies get 70%).
export const BREAKTHROUGHS = [
  { id: 'shield', short: 'AI cyber shield', track: 'Security', base: 3, pull: 4, fee: 1.2, scale: 0.3, row: 0.4,
    name: 'AI cyber-defence agents', text: 'Software that hunts intruders at machine speed. Holders cut their cyber risk by half, for good.',
    tech: () => [['Shield', 0.5]] },
  { id: 'drug', short: 'AI-designed drug', track: 'Bio', base: 4, pull: 14, fee: 1.5, scale: 0.6, row: 0.8,
    name: 'First AI-designed drug approved', text: 'A drug found by AI clears its final trial. Research cycles shorten for whoever holds the platform.',
    tech: () => [['Innov', 0.5], ['Boost', 0.02]] },
  { id: 'agents', short: 'AI research agents', track: 'AI', base: 5, pull: 12, fee: 2.0, scale: 0.4, row: 0.6,
    name: 'AI research agents', text: 'Agents that run experiments end to end. Holders innovate faster for 3 years and adopt AI faster.',
    tech: () => [['Boost', 0.05], ['Adopt', 0.02]] },
  { id: 'desal', short: 'cheap desalination', track: 'Water', base: 6, pull: 13, min: 4, fee: 1.2, scale: 0.3, row: 0.4,
    name: 'Cheap solar desalination', text: 'Seawater for less than bottled water. Holders build water 40% cheaper and get water at once; everyone else gets 15% cheaper water from the published papers.',
    tech: () => [['WaterCut', 0.4], ['Water', 1]] },
  { id: 'smr', short: 'factory-built reactors', track: 'Energy', base: 7, pull: 40, fee: 2.0, scale: 0.4, row: 0.6,
    name: 'Factory-built small reactors', text: 'Reactors roll off assembly lines. Holders gain energy security and power; low public confidence brings protests.',
    tech: ({ s }) => [['H', 1.5], ['Power', 1], ...(s.Conf < 0.8 ? [['Conf', -0.05]] : [])] },
  { id: 'neuro', short: 'brain-cell computers', track: 'Compute', base: 8, pull: 8, fee: 1.5, scale: 0.3, row: 0.4,
    name: 'Brain-cell compute racks', text: 'Living-neuron racks go commercial. Holders add chips outside any export quota (half as much without data centres at 5 or more).',
    tech: ({ s }) => [['Chip', s.DC >= 5 ? 1 : 0.5]] },
  { id: 'fusion', short: 'fusion power', track: 'Energy', base: 10, pull: 60, fee: 3.0, scale: 0.5, row: 1.0, longShot: true,
    name: 'Fusion power on the grid', text: 'Due after 2035. Only an all-in energy research push brings it inside the game.',
    tech: () => [['H', 2], ['Power', 1], ['Supply', 0.5]] },
];
export const BT = Object.fromEntries(BREAKTHROUGHS.map((b) => [b.id, b]));

export const RESPONSES = {
  license: { label: 'License it', factor: 1 },
  copy: { label: 'Copy it', factor: 0.7 },
  codev: { label: 'Co-develop', factor: 1 },
  skip: { label: 'Skip', factor: 0 },
};
export const KIND_FACTOR = { own: 1, license: 1, codev: 1, copy: 0.7 };
export const COPY = { conf: -0.05, friction: -0.3, frictionYears: 2, quotaCut: -0.3, quotaYears: 3 };
export const CODEV = { feeShare: 0.5, Innov: 0.4, Talent: 0.3 };
export const DIFFUSION = { desal: [['WaterCut', 0.15]] };
export const ROYALTY_YEARS = 3;
export const SCALE_YEARS = 3;
export const ROUTE = { own: 1, China: 1, ally: 0.6, none: 0.3 };

const sum = (a) => a.reduce((x, y) => x + y, 0);
export const scaleFx = (fx, k) => fx.map(([v, x]) => [v, x * k]);

export function worldFunding(state, track) {
  return sum(COUNTRIES.map((n) => state.rd?.[n]?.[track] || 0));
}

// Does breakthrough b land at the start of year t? Uses funding up to the end of year t-1, so it is known in advance.
export function landsIn(state, b, t) {
  if (state.bt?.[b.id]) return false;
  const cum = worldFunding(state, b.track);
  if (t === b.base - 1 && cum >= b.pull) return true;
  if (t === b.base && (!b.min || cum >= b.min)) return true;
  if (b.min && t === b.base + 1) return true;
  return false;
}
export const landing = (state, t = state.turn) => BREAKTHROUGHS.filter((b) => landsIn(state, b, t));

// The top funder of the track owns the IP. Nobody funded it: a global consortium owns it.
export function ownerOf(state, b) {
  let best = null, top = 0.5;
  for (const n of COUNTRIES) { const v = state.rd?.[n]?.[b.track] || 0; if (v > top + 1e-9) { top = v; best = n; } }
  return best;
}

// The year a breakthrough is expected, for the research race panel.
export function outlook(state, b, t = state.turn) {
  const landed = state.bt?.[b.id];
  if (landed) return { landed: true, year: landed.year, owner: landed.owner };
  const cum = worldFunding(state, b.track);
  let year = b.base;
  if (b.min && cum < b.min && t >= b.base) year = b.base + 1;
  if (t <= b.base - 1 && cum >= b.pull) year = b.base - 1;
  return { landed: false, year, cum, pull: b.pull, canPull: t <= b.base - 1, owner: ownerOf(state, b) };
}

// Tracks that still have a breakthrough coming inside the game (fusion counts only for an all-in player).
export function pendingTracks(state, t = state.turn, { longShots = false } = {}) {
  return TRACKS.filter((tr) => BREAKTHROUGHS.some((b) => b.track === tr && !state.bt?.[b.id] && (longShots || !b.longShot)
    && outlook(state, b, t).year >= t));
}

// What a response does to you in the year the breakthrough lands.
export function responseEffects(b, kind, s) {
  const fx = [];
  if (kind === 'own' || kind === 'license') fx.push(...b.tech({ s }));
  if (kind === 'license') fx.push(['Cash', -b.fee]);
  if (kind === 'copy') fx.push(...scaleFx(b.tech({ s }), KIND_FACTOR.copy), ['Conf', COPY.conf]);
  if (kind === 'codev') fx.push(['Cash', -b.fee * CODEV.feeShare], ['Innov', CODEV.Innov], ['Talent', CODEV.Talent]);
  if (kind === 'skip' && DIFFUSION[b.id]) fx.push(...DIFFUSION[b.id]);
  return fx;
}

// Short labels for the response buttons.
export function responseText(b, kind, owner) {
  const o = owner || 'a global consortium';
  return {
    license: `Pay ${b.fee} now, full effect now. ${o} earns the fee.`,
    copy: `Free, 70% of the effect now. ${owner ? `${o} retaliates: −${Math.abs(COPY.friction)} a year in trade for ${COPY.frictionYears} years${owner === 'US' ? ` and a smaller US chip quota for ${COPY.quotaYears} years` : ''}` : 'Lawyers circle'}, confidence −5%.`,
    codev: `Pay ${b.fee * CODEV.feeShare} now and learn how it works (innovation +${CODEV.Innov}, talent +${CODEV.Talent}); full effect arrives next year.`,
    skip: `Nothing now.${DIFFUSION[b.id] ? ' You still get 15% cheaper water from the published papers.' : ''}`,
  };
}
