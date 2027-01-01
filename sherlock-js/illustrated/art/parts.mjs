// What the bodies share: colours, limbs, hands, shoes, neck and cloth.
import { INK } from './kit.mjs';
import { edges } from './figure.mjs';

export const SKIN = '#e9bd94', RUDDY = '#e6b08a', LINEN = '#f3ead6', GOLD = '#d8b04c', BLACK = '#1b181f';
export const GOWN = '#6f7f96', QUILT = '#27305a', CLOTH = '#3a3440', CAPE = '#a58a5e', TWEED = '#8a5e3a', MUSTARD = '#c39a3d', NAVY = '#2b3654', SILK = '#274b86', ULSTER = '#6f6148', DUST = '#c3ad87', SERGE = '#3b3b46', SALLOW = '#dfb583';

/** A sleeve, a trouser leg: the left side of it in shade. A sleeve grows out of the
 *  shoulder: it begins at the armhole, a thin seam, and its inner edge is drawn only from the armpit down. */
export function tube(f, points, fill, { tone = .24, gap = 1.6, op = .45, k = .1, sleeve = false, pattern } = {}) {
  const [a, b] = edges(points), down = points.at(-1)[1] < points[0][1], left = down ? b : a; let [outer, armpit] = points[0][0] < 0 ? [b, a] : [a, b];
  // A sleeve is sewn to the coat: it begins at the armhole, from the top of the shoulder to the armpit, and never covers the lapel.
  // `whole`: one whose beginning is hidden by something else keeps its whole length.
  const top = sleeve && sleeve !== 'whole' && f.shoulder(fill, points[0], outer, [...outer, ...[...armpit].reverse()]); if (top) { outer = [...top, ...outer.slice(1)]; armpit = [[armpit[1][0], armpit[1][1], 1], ...armpit.slice(2)]; }
  const s = f.shape(top ? [...outer, ...[...armpit].reverse()] : [...a, ...[...b].reverse()], fill, { sw: sleeve ? 0 : .62 });
  if (pattern) pattern(s);
  const mid = points.map(([x, y, w], i) => [x + (left[i][0] - x) * k, y + (left[i][1] - y) * k]), out = points.map(([x, y], i) => [x + (left[i][0] - x) * 1.7, y + (left[i][1] - y) * 1.7]);
  f.shade(s, [...out, ...mid.reverse()], { tone, gap, op, sw: sleeve ? 0 : .62 });
  if (sleeve) { if (top && !pattern) { const p = outer[0], q = armpit[0]; f.line([p, [(p[0] + q[0]) * .47, (p[1] + q[1]) / 2], q], { sw: .4, op: .75 }); } f.line(outer, { sw: .62 }).line(top ? armpit : armpit.slice(1), { sw: .62 }).line([a.at(-1), b.at(-1)], { sw: .62 }); }
  return s;
}
/** An arm that bends: the sleeve down to the elbow, then the forearm over it. The two share the elbow, a circle. */
export function bent(f, upper, [ex, ey, r], fore, cloth, { tone = .24, gap = 1.6 } = {}) {
  tube(f, [...upper, [ex, ey, r]], cloth, { sleeve: true, tone, gap });
  const points = [[ex, ey, r], ...fore], [a, b] = edges(points), l = Math.hypot(fore[0][0] - ex, fore[0][1] - ey), dx = (fore[0][0] - ex) / l * r, dy = (fore[0][1] - ey) / l * r, k = Math.SQRT1_2, round = p => p.slice(0, 2);
  const s = f.shape([round(a[0]), ...a.slice(1), ...[...b].reverse().slice(0, -1), round(b[0]), [ex + (dy - dx) * k, ey - (dx + dy) * k], [ex - dx, ey - dy], [ex - (dx + dy) * k, ey + (dx - dy) * k]], cloth);
  const side = (a[1][0] + a[1][1] * .4 < b[1][0] + b[1][1] * .4 ? a : b).map(round), mid = points.map(([x, y], i) => [x + (side[i][0] - x) * .1, y + (side[i][1] - y) * .1]), out = points.map(([x, y], i) => [x + (side[i][0] - x) * 1.7, y + (side[i][1] - y) * 1.7]);
  const e = [ex - dx * 1.6, ey - dy * 1.6]; f.shade(s, [...out, ...mid.reverse(), e], { tone, gap, op: .45 }); return s;
}
/** A limb with a round end where it starts, the shoulder or the elbow, and a square one where it stops; the left
 *  side of it, or the lower one, is in shade. `pattern` draws the cloth on it. `set`: the sleeve of a coat, sewn into
 *  the shoulder. It gives the line of the shoulder, from the seam outwards, that goes on without a break along the arm. */
