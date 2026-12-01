// CHOKEPOINT v3.2 pacts. Offers arrive from the bots and from Japan (a partner, not a player); each player can also
// propose one pact a year. Pacts start the year after signing and run 3 years. Breaking one costs confidence and cash,
// and the partner comes back next year with worse terms. Deterministic: offers and bot answers follow fixed rules.
import { COUNTRIES, C, LINK_KEYS } from './data.js?v=7';

export const PARTNER = 'Japan';
export const YEARS = 3;
export const BREAK = { conf: -0.1, cash: -0.5 };
export const WORSE = 1.5; // renegotiated terms: the member's costs rise by half
export const OFFER_YEARS = [2, 8]; // first and last year offers arrive (a pact signed in the last year would never run)
export const SELLERS = ['UAE', 'Australia', 'Indonesia'];
export const BUYERS = ['India', 'EU', 'China'];
const BUYS_FROM = { India: 'UAE', EU: 'Australia', China: 'Indonesia' };

// member = the side that asked for or receives the main benefit; host = the side that supplies it.
export const PACTS = {
  chips: { short: 'US chip pact', name: 'US chip alignment', member: [['Quota', 0.4], ['Cash', -0.3]], host: [['Cash', 0.3]], excl: 'factory',
    text: 'A bigger US chip quota every year. China cuts trade with you in return.' },
  factory: { short: 'China factory deal', name: 'China factory scale-up', member: [['Quota', -0.4], ['Cash', 0.4]], host: [['Cash', 0.3]], route: 'China', excl: 'chips',
    text: 'Chinese factories mass-produce your breakthroughs at full scale and cut your costs. The US cuts your chip quota.' },
  energy: { short: 'energy deal', name: 'Energy supply deal', member: [['H', 0.4], ['Cash', -0.4]], host: [['Cash', 0.4], ['Power', -0.2]],
    text: 'The buyer gains energy security every year. The seller earns cash but sends some power abroad.' },
  talent: { short: 'talent swap', name: 'Talent exchange', member: [['Talent', 0.25], ['Cash', -0.3]], host: [['Talent', 0.15], ['Cash', -0.2]],
    text: 'Researchers swap labs. Both sides gain talent and pay for the visas.' },
  water: { short: 'water deal', name: 'Water technology deal', member: [['Water', 0.5], ['Cash', -0.4]], host: [['Cash', 0.4]],
    text: 'Desalination and recycling kit, installed every year. The supplier earns the fees.' },
  allyfab: { short: 'Japan factory deal', name: 'Allied factories in Japan', member: [['Cash', -0.3]], host: [], route: 'ally',
    text: 'Japanese factories build your breakthroughs at 60% scale. Slower than China, no strings.' },
};

const isCountry = (x) => COUNTRIES.includes(x);
const covers = (p, t) => p.from <= t && t <= p.to;
const involves = (p, n) => p.host === n || p.member === n;
export const pactsOf = (state, n) => (state.pacts || []).filter((p) => involves(p, n));
export const activePacts = (state, n, t = state.turn) => pactsOf(state, n).filter((p) => covers(p, t));
// A pact of this type for n that is running now or signed to start later.
const running = (state, n, type, t, role) => pactsOf(state, n).some((p) => p.type === type && p.to >= t && (!role || p[role] === n));

export function pactEffects(state, n, t = state.turn) {
  const out = [];
  for (const p of activePacts(state, n, t)) {
    const role = p.member === n ? 'member' : 'host';
    for (const [k, v] of PACTS[p.type][role]) out.push([k, role === 'member' && p.worse && v < 0 ? v * WORSE : v]);
  }
  return out;
}

// How breakthroughs get manufactured this year: own factories, a factory pact, or small batches.
export function routeOf(state, n, t = state.turn) {
  const s = state.st[n];
  const pacts = activePacts(state, n, t).filter((p) => p.member === n && PACTS[p.type].route).map((p) => PACTS[p.type].route);
  if (pacts.includes('China')) return 'China';
  if (s.Talent >= 7 && s.DC >= 7) return 'own';
  if (pacts.includes('ally')) return 'ally';
  return 'none';
}

