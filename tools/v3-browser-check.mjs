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

async function playYear(spendShare) {
  await page.click('[data-act="event"][data-v="A"]');
  const budget = await page.evaluate(() => { const A = window.__chokepointV3.state; return A; });
  await page.evaluate((share) => {
    const inputs = [...document.querySelectorAll('input[type=range]')];
    const text = document.querySelector('.big').textContent;
    const bud = Number(text);
    inputs.forEach((el, i) => { el.value = String(Math.floor((bud * share[i]) * 20) / 20); el.dispatchEvent(new Event('input', { bubbles: true })); });
  }, spendShare);
  await page.click('[data-act="submit"]');
}

// Solo game as India, calm world
await page.goto(base);
await page.evaluate(() => localStorage.clear());
await page.reload();
await overflow('start'); await shot('1-start');
await page.click('[data-act="start"]');
for (let y = 1; y <= 9; y++) {
  await page.waitForSelector('[data-act="submit"]');
  if (y === 1) { await overflow('turn'); await shot('2-turn'); }
  await playYear([0.25, 0.25, 0.2, 0.15, 0, 0.15]);
  await page.waitForSelector('[data-act="next"]');
  if (y === 1) { await overflow('result'); await shot('3-result'); }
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
const headlines = await page.evaluate(() => JSON.stringify(Object.values(window.__chokepointV3.state.papers || {})));
console.log('last papers:', headlines.slice(0, 400));

// Pass-and-play: India and UAE human, energy race; also check resume after reload mid-game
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
    await playYear([0.3, 0.2, 0.2, 0.1, 0, 0.2]);
  }
  await page.waitForSelector('[data-act="next"]');
  if (y === 4) { await page.reload(); await page.click('[data-act="resume"]'); await page.waitForSelector('[data-act="next"]'); }
  await page.click('[data-act="next"]');
}
await page.waitForSelector('#resultText');
console.log('hotseat:', await page.evaluate(() => document.getElementById('resultText').value));
const rows = await page.$$eval('table tr', (r) => r.length);
if (rows < 4) errors.push('ranking table missing rows');
await browser.close();
if (errors.length) { console.error('ERRORS:\n' + errors.join('\n')); process.exit(1); }
console.log('browser check passed: solo and pass-and-play games completed, resume worked, no errors, no overflow');
