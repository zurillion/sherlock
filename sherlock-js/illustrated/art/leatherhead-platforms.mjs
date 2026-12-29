// Rooms 54 and 55, the platforms of Leatherhead, in the open air. The plan is the one of
// King's Cross three and four: x from the rails, on the left, to our wall, on the right;
// y along the line; z = 0 on the platform. From platform one the eye looks towards London,
// with the booking hall on its right; from platform two towards Dorking, and the whole
// station stands across the rails, as on the photographs of it.
import { carriages } from './carriages.mjs';
import { standing } from './cast.mjs';
import { TRAIN, beside } from './spots.mjs';
import { INK, Scene, arc, box2, dark, mix, pale, ring } from './kit.mjs';
import { BRICK, BUFF, CREAM, DOOR, IRON, LIT, SIGN, SOOT, STONE, TILE, arched, churn, column, courses, gabled, halo, hanging, mid, sash, sky, stack, tower, grove, valance, voussoirs } from './leatherhead.mjs';
import { floor, rails, trunk } from './platforms.mjs';
import { NOW, at as hours, hue } from './light.mjs';
import { single } from './single.mjs';
import { steam } from './stock.mjs';

const RAIL = -.62, NEAR = 4.85, FAR = 8.35, WALL = 5, ACROSS = -9.9, OTHER = -15, EAVE = 3.95, LIP = -2.45, END = 38, PLAN = { wall: -WALL, depth: 130 };

export const leatherhead = number => light => {
  const night = light === 'night', one = number === 1, s = new Scene({ camera: { at: [0, 0, 1.6], f: 720, hy: 424, cx: 1010 }, seed: 53 + number }), r = s.random, X = x => -x, lamps = [], v = { s, r, night, one, lamps, g: PLAN, X, m: -1 };
  sky(s, night, r, .59); beyond(v); if (one) waiting(v); else building(v); rails(v); signal(v);
  if (night) for (const l of lamps) halo(s, l);
  const place = (x, y) => ({ x: X(x), y, z: RAIL, side: -1 }), seen = {}, shadow = (x, y0, y1) => s.poly([[X(x - 1.5), y0, RAIL - .1], [X(x + 1.5), y0, RAIL - .1], [X(x + 1.5), y1, RAIL - .1], [X(x - 1.5), y1, RAIL - .1]], { fill: '#08060a', op: .5 });
  s.group({ 'data-train': 'far', display: 'none' }, () => { shadow(FAR, 8.6, 80); seen.far = carriages(s, place(FAR, 9), 0, { kind: 'gnr', count: 5, night, tail: true }); if (night) { s.pool(seen.far.lamp, 60, 60, '#ff5a3a', .85); s.pool(seen.far.lamp, 14, 14, '#ffd0b0', .9); } });
  s.group({ 'data-train': 'near', display: 'none' }, () => {
    shadow(NEAR, 4.6, 90); seen.coaches = carriages(s, place(NEAR, 4.9), -15.29, { kind: 'gnr', count: 5, night }); seen.near = single(s, place(NEAR, 4.9), night);
    const [x, y] = seen.near.chimney, [a, b] = seen.near.cock, puffs = []; for (let i = 0; i < 13; i++) puffs.push([x + (i * i * 2.1 + r.range(-6, 14)), y - 8 - i * 17 + r.range(-6, 6), 13 + i * 6]); for (let i = 0; i < 7; i++) puffs.push([a + r.range(-10, 60), b + r.range(-6, 34), r.range(12, 30)]); steam(s, puffs, night, .8);
  });
  const own = []; floor(v); wall(v); canopy(v); furniture(v, own);
  beside(s, TRAIN, [X(2.75), 7.4], -1, [1, 2]); standing(s, 'street', { holmes: [.75, 4.7, true], watson: [-.75, 5.15], lestrade: [-.1, 6.6, true], straker: [1.75, 5.7, true], basil: [.75, 7.6, true], tricia: [-1.75, 5.9], german: [2.75, 6.3, true] });
  shine(v, seen, own); return s.svg(`Leatherhead station, platform ${one ? 'one' : 'two'}`);
};