export function limb(f, points, fill, { tone = .22, gap = 1.5, op = .42, pattern, round = .8, set } = {}) {
  const [a, b] = edges(points), [[x, y, w], [u, v]] = points, l = Math.hypot(x - u, y - v) || 1, plain = q => q.map(([p, r], i) => i ? [p, r, ...(i === q.length - 1 ? [1] : [])] : [p, r]);
  const tip = [x + (x - u) / l * w * round, y + (y - v) / l * w * round], sw = set ? 0 : .62, [outer, armpit] = x < 0 ? [b, a] : [a, b], s = f.shape(set ? [...set, ...plain(outer).slice(1), ...plain(armpit).reverse()] : [tip, ...plain(a), ...plain(b).reverse()], fill, { sw }), left = points.at(-1)[1] < y ? b : a;
  if (pattern) f.inside(s, () => pattern(points), { sw });
  const out = points.map(([p, r], i) => [p + (left[i][0] - p) * 2.2, r + (left[i][1] - r) * 2.2]), mid = points.map(([p, r], i) => [p + (left[i][0] - p) * .1, r + (left[i][1] - r) * .1]); out[0][1] += w; mid[0][1] += w;
  f.shade(s, [...out, ...mid.reverse()], { tone, gap, op, sw });
  if (set) f.line([...set, ...plain(outer).slice(1)], { sw: .62 }).line(plain(armpit).slice(1), { sw: .62 }).line([a.at(-1), b.at(-1)], { sw: .62 });
  return s;
}
/** A closed hand seen from the back; origin in its middle, knuckles to the right. */
export function fist(f, x, y, { turn = 0, flip = false, skin = SKIN } = {}) {
  f.put({ x, y, turn, flip }, () => {
    f.shape([[-5, 3], [-1, 4.4], [3, 4], [4.8, 2], [5, -1.4], [3.6, -4], [0, -4.2], [-3.4, -3.4], [-5, -2.4]], skin, { sw: .5 });
    f.lines([[[1.2, 1.9], [3.4, 1.7], [4.9, 1.6]], [[1, -.3], [3.4, -.5], [5, -.5]], [[1, -2.3], [3, -2.5], [4.4, -2.7]]], { sw: .36 }).line([[-2.4, 3.6], [.6, 2.6], [2.6, 3]], { sw: .36 });
  });
}
/** A hand that hangs, or lies over the end of an armrest: the back of it, the fingers down and
 *  the thumb to the right. Origin at the wrist; about 17 long, less with the fingers curled. */
