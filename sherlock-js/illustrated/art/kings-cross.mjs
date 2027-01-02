// Rooms 18 and 19: King's Cross Road, before the front of Lewis Cubitt's station,
// and the hall behind it. The platforms are in platforms.mjs.
import { seen } from '../area/kingscross.mjs';
import { standing } from './cast.mjs';
import { police } from './four-wheels.mjs';
import { cabs, cabLights } from './hansom.mjs';
import { INK, Scene, arc, box2, dark, mix, pale, ring } from './kit.mjs';
import { NOW, SUN, at as hours, heavens, hue, roofGlass, sunlit } from './light.mjs';
import { trunk } from './platforms.mjs';
import { around, cabRoom, watch } from './spots.mjs';
import { clouds, lamp, reflections } from './street.mjs';

const STOCK = '#c3a266', STONE = '#e2d5b0', SLATE = '#5a5d66', IRON = '#2c3a36', WOOD = '#6d3f26', WHITE = '#efe6cc';

/** The clock of a station: a plane, the middle, the radius. */
function dial(p, a, b, r, { rim = WOOD, face = '#f8f1de', sw = 2 } = {}) {
  p.poly(ring(a, b, r * 1.18, r * 1.18, 34), { fill: rim, stroke: INK, sw: 1.3 }).poly(ring(a, b, r, r, 34), { fill: face, stroke: INK }); const l = []; for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6, k = i % 3 ? .82 : .72; l.push([[a + Math.cos(t) * r * k, b + Math.sin(t) * r * k], [a + Math.cos(t) * r * .92, b + Math.sin(t) * r * .92]]); } p.lines(l, { sw }).hands(a, b, r * .92, 9, 5);
}