/** The country: towards Ashtead fields and elms, towards Dorking the line of the Downs. */
function beyond({ s, r, night, one }) {
  const c = q => hue(q, mix(q, '#4a5fae', .72)), hills = one ? [['#b7bf9d', [[0, 408], [300, 398], [700, 410], [1100, 402], [1600, 410]]]] : [['#a9b7a6', [[0, 352], [170, 326], [380, 318], [560, 334], [720, 366], [900, 384], [1100, 392], [1600, 400]]], ['#9eac83', [[0, 398], [260, 384], [520, 378], [760, 398], [1000, 406], [1600, 410]]]];
  for (const [color, l] of hills) { s.poly2([...l, [1600, 470], [0, 470]], { fill: c(color), stroke: c(dark(color, .3)), sw: 1 }); if (!one && NOW.key !== 'night') for (let i = 0; i < 26; i++) { const x = r.range(40, 900), k = l.findIndex(q => q[0] > x), [a, b] = [l[k - 1], l[k]], y = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) + r.range(6, 34); s.path(`M${x.toFixed(0)} ${y.toFixed(0)}q4 -5 8 0q4 -4 7 0`, { stroke: dark(color, .35), sw: .8, op: .6 }); } }
  s.poly([[-160, 18, RAIL - .16], [60, 18, RAIL - .16], [60, 900, RAIL - .16], [-160, 900, RAIL - .16]], { fill: c('#a8b27a') }); s.line([[-160, 260, RAIL], [40, 260, RAIL]], { stroke: c('#66704a'), sw: 2.4 }).line([[-160, 170, RAIL], [40, 170, RAIL]], { stroke: c('#66704a'), sw: 2.8 });
  grove(s, (one ? [[-70, 200, 16], [-52, 190, 18], [-32, 210, 15], [-20, 230, 14], [14, 200, 16], [-46, 120, 17], [-30, 104, 15], [-38, 72, 13]] : [[-60, 210, 15], [-34, 190, 16], [10, 200, 17], [-42, 110, 14], [-27, 96, 12]]), night, r, (x, y) => ({ fog: Math.min(.5, y / 420), veil: hue('#dfe0bd', '#5468a8') }));
}

