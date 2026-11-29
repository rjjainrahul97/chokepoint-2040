// CHOKEPOINT v3.1 front page. Made-up outlets react to what each country did and suffered this year.
// Deterministic: the same game always prints the same paper. Satire hits every country.
// Style guide (from Rahul's ratings, 29 Nov 2026): one line, specific, a twist at the end.
// What landed: hypocrisy reversals, literal-minded geography, bureaucratic euphemism. What did not: plain cheering.
import { COUNTRIES, DECK, START_YEAR } from './data.js?v=2';

export const OUTLETS = {
  bugle: { name: 'Bharat Bugle', city: 'Delhi', home: 'India' },
  albion: { name: 'Albion Broadcasting Service', city: 'London', home: null },
  gulf: { name: 'Gulf Horizon', city: 'Doha', home: 'UAE' },
  harmony: { name: 'The Harmony Times', city: 'Beijing', home: 'China' },
  ledger: { name: 'The Capital Ledger', city: 'New York', home: 'US' },
  brussels: { name: 'The Brussels Bulletin', city: 'Brussels', home: 'EU' },
  pagi: { name: 'Jakarta Pagi', city: 'Jakarta', home: 'Indonesia' },
  courier: { name: 'Southern Cross Courier', city: 'Sydney', home: 'Australia' },
};
const HOME = Object.fromEntries(Object.entries(OUTLETS).filter(([, o]) => o.home).map(([k, o]) => [o.home, k]));

// Stories about a specific event choice: country.turn.option -> [[outlet, headline], ...]
const EVENT = {
  'India.1.A': [['albion', 'India fast-tracks data centres; reservoirs to be fast-tracked later'],
    ['bugle', 'World’s cloud giants bow before Indian land approvals, eventually']],
  'India.1.B': [['ledger', 'India demands local partners; cloud giants discover the joint venture']],
  'India.2.A': [['albion', 'India pays its scientists to stay, a radical idea']],
  'India.2.B': [['bugle', 'Indian-origin CEOs now run half of Silicon Valley; India claims all of them, keeps none']],
  'India.4.A': [['bugle', 'Self-reliance achieved: Indian servers now run foreign AI'],
    ['harmony', 'Indian startup picks a foreign model; sovereignty scheduled for next quarter']],
  'India.4.B': [['ledger', 'India blocks cheap foreign AI to protect expensive Indian AI it has not built yet']],
  'India.7.A': [['harmony', 'Hegemonic chip deal leaves India free to choose from one supplier']],
  'India.7.B': [['ledger', 'India stays non-aligned, buys chips from everyone at everyone’s prices']],
  'India.9.B': [['albion', 'India announces a national frontier lab, to be completed by the next election year']],
  'UAE.1.A': [['gulf', 'Visionary leadership turns desert into data centre; desert unavailable for comment'],
    ['harmony', 'UAE free to buy any chip it likes, as long as it is American']],
  'UAE.5.B': [['ledger', 'UAE gives its AI away; analysts search for the catch, find generosity, panic']],
  'UAE.8.A': [['gulf', 'Falling oil prices handled with rising borrowing, a proven strategy']],
  'EU.1.A': [['brussels', 'EU leads world in AI, measured in pages of regulation']],
  'EU.1.B': [['albion', 'Brussels simplifies AI rules with a 400-page simplification package']],
  'EU.2.A': [['ledger', 'Europe secures energy independence with American gas']],
  'EU.2.B': [['brussels', 'Europe restarts nuclear plants it closed to be greener, to be greener']],
  'EU.4.B': [['ledger', 'European AI champion finally achieves the European dream: an American owner']],
  'EU.5.A': [['harmony', 'Europe’s sovereign cloud arrives, sovereign to Seattle']],
  'EU.7.B': [['brussels', 'EU chip strategy updated: buy them']],
  'Indonesia.1.A': [['albion', 'Batam boom: Singapore discovers land']],
  'Indonesia.2.A': [['ledger', 'Indonesia bans raw ore exports; free traders demand the freedom to buy it cheap']],
  'Indonesia.4.A': [['albion', 'Indonesia powers its AI future with the past']],
  'Indonesia.7.A': [['ledger', 'Indonesia takes China’s smart-city loan; the city will be smart, the loan smarter']],
  'Australia.1.A': [['courier', 'Land of sun, wind and data centres waiting for a grid connection']],
  'Australia.2.B': [['courier', 'Australia digs up the future, ships it to China, buys it back with a chip on top']],
  'Australia.4.A': [['harmony', 'Australia chooses chips over customers; customers take note']],
  'Australia.7.B': [['courier', 'Australia apologises to China for something, details to follow']],
  'Australia.9.A': [['courier', 'Nuclear power legalised in country that sells the world uranium']],
  'US.1.A': [['ledger', 'Permitting reform cuts the wait for a grid connection to seven years, down from eight']],
  'US.2.A': [['gulf', 'Washington brings democracy to Venezuela’s oil fields first'],
    ['ledger', 'Venezuela reopens for business, mostly ours']],
  'US.4.A': [['harmony', 'US approves chip sales to allies, list of allies updated weekly']],
  'US.4.B': [['gulf', 'Washington protects free trade by banning it']],
  'US.7.B': [['harmony', 'American labs move up-market as Chinese model moves into their market']],
  'US.8.A': [['albion', 'Greenland data centre runs on free cooling and freely given sovereignty']],
  'US.9.B': [['bugle', 'US closes its doors to Indian talent; Indian talent already runs the door company']],
  'China.1.A': [['ledger', 'China answers chip controls with chips; lawyers baffled']],
  'China.2.A': [['ledger', 'China builds reactors faster than America finishes environmental reviews']],
  'China.2.B': [['harmony', 'China’s small reactors come with no strings, only cables']],
  'China.4.A': [['ledger', 'China gives away its AI; Silicon Valley condemns unfair competition from free']],
  'China.7.A': [['courier', 'China restricts rare earths; Australia digs faster, ships them to China']],
};