// ------------------------------------------------------------------ the road
/** Where people stand on the island, to the right and ahead of the eye; and the same points on the plan. */
const PEOPLE = { holmes: [1.75, 5.6], watson: [3.3, 5.2, true], lestrade: [2.62, 6.5], basil: [3.72, 7.4, true], tricia: [4.37, 5.47, true], german: [1.2, 5.95] };
export const STAND = { 18: Object.fromEntries(Object.entries(PEOPLE).map(([who, at]) => [who, seen(18, at)])) };
const KERB = .16, FRONT = 54, MID = -4;
export function road(light) {
  const night = light === 'night', s = watch(new Scene({ camera: { at: [0, 0, 1.62], yaw: -7, f: 720, hy: 486, cx: 800 }, seed: 18 })), r = s.random, fog = hue('#ead9ab', '#5d74bd'), glows = [];
  s.raw(`<rect width="1600" height="720" fill="${s.down(...heavens([0, .35, .68], ['#a9b0aa', '#dccfa2', '#f8e6b4'], ['#101c58', '#263f9c', '#8196d6']))}"/>`);
  if (!night || NOW.clouds) clouds(s, r); else for (let i = 0; i < 70; i++) s.path(`M${Math.round(r.range(0, 1600))} ${Math.round(r.range(0, 240))}h.01`, { stroke: '#dfe6ff', sw: r.range(1, 2.4).toFixed(1), cap: 'round', op: r.range(.25, .8).toFixed(2) });
  pancras(s, night); neighbours(s, night); setts(s, night, r); houses(s, night); facade(s, night, r);
  for (const [x, y, veil] of [[-24, 33, 0], [16, 33, 0], [-19, 19, 0]]) lamp(s, [x, y], night, veil, fog, glows);
  const behind = g => g.k < 40; if (night) reflections(s, glows.filter(behind), r, 1.4);
  if (!NOW.gloom) for (const [x, y, rx, ry, o] of [[150, 500, 460, 60, .8], [1480, 500, 420, 60, .8], [820, 518, 800, 26, .55]]) s.pool([x, y], rx, ry, fog, o);
  // The island in the middle of the road, where one may stand among the wheels.
  const kerb = [[1.0, 2.6], [.75, 3.4], [.85, 6.4], [1.5, 7.3], [2.4, 7.6], [30, 7.6], [30, 2.6]], at = z => kerb.map(p => [...p, z]); for (let i = 0; i < 5; i++) s.poly([[...kerb[i], 0], [...kerb[i + 1], 0], [...kerb[i + 1], .14], [...kerb[i], .14]], { fill: '#8f8571', stroke: INK }); s.poly(at(.14), { fill: '#b3a78e', stroke: INK, sw: 1.3 });
  const f = s.floor(.14), l = []; for (const y of [3.3, 4.2, 5.1, 6, 6.9]) l.push([[1.05, y], [30, y]]); for (let k = 0; k < 4; k++) for (let x = 1.9 + k * .37; x < 16; x += 1.15) l.push([[x, 3.3 + k * .9], [x, 4.2 + k * .9]]); f.lines(l, { sw: 1, op: .6 }).line([[1.25, 2.6], [1.0, 3.45], [1.1, 6.3], [1.65, 7.05], [2.5, 7.32], [30, 7.32]], { sw: 1.1, op: .8 }); const st = []; for (let i = 0; i < 18; i++) st.push(box2(r.range(1.4, 9), r.range(2.8, 6.6), r.range(.3, .8), r.range(.2, .5))); f.polys(st, { fill: '#7f755f', op: .2 });
  // At the end of the game the cab of the police comes too: it queues behind the first hansom, where nobody stands before it.
  const island = (x, y) => y > 2.6 && y < 7.6 && x > 1.1, go = { floor: (x, y) => island(x, y) ? .14 : 0, start: PEOPLE.holmes, people: Object.entries(PEOPLE).filter(([who]) => who !== 'holmes').map(([, q]) => q.slice(0, 2)) }, slots = { front: { at: [-5.3, 7.7], heading: -20 }, back: { at: [-2.9, 14.4], heading: -20 }, police: { at: [-12.35, 10.27], heading: -20 } }, look = slot => around(s, [cabRoom(slots[slot].at, slots[slot].heading)], { ...go, avoid: Object.values(slots).map(q => cabRoom(q.at, q.heading)) });
  const third = police(s, slots.police, night); look('police'); const waiting = [...cabs(s, slots, night, look), third];
  lamp(s, [5.2, 7], night, 0, fog, glows);
  standing(s, 'street', { ...PEOPLE, z: .14 });
  if (NOW.key === 'evening') {
    const p = s.plane([MID, FRONT, 0]), glass = [-15.5, 15.5].map(a => p.screen(a, 11.5));
    s.light('#8d7c98', () => { s.pool([-60, 440], 1250, 560, '#ffc890', 1); s.pool([760, 120], 900, 260, '#d6a596', .6); s.pool([700, 660], 1100, 230, '#c79a92', .7); for (const g of glows) { s.pool(g.at, g.k * 3.6, g.k * 3.2, '#ffd595', Math.min(.9, .4 + g.k / 170)); s.pool(g.foot, g.k * 2.6, g.k * .7, '#ffcf8a', .5); } for (const g of glass) s.pool(g, 240, 200, '#ffcf80', .9); s.pool(p.screen(0, 27.2), 60, 60, '#ffe2a0', .9); s.pool(p.screen(0, 2), 600, 80, '#ffcf80', .55); cabLights(s, waiting, false); });
    for (const g of glows) { s.pool(g.at, g.k * 1.2, g.k * 1.2, '#ffdf9a', .5); s.pool(g.at, g.k * .38, g.k * .38, '#fffbe2', .9); } for (const g of glass) s.pool(g, 220, 180, '#ffb860', .16); cabLights(s, waiting, true); reflections(s, glows.filter(g => !behind(g)), r, .7);
  } else if (night) {
    const p = s.plane([MID, FRONT, 0]), glass = [-15.5, 15.5].map(a => p.screen(a, 11.5));
    s.light('#4d5fb0', () => { for (const g of glows) { s.pool(g.at, g.k * 4.2, g.k * 3.6, '#ffd28a', Math.min(1, .5 + g.k / 160)); s.pool(g.foot, g.k * 3, g.k * .8, '#ffcf8a', .7); } for (const g of glass) s.pool(g, 250, 210, '#ffcf80', 1); s.pool(p.screen(0, 27.2), 60, 60, '#ffe2a0', 1); s.pool(p.screen(0, 2), 620, 90, '#ffcf80', .7); s.pool([1000, 640], 420, 200, '#ffd9a0', .5); cabLights(s, waiting, false); });
    for (const g of glows) { s.pool(g.at, g.k * 1.5, g.k * 1.5, '#ffdf9a', .62); s.pool(g.at, g.k * .4, g.k * .4, '#fffbe2', .95); } for (const g of glass) s.pool(g, 240, 200, '#ffb860', .22); cabLights(s, waiting, true); reflections(s, glows.filter(g => !behind(g)), r);
  } else if (NOW.key === 'dawn') s.light('#a2a8c2', () => { s.pool([1660, 380], 1300, 560, '#ffdccb', 1); s.pool([500, 250], 900, 380, '#e9d3d2', .7); s.pool([700, 640], 1100, 260, '#d2c5cc', .6); });
  else if (NOW.key === 'afternoon') s.light('#b9aaa4', () => { s.pool([560, 260], 1000, 460, '#ffeab8', 1); s.pool([700, 640], 1100, 260, '#eccd98', .7); });
  else s.light('#b3a9b2', () => { s.pool([760, 250], 900, 420, '#ffedbf', 1); s.pool([700, 640], 1100, 260, '#e6cda2', .6); });
  return s.svg("King's Cross Road, before the station");
}