export function hand(f, x, y, { turn = 0, flip = false, skin = SKIN, curl = 0, size = 1 } = {}) {
  f.put({ x, y, turn, flip, size }, () => {
    const L = 1 - curl * .3, back = [[-3.1, 1.6, 1], [3, 1.6, 1], [3.9, -3], [4.5, -8.6], [2, -9.8], [-2.6, -9.6], [-4.5, -8], [-3.9, -3]];
    const s = f.shape(back, skin, { sw: .5 }); f.shade(s, [[-6, 2], [-1.8, 2], [-2.6, -10], [-6, -10]], { op: 0, tone: .14, sw: .5 });
    for (const [a, w, l, k] of [[-3.3, 1.12, 5.4, -.5], [3.3, 1.22, 6.6, .3], [-1.2, 1.2, 7, -.2], [1.1, 1.25, 7.6, 0]]) {
      const e = -8.2 - l * L, m = -8.2 - l * L * .5, o = [[a - w, -7.6, 1], [a - w * 1.04 + k * .4, m], [a - w * .8 + k, e + .6], [a + k, e], [a + w * .8 + k, e + .6], [a + w * 1.04 + k * .4, m], [a + w, -7.6, 1]];
      f.shape(o, skin, { sw: 0 }); f.line(o, { sw: .44 }); f.line([[a - w * .6 + k * .4, m + .3], [a + w * .6 + k * .4, m + .3]], { sw: .26, op: .7 });
    }
    f.shape([[2.2, -.6], [4.8, -2.6], [6.5, -6], [6.7, -9.4], [5.4, -10.4], [4.2, -8.6], [3.4, -5.6]], skin, { sw: .46 }); f.shape([[1.9, 0], [3.4, -1.6], [3.5, -5], [1.4, -4]], skin, { sw: 0 });
    f.lines([[[-3, -7.4], [-2.4, -6.7], [-1.8, -7.4]], [[-.6, -7.5], [0, -6.8], [.6, -7.5]], [[1.7, -7.4], [2.3, -6.8], [2.9, -7.4]]], { sw: .28, op: .75 });
  });
}
/** A hand closed round something upright, a pipe or a stick: the forefinger on top, the back of
 *  the hand to the right, the wrist at (wx, wy). Origin on the thing itself, between the fingers. */
export function grip(f, x, y, { wx = 4, wy = -13, turn = 0, flip = false, skin = SKIN, size = 1, thumb = true } = {}) {
  f.put({ x, y, turn, flip, size }, () => {
    const up = wy > 0; if (thumb) f.shape([[1, 2.4], [-1.4, 5.4], [-2.6, 8], [-1.4, 9.2], [.6, 8], [3.6, 5]], skin, { sw: .46 });
    const s = f.shape(up ? [[wx - 3, wy, 1], [wx + 3, wy, 1], [7.4, 4], [7.2, -2], [5.4, -5], [1.4, -5], [1, 3]] : [[1.4, 4.8], [4.8, 5.2], [7.2, 2.4], [7.6, -3], [wx + 3, wy, 1], [wx - 3, wy, 1], [1, -5.4]], skin, { sw: .5 });
    f.shade(s, up ? [[5.4, wy], [4.8, 4], [5, -6], [10, -6], [10, wy]] : [[5, 6], [5.4, 0], [wx + 1, wy - 1], [12, wy], [12, 6]], { op: 0, tone: .14, sw: .5 });
    for (const [i, l] of [6.2, 6.9, 6.5, 5.3].entries()) { const b = 3.7 - i * 2.45, r = 4.9 - i * .15; const o = [[r, b + 1.2, 1], [r - l * .5, b + 1.35], [r - l - 1.4, b + .95], [r - l - 2.1, b - .1], [r - l - 1.3, b - 1.1], [r - l * .5, b - 1.2], [r, b - 1.15, 1]]; f.shape(o, skin, { sw: 0 }); f.line(o, { sw: .44 }); f.line([[r - l * .62, b + .8], [r - l * .58, b - .7]], { sw: .26, op: .7 }); }
  });
}
/** The hand that lies over the knob: the wrist to the left, the knuckles in a row that goes away from us,
 *  the four fingers bent down over the wood, the little one nearest. Origin on the knob. */
