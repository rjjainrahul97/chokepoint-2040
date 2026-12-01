// Plays full v3 games in real Chrome at phone size and checks for errors and overflow.
// Run: python3 -m http.server 8123 & ; node tools/v3-browser-check.mjs [baseUrl]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }
const base = process.argv[2] || 'http://localhost:8123/v3/';
const shots = process.env.SHOTS || '';
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, channel: process.env.CHROME ? undefined : 'chrome' });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const overflow = async (label) => { const w = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (w > 1) errors.push(`${label}: horizontal overflow ${w}px`); };
const shot = async (name) => { if (shots) await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true }); };

async function playYear(spendShare, opts = {}) {
  await page.click('[data-act="event"][data-v="A"]');
  // Answer every breakthrough that lands this year (the submit button stays disabled until we do).
  const ids = await page.$$eval('[data-act="bt"]', (els) => [...new Set(els.map((e) => e.dataset.id))]);
  for (const id of ids) await page.click(`[data-act="bt"][data-id="${id}"][data-v="${opts.bt || 'license'}"]`);
  if (opts.accept) { const ids2 = await page.$$eval('[data-act="offer"][data-v="yes"]', (els) => els.map((e) => e.dataset.id)); if (ids2[0]) await page.click(`[data-act="offer"][data-id="${ids2[0]}"][data-v="yes"]`); }
  if (opts.track) await page.click(`[data-act="track"][data-v="${opts.track}"]`);
  if (opts.reform) { await page.evaluate(() => { const d = document.querySelector('details:has([data-act="reform"])'); if (d) d.open = true; }); await page.click('[data-act="reform"]'); }
  if (opts.propose) { await page.evaluate(() => { const d = document.querySelector('details:has(select[data-act="propose"])'); if (d) d.open = true; }); await page.selectOption('select[data-act="propose"]', opts.propose); }
  await page.evaluate((share) => {
    const inputs = [...document.querySelectorAll('input[type=range]')];
    const text = document.querySelector('.big').textContent;
    const bud = Number(text);
    inputs.forEach((el, i) => { el.value = String(Math.floor((bud * share[i]) * 20) / 20); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
  }, spendShare);
  // The ghost bars project next year's crisis meters for this exact plan.
  const ghost = await page.$$eval('[data-meter]', (els) => Object.fromEntries(els.map((e) => [e.dataset.meter, e.querySelector('[data-ghost]')?.dataset.ghost])));
  await page.click('[data-act="submit"]');
  return ghost;
}

// Clarity visuals: the weakest-link chain, the prosperity flow, ranked league rows and meter ghost bars.
async function checkVisuals(where, y) {
  const v = await page.evaluate(() => ({
    chain: document.querySelectorAll('svg.chain .link').length,
    weak: document.querySelectorAll('svg.chain .link.weak').length,
    flow: !!document.querySelector('svg.flow .pt'),
    league: document.querySelectorAll('table.league tr[data-move]').length,
    ranks: [...document.querySelectorAll('table.league tr[data-move] td:first-child')].map((td) => parseInt(td.textContent, 10)),
    ghosts: document.querySelectorAll('.mghost').length,
  }));
  if (v.chain !== 5 || v.weak !== 1) errors.push(`${where} ${y}: chain has ${v.chain} links and ${v.weak} weak`);
  if (where === 'result') {
    if (!v.flow) errors.push(`result ${y}: prosperity flow missing`);
    if (v.league !== 7 || v.ranks.join() !== '1,2,3,4,5,6,7') errors.push(`result ${y}: league not ranked (${v.ranks.join()})`);
  }
  if (where === 'turn' && y < 9 && v.ghosts !== 4) errors.push(`turn ${y}: ${v.ghosts} meter ghost bars`);
}

// Solo game as India, calm world
await page.goto(base);
await page.evaluate(() => localStorage.clear());
await page.reload();
await overflow('start'); await shot('1-start');
await page.click('[data-act="start"]');
let lastGhost = null, ghostChecks = 0;
for (let y = 1; y <= 9; y++) {
  await page.waitForSelector('[data-act="submit"]');
  if (y === 1) { await overflow('turn'); await shot('2-turn'); }
  await checkVisuals('turn', y);
  if (lastGhost) {
    const now = await page.$$eval('[data-meter]', (els) => Object.fromEntries(els.map((e) => [e.dataset.meter, e.dataset.now])));
    for (const k of Object.keys(lastGhost)) {
      if (lastGhost[k] === undefined) continue;
      ghostChecks++;
      if (lastGhost[k] !== now[k]) errors.push(`year ${y}: ${k} meter is ${now[k]}%, ghost promised ${lastGhost[k]}%`);
    }
  }
  lastGhost = await playYear([0.25, 0.25, 0.2, 0.15, 0, 0.15], { accept: true, track: 'Bio', bt: y % 2 ? 'license' : 'copy', propose: y === 3 ? 'allyfab.Japan.India.3' : null, reform: y <= 2 });
  if (y === 1) {
    const allClips = await page.evaluate(() => Object.values(window.__chokepointV3.state.papers || {}).flat().map((c) => c.headline));
    if (!allClips.length) errors.push('no clippings');
  }
  await page.waitForSelector('[data-act="next"]');
  if (y === 1) { await overflow('result'); await shot('3-result'); }
  await checkVisuals('result', y);
  const clips = await page.$$eval('.clip', (c) => c.length);
  if (clips < 1) errors.push(`year ${y}: no newspaper clippings`);
  const broken = await page.$$eval('img.face', (imgs) => imgs.filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.src));
  if (broken.length) errors.push(`year ${y}: broken portraits ${broken.join(', ')}`);
  if (!(await page.$('svg.map'))) errors.push(`year ${y}: world map missing`);
  await page.click('[data-act="next"]');
}
await page.waitForSelector('#resultText');
await overflow('end'); await shot('4-end');
const solo = await page.evaluate(() => document.getElementById('resultText').value);
console.log('solo:', solo);
console.log(`ghost forecasts checked against the next year: ${ghostChecks}`);
if (ghostChecks < 28) errors.push(`only ${ghostChecks} ghost forecasts checked`);
const soloState = await page.evaluate(() => { const g = window.__chokepointV3.state.game; return { bt: Object.keys(g.bt).length, pacts: g.pacts.filter((p) => p.member === 'India' || p.host === 'India').length, rd: g.rd.India.Bio }; });
console.log('solo breakthroughs landed', soloState.bt, 'India pacts', soloState.pacts, 'India Bio funding', soloState.rd.toFixed(1));
if (soloState.bt < 3) errors.push('fewer than 3 breakthroughs landed');
if (soloState.pacts < 1) errors.push('India signed no pact despite accepting offers');
const japan = await page.evaluate(() => window.__chokepointV3.state.game.pacts.some((p) => p.type === 'allyfab' && p.member === 'India' && p.from === 4));
if (!japan) errors.push('solo: proposal to Japan did not create a pact');
const red = await page.evaluate(() => window.__chokepointV3.state.game.st.India.Red);
console.log('India red tape after two cuts:', red);
if (Math.abs(red - 0.1) > 1e-9) errors.push(`red tape cuts did not apply (${red})`);

// Pass-and-play: India and UAE human, energy race; also check resume after reload mid-game.
// Run it with reduced motion on, so the no-animation path is exercised too.
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('[data-act="home"]');
await page.click('[data-act="scenario"][data-v="race"]');
await page.click('[data-act="seat"][data-n="UAE"][data-v="human"]');
await page.click('[data-act="start"]');
for (let y = 1; y <= 9; y++) {
  for (const who of ['India', 'UAE']) {
    await page.waitForSelector('[data-act="takeTurn"]');
    if (y === 1 && who === 'India') { await overflow('pass'); await shot('5-pass'); }
    await page.click('[data-act="takeTurn"]');
    await page.waitForSelector('[data-act="submit"]');
    if (y === 3 && who === 'UAE') {
      // India proposed an energy deal last year: UAE's player must see it as an offer now.
      const seen = await page.$('[data-act="offer"][data-id="energy.UAE.India.3"]');
      if (!seen) errors.push('pass-and-play: UAE did not receive India’s proposed energy pact');
      else await page.click('[data-act="offer"][data-id="energy.UAE.India.3"][data-v="yes"]');
      await shot('6-offer');
    }
    await playYear([0.3, 0.2, 0.2, 0.1, 0, 0.2], { propose: y === 2 && who === 'India' ? 'energy.UAE.India.2' : null, bt: 'codev' });
  }
  await page.waitForSelector('[data-act="next"]');
  if (y === 4) { await page.reload(); await page.click('[data-act="resume"]'); await page.waitForSelector('[data-act="next"]'); }
  await page.click('[data-act="next"]');
}
await page.waitForSelector('#resultText');
console.log('hotseat:', await page.evaluate(() => document.getElementById('resultText').value));
const hp = await page.evaluate(() => window.__chokepointV3.state.game.pacts.filter((p) => p.type === 'energy' && p.host === 'UAE' && p.member === 'India').map((p) => `${p.from}-${p.to}`));
console.log('hotseat India-UAE energy pacts:', hp.join(', '));
if (!hp.includes('4-6')) errors.push('pass-and-play: the accepted India-UAE energy pact is missing');
const rows = await page.$$eval('table tr', (r) => r.length);
if (rows < 4) errors.push('ranking table missing rows');
await browser.close();
if (errors.length) { console.error('ERRORS:\n' + errors.join('\n')); process.exit(1); }
console.log('browser check passed: solo and pass-and-play games completed, resume worked, no errors, no overflow');
