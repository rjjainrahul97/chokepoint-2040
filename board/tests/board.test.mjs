// Board game checks: builds board/ into a temp file, then runs the four smoke games in a stubbed DOM.
// Each smoke game prints "errs N", and some print "bad ..." and "missing ..."; all must be zero or "none".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = new URL('.', import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), 'board-'));
const html = join(dir, 'index.html'), js = join(dir, 'board.js');
execFileSync(process.execPath, [join(here, '../build.mjs'), html]);
const page = readFileSync(html, 'utf8');
writeFileSync(js, [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1]);

test('build leaves no template placeholders and the script parses', () => {
  assert.deepEqual(page.match(/%[A-Z]+%/g), null);
  execFileSync(process.execPath, ['--check', js]);
});

test('board page names every country on the map', () => {
  for (const n of ['India', 'UAE', 'EU', 'Indonesia', 'Australia', 'US', 'China']) assert.ok(page.includes(`<title>${n}</title>`), n);
});

for (const f of readdirSync(join(here, 'smoke')).filter((x) => x.endsWith('.cjs'))) {
  test(`smoke game: ${f}`, () => {
    const out = execFileSync(process.execPath, [join(here, 'smoke', f)], { env: { ...process.env, BOARD_JS: js }, maxBuffer: 64e6, timeout: 600000 }).toString();
    assert.match(out, /^errs 0$/m, out.slice(-1500));
    for (const k of ['bad', 'missing']) { const m = out.match(new RegExp(`^${k} (.*)$`, 'm')); if (m) assert.equal(m[1], 'none', `${k}: ${m[1]}`); }
  });
}