export function resting(f, x, y, { turn = 0, size = 1, skin = SKIN } = {}) {
  f.put({ x, y, turn, size }, () => {
    const s = f.shape([[-11, 3.5, 1], [-6, 4.6], [-1, 6], [4, 6.9], [8, 6.2], [9.6, 4], [8.6, 1], [4, -1.4], [-.4, -2.4], [-4, -3.4], [-11, -3.4, 1]], skin, { sw: .5 });
    f.shade(s, [[-12, -.8], [-5, -1], [-1, .4], [1, -4], [-12, -7]], { op: 0, tone: .16, sw: .5 });
    for (const [a, b, l, w] of [[8.3, 4.2, 6.6, 1.25], [5.9, 4.1, 8, 1.4], [3.2, 3.1, 7.8, 1.42], [.5, 1.7, 6.4, 1.3]]) {
      const o = [[a - w, b, 1], [a - w * .72, b - l * .45], [a - w * .5, b - l + .9], [a + w * .3, b - l], [a + w * 1.15, b - l + .9], [a + w * 1.3, b - l * .45], [a + w, b, 1]];
      const q = f.shape(o, skin, { sw: 0 }); f.inside(q, () => f.shape([[a - w * 2, b + 1], [a - w * .3, b + 1], [a + w * .1, b - l * .5], [a + w * .2, b - l - 1], [a - w * 2, b - l - 1]], '#1a0f1c', { sw: 0, op: .13 }), { sw: 0 }); f.line(o, { sw: .44 });
      f.line([[a - w * .4, b - l * .5], [a + w * .7, b - l * .46]], { sw: .26, op: .7 }).line([[a - w * .8, b + .2], [a, b + 1], [a + w * .8, b + .3]], { sw: .3, op: .8 });
    }
    f.lines([[[-7, 2.9], [-3, 3.6], [-.4, 3]], [[-6, 1], [-3, 1.2], [-1.2, .9]], [[-3.6, 4.7], [.4, 5.2], [2.6, 4.8]]], { sw: .28, op: .7 });
  });
}
/** The same hand seen from in front, at the end of an arm that hangs: the palm on the knob, the four fingers
 *  down over it towards us, the thumb on the side of the body. Origin on the top of the knob; the wrist is 10 above. */