/** St Pancras, next door: only a shape in the fog. */
function pancras(s, night) {
  const c = hue('#d0bb88', '#4a60ae'), e = dark(c, .16), p = s.plane([-150, 150, 0]), P = (...l) => p.poly(l, { fill: c, stroke: e, sw: .9 });
  P([0, 0], [92, 0], [92, 30], [84, 44], [6, 44], [0, 30]); for (let x = 8; x < 88; x += 9) P([x, 40], [x + 5, 40], [x + 2.5, 53]); for (let x = 12; x < 88; x += 18) P([x, 44], [x + 2.4, 44], [x + 2.4, 57], [x, 57]);
  P([66, 0], [78, 0], [78, 56], [66, 56]); P([65, 56], [79, 56], [77.5, 60], [72, 82], [66.5, 60]); for (const x of [65, 77]) P([x, 54], [x + 2, 54], [x + 1, 66]); p.poly(ring(72, 50, 3, 3, 20), { fill: night ? '#e8c678' : hue('#efe0b4', '#e8c678'), stroke: e, sw: 1 }); P([4, 0], [14, 0], [14, 50], [9, 70], [4, 50]);
}
function neighbours(s, night) {
  const p = s.plane([MID + 45, FRONT + 8, 0]); for (let i = 6; i >= 0; i--) { const c = mix(hue('#b79f6c', '#3d52a0'), hue('#ead9ab', '#5d74bd'), i * .1), h = 13 + (i * 5 % 3), a = i * 8; p.rect(a, 0, 8, h, { fill: c, stroke: dark(c, .3), sw: .8 }).rect(a + 1, h, 1.8, 2, { fill: c, stroke: dark(c, .3), sw: .8 }); for (let k = 0; k < 3; k++) for (const u of [1.2, 4.6]) p.rect(a + u, 3.8 + k * 3, 1.8, 2, { fill: night && (i + k * 2 + u) % 3 < 1 ? '#f0c070' : dark(c, .25), op: .85 }); }
}
/** The houses of the near side, on the pavement. */
function houses(s, night) {
  const q = s.plane([-90, 44, 0]); for (let i = 0; i < 4; i++) { const c = mix(hue('#b79f6c', '#3d52a0'), hue('#ead9ab', '#5d74bd'), .6 - i * .1), a = i * 9; q.rect(a, KERB, 9, 11 + i % 2 - KERB, { fill: c, stroke: dark(c, .3), sw: .8 }); for (let k = 0; k < 3; k++) for (const u of [1.4, 5.4]) q.rect(a + u, 1.6 + k * 3.2, 2, 2.1, { fill: night && (i + k + u) % 4 < 1.5 ? '#f0c070' : dark(c, .25), op: .85 }); }
}

function setts(s, night, r) {
  const f = s.floor(), color = '#7a7064'; f.rect(-90, .8, 180, 60, { fill: color }); const l = [], shine = [];
  for (let y = 2.2, n = 0; y < 34; y += y < 9 ? .24 : y < 18 ? .5 : 1.5, n++) { l.push([[-46, y], [40, y]]); if (y < 13) for (let x = -11 + (n % 2) * .16; x < 7; x += .32) { l.push([[x, y], [x, y + (y < 9 ? .24 : .5)]]); if (r() < .07) shine.push(box2(x + .03, y + .02, .26, .18)); } } f.lines(l, { sw: .7, op: .38 }).polys(shine, { fill: '#e9dfc4', op: .32 });
  // Ruts, and the pavement before the station.
  for (const y of [9.5, 11, 17, 18.6]) f.poly([[-60, y], [50, y + 1.5], [50, y + 1.75], [-60, y + .25]], { fill: '#4e463f', op: .35 }); s.box([-90, 36, 0], [180, 15.4, KERB], '#b8ac91', { hatch: false });
}

// Lewis Cubitt's front, from the engraving of 1852 and from photographs. Metres from
// the middle of the tower: the wall with the lunettes stands at FRONT; the tower, the
// end piers and the arcade come forward of it by about OUT.
const OUT = 3.2, TOP = 21, SPRING = 7.2, ARCADE = 7.2, HALF = 32, PIER = 3.7, TOWER = 2.75;
const courses = (z0, z1, gap = .5) => { const l = []; for (let z = z0 + gap; z < z1 - .05; z += gap) l.push(z); return l; };
const soot = '#6a4a28';

/** The side of a pier, to the east (1) or to the west (-1). It was drawn in the shade before the sun had a place, and so it stays in the morning. */
const flank = (color, to, shade = .24) => { const sun = NOW.beam ? SUN[0] * to : 0; return sunlit(dark(color, sun > .3 ? .05 : shade), sun); };

/** A pier that grows out of the wall, under its stone. It is drawn twice: "behind", whole,
 *  before the wall, which hides whatever stands behind the parapet; then "before", only
 *  as far back as the wall. */
