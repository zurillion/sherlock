// Rooms 18 and 19: King's Cross Road, before the front of Lewis Cubitt's station,
// and the hall behind it. The platforms are in platforms.mjs.
import { standing } from './cast.mjs';
import { cabs, cabLights } from './hansom.mjs';
import { INK, Scene, arc, box2, dark, mix, pale, ring } from './kit.mjs';
import { trunk } from './platforms.mjs';
import { clouds, lamp, reflections } from './street.mjs';

const STOCK = '#c3a266', STONE = '#e2d5b0', SLATE = '#5a5d66', IRON = '#2c3a36', WOOD = '#6d3f26', WHITE = '#efe6cc';

/** The clock of a station: a plane, the middle, the radius. */
function dial(p, a, b, r, { rim = WOOD, face = '#f8f1de', sw = 2 } = {}) {
  p.poly(ring(a, b, r * 1.18, r * 1.18, 34), { fill: rim, stroke: INK, sw: 1.3 }).poly(ring(a, b, r, r, 34), { fill: face, stroke: INK }); const l = []; for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6, k = i % 3 ? .82 : .72; l.push([[a + Math.cos(t) * r * k, b + Math.sin(t) * r * k], [a + Math.cos(t) * r * .92, b + Math.sin(t) * r * .92]]); } p.lines(l, { sw }).hands(a, b, r * .92, 9, 5);
}

// ------------------------------------------------------------------ the road
const FRONT = 50, MID = -4;
export function road(light) {
  const night = light === 'night', s = new Scene({ camera: { at: [0, 0, 1.62], yaw: -7, f: 720, hy: 486, cx: 800 }, seed: 18 }), r = s.random, fog = night ? '#5d74bd' : '#ead9ab', glows = [];
  s.raw(`<rect width="1600" height="720" fill="${night ? s.down([0, '#101c58'], [.35, '#263f9c'], [.68, '#8196d6']) : s.down([0, '#a9b0aa'], [.35, '#dccfa2'], [.68, '#f8e6b4'])}"/>`);
  if (!night) clouds(s, r); else for (let i = 0; i < 70; i++) s.path(`M${Math.round(r.range(0, 1600))} ${Math.round(r.range(0, 240))}h.01`, { stroke: '#dfe6ff', sw: r.range(1, 2.4).toFixed(1), cap: 'round', op: r.range(.25, .8).toFixed(2) });
  pancras(s, night); neighbours(s, night); setts(s, night, r); facade(s, night, r);
  for (const [x, y, veil] of [[-24, 33, 0], [16, 33, 0], [-19, 19, 0]]) lamp(s, [x, y], night, veil, fog, glows);
  const behind = g => g.k < 40; if (night) reflections(s, glows.filter(behind), r, 1.4);
  for (const [x, y, rx, ry, o] of [[150, 500, 460, 60, .8], [1480, 500, 420, 60, .8], [820, 518, 800, 26, .55]]) s.pool([x, y], rx, ry, fog, o);
  // The island in the middle of the road, where one may stand among the wheels.
  const kerb = [[1.0, 2.6], [.75, 3.4], [.85, 6.4], [1.5, 7.3], [2.4, 7.6], [30, 7.6], [30, 2.6]], at = z => kerb.map(p => [...p, z]); for (let i = 0; i < 5; i++) s.poly([[...kerb[i], 0], [...kerb[i + 1], 0], [...kerb[i + 1], .14], [...kerb[i], .14]], { fill: '#8f8571', stroke: INK }); s.poly(at(.14), { fill: '#b3a78e', stroke: INK, sw: 1.3 });
  const f = s.floor(.14), l = []; for (const y of [3.3, 4.2, 5.1, 6, 6.9]) l.push([[1.05, y], [30, y]]); for (let k = 0; k < 4; k++) for (let x = 1.9 + k * .37; x < 16; x += 1.15) l.push([[x, 3.3 + k * .9], [x, 4.2 + k * .9]]); f.lines(l, { sw: 1, op: .6 }).line([[1.25, 2.6], [1.0, 3.45], [1.1, 6.3], [1.65, 7.05], [2.5, 7.32], [30, 7.32]], { sw: 1.1, op: .8 }); const st = []; for (let i = 0; i < 18; i++) st.push(box2(r.range(1.4, 9), r.range(2.8, 6.6), r.range(.3, .8), r.range(.2, .5))); f.polys(st, { fill: '#7f755f', op: .2 });
  const waiting = cabs(s, { front: { at: [-5.3, 7.7], heading: -20 }, back: { at: [-2.9, 14.4], heading: -20 } }, night);
  lamp(s, [5.2, 7], night, 0, fog, glows);
  standing(s, 'street', { holmes: [1.75, 5.6], watson: [3.3, 5.2, true], z: .14 });
  if (night) {
    const p = s.plane([MID, FRONT, 0]), glass = [-17.5, 17.5].map(a => p.screen(a, 13));
    s.light('#4d5fb0', () => { for (const g of glows) { s.pool(g.at, g.k * 4.2, g.k * 3.6, '#ffd28a', Math.min(1, .5 + g.k / 160)); s.pool(g.foot, g.k * 3, g.k * .8, '#ffcf8a', .7); } for (const g of glass) s.pool(g, 250, 210, '#ffcf80', 1); s.pool(p.screen(0, 26), 60, 60, '#ffe2a0', 1); s.pool(p.screen(0, 2), 620, 90, '#ffcf80', .7); s.pool([1000, 640], 420, 200, '#ffd9a0', .5); cabLights(s, waiting, false); });
    for (const g of glows) { s.pool(g.at, g.k * 1.5, g.k * 1.5, '#ffdf9a', .62); s.pool(g.at, g.k * .4, g.k * .4, '#fffbe2', .95); } for (const g of glass) s.pool(g, 240, 200, '#ffb860', .22); cabLights(s, waiting, true); reflections(s, glows.filter(g => !behind(g)), r);
  } else s.light('#b3a9b2', () => { s.pool([760, 250], 900, 420, '#ffedbf', 1); s.pool([700, 640], 1100, 260, '#e6cda2', .6); });
  return s.svg("King's Cross Road, before the station");
}

