// Rooms 20 to 23, the platforms of King's Cross. One and two are the Metropolitan
// Railway's, three and four the Great Northern's. Every platform is drawn from the
// same plan, in metres: x from the eye towards the rails, y along them, z = 0 on the
// platform. The rails of this platform are on the right in one and two, on the left
// in three and four: `m` turns the plan over.
import { seen } from '../area/kingscross.mjs';
import { standing } from './cast.mjs';
import { INK, Scene, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';
import { carriages } from './carriages.mjs';
import { NOW, at as hours, hue, roofGlass } from './light.mjs';
import { metropolitan } from './metropolitan.mjs';
import { single } from './single.mjs';
import { TRAIN, beside } from './spots.mjs';
import { steam } from './stock.mjs';

const EDGE = 3.3, RAIL = -.62, NEAR = 4.85, FAR = 8.35, ACROSS = 9.9, IRON = '#2c3a36', BRICK = '#b08a56', SOOT = '#5d4a38', SLAB = '#b9ab8c', WHITE = '#efe6cc';
const PLAN = {
  1: { m: 1, wall: -4, other: 13.4, spring: 4.4, rise: 4.8, glass: [52, 128], bay: 4, depth: 62, exit: "WAY OUT", bridge: 'TO PLATFORM 2', train: { kind: 'met', near: 4, far: 5 } },
  2: { m: 1, wall: -4, other: 13.4, spring: 4.4, rise: 4.8, glass: [52, 128], bay: 4, depth: 62, exit: 'PLATFORMS 3 &amp; 4', bridge: 'TO PLATFORM 1', train: { kind: 'met', near: 4, far: 5 } },
  3: { m: -1, wall: -5, other: 27, spring: 5.2, rise: 15.5, glass: [24, 156], bay: 6, depth: 51, exit: 'PLATFORMS 1 &amp; 2', train: { kind: 'gnr', near: 2, far: 2 } },
  4: { m: -1, wall: -5, other: 27, spring: 5.2, rise: 15.5, glass: [24, 156], bay: 6, depth: 84, exit: 'WAITING ROOM', train: { kind: 'gnr', near: 5, far: 6 } },
};

/** Where people stand, towards the rails and ahead of the eye; and the same points on the plan. */
const PEOPLE = { holmes: [-.75, 4.7], watson: [.75, 5.15, true], lestrade: [.12, 6.6], basil: [-1.72, 5.9], tricia: [1.72, 5.7, true], german: [-2.75, 6.7] };
export const STAND = Object.fromEntries([1, 2, 3, 4].map(n => [19 + n, Object.fromEntries(Object.entries(PEOPLE).map(([who, [x, y]]) => [who, seen(19 + n, [PLAN[n].m * x, y])]))]));

export const platform = number => light => {
  const g = PLAN[number], { m } = g, night = light === 'night', met = m > 0;
  const s = new Scene({ camera: { at: [0, 0, 1.6], f: 720, hy: 424, cx: met ? 590 : 1010 }, seed: 20 + number }), r = s.random, X = x => m * x, v = { s, g, m, met, night, r, X, number, lamps: [] };
  s.raw(`<rect width="1600" height="720" fill="${(([a, b]) => s.down([0, a], [.6, b]))(hours({ dawn: ['#c3b4c4', '#ffdfce'], morning: ['#dfd3ab', '#fbf0cd'], afternoon: ['#cdd6c0', '#ffe8b0'], evening: ['#a4738a', '#ffbe80'], night: ['#0f1a4c', '#3a4f9e'] }))}"/>`);
  if (number === 4) outside(v); else end(v);
  vault(v); sideWall(v, false); rails(v); if (met) bridge(v);
  // Lamps beyond the rails shine from behind whatever stands in between.
  if (night) for (const l of v.lamps) halo(s, l);
  // The trains: across the rails only the carriages, for they run the other way.
  const place = (x, y) => ({ x: X(x), y, z: RAIL, side: m }), engine = met ? metropolitan : single, seen = {};
  const shadow = (x, y0, y1) => s.poly([[X(x - 1.5), y0, RAIL - .1], [X(x + 1.5), y0, RAIL - .1], [X(x + 1.5), y1, RAIL - .1], [X(x - 1.5), y1, RAIL - .1]], { fill: '#08060a', op: .55 });
  s.group({ 'data-train': 'far', display: 'none' }, () => { shadow(FAR, 8.6, g.depth - 8); seen.far = carriages(s, place(FAR, 9), 0, { kind: g.train.kind, count: g.train.far, night, tail: true }); if (night) { s.pool(seen.far.lamp, 60, 60, '#ff5a3a', .85); s.pool(seen.far.lamp, 14, 14, '#ffd0b0', .9); } });
  s.group({ 'data-train': 'near', display: 'none' }, () => {
    shadow(NEAR, 4.6, g.depth - 8); seen.coaches = carriages(s, place(NEAR, 4.9), met ? -9.75 : -15.29, { kind: g.train.kind, count: g.train.near, night }); seen.near = engine(s, place(NEAR, 4.9), night);
    const [x, y] = seen.near.chimney, [a, b] = seen.near.cock, puffs = []; for (let i = 0; i < 13; i++) puffs.push([x - m * (i * i * 2.1 + r.range(-6, 14)), y - 8 - i * 17 + r.range(-6, 6), 13 + i * 6]); for (let i = 0; i < 7; i++) puffs.push([a - m * r.range(-10, 60), b + r.range(-6, 34), r.range(12, 30)]); steam(s, puffs, night, .8);
  });
  floor(v); sideWall(v, true); furniture(v);
  beside(s, TRAIN, [X(EDGE - .55), 7.4], m, [1, 2]); standing(s, 'street', Object.fromEntries(Object.entries(PEOPLE).map(([who, [x, y, flip = false]]) => [who, [X(x), y, met ? flip : !flip]])));
  shine(v, seen);
  return s.svg(`King's Cross, platform ${['', 'one', 'two', 'three', 'four'][number]}`);
};

/** The roof: iron ribs, boards near the walls and glass in the middle, seen from below. */
function vault({ s, g, X, night, met }) {
  const cx = (g.wall + g.other) / 2, R = (g.other - g.wall) / 2, N = met ? 18 : 26, p = i => { const t = 180 * i / N; return [cx - R * Math.cos(t * Math.PI / 180), g.spring + g.rise * Math.sin(t * Math.PI / 180), t]; };
  for (let y = g.depth; y > -g.bay; y -= g.bay) {
    const a = y, b = y - g.bay, fade = Math.min(.55, a / 120), sky = hours({ dawn: roofGlass()[0], morning: '#f3e7bf', afternoon: roofGlass()[0], evening: roofGlass()[0], night: '#141d4a' }), board = hue('#7c6446', '#4a4036');
    for (let i = 0; i < N; i++) {
      const u = p(i), w = p(i + 1), t = (u[2] + w[2]) / 2, glazed = t > g.glass[0] && t < g.glass[1], fill = mix(glazed ? sky : dark(board, .1 + .3 * Math.abs(Math.cos(t * Math.PI / 180))), hue('#eadcb4', '#39457e'), fade);
      s.poly([[X(u[0]), a, u[1]], [X(w[0]), a, w[1]], [X(w[0]), b, w[1]], [X(u[0]), b, u[1]]], { fill, stroke: glazed ? IRON : dark(board, .5), sw: glazed ? 1 : .7 });
    }
    const l = []; for (let i = 0; i <= N; i++) if (p(i)[2] > g.glass[0] && p(i)[2] < g.glass[1]) for (const k of [1, 2]) { const y1 = b + (a - b) * k / 3; if (i < N) l.push([[X(p(i)[0]), y1, p(i)[1]], [X(p(i + 1)[0]), y1, p(i + 1)[1]]]); } for (const q of l) s.line(q, { sw: .7, op: .5 });
    // The rib, deep enough to have an underside.
    if (b > .2) { const o = Array.from({ length: N * 2 + 1 }, (_, i) => p(i / 2)), k = .955, inner = o.map(([x, z]) => [cx + (x - cx) * k, g.spring + (z - g.spring) * k]); s.poly([...o.map(([x, z]) => [X(x), b, z]), ...inner.reverse().map(([x, z]) => [X(x), b, z])], { fill: mix(IRON, hue('#cbbd94', '#39457e'), fade), stroke: INK, sw: 1 }); }
    if (!met && b > 6) for (const q of [.3, .5, .7]) { const a1 = p(N * q); s.line([[X(a1[0]), b, a1[1] * .96], [X(a1[0]), b - g.bay, a1[1] * .96]], { sw: 1.2, op: .6 }); }
  }
}

function brick(v, p, map, y0, y1, z0, z1, color) {
  const { r } = v, l = [], tint = []; p.poly(map(box2(y0, z0, y1 - y0, z1 - z0)), { fill: color, stroke: INK, sw: 1 });
  for (let z = z0 + .15; z < z1; z += .15) l.push(map([[y0, z], [y1, z]])); p.lines(l, { sw: .6, op: .32 });
  for (let i = 0; i < 70; i++) tint.push(map(box2(r.range(y0, y1 - .5), z0 + Math.floor(r() * (z1 - z0) / .15) * .15, r.range(.2, .45), .15))); p.polys(tint, { fill: '#4a3020', op: .22 });
}

/** The wall behind a platform, with its blind arches: ours, or the one across the rails. */
function sideWall(v, ours) {
  const { s, g, m, X, night, met, number } = v, x = ours ? g.wall : g.other, side = ours ? m : -m, p = s.plane([X(x), 0, 0], [0, side, 0]), map = list => list.map(([y, z]) => [y * side, z]), top = g.spring, q = p.shift(0, 0, .02);
  const near = ours ? .3 : 3; brick(v, p, map, near, g.depth, 0, top, met ? mix(BRICK, SOOT, .25) : BRICK);
  const step = 4.4, first = ours ? 3.1 : 2; for (let y = first + step * Math.floor((g.depth - first) / step); y >= near - step; y -= step) {
    const a = y + .7, w = 3, z = met ? 2.5 : 3, hole = [[a, 0], [a + w, 0], [a + w, z], ...arc(a + w / 2, z, w / 2, 1.15, 0, 180, 14), [a, z]], way = ours && Math.abs(y - (first + step)) < .1; if (a + w < near + .2 || a + w > g.depth - .3) continue;
    q.polys([map([[a - .22, 0], [a + w + .22, 0], [a + w + .22, z], ...arc(a + w / 2, z, w / 2 + .22, 1.37, 0, 180, 14), [a - .22, z]])], { fill: pale(BRICK, .22), stroke: INK, sw: 1 });
    q.poly(map(hole), { fill: way ? '#120d10' : dark(BRICK, met ? .42 : .3), stroke: INK, sw: 1.1 }); if (!way) q.hatch(map(hole), { angle: 90, gap: .12, op: .3 }); if (way) passage(v, a, w, z);
    if (!way && ours && y > 4 && y < 26) poster(v, q, map, a + .45, .75, y);
  }
  q.poly(map(box2(near, top - .3, g.depth - near, .3)), { fill: pale(BRICK, .3), stroke: INK }).poly(map(box2(near, 0, g.depth - near, .32)), { fill: SOOT, stroke: INK });
  if (!ours) { // The platform across the rails.
    const f = s.floor(0); f.poly([[X(ACROSS), near], [X(g.other), near], [X(g.other), g.depth], [X(ACROSS), g.depth]], { fill: SLAB, stroke: INK }); const e = s.plane([X(ACROSS), 0, 0], [0, -m, 0]); e.poly([[-near * m, RAIL - .15], [-g.depth * m, RAIL - .15], [-g.depth * m, 0], [-near * m, 0]], { fill: '#8a7452', stroke: INK }); f.poly([[X(ACROSS), near], [X(ACROSS + .35), near], [X(ACROSS + .35), g.depth], [X(ACROSS), g.depth]], { fill: WHITE, stroke: INK, sw: .8 });
    if (met) for (const y of [11.5, 24]) { const b = q.shift(0, 0, .05), t = `KING’S CROSS`; b.poly(map(box2(y - 1.7, 1.75, 3.4, .55)), { fill: WHITE, stroke: INK, sw: 1.4 }).text(t, y * side, 1.91, .34, { 'font-weight': 700, 'text-anchor': 'middle' }); }
  }
  // Every rib of the roof comes down on a corbel of stone.
  for (let y = g.depth - g.bay; y > .2; y -= g.bay) if (y < g.depth - .5 && y > near) { const d = (ours ? 1 : -1) * (g.other - g.wall) / 2 * .045, H = met ? .46 : .7, a = X(x), b = X(x + d); s.poly([[a, y, g.spring], [b, y, g.spring], [b, y, g.spring - .16], [a + (b - a) * .3, y, g.spring - H], [a, y, g.spring - H]], { fill: pale(BRICK, .4), stroke: INK }); }
  // Gas: a globe on a bracket in every pier.
  for (let y = ours ? 11.9 : 9; y < g.depth - 6; y += 8.8) globe(v, [X(x + (ours ? .75 : -.75)), y, 3.25], [X(x), y, 3.25], ours);
}
function globe({ s, night, lamps }, at, from, over) {
  const [x, y] = s.project(at), k = s.scale(at); if (k < 9) return; s.stand(at, () => {
    s.line([from, at], { sw: Math.max(1.6, k * .05) }); if (k > 25) s.line([[from[0], from[1], from[2] - .4], [(from[0] + at[0]) / 2, at[1], at[2]]], { sw: Math.max(1, k * .03) });
  s.poly2(ring(x, y - .22 * k, .2 * k, .2 * k, 22), { fill: night ? '#fff0b8' : '#e8e4d0', stroke: INK, sw: 1.1 }).poly2([[x - .08 * k, y], [x + .08 * k, y], [x + .05 * k, y - .06 * k], [x - .05 * k, y - .06 * k]], { fill: IRON, stroke: INK, sw: .8 }); if (k > 25) s.path(`M${x - .11 * k} ${y - .3 * k}q${.03 * k} ${-.08 * k} ${.1 * k} ${-.08 * k}`, { stroke: '#fff', sw: 2, op: .7, cap: 'round' });
  });
  lamps.push({ at: [x, y - .22 * k], k, over });
}
const ADS = [['TEA', '#8c2f28'], ['COCOA', '#27406b'], ['SOAP', '#2f5a44'], ['MUSTARD', '#c49a2e'], ['STOUT', '#3a2c2a']];
function poster({ m }, q, map, y, z, n) {
  const [word, color] = ADS[Math.abs(Math.round(n * 1.3)) % 5], b = q.shift(0, 0, .04); b.poly(map(box2(y, z, 2.1, 1.4)), { fill: color, stroke: INK, sw: 1.3 }).poly(map(box2(y + .08, z + .08, 1.94, 1.24)), { stroke: WHITE, sw: 1.3 }).text(word, m * (y + 1.05), z + .66, .4, { fill: WHITE, 'font-weight': 700, 'text-anchor': 'middle' }); b.lines([.28, .42].map(h => map([[y + .4, z + h], [y + 1.7, z + h]])), { stroke: WHITE, sw: 1.6, op: .8 });
}
/** The way through our wall: steps up to the station, or an arch to the other railway. */
function passage(v, a, w, z) {
  const { s, g, m, X, night, number } = v, W = g.wall, warm = night ? '#e0a75a' : '#d9c394', hole = [[a, 0], [a + w, 0], [a + w, z], ...arc(a + w / 2, z, w / 2, 1.15, 0, 180, 14), [a, z]].map(([y, h]) => s.project([X(W), y, h]));
  s.clip2(hole, () => {
    s.poly2(hole, { fill: dark(warm, .35) }); const bricks = [], back = s.plane([X(W - 6), 0, 0], [0, m, 0]); back.rect(m > 0 ? 0 : -40, 0, 40, 8, { fill: warm });
    s.poly([[X(W), a + w, 0], [X(W - 6), a + w, 0], [X(W - 6), a + w, 5], [X(W), a + w, 5]], { fill: dark(warm, .2), stroke: INK });
    for (let h = .15; h < 5; h += .15) bricks.push([[X(W), a + w, h], [X(W - 6), a + w, h]]); for (const q of bricks) s.line(q, { sw: .6, op: .3 });
    if (number === 1) for (let i = 12; i >= 0; i--) { const x = W - .3 - i * .34, h = (i + 1) * .19; s.poly([[X(x), a, h], [X(x), a + w, h], [X(x - .34), a + w, h], [X(x - .34), a, h]], { fill: WHITE, stroke: INK, sw: .9 }).poly([[X(x), a, h - .19], [X(x), a + w, h - .19], [X(x), a + w, h], [X(x), a, h]], { fill: '#9c8c6c', stroke: INK, sw: .9 }); }
    else s.poly([[X(W), a, 0], [X(W), a + w, 0], [X(W - 6), a + w, 0], [X(W - 6), a, 0]], { fill: SLAB, stroke: INK });
  });
  s.path(Scene.d(hole, true), { stroke: INK, sw: 1.4 });
}

/** The end of a station: the tunnel of the Metropolitan, or the head of the great shed. */
function end(v) {
  const { s, g, X, met, night } = v, p = s.plane([0, g.depth, 0]), x0 = Math.min(X(g.wall), X(g.other)), w = g.other - g.wall, top = g.spring + g.rise + .5, map = l => l; brick(v, p, map, x0, x0 + w, RAIL - .2, top, mix(mix(BRICK, SOOT, met ? .5 : .1), hue('#eadcb4', '#39457e'), met ? .2 : .15));
  if (met) { const c = X(6.6), hole = arc(c, .6, 3.7, 4, 0, 180, 24); p.poly([[c + 4.1, RAIL], ...arc(c, .6, 4.1, 4.4, 0, 180, 24), [c - 4.1, RAIL]], { fill: WHITE, stroke: INK }).poly([[c + 3.7, RAIL], ...hole, [c - 3.7, RAIL]], { fill: '#0b090c', stroke: INK }); if (night) for (const m of [-1, 1]) s.pool(p.screen(c + 1.7 * m, 1.9), 9, 9, m > 0 ? '#8fe08a' : '#ff8a6a', 1); return; }
  const c = X((g.wall + g.other) / 2), glow = night ? '#f3b863' : '#fbf1cf'; p.poly([[c - 13, 7.2], [c + 13, 7.2], ...arc(c, 7.2, 13, 11.4, 0, 180, 30)], { fill: glow, stroke: INK, sw: 1.4 }); const bars = []; for (let x = -12; x <= 12; x += 1.5) bars.push([[c + x, 7.2], [c + x, 7.2 + 11.4 * Math.sqrt(1 - (x / 13) ** 2)]]); for (const h of [10, 13, 16]) { const q = 13 * Math.sqrt(1 - ((h - 7.2) / 11.4) ** 2); bars.push([[c - q, h], [c + q, h]]); } p.lines(bars, { stroke: SOOT, sw: 2 });
  for (let x = -14; x < 14; x += 4) p.poly([[c + x + .5, 0], [c + x + 3.5, 0], [c + x + 3.5, 3], ...arc(c + x + 2, 3, 1.5, 1.3, 0, 180, 10), [c + x + .5, 3]], { fill: night ? '#c98a48' : '#4b3a2c', stroke: INK });
  const cl = [c - 6.5, 5.9]; p.poly(ring(cl[0], cl[1], 1.15, 1.15, 30), { fill: WOOD_, stroke: INK, sw: 1.4 }).poly(ring(cl[0], cl[1], .98, .98, 30), { fill: '#f7f0dc', stroke: INK }).hands(cl[0], cl[1], .92, 9, 20);
  // Buffer stops, where every line of the station ends.
  for (const x of [NEAR, FAR]) { const y = g.depth - 6; for (const m of [-.86, .86]) s.box([X(x) + m - .12, y, RAIL], [.24, .3, 1.5], '#6a4a2c', { hatch: false }); s.box([X(x) - 1.3, y - .15, RAIL + .85], [2.6, .25, .4], '#b33a2c', { hatch: false }); }
}
const WOOD_ = '#6d3f26';
/** Platform four looks out of the shed: open sky, signals, chimneys, a gasholder. */
function outside({ s, g, X, night }) {
  const y = g.depth + 50, c = hue('#cdb98a', '#4c62b2'), at = (x, z) => [X(x), y, z]; for (const [a, w, h] of [[-26, 14, 9], [-10, 9, 6], [20, 12, 8], [34, 16, 12]]) s.poly([at(a, -3), at(a + w, -3), at(a + w, h), at(a, h)], { fill: c, stroke: dark(c, .2), sw: .7 }); for (const x of [-22, -16, 24, 38, 44]) s.poly([at(x, 0), at(x + 1.2, 0), at(x + 1, 17), at(x + .2, 17)], { fill: c, stroke: dark(c, .2), sw: .7 });
  const h = [at(2, 0), at(16, 0), at(16, 13), at(2, 13)]; s.poly(h, { fill: mix(c, '#7a6a58', .3), stroke: dark(c, .3), sw: .8 }); for (let x = 2; x <= 16; x += 2) s.line([at(x, 0), at(x, 18)], { stroke: dark(c, .3), sw: 1.2 }); s.line([at(2, 18), at(16, 18)], { stroke: dark(c, .3), sw: 1.4 });
  s.poly([[X(-60), 60, RAIL - .15], [X(90), 60, RAIL - .15], [X(90), g.depth + 50, RAIL - .15], [X(-60), g.depth + 50, RAIL - .15]], { fill: hue('#b7a67e', '#39477f') });
  // A gantry of semaphores just outside.
  const d = g.depth + 8; s.line([[X(2.5), d, 0], [X(2.5), d, 9]], { sw: 3 }).line([[X(11), d, 0], [X(11), d, 9]], { sw: 3 }).line([[X(2.5), d, 7], [X(11), d, 7]], { sw: 3.4 }); for (const [x, up] of [[4.6, 1], [8.4, 0]]) { s.line([[X(x), d, 7], [X(x), d, 9.6]], { sw: 2 }); s.poly([[X(x), d, 9.1], [X(x) + 1.7, d, 9.1 - up], [X(x) + 1.7, d, 9.45 - up], [X(x), d, 9.45]], { fill: '#b8342a', stroke: INK, sw: .8 }); if (night) s.pool(s.project([X(x) - .2, d, 9.2]), 9, 9, up ? '#8fe08a' : '#ff7a5a', 1); }
}

export function rails({ s, X, g, r, night }) {
  const f = s.floor(RAIL - .15), y0 = 1.2; f.poly([[X(EDGE), y0], [X(ACROSS), y0], [X(ACROSS), g.depth + (g.depth > 80 ? 60 : 0)], [X(EDGE), g.depth + (g.depth > 80 ? 60 : 0)]], { fill: '#6b6054', stroke: INK }); const stones = [];
  for (let i = 0; i < 420; i++) { const y = 1.4 + r() ** 2 * 26, x = r.range(EDGE, ACROSS); stones.push([[X(x), y], [X(x + .12), y], [X(x + .08), y + .1]]); } f.polys(stones, { fill: '#a3957f', op: .55 });
  for (const c of [NEAR, FAR]) { const ties = [], end = g.depth - (g.depth === 51 ? 6 : 0); for (let y = Math.min(end, 44); y > 1.2; y -= .8) ties.push([[X(c - 1.3), y], [X(c + 1.3), y], [X(c + 1.3), y + .26], [X(c - 1.3), y + .26]]); f.polys(ties, { fill: '#46372b', stroke: INK, sw: .8 }); for (const m of [-.72, .72]) s.floor(RAIL).poly([[X(c + m - .04), 1.2], [X(c + m + .04), 1.2], [X(c + m + .04), end], [X(c + m - .04), end]], { fill: hue('#d9d4c6', '#c7cde0'), stroke: INK, sw: .9 }); }
}

export function floor({ s, g, X, m }) {
  const f = s.floor(0), y0 = .35, r = s.random; f.poly([[X(g.wall), y0], [X(EDGE), y0], [X(EDGE), g.depth], [X(g.wall), g.depth]], { fill: SLAB, stroke: INK, sw: 1.2 });
  const l = []; for (let y = 1.2, n = 0; y < g.depth; y += y < 14 ? 1.05 : 2.4, n++) { l.push([[X(g.wall), y], [X(EDGE - .45), y]]); if (y < 26) for (let x = g.wall + (n % 2) * .7; x < EDGE - .45; x += 1.4) l.push([[X(x), y], [X(x), y + (y < 14 ? 1.05 : 2.4)]]); } f.lines(l, { sw: .9, op: .5 }); const st = []; for (let i = 0; i < 24; i++) { const x = r.range(g.wall, EDGE - 1.5), y = r.range(2.5, 16); st.push([[X(x), y], [X(x + r.range(.4, 1.1)), y], [X(x + r.range(.4, 1.1)), y + .7], [X(x), y + .5]]); } f.polys(st, { fill: '#6f604a', op: .2 });
  f.poly([[X(EDGE - .45), y0], [X(EDGE), y0], [X(EDGE), g.depth], [X(EDGE - .45), g.depth]], { fill: WHITE, stroke: INK, sw: 1.1 }); const e = []; for (let y = 1; y < 40; y += 1.4) e.push([[X(EDGE - .45), y], [X(EDGE), y]]); f.lines(e, { sw: .8, op: .7 });
}

/** The iron footbridge between platforms one and two, with its stair along our wall. */
function bridge({ s, g, X, night }) {
  const y = 27, z = 4.55, x0 = g.wall, x1 = g.other, p = s.plane([0, y, 0]); p.rect(x0, z - .35, x1 - x0, .35, { fill: IRON, stroke: INK, sw: 1.1 }); const l = []; for (let x = x0 + .5, d = (x1 - x0 - 1) / 15; x < x1 - .6; x += d) l.push([[x, z], [x + d, z + 1.15]], [[x + d, z], [x, z + 1.15]], [[x, z], [x, z + 1.15]]); p.lines(l, { sw: 1.5, stroke: IRON }); p.rect(x0 + .5, z + 1.1, x1 - x0 - 1, .12, { fill: IRON, stroke: INK });
  for (const x of [EDGE - .8, ACROSS + .8]) p.rect(x - .12, 0, .24, z - .35, { fill: IRON, stroke: INK }); const w = g.bridge.length * .31 + .7, a = 6.6 - w / 2; p.shift(0, 0, .05).rect(a, z + .12, w, .85, { fill: '#1f2f4a', stroke: INK, sw: 1.2 }).text(g.bridge, 6.6, z + .38, .46, { fill: WHITE, 'font-weight': 700, 'text-anchor': 'middle' });
}

/** What stands on the platform: a bench, a barrow of luggage, the clock. */
function furniture(v) {
  const { s, g, X, m, met, night } = v, W = g.wall, x = (a, w) => Math.min(X(a), X(a + w));
  if (met) { const y = 21; for (let i = 17; i >= 0; i--) { const h = (i + 1) * 4.2 / 18, b = y + i * .33; s.poly([[X(W), b, h - .23], [X(W + 1.5), b, h - .23], [X(W + 1.5), b, h], [X(W), b, h]], { fill: '#8d7b5c', stroke: INK, sw: .8 }).poly([[X(W), b, h], [X(W + 1.5), b, h], [X(W + 1.5), b + .33, h], [X(W), b + .33, h]], { fill: WHITE, stroke: INK, sw: .6 }); } s.line([[X(W + 1.5), y, 1.1], [X(W + 1.5), y + 5.9, 5.3]], { sw: 3 }); for (let i = 0; i < 18; i += 2) s.line([[X(W + 1.5), y + i * .33, i * 4.2 / 18], [X(W + 1.5), y + i * .33, 1.1 + i * 4.2 / 18]], { sw: 1.2 }); }
  { const W = g.wall;
  // The board over it, square to the platform so that it can be read.
  const len = g.exit.replace('&amp;', '+').length * .2 + .5, x0 = m > 0 ? W : -W - len, b = s.plane([x0, 8.0, 0]); b.line([[0, 4.24], [len, 4.24]], { sw: 5, stroke: IRON }).lines([[[.25, 4.24], [.25, 4.05]], [[len - .25, 4.24], [len - .25, 4.05]]], { sw: 3.5, stroke: IRON }); b.rect(0, 3.55, len, .5, { fill: '#1f2f4a', stroke: INK, sw: 1.5 }).rect(.05, 3.6, len - .1, .4, { stroke: WHITE, sw: 1.2 }).text(g.exit, len / 2, 3.7, .28, { fill: WHITE, 'font-weight': 700, 'text-anchor': 'middle' }); }
  // The clock hangs over the platform, square to it.
  const cy = 12.5, c = [X(W + 2.4), cy, 3.9], k = s.scale(c), [px, py] = s.project(c); s.line([[X(W), cy, 4.35], [X(W + 2.4), cy, 4.35]], { sw: k * .07 }).line([[X(W + 2.4), cy, 4.35], c], { sw: k * .06 }).poly2(ring(px, py, .56 * k, .56 * k, 34), { fill: WOOD_, stroke: INK, sw: 1.6 }).poly2(ring(px, py, .47 * k, .47 * k, 34), { fill: '#f8f1de', stroke: INK, sw: 1.1 }); const face = s.plane([0, cy, 0]), marks = []; for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; marks.push([[c[0] + Math.cos(t) * .36, 3.9 + Math.sin(t) * .36], [c[0] + Math.cos(t) * .43, 3.9 + Math.sin(t) * .43]]); } face.lines(marks, { sw: 2 }).hands(c[0], 3.9, .44, 9, 5);
  // Bench of iron and slats, back to the wall.
  const b0 = 5.1, b1 = 7.1, seat = [W + .25, W + .8]; for (const y of [b1 - .1, b0 + .1]) { s.line([[X(seat[0]), y, 0], [X(seat[0]), y, .95]], { sw: 5 }).line([[X(seat[1]), y, 0], [X(seat[1]), y, .46]], { sw: 5 }).line([[X(seat[0]), y, .44], [X(seat[1]), y, .44]], { sw: 4 }); }
  for (const h of [.92, .78, .64]) s.poly([[X(seat[0]), b0, h], [X(seat[0]), b1, h], [X(seat[0]), b1, h - .1], [X(seat[0]), b0, h - .1]], { fill: '#9a6a3a', stroke: INK }); for (let i = 0; i < 4; i++) { const a = seat[0] + .02 + i * .14; s.poly([[X(a), b0, .47], [X(a + .11), b0, .47], [X(a + .11), b1, .47], [X(a), b1, .47]], { fill: '#a87642', stroke: INK }); }
  // A porter's barrow, with trunks.
  const y = 9.2, X0 = x(-2.1, 1.5); s.box([X0, y, .32], [1.5, 1.0, .1], '#7a5230', { hatch: false }); for (const a of [.25, 1.25]) { const w = s.plane([X0, y - .02, 0]); w.poly(ring(a, .2, .2, .2, 18), { fill: '#5a5660', stroke: INK, sw: 1.2 }).poly(ring(a, .2, .11, .11, 14), { fill: SLAB, stroke: INK }); }
  trunk(s, [X0 + .08, y + .1, .42], [1.3, .75, .55], '#6a3f28'); trunk(s, [X0 + .2, y + .18, .97], [.9, .6, .38], '#4c5a48'); trunk(s, [X0 + .5, y + .22, 1.35], [.55, .4, .3], '#8f6a3c');
}
export function trunk(s, at, [w, d, h], color) {
  s.box(at, [w, d, h], color, { faces: { front: f => { for (const a of [.2, .8]) f.rect(w * a - .03, 0, .06, h, { fill: dark(color, .45), stroke: INK, sw: .8 }); f.rect(0, h * .72, w, .03, { fill: dark(color, .4), stroke: INK, sw: .7 }).rect(w / 2 - .05, h * .6, .1, .1, { fill: '#d0a444', stroke: INK, sw: .8 }); }, top: f => { for (const a of [.2, .8]) f.rect(w * a - .03, 0, .06, d, { fill: dark(color, .35), stroke: INK, sw: .7 }); } } });
}