/** The line of the wall and the platform across the rails, up to its edge. */
function acrossWall(v, holes, from, to, h, [skip0, skip1] = [0, 0]) {
  const { s, r } = v, p = s.plane([OTHER, 0, 0], [0, 1, 0]); p.rect(from, 0, to - from, h, { fill: BRICK, stroke: INK }); courses(p, box2(from, 0, to - from, h), r, { gap: .15, tints: 160, sw: .45 });
  for (let y = from + 1.6; y < to - 1; y += 3) if (y < skip0 || y > skip1) { if (y < 40) voussoirs(p, y, 1, 2, .2, { n: 11, line: .5, key: false }); p.poly(arched(y, 1, .55, 2), { fill: dark(BRICK, .25), stroke: INK, sw: .8 }); }
  p.rect(from, 0, to - from, .5, { fill: SOOT, stroke: INK, sw: .8 }).rect(from, h - .16, to - from, .2, { fill: STONE, stroke: INK, sw: .8 }); holes?.(p);
}
function acrossDeck({ s }) {
  const f = s.floor(0), y0 = 5, y1 = 118; f.poly([[OTHER, y0], [ACROSS, y0], [ACROSS, y1], [OTHER, y1]], { fill: '#b9ab8c', stroke: INK }); s.plane([ACROSS, 0, 0], [0, 1, 0]).rect(y0, RAIL - .15, y1 - y0, -RAIL + .15, { fill: '#8a5a42', stroke: INK }); f.poly([[ACROSS, y0], [ACROSS - .35, y0], [ACROSS - .35, y1], [ACROSS, y1]], { fill: '#efe6cc', stroke: INK, sw: .8 });
}
/** The covered way across the rails, its columns and its fringe, with the name of the place. */
function acrossRoof({ s, night, lamps }, y0, y1, name) {
  const lip = -10.9, z = 3.75; s.poly([[OTHER, y0, z + .1], [lip, y0, z], [lip, y1, z], [OTHER, y1, z + .1]], { fill: night ? '#a88a5c' : dark(CREAM, .22), stroke: INK });
  for (let y = y1 - .6; y > y0; y -= 3.6) { s.line([[OTHER, y, z + .05], [lip, y, z - .05]], { sw: 1.6 }); if (y < 34) { hanging(s, [-13, y, 2.95], z, night, lamps); column(s, [lip + -.3, y, 0], z - .02, { u: [0, 1, 0], v: null, reach: .8 }); } else s.line([[lip - .3, y, 0], [lip - .3, y, z]], { sw: 2.4, stroke: dark(IRON, .3) }); }
  valance(s.plane([0, y0, 0]), OTHER, lip, 3.3, .5, { step: .3, color: dark(CREAM, .1) }); const p = s.plane([lip, 0, 0], [0, 1, 0]); valance(p, y0, y1, 3.3, .5, { step: .3 }); const q = p.shift(0, 0, .06); q.rect(name - 2.3, 3.36, 4.6, .42, { fill: SIGN, stroke: INK, sw: 1.1 }).text('LEATHERHEAD', name, 3.46, .32, { fill: CREAM, ...mid });
}
/** Platform two from platform one: the waiting room with its four tall doors, and the wall of blind arches. */
function waiting(v) {
  const { s, night } = v, y0 = 11, y1 = 24; grove(s, [[-23, 34, 10], [-21, 44, 9], [-24, 56, 11], [-20, 68, 9]], night, v.r); acrossWall(v, null, y1, 110, 2.9); acrossDeck(v);
  const ridge = gabled(s, { at: [OTHER - 4.4, y0], u: [1, 0, 0], n: [0, 1, 0], w: 4.4, depth: y1 - y0, eaves: 4, top: 6.1, gap: .24, front: p => courses(p, [[0, 0], [4.4, 0], [4.4, 4], [2.2, 6.1], [0, 4]], v.r, { tints: 40, sw: .45 }), side: p => {
    courses(p, box2(0, 0, y1 - y0, 4), v.r, { tints: 90, sw: .45 }); p.rect(0, 0, y1 - y0, .5, { fill: SOOT, stroke: INK, sw: .8 }).rect(0, 1.95, y1 - y0, .3, { fill: STONE, stroke: INK, sw: .8 });
    for (let i = 0; i < 4; i++) { const c = 1.7 + i * 3.2; voussoirs(p, c, .82, 2.3, .3, { n: 11, line: .6 }); p.poly(arched(c, .82, .02, 2.3), { fill: STONE, stroke: INK }).poly(arched(c, .72, .02, 2.3), { fill: night ? LIT : '#59615f', stroke: INK }).rect(c - .72, .02, 1.44, 1, { fill: DOOR, stroke: INK }).lines([[[c, .02], [c, 3]], [[c - .72, 2.3], [c + .72, 2.3]]], { stroke: STONE, sw: 2.2 }); }
  } }); for (const y of [20.4, 14]) stack(s, [OTHER - 2.55, y, 0], [.7, 1.2, 7.3], 2, BRICK, ridge); acrossWall(v, null, 6, y0, 2.9);
  acrossRoof(v, y0 - .6, y1 + .6, 17);
}
/** The station from platform two: house, tower, hall, all of them behind the covered way. */
function building(v) {
  const { s, r, night } = v; grove(s, [[-26, 44, 10], [-23, 58, 9], [-28, 74, 12]], night, r); acrossWall(v, null, 36, 110, 2.9);
  // The stationmaster's house, its gable towards the rails; before it the tower, then the hall.
  const ridge = gabled(s, { at: [OTHER, 27.9], u: [0, 1, 0], n: [-1, 0, 0], w: 6.5, depth: 8, eaves: 5.9, top: 8.7, front: p => { courses(p, [[0, 0], [6.5, 0], [6.5, 5.9], [3.25, 8.7], [0, 5.9]], r, { gap: .2, tints: 40, sw: .45 }); p.rect(0, 5.6, 6.5, .2, { fill: STONE, stroke: INK, sw: .8 }); sash(p, 3.25, .6, 5.95, 7, night, { lit: true }); }, side: p => courses(p, box2(0, 0, 8, 5.9), r, { gap: .2, tints: 30, sw: .45 }) });
  stack(s, [-19.4, 30.6, 0], [.75, 1.1, 10.3], 2, BRICK, ridge); tower(s, [-22.2, 24.6], r, night, { lit: true });
  // The booking hall under its long roof.
  acrossWall(v, null, 2, 27.9, 4.4, [0, 99]); s.poly([[-14.7, 2, 4.4], [-14.7, 24.4, 4.4], [-18, 24.4, 6.8], [-18, 2, 6.8]], { fill: TILE, stroke: INK }); for (let i = 1; i < 13; i++) { const t = i / 13; s.line([[-14.7 - 3.3 * t, 2, 4.4 + 2.4 * t], [-14.7 - 3.3 * t, 24.4, 4.4 + 2.4 * t]], { sw: .6, op: .45 }); }
  for (const y of [18.6, 13]) stack(s, [-18.4, y, 0], [.8, 1.2, 8.3], 2, BRICK, { axis: 'x', at: -18, z: 6.8, k: 2.4 / 3.3 }); acrossDeck(v);
  const p = s.plane([OTHER, 0, 0], [0, 1, 0]).shift(0, 0, .02); for (let i = 0; i < 9; i++) { const y = 8 + i * 3.1, w = .95; voussoirs(p, y, w, 2.1, .3, { n: 11, line: .6 }); if (i === 4) p.poly(arched(y, w, .02, 2.1), { fill: night ? '#ffdf9a' : '#3a2a20', stroke: INK }); else sash(p, y, w, .75, 2.1, night, { lit: i % 3 !== 2 }); } p.rect(2, 0, 32.4, .5, { fill: SOOT, stroke: INK, sw: .8 }); { const w = [20.4 - .95, 20.4 + .95]; p.rect(w[0], .02, 1.9, .5, { fill: night ? '#ffdf9a' : '#3a2a20' }); }
  acrossRoof(v, 2, 40, 17);
}
/** A semaphore: the arm at danger, or lowered. */
function signal({ s, night, one }) { const x = one ? -11.2 : -10.9, y = one ? 58 : 66; s.line([[x, y, 0], [x, y, 8.6]], { sw: 4.4 }).line([[x, y, 0], [x, y, 8.5]], { sw: 2.6, stroke: '#ece4cc' }); s.line([[x, y, 8.6], [x, y, 9.4]], { sw: 1.8 }); const p = s.plane([x, y, 0]); p.poly([[-.2, 7.7], [-2, 7.1], [-2.15, 7.5], [-.2, 8.15]], { fill: '#b8342a', stroke: INK }).poly([[-1.5, 7.28], [-1.68, 7.22], [-1.82, 7.6], [-1.62, 7.67]], { fill: '#efe6cc' }).poly(ring(.3, 7.9, .22, .22, 12), { fill: night ? '#9af0a0' : '#4b7a52', stroke: INK }); if (night) s.pool(p.screen(.3, 7.9), 20, 20, '#8fe08a', 1); }

