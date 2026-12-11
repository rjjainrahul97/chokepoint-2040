// Builds board/index.html, the one-file Chokepoint board game, from board/src/template.html, the v3 engine (../v3/)
// and the India-point-of-view map in ../src/map-data.js (Natural Earth, public domain). Usage: node board/build.mjs [out.html]
import { SIM_JS } from './bundle-sim.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const { MAP } = await import(new URL('../src/map-data.js', import.meta.url));
const COL = { India: '#e9ba7c', UAE: '#8ccfb5', EU: '#9db4ff', Indonesia: '#f29e8e', Australia: '#d7c56b', US: '#8cbcca', China: '#c99ad6' };
const SHAPES = { India: ['india'], UAE: ['uae'], EU: ['germany', 'france'], Indonesia: ['indonesia'], Australia: ['australia'], US: ['usa'], China: ['china'] };
const countries = Object.entries(SHAPES).map(([n, ids]) => ids.map((id) => `<path class="ctry" d="${MAP.countries[id]}" fill="${COL[n]}"><title>${n}</title></path>`).join('')).join('');
const C = MAP.centres;
const AT = { Americas: C.usa, Europe: [515, 115], Gulf: C.uae, SouthAsia: C.india, EastAsia: C.china, SEAsia: C.indonesia, Oceania: C.australia };
const board = `<svg id="board" viewBox="0 0 1000 470" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-label="World board">
<defs><radialGradient id="glow" cx="50%" cy="45%" r="65%"><stop offset="0" stop-color="#123039"/><stop offset="1" stop-color="#081319"/></radialGradient>
<marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs>
<rect x="-400" y="-200" width="1800" height="870" fill="url(#glow)"/>
<g class="grat">${[60,120,180,240,300,360,420].map((y) => `<path d="M-400,${y}H1400"/>`).join('')}</g>
<path d="${MAP.land}" class="land"/>${countries}
<g id="dyn"></g></svg>`;
const html = readFileSync(new URL('./src/template.html', import.meta.url), 'utf8').replace('%BOARD%', board).replace('%AT%', JSON.stringify(AT)).replace('%COL%', JSON.stringify(COL)).replace('%SIM%', () => SIM_JS);
const out = process.argv[2] || new URL('./index.html', import.meta.url); writeFileSync(out, html);
console.log('ok', html.length);
