// CHOKEPOINT v3.1 front page. Made-up outlets react to what each country did and suffered this year.
// Deterministic: the same game always prints the same paper. Satire hits every country.
// Style guide (from Rahul's ratings, 29 Nov 2026): one line, specific, a twist at the end.
// What landed: hypocrisy reversals, literal-minded geography, bureaucratic euphemism. What did not: plain cheering.
import { COUNTRIES, DECK, START_YEAR } from './data.js?v=3';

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

// The shared world event of each year leads the paper.
const WORLD_NEWS = {
  1: ['albion', 'AI agents now do most office work, including the meetings about AI agents'],
  2: ['albion', 'Ransomware gangs thank governments for digitising everything at once'],
  3: ['harmony', 'Small reactors, big friendships: China ships nuclear power with free maintenance for ever'],
  4: ['ledger', 'Quantum computers threaten all encryption; banks respond by changing passwords to quantum123'],
  5: ['harmony', 'First Western small reactor opens, only years late and billions over: a triumph of the market'],
  6: ['gulf', 'Desalination goes cheap; Gulf reminds world it has been drinking the sea for decades'],
  7: ['albion', 'Computers made of human brain cells raise ethical questions, mostly from the brain cells'],
  8: ['ledger', 'Energy prices soar; free market works perfectly, for sellers'],
  '8calm': ['courier', 'Energy markets hold steady; traders report crippling boredom'],
  9: ['albion', 'Seven governments face voters; all seven claim to have won the AI race'],
};
const WORLD_EXTRA = { 4: ['bugle', 'First AI-designed drug approved; India launches the generic before the press release ends'] };

// Crises from the meters: country-specific lines first, then a line for anyone.
const CRISIS_NEWS = {
  energy: { India: ['bugle', 'Rolling blackouts are scheduled outages, ministry clarifies by candlelight'],
    EU: ['brussels', 'Europe asks citizens to save energy so data centres can use it'],
    any: ['albion', '{C} rations power; its AI asked to think less'] },
  water: { Indonesia: ['pagi', 'Jakarta sinks a little faster; ministry calls it a soft landing'],
    UAE: ['gulf', 'Protesters ask why data centres drink first; data centres too busy cooling to reply'],
    any: ['albion', 'Protesters in {C} ask why data centres get water before people'] },
  cyber: { Australia: ['courier', 'Massive breach exposes Australians’ data again, as tradition demands'],
    any: ['ledger', '{C} hit by AI-powered breach; hackers praise its openness'] },
};

// Situations that are not tied to one card
const CRISIS = {
  India: ['bugle', 'Government blames 60 years of previous rule for India missing generative AI, invented in 2022'],
  EU: ['brussels', 'Austerity returns to Europe, promises to be temporary, as always'],
  UAE: ['gulf', 'UAE trims budget; visionary leadership now leaner and more visionary'],
  Indonesia: ['pagi', 'Budget cuts described as a strategic pause, not a pause'],
  Australia: ['courier', 'Australia tightens its belt, finds it was already tight'],
};
// Several lines each, so a country's own paper never repeats itself within a game.
const HOME_UP = {
  India: ['India’s AI growth beats every country that agreed to be measured', 'India grows again; the Bugle grows its font size',
    'Experts confirm India’s rise, experts confirmed by the Bugle'],
  UAE: ['Visionary leadership delivers another visionary year', 'UAE grows so fast the skyline needs a software update',
    'Another record year; the records were also built this year'],
  EU: ['EU growth confirmed, pending a review of the confirmation', 'Europe grows; Commission drafts a regulation on growing',
    'Growth returns to Europe, subject to a public consultation'],
  Indonesia: ['AI growth on track, says ministry; track under construction', 'Indonesia grows; Jakarta grows too, mostly downwards',
    'New growth figures beat targets set last week'],
  Australia: ['Australia has a solid year, mostly by digging', 'Economy booms; Australians blame the weather anyway',
    'Australia grows, ships the growth to China'],
};
const HOME_DOWN = {
  India: ['Temporary dip in prosperity is a long-term investment, sources close to the dip confirm',
    'Prosperity falls, but with more confidence than any other country'],
  UAE: ['Minor correction in the UAE described as a visionary pause', 'UAE dips; a committee of visionaries is formed'],
  EU: ['EU prosperity dips; Commission forms a working group on dipping', 'Europe shrinks, but in full compliance'],
  Indonesia: ['Prosperity dips only in absolute terms, ministry clarifies', 'Slowdown is a strategic breathing space, says ministry, breathing heavily'],
  Australia: ['Australia goes backwards, calls it reverse swing', 'Prosperity falls; Australians say she’ll be right. She isn’t'],
};
const SCARCITY = ['Energy scarcity hits importers; Gulf offers thoughts, prayers and long-term contracts',
  'Importers discover energy has a price; exporters discover it has two',
  'World energy squeeze tightens; Gulf announces sympathy at market rates'];
const FLIGHT = ['Investors flee {C}: compute too low, excuses too high',
  'Investors quit {C}, citing a shortage of computers and a surplus of plans'];