// Stories about shocks that hit (or missed) a country: shock name -> hit lines, miss lines
const SHOCK = {
  'Heatwave strains the grid': { hit: [['bugle', 'Power cuts a chance to reconnect with family, says minister with backup generator'],
    ['albion', 'India’s AI ambitions overheat, literally']] },
  'Strait of Hormuz closed for months': { hit: [['gulf', 'Strait closure reminds world that water is the new oil, and oil is still the oil']] },
  'Brain-drain wave as foreign labs hire': { hit: [['bugle', 'Indian talent conquers Silicon Valley, leaves India to cheer from home']] },
  'Expats leave after a regional scare': { hit: [['gulf', 'Expat exodus: UAE briefly meets its own population']] },
  'Winter gas squeeze': { hit: [['brussels', 'Europe’s energy security strengthened by strongly worded statement']] },
  'Compliance backlog stalls AI launches': { hit: [['brussels', 'AI launches paused for audit; the auditors’ AI also paused for audit']] },
  'Java blackout': { hit: [['pagi', 'AI hub runs on hope and diesel during Java blackout']] },
  'Nickel price crash': { hit: [['pagi', 'Nickel crash a buying opportunity, says country selling nickel']] },
  'Bushfires cut transmission lines': { hit: [['courier', 'Bushfires cut power to data centres; the outback reclaims the cloud']] },
  'Mineral prices slump': { hit: [['courier', 'Mineral prices fall; Australia reminded it sells rocks']] },
  'Bond markets revolt': { hit: [['gulf', 'Bond markets punish Washington; Washington responds with more bonds']] },
  'Grid freeze: utilities halt new hook-ups': { hit: [['ledger', 'Utilities freeze new hook-ups; data centres consider Greenland']] },
  'Chip controls tighten again': { hit: [['harmony', 'New American chip rules make Chinese chips more patriotic']] },
  'Taiwan Strait blockade': { hit: [['ledger', 'Blockade lets world discover where chips come from'],
    ['albion', 'Experts urge every country to have built a chip fab in 2015']] },
};

// Situations that are not tied to one card
const CRISIS = {
  India: ['bugle', 'Government blames 60 years of previous rule for India missing generative AI, invented in 2022'],
  EU: ['brussels', 'Austerity returns to Europe, promises to be temporary, as always'],
  UAE: ['gulf', 'UAE trims budget; visionary leadership now leaner and more visionary'],
  Indonesia: ['pagi', 'Budget cuts described as a strategic pause, not a pause'],
  Australia: ['courier', 'Australia tightens its belt, finds it was already tight'],
};
const HOME_UP = {
  India: 'India’s AI growth beats every country that agreed to be measured',
  UAE: 'Visionary leadership delivers another visionary year',
  EU: 'EU growth confirmed, pending a review of the confirmation',
  Indonesia: 'AI growth on track, says ministry; track under construction',
  Australia: 'Australia has a solid year, mostly by digging',
};
const HOME_DOWN = {
  India: 'Temporary dip in prosperity is a long-term investment, sources close to the dip confirm',
  UAE: 'Minor correction in the UAE described as a visionary pause',
  EU: 'EU prosperity dips; Commission forms a working group on dipping',
  Indonesia: 'Prosperity dips only in absolute terms, ministry clarifies',
  Australia: 'Australia goes backwards, calls it reverse swing',
};

