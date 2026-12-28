// Old Mill Road, on the afternoon when Basil Phipps sells the papers: the road over its bridge of brick,
// the mill on the stream, his carriage at the gate of the yard and, when it is there, the cab of the
// police. The game gives only the name of the road: all the rest is ours, after the water mills of Surrey,
// and stands where area/oldmill.mjs puts it: x to the east, y along the road to the north.
import { BARN, BRIDGE, DUST, HEDGES, HOUSE, MILESTONE, MILL, PLANTS, POLES, SIGNPOST, STREAM, TROUGH, TURN, WHEEL, YARD, view } from '../area/oldmill.mjs';
import { STANDING } from './bodies.mjs';
import { tiles } from './facades.mjs';
import { Figure } from './figure.mjs';
import { phaeton, police } from './four-wheels.mjs';
import { hills } from './ground.mjs';
import { sky } from './leatherhead.mjs';
import { NOW, at as hours, hue } from './light.mjs';
import { block } from './masonry.mjs';
import { flower, foliage, plant } from './plants.mjs';
import { CREAM, INK, bricks, boarded, box2, dark, dice, mix, paint, pale, pane, ring, slates, tiers, Town, townScene } from './town.mjs';

const BRICK = '#a5583c', BOARD = '#d9d0b8', TAR = '#4b433d', OAK = '#7a5c3e', STONE = '#d9d0b8', GREEN = '#66793c', MEADOW = '#8b9a52', EARTH = '#7d6a48', WATER = '#5d7f82', POST = '#e9e4d3';
/** Who the game can bring here, where the picture gives them room: [x, y, turned to the left, ground]. */
export const STAND = { 103: { holmes: [-.7, 3.3], watson: [-1.85, 2.35], lestrade: [1.95, 3.3, true], straker: [-3.1, 2.3], basil: [.75, 9.3], german: [1.75, 9.7, true] } };
/** Where the carriages stand: the back axle, and where they look. */
export const CARRIAGES = { police: { at: [4.5, 11.5], heading: 270 }, basil: { at: [-3.4, 20.5], heading: 312 } };