/** St Pancras, next door: only a shape in the fog. */
function pancras(s, night) {
  const c = night ? '#4a60ae' : '#d0bb88', e = dark(c, .16), p = s.plane([-150, 150, 0]), P = (...l) => p.poly(l, { fill: c, stroke: e, sw: .9 });
  P([0, 0], [92, 0], [92, 30], [84, 44], [6, 44], [0, 30]); for (let x = 8; x < 88; x += 9) P([x, 40], [x + 5, 40], [x + 2.5, 53]); for (let x = 12; x < 88; x += 18) P([x, 44], [x + 2.4, 44], [x + 2.4, 57], [x, 57]);
  P([66, 0], [78, 0], [78, 56], [66, 56]); P([65, 56], [79, 56], [77.5, 60], [72, 82], [66.5, 60]); for (const x of [65, 77]) P([x, 54], [x + 2, 54], [x + 1, 66]); p.poly(ring(72, 50, 3, 3, 20), { fill: night ? '#e8c678' : '#efe0b4', stroke: e, sw: 1 }); P([4, 0], [14, 0], [14, 50], [9, 70], [4, 50]);
}
function neighbours(s, night) {
  const p = s.plane([MID + 37, FRONT + 8, 0]); for (let i = 6; i >= 0; i--) { const c = mix(night ? '#3d52a0' : '#b79f6c', night ? '#5d74bd' : '#ead9ab', i * .1), h = 13 + (i * 5 % 3), a = i * 8; p.rect(a, 0, 8, h, { fill: c, stroke: dark(c, .3), sw: .8 }).rect(a + 1, h, 1.8, 2, { fill: c, stroke: dark(c, .3), sw: .8 }); for (let k = 0; k < 3; k++) for (const u of [1.2, 4.6]) p.rect(a + u, 3.8 + k * 3, 1.8, 2, { fill: night && (i + k * 2 + u) % 3 < 1 ? '#f0c070' : dark(c, .25), op: .85 }); }
  const q = s.plane([-90, 44, 0]); for (let i = 0; i < 4; i++) { const c = mix(night ? '#3d52a0' : '#b79f6c', night ? '#5d74bd' : '#ead9ab', .6 - i * .1), a = i * 9; q.rect(a, 0, 9, 11 + i % 2, { fill: c, stroke: dark(c, .3), sw: .8 }); for (let k = 0; k < 3; k++) for (const u of [1.4, 5.4]) q.rect(a + u, 1.6 + k * 3.2, 2, 2.1, { fill: night && (i + k + u) % 4 < 1.5 ? '#f0c070' : dark(c, .25), op: .85 }); }
}

