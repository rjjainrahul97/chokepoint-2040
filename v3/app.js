// CHOKEPOINT v3 playtest UI. One event and one budget a year, 9 years, bots fill empty seats.
import { COUNTRIES, PLAYABLE, BOT_ONLY, BUCKETS, TURNS, START_YEAR, C, G, DECK, SCENARIOS, PROFILE, BUCKET_HELP } from './data.js?v=7';
import { frontPage, fmtEffects } from './news.js?v=7';
import { WORLD, CRISES, CRISIS_FROM } from './world.js?v=7';
import { MAP } from '../src/map-data.js?v=2';
import { newGame, resolveTurn, previewBudget, shockWarning, worldPressure, scoreOf, frontier, isOver, crisisMeters, VERSION,
  offersOf, proposable, answerTo, RESPONSE_KINDS, explainChange, DRIVERS, redOf } from './engine.js?v=7';
import { botDecision, botLine } from './bots.js?v=7';
import { TRACKS, TRACK_HELP, BREAKTHROUGHS, BT, RESPONSES, landing, ownerOf, outlook, responseEffects, responseText, ROUTE } from './research.js?v=7';
import { PACTS, BREAK, PARTNER, activePacts, counterpart } from './pacts.js?v=7';

const SAVE = 'chokepoint_v3_save', RUNS = 'chokepoint_v3_runs';
const COLOR = { India: '#e9ba7c', UAE: '#8ccfb5', EU: '#9db4ff', Indonesia: '#f29e8e', Australia: '#d7c56b', US: '#8cbcca', China: '#c99ad6', Japan: '#f3f3f3' };
const PACT_COLOR = { chips: '#8cbcca', factory: '#c99ad6', energy: '#e9ba7c', talent: '#9db4ff', water: '#7fd1e6', allyfab: '#f3f3f3' };
const KIND_LABEL = { own: 'Owns', license: 'Licensed', copy: 'Copied', codev: 'Co-develops', skip: 'Skipped' };
const portrait = (n) => `../assets/portraits/original/country-${PROFILE[n].portrait}.png`;
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* storage unavailable */ } },
};
const $app = document.getElementById('app');
const setup = { scenario: 'calm', seats: Object.fromEntries(COUNTRIES.map((n) => [n, n === 'India' ? 'human' : 'bot'])) };
let A = null; // live game session

const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
const f2 = (x) => x.toFixed(2);
const pct = (x) => `${Math.round(x * 100)}%`;
const sign = (x, d = 2) => { const r = Number(Math.abs(x).toFixed(d)); return `${x >= 0 || r === 0 ? '+' : '−'}${r.toFixed(d)}`; };
const year = (t) => START_YEAR + t - 1;
const name = (n) => (PROFILE[n] ? `${PROFILE[n].flag} ${n}` : n === PARTNER ? `\u{1F1EF}\u{1F1F5} ${n}` : n);
const mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const humans = () => COUNTRIES.filter((n) => A.game.seats[n] === 'human');
const HELP_UNTIL = 3; // from this year, explanations fold away (tap Help to show them)
const save = () => store.set(SAVE, A);
const elapsed = () => (A.finishedAt || Date.now()) - A.startedAt;

function computePar(scenario) {
  let s = newGame({ scenario, seats: {} }); // all bots: par is what the bot does in your seat
  while (!isOver(s)) { const d = {}; for (const n of COUNTRIES) d[n] = botDecision(s, n); s = resolveTurn(s, d); }
  return { score: Object.fromEntries(COUNTRIES.map((n) => [n, scoreOf(s, n).score])),
    path: Object.fromEntries(COUNTRIES.map((n) => [n, s.hist[n].map((h) => h.P)])) };
}

function startGame() {
  const game = newGame({ scenario: setup.scenario, seats: { ...setup.seats } });
  A = { game, par: computePar(setup.scenario), startedAt: Date.now(), finishedAt: null, view: 'turn', queue: [], pending: {},
    drafts: {}, botLines: {}, viewer: null, recorded: false, usedNews: [], papers: {} };
  beginYear();
}

function beginYear() {
  A.queue = humans(); A.pending = {}; A.drafts = {};
  for (const n of A.queue) {
    const last = A.game.log.at(-1)?.countries[n]?.decision;
    const target = last?.target || 'None';
    const q = previewBudget(A.game, n, { event: undefined, borrow: 0, target });
    let spend = [0, 0, 0, 0, 0, 0];
    const lastTotal = last ? last.spend.reduce((x, y) => x + y, 0) : 0;
    if (lastTotal > 0) spend = last.spend.map((x) => Math.floor((x / lastTotal) * Math.max(0, q.budget) * 20) / 20);
    A.drafts[n] = { event: null, borrow: 0, target, spend, prefilled: lastTotal > 0, track: last?.track || A.game.track?.[n] || 'AI',
      bt: {}, pact: { accept: [], break: [], propose: null }, reform: false };
  }
  if (!A.queue.length) { A.view = 'watch'; } else { A.view = A.queue.length && humans().length > 1 ? 'pass' : 'turn'; }
  save(); render();
}

function submit(n) {
  const d = A.drafts[n];
  A.pending[n] = { event: d.event, borrow: d.borrow, target: d.target, spend: d.spend.map(Number), track: d.track,
    bt: { ...d.bt }, pact: { accept: [...d.pact.accept], break: [...d.pact.break], propose: d.pact.propose }, reform: !!d.reform };
  A.queue.shift();
  if (A.queue.length) { A.view = 'pass'; save(); render(); return; }
  resolveYear();
}

function resolveYear() {
  const dec = {};
  A.botLines = {};
  for (const n of COUNTRIES) {
    if (A.pending[n]) dec[n] = A.pending[n];
    else { const d = botDecision(A.game, n); dec[n] = d; A.botLines[n] = botLine(n, d); }
  }
  A.game = resolveTurn(A.game, dec);
  A.view = 'result';
  A.viewer = humans()[0] || 'India';
  A.papers = {};
  for (const n of (humans().length ? humans() : ['India'])) {
    const page = frontPage(A.game, n, A.usedNews || []);
    A.papers[n] = page;
    A.usedNews = [...(A.usedNews || []), ...page.map((x) => x.id)];
  }
  if (isOver(A.game) && !A.finishedAt) A.finishedAt = Date.now();
  save(); render();
  window.scrollTo(0, 0);
}

// ---------- shared pieces ----------
// Red tape: the share of infrastructure and lab money stuck in approvals for a year, and what it costs.
function redLine(n) {
  const r = redOf(A.game, n), held = A.game.rec[n].held || [0, 0], arriving = held[0] + held[1];
  return `<p><small>Red tape <b>${pct(r)}</b>: that share of infrastructure and lab money waits a year for approvals, and private investors put in ${pct(G.redPrivate * r)} less.${arriving > 0.005 ? ` <b>${f2(arriving)}</b> approved from last year arrives now.` : ''}<span class="help"> A quarter of held money is lost to delays. You can cut red tape in section 4.</span></small></p>`;
}

