// Buckingham Palace Road with the station of the District Railway and the Grosvenor Hotel, and the platforms
// behind and below them, drawn from the plan of area/victoria.mjs: the sources are in ACCURATEZZA-STORICA.md.
import * as plan from '../area/victoria.mjs';
import { OUTSIDE } from './interior.mjs';
import { NOW, hue } from './light.mjs';
import { frustum } from './masonry.mjs';
import { barrow, bench, bookstall, clock, globe, hangingSign, machine, platformScene, shed } from './railway.mjs';
import { stonework } from './stonework.mjs';
import { INK, PAVE, Town, WOODS, ashlar, box2, bricks, dark, hole, paint, pale, pane, ring, slates, terrace, tiers, townScene } from './town.mjs';

const { BLOCKS, CANOPY, GROUNDS, HOTEL, HOUSES, IN, LAMPS, RAILWAY: R, STREET, TURN, WALLS, view } = plan, H = HOUSES[IN], STONE = '#eadfbe', BRICK = '#d8bd80', IRON = '#2c3a36', OAK = '#5a3a26';
/** Where they stand: on the pavement over the way, and by the trains. */
export const STAND = {
  28: { holmes: [-17.6, 13.4], watson: [-18.9, 12.6, true], lestrade: [-18, 9.8, true], tricia: [-18.55, 9.2, true], basil: [-17.5, 9], german: [-18.9, 5, true] },
  30: { holmes: [16.5, 14.3], watson: [15.5, 14.9], lestrade: [14.6, 13.1, true], tricia: [16.7, 9.6], basil: [15.4, 10.2], german: [14.2, 9.6, true] },
  31: { holmes: [25.2, -17.3], watson: [26.2, -17.9], lestrade: [27.1, -16.1, true], tricia: [25, -12.4] },
};
/** What stands on the platforms, seen from either. */
function things(T) {
  const [a, b] = R.x, up = R.z, high = up + 3.75; for (const y of [-32, -14.9, 11, 25, 36]) globe(T, [b - 1.5, y, up + 3.3], [b, y, high]); for (const y of [-32, -20, -9, 13.4, 28, 38]) globe(T, [a + 1.5, y, up + 3.3], [a, y, high]);
  bench(T, a + .02, [11.7, 13.5], -1); bench(T, a + .02, [-9, -7], -1); machine(T, [a + .02, 10.4], -1, { text: 'SWEETS' }); bookstall(T, a + .02, [-19, -15.8], -1); bench(T, b - .02, [6, 8], 1); machine(T, [b - .02, -10.4], 1, { text: 'CHOCOLATE' }); bench(T, b - .02, [15, 17], 1); bench(T, b - .02, [-13.5, -11.7], 1); barrow(T, [27, 11.5]); barrow(T, [14.6, -11]);
  clock(T, [14.4, 9.4, up + 3.4], [a, 0]); clock(T, [27.2, -9.4, up + 3.4], [b, 0]); for (const [x, y] of [[15.45, 1.1], [26.15, -1.1]]) hangingSign(T, [x, y], up + 2.9, 'WAITING ROOM', up + 3.94, .4);
}
/** Holmes where Basil shoots him, when he is not helped by both his friends: along the platform. */
const FALLEN = { 30: { holmes: [15.94, 15.17], basil: [13.98, 12.81, true], dress: 'street' } };
const scene = (id, title) => platformScene(id, title, plan, { bed: R.beds[0], people: STAND[id], over: FALLEN[id], things });
export const victoria1 = scene(30, 'Victoria station, platform one'), victoria2 = scene(31, 'Victoria station, platform two');
/** What one sees from the door of the hall: the bridge, and the wall over the rails. */
OUTSIDE.of.victoria = (s, { night }) => { const keep = s.glows; s.frame([0, 0, 0], TURN, () => { const T = new Town(s, { night, sun: [.12, -.1, .98], seed: 9, air: '#e0cc9a', haze: 95 }); if (Math.sin(s.camera.yaw / 57.3) > 0) shed(T, R, { without: 'E', things }); T.paint(); }); s.glows = keep; };

