// The plan of oldmill.mjs made solid, for the model on the screen: the road and its bridge, the stream
// that comes to the wheel, the mill with the house of the miller, the barn, the hedges and the trees.
import { SUN } from '../art/interior.mjs';
import * as plan from './oldmill.mjs';
import { BARN, BRIDGE, EYES, HEDGES, HOUSE, HOUSES, MILESTONE, MILL, PLANTS, POLES, SIGNPOST, STREAM, TROUGH, WHEEL, eye, places } from './oldmill.mjs';
import { TREES, pawns } from './solids.mjs';
import { panes, round, town } from './town-solids.mjs';

const TONE = () => '#b57a1e', BRICK = '#a5583c', BOARD = '#ded6c0', SLATE = '#6a7078', TILE = '#a5533a', OAK = '#7a5c3e', STONE = '#dcd3bb', GREEN = '#6c8242', EARTH = '#8f8a52', TAR = '#4a423c', WATER = '#6f9290';
/** A cylinder on its side, along y: the rim of the wheel, an axle. */
const drumY = (b, x, [y0, y1], z, r, c, n = 24) => { const p = y => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; }), a = p(y0), q = p(y1); for (let i = 0; i < n; i++) b.face([a[i], a[(i + 1) % n], q[(i + 1) % n], q[i]], c); b.face(a, c).face(q, c); };
function stream(on) {
  const b = on('land', 'rive'), { y: [s0, s1], z, slope, east, steep, x: [x0, x1] } = STREAM, V = -1.8, E = 7.8, [b0, b1] = BRIDGE.x;
  for (const [a, c, t] of [[x0, V, slope], [E, x1, east]]) b.face([[a, t, 0], [c, t, 0], [c, s0, z], [a, s0, z]], EARTH); for (const [a, c] of [[x0, MILL.rect[0]], [MILL.rect[2], b0], [b1, x1]]) b.face([[a, s1, z], [c, s1, z], [c, s1 + steep, 0], [a, s1 + steep, 0]], EARTH);
  for (const [u, w, t] of [[V, b0, slope], [E, b1, east]]) b.face([[u, t, 0], [u, BRIDGE.y[0], 0], [u, s0, z], [u, s0, z]].slice(0, 3), EARTH).face([[u, BRIDGE.y[0], 0], [w, BRIDGE.y[0], 0], [w, s0, z], [u, s0, z]], EARTH);
}
function bridge(on) {
  const b = on('land', 'ponticello'), { x: [x0, x1], y: [y0, y1], wall, thick, half, spring, crown } = BRIDGE, m = (STREAM.y[0] + STREAM.y[1]) / 2, z0 = STREAM.z - .4, n = 10, arc = Array.from({ length: n + 1 }, (_, i) => { const t = -1 + 2 * i / n; return [m + t * half, spring + (crown - spring) * Math.sqrt(1 - t * t)]; });
  for (const x of [x0, x1]) { b.face([[x, y0, z0], [x, m - half, z0], [x, m - half, wall], [x, y0, wall]], BRICK).face([[x, m + half, z0], [x, y1, z0], [x, y1, wall], [x, m + half, wall]], BRICK); for (let i = 0; i < n; i++) b.face([[x, ...arc[i]], [x, ...arc[i + 1]], [x, arc[i + 1][0], wall], [x, arc[i][0], wall]], BRICK); b.line(...arc.map(p => [x, ...p])); }
  for (let i = 0; i < n; i++) b.face([[x0, ...arc[i]], [x0, ...arc[i + 1]], [x1, ...arc[i + 1]], [x1, ...arc[i]]], '#7d4634'); for (const s of [-1, 1]) b.face([[x0, m + s * half, z0], [x1, m + s * half, z0], [x1, m + s * half, spring], [x0, m + s * half, spring]], '#7d4634');
  for (const x of [x0, x1 - thick]) { b.box([x, y0, 0], [x + thick, y1, wall], BRICK, { edge: false }).box([x - .06, y0 - .06, wall], [x + thick + .06, y1 + .06, wall + .14], STONE); for (const y of [y0 - .1, y1 - .5]) b.box([x - .1, y, 0], [x + thick + .1, y + .6, wall + .2], BRICK).box([x - .16, y - .06, wall + .2], [x + thick + .16, y + .66, wall + .34], STONE); }
}
function mill(on) {
  const b = on('town', 'mulino'), { rect: [x0, y0, x1, y1], base, brick, low, top, floors, south, east, hoist, door } = MILL; b.box([x0, y0, base], [x1, y1, brick], BRICK).box([x0 - .05, y0 - .05, brick], [x1 + .05, y1 + .05, low], BOARD).roof({ rect: [x0, y0, x1, y1], low, top, axis: 'x' }, SLATE, BOARD);
  const hole = (side, c, [z, h], w = 1.15) => panes(b, side, side === 'S' ? [c - .6, y0 - .06, c + .6, y0] : [x1, c - .6, x1 + .06, c + .6], [[z, h]], { n: 1, w: w + .4 }); for (const f of floors) { for (const c of south) hole('S', c, f); for (const c of east) hole('E', c, f); }
  b.box([x1, door - .7, 0], [x1 + .1, door + .7, 2.3], TAR).box([x1, door - .6, 4], [x1 + .12, door + .6, 6], TAR); const [h0, h1] = hoist.y, [z0, z1] = hoist.z; b.box([x1, h0, z0], [x1 + hoist.out, h1, z1], BOARD).face([[x1, h0 - .15, z1], [x1 + hoist.out + .15, h0 - .15, z1], [x1 + hoist.out + .15, (h0 + h1) / 2, z1 + .9], [x1, (h0 + h1) / 2, z1 + .9]], SLATE).face([[x1, h1 + .15, z1], [x1 + hoist.out + .15, h1 + .15, z1], [x1 + hoist.out + .15, (h0 + h1) / 2, z1 + .9], [x1, (h0 + h1) / 2, z1 + .9]], SLATE).face([[x1 + hoist.out, h0, z1], [x1 + hoist.out, h1, z1], [x1 + hoist.out, (h0 + h1) / 2, z1 + .9]], BOARD);
  { const [a, c, d, e] = HOUSE.rect, q = on('town', 'casa del mugnaio'); q.box([a, c, 0], [d, e, HOUSE.low], BRICK).roof({ rect: HOUSE.rect, low: HOUSE.low, top: HOUSE.top, axis: 'x' }, TILE, BRICK); panes(q, 'S', HOUSE.rect, [[1, 1.3], [3.3, 1.1]], { n: 3, w: 1 }); panes(q, 'N', HOUSE.rect, [[1, 1.3], [3.3, 1.1]], { n: 3, w: 1 }); for (const t of HOUSE.stacks) q.stack(t, HOUSE.low, 99, BRICK); }
  { const [a, c, d, e] = BARN.rect, q = on('town', 'granaio'); q.box([a, c, 0], [d, e, BARN.low], TAR).roof({ rect: BARN.rect, low: BARN.low, top: BARN.top, axis: 'x' }, TILE, TAR).box([-9, c - .06, 0], [-6.4, c, 2.7], '#6b5a48'); }
}
function wheel(on) {
  const b = on('fence', 'ruota del mulino'), { x, y: [y0, y1], z, r, paddles } = WHEEL; for (const y of [y0, y1 - .1]) { const n = 28, P = (k, i) => { const a = i * 2 * Math.PI / n; return [x + Math.cos(a) * k, y + .05, z + Math.sin(a) * k]; }; for (let i = 0; i < n; i++) b.face([P(r, i), P(r, i + 1), P(r - .32, i + 1), P(r - .32, i)], OAK).line(P(r, i), P(r, i + 1)); for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4, u = [Math.cos(a), Math.sin(a)], v = [-u[1] * .07, u[0] * .07]; b.face([[.1, 1], [r - .3, 1], [r - .3, -1], [.1, -1]].map(([k, m]) => [x + u[0] * k + v[0] * m, y + .05, z + u[1] * k + v[1] * m]), OAK); } }
  for (let i = 0; i < paddles; i++) { const a = i * 2 * Math.PI / paddles, P = k => [x + Math.cos(a) * k, z + Math.sin(a) * k], [p, q] = [P(r - .34), P(r + .06)]; b.face([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], '#8d6c4a'); } drumY(b, x, [y0 - .25, MILL.rect[1]], z, .16, '#4a3a2c', 10);
  const t = on('fence', 'canale di legno'), { x: [a, c], y: [d, e], z: [lo, hi], posts } = TROUGH; t.box([a, d, lo], [c, e, lo + .08], OAK).box([a, d, lo], [c, d + .07, hi], OAK).box([a, e - .07, lo], [c, e, hi], OAK).face([[a, d + .07, hi - .16], [c, d + .07, hi - .16], [c, e - .07, hi - .16], [a, e - .07, hi - .16]], WATER); for (const p of posts) for (const y of [d - .02, e - .14]) t.box([p, y, STREAM.z - .3], [p + .16, y + .16, lo], OAK, { edge: false });
}
function roadside(on) {
  HEDGES.forEach(({ rect: [x0, y0, x1, y1], h }) => on('tree', 'siepi').box([x0, y0, 0], [x1, y1, h], GREEN)); for (const p of PLANTS) TREES[p.kind](on('tree', 'alberi'), [...p.at, 0], p);
  const w = on('fence', 'pali del telegrafo'); for (const [x, y] of POLES) { round(w, [x, y, 0], [[.13, 0], [.09, 7.6]], OAK, 7); for (const z of [6.6, 7.15]) w.box([x - .7, y - .05, z], [x + .7, y + .05, z + .1], OAK, { edge: false }); } for (let i = 0; i + 1 < POLES.length; i++) for (const z of [6.75, 7.3]) for (const u of [-.6, .6]) { const [[x, a], [, c]] = [POLES[i], POLES[i + 1]], l = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return [x + u, a + (c - a) * t, z - 2.4 * t * (1 - t)]; }); w.line(...l); }
  const s = on('fence', 'palo indicatore'), [x, y] = SIGNPOST.at, H = SIGNPOST.high; round(s, [x, y, 0], [[.09, 0], [.09, .5], [.06, .55], [.055, H - .1], [.08, H - .05], [.02, H + .12]], STONE, 8); SIGNPOST.arms.forEach(({ to: [u, v] }, i) => { const z = H - .55 - i * .3; s.box([x + u * .05 - v * .03, y + v * .05 - u * .03, z], [x + u * 1.15 + v * .03, y + v * 1.15 + u * .03, z + .24], '#f2eddc'); });
  const k = on('fence', 'pietra miliare'), [a, c] = MILESTONE.at; k.face([[a - .22, c - .1, 0], [a, c - .26, 0], [a, c - .26, .82], [a - .22, c - .1, .82]], STONE).face([[a, c - .26, 0], [a + .22, c - .1, 0], [a + .22, c - .1, .82], [a, c - .26, .82]], STONE).box([a - .22, c - .1, 0], [a + .22, c + .1, .82], STONE).face([[a - .22, c - .1, .82], [a, c - .26, .82], [a + .22, c - .1, .82], [a + .22, c + .1, .95], [a - .22, c + .1, .95]], '#e9e2cd');
}
function outside(out) { const on = town(out, plan); stream(on); bridge(on); mill(on); wheel(on); roadside(on); }
export function solids() { const out = { faces: [], lines: [] }; outside(out); pawns(out, Object.values(places()), TONE); return out; }