/** Our wall: arches of three colours joined by a band of carved stone, and the way out. */
const STEP = 3.4, FIRST = 7.75;
function wall(v) {
  const { s, r, night, one } = v, p = s.plane([WALL, 0, 0], [0, -1, 0]), H = 4.35, y1 = one ? 44 : 27; p.rect(-90, 0, 90 - y1, 2.9, { fill: BRICK, stroke: INK }).rect(-90, 2.75, 90 - y1, .2, { fill: STONE, stroke: INK, sw: .7 }); p.rect(-y1, 0, y1 - .3, H, { fill: BRICK, stroke: INK }); courses(p, box2(-y1, 0, y1 - .3, H), r, { tints: 240 }); p.rect(-90, 0, 89.7, .55, { fill: SOOT, stroke: INK });
  for (let i = Math.floor((y1 - FIRST - 1.2) / STEP); i >= -1; i--) {
    const c = -(FIRST + i * STEP), w = 1, h = 2.25; voussoirs(p, c, w, h, .36, { n: 13 });
    if (i === 0) { way(v, p, -c, w, h); continue; }
    if (!one && i % 2) { p.poly(arched(c, w, .02, h), { fill: STONE, stroke: INK }).poly(arched(c, w - .1, .02, h), { fill: night ? LIT : '#6b7371', stroke: INK }).rect(c - w + .1, .02, 2 * w - .2, 1, { fill: DOOR, stroke: INK }); p.panel(c - .82, .15, .74, .72, DOOR).panel(c + .08, .15, .74, .72, DOOR).lines([[[c, .02], [c, h + w - .1]], [[c - w + .1, h], [c + w - .1, h]]], { stroke: STONE, sw: 4 }); }
    else { sash(p, c, w - .05, .85, h, night, { lit: i !== 3 }); p.shift(0, 0, .12).rect(c - 1.1, .72, 2.2, .13, { fill: STONE, stroke: INK, sw: .8 }); }
  }
  for (let i = Math.floor((y1 - FIRST - 1.2) / STEP); i >= -1; i--) { const c = -(FIRST + (i + .5) * STEP), w = STEP / 2 - 1, q = p.shift(0, 0, .07); q.rect(c - w, 1.92, 2 * w, .33, { fill: '#dcc78e', stroke: INK }); const l = []; for (let x = c - w + .1; x < c + w - .1; x += .2) l.push([[x, 1.95], [x - .05, 2.08], [x + .04, 2.2], [x + .1, 2.2]]); q.lines(l, { sw: .9 }); }
}
/** The way to the station, or down to the subway under the rails. */
function way({ s, night, one }, p, y, w, h) {
  const warm = night ? '#e8b468' : '#d8c08c', hole = arched(-y, w, .02, h).map(q => p.screen(...q)); s.clip2(hole, () => {
    s.poly2(hole, { fill: dark(warm, .3) }); const d = 6, far = s.plane([WALL, y + w, 0], [1, 0, 0]); far.rect(0, -3, d, 8, { fill: dark(warm, .34), stroke: INK }); far.hatch(box2(0, .8, d, 4), { angle: 0, gap: .15, jitter: 0, op: .25 }); s.plane([WALL + d, 0, 0], [0, -1, 0]).rect(-y - 3, -3, 6, 8, { fill: one ? hue('#eee3c0', '#4b5a90') : dark(warm, .55) });
    if (one) { s.poly([[WALL, y - w, .02], [WALL, y + w, .02], [WALL + d, y + w, .02], [WALL + d, y - w, .02]], { fill: '#a98d5f', stroke: INK }); far.rect(.16, 1, .86, 1.15, { fill: DOOR, stroke: INK }).rect(.22, 1.06, .74, 1.03, { fill: '#efe6cb', stroke: INK }).text('TRAINS', .59, 1.9, .15, { ...mid }).lines(Array.from({ length: 9 }, (_, i) => [[.28, 1.8 - i * .08], [.9, 1.8 - i * .08]]), { sw: 1, op: .7 }); }
    else { far.poly([[.35, 0], [d, -3.4], [d, -3], [.35, .5]], { fill: '#6b4a34', stroke: INK }); far.line([[.1, .95], [.4, .95], [d, -2.3]], { sw: 6 }).line([[.1, .95], [.4, .95], [d, -2.3]], { sw: 3.4, stroke: '#c79a4a' }); for (let i = 0; i < 9; i++) far.line([[.35 + i * .3, .02 - i * .18], [.65 + i * .3, .02 - i * .18], [.65 + i * .3, -.16 - i * .18]], { sw: 1.2 }); }
  }); s.path(Scene.d(hole, true), { stroke: INK, sw: 1.5 });
}