function setts(s, night, r) {
  const f = s.floor(), color = '#7a7064'; f.rect(-90, .8, 180, 60, { fill: color }); const l = [], shine = [];
  for (let y = 2.2, n = 0; y < 34; y += y < 9 ? .24 : y < 18 ? .5 : 1.5, n++) { l.push([[-46, y], [40, y]]); if (y < 13) for (let x = -11 + (n % 2) * .16; x < 7; x += .32) { l.push([[x, y], [x, y + (y < 9 ? .24 : .5)]]); if (r() < .07) shine.push(box2(x + .03, y + .02, .26, .18)); } } f.lines(l, { sw: .7, op: .38 }).polys(shine, { fill: '#e9dfc4', op: .32 });
  // Ruts, and the pavement before the station.
  for (const y of [9.5, 11, 17, 18.6]) f.poly([[-60, y], [50, y + 1.5], [50, y + 1.75], [-60, y + .25]], { fill: '#4e463f', op: .35 }); s.box([-90, 36, 0], [180, 14, .16], '#b8ac91', { hatch: false });
}

function facade(s, night, r) {
  const p = s.plane([MID, FRONT, 0]), H = 23, near = p.shift(0, 0, 4.5), glow = night ? '#ffc76a' : '#7f857f';
  p.rect(-35, 0, 70, H, { fill: STOCK, stroke: INK, sw: 1.3 }); const l = []; for (let z = .5; z < H; z += .5) l.push([[-35, z], [35, z]]); p.lines(l, { sw: .5, op: .22 }); const tint = []; for (let i = 0; i < 240; i++) tint.push(box2(r.range(-35, 34), Math.floor(r() * 45) * .5, r.range(.4, 1.3), .5)); p.polys(tint, { fill: '#6a4a28', op: .16 });
  const soot = []; for (let i = 0; i < 90; i++) { const a = r.range(-35, 35); soot.push([[a, H - 1], [a, H - r.range(2, 6)]]); } p.lines(soot, { sw: .9, op: .16 });
  // The two great lunettes, one for each half of the shed: order inside order of brick.
  for (const c of [-17.5, 17.5]) {
    const lune = q => [[c - q, 7], [c + q, 7], [c + q, 9.6], ...arc(c, 9.6, q, q, 0, 180, 40), [c - q, 9.6]]; for (const [q, t] of [[12.6, .14], [12, .04], [11.4, .2]]) p.poly(lune(q), { fill: dark(STOCK, t), stroke: INK, sw: 1 });
    p.poly(lune(10.8), { fill: glow, stroke: INK, sw: 1.2 }); if (!night) p.poly([[c - 9.8, 8], [c - 3, 8], [c + 6.6, 18], [c + 1, 20.3], [c - 4, 19.6], [c - 9, 15.4]], { fill: '#dcd2ac', op: .55 }); const top = a => 9.6 + Math.sqrt(Math.max(0, 10.8 ** 2 - (a - c) ** 2)), thin = [], thick = [];
    for (let a = -10; a <= 10; a += 1) (Math.abs(a) % 4 === 2 ? thick : thin).push([[c + a, 7], [c + a, top(c + a)]]); for (const z of [9.6, 12, 14.4, 16.8]) { const w = z <= 9.6 ? 10.8 : Math.sqrt(10.8 ** 2 - (z - 9.6) ** 2); thin.push([[c - w, z], [c + w, z]]); } p.lines(thin, { sw: 1.1, stroke: '#3b2f28' }).lines(thick, { sw: 4.4 }).lines(thick, { sw: 3, stroke: pale(STOCK, .2) });
  }
  // Cornice and parapet; end piers.
  for (const [z, h, o] of [[H - .4, .5, .5], [H - 1.9, .28, .2]]) { const q = p.shift(0, 0, o); q.rect(-35.4, z, 70.8, h, { fill: STONE, stroke: INK, sw: 1 }); } p.shift(0, 0, .4).rect(-35.2, H + .1, 70.4, 1, { fill: pale(STOCK, .15), stroke: INK });
  for (const a of [-35.2, 31.6]) { const q = p.shift(0, 0, .8); q.rect(a, 0, 3.6, H + 1.4, { fill: pale(STOCK, .08), stroke: INK, sw: 1.2 }).rect(a + .7, 8, 2.2, 12, { fill: dark(STOCK, .16), stroke: INK }).rect(a - .3, H + 1.4, 4.2, .6, { fill: STONE, stroke: INK }); }
  tower(s, p, night);
  // The low arcade before the doors.
  const z = 6, y = FRONT - 4.5; s.poly([[MID - 31, y, z], [MID + 31, y, z], [MID + 31, FRONT, z + .8], [MID - 31, FRONT, z + .8]], { fill: SLATE, stroke: INK }); near.rect(-31, 0, 62, z, { fill: mix(STOCK, '#8a6238', .25), stroke: INK, sw: 1.2 }).rect(-31.3, z - .35, 62.6, .6, { fill: STONE, stroke: INK });
  for (let i = 0; i < 12; i++) { const c = -28.4 + i * 5.16, hole = q => [[c - q, 0], [c + q, 0], [c + q, 3], ...arc(c, 3, q, q, 0, 180, 14), [c - q, 3]]; near.poly(hole(1.95), { fill: pale(STOCK, .25), stroke: INK, sw: .9 }).poly(hole(1.6), { fill: night ? '#d98f45' : '#33271f', stroke: INK }); near.rect(c - .9, 0, 1.8, 2.5, { fill: night ? '#7a4524' : '#4d3324', stroke: INK, sw: .8 }).line([[c, 0], [c, 2.5]], { sw: .8 }); }
  near.shift(0, 0, .1).rect(-6.6, 4.8, 13.2, .82, { fill: '#1f2f4a', stroke: INK }).text('GREAT NORTHERN RAILWAY', 0, 4.99, .66, { fill: WHITE, 'font-weight': 700, 'text-anchor': 'middle' });
}