// ------------------------------------------------------------------ the land and the water
function ground(T) {
  const { s, night } = T, r = dice(103), { y: [w0, w1], z, slope, east, steep } = STREAM, V = -1.8, { x: [b0, b1], y: [d0] } = BRIDGE; sky(s, night, r, s.camera.hy / 720); hills(s, night, r); T.first = s.out.length;
  const piece = (l, c) => { const m = l.reduce((a, p) => a.map((v, i) => v + p[i] / l.length), [0, 0, 0]), q = T.veil(c, Math.max(0, T.deep(m))); s.poly(l, { fill: q, stroke: q, sw: .8 }); }, tuft = (n, at, c, h = .16) => { const l = []; for (let i = 0; i < n; i++) { const p = at(); if (p && T.deep(p) > 1) l.push([p, [p[0] + r.range(-.05, .05), p[1], p[2] + h * (.6 + r() * .8)]]); } for (const q of l) s.line(q, { stroke: T.veil(c, T.deep(q[0])), sw: 1.1, op: .75, cap: 'round' }); };
  T.ground('grass', [-90, w1 + steep, 0, 260], { color: MEADOW, run: 'y' }).ground('grass', [6, w1 + steep, 120, 260], { color: MEADOW, run: 'y' });
  // A few long strips of other fields, beyond the road.
  for (const [a, b, c, d, q] of [[14, 40, 90, 60, '#b7a85a'], [14, 74, 110, 110, '#a3a862'], [-80, 62, -14, 96, '#b7a85a']]) piece([[a, b, 0], [c, b, 0], [c, d, 0], [a, d, 0]], q);
  for (const y of YARD) T.ground('gravel', y, { run: 'y' });
  // The bank on the side of the mill, the stream, and the meadow that comes down to it.
  for (const [a, b] of [[-90, MILL.rect[0]], [MILL.rect[2], b0], [b1, 90]]) piece([[a, w1, z], [b, w1, z], [b, w1 + steep, 0], [a, w1 + steep, 0]], mix(EARTH, MEADOW, .35));
  for (const [a, b] of [[-90, b0], [b1, 90]]) T.ground('water', [a, w0, b, w1], { z, color: hours({ dawn: '#97a1ae', morning: WATER, afternoon: '#6a898a', evening: '#c08f8c', night: WATER }) });
  { const f = s.floor(z), [m0, , m1] = MILL.rect, q = T.veil(hue(mix(WATER, BRICK, .42), '#2c2f45'), 16); f.poly([[m0, 10.2], [m1 - .3, 10.2], [m1, w1 + .2], [m0, w1 + .2]], { fill: q, stroke: undefined, sw: undefined, op: .75 }); const l = (n, x0, x1, y0, y1, w) => Array.from({ length: n }, () => { const x = r.range(x0, x1), y = r.range(y0, y1); return [[x, y], [x + w * (.5 + r()), y]]; }); f.lines(l(60, -30, -.6, w0 + .1, w1 - .1, .9), { stroke: T.veil(pale(WATER, .55), 12), sw: 1.2, op: .7 }).lines(l(40, -30, -.6, w0 + .1, w1 - .1, 1.2), { stroke: T.veil(dark(WATER, .4), 12), sw: 1.1, op: .55 }); }
  const chop = [-90, -40, -26, -18, -12, -7, V]; for (let i = 0; i + 1 < chop.length; i++) for (const [t0, t1, c] of [[0, .4, MEADOW], [.4, .8, dark(MEADOW, .07)], [.8, 1, mix(MEADOW, EARTH, .5)]]) { const P = (x, t) => [x, slope + (w0 - slope) * t, z * t]; piece([P(chop[i], t0), P(chop[i + 1], t0), P(chop[i + 1], t1), P(chop[i], t1)], c); }
  piece([[7.8, east, 0], [90, east, 0], [90, w0, z], [7.8, w0, z]], dark(MEADOW, .06)); T.ground('grass', [-90, -60, 0, slope], { color: MEADOW, run: 'y' }).ground('grass', [V, slope, 0, d0], { color: MEADOW, run: 'y' }).ground('grass', [6, -60, 120, 1.4], { color: MEADOW }).ground('grass', [6, 5, 120, east], { color: MEADOW }).ground('grass', [6, east, 7.8, d0], { color: MEADOW, run: 'y' });
  // The flat grass beside the road hides the foot of the bank from here.
  const [ex, , ez] = s.camera.at, over = p => ez + (p[2] - ez) * (V - ex) / (p[0] - ex) > .02 ? p : null;
  tuft(260, () => { const t = r(), x = r.range(-17, V); return over([x, slope + (w0 - slope) * t, z * t]); }, '#5c6d32'); tuft(120, () => over([r.range(-17, V), w0 - .1, z + .05]), '#55682f', .42);
  T.ground('road', [6, 1.4, 60, 5], { color: DUST }).ground('road', [0, -60, 6, 260], { run: 'y', color: DUST }); { const f = s.floor(.003), c = T.veil(pale(DUST, .45), 8); for (const x of [1.5, 3, 4.6]) f.poly([[x - .16, -1], [x + .16, -1], [x + .14, 40], [x - .14, 40]], { fill: c, op: .4 }); }
  // The grass comes unevenly over the edges of the road.
  for (const [x, n, y0, y1] of [[0, 150, -1, d0], [0, 90, 14, 40], [6, 70, 5, d0], [6, 90, 14, 40]]) tuft(n, () => [x + r.range(-.25, .16), r.range(y0, y1), 0], '#6d7d3a', .13); tuft(30, () => [r.range(6.2, 8), 5 + r.range(-.12, .2), 0], '#6d7d3a', .13);
}