const offer = (type, host, member, to, t, extra = {}) => ({ id: `${type}.${host}.${member}.${t}`, type, host, member, to, t, ...extra });

// Offers that reach country n at the start of year t, most urgent first, at most two (plus any from human players).
export function offersFor(state, n, t = state.turn, { cyber = 0, energy = 0, water = 0, Gp = 1, holds = 0 } = {}) {
  if (t < OFFER_YEARS[0] || t > OFFER_YEARS[1]) return [];
  const s = state.st[n], out = [];
  // Only bots and Japan make offers on their own; human players offer through proposals (the inbox).
  const botish = (x) => state.seats?.[x] !== 'human';
  const inbox = (state.inbox?.[n] || []).filter((o) => o.t === t);
  // Renegotiation: whoever was let down last year comes back with worse terms.
  for (const p of state.pacts || []) {
    if (p.broken !== t - 1 || p.breaker !== n) continue;
    const other = p.host === n ? p.member : p.host;
    if (state.seats?.[other] === 'human') continue;
    if (!running(state, n, p.type, t)) out.push(offer(p.type, p.host, p.member, n, t, { worse: p.member === n, reneg: true }));
  }
  const notUSChina = n !== 'US' && n !== 'China';
  const chipWeak = LINK_KEYS.every((k) => s.Chip <= s[k]);
  if (notUSChina && (t === 2 || t === 5) && (s.Chip < 6 || chipWeak) && !running(state, n, 'chips', t) && !running(state, n, 'factory', t))
    out.push(offer('chips', 'US', n, n, t));
  if (notUSChina && (t === 3 || t === 6) && (holds > 0 || s.Innov >= 4) && !running(state, n, 'chips', t) && !running(state, n, 'factory', t))
    out.push(offer('factory', 'China', n, n, t));
  // Energy: sellers offer in even years, buyers ask in odd years, once energy is getting tight.
  if (Gp > 1 || energy >= 0.4) {
    if (BUYS_FROM[n] && t % 2 === 0 && !running(state, n, 'energy', t, 'member')) out.push(offer('energy', BUYS_FROM[n], n, n, t));
  }
  if (Gp > 1 && SELLERS.includes(n) && t % 2 === 1) {
    const buyer = Object.keys(BUYS_FROM).find((b) => BUYS_FROM[b] === n);
    if (buyer && !running(state, buyer, 'energy', t, 'member')) out.push(offer('energy', n, buyer, n, t));
  }
  if ((t === 5 || t === 7) && (s.Water < 4 || water >= 0.5) && !running(state, n, 'water', t, 'member')) {
    const owner = state.bt?.desal?.owner;
    const host = owner && owner !== n ? owner : PARTNER;
    out.push(offer('water', host, n, n, t));
  }
  if (t === 4 && n !== 'US' && s.Talent < 6 && !running(state, n, 'talent', t, 'member')) out.push(offer('talent', n === 'EU' ? PARTNER : 'EU', n, n, t));
  if ((t === 4 || t === 7) && notUSChina && holds > 0 && routeOf(state, n, t) === 'none' && !running(state, n, 'allyfab', t) && !running(state, n, 'factory', t))
    out.push(offer('allyfab', PARTNER, n, n, t));
  // A bot only offers what it would itself sign (a seller short of power keeps it at home).
  const willing = (o) => { const other = counterpart(o, n); return botish(other) && (o.reneg || accepts(state, other, o, { Gp }).ok); };
  return [...inbox, ...out.filter(willing).slice(0, 2)];
}

