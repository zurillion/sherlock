// Holmes with his lens: what he does while he looks at something and thinks. One drawing, from the side and
// turned to the right, for each dress and for each height of the thing: "high" (a picture, a window), "mid" (a
// table, a bed) and "low" (the floor), where he goes down on one knee, as in A Study in Scarlet; "paper" and "hand"
// are for what he has on him, a sheet or something small, that he holds before the glass. The lens is that of
// Sidney Paget: nine inches long, the glass four wide. He always holds it in his right hand, the near one when he
// is turned to the right: so there is another drawing, with the lens in the far hand, for the page to mirror.
// Centimetres, y upwards, the origin between the feet, as for who stands.
import { BLACK, CAPE, CLOTH, GOWN, GOLD, LINEN, QUILT, SILK, SKIN, ULSTER, limb, sideShoe, tube } from './parts.mjs';
import { SHIRT, band, bones as grip, hand as draw, knob, BUILD } from './hands.mjs';
import { GLOVES, MEDAL, gold } from './bodies.mjs';
import { Figure, edges } from './figure.mjs';
import { INK } from './kit.mjs';
import { plaid, stick } from './old-man.mjs';
import { chineseSide, holmesSide, oldSide } from './profiles.mjs';

const RAD = Math.PI / 180, DARK = '#1a0f1c', COAT = '#2b2831';
/** `turn`: how the fist points, when the wrist is straighter than the look of the glass would have it; `hip`: where the trunk turns; `lean`: how far it goes down; `head`, and `gaze`: how far the face and the look do; `far`: from the eye to the glass. */
const POSES = {
  high: { hip: [-10, 92], lean: 24, head: 9, gaze: 12, far: 33, turn: 30 },
  mid: { hip: [-16, 89], lean: 52, head: 42, gaze: 54, far: 27 },
  low: { hip: [-9, 51], lean: 46, head: 46, gaze: 62, far: 32, knee: true },
  paper: { hip: [-8, 93], lean: 12, head: 32, gaze: 47, far: 21, held: true },
  hand: { hip: [-8, 93], lean: 12, head: 32, gaze: 47, far: 21, held: true },
};
export const LEVELS = Object.keys(POSES), HANDS = ['near', 'far'];

/** The points of a pose. `at(x, y)` is a point of the trunk, y along the back from the hip: the back is a curve, it bends more towards the neck. */
function bones({ hip, lean, head, gaze, far, knee }) {
  const angle = y => lean * RAD * (.55 + .8 * Math.max(0, Math.min(62, y)) / 62);
  const spine = y => { let [x, z] = hip; const n = 12, d = Math.max(0, y) / n; for (let i = 0; i < n; i++) { const a = angle((i + .5) * d); x += Math.sin(a) * d; z += Math.cos(a) * d; } if (y < 0) { const a = angle(0); x += Math.sin(a) * y; z += Math.cos(a) * y; } return [x, z]; };
  const at = (x, y, ...c) => { const [p, q] = spine(y), a = angle(y); return [p + x * Math.cos(a), q - x * Math.sin(a), ...c]; };
  const chin = at(4.6, 62), h = head * RAD, eye = [chin[0] + 9 * Math.cos(h) + 12.6 * Math.sin(h), chin[1] - 9 * Math.sin(h) + 12.6 * Math.cos(h)], g = gaze * RAD, glass = [eye[0] + Math.cos(g) * far, eye[1] - Math.sin(g) * far];
  const down = [-Math.sin(g), -Math.cos(g)]; return { at, hip, head, gaze, knee, chin, eye, glass, down, hold: [glass[0] + down[0] * 13.4, glass[1] + down[1] * 13.4], shoulder: at(-1, 49) };
}
/** The elbow of an arm from the shoulder to the wrist: on the lower side of it. */
function elbow([x, y], [u, v], a = 30, b = 27) {
  const d = Math.min(a + b - .5, Math.hypot(u - x, v - y)), k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k)), p = [(u - x) / d, (v - y) / d]; return [x + p[0] * k + p[1] * h, y + p[1] * k - p[0] * h];
}

