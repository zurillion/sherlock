// What grows and what stands in the open air of Leatherhead, in one list: the model gives it a body
// (solids.mjs) and the pictures draw it (art/country.mjs), so that what one sees in a place is in
// its place from all the others. Points are in the big plan, heights and radii in metres.
import { BRIDGE, PLANKS } from './bridge.mjs';
import { AROUND, CLEARING, EYES, HEDGE, HOUSES, PATHS, POOL, ROADS, SPOTS, WATER, distance, flows, ground, place, trail } from './leatherhead.mjs';

function dice(seed) { let x = seed; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

/** Trees and bushes that somebody chose: each belongs to a place, and is how one knows it. */
export const SPECIMENS = [
  { kind: 'araucaria', name: 'araucaria', at: [-53.2, -14.6], h: 7.6, r: 2.5 }, { kind: 'cedar', name: 'cedro del Libano', at: [-18, -26.6], h: 11, r: 4.4 }, { kind: 'sequoia', name: 'sequoia gigante', at: [-66.5, -38], h: 15, r: 2.3 },
  { kind: 'beech', name: 'faggio rosso', at: [-20.6, -62], h: 11, r: 3.7 }, { kind: 'weeping', name: 'salice piangente', at: [-27.4, -52.6], h: 7.4, r: 3.1 },
  { kind: 'yew', name: 'tasso potato', at: [-46.8, -23.4], h: 3.3, r: .95 }, { kind: 'yew', name: 'tasso potato', at: [-37.2, -23.4], h: 3.3, r: .95 },
  { kind: 'pollard', name: 'salice capitozzato', at: [-25.6, -87.2], h: 4.4, r: 1.5 }, { kind: 'pollard', name: 'salice capitozzato', at: [-20.4, -88.9], h: 4.6, r: 1.6 }, { kind: 'pollard', name: 'salice capitozzato', at: [-31.4, -94.2], h: 4.4, r: 1.5 },
  { kind: 'apple', name: 'melo', at: [55.2, -8.6], h: 4.2, r: 1.8 }, { kind: 'apple', name: 'melo', at: [71.6, -13.4], h: 4.4, r: 1.9 },
  { kind: 'rhododendron', name: 'rododendro', at: [-56.8, -32.6], h: 2.2, r: 1.6 }, { kind: 'rhododendron', name: 'rododendro', at: [-63.6, -31.6], h: 2.4, r: 2 }, { kind: 'rhododendron', name: 'rododendro', at: [-55.6, -37.4], h: 2, r: 1.6 },
];
/** Furniture of the garden. `turn`: 0 looks to the north, and it turns anticlockwise. */
export const THINGS = {
  arch: { name: 'arco di rose', at: [-16.99, -18.51], turn: 46, size: [2.6, .7], h: 2.7 }, seat: { name: 'panchina di ghisa', at: [-22.4, -33.6], turn: -90, size: [1.7, .6], h: .95 }, sundial: { name: 'meridiana', at: [-35.4, -43.8], turn: 0, size: [.9, .9], h: 1.25 },
  hut: { name: 'capanno rustico', at: [-49.4, -45.6], turn: 118, size: [2.8, 2.8], h: 3.6 }, barrow: { name: 'carriola', at: [-9.6, -55.4], turn: 50, size: [.8, 1.6], h: .7 }, pots: { name: 'campane per il rabarbaro', at: [-7.4, -53.2], turn: 0, size: [1.6, 1], h: .7 }, leaves: { name: 'mucchio di foglie', at: [-8.4, -58.6], turn: 0, size: [2.2, 1.8], h: .7 },
  urnW: { name: 'vaso di pietra', at: [-44.9, -22.7], turn: 0, size: [.8, .8], h: 1.7 }, urnE: { name: 'vaso di pietra', at: [-39.1, -22.7], turn: 0, size: [.8, .8], h: 1.7 },
  pump: { name: 'pompa', at: [11.1, -46.1], turn: 180, size: [.9, 1], h: 1.5 }, butt: { name: 'botte dell’acqua', at: [14.95, -45.4], turn: 0, size: [.7, .7], h: 1 }, privy: { name: 'gabinetto', at: [15.4, -48.85], turn: 90, size: [1.2, 1.4], h: 2.3 }, coal: { name: 'carbone', at: [19.3, -45.2], turn: 0, size: [1.3, 1.6], h: .8 },
  linen: { name: 'bucato steso', at: [17.7, -46.9], turn: 90, size: [4.6, .2], h: 2 },
  bath: { name: 'tinozza di zinco', at: [9.9, -45.17], turn: 180, size: [.7, .26], h: 1.75 },
  hives: { name: 'alveari di paglia', at: [59.9, -20.4], turn: 0, size: [1.8, .6], h: 1.2 }, bench: { name: 'panca', at: [68.3, -25.75], turn: -22, size: [1.4, .4], h: .5 },
};
/** Beds of flowers and tall borders: round ones, [x, y, radius], and strips, from one point to the other, as wide as `w`. */
export const BEDS = [
  { kind: 'roses', at: [-26.2, -21.8], r: 1.5 }, { kind: 'roses', at: [-35.4, -43.8], r: 1.9 }, { kind: 'border', a: [-37.4, -25.4], b: [-35.2, -25.4], w: .9 }, { kind: 'border', a: [-50.6, -27.4], b: [-46.4, -27.4], w: .9 },
  { kind: 'cottage', a: [56.9, -4.8], b: [57.6, -9.6], w: 1 }, { kind: 'cottage', a: [62.3, -22.9], b: [63, -23.2], w: .7 }, { kind: 'cottage', a: [66.3, -24.6], b: [67.3, -25], w: .7 }, { kind: 'cottage', a: [48, -3.4], b: [56.2, -3.4], w: 1 },
];
/** Rushes and yellow flags along the banks: along which stream (or the pool), between which points of it, on which side. */
export const RUSHES = [{ pool: true, from: 200, to: 340 }, { flow: 1, from: .3, to: .86, side: 1 }, { flow: 0, from: .62, to: .78, side: -1 }, { flow: 0, from: .36, to: .5, side: 1 }, { flow: 2, from: .04, to: .2, side: 1 }];

/** Views that the garden was laid out for: no tree of the wood stands in them. */
const CLEAR = [[EYES[83].at, [-31, -30]], [EYES[78].at, [-56, -66]], [EYES[80].at, [-15, -72]], [EYES[85].at, [-20.5, -11.5]]];
/** Trees where nothing else is: off the paths, the houses, the water, and out of the way of the eyes. */
export function wood() {
  const r = dice(1889), paths = PATHS.map(trail), views = Object.entries(EYES).filter(([, e]) => e.to && !e.in).map(([, e]) => [e.at, e.to]), done = [], out = []; views.push([EYES[92].at, [54, -26]], [EYES[92].at, [69, -20]], [EYES[62].at, [-31, -28]], [EYES[62].at, [-53, -28]]);
  const zones = [[-92, -96, -6, -5, 150, 4.6], [-60, -112, 60, -92, 40, 5], [6, -100, 88, -62, 60, 6], [33, -56, 88, -13, 32, 6.5], [-88, 26, -28, 58, 22, 7], [22, 26, 88, 54, 26, 7], [-88, 92, 88, 102, 24, 6]];
  for (const [x0, y0, x1, y1, n, gap] of zones) for (let k = 0, put = 0; k < n * 14 && put < n; k++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (y < -103 || done.some(q => Math.hypot(q[0] - x, q[1] - y) < gap) || paths.some(p => distance([x, y], p) < 2.4) || flows.some(s => distance([x, y], s.line) < s.w / 2 + 1.6) || Math.hypot((x - POOL.at[0]) / POOL.r[0], (y - POOL.at[1]) / POOL.r[1]) < 1.7) continue;
    if (Object.entries(HOUSES).some(([key]) => { const c = place(key)([1, -6]); return Math.hypot(x - c[0], y - c[1]) < (key === 'brown' ? 15.5 : 12); }) || ROADS.some(q => distance([x, y], q.line) < q.w / 2 + 2.5) || x > HEDGE.rect[0] - 1.5 && x < 20 && y > -66 && y < 2 || AROUND.some(q => x > q.rect[0] - 3 && x < q.rect[2] + 3 && y > q.rect[1] - 3 && y < q.rect[3] + 3) || views.some(v => distance([x, y], v) < 3.2) || Object.values(SPOTS).some(s => Math.hypot(s[0] - x, s[1] - y) < 3.4) || (x > -57 && x < -29 && y > -22)) continue;
    done.push([x, y]); put++; const kind = r(), s = .8 + r() * .5, t = r(), tree = kind < .24 ? { kind: 'fir', h: 8 * s, r: 2.1 * s } : kind < .4 ? { kind: 'bush', h: 1.6 * s, r: 1.1 * s } : { kind: 'tree', h: 6.4 * s, r: 2.4 * s };
    // None over the dead woman and the gun by the bridge, and none on top of a tree or a thing of the garden.
    if (Math.hypot(x - CLEARING[0], y - CLEARING[1]) < 7 || CLEAR.some(v => distance([x, y], v) < tree.r + .4) || SPECIMENS.some(q => Math.hypot(q.at[0] - x, q.at[1] - y) < q.r + tree.r * .8) || Object.values(THINGS).some(q => Math.hypot(q.at[0] - x, q.at[1] - y) < 2.6) || BEDS.some(b => distance([x, y], b.at ? [b.at, b.at] : [b.a, b.b]) < (b.r ?? b.w) + 1.4)) continue;
    out.push({ ...tree, at: [x, y], s, t });
  }
  return out;
}
/** All that is alive and tall, once. */
let all; export const plants = () => all ??= [...SPECIMENS.map((p, i) => ({ s: 1, t: (i * .37) % 1, ...p })), ...wood()];
/** Every flower and every tuft of rushes: its kind, where it is, a number of its own, and how tall it may be. */
let bloom; export const flowers = () => bloom ??= [...beds(), ...rushes()];
function beds() {
  const r = dice(103), out = [], put = (kind, x, y, t, h) => out.push({ kind, at: [x, y], t, h }); for (const b of BEDS) {
    if (b.r) { for (const [n, q] of b.kind === 'roses' && b.at[0] === THINGS.sundial.at[0] ? [[9, .74]] : [[1, 0], [7, .68]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .4; put('rose', b.at[0] + Math.cos(a) * q * b.r, b.at[1] + Math.sin(a) * q * b.r, r(), 1.8); } continue; }
    const L = Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]), n = Math.round(L / .55); for (let i = 0; i <= n; i++) put(b.kind === 'border' ? 'border' : i % 3 === 1 ? 'hollyhock' : 'lavender', b.a[0] + (b.b[0] - b.a[0]) * i / n, b.a[1] + (b.b[1] - b.a[1]) * i / n, r(), 2.2);
  } return out;
}
function rushes() {
  const r = dice(105), out = [], bank = (x, y, u, v) => { for (let e = 0; e < 3.5; e += .15) { const p = [x + u * e, y + v * e]; if (ground(...p) > WATER - .12) return p; } return null; }, from = [];
  for (const q of RUSHES) {
    if (q.pool) { for (let a = q.from; a < q.to; a += 7) from.push([...POOL.at, Math.cos(a / 57.3), Math.sin(a / 57.3), 2.2]); continue; }
    const f = flows[q.flow].line, n = f.length - 1; for (let t = q.from; t < q.to; t += .6 / n) { const i = Math.min(n - 1, Math.floor(t * n)), k = t * n - i, a = f[i], b = f[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); from.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, -(b[1] - a[1]) / d * q.side, (b[0] - a[0]) / d * q.side, .6]); }
  }
  for (const [x, y, u, v, e] of from) { if (r() < .24) continue; const p = bank(x + u * e, y + v * e, u, v); if (p && Math.abs(p[0] - PLANKS.x) > 1.4 && !(p[0] > BRIDGE.x0 - 1 && p[0] < BRIDGE.x1 + 1 && Math.abs(p[1] - BRIDGE.y) < 2.6)) out.push({ kind: 'rush', at: [p[0] - u * .12, p[1] - v * .12], t: r(), h: 1.7 }); }
  return out;
}