export const OLDMILL = {
  key: 'oldmill', name: 'Old Mill Road', at: 'in Old Mill Road', title: 'Old Mill Road in un modellino: la strada di campagna, il ponticello e il vecchio mulino',
  houses: HOUSES, eyes: EYES, eye, all: places(), solids, tone: TONE, sun: SUN, shade: [[-4, 14, 0], 62], far: [40, 22], under: [],
  groups: [['Strada', [103]]], levels: [[2, 'Tutto']], boxes: { trees: 'Alberi e siepi', town: 'Mulino, casa e granaio' },
  views: { all: { text: 'Tutto', at: [-6, 14, 1], yaw: 205, pitch: 30, far: 62, level: 2 }, top: { text: 'Pianta', at: [-6, 14, 0], yaw: 0, pitch: 89.9, far: 74, level: 2 }, mill: { text: 'Mulino', at: [-13, 14, 3], yaw: 158, pitch: 14, far: 30, level: 2 }, bridge: { text: 'Ponticello', at: [2, 11, 0], yaw: 122, pitch: 16, far: 20, level: 2 } },
  signs: [{ text: 'Old Mill Road', at: [3, 34, 1] }, { text: 'Il vecchio mulino', at: [-14, 17, 13] }],
  notes: {
    0: 'Old Mill Road, in scala: un metro per un metro. Il gioco non dice che cosa c’è, solo che è una strada di campagna lontana dal paese: ci si arriva soltanto con il cab della polizia, in un’ora e mezza. Il mulino che le dà il nome, il ruscello e il ponte li abbiamo messi noi, sul modello di quelli del Surrey.',
    103: 'Qui Basil vende i piani segreti all’agente tedesco, il mercoledì pomeriggio. Quando arriva la polizia frusta i cavalli e scappa lungo la strada. Il gioco non dà uscite a questo luogo: chi scende dal cab resta a piedi.',
  },
};
