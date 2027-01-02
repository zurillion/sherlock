// The three firearms of the two bad endings, from the side, the barrel to the right. Centimetres, to measure: the sources are in
// ACCURATEZZA-STORICA.md. The origin is on the butt, where it lies in the palm between the middle finger and the ring one.
import { INK } from './kit.mjs';

const BLUED = { steel: '#39414f', deep: '#262b36', light: '#8f9db3' }, NICKEL = { steel: '#c3c7cb', deep: '#8f959d', light: '#fbfbf6' }, WALNUT = '#7d4a29', IVORY = '#f0e6ca';
/** The side away from the light: below. */
const low = (f, s, points, sw = .42) => f.shade(s, points, { op: 0, tone: .26, sw });
const chequers = (f, s, sw = .42) => f.inside(s, () => { f.hatch(s, { angle: 32, gap: .95, sw: .16, op: .75 }); f.hatch(s, { angle: 100, gap: .95, sw: .16, op: .75 }); }, { sw });
const guard = (f, line, { steel }) => f.line(line, { sw: 1.15 }).line(line, { sw: .55, stroke: steel });

/** Lestrade's: a Webley «Metropolitan Police» in .450, six shots in a solid frame, the barrel cut to two inches and a half to be carried; 19 cm in all. */
export function webley(f) {
  const m = BLUED; f.dot(-4.5, -9, 1, 'none', .75); f.dot(-4.5, -9, 1, 'none', .2);
  guard(f, [[1.2, 1.4], [1.7, -.9], [3.3, -1.7], [4.9, -.9], [5.7, 2.4]], m); f.line([[3.2, 2.6], [3.5, 1.2], [3, .1]], { sw: .75 });
  const butt = f.shape([[-1.9, 4.8], [-2.5, 2.4], [-2.9, -.6], [-4, -3.8], [-5.9, -6.9], [-5, -8.4], [-2.7, -8.8], [-1.6, -7.2], [-1, -4.2], [.1, -1.2], [1.5, 1.6], [1.7, 3.6]], WALNUT, { sw: .42 }); chequers(f, butt); low(f, butt, [[-4, -1], [-2, -1.6], [-3.2, -6], [-4.6, -7.6], [-2, -9.4], [-7, -9]]);
  const rod = f.shape([[6.4, 4.6], [10.2, 4.6], [10.7, 4.1], [10.2, 3.6], [6.4, 3.6]], m.steel, { sw: .36 }); void rod;
  const barrel = f.shape([[6.6, 7.8, 1], [13.2, 7.6, 1], [13.2, 5.4, 1], [6.6, 5, 1]], m.steel, { sw: .42 }); low(f, barrel, [[6, 6], [14, 6.2], [14, 4], [6, 4]]); f.line([[7, 7.2], [12.8, 7.05]], { sw: .26, stroke: m.light }); f.shape([[11.7, 7.6, 1], [12.1, 8.5], [12.9, 7.6, 1]], m.deep, { sw: .3 });
  f.shape([[-1.2, 6.3], [-2.9, 7.3], [-3.3, 8.3], [-2, 8.5], [-.8, 8.5], [.7, 7.4], [.6, 5.6]], m.steel, { sw: .38 });
  const frame = f.shape([[-1.9, 4.8], [-1.1, 6.5], [.9, 7.8], [1.7, 8.4], [6.9, 8.3, 1], [6.9, 2.6, 1], [5.4, 2], [1.7, 1.8], [1.4, 3.4], [-.4, 4.4]], m.steel, { sw: .42 }); low(f, frame, [[-2, 5], [.8, 4.4], [2, 3], [8, 3.2], [8, 1], [-2, 1]]);
  const drum = f.shape([[2.3, 7.7, 1], [6.1, 7.7, 1], [6.3, 5.6], [6.1, 3.2, 1], [2.3, 3.2, 1], [2.1, 5.4]], m.deep, { sw: .42 }); f.lines([[[3.4, 6.7], [6.1, 6.7]], [[3.4, 5.4], [6.2, 5.4]], [[3.4, 4.2], [6.1, 4.2]]], { sw: .62, stroke: m.steel }); f.line([[2.6, 7.2], [5.9, 7.2]], { sw: .26, stroke: m.light }); void drum;
  f.dot(.2, 5.6, .3, m.light, .16); f.line([[2, 8], [6.6, 7.95]], { sw: .22, stroke: m.light });
}
/** Basil's: a «British Bull Dog», five shots, made for the pocket of a coat; nickelled, with the ivory that cost more, and a butt like the head of a bird. 15 cm. */
export function bulldog(f) {
  const m = NICKEL;
  guard(f, [[1.1, 1], [1.5, -1.1], [3, -1.8], [4.5, -1], [5.2, 1.8]], m); f.line([[2.9, 2], [3.2, .8], [2.7, -.2]], { sw: .7 });
  const butt = f.shape([[-1.5, 3.9], [-2, 1.8], [-2.5, -.8], [-3.5, -3.4], [-4.3, -5.4], [-3.4, -6.9], [-1.6, -6.9], [-.7, -5.2], [-.5, -3], [.3, -.8], [1.3, 1.2], [1.5, 2.8]], IVORY, { sw: .42 }); low(f, butt, [[-3.4, -1], [-1.8, -2], [-2.8, -5.4], [-1.2, -6.4], [-1, -8], [-6, -7]]); f.dot(-1, -1.6, .34, '#b9a672', .16);
  const barrel = f.shape([[5.8, 6.7, 1], [11.4, 6.4, 1], [11.4, 4.3, 1], [5.8, 3.9, 1]], m.steel, { sw: .42 }); low(f, barrel, [[5, 5], [12, 5.1], [12, 3], [5, 3]]); f.line([[6.4, 6.1], [11, 5.9]], { sw: .3, stroke: m.light }); f.shape([[10.2, 6.4, 1], [10.6, 7.2], [11.1, 6.4, 1]], m.deep, { sw: .28 });
  f.shape([[-.9, 5.2], [-2.5, 6.1], [-2.8, 7], [-1.6, 7.2], [-.5, 7.2], [.8, 6.3], [.7, 4.6]], m.steel, { sw: .36 });
  const frame = f.shape([[-1.5, 3.9], [-.8, 5.4], [.9, 6.6], [1.6, 7.1], [6.1, 7, 1], [6.1, 2, 1], [4.8, 1.4], [1.5, 1.2], [1.2, 2.6], [-.3, 3.5]], m.steel, { sw: .42 }); low(f, frame, [[-2, 4], [.8, 3.4], [2, 2.3], [7, 2.5], [7, 0], [-2, 0]]);
  const drum = f.shape([[2, 6.5, 1], [5.4, 6.5, 1], [5.6, 4.6], [5.4, 2.6, 1], [2, 2.6, 1], [1.8, 4.5]], m.steel, { sw: .42 }); low(f, drum, [[1, 4], [6, 4], [6, 2], [1, 2]]); f.line([[2.3, 5.8], [5.2, 5.8]], { sw: .34, stroke: m.light }); for (const y of [5, 3.6]) f.dot(2.7, y, .26, INK);
}
/** The Major's: the pistol of Charles Lancaster with four barrels in a block, two over two, and no hammer to be seen: what an officer bought for India, or whoever wished to be taken for one. 27 cm. */
export function lancaster(f) {
  const m = BLUED; f.dot(-5.2, -9.6, 1.05, 'none', .8); f.dot(-5.2, -9.6, 1.05, 'none', .2);
  guard(f, [[.9, 1], [1.3, -1.3], [3.1, -2.1], [4.9, -1.2], [5.6, 2.2]], m); f.line([[3, 2.2], [3.4, .8], [2.8, -.5]], { sw: .8 });
  const butt = f.shape([[-2.2, 5], [-2.7, 2.4], [-3, -.6], [-4.2, -4], [-6.6, -7.3], [-5.8, -9], [-3.3, -9.5], [-2, -7.8], [-1.1, -4.4], [0, -1.4], [1.3, 1.2], [1.6, 3.4]], WALNUT, { sw: .44 }); chequers(f, butt, .44); low(f, butt, [[-4, -1], [-2, -1.6], [-3.4, -6.4], [-5, -8], [-2, -10], [-8, -9]], .44);
  const block = f.shape([[5.2, 7.9, 1], [20.9, 7.6, 1], [20.9, 3.3, 1], [5.2, 2.9, 1]], m.steel, { sw: .44 }); low(f, block, [[5, 4.5], [21, 4.5], [22, 2], [5, 2]]); f.line([[5.4, 5.4], [20.9, 5.4]], { sw: .5 }).line([[5.8, 7.2], [20.4, 6.95]], { sw: .28, stroke: m.light }).line([[5.8, 4.75], [20.4, 4.7]], { sw: .24, stroke: m.light }); f.shape([[19.2, 7.6, 1], [19.7, 8.5], [20.4, 7.6, 1]], m.deep, { sw: .3 });
  const frame = f.shape([[-2.2, 5], [-1.6, 7], [.6, 8.2], [4.4, 8.7], [6.2, 8.2], [6.4, 6], [6.4, 2.2], [4.6, 1.5], [1.6, 1.3], [1.2, 3], [-.6, 4.4]], m.steel, { sw: .44 }); low(f, frame, [[-2, 5], [.8, 4.2], [2, 2.8], [7, 3], [7, 0], [-2, 0]], .44);
  f.shape([[-.4, 7.7], [1.4, 9.1], [4.4, 9.1], [4.8, 8.5], [2, 8.3]], m.deep, { sw: .36 }); f.dot(5.3, 3, .5, m.deep, .26); f.line([[-1.2, 6.5], [1.2, 7.5], [4.4, 7.9]], { sw: .24, stroke: m.light }); f.lines([[[.6, 6], [2.4, 6.4], [4.2, 5.6]], [[1, 4.6], [2.6, 5.2], [4, 4.4]]], { sw: .2, stroke: m.light, op: .9 });
}