function tower(s, p, night) {
  // From the top down, so that each part hides the underside of the one above it.
  const W = 3.3, D = 1.6, y = FRONT - D, x = MID, brick = pale(STOCK, .1), stone = (o, z, h, w = W, back = y) => s.box([x - w - o, back - o, z], [2 * (w + o), 2 * (w + o), h], STONE, { hatch: false }), body = (w, back, z, h) => s.box([x - w, back, z], [2 * w, 2 * w, h], brick, { hatch: false, line: 1.3 });
  const q = [[-2.6, .7], [2.6, .7], [2.6, 5.9], [-2.6, 5.9]].map(([a, o]) => [x + a, y + o, 32.2]), tip = [x, y + 3.3, 35]; s.line([tip, [x, y + 3.3, 36.6]], { sw: 2.2 }); for (const [a, k, t] of [[1, 2, .3], [0, 1, .06]]) s.poly([q[a], q[k], tip], { fill: dark(SLATE, t), stroke: INK });
  stone(.4, 31.9, .35, 2.3, y + 1); body(2.3, y + 1, 28.9, 3); const b = s.plane([x, y + 1, 0]); for (const a of [-1.5, 0, 1.5]) b.poly([[a - .5, 28.9], [a + .5, 28.9], [a + .5, 30.7], ...arc(a, 30.7, .5, .5, 0, 180, 8), [a - .5, 30.7]], { fill: '#3a2c26', stroke: INK, sw: .8 });
  stone(.7, 28.3, .6); body(W + .05, y - .05, 22.7, 5.6); const c = s.plane([x, y - .1, 0]); c.rect(-2.7, 23, 5.4, 5, { fill: dark(STOCK, .14), stroke: INK }); dial(c, 0, 25.5, 1.95, { rim: STONE, face: night ? '#ffe9ac' : '#f8f1de', sw: 1.4 });
  stone(.4, 22.2, .5); body(W, y, 0, 22.2); const f = s.plane([x, y, 0]); for (const a of [-2.2, .5]) f.poly([[a, 8], [a + 1.7, 8], [a + 1.7, 19.6], ...arc(a + .85, 19.6, .85, .85, 0, 180, 10), [a, 19.6]], { fill: dark(STOCK, .2), stroke: INK, sw: 1 }); const l = []; for (let z = .5; z < 22; z += .5) l.push([[-W, z], [W, z]]); f.lines(l, { sw: .5, op: .2 });
}