/** The glass with its rim, its ferrule and the handle of dark wood. `behind` the hand; origin in the middle of the glass, the handle downwards. */
function lens(f, b) {
  f.put({ x: b.glass[0], y: b.glass[1], turn: -b.gaze }, () => {
    f.shape([[-1.3, -7.4, 1], [1.3, -7.4, 1], [1.1, -9.8, 1], [1.7, -12], [1.8, -16], [1.5, -18.2], [0, -18.9], [-1.5, -18.2], [-1.8, -16], [-1.7, -12], [-1.1, -9.8, 1]], '#4a2618', { sw: .5 }); f.shape([[-1.2, -5.2, 1], [1.2, -5.2, 1], [1.3, -8.2, 1], [-1.3, -8.2, 1]], GOLD, { sw: .45 }); f.line([[.6, -11.6], [.7, -16.6]], { sw: .4, stroke: '#a06a48' });
    f.raw(`<ellipse rx="3.1" ry="5.6" fill="#dcebe6" fill-opacity=".42" stroke="${INK}" stroke-width="1.7"/><ellipse rx="3.1" ry="5.6" fill="none" stroke="${GOLD}" stroke-width=".8"/>`); f.line([[-1.5, 2.6], [-.4, 4]], { sw: .7, stroke: '#ffffff', op: .95 }).line([[1.3, -2.9], [.6, -3.9]], { sw: .45, stroke: '#ffffff', op: .8 });
  });
}

// ---------------------------------------------------------------- what he wears
const plain = (fill, o) => (f, line) => limb(f, line, fill, { round: .55, ...o });
/** A sleeve of a cloth with checks, that bend with the arm. */
const woven = (fill, o) => (f, line) => { let long = 0; line.forEach((p, i) => { if (i) long += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]); }); plaid(f, limb(f, line, fill, { round: .55 }), ...edges(line), { along: Math.round(long / 5), bow: -1.2, ...o }); };
/** `low`: the height of the hem on his feet; `sleeve`, `skin` of the hands, `head`; `prop`: what the other hand leans on, or it goes behind his back. */
const DRESS = {
  home: { cloth: GOWN, low: 19, sleeve: plain(GOWN), skin: SKIN, head: f => holmesSide(f), legs: CLOTH, shoe: '#7a2430', slipper: true, cuff: QUILT },
  indoors: { cloth: COAT, low: 52, sleeve: plain(COAT, { tone: .34 }), skin: SKIN, head: f => holmesSide(f), legs: '#5d5861', shoe: BLACK, cuff: LINEN },
  street: { cloth: CAPE, low: 28, sleeve: woven(CAPE, { across: 3, op: .7 }), skin: GLOVES, head: f => holmesSide(f, { hat: true }), legs: '#4a4148', shoe: BLACK, cane: true, cape: true },
  'china-man': { cloth: SILK, low: 41, sleeve: (f, line) => MEDAL(f, limb(f, line.map(([x, y, w], i) => [x, y, w + [.6, 1.4, 2.8][i]]), SILK, { round: .55, op: .35 }), .62), skin: SKIN, head: f => chineseSide(f), legs: '#2d3140', shoe: BLACK, wide: true },
  'old-man': { cloth: ULSTER, low: 24, sleeve: woven(ULSTER, { across: 4 }), skin: SKIN, head: (f, a) => oldSide(f, a), legs: '#4a4038', shoe: '#3a2a20', cane: true, tall: .955 },
};
export const DRESSES = Object.keys(DRESS);