/** Our roof: glass on iron, columns with pierced brackets, the fringe against the sky. */
const COLUMNS = [31.6, 27.2, 22.8, 18.4, 14, 9.6, 5.2];
function canopy({ s, night }) {
  const y0 = .3, pane = hours({ dawn: '#e6d6d4', morning: '#dfe3cf', afternoon: '#efe4bc', evening: '#cfa07c', night: '#8f7a56' }); s.poly([[LIP, y0, EAVE], [WALL, y0, EAVE + .2], [WALL, END, EAVE + .2], [LIP, END, EAVE]], { fill: pane, stroke: INK });
  const l = []; for (let y = 1; y < END; y += .74) l.push([[LIP, y, EAVE], [WALL, y, EAVE + .2]]); for (const q of l) s.line(q, { sw: 1, op: .55 }); for (const x of [0, 2.5]) s.line([[x, y0, EAVE + .1], [x, END, EAVE + .1]], { sw: 5 }).line([[x, y0, EAVE + .1], [x, END, EAVE + .1]], { sw: 3, stroke: CREAM });
  const e = s.plane([0, END, 0]); valance(e, LIP, WALL, 3.52, .42, { near: false });
  valance(s.plane([LIP, 0, 0], [0, -1, 0]), -END, -.6, 3.45, .49, { step: .3, color: dark(CREAM, .2) });
  for (const y of COLUMNS) { s.box([LIP, y - .07, EAVE - .16], [WALL - LIP, .14, .17], CREAM, { hatch: false, line: .8 }); }
  for (const y of COLUMNS) column(s, [LIP + .35, y, 0], EAVE - .16, { u: [0, 1, 0], v: [1, 0, 0], reach: 1.05 });
}