// The weakest-link chain: five links, thicker when stronger. The weakest glows red with a crack; compute equals it.
// With last year's values (prev), links show what was built and last year's weak link "snaps" whole once fixed.
const LINK_LABELS = [['Power', 'Power'], ['Grid', 'Grid'], ['Water', 'Water'], ['DC', 'Data ctrs'], ['Chip', 'Chips']];
function chain(n, s, prev = null) {
  const vals = LINK_LABELS.map(([k]) => s[k]), min = Math.min(...vals), wi = vals.indexOf(min);
  const pv = prev ? LINK_LABELS.map(([k]) => prev[k]) : null, pwi = pv ? pv.indexOf(Math.min(...pv)) : -1;
  const W = 68, H = 38, step = 68, x0 = 8, y0 = 22;
  const links = LINK_LABELS.map(([, label], i) => {
    const v = vals[i], x = x0 + i * step, weak = i === wi, d = pv ? v - pv[i] : 0, fixed = pv && i === pwi && i !== wi && d > 0;
    const tag = fixed ? 'fixed' : Math.abs(d) >= 0.05 ? sign(d, 1) : '';
    return `<g class="link ${weak ? 'weak' : ''} ${fixed ? 'snap' : ''}">
      <rect x="${x + 2}" y="${y0}" width="${W - 4}" height="${H}" rx="${H / 2}" stroke-width="${(2.5 + Math.min(10, v) * 0.55).toFixed(1)}"/>
      ${weak ? `<path class="crack" d="M${x + 13},${y0 + 2} l5,8 l-5,6 l5,7 l-3,8"/>` : ''}
      <text x="${x + W / 2}" y="${y0 + H / 2 + 5}" text-anchor="middle" class="lv">${f1(v)}</text>
      <text x="${x + W / 2}" y="${y0 + H + 15}" text-anchor="middle" class="ll">${label}</text>
      ${tag ? `<text x="${x + W / 2}" y="${y0 - 8}" text-anchor="middle" class="ld ${d >= 0 ? 'up' : 'down'}">${tag}</text>` : ''}</g>`;
  }).join('');
  return `<svg class="chain" viewBox="0 0 356 80" role="img" aria-label="Weakest link chain: ${LINK_LABELS.map(([, l], i) => `${l} ${f1(vals[i])}`).join(', ')}">${links}</svg>
    <p><small>Compute <b>${f1(min)}</b>, held back by <b class="down">${LINK_LABELS[wi][1]}</b>.${pwi >= 0 && pwi !== wi && pv[pwi] < vals[pwi] ? ` Last year's weak link (${LINK_LABELS[pwi][1]}) is fixed.` : ''}</small>
    <small class="help"> Infrastructure money always builds the weakest link. Chips can only be bought up to your yearly licence quota (${C[n].chipCap}).</small></p>`;
}

function gauge(Gp) {
  const pos = Math.min(100, Math.max(0, ((Gp - 0.5) / 1.5) * 100));
  const word = Gp < 1 ? 'plenty' : Gp < 1.3 ? 'tight' : 'scarce';
  return `<div class="gauge"><div class="needle" style="left:calc(${pos}% - 2px)"></div></div>
    <p><small>World energy pressure <b>${f2(Gp)}</b> (${word}).<span class="help"> Above 1, power and grid builds cost more and importers pay a fuel bill.</span></small></p>`;
}

function statGrid(n) {
  const h = A.game.hist[n].at(-1), s = A.game.st[n], t = A.game.turn;
  const parP = A.par.path[n][Math.min(t - 1, TURNS)];
  const F = frontier(Math.min(t, TURNS));
  const all = {
    prosperity: `<div class="stat"><b>${f2(h.P)}</b><small>Prosperity (bot pace ${f2(parP)})</small></div>`,
    adopt: `<div class="stat"><b>${pct(s.Adopt)}</b><small>AI adoption</small></div>`,
    talent: `<div class="stat"><b>${f1(s.Talent)}</b><small>Talent (max ${C[n].TalCap})</small></div>`,
    innov: `<div class="stat"><b>${f1(s.Innov)}</b><small>Innovation</small></div>`,
    lab: `<div class="stat"><b>${f1(s.Lab)} / ${f1(F)}</b><small>Lab vs frontier</small></div>`,
    interest: `<div class="stat"><b>${f2(h.interest)}</b><small>Interest bill</small></div>`,
    hedge: `<div class="stat"><b>${f1(s.H)}</b><small>Energy security</small></div>`,
    conf: `<div class="stat"><b>${pct(s.Conf)}</b><small>Investor confidence</small></div>`,
    debt: `<div class="stat"><b>${f1(s.Debt)}</b><small>Debt</small></div>`,
    host: `<div class="stat"><b>${f2(h.HostRent)}</b><small>Hosting income</small></div>`,
    own: `<div class="stat"><b>${pct(h.Own)}</b><small>Share of AI stack you own</small></div>`,
    compute: `<div class="stat"><b>${f1(h.compute)}</b><small>Compute</small></div>`,
  };
  const key = { India: ['prosperity', 'adopt', 'talent'], UAE: ['prosperity', 'host', 'innov'], EU: ['prosperity', 'adopt', 'own'],
    Indonesia: ['prosperity', 'adopt', 'compute'], Australia: ['prosperity', 'innov', 'host'], US: ['prosperity', 'lab', 'interest'],
    China: ['prosperity', 'lab', 'innov'] }[n];
  const rest = Object.keys(all).filter((k) => !key.includes(k));
  return `<div class="stats">${key.map((k) => all[k]).join('')}</div>
    <details><summary><small>All numbers</small></summary><div class="stats">${rest.map((k) => all[k]).join('')}</div></details>`;
}

function metricNow(n, metric) {
  return metric === 'Interest' ? A.game.hist[n].at(-1).interest : A.game.st[n][metric];
}

function shockLines(n, ahead = false) {
  const t = A.game.turn, out = [];
  const thisLabel = ahead ? `In ${year(t)}` : 'This year', nextLabel = ahead ? `In ${year(t + 1)}` : 'Next year';
  const now = shockWarning(n, t);
  if (now) {
    const q = previewBudget(A.game, n, { event: undefined });
    out.push(q.hit
      ? `<div class="alert bad"><b>${thisLabel}: ${now.name}.</b> It will hit you${now.metric === 'Always' ? ' (it hits everyone; your own innovation softens it)' : `: ${now.metric.toLowerCase()} is ${f2(metricNow(n, now.metric))}`}.</div>`
      : `<div class="alert"><b>${thisLabel}: ${now.name}.</b> You are ready, so it will miss you.</div>`);
  }
  const next = t < TURNS ? shockWarning(n, t + 1) : null;
  if (next) {
    if (next.metric === 'Always') out.push(`<div class="alert warn"><b>${nextLabel}:</b> ${next.text}</div>`);
    else {
      const v = metricNow(n, next.metric);
      const ok = next.cmp === '<' ? v >= next.threshold : v <= next.threshold;
      out.push(`<div class="alert ${ok ? '' : 'warn'}"><b>${nextLabel}:</b> ${next.text} Now: ${f2(v)}${ok ? ', so you are on track.' : '. Act this year.'}</div>`);
    }
  }
  return out.join('') || '<p class="muted">No shocks forecast for this year or next.</p>';
}

function centreOf(n) {
  const pts = PROFILE[n].map.map((id) => MAP.centres[id]).filter(Boolean);
  return [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
}

// World map: every country in the game shaded by role, or by this year's change in prosperity.
function arcPath(a, b) {
  const [x1, y1] = a, [x2, y2] = b, mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.max(20, Math.abs(x2 - x1) * 0.25);
  return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}
const where = (n) => (n === PARTNER ? MAP.centres.japan : centreOf(n));
function worldMap({ mode = 'roster', seats = setup.seats, arcs = [] } = {}) {
  const t = A && mode === 'change' ? A.game.turn - 1 : 0;
  const fill = (n) => {
    if (mode === 'change') {
      const h = A.game.hist[n], d = h[t].P - h[t - 1].P;
      const k = Math.min(1, Math.abs(d) / 0.6);
      return d >= 0 ? `rgba(140,207,181,${0.25 + 0.6 * k})` : `rgba(239,158,145,${0.25 + 0.6 * k})`;
    }
    if (BOT_ONLY.includes(n)) return '#5d6f79';
    return seats[n] === 'human' ? COLOR[n] : 'rgba(140,188,202,.35)';
  };
  const label = (n) => {
    if (mode !== 'change') return n;
    const h = A.game.hist[n], d = h[t].P - h[t - 1].P;
    return `${n} ${d >= 0 ? '▲' : '▼'}${Math.abs(d).toFixed(2)}`;
  };
  const NUDGE = { UAE: [-38, 34], India: [18, -16], China: [10, -18], Indonesia: [-20, 36], Australia: [0, 44], EU: [-10, -18], US: [0, -18] };
  return `<svg class="map" viewBox="150 60 810 350" role="img" aria-label="World map of the seven countries">
    <path d="${MAP.land}" fill="#14262e" stroke="#21363f" stroke-width=".6"/>
    ${COUNTRIES.map((n) => PROFILE[n].map.map((id) => `<path d="${MAP.countries[id]}" fill="${fill(n)}" stroke="#09151c" stroke-width=".8"><title>${n}</title></path>`).join('')).join('')}
    ${arcs.map((p) => `<path class="arc" d="${arcPath(where(p.host), where(p.member))}" stroke="${PACT_COLOR[p.type]}"><title>${PACTS[p.type].name}: ${p.host} and ${p.member}</title></path>`).join('')}
    ${arcs.some((p) => p.host === PARTNER || p.member === PARTNER) ? (() => { const [x, y] = MAP.centres.japan; return `<g><circle cx="${x}" cy="${y}" r="5" fill="${COLOR.Japan}" stroke="#09151c" stroke-width="2"/><text x="${x + 14}" y="${y - 10}" text-anchor="middle" class="maplabel">Japan</text></g>`; })() : ''}
    ${COUNTRIES.map((n) => { const [x, y] = centreOf(n), [dx, dy] = NUDGE[n] || [0, -16]; return `<g><circle cx="${x}" cy="${y}" r="7" fill="${COLOR[n]}" stroke="#09151c" stroke-width="2"/><text x="${x + dx}" y="${y + dy}" text-anchor="middle" class="maplabel">${label(n)}</text></g>`; }).join('')}
  </svg>${arcs.length ? `<p class="row">${[...new Set(arcs.map((p) => p.type))].map((ty) => `<small style="color:${PACT_COLOR[ty]}">\u2500 ${PACTS[ty].name}</small>`).join(' ')}</p>` : ''}`;
}

// Crisis meters as a heatmap row. A meter full at the start of a year means that crisis hits that year.
// A ghost bar shows a second reading: next year's meter if you keep this plan (turn screen) or where it was (results).
const METER_CELLS = [['fiscal', 'Debt'], ['energy', 'Energy'], ['water', 'Water'], ['cyber', 'Cyber']];
const tone = (v) => (v >= 1 ? 'm4' : v >= 0.75 ? 'm3' : v >= 0.5 ? 'm2' : 'm1');
const barPct = (v) => Math.min(100, Math.max(0, (v / 1.25) * 100));
function meterRow(n, t = A.game.turn, ghost = null) {
  const m = crisisMeters(A.game, n, t);
  const cooling = (k, tt = t, cool = A.game.cool?.[n]) => k !== 'fiscal' && tt <= (cool?.[k] ?? 0);
  const hot = METER_CELLS.filter(([k]) => k !== 'fiscal' && m[k] >= 0.75 && !cooling(k) && m[k] < 1);
  const cell = ([k, label]) => {
    const g = ghost?.m?.[k], gCool = ghost && cooling(k, ghost.t, ghost.cool);
    const next = g === undefined ? '' : `<small class="mnext ${g >= 1 && !gCool ? 'danger' : ''}" data-ghost="${Math.round(g * 100)}">${ghost.word} ${gCool ? 'safe' : `${Math.round(g * 100)}%`}</small>`;
    return `<div class="meter-cell ${cooling(k) ? 'm-cool' : tone(m[k])}" data-meter="${k}" data-now="${Math.round(m[k] * 100)}"><b>${Math.round(m[k] * 100)}%</b><small>${label}${cooling(k) ? ' · safe' : ''}</small>
      <div class="mtrack"><i class="mline"></i>${g === undefined ? '' : `<div class="mghost ${tone(g)}" style="width:${barPct(g)}%"></div>`}<div class="mnow" style="width:${barPct(m[k])}%"></div></div>${next}</div>`;
  };
  const danger = ghost ? METER_CELLS.filter(([k]) => k !== 'fiscal' && ghost.m[k] >= 1 && !cooling(k, ghost.t, ghost.cool)) : [];
  return `<div class="meters">${METER_CELLS.map(cell).join('')}</div>
    <p><small class="help">Crisis meters. Energy, water or cyber at 100% (the white line) at the start of a year means that crisis hits that year${t < CRISIS_FROM ? ` (none before ${year(CRISIS_FROM)})` : ''}. Debt above 100% two years running means austerity. ${ghost ? (ghost.word === 'was:' ? 'The outline shows where each meter was this year.' : 'The outline shows next year if you keep this plan and others play as bots.') : ''}</small></p>
    ${ghost && ghost.word !== 'was:' ? danger.map(([k, label]) => `<div class="alert bad"><b>${label} crisis next year on this plan.</b> Fix: ${CRISES[k].fix}.</div>`).join('') : hot.map(([k, label]) => `<div class="alert warn"><b>${label} risk ${Math.round(m[k] * 100)}%.</b> ${CRISES[k].name} if it reaches 100% by next year. Fix: ${CRISES[k].fix}.</div>`).join('')}`;
}

// Next year's meters if this player keeps the current draft and everyone not yet decided plays as their bot.
function projectMeters(n, d) {
  const t = A.game.turn;
  if (t >= TURNS) return null;
  const dec = {};
  for (const c of COUNTRIES) dec[c] = c === n ? { ...d, event: d.event || botDecision(A.game, c).event, spend: d.spend.map(Number) } : A.pending[c] || botDecision(A.game, c);
  const next = resolveTurn(A.game, dec);
  return { m: crisisMeters(next, n, t + 1), t: t + 1, cool: next.cool[n], word: 'next:' };
}

function worldCard(n, q) {
  const w = q.world;
  if (!w) return '';
  return `<p class="world-event"><span>World event ${year(A.game.turn)}</span><b>${w.name}</b><small>${w.text}</small></p>
    <p><small>Effect on ${n}: ${q.worldFx.length ? fmtEffects(q.worldFx) : 'none this time'}.</small></p>
    ${q.crises.map((c) => `<div class="alert bad"><b>${CRISES[c].name} this year.</b> Your ${c} meter was full: ${fmtEffects(CRISES[c].effects)}.</div>`).join('')}`;
}

// ---------- breakthroughs, research and pacts ----------
const pactsRunning = (t) => (A.game.pacts || []).filter((p) => p.from <= t && t <= p.to);
const roleFx = (o, n) => PACTS[o.type][o.member === n ? 'member' : 'host'].map(([k, v]) => [k, o.member === n && o.worse && v < 0 ? v * 1.5 : v]);

function btBlock(n, d, b) {
  const t = A.game.turn, s = A.game.st[n], owner = ownerOf(A.game, b);
  const head = `<p class="world-event bt-event"><span>Breakthrough ${year(t)} · ${b.track} research</span><b>${b.name}</b><small>${b.text}</small></p>
    <p><small>Owner: <b>${owner ? name(owner) : 'a global consortium'}</b>, the top funder of ${b.track} research. The owner earns royalties for 3 years.</small></p>`;
  if (owner === n) return `${head}<div class="alert ok"><b>You own it.</b> ${fmtEffects(responseEffects(b, 'own', s))} now, sales for 3 years, and ${b.row} a year in royalties plus whatever others pay to license it.</div>`;
  const txt = responseText(b, null, owner);
  return `${head}${RESPONSE_KINDS.map((k) => `<button class="option ${d.bt[b.id] === k ? 'on' : ''}" data-act="bt" data-id="${b.id}" data-v="${k}"><b>${RESPONSES[k].label}</b>${txt[k]}<small>${fmtEffects(responseEffects(b, k, s)) || 'No effect now.'}</small></button>`).join('')}`;
}

function offerBlock(n, d, o) {
  const t = A.game.turn, other = counterpart(o, n), on = d.pact.accept.includes(o.id);
  const ex = PACTS[o.type].excl, clash = ex && d.pact.accept.some((id) => id.startsWith(`${ex}.`));
  const theirs = PACTS[o.type][o.member === n ? 'host' : 'member'];
  return `<div class="offer"><p><b>${name(other)} offers: ${PACTS[o.type].name}</b>${o.reneg ? ' <span class="down">(renegotiated: your costs +50%)</span>' : ''}${o.from ? ' (proposed by their player)' : ''}</p>
    <p><small>${PACTS[o.type].text} Runs ${year(t + 1)} to ${year(t + 3)}. Each year you get ${fmtEffects(roleFx(o, n)) || 'nothing directly'}${theirs.length && other !== PARTNER ? `; ${other} gets ${fmtEffects(theirs)}` : ''}.</small></p>
    ${clash ? '<p><small class="down">You cannot sign both the US chip pact and the China factory pact.</small></p>' : `<div class="seg"><button data-act="offer" data-id="${o.id}" data-v="yes" class="${on ? 'on' : ''}">Accept</button><button data-act="offer" data-id="${o.id}" data-v="no" class="${on ? '' : 'on'}">Decline</button></div>`}</div>`;
}

function dealsCard(n, d) {
  const t = A.game.turn;
  const lands = landing(A.game, t), offers = offersOf(A.game, n, t);
  const mine = activePacts(A.game, n, t), props = proposable(A.game, n, t);
  const pick = props.find((o) => o.id === d.pact.propose);
  const ans = pick ? answerTo(A.game, n, pick) : null;
  const body = [
    lands.map((b) => btBlock(n, d, b)).join(''),
    offers.length ? `<h4>Pact offers</h4>${offers.map((o) => offerBlock(n, d, o)).join('')}` : '',
    mine.length ? `<h4>Your pacts</h4>${mine.map((p) => { const other = p.host === n ? p.member : p.host, brk = d.pact.break.includes(p.id);
      return `<div class="offer"><p><b>${PACTS[p.type].name}</b> with ${name(other)}, to ${year(p.to)}. This year: ${fmtEffects(roleFx(p, n)) || 'nothing directly'}.</p>
      ${p.to > t ? `<button class="small ${brk ? 'on' : ''}" data-act="brk" data-id="${p.id}">${brk ? 'Breaking it (tap to keep)' : 'Break it'}</button><small> Breaking costs confidence ${Math.round(BREAK.conf * 100)}% and ${Math.abs(BREAK.cash)} now; it ends after ${year(t)}${other !== PARTNER && A.game.seats[other] !== 'human' ? `, and ${other} comes back next year with worse terms` : ''}.</small>` : '<small>Ends this year.</small>'}</div>`; }).join('')}` : '',
    props.length ? `<details ${d.pact.propose ? 'open' : ''}><summary>Propose a pact (one a year)</summary>
      <select data-act="propose"><option value="">No proposal</option>${props.map((o) => `<option value="${o.id}" ${o.id === d.pact.propose ? 'selected' : ''}>${PACTS[o.type].name} with ${counterpart(o, n)}${o.type === 'energy' ? (o.member === n ? ' (you buy)' : ' (you sell)') : ''}</option>`).join('')}</select>
      ${pick ? `<p><small>${PACTS[pick.type].text} You would get ${fmtEffects(roleFx(pick, n)) || 'nothing directly'} a year, ${year(t + 1)} to ${year(t + 3)}.</small></p>
        <p class="${ans.ok ? 'up' : ans.ok === false ? 'down' : ''}"><small>${ans.ok ? '✓ ' : ans.ok === false ? '✗ ' : ''}${ans.why}.</small></p>` : ''}</details>` : '',
  ].filter(Boolean);
  if (!body.length) return '';
  return `<div class="card"><h3>2. Breakthroughs and pacts</h3>${body.join('')}</div>`;
}

function nextInTrack(tr) {
  return BREAKTHROUGHS.find((b) => b.track === tr && !A.game.bt?.[b.id]);
}
function trackLine(n, tr) {
  const b = nextInTrack(tr), t = A.game.turn;
  if (!b) return `Nothing left to discover in ${tr} before ${year(TURNS)}. The money still raises innovation.`;
  const o = outlook(A.game, b, t), mine = A.game.rd[n][tr];
  const due = o.year > TURNS ? `after ${year(TURNS)}` : `in ${year(o.year)}`;
  const pull = o.canPull ? ` World funding ${f1(o.cum)} of ${b.pull} pulls it into ${year(b.base - 1)}.` : '';
  const min = b.min && o.cum < b.min ? ` It slips a year unless world funding reaches ${b.min}.` : '';
  return `${tr}: next is ${b.name}, due ${due}.${pull}${min} Top funder: ${o.owner ? o.owner : 'nobody yet'}${o.owner === n ? ' (you)' : `; you have ${f1(mine)}`}.`;
}
function researchPicker(n, d) {
  return `<div class="tracks"><small>Aim R&D at:</small> ${TRACKS.map((tr) => `<button class="small ${d.track === tr ? 'on' : ''}" data-act="track" data-v="${tr}" title="${TRACK_HELP[tr]}">${tr}</button>`).join('')}</div>
    <small>${trackLine(n, d.track)} The top funder of a track owns its breakthrough.</small>
    <details><summary><small>Research race</small></summary><table><tr><th>Breakthrough</th><th>Due</th><th>Funding</th><th>Leader</th></tr>
    ${BREAKTHROUGHS.filter((b) => !A.game.bt?.[b.id]).map((b) => { const o = outlook(A.game, b); return `<tr><td style="text-align:left">${b.name}<br><small>${b.track}</small></td><td>${o.year > TURNS ? 'after ' + year(TURNS) : year(o.year)}</td><td>${f1(o.cum)}${o.canPull ? `/${b.pull}` : ''}</td><td>${o.owner || '–'}</td></tr>`; }).join('')}</table>
    <small>Funding: world R&D money aimed at the track so far. Reaching the number shown pulls the breakthrough a year earlier.</small></details>`;
}

function btResult(n, t) {
  const landed = Object.entries(A.game.bt || {}).filter(([, r]) => r.year === t);
  if (!landed.length) return '';
  const hh = A.game.hist[n][t];
  return `<div class="card"><h3>Breakthroughs in ${year(t)}</h3>${landed.map(([id, r]) => `<p><b>${BT[id].name}</b>: owned by ${r.owner ? name(r.owner) : 'a global consortium'}. You <b>${KIND_LABEL[r.resp[n]].toLowerCase()}</b>${r.resp[n] === 'own' ? ' it' : ''}.</p>`).join('')}
    <details><summary><small>Who got it how</small></summary>${landed.map(([id, r]) => `<p><small>${BT[id].name}</small></p><div class="resp">${COUNTRIES.map((c) => `<span class="k-${r.resp[c]} ${A.game.seats[c] === 'human' ? 'me' : ''}">${PROFILE[c].flag} ${KIND_LABEL[r.resp[c]]}</span>`).join('')}</div>`).join('')}
    <p><small>Research money and royalties this year: ${sign(hh.researchCash || 0)}. Sales from what you hold scale at ${Math.round(ROUTE[hh.route || 'none'] * 100)}% (${{ own: 'your own factories', China: 'Chinese factories', ally: 'Japanese factories', none: 'small batches, no factory partner' }[hh.route || 'none']}).</small></p></details></div>`;
}

function dealsResult(n, t) {
  const deals = (A.game.deals || []).filter((x) => x.t === t);
  const running = pactsRunning(t + 1);
  if (!deals.length && !running.length) return '';
  const line = (x) => {
    const P = PACTS[x.type].name, pair = `${x.host} and ${x.member}`;
    if (x.kind === 'signed') return `${name(x.by)} signed: ${P} (${pair}), ${year(t + 1)} to ${year(t + 3)}${x.worse ? ', on worse terms' : ''}.`;
    if (x.kind === 'broken') return `${name(x.by)} broke the ${P} (${pair}). It ends after ${year(t)}.`;
    if (x.kind === 'proposed') return `${name(x.by)} proposed the ${P} to ${x.to}; ${x.to}’s player decides next year.`;
    return `${name(x.by)} proposed the ${P}; ${x.why}.`;
  };
  const mine = deals.filter((x) => x.by === n || x.host === n || x.member === n);
  const yours = running.filter((p) => p.host === n || p.member === n).length;
  return `<div class="card"><h3>Pacts</h3>${mine.length ? mine.map((x) => `<p><small>${line(x)}</small></p>`).join('') : ''}
    <p><small>${deals.filter((x) => x.kind === 'signed').length} signed and ${deals.filter((x) => x.kind === 'broken').length} broken worldwide this year. You have ${yours} running in ${year(t + 1)}.</small></p>
    <details><summary><small>All deals and the pact map</small></summary>${deals.filter((x) => !mine.includes(x)).map((x) => `<p class="muted"><small>${line(x)}</small></p>`).join('')}
    ${running.length ? worldMap({ mode: 'roster', seats: A.game.seats, arcs: running }) + `<p><small>Lines: pacts running in ${year(t + 1)}.</small></p>` : ''}</details></div>`;
}

function aheadDeals(n) {
  const t = A.game.turn;
  const lands = landing(A.game, t), offers = offersOf(A.game, n, t);
  const out = lands.map((b) => `<p class="world-event bt-event"><span>Breakthrough due ${year(t)}</span><b>${b.name}</b><small>Owner: ${ownerOf(A.game, b) || 'a global consortium'}. ${ownerOf(A.game, b) === n ? 'You own it.' : 'You will choose: license, copy, co-develop or skip.'}</small></p>`);
  if (offers.length) out.push(`<p><small>Pact offers waiting: ${offers.map((o) => `${PACTS[o.type].name} from ${counterpart(o, n)}`).join('; ')}.</small></p>`);
  return out.join('');
}

function paper(n) {
  const page = A.papers?.[n] || [];
  if (!page.length) return '';
  return `<div class="card"><h3>In the papers</h3><div class="paper">${page.map((c, i) => `<article class="clip o-${c.outlet}" style="--tilt:${[-1.2, 0.8, -0.4][i]}deg">
    <header><b>${c.name}</b><small>${c.city} · ${c.year}</small></header>
    <h4>${c.headline}</h4>${c.dek ? `<p>${c.dek}</p>` : ''}</article>`).join('')}</div>
    <p><small>All outlets are made up. The satire is about governments, rich and poor alike.</small></p></div>`;
}

// ---------- screens ----------
function startScreen() {
  const saved = store.get(SAVE);
  const runs = (store.get(RUNS) || []).slice().sort((a, b) => b.vsPar - a.vsPar).slice(0, 8);
  const hcount = PLAYABLE.filter((n) => setup.seats[n] === 'human').length;
  const startLabel = hcount === 0 ? 'Watch the bots play' : hcount === 1 ? `Start as ${PLAYABLE.find((n) => setup.seats[n] === 'human')}` : `Start pass-and-play (${hcount} players)`;
  return `<h1>CHOKEPOINT</h1><p class="muted">v3.2 playtest · 9 years · about 12 to 15 minutes</p>
  <p class="thesis">Building a frontier lab is one path, not the finish line. Play your country’s real hand.</p>
  ${saved && saved.game?.version === VERSION && !saved.finishedAt ? `<div class="card"><div class="row spread"><span>Unfinished game: year ${year(Math.min(saved.game.turn, TURNS))}</span><button data-act="resume">Resume</button></div></div>` : ''}
  <details class="card"><summary>How it works (30 seconds)</summary>
    <p>Each year: read one event and pick A or B. Then split your budget across six lines.</p>
    <p>Compute is capped by your weakest link: power, grid, water, data centres or chips.</p>
    <p>You only place part of your country’s money. Private investors place the rest, and you can steer them.</p>
    <p>Other countries chase energy and talent too. When energy gets scarce, importers pay. Shocks are forecast a year ahead.</p>
    <p>Aim your R&D at one of six research tracks. Breakthroughs land on a researched timeline; the top funder owns each one. Everyone else licenses, copies, co-develops or skips.</p>
    <p>The US, China, energy sellers and Japan offer 3-year pacts. You can propose one a year.</p>
    <p>Beat your par: the score a bot gets playing your country.</p></details>
  <div class="card"><h3>World</h3><div class="seg">${Object.entries(SCENARIOS).map(([k, v]) => `<button data-act="scenario" data-v="${k}" class="${setup.scenario === k ? 'on' : ''}">${v.label}</button>`).join('')}</div>
    <p><small>${SCENARIOS[setup.scenario].note}</small></p></div>
  <div class="card">${worldMap()}<p><small>Bright: your seats. Pale: bots. Grey: always bots.</small></p></div>
  ${PLAYABLE.map((n) => `<div class="card country" style="border-left-color:${COLOR[n]}">
    <div class="row spread"><h2><img class="face" src="${portrait(n)}" alt=""> ${PROFILE[n].flag} ${n}</h2>
    <div class="seg"><button data-act="seat" data-n="${n}" data-v="human" class="${setup.seats[n] === 'human' ? 'on' : ''}">Play</button><button data-act="seat" data-n="${n}" data-v="bot" class="${setup.seats[n] === 'bot' ? 'on' : ''}">Bot</button></div></div>
    <p>${PROFILE[n].hand}</p><p><b>Goal:</b> ${PROFILE[n].goal}</p>
    <p><small>${PROFILE[n].says} ${PROFILE[n].does} You control ${pct(C[n].d)} of the national pool.</small></p></div>`).join('')}
  <div class="card"><h3>Always bots: too strong to hand to a player</h3>${BOT_ONLY.map((n) => `<div class="row" style="align-items:flex-start;margin:8px 0;flex-wrap:nowrap">
    <img class="face" src="${portrait(n)}" alt=""><div><b>${PROFILE[n].flag} ${n}</b><br><small>${PROFILE[n].hand} ${PROFILE[n].says} ${PROFILE[n].does}</small></div></div>`).join('')}</div>
  <button class="primary" data-act="start">${startLabel}</button>
  ${runs.length ? `<div class="card"><h3>Best runs on this device</h3><table><tr><th>Country</th><th>World</th><th>Score</th><th>vs par</th><th>Time</th></tr>
    ${runs.map((r) => `<tr><td>${name(r.country)}</td><td>${SCENARIOS[r.scenario]?.label || r.scenario}</td><td>${f1(r.score)}</td><td>${sign(r.vsPar, 1)}</td><td>${r.time}</td></tr>`).join('')}</table>
    <p><button class="small" data-act="clearruns">Clear this list</button></p></div>` : ''}
  <p><small><a href="../" style="color:var(--cyan)">Back to CHOKEPOINT 2035</a> · rules: <a style="color:var(--cyan)" href="https://github.com/rjjainrahul97/chokepoint-2040/blob/main/docs/V3_TURN_RESOLVER.md">design notes</a></small></p>`;
}

function passScreen() {
  const n = A.queue[0];
  return `<div class="card" style="text-align:center"><p class="muted">Year ${year(A.game.turn)}</p><h2>Pass the device to</h2>
    <img class="face big-face" src="${portrait(n)}" alt=""><p class="big">${name(n)}</p><p>Everyone else, look away until they finish.</p>
    <button class="primary" data-act="takeTurn">I’m ${n}: show my year</button></div>`;
}

function turnScreen() {
  const n = A.queue[0], t = A.game.turn, d = A.drafts[n], card = DECK[n][t], s = A.game.st[n];
  const q = previewBudget(A.game, n, d);
  const spent = d.spend.reduce((x, y) => x + Number(y), 0);
  const max = Math.max(0.5, Math.ceil(Math.max(q.budget, spent) * 2) / 2);
  const lastHadLab = s.Lab;
  return `<div class="row spread"><h2><img class="face" src="${portrait(n)}" alt=""> ${name(n)} · ${year(t)}</h2><span class="muted">Year ${t} of ${TURNS} · <span id="timer">${mmss(elapsed())}</span>${t >= HELP_UNTIL ? ` <button class="small" data-act="help">${A.showHelp ? 'Less help' : 'Help'}</button>` : ''}</span></div>
  <p><small><b>Goal:</b> ${PROFILE[n].goal}</small></p>
  <div class="card"><h3>Your hand now</h3>${chain(n, s)}${redLine(n)}${statGrid(n)}</div>
  <div class="card"><h3>World, shocks and crises</h3>${worldCard(n, q)}${gauge(worldPressure(A.game))}<div id="meters-now">${meterRow(n, t, projectMeters(n, d))}</div>${shockLines(n)}</div>
  <div class="card"><h3>1. This year’s event</h3><p><b>${card[0]}</b></p>
    <button class="option ${d.event === 'A' ? 'on' : ''}" data-act="event" data-v="A"><b>A</b>${card[1]}</button>
    <button class="option ${d.event === 'B' ? 'on' : ''}" data-act="event" data-v="B"><b>B</b>${card[2]}</button></div>
  ${dealsCard(n, d)}
  <div class="card"><h3>3. Spend your budget</h3>
    <div class="row spread"><span>You have <b class="big" style="font-size:1.6rem">${f2(Math.max(0, q.budget))}</b> to spend</span>
      <span class="row"><button class="small" data-act="sameAsLast">Last year’s split</button><button class="small" data-act="clear">Clear</button></span></div>
    <p><small>Base ${f2(q.base)}${q.crisis ? ' (halved by austerity)' : ''} − interest ${f2(q.interest)} − fuel ${f2(q.fuel)}${d.borrow ? ` + borrowed ${d.borrow}` : ''}${Math.abs(q.eventCash - q.researchCash - q.pactCash + (q.reformed ? G.reformCash : 0)) > 0.005 ? ` ${sign(q.eventCash - q.researchCash - q.pactCash + (q.reformed ? G.reformCash : 0), 1)} from events, shocks and crises` : ''}${q.reformed ? ` − red-tape reform ${f2(G.reformCash)}` : ''}${Math.abs(q.researchCash) > 0.005 ? ` ${sign(q.researchCash, 1)} from research (fees, royalties, sales)` : ''}${Math.abs(q.pactCash) > 0.005 ? ` ${sign(q.pactCash, 1)} from pacts` : ''}${q.inc ? ` − steering ${f2(q.inc)}` : ''}.${d.event ? '' : ' Pick A or B to see the final number.'}</small></p>
    ${d.prefilled ? '<p><small>Prefilled with last year’s split. Adjust as you like.</small></p>' : ''}
    ${BUCKETS.map((b, i) => `<div class="slider"><label for="s${i}">${b}</label><output id="o${i}">${f2(Number(d.spend[i]))}</output>
      <input id="s${i}" type="range" min="0" max="${max}" step="0.05" value="${d.spend[i]}" data-i="${i}">
      <small class="help">${BUCKET_HELP[i]}</small>${i === 4 && lastHadLab < frontier(t) - 3 ? '<small class="down">Your lab is far behind the frontier.</small>' : ''}${i === 1 ? researchPicker(n, d) : ''}</div>`).join('')}
    <div class="meter" id="meter"><div style="width:0"></div></div><p id="meterText"><small></small></p>
    <p class="help"><small>Private investors will also put in about <b>${f2(q.pv)}</b>${q.flight < 1 ? ' (cut by 30%: compute is too low)' : ''}, mostly into ${topPrivate(n, d.target)}.</small></p></div>
  <details class="card" ${d.borrow || d.target !== 'None' || d.reform ? 'open' : ''}><summary>4. Red tape, borrowing and steering private money (optional)</summary>
    ${(() => { const r = redOf(A.game, n); return r > G.redFloor + 1e-9 ? `<p><button class="small ${d.reform ? 'on' : ''}" data-act="reform">${d.reform ? 'Cutting red tape (tap to undo)' : 'Cut red tape'}</button> <small>Costs ${G.reformCash} now and ${Math.round(G.reformConf * 100)}% confidence. Red tape falls from ${pct(r)} to ${pct(Math.max(G.redFloor, r - G.reformCut))} this year, so more builds happen now and private investors put in more.</small></p>` : '<p><small>Red tape is already as low as it goes.</small></p>'; })()}
    <p>Borrow this year: <span class="seg">${[0, 1, 2, 3].map((b) => `<button data-act="borrow" data-v="${b}" class="${d.borrow === b ? 'on' : ''}">${b}</button>`).join('')}</span></p>
    <p><small>Borrowing adds to debt for good. Interest comes out of every future budget. Interest plus fuel above ${pct(G.crisisThr)} of your base budget for two years triggers austerity.</small></p>
    <p>Steer private money to: <select data-act="target">${['None', ...BUCKETS].map((b) => `<option ${d.target === b ? 'selected' : ''}>${b}</option>`).join('')}</select></p>
    <p><small>Steering costs ${G.incCost} a year. Changing it after year 1 spooks investors (confidence −${pct(G.reversal)}).</small></p></details>
  <div class="sticky"><div>${(() => { const need = needs(n, d); return `<button class="primary" data-act="submit" ${need ? 'disabled' : ''}>${need || `End ${year(t)}`}</button>`; })()}</div></div>`;
}

function needs(n, d) {
  if (!d.event) return 'Pick A or B first';
  const open = landing(A.game, A.game.turn).filter((b) => ownerOf(A.game, b) !== n && !d.bt[b.id]);
  if (open.length) return `Choose how to get ${open[0].name}`;
  return '';
}

function topPrivate(n, target) {
  const w = C[n].pref.map((pr, i) => (target !== 'None' ? (1 - G.tilt) * pr + G.tilt * (BUCKETS[i] === target ? 1 : 0) : pr));
  return w.map((x, i) => [x, BUCKETS[i]]).sort((a, b) => b[0] - a[0]).slice(0, 2).map((x) => x[1].toLowerCase()).join(' and ');
}

function updateMeter() {
  const n = A.queue[0]; if (!n) return;
  const d = A.drafts[n], q = previewBudget(A.game, n, d);
  const spent = d.spend.reduce((x, y) => x + Number(y), 0), budget = Math.max(0, q.budget);
  const m = document.getElementById('meter'); if (!m) return;
  m.classList.toggle('over', spent > budget + 1e-9);
  m.firstElementChild.style.width = `${Math.min(100, budget > 0 ? (spent / budget) * 100 : (spent > 0 ? 100 : 0))}%`;
  const left = budget - spent;
  document.getElementById('meterText').innerHTML = `<small>Spent ${f2(spent)} of ${f2(budget)}. ${left > 0.05 ? `${f2(left)} left: unspent money is lost.` : left < -0.001 ? `<span class="down">Over by ${f2(-left)}: every line will be scaled down.</span>` : 'Fully spent.'}</small>`;
}

function warningsFor(n, h, dec) {
  const w = [], stress = A.game.rec[n].stress.at(-1);
  if (h.crisis) w.push(['bad', 'Fiscal crisis: austerity halved your base budget. Cut borrowing and interest to recover.']);
  if (h.flight < 1) w.push(['bad', `Investors pulled back because compute was below ${G.flightThr}: private money cut by 30%.`]);
  if (stress > G.crisisThr) w.push(['warn', `Debt stress is ${pct(stress)} of your base budget. Two years above ${pct(G.crisisThr)} triggers austerity.`]);
  if (h.scale < 1) w.push(['warn', 'You overspent, so every line was scaled down.']);
  if (h.budget - h.spent > 0.3 && h.budget > 0) w.push(['warn', `${f1(h.budget - h.spent)} of your budget went unspent and was lost.`]);
  if (dec && dec.spend[4] > 0 && h.Lab < h.F) w.push(['warn', `Your lab is behind the frontier (${f1(h.Lab)} vs ${f1(h.F)}), so it earns almost nothing.`]);
  if (h.leak >= 0.03) w.push(['warn', `${pct(h.leak)} of your talent left this year.`]);
  if (h.fuel > 0.3) w.push(['warn', `Fuel imports cost ${f2(h.fuel)} this year. Energy security cuts this.`]);
  if (h.fuel < -0.3) w.push(['ok', `Energy exports earned you ${f2(-h.fuel)} this year.`]);
  return w;
}

// Why prosperity moved: money (top) feeds the five drivers (boxes), and each driver's exact share of the change
// (engine explainChange, so the parts add up) flows into prosperity (bottom). Band thickness encodes size.
const DRIVER_INFO = {
  links: { label: 'Compute', from: [0], sub: (p, h) => `${f1(p.compute)}→${f1(h.compute)}` },
  Adopt: { label: 'Adoption', from: [3], sub: (p, h) => `${pct(p.Adopt)}→${pct(h.Adopt)}` },
  Innov: { label: 'Innovation', from: [1, 2], sub: (p, h) => `${f1(p.Innov)}→${f1(h.Innov)}` },
  Lab: { label: 'Frontier lab', from: [4], sub: (p, h) => `${f1(p.Lab)}→${f1(h.Lab)}` },
  time: { label: 'Frontier', from: [], sub: () => 'moved on' },
};
const MONEY_SHORT = ['Infra', 'R&D', 'Talent', 'Adoption', 'Lab', 'Energy sec.'];
const band = (x1a, x1b, y1, x2a, x2b, y2) => { const ym = (y1 + y2) / 2; return `M${x1a.toFixed(1)},${y1} C${x1a.toFixed(1)},${ym} ${x2a.toFixed(1)},${ym} ${x2a.toFixed(1)},${y2} L${x2b.toFixed(1)},${y2} C${x2b.toFixed(1)},${ym} ${x1b.toFixed(1)},${ym} ${x1b.toFixed(1)},${y1} Z`; };
const signCls = (v) => (Math.abs(v) < 0.005 ? 'zero' : v > 0 ? 'pos' : 'neg');
function flow(n, t) {
  const h = A.game.hist[n][t], p = A.game.hist[n][t - 1], E = h.E || [];
  const c = explainChange(n, p, h, t - 1, t), dP = h.P - p.P;
  const mids = DRIVERS.filter((k) => Math.abs(c[k]) >= 0.005 || DRIVER_INFO[k].from.some((i) => (E[i] || 0) >= 0.05));
  const money = [0, 3, 1, 2, 4].filter((i) => (E[i] || 0) >= 0.05 && mids.some((k) => DRIVER_INFO[k].from.includes(i)));
  const W = 340, x0 = 8, slotA = W / Math.max(1, money.length), slotB = W / Math.max(1, mids.length);
  const maxM = Math.max(0.01, ...money.map((i) => E[i])), maxC = Math.max(0.005, ...mids.map((k) => Math.abs(c[k])));
  const sc = Math.min(260, (slotB - 12) / maxC);
  const thick = (k) => Math.max(3, Math.abs(c[k]) * sc);
  const yA = 30, yB = 76, hB = 50, yC = 172;
  // Money nodes and where each band lands on its driver box.
  const A1 = Object.fromEntries(money.map((i, j) => { const w = Math.max(4, (E[i] / maxM) * (slotA - 14)), cx = x0 + slotA * (j + 0.5); return [i, { x: cx - w / 2, w, cx }]; }));
  const B1 = Object.fromEntries(mids.map((k, j) => [k, { x: x0 + slotB * j + 3, w: slotB - 6, cx: x0 + slotB * (j + 0.5) }]));
  let bandsA = '';
  for (const k of mids) {
    const feeds = DRIVER_INFO[k].from.filter((i) => A1[i]), tot = feeds.reduce((a, i) => a + A1[i].w, 0);
    let xb = B1[k].cx - tot / 2;
    for (const i of feeds) { bandsA += `<path class="fa" d="${band(A1[i].x, A1[i].x + A1[i].w, yA + 6, xb, xb + A1[i].w, yB)}"/>`; xb += A1[i].w; }
  }
  const total = mids.reduce((a, k) => a + thick(k), 0);
  let xc = 178 - total / 2, bandsB = '', bar = '';
  for (const k of mids) {
    const w = thick(k), cls = signCls(c[k]);
    bandsB += `<path class="fb ${cls}" d="${band(B1[k].cx - w / 2, B1[k].cx + w / 2, yB + hB, xc, xc + w, yC)}"/>`;
    bar += `<rect class="pbar ${cls}" x="${xc.toFixed(1)}" y="${yC}" width="${w.toFixed(1)}" height="12"/>`;
    xc += w;
  }
  const nodesA = money.map((i) => `<rect class="mnode" x="${A1[i].x.toFixed(1)}" y="${yA}" width="${A1[i].w.toFixed(1)}" height="6" rx="2"/>
    <text x="${A1[i].cx.toFixed(1)}" y="12" text-anchor="middle" class="fl">${MONEY_SHORT[i]}</text><text x="${A1[i].cx.toFixed(1)}" y="24" text-anchor="middle" class="fv">${f1(E[i])}</text>`).join('');
  const nodesB = mids.map((k) => `<rect class="dbox ${signCls(c[k])}" x="${B1[k].x.toFixed(1)}" y="${yB}" width="${B1[k].w.toFixed(1)}" height="${hB}" rx="8"/>
    <text x="${B1[k].cx.toFixed(1)}" y="${yB + 15}" text-anchor="middle" class="dn">${DRIVER_INFO[k].label}</text>
    <text x="${B1[k].cx.toFixed(1)}" y="${yB + 31}" text-anchor="middle" class="dv ${{ pos: 'up', neg: 'down', zero: 'flat' }[signCls(c[k])]}">${sign(c[k])}</text>
    <text x="${B1[k].cx.toFixed(1)}" y="${yB + 44}" text-anchor="middle" class="ds">${DRIVER_INFO[k].sub(p, h)}</text>`).join('');
  const top = mids.slice().sort((a, b) => Math.abs(c[b]) - Math.abs(c[a]))[0];
  return `<svg class="flow" viewBox="0 0 356 206" role="img" aria-label="Why prosperity moved: ${mids.map((k) => `${DRIVER_INFO[k].label} ${sign(c[k])}`).join(', ')}; total ${sign(dP)}">
    <g class="fA">${bandsA}</g><g class="nA">${nodesA}</g><g class="nB">${nodesB}</g><g class="fB">${bandsB}</g><g class="nC">${bar}</g>
    <text x="178" y="200" text-anchor="middle" class="pt ${dP >= 0 ? 'up' : 'down'}">Prosperity ${sign(dP)} this year</text></svg>
    <p><small>${top ? `Biggest driver: <b>${DRIVER_INFO[top].label} ${sign(c[top])}</b>. ` : ''}<span class="help">Top: money spent this year (yours and private). Boxes: what it moved, and each one's exact share of the change in prosperity. Events, shocks, breakthroughs and pacts move the boxes too.</span>${(E[5] || 0) >= 0.05 ? ` Energy security got ${f1(E[5])}: it cuts future fuel bills (this year's: ${f2(h.fuel)}).` : ''}</small></p>`;
}