/** Where the edges of the coat go, from the neck to the hem: the back and the front, as many points on each. */
function edgesOf(b, low) {
  const { at, hip: [x, y], knee } = b, back = [at(-5, 59), at(-11, 52), at(-14.6, 38), at(-13.4, 22), at(-12.6, 8), at(-13.4, -3)], front = [at(5.6, 58), at(9.6, 51), at(12, 38), at(10.6, 22), at(10.6, 10), at(11, 1)];
  if (!knee) { const h = y - 14 - low; back.push([x - 13.6, y - 22], [x - 14, y - 14 - h * .55], [x - 16, low + 2, 1]); front.push([x + 24, y - 20], [x + 33, y - 14 - h * .5], [x + 36, low + 3, 1]); return { back, front, hem: [[x - 6, low - 1.4], [x + 8, low - 2.4], [x + 23, low - .4]] }; }
  // On one knee: it falls over the calf behind, and before from the other knee, that stands up.
  front.splice(4, 2, [x + 19.8, y + 12], [x + 22, y + 11.4]);
  const short = low > 45, l = short ? 22 : low > 35 ? 14 : 6; back.push([x - 17, y - 16], [x - 26, y - 29], [x - (short ? 27 : 38), short ? y - 36 : 5, 1]); front.push([x + 24, y + 11], [x + 46, y + 7], [x + 52, y - 8], [x + 51, l + 15, 1]);
  return { back, front, hem: short ? [[x - 14, y - 44], [x + 4, y - 40], [x + 20, y - 27], [x + 36, y - 25]] : [[x - 18, 0], [x + 2, -1.6], [x + 19, 1], [x + 27, l + 5], [x + 39, l + 9]] };
}
/** A shoe, or in his rooms a slipper over a dark stocking. */
function foot(f, D, x = 0, y = 0) {
  if (!D.slipper) { sideShoe(f, x, y, D.shoe); return; }
  f.put({ x, y }, () => { f.shape([[-5, 5, 1], [5, 5, 1], [5.6, -1], [11, -5], [-5.6, -6]], '#2c2935', { sw: .5 }); f.shape([[-5.4, -3.4], [-2, -4.6], [3.4, -4.4], [7, -2.4], [12.4, -3.6], [18.4, -5.6], [20.2, -8.4], [19, -10.4, 1], [-5.6, -10.4, 1], [-6.6, -7]], D.shoe); f.line([[-6, -8.8], [6, -9], [19.4, -8.8]], { sw: .45, stroke: '#c8808a' }); });
}
function legs(f, b, D) {
  const { hip: [x, y], knee } = b, far = l => tube(f, l, D.legs, { tone: .4 }), near = l => tube(f, l, D.legs);
  if (!knee) { foot(f, D, x + 27, 12.4); far([[x + 15, y - 26, 9], [x + 25, y * .52, 8], [x + 26.4, 12, 6.4]]); foot(f, D, x + 4, 8); near([[x, y - 6, 10.6], [x + 10, y * .5, 8.6], [x + 3.6, 7.4, 6.8]]); return; }
  foot(f, D, x + 41, 11.6); far([[x + 42.6, y - 7, 7.4], [x + 42.6, y * .55, 7.2], [x + 40.6, 11, 6.2]]); far([[x + 20, y + 2, 8.6], [x + 34, y + 1.6, 8.2], [x + 44, y - .6, 7.6]]);
  // The near leg: the shin along the ground, the shoe on its toe.
  f.put({ x: x - 40, y: 19, turn: -64 }, () => foot(f, D)); const s = f.shape([[x - 11, y - 8], [x + 9, y - 8], [x + 13, y - 24], [x + 14.6, 12], [x + 11, 1.4], [x + 2, -1], [x - 18, 3.4], [x - 37, 11.4, 1], [x - 42, 22.4, 1], [x - 20, 18.4], [x - 9, 19], [x - 9.6, y - 24]], D.legs);
  f.shade(s, [[x - 16, y], [x - 3, y - 4], [x - 1, 22], [x + 2, 8], [x + 12, 5], [x + 12, -4], [x - 44, 4], [x - 40, 14], [x - 20, 12], [x - 14, 22]], { op: .4 });
}
/** An arm and its hand: first the hand, then the sleeve that ends round the wrist, and its cuff. `spec` is the hand, as in hands.mjs. */
function arm(f, D, from, spec, { mid, w = 1 } = {}) {
  const s = { build: BUILD.holmes, skin: D.skin, glove: D.skin === GLOVES, size: .94, cuff: D.cuff === LINEN ? SHIRT : undefined, ...spec }; const [x, y] = grip(s).at; mid ??= elbow(from, [x, y]);
  const h = draw(f, { ...s, elbow: [...mid, -2] }), end = h.sleeve(D.cuff === QUILT ? 4 : 2.9, 5); D.sleeve(f, [[...from, 6.8 * w], [...mid, 6.4 * w], end]);
  if (D.cuff === QUILT) band(f, h, { from: 2.4, to: 11, r: 5.5, s: 5.9, fill: QUILT, sw: .55 }); if (D.wide) f.put({ x: end[0], y: end[1], turn: Math.atan2(end[1] - mid[1], end[0] - mid[0]) / RAD }, () => gold(f, [[-1, 7.2], [.6, 0], [-1, -7.2]], 2.2));
}
/** How a hand closes on the handle of the lens: the near one shows its back, the far one the fingers. `t`: which way it points. */
const onHandle = (near, t) => ({ side: near ? 'right' : 'left', point: [Math.cos(t), Math.sin(t), .08], back: near ? [0, .14, .98] : [.05, .16, -.97], pose: 'rod' });