// ------------------------------------------------------------------ the hall
const SIDE = 7, BACK = 15, HIGH = 7.2, RIDGE = 10.6;
export function hall(light) {
  const night = light === 'night', s = new Scene({ camera: { at: [0, 0, 1.6], f: 720, hy: 420, cx: 800 }, seed: 19 }), r = s.random, lamps = []; s.raw(`<rect width="1600" height="720" fill="${night ? '#141d4a' : '#f3e7bf'}"/>`);
  roof(s, night);
  const wall = (p, w, h, near = 0) => { p.rect(near, 0, w - near, h, { fill: STOCK, stroke: INK, sw: 1.2 }); const l = [], t = []; for (let z = .15; z < h; z += .15) l.push([[near, z], [w, z]]); p.lines(l, { sw: .6, op: .26 }); for (let i = 0; i < 110; i++) t.push(box2(r.range(near, w - .5), Math.floor(r() * h / .15) * .15, r.range(.2, .45), .15)); p.polys(t, { fill: '#6a4a28', op: .2 }); p.rect(near, 0, w - near, 1.25, { fill: '#5b4632', stroke: INK }).rect(near, 1.25, w - near, .1, { fill: STONE, stroke: INK }).rect(near, h - .35, w - near, .35, { fill: STONE, stroke: INK }); };
  // The far wall, up to the ridge, with the way to the trains in the middle.
  const b = s.plane([-SIDE, BACK, 0]); b.poly([[0, HIGH - .1], [14, HIGH - .1], [7, RIDGE]], { fill: STOCK, stroke: INK }); { const l = []; for (let z = HIGH + .1; z < RIDGE; z += .15) { const w = 7 * (RIDGE - z) / (RIDGE - HIGH); l.push([[7 - w, z], [7 + w, z]]); } b.lines(l, { sw: .6, op: .26 }); } wall(b, 14, HIGH); arches(s, b, night);
  const left = s.plane([-SIDE, 0, 0], [0, 1, 0]), right = s.plane([SIDE, BACK, 0], [0, -1, 0]); wall(left, BACK, HIGH, .3); wall(right, BACK - .3, HIGH);
  ground(s, r); booking(s, night); bookstall(s, night, r); board(s); luggage(s);
  for (const y of [13.4, 7.8]) for (const x of [-3.3, 3.3]) gas(s, [x, y, 4.7], night, lamps);
  standing(s, 'street', { holmes: [-.95, 5.3], watson: [.62, 5.7, true] });
  if (night) {
    s.light('#4c528a', () => { for (const l of lamps) s.pool(l.at, l.k * 4.6, l.k * 4.2, '#ffd08a', 1); s.pool([800, 600], 760, 250, '#d9a566', .85); s.pool([800, 400], 260, 200, '#ffcf80', .9); s.pool([330, 400], 260, 170, '#ffcf80', .9); s.pool([1290, 400], 240, 160, '#ffcf80', .8); });
    for (const l of lamps) { s.pool(l.at, l.k * 1.2, l.k * 1.2, '#ffdf9a', .55); for (const q of l.globes) s.pool(q, l.k * .3, l.k * .3, '#fffbe2', .9); }
  } else {
    s.light('#9f949c', () => { s.pool([800, 120], 640, 420, '#fff2cf', 1); s.pool([800, 620], 820, 260, '#f4e2b6', .95); s.pool([800, 380], 700, 260, '#f0ddb2', .7); });
    s.group({ filter: s.soft(14), style: 'mix-blend-mode:screen', op: .15 }, () => { for (const a of [560, 800, 1040]) s.poly2([[a, 0], [a + 80, 0], [a - 160, 720], [a - 380, 720]], { fill: '#ffeec2' }); });
  }
  return s.svg("King's Cross Station, the booking hall");
}

function roof(s, night) {
  const at = (x, z) => t => [x, t, z], sky = night ? '#1a2558' : '#f6ecc8', wood = night ? '#4a4036' : '#8a7050', H = x => RIDGE - Math.abs(x) / SIDE * (RIDGE - HIGH);
  for (const m of [-1, 1]) { const N = 7; for (let i = 0; i < N; i++) { const x0 = m * i, x1 = m * (i + 1), glass = i > 0 && i < 4; s.poly([at(x0, H(x0))(BACK), at(x1, H(x1))(BACK), at(x1, H(x1))(.2), at(x0, H(x0))(.2)], { fill: glass ? sky : dark(wood, m > 0 ? .1 : 0), stroke: glass ? IRON : INK, sw: 1 }); } const l = []; for (let y = 1; y < BACK; y += .75) l.push([at(m, H(m))(y), at(m * 4, H(4))(y)]); for (const q of l) s.line(q, { stroke: IRON, sw: 1.6 }); }
  // Trusses of iron: rafters, tie, king rod and struts.
  for (let y = BACK - 1.6; y > 1.2; y -= 2.8) { const p = s.plane([0, y, 0]); for (const m of [-1, 1]) { p.poly([[0, RIDGE], [m * SIDE, HIGH], [m * SIDE, HIGH - .22], [0, RIDGE - .24]], { fill: IRON, stroke: INK }); p.line([[m * 3.5, H(3.5)], [m * 2.2, HIGH]], { sw: 2.4, stroke: IRON }).line([[m * 2.2, HIGH], [0, RIDGE - .2]], { sw: 2.4, stroke: IRON }); } p.rect(-SIDE, HIGH - .1, 2 * SIDE, .12, { fill: IRON, stroke: INK }).line([[0, RIDGE], [0, HIGH]], { sw: 2.6, stroke: IRON }); }
}