// Pacts country n can propose this year, to anyone (bots and Japan answer at once, human players next year).
export function proposable(state, n, t = state.turn) {
  if (t > OFFER_YEARS[1]) return [];
  const out = [];
  const add = (type, host, member) => { if (!running(state, member, type, t, 'member')) out.push(offer(type, host, member, host === n ? member : host, t, { from: n })); };
  if (n !== 'US' && n !== 'China') { add('chips', 'US', n); add('factory', 'China', n); add('allyfab', PARTNER, n); }
  if (BUYS_FROM[n] || BUYERS.includes(n)) for (const sel of SELLERS) if (sel !== n) add('energy', sel, n);
  if (SELLERS.includes(n)) for (const b of BUYERS) if (b !== n) add('energy', n, b);
  if (n !== 'EU') add('talent', 'EU', n);
  add('talent', PARTNER, n);
  add('water', PARTNER, n);
  return out;
}

export const offerId = (o) => o.id;
export const counterpart = (o, n) => (o.host === n ? o.member : o.host);

// Rule-based answers. `who` is the side being asked. Japan always deals; bots follow their persona.
const BOT_TAKES = {
  India: { chips: false, factory: false, energy: true, talent: true, water: true, allyfab: true },
  UAE: { chips: true, factory: false, energy: true, talent: true, water: true, allyfab: true },
  EU: { chips: false, factory: false, energy: true, talent: true, water: false, allyfab: true },
  Indonesia: { chips: false, factory: true, energy: true, talent: true, water: true, allyfab: false },
  Australia: { chips: true, factory: false, energy: true, talent: true, water: false, allyfab: true },
  US: { chips: true, factory: false, energy: false, talent: true, water: false, allyfab: false },
  China: { chips: false, factory: true, energy: true, talent: false, water: false, allyfab: false },
};

export function accepts(state, who, o, { stressed = false, Gp = 1 } = {}) {
  const t = o.t, other = counterpart(o, who);
  if (who === PARTNER) return { ok: true, why: 'Japan signs: it sells the kit' };
  if (o.type === 'chips' && who === 'US') {
    if (running(state, other, 'factory', t)) return { ok: false, why: `US declines: ${other} builds with China` };
    return { ok: true, why: 'US signs: one more customer for American chips' };
  }
  if (o.type === 'factory' && who === 'China') {
    if (running(state, other, 'chips', t)) return { ok: false, why: `China declines: ${other} is in the US chip pact` };
    return { ok: true, why: 'China signs: more factories, more friends' };
  }
  if (o.type === 'energy' && who === o.host) {
    if (state.st[who].Power < 4) return { ok: false, why: `${who} declines: it needs its power at home` };
    return { ok: true, why: `${who} signs: steady energy sales` };
  }
  if (o.type === 'talent' && who === o.host && who === 'EU') {
    if (state.st[other].Talent < 3) return { ok: false, why: 'EU declines: not enough researchers to swap' };
    return { ok: true, why: 'EU signs: researchers flow both ways' };
  }
  if (o.type === 'water' && who === o.host) return { ok: true, why: `${who} signs: it sells the kit` };
  // The side receiving the main benefit (the member) decides by persona, and avoids new costs under debt stress.
  const takes = BOT_TAKES[who]?.[o.type];
  const costs = PACTS[o.type][who === o.member ? 'member' : 'host'].some(([k, v]) => k === 'Cash' && v < 0);
  if (!takes) return { ok: false, why: `${who} declines: not its kind of deal` };
  const me = state.st[who];
  if (o.type === 'factory' && (me.Chip < 6 || me.Chip <= Math.min(...LINK_KEYS.map((k) => me[k])) + 0.5)) return { ok: false, why: `${who} declines: it is short of chips and the US would cut them` };
  if (stressed && costs) return { ok: false, why: `${who} declines: debt stress` };
  if (o.type === 'energy' && who === o.member && Gp <= 1 && !o.reneg) return { ok: false, why: `${who} declines: energy is cheap` };
  return { ok: true, why: `${who} signs` };
}

export function makePact(o, t, signer) {
  return { id: `${o.type}.${o.host}.${o.member}.${t}`, type: o.type, host: o.host, member: o.member, from: t + 1, to: t + YEARS,
    signed: t, signer, worse: !!o.worse, broken: null, breaker: null };
}

export const isHumanPartner = (state, x) => isCountry(x) && state.seats?.[x] === 'human';