function pier(s, x0, x1, y, back, h, color, { part, slit, over, thick = .6 }) {
  if (part === 'behind') { s.box([x0 - over, y - over, h], [x1 - x0 + 2 * over, back - y + 2 * over, thick], STONE, { hatch: false }); s.box([x0, y, KERB], [x1 - x0, back - y, h - KERB], color, { hatch: false }); return; }
  { // The stone again, open at the wall: no edge there, because it goes on.
    const a = x0 - over, b = x1 + over, c = y - over, e = s.camera.at[0], X = e > b ? b : e < a ? a : null, z = h + thick; s.poly([[a, c, h], [b, c, h], [b, FRONT, h], [a, FRONT, h]], { fill: dark(STONE, .55) }); for (const q of [a, b]) s.line([[q, c, h], [q, FRONT, h]]);
    if (X !== null) { s.poly([[X, c, h], [X, FRONT, h], [X, FRONT, z], [X, c, z]], { fill: flank(STONE, X === b ? 1 : -1, .26) }); for (const q of [h, z]) s.line([[X, c, q], [X, FRONT, q]]); } s.plane([a, c, h]).rect(0, 0, b - a, thick, { fill: dark(STONE, .06), stroke: INK });
  }
  const eye = s.camera.at[0], X = eye > x1 ? x1 : eye < x0 ? x0 : null;
  if (X !== null) {
    const p = s.plane([X, 0, 0], [0, 1, 0]), side = flank(color, X === x1 ? 1 : -1); /* Low down the arcade stands before it. */ p.poly([[y, KERB], [y + .35, KERB], [y + .35, ARCADE - .95], [y + .1, ARCADE - .95], [y + .1, ARCADE], [FRONT, ARCADE], [FRONT, h], [y, h]], { fill: side }).line([[FRONT, TOP], [FRONT, ARCADE], [y + .35, ARCADE], [y + .35, KERB], [y, KERB]], { sw: 1.2 }).line([[y, h], [FRONT, h]], { sw: 1.2 });
    p.lines(courses(0, h).map(z => [[y, z], [z < ARCADE ? y + .35 : FRONT, z]]), { sw: .5, op: .25 }); if (slit) p.poly([[y + 1.2, 9.5], [y + 1.9, 9.5], [y + 1.9, 14.2], ...arc(y + 1.55, 14.2, .35, .35, 0, 180, 6), [y + 1.2, 14.2]], { fill: '#2b211c', stroke: INK, sw: .8 });
  }
  const f = s.plane([x0, y, 0]), w = x1 - x0; f.rect(0, KERB, w, h - KERB, { fill: color, stroke: INK, sw: 1.3 }).lines(courses(0, h).map(z => [[0, z], [w, z]]), { sw: .5, op: .2 });
  // The base is of channelled stone.
  f.rect(0, KERB, w, ARCADE - .9 - KERB, { fill: mix(color, STONE, .3), stroke: INK }).lines(courses(0, ARCADE - .9, .8).map(z => [[0, z], [w, z]]), { sw: 1.5, op: .55 });
  return f;
}
const slab = (s, x, y, half, deep, o, z, h, color = STONE) => s.box([x - half - o, y - o, z], [2 * (half + o), deep + 2 * o, h], color, { hatch: false });

