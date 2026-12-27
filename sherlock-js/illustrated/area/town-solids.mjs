// The streets of London made solid, for the models: the ground, the houses around, the walls, the
// railings, the lamps and the trees that a plan of area/ lists, each piece where its picture has it.
import { Body } from './solids.mjs';

const GLASS = '#5f7480', IRON = '#2f3038', COPE = '#d8ccaa', rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const shade = (a, t, b = '#000000') => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const COLOR = { road: '#8a7f70', flags: '#bdb29a', setts: '#7f776c', earth: '#96855f', gravel: '#c4ad7e', grass: '#7f8f4e', bricks: '#a87a5a', planks: '#8a6b48', water: '#55706e', cinders: '#5d5550' };

/** A builder in the frame of an area. */
export const builder = (out, T) => (layer, who, z = 0) => new Body(out, { layer, who, put: T, z });
/** Windows drawn on a side of a block, in rows of [sill, high]: signs, for scale. Two in three are dark. */
export function panes(b, side, [x0, y0, x1, y1], rows, { step = 2.8, w = 1.1, n } = {}) {
  const X = side === 'S' || side === 'N', L = X ? x1 - x0 : y1 - y0, N = n ?? Math.max(1, Math.round(L / step)), e = .02, P = (u, z) => ({ S: [x0 + u, y0 - e, z], N: [x1 - u, y1 + e, z], E: [x1 + e, y0 + u, z], W: [x0 - e, y1 - u, z] })[side];
  for (let i = 0; i < N; i++) for (const [z, h] of rows) { const c = L * (i + .5) / N, k = Math.min(w, L / N - .4) / 2, p = [P(c - k, z), P(c + k, z), P(c + k, z + h), P(c - k, z + h)]; b.face(p, GLASS, { kind: (i * 5 + Math.round(z * 2) + Math.round(Math.abs(x0 * 3 + y0))) % 3 ? 'glass' : 'lit' }).loop(...p); }
}
const ROWS = low => [[1, 1.8], [3.9, 2.1], [6.9, 1.7], [9.4, 1.2], [12, 1.4], [15, 1.4]].filter(([z, h]) => z + h < low - .1);
const OTHER = { S: 'N', N: 'S', E: 'W', W: 'E' };
/** A house of the street: a box with its rows of windows, a parapet, a stack. */
export function blockOf(b, { rect: [x0, y0, x1, y1], side = 'S', low, body, rows, roof, stacks, shop, bays, blind, parapet = .8 }) {
  const z = low + (roof ? 0 : parapet); b.box([x0, y0, -.2], [x1, y1, z], { w: body, e: body, s: body, n: body, top: '#6b6f7a' }); if (!roof) b.box([x0 - .06, y0 - .06, z], [x1 + .06, y1 + .06, z + .12], COPE, { edge: false }); else b.roof({ rect: [x0, y0, x1, y1], low, ...roof }, roof.color ?? '#5a5c66', body);
  if (!blind) for (const s of [side, OTHER[side]]) panes(b, s, [x0, y0, x1, y1], (rows ?? ROWS(low)).filter(q => !(shop && s === side && q[0] < 2)), { n: bays });
  if (shop) { const X = side === 'S' || side === 'N', c = shop.color ?? '#2f4a3a', e = .12, q = { S: [[x0 + .1, y0 - e, 0], [x1 - .1, y0, 3.2]], N: [[x0 + .1, y1, 0], [x1 - .1, y1 + e, 3.2]], E: [[x1, y0 + .1, 0], [x1 + e, y1 - .1, 3.2]], W: [[x0 - e, y0 + .1, 0], [x0, y1 - .1, 3.2]] }[side]; b.box(...q, c, { edge: true }); void X; panes(b, side, [x0 - (side === 'W' ? e : 0), y0 - (side === 'S' ? e : 0), x1 + (side === 'E' ? e : 0), y1 + (side === 'N' ? e : 0)], [[.7, 1.8]], { step: 2, w: 1.6 }); }
  for (const c of stacks ?? [side === 'S' || side === 'N' ? [x0 + .2, (y0 + y1) / 2 - .8, .7, 1.6, low + 2.6] : [(x0 + x1) / 2 - .8, y0 + .2, 1.6, .7, low + 2.6]]) b.stack(c, low - .3, 99, '#9c6a4a');
}
export const wallOf = (b, { a, b: c, h, z = .1, t = .25, color = '#a0684c', cope = COPE, rails, lift = 0 }) => {
  const X = a[1] === c[1], e = t / 2, p = X ? [Math.min(a[0], c[0]), a[1] - e] : [a[0] - e, Math.min(a[1], c[1])], q = X ? [Math.max(a[0], c[0]), a[1] + e] : [a[0] + e, Math.max(a[1], c[1])]; b.box([...p, z - .3 + lift], [...q, z + h], color).box([p[0] - .04, p[1] - .04, z + h], [q[0] + .04, q[1] + .04, z + h + .08], cope, { edge: false }); if (rails) railOf(b, { a, b: c, h: rails, z: z + h + .08 });
};
export const railOf = (b, { a: [x0, y0], b: [x1, y1], h = 1.1, z = .14, step = .3, color = IRON }) => {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / step)), at = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u], w = .02; for (let i = 0; i <= n; i++) { const [x, y] = at(i / n); b.box([x - w, y - w, z], [x + w, y + w, z + h], color, { edge: false }); }
  for (const k of [.12, h - .1]) b.face([[x0, y0, z + k], [x1, y1, z + k], [x1, y1, z + k + .05], [x0, y0, z + k + .05]], color);
};
/** A round thing on its own axis: [half width, high] from the foot up. */
export function round(b, [x, y, z], profile, c, n = 12, o = {}) { const ring = ([r, h]) => Array.from({ length: n }, (_, i) => [x + Math.cos(i * 2 * Math.PI / n) * r, y + Math.sin(i * 2 * Math.PI / n) * r, z + h]); for (let i = 0; i + 1 < profile.length; i++) { const p = ring(profile[i]), q = ring(profile[i + 1]); for (let k = 0; k < n; k++) b.face([p[k], p[(k + 1) % n], q[(k + 1) % n], q[k]], c, o); } b.face(ring(profile.at(-1)), c, o); }
/** A block that narrows to its top by `inset` on every side: a mansard, a spire, an obelisk. */
export function tapered(b, [x0, y0, x1, y1], z0, z1, inset, c) { const i = Math.min(inset, (x1 - x0) / 2 - .02, (y1 - y0) / 2 - .02), p = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], q = [[x0 + i, y0 + i, z1], [x1 - i, y0 + i, z1], [x1 - i, y1 - i, z1], [x0 + i, y1 - i, z1]]; for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; b.face([p[k], p[j], q[j], q[k]], c).line(p[k], q[k]); } return b.face(q, c).loop(...q); }
/** A round-headed doorway on a front that looks south, drawn before it. */
export function arched(b, { at: [x, y], half, spring, deep = .4, frame = COPE, dark = '#2a201c' }) { const o = r => [[x - r, y, 0], [x + r, y, 0], ...Array.from({ length: 13 }, (_, i) => { const a = i * Math.PI / 12; return [x + Math.cos(a) * r, y, spring + Math.sin(a) * r]; })]; b.box([x - half - 1, y, 0], [x + half + 1, y + deep, spring + half + .9], frame); b.face(o(half).map(([u, v, z]) => [u, v - .02, z]), dark).loop(...o(half).map(([u, v, z]) => [u, v - .03, z])); return b; }
export const lampOf = (b, [x, y], z = .14) => { round(b, [x, y, z], [[.13, 0], [.13, .5], [.05, .6], [.045, 3]], IRON, 8); b.box([x - .16, y - .16, z + 3.05], [x + .16, y + .16, z + 3.55], '#f3dc9a', { kind: 'lit' }); b.box([x - .2, y - .2, z + 3.55], [x + .2, y + .2, z + 3.7], IRON, { edge: false }); };
export const treeOf = (b, [x, y, h]) => { round(b, [x, y, 0], [[.16, 0], [.12, h * .45]], '#6d5238', 7); for (const [dx, dy, z, r] of [[-.12, .05, .52, .2], [.13, -.06, .56, .2], [0, 0, .76, .23]]) round(b, [x + dx * h, y + dy * h, h * (z - r)], [[r * .3 * h, 0], [r * .85 * h, r * .45 * h], [r * h, r * h], [r * .8 * h, r * 1.5 * h], [r * .3 * h, r * 1.95 * h]], shade('#7f8f4e', dx ? .12 : 0), 9); };

/** Everything that a plan lists. What is higher than the road goes over what is lower. */
export function town(out, { T, GROUNDS = [], BLOCKS = [], WALLS = [], RAILS = [], LAMPS = [], TREES = [] }) {
  const on = builder(out, T); GROUNDS.forEach((g, i) => { const e = g.rail ? .02 : 0, [x0, y0, x1, y1] = [g.rect[0] + e, g.rect[1], g.rect[2] - e, g.rect[3]]; on('land', g.who).box([x0, y0, (g.z ?? 0) - .4 - i * .001], [x1, y1, (g.z ?? 0) + i * .003], g.color ?? COLOR[g.kind], { edge: false }); });
  for (const q of BLOCKS) blockOf(on(q.layer ?? 'town', q.name), q); for (const q of WALLS) wallOf(on('fence', q.name ?? 'muri'), q); for (const q of RAILS) railOf(on('fence', q.name ?? 'inferriate'), q); for (const q of LAMPS) lampOf(on('fence', 'lampioni'), q); for (const q of TREES) treeOf(on('trees', 'alberi'), q); return on;
}