/** One drawing. `hand` is where the lens is: in the near one or in the far one. */
export function looking(f, dress, level, hand = 'near') {
  const { tall = 1 } = DRESS[dress], [x, w] = POSES[level].knee ? [2, 56] : [8, 40]; f.raw(`<ellipse cx="${x}" cy="1" rx="${w}" ry="6" fill="#100a0c" opacity=".42"/>`); f.put({ size: tall }, () => bent(f, dress, level, hand));
}
function bent(f, dress, level, hand) {
  const D = DRESS[dress], b = bones(POSES[level]), { at, hip, knee } = b, { back, front, hem } = edgesOf(b, D.low);
  const aim = Math.atan2(b.hold[1] - b.shoulder[1], b.hold[0] - b.shoulder[0]) / RAD, S = b.shoulder, F = at(3, 48);
  // The arm with the lens. The near fist shows its back, of the far one one sees the fingers that close on the wood.
  const lensArm = from => arm(f, D, from, { ...onHandle(hand === 'near', (POSES[level].turn ?? 6 - b.gaze * .6) * RAD), on: [b.hold, [.2, 7.6, -2.6]], hold: [{ at: [.2, 7.6, -2.6], draw: () => lens(f, b) }] });
  const top = knee ? [hip[0] + 41, hip[1] + 9] : level === 'mid' ? [hip[0] + 47, 86] : [hip[0] + 41, 89], foot = [top[0] + 5, 1];
  const otherArm = near => {
    const from = near ? S : F, side = near ? 'right' : 'left';
    if (POSES[level].held) {
      const g = b.gaze * RAD, [x, y] = [b.glass[0] + Math.cos(g) * 11, b.glass[1] - Math.sin(g) * 11 - (level === 'paper' ? 8 : 0)]; if (D.cane) cane(f, dress, [hip[0] + 40, 118], [hip[0] - 50, 134]);
      // The palm is towards his face: the thumb is on the side that he reads.
      if (level === 'hand') { arm(f, D, from, { side, on: [[x, y], [1.6, 12.6, -4.2]], point: [.5, .8, .2], back: near ? [.72, -.52, .2] : [.5, -.45, .74], pose: 'pen' }); return; }
      const sheet = () => f.put({ x, y: y + 9, turn: -b.gaze + 16 }, () => { f.shape([[-4.4, -10.4, 1], [3.4, -9.4, 1], [4.6, 10, 1], [-3.4, 9, 1]], LINEN, { sw: .5 }); f.lines([6.4, 3.9, 1.4, -1.1, -3.6].map(v => [[-2.4, v], [3, v + .7]]), { sw: .4, op: .7 }); });
      arm(f, D, from, { side, on: [[x, y + 1], [1, 9, -2]], point: [.42, .88, .1], back: near ? [.86, -.4, .3] : [.62, -.3, .72], pose: 'page', hold: [{ at: [1, 9, -2], draw: sheet }] }); return;
    }
    if (knee) { arm(f, D, from, { side, on: [[hip[0] + 38, hip[1] + 9], [0, 9, -2.2]], point: [.84, -.5, .2], back: [.42, .78, .46], pose: 'drape' }); return; }
    if (D.cane) { arm(f, D, from, { side, point: [.8, -.46, .38], back: [.4, .8, .44], pose: 'drape', round: { c: top, r: dress === 'old-man' ? 2.9 : 3.4, rod: [.06, -1] }, hold: [{ draw: () => cane(f, dress, top, foot) }] }); return; }
    // On his hip, the elbow behind him: of the far arm nothing shows.
    if (near) { const w = at(-8, 13), p = at(3, 1.4); arm(f, D, from, { side, at: w, point: [p[0] - w[0], p[1] - w[1], 2.4], back: [0, .1, 1], pose: 'hip' }, { mid: at(-25, 29), w: .96 }); }
  };
  if (hand === 'near') otherArm(false); else lensArm(F);
  legs(f, b, D);
  const coat = f.shape([...back, ...hem, ...[...front].reverse()], D.cloth);
  if (dress === 'home') gown(f, b, coat, back, front); else if (dress === 'indoors') frock(f, b, coat, back, front); else if (dress === 'china-man') robe(f, b, coat, back, front, hem); else plaid(f, coat, back, front, { across: 7, along: 20, bow: 1.4, op: dress === 'street' ? .7 : .5 });
  f.shade(coat, [...back.map(([x, y]) => [x - 9, y - 5]), ...back.map(([x, y], i) => i < 6 ? [x + 5, y - 7.6] : [x + 7, y]).reverse()], { op: .4, sw: .62 });
  f.inside(coat, () => folds(f, b, back, front, hem), { sw: 0 });
  if (D.cane && knee) cane(f, dress, [hip[0] - 30, -4], [hip[0] + 56, -5.4]);
  const neck = () => throat(f, b, dress), head = () => f.put({ x: b.chin[0], y: b.chin[1], turn: -b.head }, () => D.head(f, b.head));
  neck(); head(); if (hand === 'near') { if (D.cape) cape(f, b, elbowOf(b, hand, top)); lensArm(S); if (D.cape) cape(f, b, elbowOf(b, hand, top)); } else { otherArm(true); if (D.cape) cape(f, b, elbowOf(b, hand, top)); }
}
const elbowOf = (b, hand, top) => elbow(b.shoulder, hand === 'near' ? [b.hold[0] - 8, b.hold[1]] : b.knee ? [b.hip[0] + 28, b.hip[1] + 11] : [top[0] - 6, top[1] + 5]);
function cane(f, dress, a, b) {
  if (dress === 'old-man') { stick(f, a, b); return; } const d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  f.line([a, b], { sw: 2.5 }).line([a, [b[0] - u[0], b[1] - u[1]]], { sw: 1.4, stroke: '#6d4122' }); f.line([[b[0] - 3 * u[0], b[1] - 3 * u[1]], b], { sw: 2, stroke: GOLD }); knob(f, a, 3.4, GOLD, { rod: u });
}
function gown(f, b, coat, back, front) {
  const { at } = b, l = [front[1], front[2], front[3], front[4], front[5], ...front.slice(6)], inner = l.map(([x, y], i) => b.knee && i === 3 ? at(6.4, 20) : i < 5 && !(b.knee && i > 3) ? at([4.6, 5.4, 4.6, 5, 5.4][i], [51, 38, 22, 10, 1][i]) : [x - 5.4, y - (b.knee ? 5 : 0)]);
  const q = f.shape([at(5.4, 59), ...l.map(([x, y]) => [x, y]), ...inner.reverse(), at(-1, 58)], QUILT); f.inside(q, () => { f.hatch(q, { angle: 45, gap: 2.6, sw: .26, op: 1 }); f.hatch(q, { angle: -45, gap: 2.6, sw: .26, op: 1 }); });
  const cord = [at(-13.4, 7), at(0, 6), at(11, 7)]; f.line(cord, { sw: 2.9 }).line(cord, { sw: 1.9, stroke: GOLD });
  for (const [x, l] of [[4, 25], [7, 30]]) { const [p, r] = at(x, 6), t = [[p, r], [p + 1, r - l * .5], [p + .4, r - l]]; f.line(t, { sw: 2.3 }).line(t, { sw: 1.4, stroke: GOLD }); f.shape([[p - .8, r - l], [p + 1.6, r - l], [p + 2.4, r - l - 8, 1], [p - 1.6, r - l - 8, 1]], GOLD, { sw: .45 }); }
}
function frock(f, b, coat, back, front) { const { at } = b; f.line([at(-13.4, 8), at(0, 6.4), at(11, 8)], { sw: .5, stroke: '#6f7488', op: .9 }); f.shape([at(5, 58), at(9.6, 51), at(12.4, 40), at(11, 24, 1), at(7.4, 36), at(4, 48)], '#1c1a22', { sw: .55 }); f.shape([at(5, 58), at(9.6, 51), at(12, 42), at(9.8, 50), at(6.4, 56)], LINEN, { sw: .4 }); }
function robe(f, b, coat, back, front, hem) { const { at } = b; MEDAL(f, coat); const h = [back.at(-1), ...hem, front.at(-1)].map(([x, y]) => [x, y + 2.6]); f.inside(coat, () => gold(f, h, 2.4), { sw: .62 }); }
function throat(f, b, dress) {
  const { at } = b, s = f.shape([at(-4.6, 56), at(-5.4, 63), at(-4, 68), at(4, 68), at(4.4, 62), at(5.4, 57)], SKIN, { sw: .5 }); f.shade(s, [at(-9, 54), at(-9, 70), at(5, 70), at(6, 60), at(1, 60), at(-1, 54)], { op: 0, tone: .24, sw: .5 });
  const band = (fill, w = 1) => f.shape([at(-6.6, 60.6 + w), at(-7, 55), at(0, 53.6), at(7.6, 54.6), at(6.6, 60.4 + w), at(0, 58.6 + w)], fill, { sw: .5 });
  if (dress === 'china-man') { band(GOLD, 0); return; } if (dress === 'old-man') { band('#7d3b34', 1); f.shape([at(-8.4, 60), at(-10.6, 52), at(-4, 47), at(4, 47, 1), at(8, 53), at(7.6, 57.6), at(2, 55), at(-4, 56)], '#83744f', { sw: .56 }); return; }
  if (dress === 'street') { band('#8c2434', 1.6); f.shape([at(-7.6, 62), at(-10, 55), at(-3, 51.4), at(5, 52, 1), at(1, 55.4), at(-4, 57)], '#b3986a', { sw: .56 }); return; }
  band(LINEN, .6); f.shape([at(6, 57), at(8.4, 57), at(10.6, 49), at(8, 47), at(6.4, 51)], '#8c2434', { sw: .5 });
}
function folds(f, b, back, front, hem) {
  const { hip: [x, y], knee, at } = b; if (knee) { f.lines([[[x + 38, y + 1], [x + 20, y - 4], [x + 6, y - 3]], [[x + 37, y - 4], [x + 24, y - 16], [x + 16, 8]], [[x - 8, y - 6], [x - 16, y - 24], [x - 26, 9]], [[x + 1, y - 8], [x - 2, 24], [x - 6, 6]]], { sw: .46, op: .8 }); return; }
  const low = hem[1][1] + 6; f.lines([[[x - 6, y - 14], [x - 7, y - 34], [x - 9, low]], [[x + 3, y - 12], [x + 5, y - 34], [x + 4, low]], [[x + 12, y - 16], [x + 15, y - 36], [x + 16, low]]], { sw: .46, op: .8 });
}
/** The cape of the travelling coat: it lies on the back, and its hem hangs over the arm down to the elbow. */
function cape(f, b, [ex, ey]) {
  const { at } = b, back = [at(-5.6, 60), at(-12, 53), at(-16.4, 40), at(-16.8, 26), at(-16, 12, 1)], front = [at(4.4, 58), at(9, 53), at(13, 46), [ex + 7, ey + 12], [ex + 9, ey + 1], [ex + 6, ey - 9, 1]].map(([x, y, c], i) => [i > 2 ? Math.max(x, at(b.knee ? 10 : 14, 38 - (i - 3) * 6)[0]) : x, y, ...(c ? [c] : [])]); for (let i = 3; i < 6; i++) front[i][1] = Math.min(front[i][1], front[i - 1][1] - 5);
  const s = f.shape([...back, ...[1, 2].map(k => { const [p, q] = at(-16, 12), t = k / 3; return [p + (ex + 6 - p) * t, q + (ey - 9 - q) * t - 5]; }), ...[...front].reverse()], CAPE);
  plaid(f, s, back, front, { across: 6, along: 9, bow: 3, op: .7 }); f.shade(s, [...back.map(([x, y]) => [x - 8, y - 4]), ...back.map(([x, y]) => [x + 4.4, y - 5]).reverse()], { op: .4 });
}

/** The two drawings of a dress at a height, in one file, a line each: the page puts the one it needs in the place of who stands. */
export const drawings = (dress, level) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-70 -200 160 210">\n${HANDS.map((hand, i) => { const f = new Figure(`lens-${dress}-${level}-${hand}`); looking(f, dress, level, hand); return `<g data-lens="${hand}"${i ? ' display="none"' : ''}>${f.svg()}</g>`; }).join('\n')}\n</svg>\n`;
/** For the page: how far before the feet the glass is, and how high. */
export const reach = (dress, level) => bones(POSES[level]).glass.map(v => Math.round(v * (DRESS[dress].tall ?? 1)));
