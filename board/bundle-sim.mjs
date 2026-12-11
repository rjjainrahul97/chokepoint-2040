// Bundles the v3.2.4 rules engine from ../v3/ (the canonical copy, not a fork) into one block-scoped function for the
// single-file board. Three edits: imports/exports are stripped, any of the 7 countries may be human (v3 keeps
// the US and China as bots), and the Energy race pushes world energy demand x2.0, not x1.5 (balance fix 5, 11 Dec 2026). Each edit throws if v3/ changes so that it no longer applies.
import { readFileSync } from 'node:fs';
const ORDER = ['data', 'world', 'research', 'pacts', 'engine', 'bots', 'news'];
const NAMES = new Set();
let seenSum = false;
const body = ORDER.map((f) => {
  let s = readFileSync(new URL(`../v3/${f}.js`, import.meta.url), 'utf8');
  s = s.replace(/^import[\s\S]*?;\s*$/gm, '').replace(/^export \{[^}]*\};?\s*$/gm, '');
  s = s.replace(/^export (const|function|let) ([A-Za-z_0-9]+)/gm, (m, k, n) => { NAMES.add(n); return `${k} ${n}`; });
  s = s.replace(/^const sum = \(a\) => a\.reduce\(\(x, y\) => x \+ y, 0\);$/m, () => { if (seenSum) return ''; seenSum = true; return 'const sum = (a) => a.reduce((x, y) => x + y, 0);'; });
  return `// ---- ${f}.js ----\n${s}`;
}).join('\n');
const patched = body.replace("seats[n] === 'human' && !BOT_ONLY.includes(n) ? 'human' : 'bot'", "seats[n] === 'human' ? 'human' : 'bot'");
if (patched === body) throw new Error('seat patch not applied');
const raced = patched.replace("race: { label: 'Energy race', rowMult: 1.5, note: 'The rest of the world chases energy 50% harder. Importers feel it first.' }",
  "race: { label: 'Energy race', rowMult: 2.0, note: 'The rest of the world chases energy twice as hard. Importers feel it first.' }");
if (raced === patched) throw new Error('race patch not applied');
export const SIM_JS = `const SIM = (() => {\n${raced}\nreturn { ${[...NAMES].join(', ')}, proposable };\n})();`;
