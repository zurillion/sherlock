// What the bodies share: colours, limbs, hands, shoes, neck and cloth.
import { INK } from './kit.mjs';
import { edges } from './figure.mjs';

export const SKIN = '#e9bd94', RUDDY = '#e6b08a', LINEN = '#f3ead6', GOLD = '#d8b04c', BLACK = '#1b181f';
export const GOWN = '#6f7f96', QUILT = '#27305a', CLOTH = '#3a3440', CAPE = '#a58a5e', TWEED = '#8a5e3a', MUSTARD = '#c39a3d', NAVY = '#2b3654', SILK = '#274b86', ULSTER = '#6f6148', DUST = '#c3ad87', SERGE = '#3b3b46', SALLOW = '#dfb583';

/** A sleeve, a trouser leg: the left side of it in shade. A sleeve grows out of the
 *  shoulder without a seam: its inner edge is drawn only from the armpit down. */
export function tube(f, points, fill, { tone = .24, gap = 1.6, op = .45, k = .1, sleeve = false, pattern } = {}) {
  const [a, b] = edges(points), s = f.shape([...a, ...[...b].reverse()], fill, { sw: sleeve ? 0 : .62 }), down = points.at(-1)[1] < points[0][1], left = down ? b : a;
  if (pattern) pattern(s);
  const mid = points.map(([x, y, w], i) => [x + (left[i][0] - x) * k, y + (left[i][1] - y) * k]), out = points.map(([x, y], i) => [x + (left[i][0] - x) * 1.7, y + (left[i][1] - y) * 1.7]);
  f.shade(s, [...out, ...mid.reverse()], { tone, gap, op, sw: sleeve ? 0 : .62 });
  if (sleeve) { const [outer, armpit] = points[0][0] < 0 ? [b, a] : [a, b]; f.line(outer, { sw: .62 }).line(armpit.slice(1), { sw: .62 }).line([a.at(-1), b.at(-1)], { sw: .62 }); }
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
