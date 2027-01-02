// Slater Street: the houses of the silk weavers near Brick Lane, each with a window under the roof as wide
// as the loom needs, the shop of a man who sells birds, and between two corners a court with a door at the
// end that one takes for a blind arch. The dark court, the ochre wall, the blue pointed door and the pale
// board with black writing are those of the picture of the first game. Everything stands where
// area/slater.mjs puts it: x to the east, y to the north. Sources in ACCURATEZZA-STORICA.md.
import { ARCADE, BIRDS, BLOCKS, CORNER, COURT, GROUNDS, HOUSES, LAMPS, SIGN, STREET, TURN, view } from '../area/slater.mjs';
import { gateway } from './facades.mjs';
import { OUTSIDE } from './interior.mjs';
import { NOW, hue } from './light.mjs';
import { INK, PAVE, WOODS, arc, box2, bricks, dark, dice, lantern, pane, ring, slates, terrace, tiers, Town, townScene } from './town.mjs';
import { brush } from './writing.mjs';

const H = HOUSES.den, OCHRE = '#bf9a4c', BLUE = '#3a6284', BLACK = '#34333b', WOOD = '#8a6238', D = COURT.deep;

// ------------------------------------------------------------------ birds
/** The front of a cage: a wooden box with wires, a perch, and who is in it. */
function wires(f, x, z, w, h, C, ink, k, tone) {
  f.rect(x, z, w, h, { fill: C(WOOD), stroke: ink, sw: .9 }).rect(x + w * .08, z + h * .1, w * .84, h * .78, { fill: C('#4a3a2c'), stroke: ink, sw: .6 }); const c = x + w * .5, b = z + h * .42, r = Math.min(w, h) * .13;
  if (tone) f.lines([[[x + w * .1, b - r * .9], [x + w * .9, b - r * .9]]], { stroke: C('#c9a468'), sw: Math.max(1, k * .012) }).poly([[c - r * 2.6, b - r * .9], [c - r * .7, b - r * .5], [c - r * .5, b + r * .3]], { fill: C(dark(tone, .3)), stroke: ink, sw: .5 }).poly(ring(c, b, r * 1.15, r * .85, 10), { fill: C(tone), stroke: ink, sw: .6 }).poly(ring(c + r, b + r * .95, r * .6, r * .55, 9), { fill: C(tone), stroke: ink, sw: .6 }).poly([[c + r * 1.5, b + r * 1.05], [c + r * 2.1, b + r * .85], [c + r * 1.5, b + r * .7]], { fill: C('#c98a3a') });
  const n = Math.max(4, Math.min(11, Math.round(w * k / 5))); f.lines(Array.from({ length: n - 1 }, (_, i) => [[x + w * (.08 + .84 * (i + 1) / n), z + h * .1], [x + w * (.08 + .84 * (i + 1) / n), z + h * .88]]), { stroke: C('#cfc4a4'), sw: .8 });
}
const TONES = ['#d9b84a', '#8a9a4a', '#b8653a', '#7a6a52', '#c9a83a', '#a8583a'];
/** A cage on a hook, in front of a wall that looks to the south; `z` is where it hangs from. */
function cage(T, [x, y, z], i = 0, { w = .36, d = .24, h = .4 } = {}) {
  T.add([x - w / 2, y - d / 2, x + w / 2, y + d / 2], [z - h - .12, z], s => { const C = T.tint([x, y, z]), p = [x, y, z], k = s.scale(p); s.line([[x, y, z], [x - .08, y, z - .12]], { sw: 1 }).line([[x, y, z], [x + .08, y, z - .12]], { sw: 1 }); s.box([x - w / 2, y - d / 2, z - h - .12], [w, d, h], C(WOOD), { hatch: false, faces: { front: (f, a, b) => wires(f, 0, 0, a, b, C, INK, k, TONES[i % 6]) } }); }, 'cage');
}
/** Hutches on the pavement, one on the other. */
function hutch(T, [x, y], n = 2) { for (let i = 0; i < n; i++) { const z = PAVE + i * .52; T.add([x - .45 + i * .06, y - .24, x + .45 - i * .06, y + .24], [z, z + .5], s => { const C = T.tint([x, y, z]), k = s.scale([x, y, z]); s.box([x - .45 + i * .06, y - .24, z], [.9 - i * .12, .48, .5], C(i ? '#7a5a38' : '#8a6238'), { hatch: false, faces: { front: (f, a, b) => { wires(f, .02, .02, a / 2 - .03, b - .04, C, INK, k, ['#e6dcc0', '#b8653a'][i % 2]); wires(f, a / 2 + .01, .02, a / 2 - .03, b - .04, C, INK, k, i ? '#e6dcc0' : null); } } }); }, 'hutch'); } }