export function atop(f, x, y, { turn = 0, flip = false, size = 1, skin = SKIN, lean = 0 } = {}) {
  f.put({ x, y, turn, flip, size }, () => {
    f.shape([[3, 4.6], [5.4, 2.6], [6.6, -.6], [6.2, -4], [4.8, -5.6], [3.5, -4.6], [3.6, -1.6], [2.4, .6]], skin, { sw: .5 });
    const s = f.shape([[lean - 3, 10.4, 1], [lean + 3, 10.4, 1], [lean * .4 + 3.9, 6.6], [5, 3], [4.8, .4], [0, -.6], [-4.8, .2], [-5.2, 2.6], [lean * .4 - 4, 6.4]], skin, { sw: .5 }); f.shade(s, [[lean - 6, 11], [lean - 1.2, 11], [-2.2, 5], [-2.4, -2], [-8, -2]], { op: 0, tone: .15, sw: .5 });
    for (const [a, l, w, k] of [[-3.75, 5.4, 1.12, .7], [3.55, 6.7, 1.25, -.8], [-1.35, 6.9, 1.25, .35], [1.15, 7.5, 1.28, -.2]]) {
      const b = 2.5 - Math.abs(a) * .12, o = [[a - w, b, 1], [a - w * 1.06, b - l * .45], [a - w * .86 + k, b - l + .9], [a + k, b - l], [a + w * .86 + k, b - l + .9], [a + w * 1.06, b - l * .45], [a + w, b, 1]], q = f.shape(o, skin, { sw: 0 });
      f.inside(q, () => f.shape([[a - 3, b + 1], [a - w * .3, b + 1], [a - w * .1, b - l * .5], [a + k - w * .1, b - l - 1], [a - 3, b - l - 1]], '#1a0f1c', { sw: 0, op: .13 }), { sw: 0 }); f.line(o, { sw: .44 });
      f.line([[a - w * .7 + k * .3, b - l * .5], [a + k * .3, b - l * .55], [a + w * .7 + k * .3, b - l * .5]], { sw: .26, op: .7 }).line([[a - w * .7, b + .2], [a, b + 1.1], [a + w * .7, b + .2]], { sw: .3, op: .8 });
    }
  });
}
/** An open hand lying on something, fingers to the right. */
export function palm(f, x, y, { turn = 0, flip = false, skin = SKIN } = {}) {
  f.put({ x, y, turn, flip }, () => {
    f.shape([[-5, 3], [-1, 4], [4, 3.6], [9, 2.6], [11.6, 1], [11.8, -1], [10.4, -3], [6, -3.6], [2, -4.6], [-2, -3.6], [-5, -2.6]], skin, { sw: .5 });
    f.lines([[[3.6, 1.6], [7, 1.4], [11.4, .4]], [[3.6, -.6], [7, -.8], [11.4, -1]], [[-1.6, -2.6], [2, -2.4], [5.4, -2.2]]], { sw: .34 });
  });
}
/** A shoe seen from the front and turned a little to the right; origin at the ankle, sole 8 below. */
export function shoe(f, x, y, { fill = BLACK, flip = false, turn = 0, size = 1 } = {}) {
  f.put({ x, y, flip, turn, size }, () => {
    f.shape([[-4.6, 3], [-5.4, -3], [-5.6, -7.4], [-2, -8.6], [4, -10.4], [10, -11.6], [13.4, -10.4], [13, -7.4], [9, -4.4], [5.4, -1.4], [4.6, 3]], fill);
    f.line([[-5.6, -6.6], [-1.6, -7.6], [5, -9.4], [10, -10.4], [13.2, -9.4]], { sw: .4, stroke: '#7c8597' }).line([[7, -4.6], [10.6, -6.4]], { sw: .6, stroke: '#9aa3b4' });
    f.lines([[[2.4, -1.6], [5.4, -2]], [[3.4, -3.2], [6.8, -3.6]]], { sw: .4, stroke: '#7c8597' });
  });
}
/** A low slipper over a stocking. */
export function slipper(f, x, y, fill, sock = LINEN) {
  f.put({ x, y }, () => { f.shape([[-4.4, 6, 1], [4.4, 6, 1], [5, -3], [2, -6], [-5, -5]], sock, { sw: .5 }); f.shape([[-5.2, -1.6], [-5.8, -7.4], [-2, -8.6], [4, -10.4], [10, -11.6], [13.4, -10], [12.6, -7], [8, -4.6], [4, -4], [-1, -3]], fill); f.line([[-5.6, -6.8], [-1.6, -7.8], [5, -9.6], [10, -10.6], [13.2, -9.4]], { sw: .4, stroke: '#9aa3b4' }); });
}
/** The neck, narrower than the jaw, its nape hollow under the hair; origin at the point of the chin. */
export function neck(f, x, y, skin, w = 5.4) {
  const k = w / 5.4, s = f.shape([[x - 4.5 * k, y + 8], [x - 4.1 * k, y + 3], [x - 4.3 * k, y - 2], [x - 5.8 * k, y - 6.4], [x + 4.4 * k, y - 6.4], [x + 3.1 * k, y - 2], [x + 3 * k, y + 2], [x + 4 * k, y + 5]], skin, { sw: .5 });
  f.inside(s, () => f.shape([[x - 7, y + 9], [x + 6, y + 6], [x + 5, y + 1.4], [x, y - .6], [x - 2.4, y - 3], [x - 3, y - 7], [x - 8, y - 7]], '#1a0f1c', { sw: 0, op: .28 }), { sw: .5 });
}
/** Standing collar and tie; origin at the neck. */
export function collar(f, x, y, tie) {
  f.put({ x, y }, () => {
    f.shape([[-5, 1.8], [-5.8, -3.6], [-1.6, -7.4], [1.4, -5.4], [5, -6.6], [4.2, -.2], [1.8, -2.4], [-1.8, -1.4]], LINEN, { sw: .5 });
    f.shape([[-1.2, -3.8], [2.4, -3.8], [3, -7], [4.6, -15], [1, -19], [-2, -15], [-1, -7]], tie, { sw: .5 }); f.line([[-1, -7], [1.2, -6.4], [3, -7]], { sw: .4 }); f.dot(1.4, -11, .7, GOLD, .3);
  });
}
export const checks = (f, s, { gap = 5, sw = .3, op = .7, edge } = {}) => f.inside(s, () => { f.hatch(s, { angle: 90, gap, sw, op }); f.hatch(s, { angle: 0, gap, sw, op }); }, { sw: edge });