function furniture(v, own) {
  const { s, night, one, r } = v; /* Everything hangs from a beam. */ const beam = EAVE - .16; for (const y of [27.2, 18.4, 14, 9.6]) hanging(s, [1.9, y, 3.05], beam, night, own);
  // The clock, square to the platform.
  { const y = 13.9, c = [.6, y, 3.05], k = s.scale(c), [px, py] = s.project(c), face = s.plane([0, y, 0]); s.line([[.6, y, 3.4], [.6, y, beam]], { sw: k * .07 }); s.poly2(ring(px, py, .52 * k, .52 * k, 34), { fill: IRON, stroke: INK, sw: 1.6 }).poly2(ring(px, py, .44 * k, .44 * k, 34), { fill: night ? '#fff0c0' : '#f8f1de', stroke: INK, sw: 1.1 }); face.lines(Array.from({ length: 12 }, (_, i) => { const t = i * Math.PI / 6; return [[.6 + Math.cos(t) * .34, 3.05 + Math.sin(t) * .34], [.6 + Math.cos(t) * .4, 3.05 + Math.sin(t) * .4]]; }), { sw: 1.8 }).hands(.6, 3.05, .41, 9, 5); }
  // The buckets of sand against fire, and a bill or two.
  const p = s.plane([WALL, 0, 0], [0, -1, 0]).shift(0, 0, .05); p.rect(-10.05, 1.42, .74, .06, { fill: '#5a3a26', stroke: INK, sw: .7 }); for (const a of [-9.9, -9.68, -9.46]) p.poly([[a - .09, 1.38], [a + .09, 1.38], [a + .07, 1.12], [a - .07, 1.12]], { fill: '#b3342a', stroke: INK, sw: .9 });
  { const y = FIRST; const name = one ? 'WAY OUT' : 'SUBWAY TO PLATFORM 1', len = name.length * .19 + .5, b = s.plane([WALL - len, y - .7, 0]); const bar = [[0, y - .7, EAVE + .02], [WALL, y - .7, EAVE + .02]]; s.line(bar, { sw: 7 }).line(bar, { sw: 4, stroke: IRON }); for (const x of [WALL - len + .25, WALL - .25]) s.line([[x, y - .7, 3.62], [x, y - .7, EAVE + .02]], { sw: 3 }); b.rect(0, 3.14, len, .48, { fill: SIGN, stroke: INK, sw: 1.5 }).rect(.05, 3.19, len - .1, .38, { stroke: CREAM, sw: 1.2 }).text(name, len / 2, 3.29, .27, { fill: CREAM, ...mid }); }
  bench(s, 11.2);
  // Flowers in a half barrel: the porters were proud of them.
  for (const y of one ? [9.45] : [9.45, 16.4]) { const at = [WALL - .45, y, 0]; s.turned([[.27, 0], [.33, .22], [.31, .44]], at, '#8a5a34', { hatch: false }); const k = s.scale(at), [x, z] = s.project([at[0], at[1], .46]); for (let i = 0; i < 46; i++) { const a = r() * 6.28, q = Math.sqrt(r()), X = x + Math.cos(a) * q * .36 * k, Y = z - .14 * k + Math.sin(a) * q * .2 * k; s.poly2(ring(X, Y, .05 * k, .04 * k, 6), { fill: i < 20 ? '#4f6b36' : r() < .6 ? '#c8402f' : '#efe3cf', stroke: INK, sw: .5 }); } }
  if (one) { for (const [x, y] of [[-1.2, 11.2], [-.75, 10.8], [-1.35, 10.5]]) churn(s, [x, y, 0]); } else { trunk(s, [3.1, 13, 0], [1.2, .7, .55], '#6a3f28'); trunk(s, [3.25, 13.05, .55], [.8, .55, .36], '#4c5a48'); }
}
function bench(s, b0) { const b1 = b0 + 2, X0 = WALL - .25, X1 = WALL - .8; for (const y of [b1 - .1, b0 + .1]) s.line([[X0, y, 0], [X0, y, .95]], { sw: 4 }).line([[X1, y, 0], [X1, y, .46]], { sw: 4 }).line([[X0, y, .44], [X1, y, .44]], { sw: 3 }); for (const h of [.92, .78, .64]) s.poly([[X0, b0, h], [X0, b1, h], [X0, b1, h - .1], [X0, b0, h - .1]], { fill: '#9a6a3a', stroke: INK }); for (let i = 0; i < 4; i++) { const a = X0 - .02 - i * .14; s.poly([[a, b0, .47], [a - .11, b0, .47], [a - .11, b1, .47], [a, b1, .47]], { fill: '#a87642', stroke: INK }); } }