function facade(s, night, r) {
  const p = s.plane([MID, FRONT, 0]), y = FRONT - OUT, near = s.plane([MID, y + .35, 0]), glow = night ? '#ffc76a' : hue('#7f857f', '#7f857f');
  const side = (m, part) => { const x0 = MID + (m < 0 ? -HALF : HALF - PIER); pier(s, x0, x0 + PIER, y, FRONT + PIER, 22.3, pale(STOCK, .08), { part, slit: true, over: .3 }); };
  wings(s, night);
  // What stands behind the parapet comes first, and the wall hides its foot.
  for (const m of [-1, 1]) side(m, 'behind'); tower(s, y, night, 'behind');
  p.rect(-HALF, KERB, 2 * HALF, TOP - KERB, { fill: STOCK, stroke: INK, sw: 1.3 }).lines(courses(0, TOP).map(z => [[-HALF, z], [HALF, z]]), { sw: .5, op: .22 }); const tint = []; for (let i = 0; i < 230; i++) tint.push(box2(r.range(-HALF, HALF - 1.4), Math.floor(r() * 41) * .5, r.range(.4, 1.3), .5)); p.polys(tint, { fill: soot, op: .15 });
  p.lines(Array.from({ length: 80 }, () => { const a = r.range(-HALF, HALF); return [[a, TOP - .8], [a, TOP - r.range(1.6, 4.4)]]; }), { sw: .9, op: .15 });
  // The two great lunettes, one for each half of the shed: orders of brick, one inside the other.
  for (const c of [-15.5, 15.5]) {
    const half = q => [...arc(c, SPRING, q, q, 0, 180, 48)], R = 9.4; for (const [q, t] of [[11.3, .1], [10.7, .2], [10.1, .3]]) p.poly(half(q), { fill: dark(STOCK, t), stroke: INK, sw: 1 });
    p.poly(half(R), { fill: glow, stroke: INK, sw: 1.4 }); if (!night) p.poly([[c - 8.9, SPRING], [c - 2.6, SPRING], [c + 5.4, 14.6], [c + 1, 16.3], [c - 4, 15.4], [c - 7.6, 12]], { fill: hours({ dawn: '#f3cdbe', afternoon: '#ffe9b0', morning: '#dcd2ac' }), op: .5 });
    const top = a => SPRING + Math.sqrt(Math.max(0, R * R - a * a)), thin = [], thick = []; for (let a = -9; a <= 9; a += .75) (Math.abs(a) % 3 < .01 ? thick : thin).push([[c + a, SPRING], [c + a, top(a)]]);
    for (let z = SPRING + 1.5; z < SPRING + R; z += 1.5) { const w = Math.sqrt(R * R - (z - SPRING) ** 2); thin.push([[c - w, z], [c + w, z]]); } p.lines(thin, { sw: .9, stroke: '#3b2f28' }).lines(thick, { sw: 3, stroke: '#2e2621' });
  }
  // The coping of the wall, all along.
  s.box([MID - HALF, FRONT - .45, TOP - .75], [2 * HALF, .45, .3], STONE, { hatch: false }); s.box([MID - HALF, FRONT - .3, TOP], [2 * HALF, 1, .5], STONE, { hatch: false });
  // The arcade that carries the terrace: three arches on each side of the tower.
  for (const m of [-1, 1]) {
    const a0 = m < 0 ? PIER - HALF : TOWER, w = HALF - PIER - TOWER; near.rect(a0, KERB, w, ARCADE - KERB, { fill: mix(STOCK, '#8a6238', .2), stroke: INK, sw: 1.2 }).lines(courses(0, ARCADE - 1).map(z => [[a0, z], [a0 + w, z]]), { sw: .5, op: .25 });
    for (let i = 0; i < 3; i++) {
      const c = a0 + w * (i + .5) / 3, hole = (q, b = KERB) => [[c - q, b], [c + q, b], [c + q, 2.7], ...arc(c, 2.7, q, q, 0, 180, 22), [c - q, 2.7]]; near.poly(hole(3.15), { fill: pale(STOCK, .22), stroke: INK, sw: .9 }).poly(hole(2.7), { fill: night ? '#c9823e' : '#2f241d', stroke: INK, sw: 1.2 });
      // Under the arch, the wall behind with its doors: seen through the opening, not painted on it.
      s.clip2(hole(2.7).map(q => near.screen(...q)), () => { const d = p.shift(0, 0, .02); d.rect(c - 3.2, 0, 6.4, 6, { fill: night ? '#dc9a4e' : '#4a3a2c' }); for (const u of [-1.55, .15]) d.rect(c + u, 0, 1.4, 2.7, { fill: night ? '#7a4524' : '#5d3d28', stroke: INK, sw: .8 }).rect(c + u + .22, 1.2, .96, 1.2, { fill: night ? '#ffd07a' : '#77796f', stroke: INK, sw: .7 }); d.poly(arc(c, 3, 1.6, 1.6, 0, 180, 14), { fill: night ? '#ffd07a' : '#77796f', stroke: INK, sw: .8 }); });
    }
    s.box([m < 0 ? MID - HALF + PIER : MID + TOWER, y + .1, ARCADE - .95], [w, .3, .95], STONE, { hatch: false });
    near.shift(0, 0, .3).rect(m * 15.5 - 5.3, ARCADE - .87, 10.6, .8, { fill: '#1f2f4a', stroke: INK }).text(m < 0 ? 'GREAT NORTHERN' : 'RAILWAY', m * 15.5, ARCADE - .71, .66, { fill: WHITE, 'font-weight': 700, 'text-anchor': 'middle' });
  }
  for (const m of [-1, 1]) { side(m, 'before'); s.box([MID + (m < 0 ? -HALF : HALF - PIER) - .12, y - .12, ARCADE - .95], [PIER + .24, .12, .95], STONE, { hatch: false }); }
  tower(s, y, night, 'before');
}

/** The clock tower. Drawn from the weathervane down: from the road each part covers the
 *  underside, or the foot, of the one above it. */