// ---------------------------------------------------------------- somebody on a bench, from the side
/** A shoe from its side, toe to the right; origin at the ankle. */
export function sideShoe(f, x, y, fill) {
  f.put({ x, y }, () => { f.shape([[-5.4, 4, 1], [5.2, 4, 1], [6.4, .4], [11, -3], [17.6, -5], [20, -8], [19, -10.4, 1], [-5.6, -10.4, 1], [-6.6, -4]], fill); f.line([[-5.8, -8.6], [6, -8.8], [19.4, -8.8]], { sw: .45, stroke: '#8b8f9c' }).lines([[[2.6, -.4], [6, -1.4]], [[4.6, -2.6], [8, -3]]], { sw: .45, stroke: '#8b8f9c' }); });
}
/** Legs of somebody on a bench that faces to the right: both thighs go that way, the far one first. */
export function sideLegs(f, cloth, shoeFill, { gaiter, pattern } = {}) {
  sideShoe(f, 33, 9, shoeFill); const far = f.shape([[-2, 63], [18, 65], [32, 62], [39.6, 54], [40, 40], [38.4, 10, 1], [26.4, 10, 1], [25, 38], [20, 46], [-2, 46]], cloth); if (pattern) f.inside(far, pattern); f.shade(far, [[20, 48], [31, 50], [33, 38], [32, 6], [20, 6]], { op: .35 });
  sideShoe(f, 21.4, 2, shoeFill); const s = f.shape([[-14, 60], [8, 61], [23, 57], [30.6, 48], [30.6, 34], [28.4, 3, 1], [15.4, 3, 1], [14.6, 32], [10, 42.6], [-14, 42.6]], cloth); if (pattern) f.inside(s, pattern);
  f.shade(s, [[-16, 46], [10, 47], [20, 43], [21, 30], [20, 0], [10, 0], [10, 36], [-16, 36]], { op: .4 }); f.lines([[[14, 42], [20, 47], [28, 48]], [[17, 38], [22, 41]]], { sw: .4, op: .8 });
  if (gaiter) f.inside(s, () => { f.shape([[12, 27, 1], [32, 29, 1], [31, 0, 1], [12, 0, 1]], gaiter, { sw: .6 }); f.line([[24.6, 28], [24.8, 14], [23.8, 2]], { sw: .5 }); for (const y of [24, 18, 12, 6]) f.dot(26.6, y, .6, GOLD, .25); });
}
/** The skirt of a coat over the near thigh, falling from the knee. */
export function sideSkirt(f, fill, { low = 20, back = -24, pattern } = {}) {
  const s = f.shape([[-20, 74], [4, 72], [18, 64], [28, 59], [33.4, 49], [33.6, 36], [32, low + 2, 1], [20, low - 1], [12, low + 3, 1], [11, 34], [2, 40], [-10, 39], [back, 41, 1], [back, 58]], fill); if (pattern) pattern(s);
  f.shade(s, [[-28, 52], [2, 50], [18, 48], [22, 38], [21, low - 4], [8, low - 4], [6, 36], [-28, 36]], { op: .4 }); f.lines([[[12, 58], [22, 54], [27, 44]], [[2, 62], [12, 56], [18, 47]], [[27, 40], [26.6, low + 6]]], { sw: .45, op: .8 }); return s;
}
/** Draws only what is above a height. */
export const waist = (f, y, draw) => { const s = f.shape([[-60, y, 1], [60, y, 1], [60, 190, 1], [-60, 190, 1]], 'none', { sw: 0 }); f.inside(s, draw, { sw: 0 }); };
