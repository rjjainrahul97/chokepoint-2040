// CHOKEPOINT v3 playtest UI. One event and one budget a year, 9 years, bots fill empty seats.
import { COUNTRIES, PLAYABLE, BOT_ONLY, BUCKETS, TURNS, START_YEAR, C, G, DECK, SCENARIOS, PROFILE, BUCKET_HELP } from './data.js?v=3';
import { frontPage, fmtEffects } from './news.js?v=3';
import { WORLD, CRISES, CRISIS_FROM } from './world.js?v=3';
import { MAP } from '../src/map-data.js?v=1';
import { newGame, resolveTurn, previewBudget, shockWarning, worldPressure, scoreOf, frontier, isOver, crisisMeters, VERSION } from './engine.js?v=3';
import { botDecision, botLine } from './bots.js?v=3';

const SAVE = 'chokepoint_v3_save', RUNS = 'chokepoint_v3_runs';
const COLOR = { India: '#e9ba7c', UAE: '#8ccfb5', EU: '#9db4ff', Indonesia: '#f29e8e', Australia: '#d7c56b', US: '#8cbcca', China: '#c99ad6' };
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
const name = (n) => `${PROFILE[n].flag} ${n}`;
const mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const humans = () => COUNTRIES.filter((n) => A.game.seats[n] === 'human');
const save = () => store.set(SAVE, A);
const elapsed = () => (A.finishedAt || Date.now()) - A.startedAt;

function computePar(scenario) {
  let s = newGame({ scenario });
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
    A.drafts[n] = { event: null, borrow: 0, target, spend, prefilled: lastTotal > 0 };
  }
  if (!A.queue.length) { A.view = 'watch'; } else { A.view = A.queue.length && humans().length > 1 ? 'pass' : 'turn'; }
  save(); render();
}