function tower(s, y, night, part) {
  const x = MID, up = 2.3, set = TOWER - up, brick = pale(STOCK, .1), deep = 2 * TOWER, axis = y + TOWER, vane = s.plane([x, axis, 0]);
  const shaft = () => pier(s, x - TOWER, x + TOWER, y, y + deep, 23.2, brick, { part, over: .2 }); if (part === 'behind') { shaft(); return; }
  vane.line([[0, 32], [0, 36.3]], { sw: 2.6 }).poly([[-.5, 32], [.5, 32], [.12, 33.6], [-.12, 33.6]], { fill: IRON, stroke: INK }).line([[-.8, 34.5], [.8, 34.5]], { sw: 1.6 }).poly([[-1.1, 35.4], [.4, 35.4], [.4, 35.2], [1, 35.55], [.4, 35.9], [.4, 35.7], [-1.1, 35.7]], { fill: '#b08a3c', stroke: INK, sw: .8 });
  const body = [x, y + set, up, 2 * up]; slab(s, ...body, 1, 31.3, .3, SLATE); slab(s, ...body, 0.9, 30.8, .5); slab(s, ...body, .3, 30.2, .6, brick);
  s.box([x - up, y + set, 24.3], [2 * up, 2 * up, 5.9], brick, { hatch: false, line: 1.3 }); const c = s.plane([x, y + set, 0]); c.lines(courses(24.3, 30.2).map(z => [[-up, z], [up, z]]), { sw: .5, op: .2 });
  // Brackets under the cornice, and the dial.
  for (let i = 0; i < 6; i++) s.box([x - up - .1 + i * (2 * up - .15) / 5, y + set - .8, 30.25], [.35, .5, .55], brick, { hatch: false, line: .8 });
  c.poly(ring(0, 27.2, 1.95, 1.95, 36), { fill: pale(STOCK, .3), stroke: INK }); dial(c.shift(0, 0, .06), 0, 27.2, 1.5, { rim: STONE, face: night ? '#ffe9ac' : '#f8f1de', sw: 1.4 });
  slab(s, x, y, TOWER, deep, -.12, 23.8, .55);
  const f = shaft(), w = TOWER, slit = (q, b, h) => [[w - q, b], [w + q, b], [w + q, h], ...arc(w, h, q, q, 0, 180, 8), [w - q, h]];
  f.poly(slit(.62, 10, 15.4), { fill: pale(STOCK, .25), stroke: INK, sw: .9 }).poly(slit(.4, 10.2, 15.3), { fill: '#2b211c', stroke: INK }).lines(courses(10.2, 15.2, .4).map(z => [[w - .36, z], [w + .36, z]]), { sw: 1, stroke: '#7d6a50' }).line([[w, 18.6], [w, 20.2]], { sw: 1.6 });
  f.poly(slit(1.75, KERB, 3.2), { fill: STONE, stroke: INK }).lines([20, 45, 70, 90, 110, 135, 160].map(t => { const k = t * Math.PI / 180; return [[w + Math.cos(k) * 1.3, 3.2 + Math.sin(k) * 1.3], [w + Math.cos(k) * 1.75, 3.2 + Math.sin(k) * 1.75]]; }), { sw: 1 }).poly(slit(1.3, KERB, 3.2), { fill: night ? '#d98f45' : '#2f241d', stroke: INK, sw: 1.2 }); f.rect(w - 1.1, KERB, 2.2, 2.74, { fill: night ? '#7a4524' : '#4d3324', stroke: INK, sw: .9 }).line([[w, KERB], [w, 2.9]], { sw: .9 });
  s.box([x - TOWER - .12, y - .12, ARCADE - .95], [deep + .24, .12, .95], STONE, { hatch: false });
}

/** To the right the way out for cabs, under its great rusticated arch, as in 1852; to
 *  the left the offices, further back. */
function wings(s, night) {
  const a = s.plane([MID - HALF - 13, FRONT + 5, 0]), brick = mix(STOCK, hue('#ead9ab', '#5d74bd'), .18), lit = night ? '#f0c070' : '#6d6a60'; a.rect(0, 0, 14, 12, { fill: brick, stroke: INK }).rect(-.3, 12, 14.6, .7, { fill: STONE, stroke: INK }).rect(0, 4.6, 14, .3, { fill: STONE, stroke: INK, sw: .7 });
  for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) { const u = 1.2 + i * 3.3, b = 1 + k * 3.8; a.poly([[u, b], [u + 1.3, b], [u + 1.3, b + 1.8], ...arc(u + .65, b + 1.8, .65, .65, 0, 180, 8), [u, b + 1.8]], { fill: (i + 2 * k) % 3 ? lit : dark(brick, .5), stroke: INK, sw: .8 }); }
  const W = 15, H = 13.4, x = MID + HALF - .5, y = FRONT + 1.2, b = s.plane([x, y, 0]), c = W / 2 + .3; slab(s, x + W / 2, y, W / 2, 8, .45, H, .7); b.rect(0, 0, W, H, { fill: brick, stroke: INK, sw: 1.2 }).lines(courses(0, H).map(z => [[0, z], [W, z]]), { sw: .5, op: .22 }); for (const u of [.4, W - 1.9]) { b.rect(u, 0, 1.5, H, { fill: mix(brick, STONE, .5), stroke: INK }).lines(courses(0, H, .8).map(z => [[u, z], [u + 1.5, z]]), { sw: 1.2, op: .6 }); }
  const at = (t, q) => { const k = t * Math.PI / 180; return [c + Math.cos(k) * q, 4.6 + Math.sin(k) * q]; }, stones = (long, t) => [at(t, 3.6), at(t + 12, 3.6), at(t + 12, long), at(t, long)]; for (let i = 0; i < 15; i++) b.poly(stones(i % 2 ? 4.5 : 5.2, i * 12), { fill: mix(brick, STONE, .5), stroke: INK });
  b.poly([[c - 3.6, 0], [c + 3.6, 0], ...arc(c, 4.6, 3.6, 3.6, 0, 180, 24)], { fill: night ? '#8a5a34' : '#33281f', stroke: INK, sw: 1.2 }).lines([20, 40, 60, 80, 100, 120, 140, 160].map(t => [at(t, .7), at(t, 3.5)]).concat([arc(c, 4.6, 2.2, 2.2, 0, 180, 16), arc(c, 4.6, .7, .7, 0, 180, 10)]), { sw: 1.4, stroke: IRON }).rect(c - 3.6, 4.3, 7.2, .4, { fill: IRON, stroke: INK });
}