// League against bot pace, ranked; rows slide from last year's rank to this year's.
const vsPace = (c, tt) => A.game.hist[c][tt].P - A.par.path[c][tt];
function ranking(tt) {
  if (tt < 1) return COUNTRIES.slice();
  return COUNTRIES.slice().sort((a, b) => vsPace(b, tt) - vsPace(a, tt));
}
function leagueTable(t) {
  const now = ranking(t), before = t > 1 ? ranking(t - 1) : now; // no movement to show in the first year
  return `<table class="league"><tr><th>#</th><th>Country</th><th>Now</th><th>Change</th><th>vs pace</th></tr>
    ${now.map((c, i) => { const hh = A.game.hist[c], d2 = hh[t].P - hh[t - 1].P, mv = before.indexOf(c) - i;
      return `<tr class="${A.game.seats[c] === 'human' ? 'me' : ''}" data-move="${mv}"><td>${i + 1}${mv ? `<small class="${mv > 0 ? 'up' : 'down'}">${mv > 0 ? '▲' : '▼'}${Math.abs(mv)}</small>` : ''}</td><td>${name(c)}${A.game.seats[c] === 'human' ? ' ★' : ''}</td><td>${f2(hh[t].P)}</td><td class="${d2 >= 0 ? 'up' : 'down'}">${sign(d2)}</td><td>${sign(vsPace(c, t))}</td></tr>`; }).join('')}</table>
    <p><small>★ player. Ranked by prosperity against the bot's pace for each country.</small></p>`;
}
function animateLeague() {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const rows = [...document.querySelectorAll('table.league tr[data-move]')];
  if (!rows.length) return;
  const hgt = rows[0].getBoundingClientRect().height;
  for (const r of rows) { const mv = Number(r.dataset.move); if (mv) { r.style.transition = 'none'; r.style.transform = `translateY(${mv * hgt}px)`; } }
  requestAnimationFrame(() => requestAnimationFrame(() => { for (const r of rows) if (Number(r.dataset.move)) { r.style.transition = 'transform .6s ease'; r.style.transform = ''; } }));
}

