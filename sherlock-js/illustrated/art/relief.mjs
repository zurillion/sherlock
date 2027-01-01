// What the game says and does not show, at the gate of Mrs Jones on Monday: the Major strikes the policeman from
// behind, and Chief Constable Straker brings him round. Two people in one drawing, because one holds the other.
// Centimetres, y upwards, the origin on the ground in the middle of the man who lies there.
import { FLUSH, SHEEN, strakerTunic } from './bodies.mjs';
import { elevenRaised, elevenStanding, elevenStruck } from './constables.mjs';
import { BUILD, SHIRT, hand, reach } from './hands.mjs';
import { strakerHead } from './heads.mjs';
import { INK } from './kit.mjs';
import { NAVY, tube } from './parts.mjs';
import { majorRaising, majorStriking } from './suspects.mjs';

/** A flask for brandy, of glass in leather, with its cup of pewter: the origin in the middle of what the hand closes on, the neck upwards. */
const flask = f => {
  const b = f.shape([[-3.6, -8.6, 1], [-3.9, 4.6], [-3, 7.2], [-1.5, 8.4, 1], [-1.4, 12, 1], [1.4, 12, 1], [1.5, 8.4, 1], [3, 7.2], [3.9, 4.6], [3.6, -8.6, 1]], '#6a3b22', { sw: .55 });
  f.inside(b, () => { f.shape([[-5, -10], [5, -10], [5, -5.4, 1], [-5, -5.4, 1]], '#c9c6ba', { sw: .45 }); f.shape([[-5, 14], [5, 14], [5, 6.4, 1], [-5, 6.4, 1]], '#c9c6ba', { sw: .45 }); f.line([[-2.2, 5], [-2.3, -4]], { sw: .7, stroke: '#a9683f' }); f.line([[-2.1, -6.4], [-2.1, -8]], { sw: .7, stroke: '#f6f4ec' }); });
};
/** A leg on its knee, which is at (x, y): the boot with its toes on the ground, the shin, and the thigh that goes up under the tunic. */
function kneeling(f, x, y, tone = .3) {
  const b = f.shape([[x - 41, y + 9], [x - 49, y + 8.4], [x - 53.4, y + 3], [x - 54.6, y - 4], [x - 50, y - 6.4, 1], [x - 43.6, y - 5.4], [x - 39, y - 2]], '#1b181d'); f.shade(b, [[x - 58, y], [x - 46, y], [x - 36, y + 3], [x - 36, y - 9], [x - 58, y - 9]], { op: 0, tone: .3 });
  tube(f, [[x - 4, y + 2.6, 8.4], [x - 20, y + 2.4, 8], [x - 42, y + 2.6, 6.4]], '#20263c', { tone });
  const k = f.shape([[x - 18, y + 38], [x - 16.6, y + 24], [x - 13, y + 6], [x - 8, y - 4.6], [x + 2, y - 6], [x + 9, y - 2], [x + 10.4, y + 7], [x + 8, y + 22], [x + 7, y + 42]], '#20263c'); f.shade(k, [[x - 30, y + 48], [x - 11, y + 46], [x - 8, y + 20], [x - 2, y + 2], [x + 2, y - 9], [x - 24, y - 9]], { tone });
  f.lines([[[x - 7, y + 12], [x, y + 9.4], [x + 6, y + 10.6]], [[x - 9, y + 17], [x - 2, y + 15.6]]], { sw: .45, stroke: SHEEN, op: .7 });
}
/** Down on both knees behind him, one arm under his shoulders, the brandy at his lips. */
export function revived(f) {
  // His trunk bends from the hips; `on` tells where a point of his tunic goes.
  const TRUNK = { x: -119, y: -35.5, turn: -14 }, t = TRUNK.turn * Math.PI / 180, on = (x, y) => [TRUNK.x + x * Math.cos(t) - y * Math.sin(t), TRUNK.y + x * Math.sin(t) + y * Math.cos(t)];
  const arm = { build: BUILD.straker, skin: FLUSH, cuff: SHIRT }, far = { ...arm, side: 'left', at: [-57, 27], elbow: [-80, 60, -14], point: [.3, .94, -.1], back: [.1, .1, .98], pose: 'rest' };
  elevenRaised(f, () => {
    // Turned as his trunk is: the thighs come down and a little forward, the two knees side by side on the ground, the shins go back from there.
    kneeling(f, -80, 14, .4); kneeling(f, -103, 8);
    tube(f, [[...on(11, 137), 6], [...on(19, 122), 7], [-80, 62, 7.4], [-58, 29, 5.6]], NAVY, { tone: .3, sleeve: true });
    f.put(TRUNK, () => strakerTunic(f, { nod: true })); const [x, y] = on(1, 148.4); f.put({ x, y, turn: -44 }, () => strakerHead(f));
  }, () => {
    // The near hand is closed round the flask, the thumb towards the neck: the palm is on our side, and one sees the four fingers that go round it.
    hand(f, far); const elbow = [-103, 73], lips = [-54.7, 51.5], tip = 24 * Math.PI / 180, flaskAt = [lips[0] + Math.sin(tip) * 12, lips[1] + Math.cos(tip) * 12], HOLD = [.4, 7.6, -5];
    reach(f, { ...arm, side: 'right', on: [flaskAt, HOLD], elbow: [...elbow, 4], point: [Math.cos(tip), -Math.sin(tip), .1], back: [.1, .1, -.98], pose: 'grip', bend: [[42, 66, 52], [46, 70, 52], [49, 72, 52], [53, 72, 50]], lean: [3, 1, -1, -3], thumb: [[.62, .5, -.6], [.5, .5, -.72], [.1, .5, -.86]], hold: [{ at: HOLD, over: -1.6, draw: f => f.put({ x: flaskAt[0], y: flaskAt[1], turn: 180 - tip * 180 / Math.PI }, () => flask(f)) }] }, (end, z) => tube(f, [[...on(-16.4, 140.8), 6.4], [...on(-24, 124), 8.4], [...elbow, 7.8], ...end], NAVY, { tone: .34, sleeve: true, end: z }), { w: 6.4 });
  });
}