export const fmtEffects = (list) => list.map(([k, v]) => {
  const name = { Cash: 'cash', Chip: 'chips', Conf: 'confidence', Rate: 'interest rate', Talent: 'talent', Boost: 'innovation boost',
    Host: 'foreign dependence', Water: 'water', Grid: 'grid', DC: 'data centres', Adopt: 'adoption', Lab: 'lab', Innov: 'innovation',
    Power: 'power', H: 'energy security', Supply: 'world energy supply' }[k] || k;
  if (v === 'US4') return 'chips +1 to +3';
  const val = k === 'Adopt' || k === 'Conf' || k === 'Rate' ? `${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 1000) / 10}%` : `${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100) / 100}`;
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
    if (seen.has(id) || out.some((x) => x.outlet === outlet) || out.length >= 4) return false;
    seen.add(id); out.push({ id, outlet, ...OUTLETS[outlet], headline, about, dek, year: START_YEAR + t - 1 });
    return true;
  };
  const card = (c, ev) => DECK[c][t];
  const fresh = (prefix, lines) => { const i = lines.findIndex((_, k) => !seen.has(`${prefix}.${k}`)); return i < 0 ? null : [`${prefix}.${i}`, lines[i]]; };
  const evDek = (f) => { const cd = card(f.c, f.ev); return cd ? `${f.c} chose: ${f.ev === 'A' ? cd[1] : cd[2]}. Effect: ${fmtEffects(f.ev === 'A' ? cd[3] : cd[4]) || 'none'}.` : ''; };
  const shockDek = (f) => `${f.h.shock} hit ${f.c}.`;
  const home = HOME[viewer];

  // 0. The world event leads every edition.
  const Gp0 = state.log.at(-1)?.Gp ?? 1;
  const wkey = t === 8 && Gp0 <= 1.5 ? '8calm' : t;
  if (WORLD_NEWS[wkey]) take(`world.${t}`, WORLD_NEWS[wkey][0], WORLD_NEWS[wkey][1], null, me.h.world ? `World event: ${me.h.world.name}. ${me.h.world.text}` : '');
  // 1. Viewer: meter crises, fiscal crisis, shock, event, then home spin on the year
  for (const c of me.h.crises || []) {
    const [o, h] = CRISIS_NEWS[c][viewer] || CRISIS_NEWS[c].any;
    take(`crisis.${c}.${viewer}.${t}`, o, h.replace('{C}', viewer), viewer, `${viewer}’s ${c} meter was full: crisis this year.`);
  }
  if (me.h.crisis && CRISIS[viewer]) take(`crisis.${viewer}.${t}`, CRISIS[viewer][0], CRISIS[viewer][1], viewer, `${viewer} is in a fiscal crisis: base budget halved.`);
  if (me.h.hit && SHOCK[me.h.shock]) for (const [o, h] of SHOCK[me.h.shock].hit) take(`shock.${me.h.shock}.${o}`, o, h, viewer, shockDek(me));
  for (const [o, h] of EVENT[`${viewer}.${t}.${me.ev}`] || []) take(`ev.${viewer}.${t}.${me.ev}.${o}`, o, h, viewer, evDek(me));
  if (!out.some((x) => x.outlet === home)) {
    const pick = fresh(`home.${viewer}.${me.dP >= 0 ? 'up' : 'down'}`, (me.dP >= 0 ? HOME_UP : HOME_DOWN)[viewer] || []);
    if (pick) take(pick[0], home, pick[1], viewer, `Prosperity ${me.dP >= 0 ? '+' : '−'}${Math.abs(me.dP).toFixed(2)} this year.`);
  }
  if (me.h.flight < 1) { const pick = fresh(`flight.${viewer}`, FLIGHT); if (pick) take(pick[0], 'ledger', pick[1].replace('{C}', viewer), viewer, 'Private money cut by 30% because compute fell below 2.5.'); }

  // 2. World: other countries' crises, shocks and choices, US and China first, then everyone else
  const others = F.filter((f) => f.c !== viewer).sort((a, b) => ['US', 'China'].indexOf(b.c) - ['US', 'China'].indexOf(a.c));
  for (const f of others) for (const c of f.h.crises || []) {
    const [o, h] = CRISIS_NEWS[c][f.c] || CRISIS_NEWS[c].any;
    take(`crisis.${c}.${f.c}.${t}`, o, h.replace('{C}', f.c), f.c, `${f.c}’s ${c} meter was full: crisis this year.`);
  }
  if (WORLD_EXTRA[t]) take(`world.extra.${t}`, WORLD_EXTRA[t][0], WORLD_EXTRA[t][1], null, '');
  for (const f of others) {
    if (out.length >= 4) break;
    if (f.h.hit && SHOCK[f.h.shock]) for (const [o, h] of SHOCK[f.h.shock].hit) take(`shock.${f.h.shock}.${o}`, o, h, f.c, shockDek(f));
    for (const [o, h] of EVENT[`${f.c}.${t}.${f.ev}`] || []) take(`ev.${f.c}.${t}.${f.ev}.${o}`, o, h, f.c, evDek(f));
  }
  // 3. Energy market colour when energy is scarce
  const Gp = state.log.at(-1)?.Gp ?? 1;
  if (Gp > 1.3) { const pick = fresh('energy', SCARCITY); if (pick) take(pick[0], 'gulf', pick[1], null, `World energy pressure ${Gp.toFixed(2)}: importers pay more for fuel and builds.`); }
  return out;
}