// ------------------------------------------------------------------ the station
const { urn, balustrade, plinth, brackets } = stonework(STONE), light = paint(pale(STONE, .15)), under = paint(dark(STONE, .45)), B = PAVE - H.z;
/** A keystone over the head of a window. */
const key = (p, c, z, v, k = 1) => p.poly([[c - .1 * k, z], [c + .1 * k, z], [c + .16 * k, z + .4 * k], [c - .16 * k, z + .4 * k]], { fill: v.c(pale(STONE, .2)), stroke: v.ink, sw: .8 });
function station(T) {
  const f = H.floors[0], [x0, y0, x1, y1] = H.roofs[0].rect, low = H.roofs[0].low;
  T.house({ name: 'station', at: H.at, z: H.z, base: B, rect: [x0, y0, x1, y1], low, roof: { flat: H.roofs[0].flat }, cope: null, wall: bricks(dark(BRICK, .1)), sides: { W: tiers([[.9, paint(STONE)], [Infinity, bricks(BRICK, { soot: .1 })]]) }, seed: 12, reach: { W: .5 }, stacks: H.chimneys, brick: '#b89a62', more: m => m.box([-.45, y0 - .2, low - .22], [.02, y1 + .2, low + .16], light, light, under), fronts: { W: (p, v) => {
    const C = q => v.c(q), ws = f.windows.filter(w => w.x === 0); plinth(p, -y1, -y0, v, ws.map(w => [-w.y, w.w]));
    for (const w of ws) { const h = w.top - w.sill - w.w / 2; pane(p, -w.y, w.sill, w.w, h, v, { head: 'round', trim: STONE, frame: OAK, lit: Math.abs(w.y) < 11, curtain: null, rows: 3 }); key(p, -w.y, w.top - .02, v); } p.rect(-y1, 2.92, y1 - y0, .16, { fill: C(STONE), stroke: v.ink, sw: .7 }); for (const w of ws) p.poly(hole(-w.y, w.sill, w.w, w.top - w.sill - w.w / 2, 'round', .15), { stroke: v.ink, sw: .7 });
    // The door, wide open: the light of the hall, and a leaf on either side.
    const d = f.doors[0], g = d.w / 2; p.rect(-g - .3, 0, d.w + .6, d.top + .3, { fill: C(pale(STONE, .2)), stroke: v.ink, sw: 1 }).rect(-g, 0, d.w, d.top, { fill: v.night ? '#ffc56e' : C('#7d6a4a'), stroke: v.ink, sw: 1 }).rect(-g * .5, .1, g, d.top * .72, { fill: v.night ? '#ffe0a0' : C('#b9aa80'), stroke: v.ink, sw: .7 }).rect(-g, d.top - .62, d.w, .07, { fill: C(OAK), stroke: v.ink, sw: .7 }); for (const m of [-1, 1]) p.poly([[m * g, 0], [m * g, d.top - .62], [m * g * .72, d.top - .7], [m * g * .72, .06]], { fill: C(OAK), stroke: v.ink, sw: .9 });
    // Flat piers of brick between the bays, then the frieze with the name, the cornice and the balustrade.
    for (const y of [-13.2, -10.5, -7.5, -4.65, 4.65, 7.5, 10.5, 13.2]) p.shift(0, 0, .09).rect(-y - .27, .9, .54, 3.3, { fill: C(pale(BRICK, .12)), stroke: v.ink, sw: .8 }).rect(-y - .34, 0, .68, 1.02, { fill: C(pale(STONE, .1)), stroke: v.ink, sw: .8 }).rect(-y - .34, 4.14, .68, .24, { fill: C(pale(STONE, .25)), stroke: v.ink, sw: .8 }); const q = p.shift(0, 0, .1); q.rect(-y1, 4.38, y1 - y0, .72, { fill: C(pale(STONE, .12)), stroke: v.ink, sw: .8 });
    if (v.k > 5) for (const [t, y, h] of [['VICTORIA STATION', 8.2, .42], ['DISTRICT RAILWAY', -9.4, .4]]) p.shift(0, 0, .12).text(t, -y, 4.52, h, { 'text-anchor': 'middle', 'font-weight': 700, fill: C('#3a3038') }); brackets(p, -y1, -y0, 5.1 - .12, v);
  } } });
  // The balustrade stands on the cornice, at the edge of the roof: one sees the sky, and the glass of the trains, over it.
  T.add([-.4, y0 - .1, -.02, y1 + .1], [H.z + low + .16, H.z + low + 2.2], s => { const at = [-.2, (y0 + y1) / 2, 6], d = T.deep(at), p = s.plane([-.3, 0, H.z], [0, -1, 0]), v = { c: q => T.veil(q, d), k: s.scale(at), ink: T.veil(INK, d), night: T.night }, z = low + .16; p.rect(-y1, z, y1 - y0, 1, { fill: v.c(STONE), stroke: v.ink, sw: .9 }); balustrade(p, -y1, -y0, z + .04, .9, v, 9); p.shift(0, 0, .05).rect(-y1 - .05, z + .88, y1 - y0 + .1, .14, { fill: v.c(pale(STONE, .25)), stroke: v.ink, sw: .8 }); for (let i = 0; i <= 9; i++) urn(p, -y1 + (y1 - y0) * i / 9, z + 1.02, v, 1.05); }, 'balustrade');
}
/** The curved canopy over the door: glass on iron, two columns, a board with the name. */
function canopy(T) {
  const { y: [a, b], out: d, low, rise, posts } = CANOPY, z = low + H.z, n = 14, P = i => { const t = i / n; return [a + (b - a) * t, z + .3 + rise * 4 * t * (1 - t)]; }; T.shade([[0, a], [0, b], [-d, b], [-d, a]], .3, PAVE + .004);
  for (const y of posts) T.add([-d + .02, y - .16, -d + .34, y + .16], [PAVE, z - .06], s => s.turned([[.15, 0], [.15, .3], [.08, .4], [.06, 1.1], [.09, 1.16], [.055, 1.24], [.05, z - .8], [.14, z - .5], [.14, z - .3]], [-d + .18, y, PAVE], T.tint([-d, y, 1])(IRON), { shine: .4 }), 'column');
  T.add([-d - .12, a - .1, -.12, b + .1], [z - .06, z + 1.7], s => {
    const mid = [-d, 0, z], C = T.tint(mid), k = s.scale(mid), [ex, ey, ez] = s.camera.at, strip = i => { const [p, q] = [P(i), P(i + 1)], m = [-(q[1] - p[1]), q[0] - p[0]]; return { q: [[-d, ...p], [-d, ...q], [-.1, ...q], [-.1, ...p]], over: (ey - p[0]) * m[0] + (ez - p[1]) * m[1] > 0, far: Math.abs(ey - p[0]) }; }, all = Array.from({ length: n }, (_, i) => strip(i)).sort((p, q) => p.over - q.over || q.far - p.far);
    for (const { q, over } of all) s.poly(q, { fill: T.night && !over ? '#c99a5c' : NOW.key === 'night' ? '#6d7fb8' : C(over ? hue('#c2d0c8', '#6d7fb8') : '#a9b8ae'), stroke: C(IRON), sw: Math.max(1, k * .035) });
    // The arch in front, with a sun of glass in it, and the board below.
    const f = s.plane([-d - .02, 0, 0], [0, -1, 0]), arch = Array.from({ length: 29 }, (_, i) => { const t = i / 28; return [-(a + (b - a) * t), z + .3 + rise * 4 * t * (1 - t)]; }), top = z + .3 + rise; f.poly([[-a, z + .24], ...arch, [-b, z + .24]], { fill: T.night ? '#ffd890' : C('#d9e0cc'), stroke: C(IRON), sw: 1.2 }); f.lines([-2, -1.2, -.4, .4, 1.2, 2].map(u => [[u * .34, z + .3], [u * 1.25, z + .3 + rise * (1 - (u * 1.25 / 3) ** 2)]]), { stroke: C(IRON), sw: Math.max(1, k * .04) }); f.poly([...arch, ...[...arch].reverse().map(([x, h]) => [x * 1.02, h + .2])], { fill: C(IRON), stroke: INK, sw: .9 }); f.poly([[-.12, top + .16], [.12, top + .16], [.05, top + .6], [-.05, top + .6]], { fill: C(IRON), stroke: INK, sw: .7 });
    const g = f.shift(0, 0, .05); g.rect(-b - .06, z - .22, b - a + .12, .52, { fill: C('#1f2f4a'), stroke: INK, sw: 1.2 }).rect(-b, z - .17, b - a, .42, { stroke: C(STONE), sw: Math.max(.8, k * .02) }).text('BOOKING OFFICE', 0, z - .08, .32, { 'text-anchor': 'middle', 'font-weight': 700, 'letter-spacing': .03, fill: C(STONE) }); if (ey > b) { const e = s.plane([0, b + .04, 0], [-1, 0, 0]); e.rect(.1, z - .22, d, .5, { fill: C(IRON), stroke: INK, sw: 1 }); }
  }, 'canopy');
  for (const y of [-2, 2]) globe(T, [-d + .1, y, z - .62], [-d + .1, y, z - .1]); for (const y of [-4.65, 4.65]) globe(T, [-.9, y, 3.3], [-.1, y, 3.6]);
}