// ------------------------------------------------------------------ the hall
const SIDE = 7, BACK = 15, HIGH = 7.2, RIDGE = 10.6;
export function hall(light) {
  const night = light === 'night', s = new Scene({ camera: { at: [0, 0, 1.6], f: 720, hy: 420, cx: 800 }, seed: 19 }), r = s.random, lamps = []; s.raw(`<rect width="1600" height="720" fill="${hue('#f3e7bf', '#141d4a')}"/>`);
  roof(s, night);
  const wall = (p, w, h, near = 0) => { p.rect(near, 0, w - near, h, { fill: STOCK, stroke: INK, sw: 1.2 }); const l = [], t = []; for (let z = .15; z < h; z += .15) l.push([[near, z], [w, z]]); p.lines(l, { sw: .6, op: .26 }); for (let i = 0; i < 110; i++) t.push(box2(r.range(near, w - .5), Math.floor(r() * h / .15) * .15, r.range(.2, .45), .15)); p.polys(t, { fill: '#6a4a28', op: .2 }); p.rect(near, 0, w - near, 1.25, { fill: '#5b4632', stroke: INK }).rect(near, 1.25, w - near, .1, { fill: STONE, stroke: INK }).rect(near, h - .35, w - near, .35, { fill: STONE, stroke: INK }); };
  // The far wall, up to the ridge, with the way to the trains in the middle.
  const b = s.plane([-SIDE, BACK, 0]); b.poly([[0, HIGH - .1], [14, HIGH - .1], [7, RIDGE]], { fill: STOCK, stroke: INK }); { const l = []; for (let z = HIGH + .1; z < RIDGE; z += .15) { const w = 7 * (RIDGE - z) / (RIDGE - HIGH); l.push([[7 - w, z], [7 + w, z]]); } b.lines(l, { sw: .6, op: .26 }); } wall(b, 14, HIGH); arches(s, b, night);
  const left = s.plane([-SIDE, 0, 0], [0, 1, 0]), right = s.plane([SIDE, BACK, 0], [0, -1, 0]); wall(left, BACK, HIGH, .3); wall(right, BACK - .3, HIGH); trusses(s);
  ground(s, r); booking(s, night); bookstall(s, night, r); board(s); luggage(s);
  for (const y of [13.4, 7.8]) for (const x of [-3.3, 3.3]) gas(s, [x, y, 4.7], night, lamps);
  standing(s, 'street', { holmes: [-.95, 5.3], watson: [.62, 5.7, true], lestrade: [1.95, 6.3, true], basil: [-2.3, 6.6], tricia: [-3.1, 5.5], german: [-.15, 7] });
  if (night) {
    const dusk = NOW.key === 'evening'; s.light(dusk ? '#85749a' : '#4c528a', () => { if (dusk) { s.pool([800, 90], 760, 420, '#ffb68c', 1); s.pool([800, 420], 900, 300, '#b98c94', .5); } for (const l of lamps) s.pool(l.at, l.k * 4.6, l.k * 4.2, '#ffd08a', 1); s.pool([800, 600], 760, 250, '#d9a566', .85); s.pool([800, 400], 260, 200, '#ffcf80', .9); s.pool([330, 400], 260, 170, '#ffcf80', .9); s.pool([1290, 400], 240, 160, '#ffcf80', .8); });
    for (const l of lamps) { s.pool(l.at, l.k * 1.2, l.k * 1.2, '#ffdf9a', .55); for (const q of l.globes) s.pool(q, l.k * .3, l.k * .3, '#fffbe2', .9); }
  } else {
    const { all, glass, floor, hall, ray, X } = hours({ dawn: { all: '#8f90ae', glass: '#ffe0d6', floor: '#dccaca', hall: '#dcc8ca' }, morning: { all: '#9f949c', glass: '#fff2cf', floor: '#f4e2b6', hall: '#f0ddb2', ray: '#ffeec2', X: a => a }, afternoon: { all: '#ab9892', glass: '#ffe9b0', floor: '#f4d59e', hall: '#f0d09c', ray: '#ffd98c', X: a => 1600 - a } });
    s.light(all, () => { s.pool([800, 120], 640, 420, glass, 1); s.pool([800, 620], 820, 260, floor, .95); s.pool([800, 380], 700, 260, hall, .7); });
    if (ray) s.group({ filter: s.soft(14), style: 'mix-blend-mode:screen', op: .15 }, () => { for (const a of [560, 800, 1040]) s.poly2([[X(a), 0], [X(a + 80), 0], [X(a - 160), 720], [X(a - 380), 720]], { fill: ray }); });
  }
  return s.svg("King's Cross Station, the booking hall");
}

function roof(s, night) {
  const at = (x, z) => t => [x, t, z], sky = NOW.key === 'night' ? '#1a2558' : roofGlass()[0], wood = hue('#8a7050', '#4a4036'), H = x => RIDGE - Math.abs(x) / SIDE * (RIDGE - HIGH);
  for (const m of [-1, 1]) { const N = 7; for (let i = 0; i < N; i++) { const x0 = m * i, x1 = m * (i + 1), glass = i > 0 && i < 4; s.poly([at(x0, H(x0))(BACK), at(x1, H(x1))(BACK), at(x1, H(x1))(.2), at(x0, H(x0))(.2)], { fill: glass ? sky : dark(wood, m > 0 ? .1 : 0), stroke: glass ? IRON : INK, sw: 1 }); } const l = []; for (let y = 1; y < BACK; y += .75) l.push([at(m, H(m))(y), at(m * 4, H(4))(y)]); for (const q of l) s.line(q, { stroke: IRON, sw: 1.6 }); }
}