const star = (f, [x, y], n, r0, r1, fill, sw, turn = 0) => f.shape(Array.from({ length: 2 * n }, (_, i) => { const t = i * Math.PI / n + turn, r = i % 2 ? r0 : n > 5 ? r1 * (1 + .18 * Math.sin(i * 2.3)) : r1; return [x + Math.cos(t) * r, y + Math.sin(t) * r, 1]; }), fill, { sw });
/** How far from each other their feet are: an arm, a stick and a step. */
export const APART = 132;
/** Ink that grows from nothing along an arc and ends full: the way that something has come. Round `c`, `r` from it, from the angle `a` to `b`, in degrees. */
const swoosh = (f, [x, y], r, a, b, w, fill, op) => { const at = (t, q) => { const g = (a + (b - a) * t) * Math.PI / 180; return [x + Math.cos(g) * q, y + Math.sin(g) * q]; }, l = Array.from({ length: 9 }, (_, i) => i / 8); f.shape([...l.map(t => at(t, r + w * t / 2)), ...[...l].reverse().map(t => at(t, r - w * t / 2))].map((p, i) => i === 0 || i === 8 || i === 9 || i === 17 ? [...p, 1] : p), fill, { sw: 0, op }); };
/** The Major behind the policeman, who hears nothing: the stick in the air, and then, with a leap, on the helmet, with the burst and the
 *  lines of the comics: where the knob has passed, and where his feet have left the ground. */
export function struck(f, down = true) {
  const at = [30, 205], x = 50 - APART, lift = 15;
  if (down) {
    const c = [x - 2, 146 + lift], r = Math.hypot(at[0] + 5 - c[0], at[1] + 3 - c[1]), now = Math.atan2(at[1] + 3 - c[1], at[0] + 5 - c[0]) * 180 / Math.PI;
    f.shape([...Array.from({ length: 9 }, (_, i) => { const g = (now + 74 - i * 7.9) * Math.PI / 180; return [c[0] + Math.cos(g) * (r + 5), c[1] + Math.sin(g) * (r + 5)]; }), ...Array.from({ length: 9 }, (_, i) => { const g = (now + 10.8 + i * 7.9) * Math.PI / 180, q = r - 30 + 34 * (i / 8) ** 1.5; return [c[0] + Math.cos(g) * q, c[1] + Math.sin(g) * q]; })], '#fff3c4', { sw: 0, op: .5 });
    for (const [q, a, w] of [[6, 80, 1.5], [-5, 70, 1.3], [-16, 56, 1.1], [-27, 42, .9]]) swoosh(f, c, r + q, now + a, now + 9, w, INK, .85);
    star(f, at, 11, 16, 29, '#f0b93a', .7, .2); star(f, at, 11, 10, 18, '#fff3c4', .45, .34);
  }
  f.put({ x, y: down ? lift : 0 }, () => down ? majorStriking(f, { aim: [at[0] - x, at[1]], lift }) : majorRaising(f));
  f.put({ x: 50 }, () => down ? elevenStruck(f) : elevenStanding(f)); if (!down) return;
  for (const [x, y, r, t] of [[68, 208, 4.6, .3], [78, 195, 3.6, .7], [77, 214, 3, .1]]) star(f, [x, y], 5, r * .42, r, '#f0b93a', .45, t);
  leap(f, x);
}
/** What the leap leaves behind: the dust where he took off, and the air under his soles. */
function leap(f, x) {
  for (const [a, b, c, w] of [[[-66, 6], [-58, 14], [-46, 23], 2], [[-54, 3], [-45, 11], [-33, 18], 2.1], [[-34, 2], [-27, 8], [-18, 13], 1.7], [[6, 6], [13, 15], [23, 25], 2], [[20, 5], [26, 13], [34, 21], 1.7]]) { const p = [a, b, c].map(([u, v]) => [x + u, v]), n = (q, k) => [q[0] - .6 * k, q[1] + .8 * k]; f.shape([[...p[0], 1], n(p[1], w * .4), [...n(p[2], w / 2), 1], [...n(p[2], -w / 2), 1], n(p[1], -w * .4)], '#fff3c4', { sw: .42 }); }
  // A cloud is one line round many balls.
  const cloud = l => { for (const [u, v, q] of l) f.dot(x + u, v, q, '#e9dbb6', .9); for (const [u, v, q] of l) f.dot(x + u, v, q - .2, '#e9dbb6'); };
  cloud([[-84, 2.6, 2.6], [-79.6, 4, 3.8], [-73.4, 5.4, 5], [-66.6, 3.8, 4], [-61.6, 2.2, 2.6]]); cloud([[-91, 6.4, 1.5], [-88.8, 7.2, 1.9]]); cloud([[-67, 12.6, 1.8], [-64, 14, 2.3], [-60.8, 13.4, 1.7]]);
  f.lines([[[-76.6, 4.4], [-74.6, 7.4], [-71.4, 7]], [[-68, 3.4], [-66, 5.2], [-64, 4.4]]].map(l => l.map(([u, v]) => [x + u, v])), { sw: .4, op: .7 });
}