function partRow(label, v, scale) {
  const wpct = Math.min(50, (Math.abs(v) / scale) * 50);
  return `<div class="part"><span>${label}</span><div class="track">${v >= 0 ? `<div class="pos" style="width:${wpct}%"></div>` : `<div class="neg" style="width:${wpct}%"></div>`}</div><span class="${v >= 0 ? 'up' : 'down'}">${sign(v)}</span></div>`;
}

function resultScreen() {
  const t = A.game.turn - 1, n = A.viewer, h = A.game.hist[n][t], p = A.game.hist[n][t - 1];
  const dec = A.game.log.at(-1).countries[n].decision;
  const dP = h.P - p.P, parP = A.par.path[n][t];
  const parts = [['AI use', h.VC - p.VC], ['What you own', h.Cap - p.Cap], ['Rent paid abroad', -(h.RentOut - p.RentOut)], ['Fuel bill (budget)', -h.fuel]];
  const scale = Math.max(0.3, ...parts.map((x) => Math.abs(x[1])));
  const hs = humans();
  const shock = h.shock ? (h.hit ? `<div class="alert bad shake"><b>${h.shock}:</b> it hit you.</div>` : `<div class="alert"><b>${h.shock}:</b> you were ready, so it missed.</div>`) : '';
  const crisisHits = (h.crises || []).map((c) => `<div class="alert bad shake"><b>${CRISES[c].name}:</b> your ${c} meter was full. ${fmtEffects(CRISES[c].effects)}.</div>`).join('');
  const worldLine = h.world ? `<p><small>World event: <b>${h.world.name}</b>. Effect on you: ${(h.worldFx || []).length ? fmtEffects(h.worldFx) : 'none'}.</small></p>` : '';
  const nextWorld = !isOver(A.game) && WORLD[t + 1] ? `<p class="world-event"><span>Coming in ${year(t + 1)}</span><b>${WORLD[t + 1].name}</b><small>${WORLD[t + 1].text}</small></p>` : '';
  const warns = warningsFor(n, h, dec);
  const last = isOver(A.game);
  return `<div class="row spread"><h2>${year(t)} results</h2><span class="muted"><span id="timer">${mmss(elapsed())}</span></span></div>
  ${hs.length > 1 ? `<div class="tabs">${hs.map((x) => `<button class="small ${x === n ? 'primary' : ''}" style="width:auto" data-act="viewer" data-v="${x}">${name(x)}</button>`).join('')}</div>` : ''}
  <div class="card country" style="border-left-color:${COLOR[n]}"><h3>${name(n)}</h3>
    <div class="row spread"><span>Prosperity</span><span class="big ${dP >= 0 ? 'up' : 'down'}" data-count="${h.P}" data-from="${p.P}">${f2(h.P)}</span></div>
    <p>${sign(dP)} this year. Bot pace for ${n}: ${f2(parP)} (${h.P >= parP ? '<span class="up">you are ahead</span>' : '<span class="down">you are behind</span>'}).</p>
    ${(() => { const now = ranking(t).indexOf(n), was = ranking(t - 1).indexOf(n), mv = was - now; return `<p class="rank"><b>#${now + 1}</b> of ${COUNTRIES.length} against bot pace${t > 1 && mv ? ` <span class="${mv > 0 ? 'up' : 'down'}">${mv > 0 ? '▲' : '▼'}${Math.abs(mv)}</span>` : ''}</p>`; })()}
    <h3>Why prosperity moved</h3>${flow(n, t)}
    <h3>Your links</h3>${chain(n, h, p)}${h.heldOut ? `<p><small>Red tape ${pct(h.red)}${h.reformed ? ' (you cut it this year)' : ''}: ${f2(h.heldOut[0] + h.heldOut[1])} of your builds wait for approval until next year.</small></p>` : ''}
    <details><summary><small>Same change split by where the value went</small></summary><div class="parts">${parts.map(([l, v]) => partRow(l, v, scale)).join('')}</div></details>
    ${worldLine}${crisisHits}${shock}${warns.map(([k, txt]) => `<div class="alert ${k === 'ok' ? '' : k}">${txt}</div>`).join('') || (crisisHits || shock ? '' : '<p class="muted">No warnings.</p>')}
  </div>
  ${paper(n)}
  ${btResult(n, t)}
  ${dealsResult(n, t)}
  ${last ? '' : `<div class="card"><h3>Looking ahead to ${year(t + 1)}</h3>${nextWorld}${aheadDeals(n)}${gauge(worldPressure(A.game))}${meterRow(n, A.game.turn, h.meters ? { m: h.meters, t: -1, cool: {}, word: 'was:' } : null)}${shockLines(n, true)}</div>`}
  <div class="card"><h3>League</h3>${leagueTable(t)}<h3 style="margin-top:12px">World this year</h3>${worldMap({ mode: 'change' })}
    ${Object.keys(A.botLines).length ? `<details style="margin-top:12px"><summary>What the bots did (${Object.keys(A.botLines).length})</summary>${Object.values(A.botLines).map((l) => `<p><small>${l}</small></p>`).join('')}</details>` : ''}</div>
  <div class="sticky"><div><button class="primary" data-act="next">${last ? 'See final scores' : `On to ${year(t + 1)}`}</button></div></div>`;
}

function chart() {
  const W = 680, H = 190, pad = 28, all = [];
  for (const n of COUNTRIES) all.push(...A.game.hist[n].map((h) => h.P), ...A.par.path[n]);
  const ymax = Math.max(...all) * 1.08;
  const x = (t) => pad + (t / TURNS) * (W - pad - 10), y = (v) => H - pad - (v / ymax) * (H - pad - 10);
  const line = (pts) => pts.map((v, t) => `${t ? 'L' : 'M'}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Prosperity by year">
    ${[0, 3, 6, 9].map((t) => `<text x="${x(t)}" y="${H - 8}" text-anchor="middle">${year(t)}</text>`).join('')}
    ${COUNTRIES.map((n) => `${A.game.seats[n] === 'human' ? `<path d="${line(A.par.path[n])}" fill="none" stroke="${COLOR[n]}" stroke-width="1.5" stroke-dasharray="5 5" opacity=".7"/>` : ''}
      <path d="${line(A.game.hist[n].map((h) => h.P))}" fill="none" stroke="${COLOR[n]}" stroke-width="${A.game.seats[n] === 'human' ? 3.5 : 1.5}" opacity="${A.game.seats[n] === 'human' ? 1 : 0.75}"/>
`).join('')}
  </svg><p class="row">${COUNTRIES.map((n) => `<small style="color:${COLOR[n]}">\u25a0 ${n}</small>`).join(' ')}</p><p><small>Solid: what happened. Dashed: the bot’s pace for each player’s country (par).</small></p>`;
}

function swings(n) {
  const h = A.game.hist[n], out = [];
  for (let t = 1; t < h.length; t++) {
    const c = explainChange(n, h[t - 1], h[t], t - 1, t);
    const parts = DRIVERS.map((k) => [DRIVER_INFO[k].label.toLowerCase(), c[k]]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    const why = [];
    if (h[t].hit) why.push(`${h[t].shock} hit`);
    if (h[t].crisis) why.push('fiscal crisis');
    if (h[t].flight < 1) why.push('investors pulled back');
    if (h[t].fuel > 0.3) why.push(`fuel bill ${f2(h[t].fuel)}`);
    why.push(`${parts[0][0]} ${sign(parts[0][1])}`);
    out.push({ t, d: h[t].P - h[t - 1].P, why: why.join('; ') });
  }
  return out.sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 3);
}

function resultText(n) {
  const r = scoreOf(A.game, n), par = A.par.score[n];
  const owned = Object.values(A.game.bt || {}).filter((x) => x.owner === n).length, held = (A.game.hold?.[n] || []).length;
  const pacts = (A.game.deals || []).filter((x) => x.kind === 'signed' && (x.host === n || x.member === n)).length;
  return `CHOKEPOINT ${VERSION} | ${n} | ${SCENARIOS[A.game.scenario].label} | score ${f1(r.score)} vs par ${f1(par)} (${sign(r.score - par, 1)}) | goal ${r.goal ? 'met' : 'missed'} | crises ${r.crises} | shocks hit ${r.hits.length} | IP owned ${owned}, held ${held} | pacts ${pacts} | time ${mmss(elapsed())} | red tape ${pct(redOf(A.game, n))} | events ${A.game.choices[n].join('')}`;
}

function recordRuns() {
  if (A.recorded) return;
  const runs = store.get(RUNS) || [];
  for (const n of humans()) {
    const r = scoreOf(A.game, n);
    runs.push({ date: new Date().toISOString().slice(0, 10), country: n, scenario: A.game.scenario, score: r.score,
      vsPar: r.score - A.par.score[n], time: mmss(elapsed()) });
  }
  store.set(RUNS, runs.slice(-50));
  A.recorded = true; save();
}

function endScreen() {
  recordRuns();
  const rows = COUNTRIES.map((n) => ({ n, r: scoreOf(A.game, n), par: A.par.score[n] }))
    .map((x) => ({ ...x, vs: x.r.score - x.par })).sort((a, b) => b.vs - a.vs);
  const hs = humans();
  return `<h2>Final scores · ${SCENARIOS[A.game.scenario].label}</h2><p class="muted">Time ${mmss(elapsed())}</p>
  <div class="card"><h3>Ranking (score against par)</h3><table><tr><th>#</th><th>Country</th><th>Score</th><th>Par</th><th>vs par</th><th>Goal</th><th>Crises</th></tr>
    ${rows.map((x, i) => `<tr class="${A.game.seats[x.n] === 'human' ? 'me' : ''}"><td>${i + 1}</td><td style="text-align:left">${name(x.n)} <small>${A.game.seats[x.n] === 'human' ? 'player' : 'bot'}</small></td><td${A.game.seats[x.n] === 'human' ? ` data-count="${x.r.score}" data-from="0" data-dp="1"` : ''}>${f1(x.r.score)}</td><td>${f1(x.par)}</td><td class="${x.vs >= 0 ? 'up' : 'down'}">${sign(x.vs, 1)}</td><td>${x.r.goal ? '✓' : '✗'}</td><td>${x.r.crises}</td></tr>`).join('')}</table>
    <p><small>Score = 100 × prosperity growth + 5 × resilience + 25 if the goal is met. Par = the score a bot gets playing that country.</small></p></div>
  <div class="card"><h3>Prosperity by year</h3>${chart()}</div>
  ${hs.map((n) => `<details class="card"><summary>Facilitator: ${name(n)}’s three biggest swings (ask first, then reveal)</summary>
    ${swings(n).map((s) => `<p>${year(s.t)}: <b class="${s.d >= 0 ? 'up' : 'down'}">${sign(s.d)}</b> · ${s.why}</p>`).join('')}</details>`).join('')}
  ${hs.length ? `<div class="card"><h3>Share your result</h3><textarea id="resultText" readonly>${hs.map(resultText).join('\n')}</textarea>
    <p><button data-act="copy">Copy result</button> <span id="copied" class="muted"></span></p></div>` : ''}
  <button class="primary" data-act="again">Play again</button>
  <p style="text-align:center"><button class="small" data-act="home">Change countries or world</button></p>`;
}

function watchScreen() {
  const t = A.game.turn;
  return `<div class="card"><h2>Bots only · ${year(t)}</h2><p>Every seat is a bot. Step through the years to see how they play.</p>
    <button class="primary" data-act="watchNext">Play ${year(t)}</button></div>
    <div class="card"><h3>Prosperity so far</h3>${chart()}</div>`;
}

// ---------- render and events ----------
function render() {
  $app.classList.toggle('lean', !!(A && A.game && A.game.turn >= HELP_UNTIL && !A.showHelp));
  if (!A || A.view === 'start') $app.innerHTML = startScreen();
  else if (A.view === 'pass') $app.innerHTML = passScreen();
  else if (A.view === 'turn') { $app.innerHTML = turnScreen(); updateMeter(); }
  else if (A.view === 'result') $app.innerHTML = resultScreen();
  else if (A.view === 'end') $app.innerHTML = endScreen();
  else if (A.view === 'watch') $app.innerHTML = watchScreen();
  animateCounts();
  animateLeague();
}

function animateCounts() {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  for (const el of document.querySelectorAll('[data-count]')) {
    const end = Number(el.dataset.count), from = Number(el.dataset.from ?? end), t0 = performance.now(), dp = Number(el.dataset.dp ?? 2);
    const ease = (k) => 1 - (1 - k) ** 3;
    const step = (now) => { const k = Math.min(1, (now - t0) / 600); el.textContent = (from + (end - from) * ease(k)).toFixed(dp); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
}

document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-act]');
  if (!b || b.tagName === 'SELECT') return;
  const act = b.dataset.act, v = b.dataset.v;
  if (act === 'scenario') { setup.scenario = v; render(); }
  else if (act === 'seat') { setup.seats[b.dataset.n] = v; render(); }
  else if (act === 'start') startGame();
  else if (act === 'resume') { A = store.get(SAVE); render(); }
  else if (act === 'clearruns') { store.del(RUNS); render(); }
  else if (act === 'takeTurn') { A.view = 'turn'; save(); render(); window.scrollTo(0, 0); }
  else if (act === 'event') { A.drafts[A.queue[0]].event = v; render(); }
  else if (act === 'bt') { A.drafts[A.queue[0]].bt[b.dataset.id] = v; render(); }
  else if (act === 'track') { A.drafts[A.queue[0]].track = v; render(); }
  else if (act === 'offer') {
    const p = A.drafts[A.queue[0]].pact, id = b.dataset.id;
    p.accept = p.accept.filter((x) => x !== id);
    if (v === 'yes') p.accept.push(id);
    render();
  }
  else if (act === 'brk') {
    const p = A.drafts[A.queue[0]].pact, id = b.dataset.id;
    p.break = p.break.includes(id) ? p.break.filter((x) => x !== id) : [...p.break, id];
    render();
  }
  else if (act === 'borrow') { A.drafts[A.queue[0]].borrow = Number(v); render(); }
  else if (act === 'clear') { const d = A.drafts[A.queue[0]]; d.spend = [0, 0, 0, 0, 0, 0]; d.prefilled = false; render(); }
  else if (act === 'sameAsLast') {
    const n = A.queue[0], d = A.drafts[n], last = A.game.log.at(-1)?.countries[n]?.decision;
    const total = last ? last.spend.reduce((x, y) => x + y, 0) : 0;
    if (total > 0) { const bud = Math.max(0, previewBudget(A.game, n, d).budget); d.spend = last.spend.map((x) => Math.floor((x / total) * bud * 20) / 20); }
    render();
  }
  else if (act === 'submit') { submit(A.queue[0]); window.scrollTo(0, 0); }
  else if (act === 'viewer') { A.viewer = v; render(); }
  else if (act === 'help') { A.showHelp = !A.showHelp; save(); render(); }
  else if (act === 'reform') { const d = A.drafts[A.queue[0]]; d.reform = !d.reform; render(); }
  else if (act === 'next') { if (isOver(A.game)) { A.view = 'end'; save(); render(); } else beginYear(); window.scrollTo(0, 0); }
  else if (act === 'watchNext') { resolveYear(); }
  else if (act === 'again') { setup.scenario = A.game.scenario; setup.seats = { ...A.game.seats }; startGame(); window.scrollTo(0, 0); }
  else if (act === 'home') { setup.scenario = A.game.scenario; setup.seats = { ...A.game.seats }; store.del(SAVE); A = null; render(); }
  else if (act === 'copy') {
    const ta = document.getElementById('resultText');
    const done = () => { document.getElementById('copied').textContent = 'Copied.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(done, () => { ta.select(); document.execCommand('copy'); done(); });
    else { ta.select(); document.execCommand('copy'); done(); }
  }
});

document.addEventListener('input', (ev) => {
  const i = ev.target.dataset?.i;
  if (i === undefined || !A?.queue?.length) return;
  const d = A.drafts[A.queue[0]];
  d.spend[Number(i)] = Number(ev.target.value);
  d.prefilled = false;
  document.getElementById(`o${i}`).textContent = f2(Number(ev.target.value));
  updateMeter();
});

document.addEventListener('change', (ev) => {
  if (ev.target.dataset?.act === 'target' && A?.queue?.length) { A.drafts[A.queue[0]].target = ev.target.value; render(); }
  if (ev.target.dataset?.act === 'propose' && A?.queue?.length) { A.drafts[A.queue[0]].pact.propose = ev.target.value || null; render(); }
  if (ev.target.type === 'range') {
    save();
    const n = A?.queue?.[0], box = document.getElementById('meters-now');
    if (n && box) box.innerHTML = meterRow(n, A.game.turn, projectMeters(n, A.drafts[n]));
  }
});

setInterval(() => { const el = document.getElementById('timer'); if (el && A) el.textContent = mmss(elapsed()); }, 1000);

// Expose a tiny hook for automated browser checks.
window.__chokepointV3 = { get state() { return A; } };
render();