const fmtEffects = (list) => list.map(([k, v]) => {
  const name = { Cash: 'cash', Chip: 'chips', Conf: 'confidence', Rate: 'interest rate', Talent: 'talent', Boost: 'innovation boost',
    Host: 'foreign dependence', Water: 'water', Grid: 'grid', DC: 'data centres', Adopt: 'adoption', Lab: 'lab', Innov: 'innovation',
    Power: 'power', H: 'energy security', Supply: 'world energy supply' }[k] || k;
  if (v === 'US4') return 'chips +1 to +3';
  const val = k === 'Adopt' || k === 'Conf' || k === 'Rate' ? `${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 1000) / 10}%` : `${v > 0 ? '+' : '−'}${Math.abs(v)}`;
  return `${name} ${val}`;
}).join(', ');

function facts(state) {
  const t = state.turn - 1;
  return COUNTRIES.map((c) => {
    const h = state.hist[c][t], p = state.hist[c][t - 1];
    return { c, t, ev: state.choices[c][t - 1], h, dP: h.P - p.P, pct: (h.P / p.P - 1) * 100 };
  });
}

// Returns up to 3 clippings for the viewer: one from home, one from abroad about the viewer, one world story.
export function frontPage(state, viewer, used = []) {
  const t = state.turn - 1, F = facts(state), me = F.find((f) => f.c === viewer);
  const seen = new Set(used), out = [];
  const take = (id, outlet, headline, about, dek) => {
    if (seen.has(id) || out.some((x) => x.outlet === outlet) || out.length >= 3) return false;
    seen.add(id); out.push({ id, outlet, ...OUTLETS[outlet], headline, about, dek, year: START_YEAR + t - 1 });
    return true;
  };
  const card = (c, ev) => DECK[c][t];
  const evDek = (f) => { const cd = card(f.c, f.ev); return cd ? `${f.c} chose: ${f.ev === 'A' ? cd[1] : cd[2]}. Effect: ${fmtEffects(f.ev === 'A' ? cd[3] : cd[4]) || 'none'}.` : ''; };
  const shockDek = (f) => `${f.h.shock} hit ${f.c}.`;
  const home = HOME[viewer];

  // 1. Viewer: crisis, shock, event, then home spin on the year
  if (me.h.crisis && CRISIS[viewer]) take(`crisis.${viewer}.${t}`, CRISIS[viewer][0], CRISIS[viewer][1], viewer, `${viewer} is in a fiscal crisis: base budget halved.`);
  if (me.h.hit && SHOCK[me.h.shock]) for (const [o, h] of SHOCK[me.h.shock].hit) take(`shock.${me.h.shock}.${o}`, o, h, viewer, shockDek(me));
  for (const [o, h] of EVENT[`${viewer}.${t}.${me.ev}`] || []) take(`ev.${viewer}.${t}.${me.ev}.${o}`, o, h, viewer, evDek(me));
  if (!out.some((x) => x.outlet === home)) {
    const line = me.dP >= 0 ? HOME_UP[viewer] : HOME_DOWN[viewer];
    if (line) take(`home.${viewer}.${me.dP >= 0 ? 'up' : 'down'}.${t}`, home, line, viewer, `Prosperity ${me.dP >= 0 ? '+' : '−'}${Math.abs(me.dP).toFixed(2)} this year.`);
  }
  if (me.h.flight < 1) take(`flight.${viewer}.${t}`, 'ledger', `Investors flee ${viewer}: compute too low, excuses too high`, viewer, 'Private money cut by 30% because compute fell below 2.5.');

  // 2. World: other countries' shocks and choices, US and China first, then everyone else
  const others = F.filter((f) => f.c !== viewer).sort((a, b) => ['US', 'China'].indexOf(b.c) - ['US', 'China'].indexOf(a.c));
  for (const f of others) {
    if (out.length >= 3) break;
    if (f.h.hit && SHOCK[f.h.shock]) for (const [o, h] of SHOCK[f.h.shock].hit) take(`shock.${f.h.shock}.${o}`, o, h, f.c, shockDek(f));
    for (const [o, h] of EVENT[`${f.c}.${t}.${f.ev}`] || []) take(`ev.${f.c}.${t}.${f.ev}.${o}`, o, h, f.c, evDek(f));
  }
  // 3. Energy market colour when energy is scarce
  const Gp = state.log.at(-1)?.Gp ?? 1;
  if (Gp > 1.3) take(`energy.${t}`, 'gulf', 'Energy scarcity hits importers; Gulf offers thoughts, prayers and long-term contracts', null, `World energy pressure ${Gp.toFixed(2)}: importers pay more for fuel and builds.`);
  return out;
}