function arches(s, b, night) {
  const warm = night ? '#e8b468' : '#d8c49a', hole = (c, w, h, q = 0) => [[c - w - q, 0], [c + w + q, 0], [c + w + q, h], ...arc(c, h, w + q, w + q, 0, 180, 20), [c - w - q, h]];
  // The middle one is open: a vaulted passage, and the stairs that go down to the trains.
  b.poly(hole(7, 2, 3, .35), { fill: pale(STOCK, .28), stroke: INK, sw: 1.3 }).poly(hole(7, 2, 3), { fill: warm, stroke: INK, sw: 1.4 }); s.clip2(hole(7, 2, 3).map(q => b.screen(...q)), () => {
    const X = -SIDE + 7, y1 = BACK + 6, prof = [...hole(0, 2, 3)].slice(1); for (let i = 0; i + 1 < prof.length; i++) s.poly([[X + prof[i][0], BACK, prof[i][1]], [X + prof[i + 1][0], BACK, prof[i + 1][1]], [X + prof[i + 1][0], y1, prof[i + 1][1]], [X + prof[i][0], y1, prof[i][1]]], { fill: dark(warm, .12 + .16 * Math.abs(prof[i][0]) / 2), stroke: dark(warm, .3), sw: .6 });
    const e = s.plane([X, y1, 0]); e.poly(hole(0, 2, 3).map(([x, z]) => [x, z || -3]), { fill: dark(warm, .45), stroke: INK }); s.floor(0).rect(X - 2, BACK, 4, 1.6, { fill: '#c9bb99', stroke: INK }); s.poly([[X - 2, BACK + 1.6, 0], [X + 2, BACK + 1.6, 0], [X + 2, y1, 0], [X - 2, y1, 0]], { fill: '#2a1d18', stroke: INK }); for (let i = 1; i < 7; i++) s.line([[X - 2, BACK + 1.6 + i * .5, 0], [X + 2, BACK + 1.6 + i * .5, 0]], { stroke: '#8d7a5a', sw: 1.4 });
    for (const m of [-1.9, 0, 1.9]) { s.line([[X + m, BACK + 1.6, 0], [X + m, BACK + 1.6, 1.05]], { sw: 5 }).line([[X + m, BACK + 1.6, 1.05], [X + m, y1, -1.6]], { sw: 4 }); }
  });
  const q = b.shift(0, 0, .15); q.rect(4.9, 3.35, 4.2, .62, { fill: '#1f2f4a', stroke: INK, sw: 1.5 }).rect(4.97, 3.42, 4.06, .48, { stroke: WHITE, sw: 1.2 }).text('TO THE TRAINS', 7, 3.53, .36, { fill: WHITE, 'font-weight': 700, 'text-anchor': 'middle' });
  dial(b.shift(0, 0, .12), 7, 6.15, .58);
  // Refreshments and waiting room, behind glazed doors.
  for (const [c, name] of [[2.6, 'REFRESHMENTS'], [11.4, 'WAITING ROOM']]) {
    b.poly(hole(c, 1.2, 2.7, .28), { fill: pale(STOCK, .28), stroke: INK, sw: 1.2 }).poly(hole(c, 1.2, 2.7), { fill: WOOD, stroke: INK, sw: 1.2 }).poly(arc(c, 2.75, 1.05, 1.05, 0, 180, 18), { fill: night ? '#ffd07a' : '#8d9288', stroke: INK }); b.lines([45, 90, 135].map(t => [[c, 2.75], [c + Math.cos(t / 57.3) * 1.05, 2.75 + Math.sin(t / 57.3) * 1.05]]), { sw: 3, stroke: WOOD });
    for (const m of [0, 1]) { const a = c - 1.12 + m * 1.14; b.rect(a, .02, 1.1, 2.55, { fill: '#7d4a2c', stroke: INK }).rect(a + .15, 1.1, .8, 1.3, { fill: night ? '#ffc766' : '#7e8580', stroke: INK }).panel(a + .15, .2, .8, .72, '#7d4a2c', { bevel: .06 }).rect(m ? a + .04 : a + .99, 1, .07, .22, { fill: '#d0a444', stroke: INK, sw: .7 }); if (!night) b.poly([[a + .2, 1.5], [a + .6, 2.35], [a + .85, 2.35], [a + .2, 1.2]], { fill: '#d8cfae', op: .5 }); }
    b.shift(0, 0, .1).rect(c - 1.45, 4.2, 2.9, .42, { fill: '#1f2f4a', stroke: INK }).text(name, c, 4.32, .24, { fill: WHITE, 'font-weight': 700, 'text-anchor': 'middle' });
  }
}