// ------------------------------------------------------------------ the hotel
/** A head in a round frame, as there are between the windows of the first floor: kings, queens, statesmen. */
const portrait = (p, c, z, r, v) => { p.poly(ring(c, z, r, r, 20), { fill: v.c(pale(STONE, .1)), stroke: v.ink, sw: .8 }).poly(ring(c, z, r * .76, r * .76, 18), { fill: v.c(dark(STONE, .28)), stroke: v.ink, sw: .6 }); if (v.k > 9) p.poly([[c - r * .5, z - r * .55], [c + r * .5, z - r * .55], [c + r * .2, z - r * .2], [c + r * .3, z + r * .2], [c + r * .1, z + r * .55], [c - r * .25, z + r * .5], [c - r * .3, z], [c - r * .2, z - r * .2]], { fill: v.c(pale(STONE, .2)), stroke: v.ink, sw: .5 }); };
const SLATE = slates('#5a5f6b'), lead = paint('#6b6f7a'), HB = HOTEL.body;
/** One front of the hotel: five floors of windows, each floor in its own dress. `at`: the middle of each window along the wall. */
function floors(p, v, at, a, b, { lit = 5, seed = 1, low = HOTEL.low } = {}) {
  const C = q => v.c(q), [g, f1, f2, f3, f4] = HOTEL.floors, on = (i, n) => (i * 7 + n * 5 + seed) % lit < 2; p.rect(a, PAVE, b - a, .85, { fill: C(dark(STONE, .15)), stroke: v.ink, sw: .8 });
  at.forEach((c, i) => {
    pane(p, c, g[0], 1.6, g[1] - .8, v, { head: 'round', trim: pale(STONE, .2), frame: OAK, lit: on(i, 0) || i % 2 === 0, curtain: '#c9b48a', rows: 3 }); key(p, c, g[0] + g[1] - .02, v);
    pane(p, c, f1[0], 1.45, f1[1] - .7, v, { head: 'round', trim: STONE, frame: '#f1e8d0', lit: on(i, 1), blind: [.2, 0, .35][(i + seed) % 3], rows: 3 }); key(p, c, f1[0] + f1[1] + .02, v); pane(p, c, f2[0], 1.4, f2[1], v, { trim: STONE, frame: '#f1e8d0', lit: on(i, 2), blind: [0, .3, .15][(i + seed) % 3], hood: STONE, rows: 3 });
    pane(p, c, f3[0], 1.3, f3[1], v, { head: 'segment', trim: STONE, frame: '#f1e8d0', lit: on(i, 3), blind: [.35, 0, .2][(i * 2 + seed) % 3], rows: 2 }); pane(p, c, f4[0], 1.2, f4[1], v, { head: 'segment', trim: STONE, frame: '#f1e8d0', lit: on(i, 4), blind: [0, .4, .1][(i + seed) % 3], rows: 2 });
  });
  for (let i = 0; i + 1 < at.length; i++) portrait(p, (at[i] + at[i + 1]) / 2, 8.25, .42, v); for (const z of [13.7, 17.4]) p.rect(a, z, b - a, .2, { fill: C(STONE), stroke: v.ink, sw: .7 }); brackets(p, a, b, low - .5, v);
}
/** Corner stones over the ground floor. */
const corner = (p, x, m, v) => { const l = []; for (let z = 5.4, i = 0; z + .4 < HOTEL.low + .85; z += .46, i++) { const w = i % 2 ? .5 : .78; l.push(box2(m > 0 ? x : x - w, z, w, .43)); } p.polys(l, { fill: v.c(pale(STONE, .1)), stroke: v.ink, sw: .7 }); };
/** A balcony of stone all along a front, on brackets, with its parapet. */
const balcony = (p, a, b, z, v) => { const q = p.shift(0, 0, .72), C = c => v.c(c), l = []; q.rect(a, z + .1, b - a, .88, { fill: C(dark(STONE, .12)), stroke: v.ink, sw: .7 }); const n = Math.round((b - a) / 1.2), g = (b - a) / n; for (let i = 0; i < n; i++) l.push(ring(a + (i + .5) * g, z + .54, g * .3, .27, 14)); q.polys(l, { fill: C(dark(STONE, .5)), stroke: v.ink, sw: .6 }).rect(a, z + .96, b - a, .12, { fill: C(pale(STONE, .25)), stroke: v.ink, sw: .7 }); };
function hotel(T) {
  const { rect: [x0, y0, x1, y1], low, ground, top, pavilions, high } = HOTEL, wall = tiers([[ground, ashlar(STONE, { deep: true, course: .55 })], [Infinity, bricks(HB, { soot: .15 })]]), S1 = paint(STONE), S2 = paint(dark(STONE, .45)), [, e] = pavilions, main = [x0, pavilions[0][3], x1, e[1]];
  const dormer = (m, x, y, z, lit) => { const k = `d${y}`; m.box([x, y - .8, z], [x + 2.6, y + .8, z + 2.5], [SLATE, null, SLATE, S1], lead, null, [0, 0, 0, k]); m.box([x - .15, y - .95, z + 2.5], [x + 2.4, y + .95, z + 2.72], S1, lead, S2); m.detail(k, [-y - .8, z, -y + .8, z + 2.5], (p, v) => pane(p, -y, z + .5, .95, 1.6, v, { trim: STONE, frame: '#f1e8d0', sill: false, lit, rows: 2 })); };
  const ledge = (m, a, c, d, f, z) => m.box([a - .72, c, z - .16], [a + .02, f, z + .1], S1, S1, S2), cornice = (m, a, c, d, f, z) => m.box([a - .6, c - .3, z - .1], [d, f + .4, z + .42], S1, S1, S2);
  T.house({ name: 'hotel', rect: main, low, roof: { flat: .3 }, wall, seed: 21, cope: null, reach: { W: 1 }, brick: '#a88a54', stacks: [-72, -60, -46, -31].map(y => [x1 - 2.6, y, 1.2, 2.4, top + 2.4, top - 1.2]), more: m => { for (const z of [ground, 9.4]) ledge(m, ...main.slice(0, 2), main[2], main[3], z); cornice(m, main[0], main[1] + .3, main[2], main[3] - .4, low); frustum(m, [x0 + .15, main[1] + .1, x1 - .1, main[3] - .1], low + .3, top, 2.2, SLATE, lead); const n = 13; for (let i = 0; i < n; i += 1) dormer(m, x0 + .3, main[1] + (main[3] - main[1]) * (i + .5) / n, low + .42, i % 4 === 1); },
    fronts: { W: (p, v) => { const a = -main[3], b = -main[1], at = Array.from({ length: 13 }, (_, i) => a + (b - a) * (i + .5) / 13); floors(p, v, at, a, b, { seed: 3 }); for (const z of [ground, 9.4]) balcony(p, a, b, z, v); } } });
  for (const [i, [a, c, d, f]] of pavilions.entries()) T.house({ name: `hotel pavilion ${i}`, rect: [a, c, d, f], low: low + 1.4, roof: { flat: .3 }, wall, seed: 23 + i, cope: null, reach: { W: 1, N: i ? .5 : 0 }, more: m => { for (const z of [ground, 9.4]) ledge(m, a, c, d, f, z); cornice(m, a, c, d, f, low + 1.4); frustum(m, [a + .15, c + .15, d - .15, f - .15], low + 1.7, high - 1.4, 1.3, SLATE, lead); frustum(m, [a + 1.45, c + 1.45, d - 1.45, f - 1.45], high - 1.4, high, 2, SLATE, lead); m.box([a + 3.4, (c + f) / 2 - .01, high], [d - 3.4, (c + f) / 2 + .01, high + .9], (p, q, v) => { const x = q.map(z => z[0]), z = Math.min(...q.map(z => z[1])), u = Math.min(...x), w = Math.max(...x), l = []; for (let t = u; t <= w; t += .5) l.push([[t, z], [t, z + .9]]); p.lines([...l, [[u, z + .5], [w, z + .5]]], { stroke: v.c(IRON), sw: Math.max(1, v.k * .05) }); }, null); if (i) dormer(m, a + .5, (c + f) / 2, low + 1.8, true); },
    fronts: { W: (p, v) => { const at = [0, 1, 2].map(n => -f + (f - c) * (n + .5) / 3); floors(p, v, at, -f, -c, { seed: 5 + i, low: low + 1.4 }); corner(p, -f, 1, v); corner(p, -c, -1, v); for (const z of [ground, 9.4]) balcony(p, -f, -c, z, v); if (v.k > 5) p.shift(0, 0, .74).rect(-f + 1.2, ground + .16, f - c - 2.4, .74, { fill: v.c('#3a2420'), stroke: v.ink, sw: 1 }).text('GROSVENOR HOTEL', -(c + f) / 2, ground + .34, .54, { 'text-anchor': 'middle', 'font-weight': 700, fill: v.c('#e9c56a') }); }, ...(i ? { N: (p, v) => { floors(p, v, [0, 1, 2, 3].map(n => -d + (d - a) * (n + .5) / 4), -d, -a, { seed: 8, low: low + 1.4 }); corner(p, -d, 1, v); corner(p, -a, -1, v); for (const z of [ground, 9.4]) p.rect(-d, z - .1, d - a, .24, { fill: v.c(STONE), stroke: v.ink, sw: .8 }); } } : {}) } });
}
function all(T) {
  T.sky({ smoke: 1 }); const G = GROUNDS.filter(g => !g.rail), put = g => { if (g.kerbs) T.pavement(g.rect, { kerbs: g.kerbs, z: g.z, run: g.run }); else T.ground(g.kind, g.rect, { z: g.z, run: g.run, color: g.color }); }; G.filter(g => !g.z).forEach(put); T.gutter([STREET.kerb - .4, -92, STREET.kerb, 92], 'y').gutter([STREET.far, -92, STREET.far + .4, 92], 'y'); G.filter(g => g.z).forEach(put);
  station(T); canopy(T); hotel(T); for (const w of WALLS) T.wall(w.a, w.b, w.h, { z: PAVE, color: w.color }); for (const [i, b] of BLOCKS.entries()) terrace(T, { ...b, lit: b.side === 'E' ? 23 : 7, wood: WOODS[(i * 5) % 6], plain: b.body < 'c', head: b.body < 'c' ? 'segment' : 'flat', reach: { [b.side]: .5 } }); for (const p of LAMPS) T.lamp(p);
}
export const palaceRoad = townScene(28, 'Buckingham Palace Road', view(28), { haze: 115 }, T => { all(T); T.cabs({ front: { at: [-9.1, -7], heading: 270 }, back: { at: [-9.1, -.4], heading: 270 } }); T.people(STAND[28], { z: PAVE }); }, { day: '#cbc5c0', warm: [600, 360], wet: 1 });