/** Trusses of iron: rafters, tie, king rod and struts. They cross before the far wall. */
function trusses(s) {
  const H = x => RIDGE - Math.abs(x) / SIDE * (RIDGE - HIGH);
  for (let y = BACK - 1.6; y > 1.2; y -= 2.8) { const p = s.plane([0, y, 0]); for (const m of [-1, 1]) { p.poly([[0, RIDGE], [m * SIDE, HIGH], [m * SIDE, HIGH - .22], [0, RIDGE - .24]], { fill: IRON, stroke: INK }); p.line([[m * 3.5, H(3.5)], [m * 2.2, HIGH]], { sw: 2.4, stroke: IRON }).line([[m * 2.2, HIGH], [0, RIDGE - .2]], { sw: 2.4, stroke: IRON }); } p.rect(-SIDE, HIGH - .1, 2 * SIDE, .12, { fill: IRON, stroke: INK }).line([[0, RIDGE], [0, HIGH]], { sw: 2.6, stroke: IRON }); }
}
function arches(s, b, night) {
  const warm = night ? '#e8b468' : '#d8c49a', hole = (c, w, h, q = 0) => [[c - w - q, 0], [c + w + q, 0], [c + w + q, h], ...arc(c, h, w + q, w + q, 0, 180, 20), [c - w - q, h]];
  // The middle one is open: a vaulted passage, and the stairs that go down to the trains.
  b.poly(hole(7, 2, 3, .35), { fill: pale(STOCK, .28), stroke: INK, sw: 1.3 }).poly(hole(7, 2, 3), { fill: warm, stroke: INK, sw: 1.4 }); s.clip2(hole(7, 2, 3).map(q => b.screen(...q)), () => {
    const X = -SIDE + 7, y1 = BACK + 6, prof = [...hole(0, 2, 3)].slice(1); for (let i = 0; i + 1 < prof.length; i++) s.poly([[X + prof[i][0], BACK, prof[i][1]], [X + prof[i + 1][0], BACK, prof[i + 1][1]], [X + prof[i + 1][0], y1, prof[i + 1][1]], [X + prof[i][0], y1, prof[i][1]]], { fill: dark(warm, .12 + .16 * Math.abs(prof[i][0]) / 2), stroke: dark(warm, .3), sw: .6 });
    for (const m of [-2, 2]) s.poly([[X + m, BACK, 0], [X + m, y1, 0], [X + m, y1, -3], [X + m, BACK, -3]], { fill: dark(warm, .4), stroke: INK, sw: .6 }); /* The floor hides the stairs: only the handrails tell that they go down. */ const e = s.plane([X, y1, 0]); e.poly(hole(0, 2, 3).map(([x, z]) => [x, z || -3]), { fill: dark(warm, .45), stroke: INK }); s.floor(0).rect(X - 2, BACK, 4, 1.6, { fill: '#c9bb99', stroke: INK }).rect(X - 2, BACK + 1.42, 4, .18, { fill: WHITE, stroke: INK, sw: .8 });
    for (const m of [-1.9, 0, 1.9]) { s.line([[X + m, BACK + 1.6, 0], [X + m, BACK + 1.6, 1.05]], { sw: 5 }).line([[X + m, BACK + 1.6, 1.05], [X + m, BACK + 3.65, -.2]], { sw: 4 }); }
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
  const y0 = 7.4, y1 = 14.2, d = .8, x = -SIDE + d, p = s.plane([x, y0, 0], [0, 1, 0]), w = y1 - y0, h = 3.1; s.box([-SIDE, y0 - .1, h], [d + .16, w + .2, .22], dark(WOOD, .15), { hatch: false }); s.box([-SIDE, y0, 0], [d, w, h], WOOD, { hatch: false, line: 1.3 });
  for (let i = 0; i < 4; i++) { const a = .2 + i * 1.62, c = a + .7; p.panel(a, .12, 1.4, .85, WOOD, { bevel: .08 }); p.rect(a, 1.1, 1.4, 1.5, { fill: '#8a5636', stroke: INK }); p.poly([[c - .42, 1.18], [c + .42, 1.18], [c + .42, 1.95], ...arc(c, 1.95, .42, .42, 0, 180, 12), [c - .42, 1.95]], { fill: night ? '#ffcb70' : '#4a4338', stroke: INK, sw: 1.2 }); const l = []; for (let u = -.32; u < .4; u += .16) l.push([[c + u, 1.5], [c + u, 2.3]]); p.lines(l, { sw: 1.6, stroke: '#c79a45' }).rect(c - .42, 1.46, .84, .05, { fill: '#c79a45', stroke: INK, sw: .7 }); }
  for (let i = 3; i >= 0; i--) s.box([x, y0 + .2 + i * 1.62, 1.02], [.3, 1.4, .07], '#9a6a40', { hatch: false });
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