function ground(s, r) {
  const f = s.floor(0), l = [], t = []; f.rect(-SIDE, .5, 2 * SIDE, BACK - .5, { fill: '#c4b695', stroke: INK, sw: 1.2 }); for (let y = 1.8, n = 0; y < BACK; y += 1.1, n++) { l.push([[-SIDE, y], [SIDE, y]]); for (let x = -SIDE + (n % 2) * .55; x < SIDE; x += 1.1) { l.push([[x, y], [x, y + 1.1]]); if (r() < .3) t.push(box2(x, y, 1.1, 1.1)); } } f.polys(t, { fill: '#8c7a5a', op: .22 }).lines(l, { sw: .9, op: .5 });
}

/** The booking office: a long wooden box against the left wall, with four windows. */
function booking(s, night) {
  const y0 = 7.4, y1 = 14.2, d = .8, x = -SIDE + d, p = s.plane([x, y0, 0], [0, 1, 0]), w = y1 - y0, h = 3.1; s.box([-SIDE, y0, 0], [d, w, h], WOOD, { hatch: false, line: 1.3 }); s.box([-SIDE, y0 - .1, h], [d + .16, w + .2, .22], dark(WOOD, .15), { hatch: false });
  for (let i = 0; i < 4; i++) { const a = .2 + i * 1.62, c = a + .7; p.panel(a, .12, 1.4, .85, WOOD, { bevel: .08 }); p.rect(a, 1.1, 1.4, 1.5, { fill: '#8a5636', stroke: INK }); p.poly([[c - .42, 1.18], [c + .42, 1.18], [c + .42, 1.95], ...arc(c, 1.95, .42, .42, 0, 180, 12), [c - .42, 1.95]], { fill: night ? '#ffcb70' : '#4a4338', stroke: INK, sw: 1.2 }); const l = []; for (let u = -.32; u < .4; u += .16) l.push([[c + u, 1.5], [c + u, 2.3]]); p.lines(l, { sw: 1.6, stroke: '#c79a45' }).rect(c - .42, 1.46, .84, .05, { fill: '#c79a45', stroke: INK, sw: .7 }); s.box([x, y0 + a, 1.02], [.3, 1.4, .07], '#9a6a40', { hatch: false }); }
  p.shift(0, 0, .04).rect(.6, 2.66, w - 1.2, .4, { fill: '#1f2f4a', stroke: INK }).text('BOOKING OFFICE', w / 2, 2.76, .28, { fill: WHITE, 'font-weight': 700, 'text-anchor': 'middle' });
}

/** The bookstall: shelves of yellowbacks and the papers of the day, under a striped awning. */
function bookstall(s, night, r) {
  const y0 = 8.6, y1 = 13.6, w = y1 - y0, wall = s.plane([SIDE - .3, y1, 0], [0, -1, 0]); s.box([SIDE - .3, y0, 0], [.3, w, 3], WOOD, { hatch: false }); for (let k = 0; k < 4; k++) { const z = 1.15 + k * .42; wall.rect(.1, z, w - .2, .4, { fill: '#3a241a', stroke: INK }); const books = {}; for (let a = .14; a < w - .24;) { const q = r.range(.05, .12), c = r.pick(['#c79a35', '#8c2f28', '#27406b', '#2f5a44', '#d8c48a', '#6d3f26']); (books[c] ??= []).push(box2(a, z + .02, q, r.range(.24, .34))); a += q + .005; } for (const [c, l] of Object.entries(books)) wall.polys(l, { fill: c, stroke: INK, sw: .5 }); }
  const X = SIDE - 1.5; s.box([X, y0, 0], [1.2, w, .95], '#7d4a2c', { hatch: false, line: 1.3 }); const p = s.plane([X, y1, 0], [0, -1, 0]); for (let i = 0; i < 4; i++) p.panel(.12 + i * 1.22, .1, 1.1, .7, '#7d4a2c', { bevel: .07 }); const f = s.floor(.955), rows = []; for (let y = y0 + .1; y < y1 - .5; y += .52) for (const x of [X + .08, X + .6]) rows.push(box2(x, y, .44, .42)); f.polys(rows, { fill: '#f0e8d2', stroke: INK, sw: .8 }).lines(rows.flatMap(q => [.12, .2, .28].map(o => [[q[0][0] + .05, q[0][1] + o], [q[1][0] - .05, q[1][1] + o]])), { sw: .7, op: .6 });
  // Bills hung on the counter, legible from the hall: words of this game's own paper.
  const e = s.plane([X, y0 - .01, 0]); e.rect(.12, .12, .96, .72, { fill: '#f3ead2', stroke: INK }).text('DAILY', .6, .58, .19, { 'font-weight': 700, 'text-anchor': 'middle' }).text('CHRONICLE', .6, .37, .125, { 'font-weight': 700, 'text-anchor': 'middle' }).line([[.2, .28], [1, .28]], { sw: 1 });
  for (let i = 0; i < 10; i++) { const a = y0 + i * w / 10, b = a + w / 10; s.poly([[SIDE - .3, a, 3.1], [SIDE - .3, b, 3.1], [X - .15, b, 2.55], [X - .15, a, 2.55]], { fill: i % 2 ? WHITE : '#8c2f28', stroke: INK, sw: .8 }).poly([[X - .15, a, 2.55], [X - .15, b, 2.55], [X - .15, b, 2.36], [X - .15, (a + b) / 2, 2.3], [X - .15, a, 2.36]], { fill: i % 2 ? WHITE : '#8c2f28', stroke: INK, sw: .8 }); } s.poly([[SIDE - .3, y0, 3.1], [X - .15, y0, 2.55], [X - .15, y0, 2.36], [SIDE - .3, y0, 2.36]], { fill: '#6d2520', stroke: INK }); for (const y of [y0 + .1, y1 - .1]) s.line([[X, y, .95], [X, y, 2.5]], { sw: 4, stroke: IRON });
  wall.shift(0, 0, .02).rect(.8, 3.25, 3.4, .5, { fill: '#1f2f4a', stroke: INK }).text('BOOKSTALL', 2.5, 3.38, .34, { fill: WHITE, 'font-weight': 700, 'text-anchor': 'middle' });
}

