// What the bodies share: colours, limbs, hands, shoes, neck and cloth.
import { edges } from './figure.mjs';

export const SKIN = '#e9bd94', RUDDY = '#e6b08a', LINEN = '#f3ead6', GOLD = '#d8b04c', BLACK = '#1b181f';
export const GOWN = '#6f7f96', QUILT = '#27305a', CLOTH = '#3a3440', CAPE = '#a58a5e', TWEED = '#8a5e3a', MUSTARD = '#c39a3d', NAVY = '#2b3654', SILK = '#274b86', ULSTER = '#6f6148', DUST = '#c3ad87', SERGE = '#3b3b46', SALLOW = '#dfb583';

/** A sleeve, a trouser leg: the left side of it in shade. A sleeve grows out of the
 *  shoulder: it begins at the armhole, a thin seam, and its inner edge is drawn only from the armpit down. */
export function tube(f, points, fill, { tone = .24, gap = 1.6, op = .45, k = .1, sleeve = false, pattern, end = 0 } = {}) {
  const [a, b] = edges(points), hem = rim(points, end), down = points.at(-1)[1] < points[0][1], left = down !== !!f.swapped ? b : a; let [outer, armpit] = points[0][0] < 0 ? [b, a] : [a, b];
  // A sleeve is sewn to the coat: it begins at the armhole, from the top of the shoulder to the armpit, and never covers the lapel.
  // `whole`: one whose beginning is hidden by something else keeps its whole length.
  const top = sleeve && sleeve !== 'whole' && f.shoulder(fill, points[0], outer, [...outer, ...[...armpit].reverse()]); if (top) { outer = [...top, ...outer.slice(1)]; armpit = [[armpit[1][0], armpit[1][1], 1], ...armpit.slice(2)]; }
  const s = f.shape(top ? [...outer, ...(outer.at(-1)[0] === a.at(-1)[0] && outer.at(-1)[1] === a.at(-1)[1] ? hem : [...hem].reverse()), ...[...armpit].reverse()] : [...a, ...hem, ...[...b].reverse()], fill, { sw: sleeve ? 0 : .62 });
  if (pattern) pattern(s);
  const mid = points.map(([x, y, w], i) => [x + (left[i][0] - x) * k, y + (left[i][1] - y) * k]), out = points.map(([x, y], i) => [x + (left[i][0] - x) * 1.7, y + (left[i][1] - y) * 1.7]);
  f.shade(s, [...out, ...mid.reverse()], { tone, gap, op, sw: sleeve ? 0 : .62 });
  if (sleeve) { if (top && !pattern) { const p = outer[0], q = armpit[0]; f.line([p, [(p[0] + q[0]) * .47, (p[1] + q[1]) / 2], q], { sw: .4, op: .75 }); } f.line(outer, { sw: .62 }).line(top || sleeve === 'forearm' ? armpit : armpit.slice(1), { sw: .62 }).line([a.at(-1), ...hem, b.at(-1)], { sw: .62 }); }
  return s;
}
/** The round opening of a sleeve, seen a little aslant: `end` is how much the forearm goes away from us (more than nothing) or
 *  comes from behind (less), the third part of its direction. */