function shine({ s, night, lamps, one }, { near, coaches }, own) {
  if (!night) {
    const { all, sky, rails, floor, wall, ray } = hours({ dawn: { all: '#a3a5be', sky: '#ffdfd0', rails: '#e4cfd0', floor: '#dccaca', wall: '#dcc8ca' }, morning: { all: '#aaa2a8', sky: '#fff3d0', rails: '#f8e8c0', floor: '#f1ddb2', wall: '#f0dcb4', ray: 0 }, afternoon: { all: '#b5a49c', sky: '#ffeab8', rails: '#f8dca4', floor: '#f2d29a', wall: '#f0d09c', ray: 150 } });
    s.light(all, () => { s.pool([430, 200], 900, 420, sky, 1); s.pool([420, 520], 760, 260, rails, .9); s.pool([1120, 660], 640, 180, floor, .75); s.pool([1420, 300], 360, 380, wall, .55); }); if (ray !== undefined) s.group({ filter: s.soft(18), style: 'mix-blend-mode:screen', op: .13 }, () => { for (const a of [0, 170, 330]) s.poly2([[700 + a, 140], [780 + a, 140], [1080 + a + ray, 720], [860 + a + ray, 720]], { fill: ray ? '#ffd98c' : '#ffeec2' }); }); return;
  }
  const dusk = NOW.key === 'evening'; s.light(dusk ? '#8a7894' : '#4a5ca6', () => { if (dusk) { s.pool([330, 300], 1000, 460, '#ffc890', 1); s.pool([420, 560], 800, 260, '#c79a92', .7); s.pool([1120, 660], 700, 190, '#c0948c', .6); } for (const l of [...own, ...lamps]) { s.pool(l.at, l.k * 4.4, l.k * 3.6, '#ffd28a', Math.min(1, .55 + l.k / 140)); s.pool(l.foot, l.k * 3.2, l.k * .9, '#ffcf8a', .75); } s.pool([1500, 330], 190, 260, '#ffcf80', .7); s.pool([1120, 640], 520, 140, '#ffcf8a', .7);
    s.group({ 'data-train': 'near', display: 'none' }, () => { for (const [x, y] of near.lamps ?? []) s.pool([x, y], 170, 130, '#ffe2a6', .9); s.pool([780, 520], 220, 120, '#ffcf8a', .5); }); });
  for (const l of own) halo(s, l); s.group({ 'data-train': 'near', display: 'none' }, () => { for (const [x, y] of near.lamps ?? []) halo(s, { at: [x, y], k: 60 }); }); void coaches; void one;
}