// ------------------------------------------------------------------ the mill
const white = { trim: CREAM, curtain: null, cols: 3, rows: 3 }, low = { trim: 'brick', head: 'segment', curtain: null, cols: 3, rows: 3 };
function mill(T) {
  const { rect, brick: b, low: eaves, top, floors, south, east, hoist, door: D } = MILL, [x0, y0, x1, y1] = rect, [h0, h1] = hoist.y, [z0, z1] = hoist.z, board = boarded(BOARD, { up: false, gap: .2 }), roof = slates('#5d6068');
  // Only the side of the stream goes down to the water; on the others the yard is in front of it.
  T.house({ name: 'mill', rect, base: 0, low: eaves, roof: { axis: 'x', top, over: .35 }, wall: tiers([[b, bricks(BRICK)], [Infinity, board]]), tiles: roof, edge: '#cfc6ad', seed: 5, reach: { E: hoist.out + .3, S: .1 },
    more: m => { const wet = tiers([[-.9, bricks(dark(BRICK, .35))], [Infinity, bricks(BRICK)]]); m.box([x0, y0, STREAM.z], [x1, STREAM.y[1] + STREAM.steep, 0], wet, null); const c = paint('#cfc6ad'); m.box([x0 - .06, y0 - .06, b - .02], [x1 + .06, y1 + .06, b + .12], c, c, paint(dark('#cfc6ad', .4))); block(m, { rect: [x1 + .01, h0, x1 + hoist.out, h1], low: z1, top: z1 + .95, axis: 'x' }, z0, { wall: board, roof, soffit: paint('#4a4038'), edge: c, over: .16, tag: 'L' }); m.box([x1 + .01, h0, z0 - .16], [x1 + hoist.out, h1, z0], paint(OAK), null, paint(dark(OAK, .45))); },
    fronts: {
      S: (p, v) => { floors.forEach(([z, h], i) => south.forEach((c, j) => pane(p, c, z, i ? 1.05 : 1.15, h, v, { ...(i ? white : low), lit: i === 0 && j === 3 }))); p.poly(ring(WHEEL.x, WHEEL.z, .42, .42, 16), { fill: v.c('#cbbf9f'), stroke: v.ink, sw: 1 }); for (const c of [-19.4, -13.2, -9.2]) p.poly(ring(c, 2.75, .16, .16, 10), { fill: v.c('#3a3438'), stroke: v.ink, sw: .8 }); },
      E: (p, v) => {
        floors.forEach(([z, h], i) => east.forEach((c, j) => pane(p, c, z, i ? 1.05 : 1.1, h, v, { ...(i ? white : low), lit: i === 0 && j === 0 }))); const leafs = (z, h, w, step) => { p.rect(D - w / 2 - .1, z - .05, w + .2, h + .15, { fill: v.c('#cfc6ad'), stroke: v.ink, sw: .9 }); for (const m of [0, 1]) { p.rect(D - w / 2 + m * w / 2, z, w / 2, h, { fill: v.c('#3f5a52'), stroke: v.ink, sw: .9 }); if (v.k > 14) p.lines([1, 2, 3].map(i => { const x = D - w / 2 + m * w / 2 + i * w / 8; return [[x, z + .05], [x, z + h - .05]]; }), { sw: .6, op: .6 }); } if (step) p.rect(D - w / 2 - .2, z - .14, w + .4, .12, { fill: v.c('#c9bd9f'), stroke: v.ink, sw: .8 }); };
        leafs(.05, 2.25, 1.5, false); leafs(4, 1.95, 1.3, true); leafs(6.35, 1.2, 1.2, true);
        // An old stone, worn flat, leans on the wall.
        const q = p.shift(0, 0, .16), c = [21.1, .62]; p.poly(ring(...c, .6, .6, 28), { fill: v.c(dark('#b9b09a', .35)), stroke: v.ink, sw: .9 }); q.poly(ring(c[0] + .05, c[1], .6, .6, 28), { fill: v.c('#c4bba4'), stroke: v.ink, sw: 1 }).poly(ring(c[0] + .05, c[1], .1, .1, 10), { fill: v.c('#3a3438') }); if (v.k > 14) q.lines(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return [[c[0] + .05 + Math.cos(a) * .16, c[1] + Math.sin(a) * .16], [c[0] + .05 + Math.cos(a + .25) * .54, c[1] + Math.sin(a + .25) * .54]]; }), { sw: .7, op: .7 });
      },
      EL: (p, v) => { const c = (h0 + h1) / 2; p.rect(c - .42, z0 + .15, .84, 1.5, { fill: v.c('#3f5a52'), stroke: v.ink, sw: .9 }).lines([[[c, z0 + .15], [c, z0 + 1.65]]], { sw: .8 }); },
    } });
  // A sack goes up on the chain.
  const X = x1 + hoist.out - .45, Y = (h0 + h1) / 2, Z = 5.4; T.add(ring(X, Y, .3, .3, 8), [1.2, z0 - .2], s => { const c = T.tint([X, Y, 0]); s.line([[X, Y, z0 - .1], [X, Y, Z + .95]], { stroke: c('#2f2c30'), sw: 1.6 }); sack(T, [X, Y, Z], 1); }, 'hoist');
}
/** A sack of flour, tied at the neck. */
const sack = (T, at, k = 1) => T.s.turned([[.2, 0], [.27, .1], [.28, .4], [.22, .64], [.07, .72], [.12, .82]].map(([r, z]) => [r * k, z * k]), at, T.tint(at)('#d8c9a0'), { shine: .3, hatch: false });
/** The wheel turns under the water that comes along the trough to half its height. */
function wheel(T) {
  const { x, y: [y0, y1], z, r: R, paddles: n } = WHEEL, W = STREAM.z; T.add([x - R, y0 - .1, x + R, MILL.rect[1] - .06], [W - .3, z + R + .1], s => {
    const c = T.tint([x, y0, 0]), wood = c('#80623f'), wet = c('#4e4334'), P = (a, k, y) => [x + Math.cos(a) * k, y, z + Math.sin(a) * k], A = i => i * 2 * Math.PI / n, deep = p => s.view(p)[1], up = p => p[2] > W, path = l => 'M' + l.map(p => s.project(p).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', hoop = (y, fill) => { const l = k => Array.from({ length: 49 }, (_, i) => P(i * Math.PI / 24, k, y)).map(p => [p[0], p[1], Math.max(p[2], W - .05)]); s.path(path(l(R)) + path(l(R - .34)), { fill, stroke: INK, sw: 1, 'fill-rule': 'evenodd' }); }, arms = (y, fill) => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + .2, d = [-Math.sin(a) * .075, Math.cos(a) * .075], q = (k, m) => { const p = P(a, k, y); return [p[0] + d[0] * m, y, p[2] + d[1] * m]; }; s.poly([q(R - .3, -1), q(R - .3, 1), q(.3 - R, 1), q(.3 - R, -1)], { fill, stroke: INK, sw: .9 }); } };
    hoop(y1, wet); arms(y1, wet); s.line([[x, y1 + .3, z], [x, y0 - .2, z]], { sw: 9, stroke: INK }).line([[x, y1 + .3, z], [x, y0 - .2, z]], { sw: 7, stroke: c('#4a3a2c') });
    const parts = []; for (let i = 0; i < n; i++) { const a = A(i), b = A(i + 1), m = (a + b) / 2; if (!up(P(m, R - .34, y0))) continue; parts.push([deep(P(m, R - .34, (y0 + y1) / 2)), [P(a, R - .34, y0), P(b, R - .34, y0), P(b, R - .34, y1), P(a, R - .34, y1)], Math.sin(m) < .2 ? wet : wood]); parts.push([deep(P(a, R - .1, (y0 + y1) / 2)) - .01, [P(a, R - .34, y0), P(a + .05, R + .04, y0), P(a + .05, R + .04, y1), P(a, R - .34, y1)], c('#93734a')]); }
    for (const [, l, fill] of parts.sort((a, b) => b[0] - a[0])) s.poly(l, { fill, stroke: INK, sw: .8 }); hoop(y0, wood); arms(y0, c('#8d6c44')); s.poly(ring(0, 0, .26, .26, 14).map(([a, b]) => [x + a, y0 - .02, z + b]), { fill: c('#4a3a2c'), stroke: INK, sw: 1 });
    // Water runs off the lowest buckets, and foams under them.
    const g = dice(7), fall = Array.from({ length: 22 }, () => { const a = Math.PI + g.range(.5, 1.35), p = P(a, R - .1, y0 - .03), e = Math.max(W, p[2] - g.range(.2, .7)); return [p, [p[0] - .04, p[1], e]]; }); for (const l of fall) s.line(l, { stroke: c('#eef3ee'), sw: 1.4, op: .75, cap: 'round' }); for (let i = 0; i < 34; i++) { const a = g() * 6.28, q = Math.sqrt(g()); s.poly(ring(x + Math.cos(a) * q * 2.2, y0 - .25 + Math.sin(a) * q * .55, g.range(.08, .26), g.range(.03, .09), 9).map(p => [...p, W + .02]), { fill: c('#f1f4ec'), op: .8 }); }
  }, 'wheel');
  const { x: [a, b], y: [d0, d1], z: [t0, t1], posts } = TROUGH; T.mass({ name: 'trough', foot: [a, d0, b, d1], z: [W, t1] }, m => { const c = paint('#86694a'), q = paint('#5b4836'); for (const p of posts) { for (const y of [d0 + .02, d1 - .16]) m.box([p, y, W], [p + .16, y + .14, t0 - .14], c, null, null); m.box([p - .02, d0 - .05, t0 - .14], [p + .18, d1 + .05, t0], c, c, q); } m.box([a, d0, t0], [b, d1, t1], c, c, q); });
  T.add(box2(b - 1.4, d0 + .06, 1.4, d1 - d0 - .12), [t1 + .001, t1 + .02], s => s.floor(t1).poly(box2(b - 9, d0 + .1, 9, d1 - d0 - .2), { fill: T.tint([b, d0, t1])(pale(WATER, .25)), stroke: INK, sw: .7 }), 'race');
}
/** The house of the miller across the yard, and the barn behind it. */
function farm(T) {
  const [x0, , x1] = HOUSE.rect, m = (x0 + x1) / 2; T.house({ name: 'house of the miller', rect: HOUSE.rect, base: 0, low: HOUSE.low, roof: { axis: 'x', top: HOUSE.top, over: .3 }, wall: bricks('#a86248'), tiles: tiles('#a5533a'), edge: '#e4dabd', stacks: HOUSE.stacks, brick: '#9a5540', seed: 8, fronts: { S: (p, v) => { for (const [i, c] of [x0 + 1.6, m, x1 - 1.6].entries()) { if (i !== 1) pane(p, c, 1, 1.2, 1.35, v, { trim: CREAM, curtain: '#efe6cc' }); pane(p, c, 3.25, 1.1, 1.15, v, { trim: CREAM, rows: 2, lit: i === 2, curtain: '#efe6cc' }); } p.rect(m - .6, 0, 1.2, 2.3, { fill: v.c(CREAM), stroke: v.ink, sw: .9 }).rect(m - .46, 0, .92, 2.1, { fill: v.c('#3f5a52'), stroke: v.ink, sw: .8 }).rect(m - .8, 2.34, 1.6, .12, { fill: v.c(CREAM), stroke: v.ink, sw: .8 }); }, E: (p, v) => pane(p, 30, 3.25, 1, 1.15, v, { trim: CREAM, rows: 2, curtain: '#efe6cc' }) } });
  T.house({ name: 'barn', rect: BARN.rect, base: 0, low: BARN.low, roof: { axis: 'x', top: BARN.top, over: .3 }, wall: tiers([[.5, bricks(BRICK)], [Infinity, boarded(TAR, { up: false, gap: .22 })]]), tiles: tiles('#9d5a40'), edge: '#6b5a48', seed: 9, fronts: { S: (p, v) => p.rect(-9, 0, 2.6, 2.7, { fill: v.c('#2a2320'), stroke: v.ink, sw: .9 }).rect(-9, 0, 1.1, 2.7, { fill: v.c('#6d5a45'), stroke: v.ink, sw: .8 }) } });
  for (const [x, y, k] of [[-7.4, 14.8, 1], [-6.8, 14.7, .95], [-7.1, 14.35, 1.02]]) T.add(ring(x, y, .27, .27, 8), [0, .8], () => sack(T, [x, y, 0], k), 'sack'); { const at = [-7.7, 23.4, 0]; T.add(ring(at[0], at[1], .36, .36, 10), [0, .95], s => s.turned([[.27, 0], [.34, .3], [.35, .5], [.27, .9]], at, T.tint(at)('#7d5c3c'), { cap: T.tint(at)('#5d8288') }), 'butt'); }
}

// ------------------------------------------------------------------ the road
function bridge(T) {
  const { x: [x0, x1], y: [y0, y1], wall: h, thick: t } = BRIDGE, look = bricks(BRICK), cope = paint(STONE); for (const x of [x0, x1 - t]) { T.wall([x + t / 2, y0 + .62], [x + t / 2, y1 - .62], h, { t, look, cope: STONE, name: 'parapet' }); for (const y of [y0, y1 - .6]) T.mass({ name: 'pier', foot: [x - .1, y, x + t + .1, y + .6], z: [0, h + .4], look: undefined }, m => m.box([x - .1, y, 0], [x + t + .1, y + .6, h + .2], look, null).box([x - .16, y - .06, h + .2], [x + t + .16, y + .66, h + .34], cope, cope, paint(dark(STONE, .4)))); }
}
/** Hawthorn, cut every winter: a long body of leaves with an uneven top. One sees the side towards the road, and the end where it begins. */
function hedge(T, { rect: [x0, y0, x1, y1], h }) {
  const top = y => h + .09 * Math.sin(y * 1.9) + .06 * Math.sin(y * 4.7 + 1), r = dice(Math.round(x0 * 7 + y0)); T.add([x0, y0, x1, y1], [0, h + .2], s => {
    const [ex, ey] = s.camera.at, east = ex < x0, x = east ? x0 : x1, a = Math.max(y0, ey + .6), n = Math.ceil((y1 - a) / .4), c = T.tint([x, (a * 3 + y1) / 4, 0]), k = s.scale([x, a, 1]), body = c(dark(GREEN, east ? .22 : .08)), up = Array.from({ length: n + 1 }, (_, i) => { const y = a + (y1 - a) * i / n; return [x, y, top(y) + (i % 2 ? .04 : -.03)]; });
    s.poly([[x, a, 0], ...up, [x, y1, 0]], { fill: body, stroke: body, sw: .8 }); const side = s.plane([x, 0, 0], [0, 1, 0]); if (k > 5) foliage(side, q => { const y = a + (y1 - a) * q() ** 1.7; return [y, .06 + q() * (top(y) - .04)]; }, Math.min(900, Math.round((y1 - a) * 44)), dark(GREEN, east ? .16 : .02), r, { size: Math.max(.12, 4.2 / k), tones: [.3, .1, -.2], v: c });
    s.line(up, { sw: Math.max(.8, k / 34), stroke: c('#2f3818') }); if (ey >= y0) return; const e = Array.from({ length: 9 }, (_, i) => [x0 + (x1 - x0) * i / 8, y0, top(y0) + (i % 2 ? .06 : -.02) - .12 * (i / 4 - 1) ** 2]), face = c(dark(GREEN, .02)); s.poly([[x0, y0, 0], ...e, [x1, y0, 0]], { fill: face, stroke: face, sw: .8 }); const front = s.plane([0, y0, 0], [1, 0, 0]); foliage(front, q => [x0 + .04 + q() * (x1 - x0 - .08), .06 + q() * (h - .1)], 110, GREEN, r, { size: Math.max(.12, 4.2 / k), v: c }); s.line([[x0, y0, 0], ...e, [x1, y0, 0]], { sw: Math.max(.8, k / 34), stroke: c('#2f3818') });
  }, 'hedge');
}
/** Posts of cast iron, white, with a hand at the end of each arm. */
function signpost(T) {
  const { at: [x, y], high: H, arms } = SIGNPOST; T.add(ring(x, y, .14, .14, 8), [0, H + .2], s => {
    const c = T.tint([x, y, 0]), far = arms.filter(a => a.to[1] > .5), near = arms.filter(a => a.to[1] <= .5), arm = ({ to: [u, v], text }) => { const z = H - .5 - arms.findIndex(a => a.text === text) * .32, m = v ? -1 : 1, p = s.plane([x + (v ? -.02 : 0), y - (u ? .06 : 0), z], [u * m, v * m, 0]), [name, miles] = text.split(/ (?=\d+$)/), X = l => l.map(([a, b]) => [a * m, b]); p.poly(X([[.05, 0], [1, 0], [1.1, .05], [1.2, .1], [1.2, .15], [1.1, .19], [1, .24], [.05, .24]]), { fill: c(POST), stroke: INK, sw: 1.1 }).line(X([[1.1, .05], [1.06, .12], [1.1, .19]]), { sw: .8 }); const size = name.length > 9 ? .092 : .112; p.text(name, m > 0 ? .1 : -1.04, .08, size, { 'font-weight': 700, fill: c('#1d1a20') }); p.text(miles, m > 0 ? 1.05 : -.1, .075, .125, { 'text-anchor': 'end', 'font-weight': 700, fill: c('#1d1a20') }); };
    s.poly(ring(x + .1, y - .05, .22, .14, 18).map(p => [...p, .004]), { fill: '#100a0c', op: .35 }); far.forEach(arm); s.turned([[.13, 0], [.13, .1], [.095, .16], [.095, .62], [.115, .66], [.07, .74], [.055, H - .1], [.085, H - .06], [.085, H], [.03, H + .06], [.05, H + .11], [.01, H + .19]], [x, y, 0], c(POST), { shine: .35, hatch: false }); near.forEach(arm);
  }, 'signpost');
}
/** Portland stone with two faces, so that it can be read from both sides. */
function milestone(T) {
  const { at: [x, y], faces } = MILESTONE, w = .23, d = .16, H = .84; T.add([x - w, y - d, x + w, y + .1], [0, H + .1], s => {
    const c = T.tint([x, y, 0]), A = [x - w, y, 0], B = [x, y - d, 0], C = [x + w, y, 0], up = ([a, b], z = H) => [a, b, z], write = (p, l) => l.forEach((t, i) => p.text(t, .14, H - .25 - i * .13, t.length < 3 ? .12 : .05, { 'text-anchor': 'middle', 'font-weight': 700, fill: c('#3a3438') })); s.poly(ring(x + .1, y - .05, .36, .16, 18).map(p => [...p, .004]), { fill: '#100a0c', op: .35 });
    s.poly([A, B, up(B), up(A)], { fill: c('#e3dbc4'), stroke: INK, sw: 1 }); s.poly([B, C, up(C), up(B)], { fill: c('#cfc5aa'), stroke: INK, sw: 1 }); s.poly([up(A), up(B), up(C), [x + w, y + .1, H + .1], [x - w, y + .1, H + .1]], { fill: c('#efe8d3'), stroke: INK, sw: 1 }); write(s.plane(A, [w, -d, 0]), faces[0]); write(s.plane(B, [w, d, 0]), faces[1]);
    const g = dice(4), l = []; for (let i = 0; i < 22; i++) { const u = x + g.range(-.34, .34); l.push([[u, y - .17, 0], [u + g.range(-.05, .05), y - .17, g.range(.08, .24)]]); } for (const q of l) s.line(q, { stroke: c('#6d7d3a'), sw: 1.3, cap: 'round' });
  }, 'milestone');
}
function telegraph(T) {
  POLES.forEach(([x, y], i) => { if (T.deep([x, y, 0]) > .5) T.add(ring(x, y, .14, .14, 8), [0, 7.8], s => { const c = T.tint([x, y, 0]), k = s.scale([x, y, 5]), arm = z => { const w = Math.max(1.4, k * .09); s.line([[x - .72, y - .1, z], [x + .72, y - .1, z]], { sw: w + 1.4 }).line([[x - .72, y - .1, z], [x + .72, y - .1, z]], { sw: w, stroke: c('#7d6248') }); for (const u of [-.6, .6]) s.line([[x + u, y - .1, z + .03], [x + u, y - .1, z + .18]], { sw: Math.max(1.6, k * .06), stroke: c('#e9e4d3') }); }; s.turned([[.13, 0], [.09, 7.6], [.01, 7.7]], [x, y, 0], c('#6d5640'), { hatch: false }); arm(6.6); arm(7.15); }, 'pole'); if (!POLES[i + 1]) return;
    // The wires hang a little between one pole and the next.
    T.add([[x, Math.max(y, T.s.camera.at[1] + .6)], [x, POLES[i + 1][1]]], [4.6, 7.4], s => { const [a, b] = [y, POLES[i + 1][1]]; for (const z of [6.78, 7.33]) for (const u of [-.6, .6]) { const l = Array.from({ length: 33 }, (_, j) => { const t = j / 32; return [x + u, a + (b - a) * t - .1, z - 2.6 * t * (1 - t)]; }).filter(p => T.deep(p) > .5); s.line(l, { stroke: T.veil('#2b2830', 14), sw: .9, op: .8 }); } }, 'wires'); });
}
/** The cab of the police, that comes and goes with constable Eleven, and the carriage that Basil brought. */
function carriages(T) {
  const { police: P, basil: B } = CARRIAGES, foot = ({ at: [x, y], heading }, w, l) => { const a = heading * Math.PI / 180, F = [Math.cos(a), Math.sin(a)], U = [F[1], -F[0]]; return [[-w, -.8], [w, -.8], [w, l], [-w, l]].map(([u, v]) => [x + U[0] * u + F[0] * v, y + U[1] * u + F[1] * v]); };
  T.add(foot(P, .85, 4.9), [0, 2.9], s => T.waiting.push(police(s, P, T.night)), 'cab of the police');
  T.add(foot(B, .95, 4.9), [0, 2.4], s => s.group({ 'data-who': 6, 'data-at': 'standing', 'data-pose': 'alone', display: 'none' }, () => phaeton(s, B.at, B.heading, T.night)), 'phaeton');
}
export const oldMillRoad = townScene(103, 'Old Mill Road', view(103), { turn: TURN, haze: 150, air: '#e6e0c2', dusk: '#6b7fc0' }, (T, s) => {
  ground(T); mill(T); wheel(T); farm(T); bridge(T); HEDGES.forEach(h => { if (T.deep([h.rect[0], h.rect[3], 0]) > 1) hedge(T, h); }); signpost(T); milestone(T); telegraph(T); carriages(T);
  PLANTS.map((p, i) => [p, i]).sort(([a], [b]) => T.deep([...b.at, 0]) - T.deep([...a.at, 0])).forEach(([p, i]) => { const at = [...p.at, p.at[1] > STREAM.slope && p.at[1] < 8.6 && (p.at[0] < 0 || p.at[1] > STREAM.east) ? STREAM.z * (p.at[1] - 2.4) / 6.2 : 0]; if (T.deep(at) > 1) T.add(ring(...p.at, p.r / 2, p.r / 2, 10), [at[2], p.h], () => plant(s, p, at, { veil: T.veil, night: T.night, turn: TURN, r: dice(300 + i) }), p.kind); });
  const g = dice(12); for (const x of [-20.6, -20.1, -19.5, -11.6, -11.2, -10.9, -6.9, -6.5, -4.9, -4.5, -4.2]) { const y = 8.45 + g() * .2; T.add(ring(x, y, .12, .12, 6), [STREAM.z, -.3], () => flower(s, 'rush', [x, y, STREAM.z + .12], .3, { veil: T.veil, night: T.night, turn: TURN, r: g }), 'rush'); }
  T.people(STAND[103], { z: 0, dress: 'street' });
}, { day: '#d3cdc4', dusk: '#4356a0', warm: [760, 380], wet: 0, mist: [[420, 560, 420, 16, .4]], pools: [] });

/** The same place from the window of the cab, as it stops before the yard: the mill, and Basil's carriage with the
 *  two of them beside it, for as long as the game leaves them there. The scene has its eye in the cab, that goes north to south. */
export function fromTheCab(s, night) {
  const keep = s.glows, T = new Town(s, { night, turn: TURN, seed: 9, haze: 150, air: '#e6e0c2', dusk: '#6b7fc0' }), man = ([x, y], flip, draw) => s.stand([x, y, 0], () => { const [X, Y] = s.project([x, y, 0]), k = s.scale([x, y, 0]) / 100, f = new Figure(s.id('m')); f.grip = 'knob'; f.back = flip; draw(f); s.poly(ring(x, y, .34, .2, 28).map(p => [...p, .003]), { fill: '#100a0c', op: .42 }).raw(`<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) scale(${(flip ? -k : k).toFixed(4)} ${k.toFixed(4)})">${f.svg()}</g>`); }), of = id => ({ 'data-in': 103, 'data-object': id });
  T.ground('grass', [-90, 12, 0, 60], { color: MEADOW, run: 'y' }); for (const y of YARD) T.ground('gravel', y, { run: 'y' }); T.ground('road', [0, 0, 6, 60], { run: 'y', color: DUST }); mill(T);
  T.add([-5.6, 14.6, .1, 22], [0, 2.4], () => s.group(of(6), () => phaeton(s, CARRIAGES.basil.at, CARRIAGES.basil.heading, night)), 'phaeton'); T.add(box2(.3, 19.9, .6, .6), [0, 1.95], () => s.group(of(6), () => man([.6, 20.25], true, f => STANDING.basil.street(f))), 'basil'); T.add(box2(.5, 19.1, .6, .6), [0, 1.95], () => s.group(of(104), () => man([.8, 19.45], false, f => STANDING.german.home(f))), 'german'); T.paint(); s.glows = keep;
}