function rim(points, end) {
  if (!end) return []; const [x, y, w] = points.at(-1), [u, v] = points.at(-2), l = Math.hypot(x - u, y - v) || 1, dx = (x - u) / l, dy = (y - v) / l, k = Math.max(-.62, Math.min(.62, end)) * w * .96;
  return [-.62, 0, .62].map(t => [x + dy * t * w * 1 + dx * k * Math.sqrt(1 - t * t), y - dx * t * w + dy * k * Math.sqrt(1 - t * t)]);
}
/** An arm that bends: the sleeve down to the elbow, then the forearm over it. The two share the elbow, a circle. */
export function bent(f, upper, [ex, ey, r], fore, cloth, { tone = .24, gap = 1.6, end = 0 } = {}) {
  tube(f, [...upper, [ex, ey, r]], cloth, { sleeve: true, tone, gap }); return forearm(f, [ex, ey, r], fore, cloth, { tone, gap, end });
}
/** The forearm alone, round at the elbow. */
export function forearm(f, [ex, ey, r], fore, cloth, { tone = .24, gap = 1.6, end = 0, low = false } = {}) {
  const points = [[ex, ey, r], ...fore], [a, b] = edges(points), l = Math.hypot(fore[0][0] - ex, fore[0][1] - ey), dx = (fore[0][0] - ex) / l * r, dy = (fore[0][1] - ey) / l * r, k = Math.SQRT1_2, round = p => p.slice(0, 2);
  const s = f.shape([round(a[0]), ...a.slice(1), ...rim(points, end), ...[...b].reverse().slice(0, -1), round(b[0]), [ex + (dy - dx) * k, ey - (dx + dy) * k], [ex - dx, ey - dy], [ex - (dx + dy) * k, ey + (dx - dy) * k]], cloth);
  const side = ((low ? a[1][1] < b[1][1] : a[1][0] + a[1][1] * .4 < b[1][0] + b[1][1] * .4) ? a : b).map(round), mid = points.map(([x, y], i) => [x + (side[i][0] - x) * .1, y + (side[i][1] - y) * .1]), out = points.map(([x, y], i) => [x + (side[i][0] - x) * 1.7, y + (side[i][1] - y) * 1.7]);
  const e = [ex - dx * 1.6, ey - dy * 1.6]; f.shade(s, [...out, ...mid.reverse(), e], { tone, gap, op: .45 }); return s;
}
/** A limb with a round end where it starts, the shoulder or the elbow, and a square one where it stops; the left
 *  side of it, or the lower one, is in shade. `pattern` draws the cloth on it. `set`: the sleeve of a coat, sewn into
 *  the shoulder. It gives the line of the shoulder, from the seam outwards, that goes on without a break along the arm. */
export function limb(f, points, fill, { tone = .22, gap = 1.5, op = .42, pattern, round = .8, set } = {}) {
  const [a, b] = edges(points), [[x, y, w], [u, v]] = points, l = Math.hypot(x - u, y - v) || 1, plain = q => q.map(([p, r], i) => i ? [p, r, ...(i === q.length - 1 ? [1] : [])] : [p, r]);
  const tip = [x + (x - u) / l * w * round, y + (y - v) / l * w * round], sw = set ? 0 : .62, [outer, armpit] = x < 0 ? [b, a] : [a, b], s = f.shape(set ? [...set, ...plain(outer).slice(1), ...plain(armpit).reverse()] : [tip, ...plain(a), ...plain(b).reverse()], fill, { sw }), left = points.at(-1)[1] < y !== !!f.swapped ? b : a;
  if (pattern) f.inside(s, () => pattern(points), { sw });
  const out = points.map(([p, r], i) => [p + (left[i][0] - p) * 2.2, r + (left[i][1] - r) * 2.2]), mid = points.map(([p, r], i) => [p + (left[i][0] - p) * .1, r + (left[i][1] - r) * .1]); out[0][1] += w; mid[0][1] += w;
  f.shade(s, [...out, ...mid.reverse()], { tone, gap, op, sw });
  if (set) f.line([...set, ...plain(outer).slice(1)], { sw: .62 }).line(plain(armpit).slice(1), { sw: .62 }).line([a.at(-1), b.at(-1)], { sw: .62 });
  return s;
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
/** Standing collar and tie; origin at the neck. `shirt` is what shows of the shirt, a shape already drawn: the tie goes down in it, and ends where the waistcoat or the coat closes over it. */
export function collar(f, x, y, tie, shirt) {
  f.inside(shirt, () => f.put({ x, y }, () => {
    const s = f.shape([[-.8, -5, 1], [2.8, -5, 1], [3.3, -10], [4.4, -18], [5.2, -40, 1], [-3.6, -40, 1], [-2.5, -18], [-1.3, -10]], tie, { sw: .5 }); f.shade(s, [[-6, -4], [-.4, -6], [-.3, -18], [-1, -42], [-8, -42]], { op: 0, tone: .24, sw: .5 }); f.line([[1.4, -7.6], [2.2, -12.4]], { sw: .36 }); f.dot(1.2, -14, .7, GOLD, .3);
  }), { sw: .5 });
  f.put({ x, y }, () => {
    f.shape([[-5, 1.8], [-5.8, -3.6], [-1.6, -7.4], [1.4, -5.4], [5, -6.6], [4.2, -.2], [1.8, -2.4], [-1.8, -1.4]], LINEN, { sw: .5 });
    f.shape([[-1.5, -3.6], [2.7, -3.6], [3, -5.4], [2.3, -8.6], [-.3, -8.6], [-1.6, -5.6]], tie, { sw: .5 });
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