/** The timetable of the line to Leatherhead, as the engine runs it. */
function board(s) {
  const x = 2.6, y = 7.4, w = 2.15, p = s.plane([x, y, 0]), mid = { 'font-weight': 700, 'text-anchor': 'middle' }; for (const a of [.08, w - .16]) s.line([[x + a, y + .5, 0], [x + a, y, 2.1]], { sw: 6 }).line([[x + a, y, 0], [x + a, y, 2.4]], { sw: 6 });
  p.rect(0, .42, w, 2.05, { fill: WOOD, stroke: INK, sw: 1.6 }).rect(.07, .49, w - .14, 1.91, { fill: '#f3ead2', stroke: INK }).text('LEATHERHEAD LINE', w / 2, 2.19, .15, mid);
  // Every ninety minutes, from nine in the morning: a train in, and out again.
  const clock = m => `${Math.floor(m / 60)}.${String(m % 60).padStart(2, '0')}`; for (const [k, name, first] of [[0, 'Departures, platform 3', 565], [1, 'Arrivals, platform 4', 540]]) { const z = 2.12 - k * .83; p.line([[.15, z], [w - .15, z]], { sw: 1.3 }).text(name, w / 2, z - .17, .125, { 'text-anchor': 'middle' }); for (let i = 0; i < 9; i++) p.text(clock(first + i * 90), .42 + (i % 3) * .655, z - .35 - Math.floor(i / 3) * .165, .135, mid); }
}

function luggage(s) {
  const y = 9.6, x = -3.7; s.box([x, y, .3], [1.9, 1, .1], '#7a5230', { hatch: false }); const w = s.plane([x, y - .02, 0]); for (const a of [.3, 1.6]) w.poly(ring(a, .2, .2, .2, 18), { fill: '#5a5660', stroke: INK, sw: 1.2 }).poly(ring(a, .2, .11, .11, 14), { fill: '#c4b695', stroke: INK }); s.line([[x, y + .5, .35], [x - .35, y + .5, 1.15]], { sw: 5 });
  trunk(s, [x + .08, y + .1, .4], [1.1, .8, .6], '#6a3f28'); trunk(s, [x + 1.24, y + .14, .4], [.58, .7, .42], '#4c5a48'); trunk(s, [x + .2, y + .2, 1], [.8, .55, .34], '#8f6a3c');
}

/** A gas ring with three globes, hung from the tie of a truss. */
function gas(s, at, night, lamps) {
  const [x, y] = s.project(at), k = s.scale(at), globes = []; s.line([at, [at[0], at[1], HIGH]], { sw: Math.max(2, k * .035) }); s.poly2(ring(x, y, .55 * k, .12 * k, 26), { stroke: INK, sw: k * .05 }).poly2(ring(x, y, .55 * k, .12 * k, 26), { stroke: '#b08a3c', sw: k * .025 }); for (const m of [-.5, 0, .5]) s.line2([[x, y - .5 * k], [x + m * k, y]], { sw: 1.6 });
  for (const m of [-.5, 0, .5]) { const q = [x + m * k, y - .14 * k + (m ? 0 : .1 * k)]; globes.push(q); s.poly2(ring(...q, .14 * k, .14 * k, 18), { fill: night ? '#fff0b8' : '#efead8', stroke: INK, sw: 1.1 }); } lamps.push({ at: [x, y], k, globes });
}