const RAKE = -20;
/** A hand that holds one of them. `at`: where its origin goes; `aim`: where the barrel points, in degrees from the right, upwards; `far`: it is the hand beyond the
 *  body, whose palm one sees, and the ends of the fingers; of the near one, the back. The forefinger is on the guard, straight: who has fired keeps it there.
 *  For `reach` and `folded`: the rest of what they want is in `look`. */
export function holding(gun, { at, aim = 0, far = false, ...look }) {
  const t = (aim + RAKE) * Math.PI / 180, [c, s] = [Math.cos(t), Math.sin(t)], palm = [0, 7.6, -2.5];
  return { side: far ? 'left' : 'right', on: [at, palm], point: [c, s, far ? .1 : .16], back: far ? [-s * .2, c * .2, -1] : [-s * .1 - c * .1, c * .1 - s * .1, 1], wraps: true, pose: 'rod',
    bend: [[26, 34, 16], [58, 92, 46], [62, 94, 46], [66, 94, 46]], lean: [21, 0, -1, -3], thumb: far ? [[.56, .6, -.6], [.34, .8, -.55], [.14, .96, -.3]] : [[.5, .7, -.6], [.3, .86, -.5], [.1, .95, -.3]],
    ...look, hold: [{ at: palm, draw: f => f.put({ x: at[0], y: at[1], turn: aim }, () => gun(f)) }] };
}