// ------------------------------------------------------------------ the houses
/** The window of a weaver: as wide as the room, with small panes, just under the eaves. */
const loom = (p, v, { a, w }, i) => { pane(p, a + w / 2, 6.55, 3.5, 1.3, v, { trim: null, cols: 9, rows: 4, curtain: null, lit: i % 4 === 1, frame: '#d9cfb0' }); if (v.k > 7) p.lines([[[a + w / 2 - .6, 6.55], [a + w / 2 - .6, 7.85]], [[a + w / 2 + .6, 6.55], [a + w / 2 + .6, 7.85]]], { stroke: v.c('#d9cfb0'), sw: Math.max(1.4, v.k * .07) }); };
/** The house on the west corner; the wall that it turns to the court has little on it. */
function corner(T) {
  terrace(T, { ...CORNER, parapet: .8, plain: true, trim: '#cbbf9f', wood: WOODS[4], step: .3, reach: { S: .5 }, stacks: [[-4.7, 2, .7, 1.6, 11.2]], front: (p, v, m, q) => { loom(p, v, q, 1); if (v.k > 14) p.shift(0, 0, .02).rect(-1.75, 3.45, 1.5, .3, { fill: v.c('#efe6cc'), stroke: v.ink, sw: .9 }).text('SLATER STREET', -1, 3.53, .15, { 'text-anchor': 'middle', fill: v.c('#26222c'), 'font-weight': 700 }); },
    over: m => m.detail('E', [0, PAVE, D, 9.4], (p, v) => { pane(p, 3.2, 4.1, .85, 1.35, v, { trim: 'brick', head: 'segment', lit: true, dim: true, curtain: '#a89878' }); p.rect(1.1, 4.1, .85, 1.35, { fill: v.c('#7a5a42'), stroke: v.ink, sw: .8 }); if (v.k > 10) p.hatch(box2(1.1, 4.1, .85, 1.35), { angle: 0, gap: .09, op: .5 }); const q = p.shift(0, 0, .09); q.line([[4.62, PAVE], [4.62, 9.2]], { sw: Math.max(3, v.k * .1) }).line([[4.62, PAVE], [4.62, 9.2]], { stroke: v.c('#4a4540'), sw: Math.max(1.8, v.k * .075) }); p.poly([[0, PAVE], [D, PAVE], [D, .75], [3.8, .9], [2.6, .6], [1.4, .95], [0, .7]], { fill: '#1c1614', op: .28 }); }) });
}
/** The shop of the bird man, on the east corner: red brick, black under the roof. */
function birds(T) {
  const { rect: [x0, , x1] } = BIRDS; terrace(T, { ...BIRDS, parapet: .7, trim: BLACK, wood: WOODS[2], reach: { S: .16 }, stacks: [[6.8, 1.8, .7, 1.8, 11]], front: (p, v) => {
    // Shelves of cages behind the glass.
    const C = q => v.c(q), a = x0 + 1.42, b = x1 - .36, r = dice(9); for (const [j, z] of [.76, 1.42, 2.08].entries()) for (let x = a, i = j; x < b - .4; i++) { const w = .42 + r() * .16; if (x + w > b) break; wires(p, x, z, w, .56, q => C(dark(q, .1)), v.ink, v.k, TONES[(i * 2 + j) % 6]); x += w + .05; } if (NOW.key !== 'night') p.poly([[a, 1.3], [a + 2, 2.7], [a + 2.7, 2.7], [a, .8]], { fill: '#f6f3e2', op: .13 });
  } });
  for (const [i, x] of [4.85, 5.45, 6.1, 6.8].entries()) cage(T, [x, -.36, 2.86 - (i % 2) * .08], i, { w: i === 2 ? .46 : .36, h: i === 2 ? .5 : .4 }); hutch(T, [5.9, -.5], 2); hutch(T, [6.95, -.5], 3);
}
const pointed = (c, w, h, rise = .62) => [[c - w / 2, 0], [c + w / 2, 0], ...Array.from({ length: 9 }, (_, i) => { const t = i * Math.PI / 24; return [c - w / 2 + w * Math.cos(t), h + w * Math.sin(t) * rise]; }), ...Array.from({ length: 9 }, (_, i) => { const t = (8 - i) * Math.PI / 24; return [c + w / 2 - w * Math.cos(t), h + w * Math.sin(t) * rise]; })];
/** Blue boards from side to side, up into the point of the arch: where the door is one does not see, but for the bills that are pasted on it. */
function leaf(p, a, w, h, v) {
  const C = q => v.c(q); p.rect(a, 0, w, h, { fill: C(BLUE), stroke: C(BLUE), sw: .6 }).lines(Array.from({ length: 6 }, (_, i) => [[a + w * i / 5, 0], [a + w * i / 5, h]]), { sw: .8, op: .7, stroke: v.ink }).lines([[[a, .02], [a, h], [a + w, h], [a + w, .02]]], { sw: 1, stroke: v.ink }); const q = p.shift(0, 0, .01), bill = (x, z, b, k, c, t) => { const P = (u, y) => [x + u - y * t, z + y + u * t]; q.poly([P(0, 0), P(b, 0), P(b, k * .9), P(b * .8, k), P(0, k)], { fill: C(c), stroke: v.ink, sw: .7 }); if (v.k > 18) q.poly([P(b * .12, k * .68), P(b * .88, k * .68), P(b * .88, k * .84), P(b * .12, k * .84)], { fill: C('#3a3038') }).lines([.54, .42, .3, .18].map(y => [P(b * .14, k * y), P(b * (y > .3 ? .86 : .6), k * y)]), { sw: .9, op: .7, stroke: v.ink }); };
  bill(a + .1, .92, .36, .52, '#e6dcbc', .04); bill(a + .48, 1.12, .34, .46, '#d9b46a', -.06); bill(a + .2, .5, .3, .34, '#d8cfb4', -.03);
}
/** The den: two low floors, washed with ochre a long time ago. */
export function den(T, { gates = [] } = {}) {
  const [x0, y0, x1, y1] = H.roofs[0].rect, wall = tiers([[.42, bricks(dark(OCHRE, .42))], [Infinity, bricks(OCHRE, { soot: .3 })]]), Q = H.floors[0].doors[0];
  T.house({ name: 'den', at: H.at, rect: [x0, y0, x1, y1], z: H.z, base: PAVE - H.z, low: H.roofs[0].low, roof: { axis: 'x', top: H.roofs[0].top, over: .2 }, wall, tiles: slates('#7a4a38'), edge: BLACK, stacks: H.chimneys, brick: '#8f5c42', reach: 0, gates, H, seed: 13,
    fronts: { S: (p, v) => { const C = q => v.c(q), c = Q.x, w = Q.w, h = Q.top;
      // Two windows above; below one that is mended with brown paper.
      for (const [i, x] of [2.98, 5.02].entries()) pane(p, x, 3.52, .78, 1.05, v, { trim: null, frame: '#6b5a40', curtain: i ? '#7a3a30' : '#a89878', lit: i === 1, dim: true, rows: 2 }); pane(p, 5.02, .95, .8, .9, v, { trim: null, frame: '#6b5a40', curtain: null, lit: true, dim: true, rows: 2, cols: 2 }); p.polys([box2(4.7, 1.02, .28, .34), [[5.06, 1.44], [5.36, 1.44], [5.36, 1.78], [5.12, 1.8]]], { fill: C('#9a7448'), stroke: v.ink, sw: .7 });
      p.poly(pointed(c, w + .3, h, .7), { fill: C('#cdbb8c'), stroke: v.ink, sw: 1 }).poly(pointed(c, w, h, .7), { fill: C(BLUE), stroke: v.ink, sw: .9 }); const top = pointed(c, w, h, .7); p.lines([1, 2, 3, 4].map(i => { const x = c - w / 2 + w * i / 5, z = Math.max(...top.map(([u, y]) => Math.abs(u - x) < .11 ? y : 0)); return [[x, h], [x, z - .03]]; }), { sw: .8, op: .7, stroke: v.ink });
      gateway(H, p, c - w / 2, w, h, v, { id: 13, gate: 29, shut: () => leaf(p, c - w / 2, w, h, v), ajar: beyond => { p.rect(c - w / 2, 0, w, h, { fill: '#1a1210', stroke: v.ink, sw: .9 }); beyond(); if (v.night) p.rect(c - w / 2, 0, w, h, { fill: '#ffb04a', op: .42 }); } }); p.poly([[x0, 0], [x1, 0], [x1, .5], [5.8, .7], [4.6, .45], [3, .62], [x0, .5]], { fill: '#1c1614', op: .2 }); p.poly([[2.4, 5], [5.6, 5], [5.6, 4.5], [5.1, 4.72], [4.4, 4.36], [3.4, 4.7], [2.4, 4.4]], { fill: '#1c1614', op: .22 }); } } });
}
/** The board of the lodging-house, with five sides as in the picture of the game: Chan Kee, rooms and beds. */
function board(T) {
  const [x, y] = SIGN.at, w = SIGN.w / 2, [z0, z1] = SIGN.z; T.add([[x - w, y], [x + w, y]], [z0, z1 + .3], s => { const C = T.tint([x, y, z0]), k = s.scale([x, y, z0]), wood = C('#4a2f22'), up = z1 + .18, bar = (a, b, n) => s.line([a, b], { sw: k * n + 1.6 }).line([a, b], { stroke: wood, sw: k * n }); bar([x, D, up], [x, y - .1, up], .07); s.line([[x, y, up], [x - w * .8, y, z1 - .26]], { sw: 1.1 }).line([[x, y, up], [x + w * .8, y, z1 - .26]], { sw: 1.1 });
    const p = s.plane([x, y, 0], [1, 0, 0]), o = [[-w, z0], [w, z0], [w, z1 - .24], [0, z1], [-w, z1 - .24]]; p.poly(o, { fill: C('#e9dfbe'), stroke: INK, sw: 1.4 }).poly(o.map(([a, z]) => [a * .86, z0 + .05 + (z - z0) * .95 - (z > z1 - .1 ? .02 : 0)]), { stroke: C('#a08a5a'), sw: .9 }); brush(p, '陳記客棧', 0, z1 - .46, .39, { color: C('#1b161c'), gap: 1.08, k }); }, 'board');
}
/** What is left lying in the court, and the washing that hangs over it. */
function clutter(T) {
  const barrel = (x, y, h = .82) => T.add(ring(x, y, .3, .3, 12), [PAVE, PAVE + h], s => { const c = T.tint([x, y, 0]); s.turned([[.23, 0], [.29, h * .3], [.3, h * .5], [.29, h * .7], [.23, h]], [x, y, PAVE], c('#7a5638'), { hatch: true, cap: c('#3f5560') }); for (const z of [.16, .36, .64, .84]) s.turned([[.262 + (z > .3 && z < .7 ? .034 : 0), h * z], [.266 + (z > .3 && z < .7 ? .034 : 0), h * z + .04]], [x, y, PAVE], c('#4a4640'), { hatch: false, line: .6 }); }, 'barrel'), box = (x, y, w, d, h, z = PAVE, c = '#8a6a44') => T.add([x, y, x + w, y + d], [z, z + h], s => { const C = T.tint([x, y, z]); s.box([x, y, z], [w, d, h], C(c), { hatch: false, faces: { front: (f, a, b) => f.lines([.33, .66].map(t => [[0, b * t], [a, b * t]]), { sw: .8 }), right: (f, a, b) => f.lines([.33, .66].map(t => [[0, b * t], [a, b * t]]), { sw: .8 }) } }); }, 'crate');
  barrel(.42, 3.5); box(.12, 1.75, .62, .7, .5); box(.16, 1.85, .5, .5, .42, PAVE + .5, '#7a5a38'); T.add([.2, 2.0, .62, 2.28], [PAVE + .92, PAVE + 1.34], s => { const C = T.tint([.4, 2, 1]), k = s.scale([.4, 2, 1]); s.box([.2, 2.0, PAVE + .92], [.42, .28, .42], C(WOOD), { hatch: false, faces: { front: (f, a, b) => wires(f, 0, 0, a, b, C, INK, k, TONES[1]) } }); }, 'cage');
  T.add([[0, 1.6], [COURT.wide, 1.6]], [5.4, 6.7], s => { const p = s.plane([0, 1.6, 0], [1, 0, 0]), C = T.tint([1, 1.6, 6]), at = x => 6.6 - .34 * (1 - (x / 1.6 - 1) ** 2), hung = (x, w, h, c, o) => p.poly(o ? o(x, w, h) : [[x, at(x)], [x + w, at(x + w)], [x + w - .04, at(x + w) - h], [x + w * .5, at(x + w / 2) - h - .05], [x + .03, at(x) - h]], { fill: C(c), stroke: INK, sw: 1 }).lines([.3, .65].map(t => [[x + w * t, at(x + w * t) - .05], [x + w * t - .03, at(x) - h * .8]]), { sw: .8, op: .5 });
    p.lines([Array.from({ length: 17 }, (_, i) => [i * .2, at(i * .2)])], { sw: 1.4 }); hung(.25, .8, .85, '#d9d2bc'); hung(1.2, .46, .7, '#8a9aa0'); hung(1.8, .6, .62, '#cdbf9c', (x, w, h) => { const z = at(x + w / 2); return [[x, z], [x + w, z], [x + w + .22, z - .3], [x + w + .08, z - .4], [x + w - .08, z - .2], [x + w - .06, z - h], [x + .06, z - h], [x + .08, z - .2], [x - .08, z - .4], [x - .22, z - .3]]; }); }, 'washing');
}
/** The long wall of the goods station on the other side of the street, that one sees from the den. */
function arcade(T) {
  const { y, high, step, half, spring } = ARCADE, x0 = -16, x1 = 18, c = '#8a5f48'; T.house({ name: 'goods station', rect: [x0, y - 1, x1, y], low: high, base: PAVE, roof: { flat: .01 }, cope: '#c9b48a', wall: bricks(c), reach: .05, fronts: { N: (p, v) => { for (let x = -ARCADE.from - step / 2 - 6 * step; x > -x1; x -= step) if (x < -x0) p.poly([[x - half, .15], [x + half, .15], ...arc(x, spring, half, half * .8, 0, 180, 14)], { fill: v.c(dark(c, .22)), stroke: v.ink, sw: 1 }); } } });
}
function all(T, { bare = false, id } = {}) {
  T.sky({ smoke: 1.3 }); const put = g => { if (g.kerbs) T.pavement(g.rect, { kerbs: g.kerbs, z: g.z }); else T.ground(g.kind, g.rect, { z: g.z, run: g.run, color: g.color }); }; GROUNDS.filter(g => !g.z).forEach(put); T.gutter([-56, STREET.kerb - .4, 38, STREET.kerb]).gutter([-56, STREET.far, 38, STREET.far + .4]); GROUNDS.filter(g => g.z).forEach(put);
  // The gutter down the middle of the court, and the damp round it.
  { const f = T.s.floor(PAVE + .002), m = COURT.wide / 2; f.rect(m - .16, -.4, .32, D + .3, { fill: T.veil('#7a7060', 9), stroke: INK, sw: .8 }).rect(m - .07, -.4, .14, D + .3, { fill: T.veil(hue('#8a968e', '#6a86c8'), 9) }); } T.shade([[0, 0], [COURT.wide, 0], [COURT.wide, D], [0, D]], .24, PAVE + .003);
  for (const [i, b] of BLOCKS.entries()) if (b.side !== 'E' || !bare) terrace(T, { ...b, parapet: .8, plain: true, trim: '#cbbf9f', wood: WOODS[(i * 5) % 6], step: .3, reach: { [b.side]: b.shop ? .6 : .5 }, front: b.long ? (p, v, m, q) => loom(p, v, q, i) : undefined });
  corner(T); birds(T); if (bare) arcade(T); else { den(T, { gates: id === 12 ? [29] : [] }); board(T); } lantern(T, [.72, D - .34, 2.3], .13, .36, [.72, D]); clutter(T); for (const [x, y] of LAMPS) T.lamp([x, y]); cage(T, [-3.6, -.3, 5.35], 4); cage(T, [-13.2, -.3, 5.3], 0);
}
OUTSIDE.of.den = (s, { night }) => { const keep = s.glows; const T = new Town(s, { night, turn: TURN, seed: 6 }); all(T, { bare: true }); T.paint(); s.glows = keep; };

/** Before the mouth of the court, and along the shop. */
export const STAND = { 12: { holmes: [1.75, -1.2], watson: [.85, -1.35, false], lestrade: [3.95, -.95, true], tricia: [-.4, -1], major: [4.85, -1.15, true] } };
/** The Major where Lestrade shoots him, on the road, and Lestrade, who has not moved. */
const FALLEN = { major: [1.59, -2.59, 0, 0], lestrade: [3.51, -1.01, true] };
export const slaterStreet = townScene(12, 'Slater Street', view(12), { turn: TURN, gates: [29], haze: 95 }, T => { all(T, { id: 12 }); T.cabs({ front: { at: [-8.2, -3.2], heading: 0 }, back: { at: [-14.8, -3.2], heading: 0 } }); T.people(STAND[12], { z: PAVE, over: FALLEN }); }, { warm: [420, 360], wet: 1, mist: [[980, 470, 120, 40, .4], [300, 470, 420, 26, .5]] });
