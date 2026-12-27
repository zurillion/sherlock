// Bishop's Road with the front of the first Paddington station of the Metropolitan Railway, and its platforms
// behind and below it, drawn from the plan of area/paddington.mjs: the sources are in ACCURATEZZA-STORICA.md.
import * as plan from '../area/paddington.mjs';
import { OUTSIDE, SUN } from './interior.mjs';
import { barrow, bench, bookstall, clock, globe, hangingSign, machine, platformScene, shed } from './railway.mjs';
import { PAVE, Town, WOODS, ashlar, box2, dark, hole, leaf, paint, pale, pane, ring, slates, terrace, townScene } from './town.mjs';
import { block } from './masonry.mjs';

const { BLOCKS, GROUNDS, HOUSES, IN, LAMPS, RAILWAY: R, STREET, TURN, WALLS, view } = plan, H = HOUSES[IN], STONE = '#eee0b8', IRON = '#2c3a36';
/** Where they stand: on the pavement over the way, and by the trains. */
export const STAND = {
  24: { holmes: [-16.55, 13.2], watson: [-17.7, 12, true], lestrade: [-17, 10, true], tricia: [-17.35, 7.6, true] },
  26: { holmes: [16.4, 17.8], watson: [15.4, 18.4], lestrade: [14.6, 16.6, true], tricia: [16.7, 12.8] },
  27: { holmes: [26.4, -17.8], watson: [27.4, -18.4], lestrade: [28.2, -16.6, true], tricia: [26.1, -12.8] },
};
/** What stands on the platforms, seen from either. */
function things(T) {
  const [a, b] = R.x, up = R.z, high = up + 3.75; for (const y of [-28, -20, 12, 28, 44, 56]) globe(T, [b - 1.5, y, up + 3.4], [b, y, high]); for (const y of [-28, -12, 20, 28, 44, 56]) globe(T, [a + 1.5, y, up + 3.4], [a, y, high]);
  bench(T, a + .02, [20.6, 22.6], -1); bench(T, a + .02, [-9, -7], -1); machine(T, [a + .02, 12.6], -1, { text: 'SWEETS' }); bookstall(T, a + .02, [-19, -15.8], -1); bench(T, b - .02, [6, 8], 1); machine(T, [b - .02, -12.4], 1, { text: 'CHOCOLATE' }); bench(T, b - .02, [17, 19], 1); barrow(T, [28.6, 11]); barrow(T, [14, -12]);
  clock(T, [13.5, 11.4, up + 3.5], [a, 0]); clock(T, [29.4, -11.4, up + 3.5], [b, 0]); hangingSign(T, [14.5, -4.4], up + 2.7, 'WAITING ROOM', up + 5);
}
const scene = (id, title) => platformScene(id, title, plan, { bed: R.beds[0], people: STAND[id], things });
export const paddington1 = scene(26, 'Paddington station, platform one'), paddington2 = scene(27, 'Paddington station, platform two');
/** What one sees from the door of the hall: the bridge, and the wall over the rails. */
OUTSIDE.of.paddington = (s, { night }) => { const keep = s.glows; s.frame([0, 0, 0], TURN, () => { const T = new Town(s, { night, sun: [.12, -.1, .98], seed: 9, air: '#e0cc9a', haze: 95 }); if (Math.sin(s.camera.yaw / 57.3) > 0) shed(T, R, { without: 'E', things }); T.paint(); }); s.glows = keep; };

