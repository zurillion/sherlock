// Aldersgate Street with the front of its station, and the platforms behind and below it, drawn from the
// plan of area/aldersgate.mjs: the sources are in ACCURATEZZA-STORICA.md.
import * as plan from '../area/aldersgate.mjs';
import { OUTSIDE } from './interior.mjs';
import { NOW, hue } from './light.mjs';
import { platformScene, shed, globe, clock, hangingSign, bench, machine, barrow, bookstall } from './railway.mjs';
import { INK, PAVE, Town, WOODS, arc, ashlar, box2, bricks, dark, hole, leaf, paint, pane, ring, terrace, tiers, townScene } from './town.mjs';

const { BLOCKS, CANOPY, GROUNDS, HOTEL, HOUSES, IN, LAMPS, RAILWAY: R, STREET, TURN, view } = plan, H = HOUSES[IN], STONE = '#e2d6b4', BRICK = '#cdb383', IRON = '#2c3a36', W = STREET;
/** Where they stand: on the pavement over the way, and by the trains. */
export const STAND = {
  14: { holmes: [5.7, -12.6], watson: [7.1, -13.1, true], lestrade: [7.5, -11.7, true], tricia: [9.4, -11.7, true] },
  16: { holmes: [21.7, 29], watson: [22.7, 28.4], lestrade: [23.5, 30.2, true], tricia: [21.4, 34.4] },
  17: { holmes: [11.4, 41.4], watson: [10.3, 42], lestrade: [9.4, 40.2, true], tricia: [11.9, 36] },
};
const lamps = (T, x, from, ys, z = R.z + 3.4) => { for (const y of ys) globe(T, [x, y, z], from(y)); };
/** What stands on the platforms, seen from either. */
function things(T) {
  const wall = R.x[1], up = R.z; lamps(T, wall - 1.5, y => [wall, y, up + 3.75], [17.8, 28.8, 37.6, 46.4, 55.2, 64, 72.8, 81.6]); lamps(T, .9, y => [0, y, up + 3.75], [20, 37.6, 55.2, 72.8]);
  lamps(T, 10.9, y => [10.9, y, up + 9], [26, 35, 53, 62, 71, 80]);
  bench(T, wall - .02, [35.4, 37.4], 1); bench(T, wall - .02, [61, 63], 1); machine(T, [wall - .02, 33.6], 1, { text: 'CHOCOLATE' }); bookstall(T, wall - .02, [42, 45.4], 1); clock(T, [21.8, 40, up + 3.3], [wall, 0]);
  barrow(T, [10.6, 31]); hangingSign(T, [21.9, 50], up + 2.7, 'WAITING ROOM', up + 6);
}
const scene = (id, title) => platformScene(id, title, plan, { bed: R.beds[1], people: STAND[id], things });
export const aldersgate1 = scene(16, 'Aldersgate station, platform one'), aldersgate2 = scene(17, 'Aldersgate station, platform two');
/** What one sees of the trains from the door of the hall. */
OUTSIDE.of.aldersgate = (s, { night }) => { const keep = s.glows; s.frame([0, 0, 0], TURN, () => { const T = new Town(s, { night, sun: [.12, -.1, .98], seed: 6, air: '#e0cc9a', haze: 95 }); if (Math.cos(s.camera.yaw / 57.3) > 0) shed(T, R, { things }); T.paint(); }); s.glows = keep; };