const halo = (s, { at, k }) => { s.pool(at, k * 1.1, k * 1.1, '#ffdf9a', .6); s.pool(at, k * .3, k * .3, '#fffbe2', .9); };

/** Light: by day from the glass of the roof, at night from the gas; and from the trains. */
function shine({ s, met, m, night, lamps }, { near, far, coaches }) {
  const cx = met ? 590 : 1010, train = (key, draw) => s.group({ 'data-train': key, display: 'none' }, draw);
  if (!night) {
    // From the glass of the roof: pale at dawn, and with the sun on the other side after noon.
    const day = met ? '#8f8690' : '#a79da2', { all, glass, side, floor, ray, u, o } = hours({ dawn: { all: mix(day, '#7f86ae', .4), glass: '#ffe0d6', side: '#d9c2c8', floor: '#d8c6c8' }, morning: { all: day, glass: '#fff2cf', side: '#efdcb4', floor: '#f1ddb2', ray: '#ffeec2', u: 1, o: 0 }, afternoon: { all: mix(day, '#d8a070', .22), glass: '#ffe9b0', side: '#f0d09c', floor: '#f2d29a', ray: '#ffd98c', u: -1, o: 60 } });
    s.light(all, () => { s.pool([cx + m * 60, 150], met ? 620 : 900, met ? 330 : 420, glass, 1); s.pool([cx + m * 420, 470], 700, 340, side, .8); s.pool([cx - m * 60, 640], 620, 190, floor, .8); });
    if (ray) s.group({ filter: s.soft(16), style: 'mix-blend-mode:screen', op: .16 }, () => { for (const a of [-120, 60, 260]) s.poly2([[cx + m * (u * a + o), 0], [cx + m * (u * (a + 90) + o), 0], [cx + m * (u * (a - 170) + o), 720], [cx + m * (u * (a - 420) + o), 720]], { fill: ray }); }); return;
  }
  const dusk = NOW.key === 'evening'; s.light(dusk ? met ? '#6f6282' : '#7f6f8e' : '#434c86', () => {
    if (dusk) { s.pool([cx + m * 60, 130], met ? 640 : 920, met ? 340 : 430, '#ffb68c', 1); s.pool([cx + m * 420, 470], 700, 340, '#b98c94', .7); s.pool([cx - m * 60, 640], 700, 220, '#bd9288', .7); }
    for (const l of lamps) s.pool(l.at, l.k * 4.4, l.k * 3.8, '#ffd08a', Math.min(1, .55 + l.k / 160)); s.pool([cx - m * 70, 620], 560, 230, '#d9a566', .75); s.pool([cx - m * 20, 470], 420, 260, '#d9a566', .55);
    train('near', () => { for (const p of near.lamps) s.pool(p, 170, 140, '#ffdf9a', .9); for (const c of coaches.glow) s.pool(c.at, c.k * 4, c.k * 2, '#ffcf80', .8); s.pool([near.chimney[0], near.chimney[1] + 160], 420, 300, '#c08a62', .6); });
    train('far', () => { for (const c of far.glow) s.pool(c.at, c.k * 4, c.k * 1.6, '#ffcf80', .8); s.pool(far.lamp, 64, 64, '#ffb09a', .9); });
  });
  for (const l of lamps) if (l.over) halo(s, l);
  // The tail lamp across the rails has its halo already, behind the train on this side.
  train('near', () => { for (const p of near.lamps) { s.pool(p, 60, 60, '#ffdf9a', .6); s.pool(p, 16, 16, '#fffbe2', .95); } });
}
