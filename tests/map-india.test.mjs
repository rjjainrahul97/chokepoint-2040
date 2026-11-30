import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAP } from '../src/map-data.js';

// India's external boundary must follow the Government of India's official depiction (Survey of India;
// Criminal Law Amendment Act 1961, s.2(2)). These are the map-pixel positions of places India's map includes,
// computed with the generator's projection (tools/make-map.mjs).
const INSIDE_INDIA = { Gilgit: [694.4, 155.9], Muzaffarabad: [693.3, 160.9], 'Aksai Chin': [708.3, 158.2], Leh: [704.3, 161.6], Itanagar: [752.1, 184.6], Delhi: [707, 179.7] };

// Even-odd point-in-path for the generator's M/L/Z paths.
function inside(d, [x, y]) {
  let hit = false;
  for (const ring of d.split('M').filter(Boolean)) {
    const pts = ring.replace(/Z/g, '').split('L').map((p) => p.split(',').map(Number));
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
  }
  return hit;
}

test('map: India is drawn with its official boundary (J&K and Ladakh in full, Arunachal Pradesh)', () => {
  for (const [place, p] of Object.entries(INSIDE_INDIA)) {
    assert.ok(inside(MAP.countries.india, p), `${place} must be inside India`);
    assert.ok(!inside(MAP.countries.china, p), `${place} must not be drawn as China`);
  }
});

test('map: every public route ships the same India-view map file', () => {
  const main = readFileSync(new URL('../src/map-data.js', import.meta.url), 'utf8');
  assert.match(main, /India point of view/);
  for (const r of ['legacy-2040', 'review-2035', 'review-v12', 'review-v13'])
    assert.equal(readFileSync(new URL(`../${r}/src/map-data.js`, import.meta.url), 'utf8'), main, `${r} map differs`);
});