function submit(n) {
  const d = A.drafts[n];
  A.pending[n] = { event: d.event, borrow: d.borrow, target: d.target, spend: d.spend.map(Number) };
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
function linkBars(s) {
  const vals = [['Power', s.Power], ['Grid', s.Grid], ['Water', s.Water], ['Data centres', s.DC], ['Chips', s.Chip]];
  const min = Math.min(...vals.map((v) => v[1]));
  return `<div class="links">${vals.map(([label, v]) => `<div class="bar ${v === min ? 'weak' : ''}"><span>${label}</span>
    <div class="track"><div class="fill" style="width:${Math.max(2, v * 10)}%"></div></div><span>${f1(v)}</span></div>`).join('')}</div>
    <p><small>Compute = your weakest link: <b>${vals.find((v) => v[1] === min)[0]} ${f1(min)}</b>. Infrastructure money always builds the weakest link. Chips can only be bought up to your yearly licence quota (${C[A.queue?.[0] || A.viewer || 'India']?.chipCap ?? 1}).</small></p>`;
}

function gauge(Gp) {
  const pos = Math.min(100, Math.max(0, ((Gp - 0.5) / 1.5) * 100));
  const word = Gp < 1 ? 'plenty' : Gp < 1.3 ? 'tight' : 'scarce';
  return `<div class="gauge"><div class="needle" style="left:calc(${pos}% - 2px)"></div></div>
    <p><small>World energy pressure <b>${f2(Gp)}</b> (${word}). Above 1, power and grid builds cost more and importers pay a fuel bill.</small></p>`;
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
function worldMap({ mode = 'roster', seats = setup.seats } = {}) {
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
    ${COUNTRIES.map((n) => { const [x, y] = centreOf(n), [dx, dy] = NUDGE[n] || [0, -16]; return `<g><circle cx="${x}" cy="${y}" r="7" fill="${COLOR[n]}" stroke="#09151c" stroke-width="2"/><text x="${x + dx}" y="${y + dy}" text-anchor="middle" class="maplabel">${label(n)}</text></g>`; }).join('')}
  </svg>`;
}

// Crisis meters as a heatmap row. A meter full at the start of a year means that crisis hits this year.
function meterRow(n, t = A.game.turn) {
  const m = crisisMeters(A.game, n, t);
  const cells = [['fiscal', 'Debt'], ['energy', 'Energy'], ['water', 'Water'], ['cyber', 'Cyber']];
  const tone = (v) => (v >= 1 ? 'm4' : v >= 0.75 ? 'm3' : v >= 0.5 ? 'm2' : 'm1');
  const hot = cells.filter(([k]) => k !== 'fiscal' && m[k] >= 0.75 && !(t <= (A.game.cool?.[n]?.[k] ?? 0)) && m[k] < 1);
  const cooling = (k) => k !== 'fiscal' && t <= (A.game.cool?.[n]?.[k] ?? 0);
  return `<div class="meters">${cells.map(([k, label]) => `<div class="meter-cell ${cooling(k) ? 'm-cool' : tone(m[k])}"><b>${Math.round(m[k] * 100)}%</b><small>${label}${cooling(k) ? ' · safe this year' : ''}</small></div>`).join('')}</div>
    <p><small>Crisis meters. Energy, water or cyber at 100% at the start of a year means that crisis hits that year${t < CRISIS_FROM ? ` (none before ${year(CRISIS_FROM)})` : ''}. Debt above 100% two years running means austerity.</small></p>
    ${hot.map(([k, label]) => `<div class="alert warn"><b>${label} risk ${Math.round(m[k] * 100)}%.</b> ${CRISES[k].name} if it reaches 100% by next year. Fix: ${CRISES[k].fix}.</div>`).join('')}`;
}

function worldCard(n, q) {
  const w = q.world;
  if (!w) return '';
  return `<p class="world-event"><span>World event ${year(A.game.turn)}</span><b>${w.name}</b><small>${w.text}</small></p>
    <p><small>Effect on ${n}: ${q.worldFx.length ? fmtEffects(q.worldFx) : 'none this time'}.</small></p>
    ${q.crises.map((c) => `<div class="alert bad"><b>${CRISES[c].name} this year.</b> Your ${c} meter was full: ${fmtEffects(CRISES[c].effects)}.</div>`).join('')}`;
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
  return `<h1>CHOKEPOINT</h1><p class="muted">v3 playtest · 9 years · about 10 minutes</p>
  <p class="thesis">Building a frontier lab is one path, not the finish line. Play your country’s real hand.</p>
  ${saved && saved.game?.version === VERSION && !saved.finishedAt ? `<div class="card"><div class="row spread"><span>Unfinished game: year ${year(Math.min(saved.game.turn, TURNS))}</span><button data-act="resume">Resume</button></div></div>` : ''}
  <details class="card"><summary>How it works (30 seconds)</summary>
    <p>Each year: read one event and pick A or B. Then split your budget across six lines.</p>
    <p>Compute is capped by your weakest link: power, grid, water, data centres or chips.</p>
    <p>You only place part of your country’s money. Private investors place the rest, and you can steer them.</p>
    <p>Other countries chase energy and talent too. When energy gets scarce, importers pay. Shocks are forecast a year ahead.</p>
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
  return `<div class="row spread"><h2><img class="face" src="${portrait(n)}" alt=""> ${name(n)} · ${year(t)}</h2><span class="muted">Year ${t} of ${TURNS} · <span id="timer">${mmss(elapsed())}</span></span></div>
  <p><small><b>Goal:</b> ${PROFILE[n].goal}</small></p>
  <div class="card"><h3>Your hand now</h3>${linkBars(s)}${statGrid(n)}</div>
  <div class="card"><h3>World, shocks and crises</h3>${worldCard(n, q)}${gauge(worldPressure(A.game))}${meterRow(n)}${shockLines(n)}</div>
  <div class="card"><h3>1. This year’s event</h3><p><b>${card[0]}</b></p>
    <button class="option ${d.event === 'A' ? 'on' : ''}" data-act="event" data-v="A"><b>A</b>${card[1]}</button>
    <button class="option ${d.event === 'B' ? 'on' : ''}" data-act="event" data-v="B"><b>B</b>${card[2]}</button></div>
  <div class="card"><h3>2. Spend your budget</h3>
    <div class="row spread"><span>You have <b class="big" style="font-size:1.6rem">${f2(Math.max(0, q.budget))}</b> to spend</span>
      <span class="row"><button class="small" data-act="sameAsLast">Last year’s split</button><button class="small" data-act="clear">Clear</button></span></div>
    <p><small>Base ${f2(q.base)}${q.crisis ? ' (halved by austerity)' : ''} − interest ${f2(q.interest)} − fuel ${f2(q.fuel)}${d.borrow ? ` + borrowed ${d.borrow}` : ''}${q.eventCash ? ` ${sign(q.eventCash, 1)} from events, shocks and crises` : ''}${q.inc ? ` − steering ${f2(q.inc)}` : ''}.${d.event ? '' : ' Pick A or B to see the final number.'}</small></p>
    ${d.prefilled ? '<p><small>Prefilled with last year’s split. Adjust as you like.</small></p>' : ''}
    ${BUCKETS.map((b, i) => `<div class="slider"><label for="s${i}">${b}</label><output id="o${i}">${f2(Number(d.spend[i]))}</output>
      <input id="s${i}" type="range" min="0" max="${max}" step="0.05" value="${d.spend[i]}" data-i="${i}">
      <small>${BUCKET_HELP[i]}${i === 4 && lastHadLab < frontier(t) - 3 ? ' Your lab is far behind the frontier.' : ''}</small></div>`).join('')}
    <div class="meter" id="meter"><div style="width:0"></div></div><p id="meterText"><small></small></p>
    <p><small>Private investors will also put in about <b>${f2(q.pv)}</b>${q.flight < 1 ? ' (cut by 30%: compute is too low)' : ''}, mostly into ${topPrivate(n, d.target)}.</small></p></div>
  <details class="card" ${d.borrow || d.target !== 'None' ? 'open' : ''}><summary>3. Borrowing and steering private money (optional)</summary>
    <p>Borrow this year: <span class="seg">${[0, 1, 2, 3].map((b) => `<button data-act="borrow" data-v="${b}" class="${d.borrow === b ? 'on' : ''}">${b}</button>`).join('')}</span></p>
    <p><small>Borrowing adds to debt for good. Interest comes out of every future budget. Interest plus fuel above ${pct(G.crisisThr)} of your base budget for two years triggers austerity.</small></p>
    <p>Steer private money to: <select data-act="target">${['None', ...BUCKETS].map((b) => `<option ${d.target === b ? 'selected' : ''}>${b}</option>`).join('')}</select></p>
    <p><small>Steering costs ${G.incCost} a year. Changing it after year 1 spooks investors (confidence −${pct(G.reversal)}).</small></p></details>
  <div class="sticky"><div><button class="primary" data-act="submit" ${d.event ? '' : 'disabled'}>${d.event ? `End ${year(t)}` : 'Pick A or B first'}</button></div></div>`;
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
    <h3>Where it came from</h3><div class="parts">${parts.map(([l, v]) => partRow(l, v, scale)).join('')}</div>
    <p><small>Compute ${f1(h.compute)} (weakest: ${h.weakest}). Adoption ${pct(h.Adopt)}. Talent ${f1(h.Talent)}. Innovation ${f1(h.Innov)}.</small></p>
    ${worldLine}${crisisHits}${shock}${warns.map(([k, txt]) => `<div class="alert ${k === 'ok' ? '' : k}">${txt}</div>`).join('') || (crisisHits || shock ? '' : '<p class="muted">No warnings.</p>')}
  </div>
  ${paper(n)}
  ${last ? '' : `<div class="card"><h3>Looking ahead to ${year(t + 1)}</h3>${nextWorld}${gauge(worldPressure(A.game))}${meterRow(n)}${shockLines(n, true)}</div>`}
  <div class="card"><h3>World this year</h3>${worldMap({ mode: 'change' })}<h3>League</h3><table><tr><th>Country</th><th>Prosperity</th><th>Change</th><th>vs bot pace</th></tr>
    ${COUNTRIES.map((c) => { const hh = A.game.hist[c]; const d2 = hh[t].P - hh[t - 1].P; return `<tr class="${A.game.seats[c] === 'human' ? 'me' : ''}"><td>${name(c)} <small>${A.game.seats[c] === 'human' ? 'player' : 'bot'}</small></td><td>${f2(hh[t].P)}</td><td class="${d2 >= 0 ? 'up' : 'down'}">${sign(d2)}</td><td>${sign(hh[t].P - A.par.path[c][t])}</td></tr>`; }).join('')}</table>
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
    const parts = [['AI use', h[t].VC - h[t - 1].VC], ['what you own', h[t].Cap - h[t - 1].Cap], ['rent paid abroad', -(h[t].RentOut - h[t - 1].RentOut)]]
      .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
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
  return `CHOKEPOINT v3 | ${n} | ${SCENARIOS[A.game.scenario].label} | score ${f1(r.score)} vs par ${f1(par)} (${sign(r.score - par, 1)}) | goal ${r.goal ? 'met' : 'missed'} | crises ${r.crises} | shocks hit ${r.hits.length} | time ${mmss(elapsed())} | events ${A.game.choices[n].join('')}`;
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
    ${rows.map((x, i) => `<tr class="${A.game.seats[x.n] === 'human' ? 'me' : ''}"><td>${i + 1}</td><td style="text-align:left">${name(x.n)} <small>${A.game.seats[x.n] === 'human' ? 'player' : 'bot'}</small></td><td>${f1(x.r.score)}</td><td>${f1(x.par)}</td><td class="${x.vs >= 0 ? 'up' : 'down'}">${sign(x.vs, 1)}</td><td>${x.r.goal ? '✓' : '✗'}</td><td>${x.r.crises}</td></tr>`).join('')}</table>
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
  return `<div class="card"><h2>Bots only · ${year(t)}</h2><p>All three seats are bots. Step through the years to see how they play.</p>
    <button class="primary" data-act="watchNext">Play ${year(t)}</button></div>
    <div class="card"><h3>Prosperity so far</h3>${chart()}</div>`;
}

// ---------- render and events ----------
function render() {
  if (!A || A.view === 'start') $app.innerHTML = startScreen();
  else if (A.view === 'pass') $app.innerHTML = passScreen();
  else if (A.view === 'turn') { $app.innerHTML = turnScreen(); updateMeter(); }
  else if (A.view === 'result') $app.innerHTML = resultScreen();
  else if (A.view === 'end') $app.innerHTML = endScreen();
  else if (A.view === 'watch') $app.innerHTML = watchScreen();
  animateCounts();
}

function animateCounts() {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  for (const el of document.querySelectorAll('[data-count]')) {
    const end = Number(el.dataset.count), from = Number(el.dataset.from ?? end), t0 = performance.now();
    const step = (now) => { const k = Math.min(1, (now - t0) / 600); el.textContent = f2(from + (end - from) * k); if (k < 1) requestAnimationFrame(step); };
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
  if (ev.target.type === 'range') save();
});

setInterval(() => { const el = document.getElementById('timer'); if (el && A) el.textContent = mmss(elapsed()); }, 1000);

// Expose a tiny hook for automated browser checks.
window.__chokepointV3 = { get state() { return A; } };
render();