// ------------------------------------------------------------------ the street
const blocks = (p, x, z0, z1, v, side) => { const l = []; for (let z = z0, i = 0; z + .3 < z1; z += .32, i++) { const w = i % 2 ? .34 : .54; l.push(box2(side < 0 ? x : side > 0 ? x - w : x - w / 2, z, w, .3)); } p.polys(l, { fill: v.c(STONE), stroke: v.ink, sw: .7 }); };
/** Through the open arch: the hall with its lamp, and the light of the trains at the end. */
function inwards(p, c, w, h, v) { const C = q => v.c(q), r = w / 2, o = hole(c, 0, w, h, 'round'); p.poly(hole(c, 0, w, h, 'round', .22).map(([x, z]) => [x, Math.max(0, z)]), { fill: C(STONE), stroke: v.ink, sw: 1 }).poly(o, { fill: v.night ? '#c98a44' : C('#6b543c'), stroke: v.ink, sw: 1.1 }); p.rect(c - r * .42, .1, r * .84, h * .72, { fill: v.night ? '#ffd88a' : C('#cdbd90'), stroke: v.ink, sw: .8 }).poly([[c - r, 0], [c + r, 0], [c + r * .42, .1], [c - r * .42, .1]], { fill: v.night ? '#8a5a30' : C('#8d7a5a'), stroke: v.ink, sw: .7 }); for (const m of [-1, 1]) { const f = [[c + m * r, 0], [c + m * r, h], [c + m * r * .74, h - .08], [c + m * r * .74, .05]]; p.poly(f, { fill: C('#4a5a3a'), stroke: v.ink, sw: .9 }); } p.shift(0, 0, .01).lines([[[c - r, h + .02], [c + r, h + .02]]], { sw: 2.4, stroke: C('#4a5a3a') }); }
/** The station of 1865: three floors in the Italian manner, a low wing, a cornice on brackets. */
function station(T) {
  const f0 = H.floors[0], up = [H.floors[1], H.floors[2]], low = H.roofs[0].low, wall = tiers([[.5, paint(dark(STONE, .28))], [4.45, ashlar(STONE, { deep: true })], [Infinity, bricks(BRICK, { soot: .12 })]]), side = tiers([[4.45, paint(dark(STONE, .1))], [Infinity, bricks(dark(BRICK, .06))]]);
  T.house({ name: 'station', at: H.at, rect: H.roofs[0].rect, z: H.z, base: PAVE - H.z, low, roof: { flat: H.roofs[0].flat }, wall: side, sides: { S: wall }, cope: STONE, stacks: H.chimneys.map(c => c.slice(0, 5)), brick: '#b08a56', seed: 5, reach: { S: .7 },
    more: m => { const q = paint(STONE), u = paint(dark(STONE, .4)); m.box([-.08, -.16, 4.42], [17.48, .02, 4.98], q, q, u); m.box([-.05, -.08, 8.12], [17.45, .02, 8.3], q, q, u); m.box([-.5, -.62, low - .16], [17.5, .02, low + .14], q, q, u); },
    fronts: { S: (p, v) => { const C = q => v.c(q); for (const w of f0.windows) if (w.y === 0 && w.x < 17) pane(p, w.x, w.sill, w.w, w.top - w.sill - w.w / 2, v, { head: 'round', trim: STONE, frame: '#5a3a26', lit: true, curtain: null, rows: 3 }); const d = f0.doors[0]; inwards(p, d.x, d.w, d.top - d.w / 2, v);
      up.forEach((f, n) => f.windows.filter(w => w.y === 0).forEach((w, i) => pane(p, w.x, f.z + w.sill, w.w, w.top - w.sill - w.w * .16, v, { head: 'segment', trim: STONE, frame: '#f1e8d0', lit: (i * 3 + n) % 5 === 1, blind: [.3, 0, .45, .2][(i + n * 2) % 4], hood: n ? undefined : STONE, rows: 2 })));
      for (const [x, m] of [[.02, -1], [5.8, 0], [11.6, 0], [17.38, 1]]) blocks(p, x, 4.8, low - .2, v, m); const l = []; for (let x = .34; x < 17.2; x += .74) l.push(box2(x, low - .62, .2, .46)); p.shift(0, 0, .12).polys(l, { fill: C(dark(STONE, .08)), stroke: v.ink, sw: .7 }); p.rect(0, low - .72, 17.4, .1, { fill: C(STONE), stroke: v.ink, sw: .7 });
      if (v.k > 5) p.shift(0, 0, .17).text('ALDERSGATE STREET STATION', 8.7, 4.55, .36, { 'text-anchor': 'middle', 'font-weight': 700, fill: C('#3a3038') }); } } });
  const [x0, , x1] = H.roofs[1].rect, z = H.roofs[1].low; T.house({ name: 'station wing', at: H.at, rect: [x0, 0, x1, 11], z: H.z, base: PAVE - H.z, low: z, roof: { flat: H.roofs[1].flat }, wall: side, sides: { S: tiers([[.5, paint(dark(STONE, .28))], [Infinity, ashlar(STONE, { deep: true })]]) }, cope: STONE, seed: 6, reach: { S: .4 }, more: m => m.box([x0, -.3, z - .12], [x1, .02, z + .1], paint(STONE), paint(STONE), paint(dark(STONE, .4))),
    fronts: { S: (p, v) => { for (const w of f0.windows) if (w.y === 0 && w.x > 17) pane(p, w.x, w.sill, w.w, w.top - w.sill - w.w * .16, v, { head: 'segment', trim: STONE, frame: '#5a3a26', lit: true, curtain: null, rows: 3 }); const d = f0.doors.find(q => q.x > 20); p.rect(d.x - d.w / 2 - .16, 0, d.w + .32, d.top + .2, { fill: v.c(STONE), stroke: v.ink, sw: .9 }); for (const m of [0, 1]) leaf(p, d.x - d.w / 2 + m * d.w / 2, 0, d.w / 2, d.top, v, { wood: '#4a5a3a', plain: true }); if (v.k > 5) p.shift(0, 0, .02).rect(19.6, 3.32, 3.9, .5, { fill: v.c('#1f2f4a'), stroke: v.ink, sw: 1 }).text('PARCELS OFFICE', 21.55, 3.46, .27, { 'text-anchor': 'middle', 'font-weight': 700, fill: v.c('#efe6cc') }); } } });
}
/** The canopy of 1865: a hipped roof of glass on slim columns, a valance with scallops, three globes. */
function canopy(T) {
  const { x: [a, b], out: d, low: z, posts } = CANOPY, Z = z + H.z, up = Z + .82; T.shade([[a, 0], [b, 0], [b, -d], [a, -d]], .3, PAVE + .004);
  for (const x of posts) T.add([x - .16, -d + .1, x + .16, -d + .42], [PAVE, Z - .3], s => s.turned([[.15, 0], [.15, .28], [.08, .38], [.06, 1.1], [.09, 1.16], [.055, 1.24], [.05, Z - .82], [.13, Z - .56], [.13, Z - .46]], [x, -d + .26, PAVE], T.tint([x, -d, 1])(IRON), { shine: .4 }), 'column');
  T.add([a - .05, -d - .06, b + .05, -.17], [Z - .34, up], s => {
    const C = T.tint([(a + b) / 2, -d, Z]), k = s.scale([(a + b) / 2, -d, Z]), glass = NOW.key === 'night' ? '#6d7fb8' : C(hue('#bccac2', '#6d7fb8')), i = 1.5, top = [[a + i, -.17, up], [b - i, -.17, up]], P = [[a, -.17, Z], [a, -d, Z], [b, -d, Z], [b, -.17, Z]]; if (s.camera.at[2] < Z) s.poly(P, { fill: C(dark('#8a9a92', .3)), stroke: INK, sw: .8 });
    for (const q of [[P[2], P[3], top[1]], [P[0], P[1], top[0]], [P[1], P[2], top[1], top[0]]]) s.poly(q, { fill: glass, stroke: C(IRON), sw: 1.2 }); const n = 18, l = Array.from({ length: n - 1 }, (_, j) => { const x = a + (b - a) * (j + 1) / n, t = Math.max(a + i, Math.min(b - i, x)), f = x < a + i ? (x - a) / i : x > b - i ? (b - x) / i : 1; return [[x, -d, Z], [t === x ? x : x, -d + (d - .17) * f, Z + .82 * f]]; }); for (const q of l) s.line(q, { stroke: C(IRON), sw: Math.max(.9, k * .03) });
    const lace = (p, u0, u1, end) => { p.rect(u0, Z - .14, u1 - u0, .2, { fill: C(IRON), stroke: INK, sw: .9 }); const m = Math.round((u1 - u0) / .24), g = (u1 - u0) / m, o = [[u0, Z - .14]]; for (let j = 0; j < m; j++) o.push(...arc(u0 + (j + .5) * g, Z - .18, g / 2, .15, 180, 360, 6)); o.push([u1, Z - .14]); p.poly(o, { fill: C(IRON), stroke: INK, sw: .8 }).polys(Array.from({ length: m }, (_, j) => ring(u0 + (j + .5) * g, Z - .2, .035, .035, 7)), { fill: C('#b9ab8c') }); if (!end && k > 14) p.text('METROPOLITAN RAILWAY', (u0 + u1) / 2, Z - .11, .17, { 'text-anchor': 'middle', 'font-weight': 700, fill: C('#e9c56a') }); };
    lace(s.plane([a, 0, 0], [0, -1, 0]), .17, d, true); lace(s.plane([0, -d, 0]), a, b);
  }, 'canopy');
  for (const x of posts.slice(0, 3).map((q, i) => (q + posts[i + 1]) / 2)) globe(T, [x, -d - .1, Z - .72], [x, -d - .1, Z - .3]);
}
function all(T) {
  T.sky({ smoke: 1.2 }); const G = GROUNDS.filter(g => !g.rail), put = g => { if (g.kerbs) T.pavement(g.rect, { kerbs: g.kerbs, z: g.z }); else T.ground(g.kind, g.rect, { z: g.z, run: g.run, color: g.color }); }; G.filter(g => !g.z).forEach(put); T.gutter([-80, W.kerb - .4, 92, W.kerb]).gutter([-80, W.far, 92, W.far + .4]); G.filter(g => g.z).forEach(put);
  station(T); canopy(T); terrace(T, { ...HOTEL, trim: '#e0d2ae', wood: WOODS[2], plain: false, head: 'segment', reach: { S: .5 }, front: (p, v, m, { a, w }) => { if (v.k > 5) p.shift(0, 0, .13).rect(a + w - 2.75, 3.44, 2.4, .66, { fill: v.c('#3a2420'), stroke: v.ink, sw: 1 }).text('HOTEL', a + w - 1.55, 3.61, .42, { 'text-anchor': 'middle', 'font-weight': 700, fill: v.c('#e9c56a') }); } });
  for (const [i, b] of BLOCKS.entries()) terrace(T, { ...b, lit: b.side === 'N' ? 23 : 7, wood: WOODS[(i * 5) % 6], plain: b.body < 'c', reach: { [b.side]: b.shop?.blind ? 1.1 : .5 } }); for (const [x, y] of LAMPS) T.lamp([x, y]);
}
export const aldersgateStreet = townScene(14, 'Aldersgate Street', view(14), { haze: 110 }, T => { all(T); T.cabs({ front: { at: [20.4, -4.7], heading: 0 }, back: { at: [13.8, -4.7], heading: 0 } }); T.people(STAND[14], { z: PAVE }); }, { warm: [620, 360], wet: 1 });