// ------------------------------------------------------------------ the street
const OAK = '#5a3a26', LOW = H.roofs[0].low, B = PAVE - H.z, side = paint(dark(STONE, .1));
/** Corner stones: long and short in turn, from an edge of the wall inwards (m: 1 to the right, -1 to the left). */
const quoins = (p, x, z0, z1, v, m) => { const l = []; for (let z = z0, i = 0; z + .3 < z1; z += .34, i++) { const w = i % 2 ? .4 : .62; l.push(box2(m > 0 ? x : x - w, z, w, .32)); } p.polys(l, { fill: v.c(pale(STONE, .25)), stroke: v.ink, sw: .8 }); };
/** A vase of stone on its foot, seen flat. */
const urn = (p, c, z, v, k = 1) => { const o = [[.17, 0], [.17, .1], [.07, .18], [.09, .26], [.25, .46], [.27, .6], [.2, .7], [.1, .76], [.05, .9]]; p.poly([...o.map(([x, h]) => [c + x * k, z + h * k]), ...[...o].reverse().map(([x, h]) => [c - x * k, z + h * k])], { fill: v.c(pale(STONE, .15)), stroke: v.ink, sw: .9 }); };
/** The parapet: piers with balusters between them, in front of the dark of the gutter. */
function balustrade(p, a, b, z, h, v, n) { const C = q => v.c(q), g = (b - a) / n; for (let i = 0; i < n; i++) { const x = a + i * g; p.rect(x + .2, z + .14, g - .4, h - .22, { fill: C('#6d6552'), stroke: v.ink, sw: .8 }); if (v.k > 9) { const m = Math.floor((g - .5) / .24), l = []; for (let j = 0; j < m; j++) { const c = x + .25 + (j + .5) * (g - .5) / m; l.push([[c - .07, z + .14], [c + .07, z + .14], [c + .04, z + h * .32], [c + .085, z + h * .48], [c + .035, z + h * .72], [c + .07, z + h - .08], [c - .07, z + h - .08], [c - .035, z + h * .72], [c - .085, z + h * .48], [c - .04, z + h * .32]]); } p.polys(l, { fill: C(STONE), stroke: v.ink, sw: .5 }); } } }
const plinth = (p, a, b, v, list) => { p.rect(a, 0, b - a, .9, { fill: v.c(dark(STONE, .12)), stroke: v.ink, sw: .8 }).rect(a, .9, b - a, .12, { fill: v.c(pale(STONE, .2)), stroke: v.ink, sw: .7 }); for (const [c, w] of list) p.rect(c - w / 2, .26, w, .46, { fill: v.c(STONE), stroke: v.ink, sw: .8 }); };
const brackets = (p, a, b, z, v) => { const l = []; for (let x = a + .2; x < b - .1; x += .5) l.push(box2(x, z, .18, .24)); p.shift(0, 0, .1).polys(l, { fill: v.c(dark(STONE, .06)), stroke: v.ink, sw: .6 }); };
/** An arched doorway in the side of a pavilion. */
const arched = (p, d, c, v) => { const h = d.top - d.w / 2, C = q => v.c(q); p.poly(hole(c, 0, d.w, h, 'round', .24).map(([x, z]) => [x, Math.max(0, z)]), { fill: C(pale(STONE, .25)), stroke: v.ink, sw: 1 }).poly(hole(c, 0, d.w, h, 'round'), { fill: v.night ? '#ffc56e' : C('#3a3028'), stroke: v.ink, sw: 1 }); for (const m of [0, 1]) leaf(p, c - d.w / 2 + m * d.w / 2, 0, d.w / 2, h, v, { wood: OAK, plain: true }); p.rect(c - .1, d.top - .06, .2, .36, { fill: C(pale(STONE, .3)), stroke: v.ink, sw: .8 }); };
/** Iron points along a ridge, with nothing between them. */
const crest = (p, q, v) => { const x = q.map(a => a[0]), z = q.map(a => a[1]), a = Math.min(...x), b = Math.max(...x), c = Math.min(...z), h = Math.max(...z) - c, l = []; for (let u = a; u <= b; u += .26) l.push([[u, c], [u, c + h]]); p.lines(l, { stroke: v.c(IRON), sw: Math.max(1, v.k * .05) }).lines([[[a, c + .06], [b, c + .06]], [[a, c + h * .6], [b, c + h * .6]]], { stroke: v.c(IRON), sw: Math.max(.9, v.k * .035) }); };
/** A weathercock without the cock: a rod with a ball, an arrow, and a tail that the wind turns. */
const vane = (p, q, v) => { const x = q.map(a => a[0]), z = Math.min(...q.map(a => a[1])), c = (Math.min(...x) + Math.max(...x)) / 2, C = v.c(IRON), t = Math.max(1, v.k * .045); p.lines([[[c, z], [c, z + 1.6]]], { stroke: C, sw: t }).lines([[[c - .42, z + 1.16], [c + .4, z + 1.16]]], { stroke: C, sw: t * .8 }).polys([ring(c, z + .62, .1, .1, 12), [[c - .56, z + 1.16], [c - .36, z + 1.05], [c - .36, z + 1.27]], [[c + .26, z + 1.16], [c + .5, z + 1.34], [c + .56, z + 1.16], [c + .5, z + .98]]], { fill: C }); };
function station(T) {
  const f = H.floors[0], wall = ashlar(STONE, { course: .5, wide: 1.4, op: .3 }), at = { at: H.at, z: H.z, base: B, cope: pale(STONE, .2) };
  const cornice = (m, [x0, y0, x1, y1], z, o) => m.box([x0 - o, y0 - o, z], [x1 + (x1 < 11 ? o : 0), y1 + o, z + .3], paint(pale(STONE, .2)), paint(pale(STONE, .2)), paint(dark(STONE, .45)));
  // The five bays between the pavilions: pilasters, windows with an entablature, the doors in the middle.
  T.house({ ...at, name: 'station', rect: H.roofs[0].rect, low: LOW, roof: { flat: .8 }, wall: side, sides: { W: wall }, seed: 5, reach: { W: .4 }, more: m => m.box([-.36, -8, LOW - .16], [.02, 8, LOW + .14], paint(pale(STONE, .2)), paint(pale(STONE, .2)), paint(dark(STONE, .45))), fronts: { W: (p, v) => {
    const C = q => v.c(q), ws = f.windows.filter(w => w.x === 0); plinth(p, -8, 8, v, ws.map(w => [-w.y, w.w])); for (const w of ws) pane(p, -w.y, w.sill, w.w, w.top - w.sill, v, { trim: pale(STONE, .25), frame: OAK, lit: true, curtain: null, rows: 3 });
    const d = f.doors[0], g = d.w / 2; p.rect(-g - .26, 0, d.w + .52, d.top + .26, { fill: C(pale(STONE, .25)), stroke: v.ink, sw: 1 }).rect(-g, 0, d.w, d.top, { fill: v.night ? '#ffc56e' : C('#7d6a4a'), stroke: v.ink, sw: 1 }).rect(-g * .5, .1, g, d.top * .72, { fill: v.night ? '#ffe0a0' : C('#b9aa80'), stroke: v.ink, sw: .7 }).rect(-g, d.top - .62, d.w, .07, { fill: C(OAK), stroke: v.ink, sw: .7 }); for (const m of [-1, 1]) p.poly([[m * g, 0], [m * g, d.top - .62], [m * g * .72, d.top - .7], [m * g * .72, .06]], { fill: C(OAK), stroke: v.ink, sw: .9 });
    for (const y of [-7.75, -4.8, -1.62, 1.62, 4.8, 7.75]) p.shift(0, 0, .08).rect(y - .22, 0, .44, LOW - .6, { fill: C(pale(STONE, .18)), stroke: v.ink, sw: .8 }).rect(y - .3, 0, .6, 1.02, { fill: C(STONE), stroke: v.ink, sw: .8 }).rect(y - .3, LOW - .86, .6, .24, { fill: C(pale(STONE, .3)), stroke: v.ink, sw: .8 }); p.shift(0, 0, .1).rect(-8, LOW - .64, 16, .5, { fill: C(pale(STONE, .2)), stroke: v.ink, sw: .8 }); if (v.k > 5) p.shift(0, 0, .12).text('METROPOLITAN RAILWAY', 0, LOW - .54, .32, { 'text-anchor': 'middle', 'font-weight': 700, fill: C('#3a3038') });
    balustrade(p, -8, 8, LOW + .14, .68, v, 5); for (const y of [-6.4, -3.2, 0, 3.2, 6.4]) urn(p, y - 1.6, LOW + .94, v); } } });
  for (const [i, r] of H.roofs.slice(1, 3).entries()) { const [x0, y0, x1, y1] = r.rect, hip = H.roofs[3 + i], my = (y0 + y1) / 2, D = f.doors.find(d => d.x === -1.6 && (i ? d.y === y1 : d.y === y1)), w = f.windows.find(q => q.x === x0 && q.y > y0 && q.y < y1);
    const ends = (p, v, a, b) => { quoins(p, a, 1, r.low - .3, v, 1); quoins(p, b, 1, r.low - .3, v, -1); brackets(p, a, b, r.low - .26, v); balustrade(p, a, b, r.low + .3, .58, v, Math.max(1, Math.round((b - a) / 3.2))); urn(p, a + .2, r.low + 1.04, v, 1.2); if (b - a > 4) urn(p, b - .2, r.low + 1.04, v, 1.2); };
    T.house({ ...at, name: `pavilion ${i ? 'N' : 'S'}`, rect: r.rect, low: r.low, roof: { flat: r.flat, top: 0 }, wall, seed: 7 + i, reach: { W: .5 }, stacks: [H.chimneys[i]], brick: '#b89a62',
      more: m => { cornice(m, [x0, y0, x1, y1], r.low, .34); block(m, { rect: hip.rect, hip: 'x', low: hip.low, top: hip.top }, r.low + .4, { wall: paint('#5a5c66'), roof: slates('#5f616c'), soffit: paint('#4a4038'), edge: paint('#8a8778'), over: .05 }); m.box([hip.rect[0] + 2.5, my - .01, hip.top - .02], [hip.rect[2] - 2.5, my + .01, hip.top + .42], crest, null); m.box([hip.rect[0] + 1.9, my - .01, hip.top], [hip.rect[0] + 3.1, my + .01, hip.top + 1.7], vane, null); },
      fronts: { W: (p, v) => { const C = q => v.c(q), c = -w.y; plinth(p, -y1, -y0, v, [[c, 2.7]]); p.rect(c - w.w / 2 - .3, w.sill - .1, w.w + .6, w.top - w.sill + .3, { fill: C(pale(STONE, .25)), stroke: v.ink, sw: .9 }); for (const [u, W] of [[-.98, .62], [0, 1.02], [.98, .62]]) pane(p, c + u, w.sill, W, w.top - w.sill, v, { trim: null, frame: OAK, lit: true, curtain: null, rows: 3, cols: 1, sill: false });
        for (const u of [-1.42, -.58, .58, 1.42]) p.shift(0, 0, .08).rect(c + u - .09, w.sill - .1, .18, w.top - w.sill + .2, { fill: C(pale(STONE, .35)), stroke: v.ink, sw: .7 }); const t = w.top + .2, q = p.shift(0, 0, .2); q.rect(c - 1.75, t, 3.5, .16, { fill: C(pale(STONE, .3)), stroke: v.ink, sw: .8 }).poly([[c - 1.75, t + .16], [c + 1.75, t + .16], [c, t + .82]], { fill: C(pale(STONE, .3)), stroke: v.ink, sw: 1 }).poly([[c - 1.2, t + .24], [c + 1.2, t + .24], [c, t + .66]], { fill: C(STONE), stroke: v.ink, sw: .7 }); ends(p, v, -y1, -y0); },
        N: (p, v) => { plinth(p, -x1, -x0, v, []); ends(p, v, 0, -x0); if (D) arched(p, D, -D.x, v); } } }); }
  // The low wing on the left, with its own pilasters.
  const W = H.roofs[5], [x0, y0, , y1] = W.rect; T.house({ ...at, name: 'station wing', rect: W.rect, low: W.low, roof: { flat: W.flat }, wall: side, sides: { W: wall }, seed: 9, reach: { W: .3 }, stacks: [H.chimneys[2]], brick: '#b89a62', more: m => m.box([x0 - .26, y0, W.low - .1], [x0 + .02, y1, W.low + .12], paint(pale(STONE, .2)), paint(pale(STONE, .2)), paint(dark(STONE, .45))),
    fronts: { W: (p, v) => { const ws = f.windows.filter(w => w.x === x0); plinth(p, -y1, -y0, v, ws.map(w => [-w.y, w.w])); for (const w of ws) pane(p, -w.y, w.sill, w.w, w.top - w.sill, v, { trim: pale(STONE, .25), frame: OAK, lit: w.y < 18, blind: .3, rows: 3 }); for (const y of [15.4, 18.4, 21.2, 24.3]) p.shift(0, 0, .08).rect(-y - .2, 0, .4, W.low - .1, { fill: v.c(pale(STONE, .18)), stroke: v.ink, sw: .8 }); balustrade(p, -y1, -y0, W.low + .12, .5, v, 4); } } });
}
function all(T) {
  T.sky({ smoke: 1 }); const G = GROUNDS.filter(g => !g.rail), put = g => { if (g.kerbs) T.pavement(g.rect, { kerbs: g.kerbs, z: g.z, run: g.run }); else T.ground(g.kind, g.rect, { z: g.z, run: g.run, color: g.color }); }; G.filter(g => !g.z).forEach(put); T.gutter([STREET.kerb - .4, -92, STREET.kerb, 92], 'y').gutter([STREET.far, -92, STREET.far + .4, 92], 'y'); G.filter(g => g.z).forEach(put);
  station(T); for (const w of WALLS) T.wall(w.a, w.b, w.h, { z: PAVE, color: w.color }); for (const [i, b] of BLOCKS.entries()) terrace(T, { ...b, lit: b.side === 'E' ? 23 : 7, wood: WOODS[(i * 5) % 6], plain: b.body < 'c', head: 'segment', reach: { [b.side]: .5 } }); for (const p of LAMPS) T.lamp(p);
}
export const bishopsRoad = townScene(24, 'Bishop’s Road', view(24), { sun: SUN, haze: 115 }, T => { all(T); T.cabs({ front: { at: [-8.7, -13], heading: 270 }, back: { at: [-8.7, -6.4], heading: 270 } }); T.people(STAND[24], { z: PAVE }); }, { day: '#cbc5c0', warm: [560, 360], wet: 1 });
