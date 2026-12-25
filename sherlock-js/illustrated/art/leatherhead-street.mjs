// Room 50, the crossroads of Leatherhead by the Swan. The eye is on the south side and
// looks north, a little to the left: x to the east, y to the north, the road from Epsom to
// Guildford between y = 4.6 and y = 11.6, Station Road between the hotel and the police.
import { standing } from './cast.mjs';
import { INK, Scene, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';
import { BRICK, BUFF, CREAM, IRON, LIT, SIGN, SOOT, STONE, TILE, arched, courses, halo, mid, sash, sky, stack, tower, tree, voussoirs } from './leatherhead.mjs';
import { lamp } from './street.mjs';

const LINE = 13, INN = -4.6, POLICE = 5, WASH = '#f0e8d2', BLUE = '#2f62c4';

export function mainStreet(light) {
  const night = light === 'night', s = new Scene({ camera: { at: [3.5, 0, 1.62], yaw: -12, f: 655, hy: 470, cx: 800 }, seed: 50 }), r = s.random, lamps = [], v = { s, r, night, lamps };
  sky(s, night, r, .62); brewery(v); stationRoad(v); ground(v); inn(v); cottages(v); police(v); post(v);
  lamp(s, [-5.2, 11.5], night, 0, '#e9dfb8', lamps); lamp(s, [9.9, 11.9], night, 0, '#e9dfb8', lamps); trough(v);
  standing(s, 'street', { holmes: [1.75, 5.7], watson: [.6, 6.2], lestrade: [3.7, 6.6, true], straker: [4.35, 5.6, true] });
  if (night) {
    s.light('#42519c', () => { for (const l of lamps) { s.pool(l.at, l.k * 4.4, l.k * 4, '#ffd28a', 1); s.pool(l.foot, l.k * 4, l.k * 1.1, '#ffcf8a', .85); } s.pool(v.blue, 190, 170, '#8fb4ff', .85); s.pool([170, 330], 260, 200, '#ffcf80', .6); s.pool([850, 640], 460, 130, '#e8bd84', .6); s.pool([1430, 400], 120, 110, '#ffcf80', .6); });
    for (const l of lamps) halo(s, l); s.pool(v.blue, 60, 60, '#7ea8ff', .85); s.pool(v.blue, 16, 16, '#e4eeff', .95);
  } else s.light('#b7afb2', () => { s.pool([760, 250], 1000, 460, '#fff2cc', 1); s.pool([800, 640], 1000, 240, '#f6e6bc', .9); });
  return s.svg('Main Street, Leatherhead');
}

/** A sash window, square, with its small panes. */
function pane(p, a, b, w, h, night, { lit = true, frame = '#fbf6e6', bars = [2, 2], blind = 0 } = {}) {
  p.rect(a - .07, b - .07, w + .14, h + .14, { fill: frame, stroke: INK, sw: .9 }).rect(a, b, w, h, { fill: night ? lit ? LIT : '#27336a' : '#6f7a78', stroke: INK, sw: .7 }); if (!night) p.poly([[a, b + h * .3], [a + w, b + h * .62], [a + w, b + h * .92], [a, b + h * .6]], { fill: '#d5dac6', op: .5 }); if (blind) p.rect(a, b + h * (1 - blind), w, h * blind, { fill: night && lit ? '#ffdca0' : '#d9cba4', stroke: INK, sw: .6 });
  const l = [[[a, b + h / 2], [a + w, b + h / 2]]]; for (let i = 1; i <= bars[0]; i++) l.push([[a + w * i / (bars[0] + 1), b], [a + w * i / (bars[0] + 1), b + h]]); for (let i = 1; i < bars[1] * 2; i++) if (i !== bars[1]) l.push([[a, b + h * i / bars[1] / 2], [a + w, b + h * i / bars[1] / 2]]); p.lines(l, { stroke: frame, sw: 1.8 }); p.shift(0, 0, .1).rect(a - .12, b - .16, w + .24, .1, { fill: frame, stroke: INK, sw: .8 });
}

function stationRoad(v) {
  const { s, r, night } = v, c = night ? '#4a5fae' : '#b3bd92'; s.poly2([[380, 420], [640, 408], [900, 414], [1200, 420], [1200, 470], [380, 470]], { fill: c, stroke: dark(c, .2), sw: .8 });
  // The station closes the road: the little tower, the hall and its white fringe.
  const y = 66; for (const [x, z, h] of [[-15, 78, 12], [-9, 84, 13], [18, 80, 13], [12, 88, 12]]) tree(s, [x, z], h, night, r, { fog: .3 });
  s.box([.6, y, 0], [17, 5, 5], BRICK, { hatch: false, faces: { front: (p, a) => { for (let i = 0; i < 5; i++) p.poly(arched(1.7 + i * 3.4, 1, .6, 2.6), { fill: night ? LIT : '#7c8582', stroke: INK, sw: .6 }); p.rect(0, 3.7, a, .7, { fill: CREAM, stroke: INK, sw: .7 }); } } }); s.poly([[.6, y - .3, 5], [17.6, y - .3, 5], [17.6, y + 4, 7.4], [.6, y + 4, 7.4]], { fill: TILE, stroke: INK, sw: .8 }); s.box([-9.4, y - 1, 0], [6.4, 6, 6], BRICK, { hatch: false, faces: { front: p => { for (const a of [1.6, 3.6]) p.rect(a, 1, 1, 1.7, { fill: night ? LIT : '#7c8582', stroke: INK, sw: .6 }); } } }); s.poly([[-9.7, y - 1.2, 5.9], [-2.7, y - 1.2, 5.9], [-6.2, y - 1.2, 8.8]], { fill: BRICK, stroke: INK, sw: .8 }).line([[-9.8, y - 1.3, 5.7], [-6.2, y - 1.3, 8.9], [-2.6, y - 1.3, 5.7]], { sw: 3, stroke: dark(TILE, .4) });
  tower(s, [-2.9, y - .6], r, night, { k: false }); 
}
function ground(v) {
  const { s, r, night } = v, f = s.floor(), dirt = '#bca57a'; f.rect(-70, 1, 130, 12, { fill: dirt }); f.poly([[-3.6, 11], [4.4, 11], [4.4, 66], [-3.6, 66]], { fill: dirt });
  const a = [], b = []; for (let i = 0; i < 1000; i++) { const y = 1.4 + r() ** 1.6 * 11, x = r.range(-20, 15), w = r.range(.03, .09); (i % 2 ? a : b).push([[x, y], [x + w, y], [x + w * .8, y + w]]); } f.polys(a, { fill: '#7f6a48', op: .7 }).polys(b, { fill: '#eadcb4', op: .9 });
  // Ruts: straight through, and round the corner to the station.
  for (const y of [7.3, 7.6, 8.8, 9.1]) f.line([[-60, y], [40, y + .2]], { stroke: '#917a52', sw: 3, op: .55 }); for (const x of [-.9, -.6, .6, .9]) f.line(trace(`M${x} 60 C${x} 20 ${x} 14 ${x - .5} 12.4 C${x - 1.6} 9.6 -6 ${8.4 + x * .3} -20 ${8.3 + x * .3}`, 16), { stroke: '#917a52', sw: 2.6, op: .5 });
  // Pavements of brick behind a granite kerb.
  const walk = (x0, x1, y0, y1) => { s.box([x0, y0, 0], [x1 - x0, y1 - y0, .14], '#b98a64', { hatch: false }); const g = s.floor(.142), l = []; for (let x = Math.max(x0, -22); x < Math.min(x1, 18); x += .45) l.push([[x, y0 + .2], [x, y1]]); for (let y = y0 + .2; y < Math.min(y1, 20); y += .3) l.push([[Math.max(x0, -30), y], [Math.min(x1, 30), y]]); g.lines(l, { sw: .55, op: .45 }); g.rect(x0, y0, x1 - x0, .2, { fill: '#c9bda0', stroke: INK, sw: .7 }); };
  walk(-60, -3.2, 11.3, LINE); walk(3.6, 60, 11.3, LINE); s.poly([[-3.2, LINE, .14], [INN, LINE, .14], [INN, 64, .14], [-3.2, 64, .14]], { fill: '#b98a64', stroke: INK, sw: .8 }); s.poly([[3.6, LINE, .14], [POLICE, LINE, .14], [POLICE, 64, .14], [3.6, 64, .14]], { fill: '#b98a64', stroke: INK, sw: .8 });
  // A crossing of flat stones, for the days of rain.
  for (let y = 11.2; y > 1.5; y -= .62) for (const [a, w] of [[2.55, .78], [3.36, .74]]) { const o = r.range(-.04, .04); f.poly([[a + o, y], [a + w + o, y], [a + w + o, y - .56], [a + o, y - .56]], { fill: r.pick(['#c6b894', '#bdae8a', '#cfc2a0']), stroke: INK, sw: .8 }); }
  for (let i = 0; i < 60; i++) { const x = r.range(-14, 9), y = r.range(4.4, 11), l = r.range(.1, .3), a = r.range(-1, 1); f.line([[x, y], [x + l, y + a * .1]], { stroke: '#d9bd66', sw: 1.3, op: .8 }); } void night;
}
/** The tower and the stack of the Swan Brewery, built by the Moores in 1874. */
function brewery({ s, r, night }) {
  const c = q => mix(q, night ? '#4a5fae' : '#d9d3ae', .22), [x, y] = s.project([-13.6, 58, 23.6]); if (!night) { let d = `M${x - 3} ${y}`; for (const [a, b] of [[30, -16], [38, -8], [46, -12], [44, 2]]) d += `q${a / 2} ${b - 12} ${a} ${b}`; s.path(d + 'q-20 16 -60 14q-60 6 -92 20Z', { fill: '#cfc8b4', op: .6 }); }
  s.turned([[1.1, 0], [.66, 22.4], [.86, 22.6], [.86, 23.3], [.64, 23.5]], [-13.6, 58, 0], c('#a9583a'), { hatch: false }); s.box([-23, 62, 0], [7.4, 7, 13], c('#a5603f'), { hatch: false, faces: { front: (p, a, h) => { p.lines(Array.from({ length: 24 }, (_, i) => [[0, 5 + i * .33], [a, 5 + i * .33]]), { sw: .4, op: .4 }); for (const q of [1.1, 3.1, 5.1]) p.poly(arched(q + .6, .6, 9.4, 11.2), { fill: night ? LIT : '#59605c', stroke: INK, sw: .7 }); } } }); s.extrude([[-.3, 13], [3.5, 15.4], [7.3, 13]], [-23.3, 62, 0], 8, c('#76706c'), { gap: .5 }); void r;
}

/** The Swan: three floors of painted brick, the arch for the coaches, the porch and the bird on it. */
function inn(v) {
  const { s, r, night } = v, x0 = -24, H = 8.9, roof = '#8d4a35';
  // Its side on Station Road, and the wall of the yard beyond.
  s.plane([INN, 0, 0], [0, 1, 0]).rect(26, 0, 24, 2.5, { fill: '#b3694a', stroke: INK }).rect(26, 2.5, 24, .18, { fill: STONE, stroke: INK, sw: .7 }); for (const [x, y, h] of [[-8, 38, 8], [-7.4, 48, 9]]) tree(s, [x, y], h, night, r);
  s.poly([[x0, LINE - .3, H], [INN + .3, LINE - .3, H], [INN + .3, 18, H + 2.7], [x0, 18, H + 2.7]], { fill: roof, stroke: INK }); for (let i = 1; i < 12; i++) s.line([[x0, LINE - .3 + 5.3 * i / 12, H + 2.7 * i / 12], [INN + .3, LINE - .3 + 5.3 * i / 12, H + 2.7 * i / 12]], { sw: .6, op: .4 }); for (const x of [-15.6, -8]) stack(s, [x, 17, H + 1.2], [1.9, .8, 2.6], 4, '#b5694b');
  const q = s.plane([INN, 0, 0], [0, 1, 0]); q.poly([[LINE, 0], [23, 0], [23, H], [18, H + 2.7], [LINE, H]], { fill: dark(WASH, .14), stroke: INK }).rect(LINE, 0, 10, .6, { fill: SOOT, stroke: INK, sw: .8 }); for (const z of [1.3, 4.2, 6.8]) for (const y of [14.6, 18.2]) pane(q, y, z, 1.05, z > 6 ? 1.35 : 1.8, night, { lit: (y + z) % 2 > .9 });
  { const g = q.shift(0, 0, .04); g.rect(13.8, 3.35, 8.4, .56, { fill: SIGN, stroke: INK }).text('LIVERY STABLES', 18, 3.49, .42, { fill: CREAM, ...mid }); }
  const p = s.plane([0, LINE, 0]); p.rect(x0, 0, INN - x0, H, { fill: WASH, stroke: INK, sw: 1.3 }).rect(x0, 0, INN - x0, .6, { fill: SOOT, stroke: INK, sw: .8 }).hatch([[INN - .5, .6], [INN, .6], [INN, H], [INN - .3, H]], { angle: 90, gap: .08, op: .25 });
  s.box([x0, LINE - .28, H - .1], [INN - x0 + .28, .28, .34], '#fbf4e0', { hatch: false }); const l = []; for (let x = -21; x < INN; x += .34) l.push([[x, H - .22], [x + .16, H - .22]]); p.lines(l, { sw: 4, stroke: '#cdbf9c' });
  for (const x of [-19.3, -16.2, -13.1, -10.6, -8.1, -5.9]) { pane(p, x - .52, 6.55, 1.04, 1.5, night, { lit: x === -8.1 }); pane(p, x - .52, 3.95, 1.04, 1.95, night, { lit: x !== -13.1 && x !== -5.9, blind: x === -16.2 ? .4 : 0 }); }
  for (const x of [-13.35, -8.35, -5.95]) pane(p, x - .55, 1.05, 1.1, 1.85, night, { lit: x !== -13.35 });
  p.shift(0, 0, .05).rect(-21, 3.02, 5.9, .5, { fill: SIGN, stroke: INK }).text('POSTING HOUSE', -17.7, 3.14, .36, { fill: CREAM, ...mid }); p.shift(0, 0, .05).text('SWAN HOTEL', -10.6, 6.08, .5, { fill: '#8a6a22', stroke: INK, sw: .02, ...mid, 'letter-spacing': '.12' });
  coachArch(v, p, -17.6); porch(v, -10.75);
}
/** The arch where the coaches came in: the yard, a stable door, a lantern. */
function coachArch({ s, night }, p, c) {
  const w = 1.55, hole = [[c - w, 0], [c + w, 0], [c + w, 2.1], ...arc(c, 2.1, w, .75, 0, 180, 14), [c - w, 2.1]]; s.clip2(hole.map(a => p.screen(...a)), () => { s.poly([[c - 40, LINE, 0], [c + 6, LINE, 0], [c + 6, 32, 0], [c - 40, 32, 0]], { fill: night ? '#6b5a48' : '#a8926a' }); const b = s.plane([0, 22, 0]); b.rect(c - 30, 0, 34, 5, { fill: '#9a5f42', stroke: INK }); for (const d of [-20.4, -16.6, -12.8, -9]) b.rect(c + d, 0, 1.8, 2.4, { fill: '#33251b', stroke: INK }).rect(c + d, 0, 1.8, 1.2, { fill: IRON, stroke: INK }).rect(c + d + 2.3, 1.2, 1, 1, { fill: night ? LIT : '#5a5e5a', stroke: INK }); const e = LINE + 1; s.poly([[c - w, LINE, 0], [c - w, e, 0], [c - w, e, 4], [c - w, LINE, 4]], { fill: dark(WASH, .4), stroke: INK }); s.poly([[c - w, LINE, 2.85], [c + w, LINE, 2.85], [c + w, e, 2.85], [c - w, e, 2.85]], { fill: '#5b4a3a' }); }); s.path(Scene.d(hole.map(a => p.screen(...a)), true), { stroke: INK, sw: 1.5 });
}
/** Four columns of wood, a flat roof, and on it the sign that all Leatherhead knew. */
function porch({ s, night }, c) {
  const y0 = 11.5, w = 1.75, top = 3.35, p = s.plane([0, LINE, 0]).shift(0, 0, .02); p.rect(c - .85, .3, 1.7, 2.5, { fill: '#2d4a3a', stroke: INK, sw: 1.2 }); for (const m of [0, 1]) for (const [z, h] of [[.45, .9], [1.5, 1.1]]) z > 1 ? p.rect(c - .72 + m * .78, z, .66, h, { fill: night ? LIT : '#6f7a78', stroke: INK, sw: .8 }) : p.panel(c - .72 + m * .78, z, .66, h, '#2d4a3a');
  s.box([c - w, y0, .14], [2 * w, LINE - y0, .14], STONE, { hatch: false }); for (const m of [-1, 1]) for (const y of [LINE - .25, y0 + .25]) s.turned([[.2, 0], [.2, .12], [.13, .2], [.11, 2.5], [.18, 2.62], [.18, 2.74]], [c + m * (w - .28), y, .28], '#fbf4e0', { shine: .2 });
  s.box([c - w - .1, y0 - .1, 3], [2 * w + .2, LINE - y0 + .1, .36], '#fbf4e0', { hatch: false }); s.plane([0, y0 - .1, 0]).shift(0, 0, .02).text('THE SWAN', c, 3.08, .26, { fill: '#5a4010', ...mid });
  // The bird stands free, white and larger than life, with its crown round the neck.
  s.box([c - .75, y0 + .2, top], [1.5, .6, .16], '#d8b04c', { hatch: false }); const q = s.plane([c, y0 + .5, top + .14]);
  const body = trace('M-1.08 .92 C-.86 .9 -.7 1 -.4 1.04 C-.1 1.06 .2 .96 .3 .8 C.42 .96 .36 1.2 .27 1.42 C.16 1.7 .28 2.02 .58 2.04 C.74 2.04 .82 1.94 .85 1.84 L.77 1.74 C.7 1.84 .56 1.82 .52 1.68 C.5 1.44 .84 1.16 .84 .66 C.84 .2 .44 .02 -.08 .02 C-.6 .02 -.82 .3 -.9 .56 C-.94 .7 -1.02 .8 -1.08 .92 Z', 9); q.poly(body, { fill: '#fdfaf0', stroke: INK, sw: 1.6 });
  q.lines([trace('M-.98 .86 C-.6 .84 -.1 .9 .28 .66 C.4 .5 .3 .34 .1 .32 C-.3 .26 -.6 .4 -.86 .6', 9), trace('M-.8 .68 C-.5 .56 -.1 .6 .16 .52', 8), trace('M-.72 .56 C-.44 .44 -.1 .46 .12 .42', 8), trace('M-.6 .92 C-.3 .92 0 .9 .2 .78', 8), trace('M.7 .9 C.76 .6 .66 .3 .42 .16', 8)], { sw: 1.2, op: .85 }); q.poly([[.76, 1.74], [.85, 1.86], [1.1, 1.62], [1.04, 1.58], [.84, 1.68]], { fill: '#d9742c', stroke: INK, sw: .9 }).poly([[.7, 1.76], [.77, 1.73], [.86, 1.85], [.78, 1.9]], { fill: INK }).poly(ring(.66, 1.9, .028, .028, 8), { fill: INK }); q.poly([[.33, .98], [.72, 1.08], [.7, 1.26], [.6, 1.17], [.53, 1.26], [.45, 1.14], [.34, 1.18]], { fill: '#e2b63e', stroke: INK, sw: .9 });
}

/** The police: red brick, a gable, bars on one window, and over the door the blue lamp. */
function police(v) {
  const { s, r, night } = v, x1 = 10.2, H = 5.3, top = 8.1, m = (POLICE + x1) / 2; s.plane([POLICE, 0, 0], [0, -1, 0]).rect(-50, 0, 28, 2, { fill: '#b3694a', stroke: INK }); for (const [x, y, h] of [[8, 44, 9], [7.5, 34, 7.5], [7, 26, 7]]) tree(s, [x, y], h, night, r);
  { const q = s.plane([POLICE, 0, 0], [0, -1, 0]); q.rect(-21, 0, 21 - LINE, H, { fill: dark(BRICK, .2), stroke: INK }); courses(q, box2(-21, 0, 21 - LINE, H), r, { gap: .15, tints: 70 }); for (const y of [15.4, 18.6]) { pane(q, -y - .45, 3.4, .9, 1.4, night, { lit: false, bars: [1, 1] }); barred(q, -y - .4, 1.4, .8, .8, night); } }
  s.poly([[POLICE - .3, LINE - .3, H - .15], [POLICE - .3, 21, H - .15], [m, 21, top], [m, LINE - .3, top]], { fill: TILE, stroke: INK }); for (let i = 1; i < 12; i++) { const t = i / 12; s.line([[POLICE - .3 + (m - POLICE + .3) * t, LINE - .3, H - .15 + (top - H + .15) * t], [POLICE - .3 + (m - POLICE + .3) * t, 21, H - .15 + (top - H + .15) * t]], { sw: .6, op: .45 }); } stack(s, [m + .5, 17, 6.6], [1.1, .7, 2.2]);
  const p = s.plane([0, LINE, 0]), wall_ = [[POLICE, 0], [x1, 0], [x1, H], [m, top], [POLICE, H]]; p.poly(wall_, { fill: BRICK, stroke: INK, sw: 1.3 }); courses(p, wall_, r, { tints: 130 }); p.rect(POLICE, 0, x1 - POLICE, .6, { fill: SOOT, stroke: INK, sw: .8 }).rect(POLICE, 3.55, x1 - POLICE, .2, { fill: STONE, stroke: INK, sw: .8 });
  const b = p.shift(0, 0, .3); for (const e of [POLICE - .3, x1 + .3]) b.poly([[m, top + .12], [e, H - .16], [e, H - .46], [m, top - .22]], { fill: '#5e2f20', stroke: INK, sw: 1.1 });
  for (const a of [6.05, 8.15]) { p.rect(a - .15, 4.0, 1.3, .1, { fill: STONE }); pane(p, a, 4.05, 1, 1.35, night, { lit: a > 7, bars: [1, 1] }); p.rect(a - .15, 5.45, 1.3, .16, { fill: STONE, stroke: INK, sw: .8 }); } p.poly(ring(m, 6.75, .36, .36, 24), { fill: STONE, stroke: INK }).text('V R', m, 6.66, .26, { ...mid });
  p.shift(0, 0, .05).rect(6.98, 2.98, 3.06, .44, { fill: STONE, stroke: INK }).text('COUNTY POLICE', 8.51, 3.09, .28, { ...mid });
  // The door, its two steps, and the bill beside it.
  s.box([5.5, LINE - .55, .14], [1.7, .55, .2], STONE, { hatch: false }); p.door(5.85, .34, 1, 2.1, '#1f3560', { frame: .13, split: false, panels: [[.14, .06, .72, .3], [.14, .42, .72, .24], [.14, .72, .72, .22]] }); p.rect(5.85, 2.62, 1, .3, { fill: night ? '#6a86c8' : '#6f7a78', stroke: INK, sw: .8 }); barred(p, 8.25, 1.15, 1.25, 1.5, night, true); p.shift(0, 0, .04).rect(7.28, 1.3, .62, .85, { fill: '#efe6cb', stroke: INK }).text('NOTICE', 7.59, 1.96, .13, { ...mid }).lines(Array.from({ length: 6 }, (_, i) => [[7.35, 1.86 - i * .08], [7.83, 1.86 - i * .08]]), { sw: .8, op: .7 });
  v.blue = blueLamp(s, [6.35, LINE - .85, 2.78], [6.35, LINE, 2.98], night);
}
function barred(p, a, b, w, h, night, lit = false) { p.rect(a - .14, b - .14, w + .28, h + .28, { fill: STONE, stroke: INK, sw: .9 }).rect(a, b, w, h, { fill: night ? lit ? '#c99a56' : '#1c2550' : '#555f60', stroke: INK }); const l = []; for (let x = a + .12; x < a + w; x += .16) l.push([[x, b], [x, b + h]]); p.lines(l, { sw: 2.6 }).line([[a, b + h / 2], [a + w, b + h / 2]], { sw: 2.6 }); }
/** The blue lamp of every police station since 1861. */
export function blueLamp(s, at, wall, night) {
  const [x, y] = s.project(at), k = s.scale(at), q = (a, b) => [x + a * k, y - b * k]; s.line([wall, [at[0], at[1], wall[2]], [at[0], at[1], at[2] + .5]], { sw: Math.max(2, .045 * k) }); s.poly2([q(-.17, -.05), q(.17, -.05), q(.24, .42), q(-.24, .42)], { fill: night ? '#9cc0ff' : BLUE, stroke: INK, sw: 1.4 }).poly2([q(-.29, .42), q(.29, .42), q(.1, .62), q(-.1, .62)], { fill: '#22242c', stroke: INK }).line2([q(-.06, -.05), q(-.08, .42)], { sw: 1.4 }).line2([q(.06, -.05), q(.08, .42)], { sw: 1.4 }).poly2([q(-.2, -.12), q(.2, -.12), q(.17, -.04), q(-.17, -.04)], { fill: '#22242c', stroke: INK }); if (!night) s.poly2([q(-.13, .05), q(-.09, .05), q(-.12, .36), q(-.18, .36)], { fill: '#cfe0ff', op: .7 }); return q(0, .2);
}

/** The old houses of the High Street: black boards over white plaster, a draper's window. */
function cottages(v) {
  const { s, r, night } = v, x0 = 10.4, x1 = 15.4, H = 4.7, top = 7.4, m = (x0 + x1) / 2, p = s.plane([0, LINE, 0]); stack(s, [16.2, 16, 5.6], [1, .8, 3], 2, '#9c5a40');
  s.poly([[x1, LINE, 4.4], [30, LINE, 4.4], [30, 17, 7], [x1, 17, 7]], { fill: '#8d4a35', stroke: INK }); p.rect(x1, 0, 15, 4.5, { fill: '#e6d6ae', stroke: INK }); for (const a of [16.2, 18.8]) { pane(p, a, 2.9, 1.2, 1.1, night, { bars: [2, 1] }); pane(p, a, .8, 1.2, 1.3, night, { bars: [2, 1], lit: false }); }
  p.poly([[x0, 0], [x1, 0], [x1, H], [m, top], [x0, H]], { fill: '#efe6cc', stroke: INK, sw: 1.3 }); const board = [[x0, 2.95], [x1, 2.95], [x1, H], [m, top], [x0, H]]; p.poly(board, { fill: '#3a3230', stroke: INK }); const l = []; for (let z = 3.1; z < top; z += .17) { const t = z < H ? 0 : (z - H) / (top - H); l.push([[x0 + (m - x0) * t, z], [x1 + (m - x1) * t, z]]); } p.lines(l, { sw: 1, stroke: '#0f0c0c' }).lines(l.map(q => q.map(([x, z]) => [x, z + .03])), { sw: .7, stroke: '#75665c' }); const b = p.shift(0, 0, .25); for (const e of [x0 - .2, x1 + .2]) b.poly([[m, top + .12], [e, H - .1], [e, H - .36], [m, top - .16]], { fill: '#8d4a35', stroke: INK }); pane(p, m - 1, 3.55, 2, 1.25, night, { bars: [3, 1] });
  // The shop.
  p.rect(x0 + .1, 2.45, x1 - x0 - .2, .46, { fill: '#6d2430', stroke: INK }).text('DRAPER', 12.05, 2.56, .33, { fill: CREAM, ...mid }); pane(p, x0 + .3, .75, 2.7, 1.6, night, { bars: [3, 1], frame: '#6d2430' }); p.door(x0 + 3.45, .14, .95, 2.05, '#6d2430', { split: false }); for (const [a, c] of [[.55, '#8f2433'], [1.15, '#e8dcb8'], [1.75, '#31507d'], [2.3, '#b58a3c']]) p.poly([[x0 + a, .82], [x0 + a + .42, .82], [x0 + a + .36, 1.55], [x0 + a + .08, 1.6]], { fill: c, stroke: INK, sw: .7 });
}
/** The finger post of the crossroads. */
function post(v) {
  const { s } = v, x = 3.95, y = 11.7, at = [x, y, .14]; s.turned([[.12, 0], [.12, .2], [.075, .3], [.065, 3.1], [.1, 3.14], [0, 3.34]], at, '#f3ecd8', { hatch: false }); const p = s.plane([x, y - .1, 0]), arm = (d, z, name) => { const w = name.length * .19 + .34, b = [[0, z], [d * w, z], [d * (w + .2), z + .16], [d * w, z + .32], [0, z + .32]]; p.poly(b, { fill: '#f3ecd8', stroke: INK, sw: 1.2 }).text(name, d * (w / 2 + .04), z + .07, .25, { ...mid }); };
  arm(-1, 2.86, 'GUILDFORD'); arm(1, 2.86, 'EPSOM'); { const q = s.plane([x, y - .1, 0], [.8, -.6, 0]), w = 1.72, z = 2.44; q.poly([[0, z], [-w, z], [-w - .2, z + .16], [-w, z + .32], [0, z + .32]], { fill: '#e4dcc4', stroke: INK, sw: 1.2 }).text('STATION', -w / 2 - .04, z + .07, .25, { ...mid }); }
}
/** A stone trough where the horses of the inn drink. */
function trough({ s }) { const x = -7.6, y = 11.5; s.box([x, y, .14], [1.9, .6, .55], '#c3b48f', { hatch: false, faces: { top: (p, a, b) => p.rect(.1, .1, a - .2, b - .2, { fill: '#5f7f86', stroke: INK }) } }); }
