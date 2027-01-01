// The woman who says she is Tricia Fender, and is Mrs Jones: about thirty-three, fair hair in large
// waves, a red mouth. The real Tricia is only the body on the sofa of the library: the same hair, the
// same build. Centimetres, feet at the origin; the head has its origin at the chin, like the others.
import { INK } from './kit.mjs';
import { VIEW, band, hand, ring, BUILD, knob } from './hands.mjs';

const FAIR = '#f3cfb0', BLUSH = '#dd7f6e', LIPS = '#b52f33', GOLDEN = '#e6bb4e', LIGHT = '#f8e59c', HONEY = '#b98330', ROOT = '#6d4312', DARK = '#1a0f1c', PEARL = '#f6efe2', PALE = '#e6ccb8', MAUVE = '#7c7390';

/** The hair of the back, pinned low and coming out of its pins in large waves; it goes behind the neck. */
export function triciaWaves(f) {
  const s = f.shape([[-5, 17], [-10.4, 16.4], [-14.2, 12.4], [-15, 7.6], [-14, 4], [-16.8, 1.4, 1], [-13.6, 1.5], [-15, -2.4, 1], [-11.4, -1], [-10.8, -4.6, 1], [-7.6, -2], [-4.8, -3.4, 1], [-3, 1.4], [-2.8, 8]], GOLDEN);
  f.inside(s, () => {
    f.shape([[-4.6, 13], [-7, 7], [-6.4, 1], [-7.4, -5], [-1, -5], [-1, 13]], ROOT, { sw: 0, op: .55 }); f.shape([[-12.6, 9], [-10.4, 4], [-11.6, -1], [-9.4, -3], [-8.4, 3], [-9.8, 9]], HONEY, { sw: 0, op: .6 });
    f.lines([[[-6, 14], [-10.6, 12], [-12.4, 7.4], [-11.8, 3], [-14.6, 1.6]], [[-5.6, 12], [-9.2, 9.4], [-10.2, 5], [-10.4, 1.4], [-13.4, -1.4]], [[-5.6, 9.6], [-7.6, 6], [-8, 1.6], [-10, -3.4]], [[-4.8, 7], [-5.8, 2], [-5.6, -2.4]]], { sw: .34, stroke: ROOT });
    f.lines([[[-7.4, 15], [-12, 12.4], [-13.6, 7.6]], [[-6.8, 11.8], [-9.6, 7.4], [-9.6, 4.4]], [[-12.6, 4.4], [-13, 2.8]]], { sw: .75, stroke: LIGHT });
  });
}
/** The same hair by day, as they wore it about 1890: a large soft knot on the back of the head, and the ends that come out of it. */
export function triciaKnot(f) {
  // Two locks that got away from the pins: they come from behind the knot and end in a point.
  for (const [o, l] of [[[[-12.6, 8], [-12.3, 4.6], [-10.7, 2.4], [-11.3, -.8, 1], [-9, 1.6], [-9.7, 4.4], [-9.2, 8]], [[-11, 6], [-10.8, 4.2], [-9.9, 2.2]]], [[[-8.2, 9], [-8.1, 5.2], [-6.9, 3.4], [-7.6, .6, 1], [-5.4, 2.8], [-5.9, 5.2], [-5, 9]], [[-7, 7], [-7, 5], [-6.2, 3.2]]]]) { f.shape(o, GOLDEN, { sw: .5 }); f.line(l, { sw: .3, stroke: ROOT }); }
  const s = f.shape([[-7, 18.4], [-11.6, 19.4], [-16, 17], [-18, 12.4], [-16.8, 7.6], [-13, 5], [-8.6, 5.4], [-5.4, 8.4], [-5, 13]], GOLDEN);
  f.inside(s, () => {
    f.shape([[-6, 19], [-8.4, 14], [-7.8, 8.6], [-9.6, 4], [-3, 4], [-3, 19]], ROOT, { sw: 0, op: .5 }); f.shape([[-14.6, 6.4], [-11.4, 8.4], [-9.4, 12], [-8, 8], [-9.8, 4], [-14, 4]], HONEY, { sw: 0, op: .65 });
    f.lines([[[-7.6, 17.4], [-11.8, 17.6], [-15.4, 14.6], [-15.4, 10], [-12.2, 7.6], [-9, 9], [-8.8, 12.2], [-11.2, 13.6], [-12.8, 11.8]], [[-8, 18.6], [-13, 18.4], [-16.8, 14.8], [-16.6, 9.4], [-13, 6.2]], [[-8.2, 15.8], [-11.8, 15.8], [-13.9, 13], [-13.6, 10.6]]], { sw: .34, stroke: ROOT }); f.lines([[[-9, 18], [-13.4, 17.4], [-16, 13.6]], [[-9.4, 15], [-12, 14.6], [-13.2, 12.4]], [[-15.6, 8.6], [-13.4, 6.9], [-11, 6.8]]], { sw: .8, stroke: LIGHT });
  });
}
/** A short nose with a round tip, seen nearly from the front. */
function nose(f) {
  f.shape([[2.7, 7.5], [3.5, 8.6], [4.7, 8.4], [5.3, 7.4], [4.7, 6.6], [3.7, 6.35], [2.8, 6.7]], BLUSH, { sw: 0, op: .34 }); f.shape([[2.6, 6.6], [3.8, 6.2], [5, 6.6], [4.5, 5.8], [3.5, 5.7]], '#8e4a55', { sw: 0, op: .18 });
  f.line([[4.35, 9.7], [4.65, 8.8], [4.7, 8.3]], { sw: .24, op: .55 }).line([[2.75, 7.7], [2.4, 7.15], [2.65, 6.65], [3.15, 6.65]], { sw: .3 }).line([[3.15, 6.65], [3.8, 6.28], [4.45, 6.62]], { sw: .36 }).line([[4.45, 6.62], [4.95, 6.72], [5.25, 7.2]], { sw: .3 });
  f.shape([[2.8, 6.88], [3.15, 6.98], [3.25, 6.74], [3, 6.62]], INK, { sw: 0 }).d; f.shape([[4.4, 6.78], [4.7, 6.92], [4.85, 6.78], [4.6, 6.66]], INK, { sw: 0 }).d; f.line([[3.65, 7.8], [4.1, 7.65]], { sw: .36, stroke: '#ffe9d6' });
}
/** A wide oval face with a round chin, large blue eyes with dark lashes under high brows, a full red mouth that nearly smiles.
 *  The hair is parted on the side and crosses the forehead in one wave. `undone`: when she is found out, and has cried. */
export function triciaHead(f, { loose = false, undone = false } = {}) {
  // The hair and the ear go round a head that is wider than the first one that was drawn.
  const M = ([x, y, ...e]) => [x > 1 ? x + 1.35 * Math.min(1, (x - 1) / 6) : x - .8 * Math.min(1, (1 - x) / 5), y, ...e];
  const h = { shape: (p, ...a) => f.shape(p.map(M), ...a), line: (p, ...a) => f.line(p.map(M), ...a), lines: (l, ...a) => f.lines(l.map(p => p.map(M)), ...a), dot: (x, y, ...a) => f.dot(...M([x, y]), ...a) };
  const skin = f.shape([[-6.1, 9], [-6.6, 14], [-4.8, 19.4], [.4, 23], [5.6, 21], [8.4, 17.6], [8.7, 14.2], [8.3, 12.2], [8.85, 9.7], [8.45, 6.4], [7.3, 3.3], [5.6, 1.05], [3.2, .15], [.8, .55], [-2.4, 2.3], [-5.1, 5.2]], FAIR, { sw: .55 });
  f.inside(skin, () => { h.shape([[-9, 20], [-4.2, 18], [-3.7, 11], [-2.6, 6.2], [.2, 2.2], [1.8, -1], [-7, -2]], '#8e4a55', { sw: 0, op: .22 }); h.shape([[-3.6, 8.8], [-.8, 8.5], [1, 8.4], [-.4, 6.6], [-2.8, 6]], BLUSH, { sw: 0, op: .3 }); h.shape([[6, 8.6], [7.4, 8.8], [7.6, 6.6], [6.2, 6.6]], BLUSH, { sw: 0, op: .28 }); }, { sw: .55 });
  for (const [[x, w], k, out] of [[[-.45, 2.2], 1.12, -1], [[5.75, 1.78], 1.06, 1]]) {
    const y = 11.35, P = (t, v) => [x + out * w * t, y + v * k];
    f.shape([P(1.5, .7), P(.9, 1.9), P(-.2, 2.2), P(-1.1, 1.1), P(-1, 0), P(1, -.1)], '#7d6f8c', { sw: 0, op: .34 });
    const eye = [[...P(1, .1), 1], P(.5, .98), P(-.3, 1.05), [...P(-1, -.35), 1], P(-.4, -.95), P(.45, -.85)]; f.shape(eye, '#fffaf0', { sw: .16 });
    const e = f.shape(eye, 'none', { sw: 0 }); f.inside(e, () => f.dot(x + .26, y + .12, 1.1 * k, '#5580a0', .18).dot(x + .3, y + .12, .5 * k).dot(x + .68, y + .55, .27, '#ffffff'), { sw: 0 });
    f.shape([[...P(-1.02, -.3), 1], P(-.4, .5), P(.5, .5), [...P(1.02, .12), 1], P(.5, 1.12), P(-.35, 1.2)], '#e3b7a4', { sw: 0 });
    // The upper lashes are thick and turn up at the outer corner.
    f.shape([[...P(-1.06, -.34), 1], P(-.4, .52), P(.5, .5), P(1, .06), [...P(1.42, .5), 1], P(.95, .72), P(.4, .92), P(-.4, .9)], INK, { sw: .12 }); f.lines([[P(.8, .74), P(1.22, 1.02)], [P(.5, .86), P(.8, 1.26)]], { sw: .22 });
    f.line([P(.95, 1.4), P(.1, 1.72), P(-.75, 1.3)], { sw: .22, op: .8 }).line([P(.8, -.45), P(.2, -1), P(-.5, -.95)], { sw: .22, op: .75 });
  }
  // Two faint lines at the corner of the near eye: she is not a girl any more.
  h.lines([[[-3.3, 11], [-4.1, 10.7]], [[-3.1, 10.4], [-3.8, 9.8]]], { sw: .18, op: .5 });
  h.line(undone ? [[-3.1, 13.5], [-1.5, 14.5], [.3, 15.4], [1.9, 16.5]] : [[-3, 13.9], [-1.6, 15.1], [.2, 15.4], [2.2, 14.6]], { sw: .52, stroke: '#7a4a1c' }); h.line(undone ? [[4.3, 16.4], [5.5, 15.3], [6.9, 13.8]] : [[4.2, 14.7], [5.5, 15.3], [7, 14.1]], { sw: .45, stroke: '#7a4a1c' });
  if (undone) { h.lines([[[2.4, 15.6], [2.7, 14.7]], [[3.5, 15.5], [3.4, 14.7]]], { sw: .22, op: .6 }); for (const [x, y, k] of [[-.6, 9.6, 1], [5.9, 9.7, .9]]) { f.line([[x + .3, y + .5], [x + .1, y - 1.6 * k], [x + .3, y - 3.2 * k]], { sw: .5, stroke: '#6f6480', op: .55 }); f.shape([[x + .3, y - 3.4 * k], [x + .62, y - 4.5 * k], [x + .3, y - 5.1 * k], [x - .04, y - 4.5 * k]], '#f3fbff', { sw: .2 }); } }
  f.put({ x: -.35 }, () => nose(f));
  f.put({ x: -.3, y: -.18, size: 1.06 }, () => {
    if (undone) { // Her lips are apart, and their corners go down.
      f.shape([[1.3, 3.2, 1], [2.5, 4.95], [3.35, 4.65], [4.1, 5], [5.25, 3.4, 1], [4.4, 2.3], [3.3, 1.95], [2.1, 2.35]], LIPS, { sw: 0 }); f.shape([[1.7, 3.5], [2.6, 4.05], [3.4, 3.9], [4.2, 4.1], [4.9, 3.6], [4.1, 3.2], [3.3, 3.05], [2.4, 3.15]], '#4a1218', { sw: 0 }); f.shape([[2.4, 3.95], [3.4, 3.8], [4.3, 4], [4.1, 3.7], [2.7, 3.65]], '#fffaf0', { sw: 0 });
      f.line([[.95, 2.85], [1.4, 3.3], [2.5, 4.1], [3.4, 3.9], [4.2, 4.15], [5.1, 3.5], [5.5, 3.05]], { sw: .28 }).line([[2.5, 2.55], [3.3, 2.4], [4.1, 2.6]], { sw: .34, stroke: '#f2a79c' }); return; }
    f.shape([[1.2, 4, 1], [2.5, 5.05], [3.35, 4.75], [4.1, 5.1], [5.3, 4.25, 1], [3.4, 3.9]], LIPS, { sw: 0 }); f.shape([[1.2, 4, 1], [3.4, 3.9], [5.3, 4.25, 1], [4.4, 2.65], [3.3, 2.25], [2.1, 2.75]], '#cf4a47', { sw: 0 });
    f.line([[.85, 4.2], [1.3, 4], [2.5, 4.1], [3.4, 3.85], [4.3, 4.15], [5.3, 4.25], [5.55, 4.5]], { sw: .28 }).line([[2.5, 3.05], [3.4, 2.85], [4.1, 3.1]], { sw: .36, stroke: '#f2a79c' });
  }); f.line([[2.5, 1.55], [3.3, 1.35], [4, 1.6]], { sw: .2, op: .5 });
  // The ear, with a pearl.
  h.shape([[-5.9, 12.4], [-5, 12.8], [-4.3, 11.4], [-4.7, 9.4], [-5.4, 7.6], [-6.5, 8.2], [-6.9, 10.6]], FAIR, { sw: .45 }); h.line([[-5.8, 11.6], [-5.1, 11.2], [-5.4, 9.8], [-5.9, 9]], { sw: .26 }); h.dot(-5.7, 6.7, .95, PEARL, .3); h.dot(-5.95, 7, .25, '#ffffff');
  // The parting is on her right: on this side of the forehead, or beyond it when she looks the other way.
  (f.back ? partedFar : partedNear)(f, h, loose);
}
function partedNear(f, h, loose) {
  const near = h.shape([[-1.4, 22.3, 1], [-3.2, 19.8], [-4.5, 16.8], [-4.7, 13.8], [-5.6, 12.2], [-7.4, 11.4], [-9, 12.6], [-12.2, 13.2], [-13, 18], [-10.6, 23], [-6.4, 26], [-2.4, 26.6, 1]], GOLDEN);
  f.inside(near, () => {
    h.shape([[-15, 20], [-10.6, 18], [-8.6, 12], [-6, 10], [-15, 9]], HONEY, { sw: 0, op: .6 }); h.shape([[-1.4, 22.6], [-3.6, 19.6], [-5, 16], [-5.2, 12], [-6.6, 13], [-6.2, 17.6], [-4.6, 21]], HONEY, { sw: 0, op: .7 });
    h.lines([[[-1.6, 23], [-4.4, 21], [-6, 17], [-6.4, 13]], [[-1.8, 24], [-6, 22.4], [-8, 18.4], [-8, 13]], [[-2, 25], [-7.4, 23.8], [-10, 19.4], [-10, 14]], [[-2.2, 25.8], [-8.6, 24.4], [-11.8, 19.4]]], { sw: .34, stroke: ROOT }); h.lines([[[-2.4, 23.6], [-5.6, 21.6], [-7.2, 17.6], [-7.2, 14.4]], [[-3, 24.7], [-7.4, 22.6], [-9.2, 18.6]], [[-5, 25.4], [-9.6, 22.6], [-11.4, 18.4]]], { sw: .85, stroke: LIGHT });
  });
  // The other side: one large wave over the forehead, that turns up beside the cheek.
  const far = h.shape([[-1.4, 22.2, 1], [1.6, 21.7], [4.6, 19.8], [6.5, 16.8], [6.9, 13.6], ...(loose ? [[6.8, 10.6], [7.6, 7.6], [9.6, 5.6, 1], [9.7, 7.4], [12.4, 6.8, 1], [11.4, 9.6], [12.3, 13.4], [12, 18.4]] : [[7, 11.6], [8.1, 9.8], [10.2, 9.3], [11.9, 10.4], [12.2, 12], [11.2, 12.6, 1], [11.3, 15], [11.1, 18.4]]), [9.5, 23], [5.8, 26.4], [1.2, 27.7], [-2.6, 26.8], [-3.4, 24.6]], GOLDEN);
  f.inside(far, () => {
    h.shape([[-1.4, 22], [2, 21.6], [5.4, 19], [7, 14.6], [6.8, 9], [8.8, 10], [8.6, 15.6], [6.8, 20.2], [3, 23.2]], HONEY, { sw: 0, op: .62 });
    h.lines([[[-1.6, 22.9], [3, 22.4], [6.8, 19], [8.2, 14.4], [8, 9.4]], [[-2, 24], [3.8, 23.8], [8.2, 20], [9.6, 15], [9.2, 9.6]], [[-2.4, 25.2], [3.6, 25.2], [8.6, 21.8], [10.8, 16.4], [10.4, 10.6]]], { sw: .34, stroke: ROOT }); h.lines([[[-.6, 23.4], [3.8, 22.8], [7.4, 19.4], [8.8, 15]], [[-1, 24.6], [4, 24.4], [8.4, 20.8], [10.2, 16]], [[1, 26.4], [6, 24.8], [9.8, 20.8]], [[9.4, 11.4], [9, 9.4]]], { sw: .85, stroke: LIGHT });
  });
  h.line([[-3.4, 24.6], [-2.2, 23.4], [-1.4, 22.2]], { sw: .6 });
}
function partedFar(f, h, loose) {
  const far = h.shape([[5, 21.9, 1], [6.3, 19.4], [6.9, 16.4], [6.9, 13.6], ...(loose ? [[6.8, 10.6], [7.6, 7.6], [9.6, 5.6, 1], [9.7, 7.4], [12.4, 6.8, 1], [11.4, 9.6], [12.3, 13.4], [11.8, 18.4]] : [[7, 11.6], [8.1, 9.8], [10.2, 9.3], [11.9, 10.4], [12.2, 12], [11.2, 12.6, 1], [11.3, 15], [11, 18.4]]), [9.9, 22], [8.4, 24.6], [6.6, 26, 1]], GOLDEN);
  f.inside(far, () => {
    h.shape([[5.8, 21.4], [6.8, 18], [7, 14], [6.8, 9], [8.6, 10], [8.3, 15.6], [7.4, 20]], HONEY, { sw: 0, op: .62 });
    h.lines([[[6.3, 22], [7.6, 18.4], [8.2, 14.4], [8, 9.4]], [[6.4, 23.2], [8.6, 19.4], [9.5, 15], [9.2, 9.6]], [[6.6, 24.6], [9.6, 20.6], [10.6, 16.4], [10.4, 10.6]]], { sw: .34, stroke: ROOT }); h.lines([[[6.8, 21.8], [8.4, 18], [8.9, 14.4]], [[7.2, 23.6], [9.4, 19.8], [10.1, 15.6]], [[9.4, 11.4], [9, 9.4]]], { sw: .8, stroke: LIGHT });
  });
  const near = h.shape([[5.9, 21.2, 1], [3, 21.6], [-.6, 20.6], [-3.2, 18.2], [-4.5, 15.4], [-5, 13.2], [-5.8, 12], [-7.4, 11.4], [-9, 12.6], [-12.2, 13.2], [-13, 18], [-10.6, 23], [-6.2, 26.4], [-.6, 27.9], [4.2, 27.5], [7.1, 26.2], [7.4, 23.9]], GOLDEN);
  f.inside(near, () => {
    h.shape([[-15, 20], [-10.6, 18], [-8.6, 12], [-6, 10], [-15, 9]], HONEY, { sw: 0, op: .6 }); h.shape([[6, 21], [3, 21.5], [-.8, 20.4], [-3.4, 17.8], [-5.2, 12], [-6.6, 13], [-5.6, 18], [-2, 22], [2.6, 23.2]], HONEY, { sw: 0, op: .7 });
    h.lines([[[5.8, 22], [1.6, 22.4], [-3, 20.4], [-5.8, 16.8], [-6.4, 13]], [[6.2, 23], [1, 23.9], [-4.6, 21.8], [-7.6, 17.8], [-8, 13]], [[6.6, 24.2], [.4, 25.4], [-6.4, 23.2], [-9.8, 18.8], [-10, 14]], [[6.6, 25.4], [0, 26.8], [-7.6, 24.6], [-11.6, 19.4]]], { sw: .34, stroke: ROOT }); h.lines([[[4.6, 22.6], [.6, 23.1], [-4.2, 20.8], [-6.8, 17], [-7.2, 14.4]], [[5, 23.9], [-.2, 24.7], [-6, 22.2], [-8.9, 18.2]], [[2.6, 26.4], [-3.6, 25.6], [-9, 22.4], [-11.2, 18.4]]], { sw: .85, stroke: LIGHT });
  });
  h.line([[7.4, 23.9], [6.6, 22.5], [5.9, 21.2]], { sw: .6 });
}

const CLARET = '#8c2f3e', CREAM = '#f6eedb', RIBBON = '#241c26', GILT = '#d8b04c';
/** The skirt of a walking dress of 1890: smooth in front, the fulness at the back, two rows of black braid. */
function skirt(f) {
  f.shape([[9, 4], [15, 3.7], [21, 1.5], [19.6, -.9], [9, -.4]], RIBBON, { sw: .5 }).d; f.shape([[-6, 3.4], [0, 3.6], [5.6, 1.4], [4.4, -1], [-6, -.6]], RIBBON, { sw: .5 }).d;
  const s = f.shape([[-8.4, 107, 1], [-13.6, 99.4], [-17.6, 91], [-20, 74], [-23.6, 48], [-29, 20], [-33, 4.6, 1], [-22, 2.2], [-6, 1.8], [10, 2], [22.6, 4.4, 1], [20.4, 28], [17.6, 58], [15.6, 82], [13.4, 97], [8.8, 107.2, 1]], CLARET);
  f.inside(s, () => {
    f.shape([[5.4, 100, 1], [7.6, 70], [9.4, 0], [15.4, 0], [12, 60], [9.2, 98]], '#ad4a56', { sw: 0, op: .55 }); f.shape([[-2, 98, 1], [-3, 60], [-6.6, 0], [-1, 0], [.6, 60]], '#ad4a56', { sw: 0, op: .35 });
    const dim = [[-8, 108], [-10.4, 96], [-12.6, 70], [-16.6, 34], [-20.4, -2], [-40, -2], [-26, 108]]; f.shape(dim, DARK, { sw: 0, op: .28 }); f.hatch(dim, { angle: 62, gap: 1.9, op: .42 });
    f.lines([[[-8, 105], [-12.8, 88], [-16.8, 52], [-24.6, 8]], [[-7.6, 104], [-10.4, 84], [-13, 50], [-18.4, 6]], [[-6.6, 104], [-7.4, 80], [-8.6, 46], [-11.4, 12]], [[-9, 104.6], [-15.4, 88], [-20, 54], [-28.8, 9]], [[6.4, 104], [10, 78], [12.6, 44], [15.4, 14]], [[1.4, 60], [1.2, 30], [.8, 14]]], { sw: .42, op: .85 });
    for (const y of [15, 10.4]) f.line([[-32, y + 1.4], [-20, y - .8], [-4, y - 1.3], [10, y - 1.1], [23, y + 1.2]], { sw: 1.7, stroke: RIBBON });
  });
}
const neckline = f => { const n = f.shape([[-4.2, 150, 1], [-3.9, 143], [-4.4, 138.6, 1], [5.2, 138.8, 1], [4.6, 143], [4.4, 148, 1]], FAIR, { sw: .5 }); f.shade(n, [[-6, 152], [5.4, 150], [5, 144.6], [1, 141.6], [-1.6, 138], [-8, 137]], { tone: .16, op: 0, sw: .5 }); };
/** At home: a blouse of cream silk with a high collar and a jabot, a narrow black belt. */
function blouse(f) {
  neckline(f);
  const b = f.shape([[-5.6, 135.4], [-11.4, 133.4], [-15.6, 129, 1], [-14.6, 121], [-13, 114.6], [-8.8, 106.6, 1], [0, 105.4], [9, 106.8, 1], [12.2, 112.6], [15.4, 118.4], [14.8, 124], [14.6, 129.4, 1], [11, 133.8], [6.2, 135.6], [0, 134.4]], CREAM);
  f.inside(b, () => {
    const dim = [[-17, 134], [-10.6, 132.6], [-9, 122], [-6.4, 112], [-5.4, 104], [-18, 104]]; f.shape(dim, DARK, { sw: 0, op: .15 }); f.hatch(dim, { angle: 60, gap: 1.6, op: .3 }); f.shape([[2.6, 117], [9, 114.6], [15.6, 117], [10.6, 111], [9.6, 105], [4, 105]], DARK, { sw: 0, op: .1 });
    f.lines([[[-9.4, 132.6], [-9.8, 122], [-6.6, 106]], [[-7, 133.4], [-6.6, 121], [-4.4, 106]], [[-4.6, 131], [-3.8, 119], [-2.4, 106]], [[9.4, 133], [10.6, 121], [6.6, 107]], [[7.2, 133], [7.6, 121], [4.6, 106.6]], [[12.6, 124], [11.4, 116.4], [8.4, 107.4]]], { sw: .3, op: .65 });
  });
  const c = f.shape([[-5.6, 134.6], [-5, 140.4, 1], [0, 139.2], [5.7, 140.6, 1], [6.3, 134.8], [.4, 133.2]], CREAM, { sw: .55 }); f.inside(c, () => f.lines([[[-5.4, 138.6], [.2, 137.4], [6, 138.8]], [[-5.6, 136.8], [.3, 135.5], [6.2, 137]]], { sw: .26, op: .6 }), { sw: .55 });
  // The jabot: three falls of lace, one under the other.
  for (const [y, w, l] of [[123.4, 4.6, 7], [128.4, 4.4, 6.6], [133, 3.8, 6]]) { const j = f.shape([[1.2 - w * .35, y + .6], [1.2 - w, y - l * .62], [1.2 - w * .72, y - l], [1.2 - w * .3, y - l * .84], [1.2, y - l * 1.08], [1.2 + w * .36, y - l * .84], [1.2 + w * .8, y - l], [1.2 + w * 1.02, y - l * .6], [1.2 + w * .4, y + .6]], '#fffaf0', { sw: .45 }); f.inside(j, () => f.lines([[[.6, y], [-.8, y - l * .8]], [[1.2, y], [1.2, y - l]], [[1.9, y], [3.4, y - l * .8]]], { sw: .24, op: .6 }), { sw: .45 }); }
  f.shape([[1.3, 136.6], [3, 134.6], [1.4, 132.4], [-.3, 134.4]], '#5d2230', { sw: .45, stroke: GILT }).d; f.dot(.9, 135, .4, '#e6a7a0');
  const w = f.shape([[-9, 108.6, 1], [0, 107], [9.2, 108.8, 1], [9.4, 104.8, 1], [0, 103], [-9.4, 104.6, 1]], RIBBON, { sw: .5 }); void w; f.shape([[-.6, 107.8, 1], [3.8, 107.9, 1], [3.8, 102.9, 1], [-.6, 102.6, 1]], GILT, { sw: .45 }).d; f.shape([[.6, 106.6, 1], [2.7, 106.7, 1], [2.7, 104.1, 1], [.6, 103.9, 1]], RIBBON, { sw: .3 }).d;
}
/** The sleeves of 1890: a small puff that stands up at the shoulder, then close to the arm. */
const NEAR = { hip: [[-10.6, 133.8, 1], [-13.4, 136.6], [-18, 136.2], [-21.8, 131.8], [-22.6, 126], [-24.4, 120.4], [-28.6, 113], [-31, 107.4], [-29, 103.2], [-22.6, 100.4], [-16, 98.8, 1], [-15.2, 104, 1], [-20.4, 106], [-22, 108.6], [-18.6, 115.6], [-15.4, 121.6], [-13.6, 127, 1]], cane: [[-10.6, 133.8, 1], [-13.4, 136.6], [-18, 136.2], [-21.8, 131.8], [-22.8, 126], [-25.2, 119], [-28.8, 109.6], [-32.6, 99.8, 1], [-26.8, 98.2, 1], [-22.6, 108], [-18.8, 116], [-15.6, 121.8], [-13.6, 127, 1]] };
const FAR = { beads: [[10.8, 134, 1], [13.4, 136.8], [17.6, 136], [20.8, 131.6], [21.6, 125.8], [23.2, 118.4], [24.8, 111], [23.8, 106.2], [20, 105.4], [14.8, 108.6], [10.4, 112, 1], [13, 116.6, 1], [17.2, 114], [18.6, 113.6], [17, 119], [15.4, 124], [14.4, 128, 1]], bag: [[10.8, 134, 1], [13.4, 136.8], [17.6, 136], [20.8, 131.6], [21.6, 125.8], [23.4, 117], [23.8, 108.6], [21.4, 104.2], [16, 103.4], [11, 104.6, 1], [11.8, 109.8, 1], [16, 109.4], [17.8, 110.8], [17, 118], [15.4, 124], [14.4, 128, 1]] };
function sleeve(f, o, fill, { tone = .15, sat } = {}) {
  const k = o[0][0] < 0 ? -1 : 1, s = f.shape(o, fill); f.inside(s, () => {
    if (sat) { f.shape(sat.dim, DARK, { sw: 0, op: tone }); f.hatch(sat.dim, { angle: 60, gap: 1.6, op: .3 }); f.lines(sat.folds, { sw: .32, op: .75 }); return; }
    const dim = k < 0 ? [[-24, 136], [-18.4, 131], [-20, 122], [-25.6, 111], [-25.6, 105.4], [-15, 101], [-14, 96], [-36, 96], [-34, 130]] : [[11, 131], [16, 127], [18.6, 118], [20.4, 110.6], [16, 111], [10, 113.6], [8, 100], [15, 118], [12, 126]]; f.shape(dim, DARK, { sw: 0, op: tone }); f.hatch(dim, { angle: 60, gap: 1.6, op: .3 });
    f.lines([[[12, 134.8], [15.4, 131], [16.4, 124.6]], [[13.8, 136], [17.6, 131.4], [18.6, 125]], [[16.4, 136], [19.6, 131], [20.2, 126]], [[14.6, 123.4], [18, 122.6], [22, 124.2]]].map(l => l.map(([x, y]) => [x * k, y])), { sw: .32, op: .75 });
  }); return s;
}
const LADY = { build: BUILD.tricia, skin: FAIR, size: .84, sw: .45 }, CUFF = { from: .9, to: 4.4, r: 3, s: 3.3, fill: '#fffaf0' };
/** Her right hand on the hip, the fingers forward; and the sleeve it comes out of. */
function onHip(f) { const h = hand(f, { side: 'right', ...LADY, at: [-14.4, 101.6], point: [.56, -.52, .65], back: [-.6, .34, .72], pose: 'hip', elbow: [-27, 103.6, -3] }); sleeve(f, NEAR.hip, CREAM); band(f, h, CUFF); }
/** Her left hand turning the beads between two fingers. On the ring finger there is a wedding ring:
 *  Tricia Fender never married. */
function onBeads(f) { const h = hand(f, { side: 'left', ...LADY, on: [[1.5, 120.4], [2.2, 12, -4]], point: [-.78, .52, .35], back: [.45, .35, .82], pose: 'pen', elbow: [22, 107, -3] }); ring(f, h, 2); sleeve(f, FAR.beads, CREAM); band(f, h, CUFF); }
const string = (f, points, gap = 1.75) => { let left = 0; for (let i = 0; i < points.length - 1; i++) { const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]], at = t => [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)); let p = at(0); for (let t = .02; t <= 1; t += .02) { const q = at(t); left -= Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; if (left <= 0) { f.dot(q[0], q[1], .82, PEARL, .3).dot(q[0] - .22, q[1] + .24, .2, '#ffffff'); left = gap; } } } };
const HEAD = { x: .3, y: 145.2, turn: -2, size: 1.02 };
/** In her rooms in Portman Street: one hand on the hip, the other playing with a long string of beads. */
export function triciaHome(f, { loose = false } = {}) {
  f.put(HEAD, () => (loose ? triciaWaves : triciaKnot)(f)); skirt(f); blouse(f);
  f.own(.1, () => { string(f, [[-5.2, 134.4], [-8.2, 124], [-7.6, 112], [-3.6, 100], [.4, 93.4], [3.2, 97], [3.4, 108], [1.4, 119.6]]); string(f, [[1.6, 121], [6.4, 126.6], [6.3, 134.6]]);
  onBeads(f); onHip(f); });
  f.put(HEAD, () => triciaHead(f, { loose }));
}
const KID = { ...LADY, skin: '#cbb79a', glove: true }, SABLE = '#2c2029';
/** The hat: a flat velvet crown on a brim that dips over the eyes, two ostrich plumes, a spotted veil down to the nose. */
export function triciaHat(f) {
  const veil = f.shape([[-9.6, 20], [-9, 13.6], [-5.6, 10], [1.4, 8.45], [7.4, 9], [11, 12], [11.9, 18.4], [2, 21]], SABLE, { sw: 0, op: .13 }); f.inside(veil, () => { f.hatch(veil, { angle: 45, gap: 1.5, sw: .13, op: .5 }); f.hatch(veil, { angle: -45, gap: 1.5, sw: .13, op: .5 }); for (const [x, y] of [[-6, 15], [-2.8, 9.9], [1.4, 13.9], [3, 9.6], [8.6, 13.3], [-4.6, 18.2], [3.4, 18], [9.8, 17], [8, 9.8]]) f.dot(x, y, .34); }, { sw: 0 }); f.line([[-9.5, 18.6], [-9, 13.6], [-5.6, 10], [1.4, 8.45], [7.4, 9], [11, 12], [11.8, 17.6]], { sw: .3 });
  // The plume behind, curling over the back of the brim.
  const plume = (o, c, spine) => { const s = f.shape(o, c, { sw: .55 }); f.inside(s, () => { f.line(spine, { sw: .4, op: .8 }); for (let i = 1; i < spine.length; i++) for (const k of [-1, 1]) { const [a, b] = [spine[i - 1], spine[i]], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); f.line([[x, y], [x - dy / l * 2 * k + dx * .3, y + dx / l * 2 * k + dy * .3], [x - dy / l * 4 * k + dx * .2, y + dx / l * 4 * k + dy * .2]], { sw: .28, op: .7 }); } }, { sw: .55 }); };
  plume([[-1, 27], [-5, 31.4], [-11.4, 32.6], [-17.4, 29.4], [-20.6, 23.4], [-19.4, 18.4], [-16.6, 16.6], [-15.4, 18.8], [-15.8, 22.4], [-12.4, 26], [-6.6, 26.6], [-2, 24.4]], CREAM, [[-1.6, 26], [-6, 29], [-11.6, 29.6], [-16, 26.6], [-17.8, 22.4], [-17, 18.6]]);
  const crown = f.shape([[-8.4, 22.4, 1], [-8.6, 27.6], [-6.8, 30], [.6, 31], [8, 29.6], [9.8, 27], [9.4, 21.6, 1]], SABLE); f.shade(crown, [[-10, 31], [-4.8, 31], [-4.6, 21], [-10, 21]], { tone: .4, op: 0 }); f.shape([[-8.6, 25.4, 1], [0, 24.4], [9.6, 24.6, 1], [9.4, 21, 1], [-8.5, 21.6, 1]], CLARET, { sw: .5 });
  const brim = f.shape([[-15.4, 24.6], [-10.6, 22.6], [-3, 21.8], [5, 21], [11.4, 19.4], [16, 17.2], [16.4, 18.8], [12.4, 22.6], [6, 24], [-2, 24.2], [-9.4, 25.4], [-14.6, 26.4]], SABLE); void brim; f.line([[-13.6, 25.4], [-8, 24], [0, 23], [7.6, 22.4], [14, 19.4]], { sw: .4, stroke: '#7a6a78', op: .8 });
  plume([[-6, 25.4], [-3.6, 30.6], [1.4, 34], [7.4, 34], [11.6, 30.8], [12.2, 27.4], [10.4, 26], [8.8, 27.8], [5.4, 29.2], [1.6, 28.4], [-1.6, 25.2]], CLARET, [[-4.4, 25.6], [-1, 29.4], [3.4, 31.6], [7.6, 31.2], [10.6, 28]]);
  f.put(f.back ? { x: 11.4, y: -1.6 } : {}, () => { f.shape([[-7.6, 27], [-4.8, 28.4], [-2.6, 26.4], [-3.4, 23.6], [-6.4, 23.4]], CREAM, { sw: .5 }); f.dot(-5, 25.7, 1.05, GILT, .3); });
}
/** The jacket of the walking dress: close at the waist, a short basque, black velvet revers over the blouse. */
function jacket(f) {
  const b = f.shape([[-5.8, 135.6], [-11.4, 133.6], [-15.6, 129, 1], [-14.8, 121], [-13.2, 114.4], [-9.4, 106.6], [-14.4, 97.6], [-16.6, 92.4, 1], [-6, 94.4], [1.4, 91, 1], [6, 94.2], [15.4, 93, 1], [13.6, 98.6], [9.6, 106.8], [12.4, 112.6], [15.6, 118.4], [15, 124], [14.8, 129.4, 1], [11, 134], [6.4, 135.8], [0, 134.4]], CLARET);
  f.inside(b, () => {
    const dim = [[-17, 134], [-10.8, 132.6], [-9.4, 122], [-7.4, 112], [-6.4, 105], [-10, 90], [-20, 90]]; f.shape(dim, DARK, { sw: 0, op: .26 }); f.hatch(dim, { angle: 60, gap: 1.6, op: .42 });
    f.lines([[[-10.4, 128], [-9, 116], [-6.6, 106.4], [-9.6, 94]], [[11.4, 126], [10.6, 115.4], [7, 106.6], [10, 94]]], { sw: .4, op: .85 }); f.lines([[[-16.4, 93.8], [-6, 95.8], [1.4, 92.4], [6, 95.6], [15.4, 94.4]]], { sw: 1.3, stroke: RIBBON });
  });
  const v = f.shape([[-4.6, 135.4], [5.4, 135.6], [6.8, 127], [2, 113.4, 1], [-4.4, 126]], CREAM, { sw: .5 }); void v;
  const c = f.shape([[-5.6, 134.6], [-5, 140.4, 1], [0, 139.2], [5.7, 140.6, 1], [6.3, 134.8], [.4, 133.2]], CREAM, { sw: .55 }); f.inside(c, () => f.lines([[[-5.4, 138.6], [.2, 137.4], [6, 138.8]], [[-5.6, 136.8], [.3, 135.5], [6.2, 137]]], { sw: .26, op: .6 }), { sw: .55 });
  for (const [y, w, l] of [[125, 3.2, 6.4], [129.4, 3.7, 6.4], [133, 3.8, 6]]) f.shape([[1.2 - w * .35, y + .6], [1.2 - w, y - l * .62], [1.2 - w * .72, y - l], [1.2, y - l * 1.05], [1.2 + w * .8, y - l], [1.2 + w * 1.02, y - l * .6], [1.2 + w * .4, y + .6]], '#fffaf0', { sw: .42 }).d;
  for (const o of [[[-5.6, 136.2, 1], [-9.8, 133.6], [-10.6, 128, 1], [-7.6, 126.8, 1], [-8.4, 124.6, 1], [2, 112.6, 1], [-3.4, 126.4]], [[6, 136.4, 1], [10.2, 134], [11.4, 128.2, 1], [8.6, 126.8, 1], [9.2, 124.6, 1], [2, 112.6, 1], [5.8, 126.6]]]) f.shape(o, RIBBON, { sw: .5 }).d; f.lines([[[-9.8, 128.6], [-7.6, 132.8]], [[10.6, 128.8], [8.6, 133]]], { sw: .35, stroke: '#76707f' });
  for (const y of [110.6, 106.4, 102.2, 98]) f.dot(2, y, .85, GILT, .3); f.line([[2, 112.6], [1.7, 104], [1.4, 91]], { sw: .45 });
  f.shape([[1.3, 136.6], [3, 134.6], [1.4, 132.4], [-.3, 134.4]], '#5d2230', { sw: .45, stroke: GILT }).d;
}
/** In the street: the same red, with a jacket, a hat with a veil, gloves, and a closed parasol under her palm. */
export function triciaStreet(f) {
  f.put(HEAD, () => triciaKnot(f)); skirt(f); neckline(f); jacket(f);
  // A small bag in the left hand.
  f.own(.1, () => { const handles = () => f.line([[4.8, 106.6], [3, 101.8], [5.2, 98]], { sw: 1.1 }).line([[6.6, 106.6], [9.2, 101.8], [8.4, 98]], { sw: 1.1 }), bag = f.shape([[1.4, 98.4, 1], [11.8, 98.4, 1], [13.4, 91], [11.4, 85.8], [6.6, 84.6], [1.8, 85.8], [-.2, 91]], SABLE); f.inside(bag, () => f.lines([[[4, 97], [2.6, 91], [3.6, 86]], [[6.6, 97], [6.6, 86]], [[9.2, 97], [10.6, 91], [9.6, 86]]], { sw: .35, stroke: '#7a6a78' })); f.line([[1.2, 98.4], [12, 98.4]], { sw: 1.7, stroke: GILT }).dot(6.6, 99.6, .9, GILT, .3);
  const h = hand(f, { side: 'left', ...KID, on: [[5.7, 105.4], [0, 7.6, -2.4]], point: [-.86, -.16, .48], back: [.25, .72, .64], pose: 'rod', elbow: [22, 106, -4], hold: [{ at: [0, 7.6, -2.4], draw: handles }] }); sleeve(f, FAR.bag, CLARET, { tone: .26 }); band(f, h, { ...CUFF, fill: RIBBON });
  // The parasol: its cover rolled round the stick, the ruffle at the top.
  const px = -33, py = 90; f.line([[px, py], [px - 1.6, 1]], { sw: 1.9 }).line([[px, py], [px - 1.6, 2.4]], { sw: 1.05, stroke: '#a5783c' });
  const roll = f.shape([[px - 1.6, 73.6], [px - 4.2, 66], [px - 3.9, 44], [px - 2.6, 20], [px - 1.9, 9, 1], [px - .7, 9, 1], [px + 1, 22], [px + 2.8, 46], [px + 3.4, 66], [px + 1.4, 73.6]], CREAM); f.inside(roll, () => { f.shape([[px - 6, 76], [px - 1.8, 72], [px - 2, 40], [px - 1.8, 8], [px - 6, 8]], DARK, { sw: 0, op: .17 }); f.lines([[[px - 1, 73], [px - 2.4, 50], [px - 1.7, 14]], [[px + .6, 73], [px + .8, 48], [px - 1, 12]], [[px + 1.6, 66], [px + 2, 46], [px - .4, 20]]], { sw: .34, op: .8 }); }); f.shape([[px - 4, 67.4], [px - 3.2, 63.6], [px + 3, 63.8], [px + 3.5, 67.2]], CLARET, { sw: .45 }).d; f.line([[px - 1.5, 5], [px - 1.6, .8]], { sw: 1.5, stroke: GILT });
  { const c = [px, py + .8], r = 2.7; const h = hand(f, { side: 'right', ...KID, round: { c, r, wood: 1, palm: [.3, 7] }, hold: [{ draw: () => knob(f, c, r, CREAM, { shine: '#ffffff' }) }], point: [-.6, -.36, .7], back: [-.05, .92, .4], elbow: [-26.4, 114, -6] }); sleeve(f, NEAR.cane, CLARET, { tone: .28 }); band(f, h, { ...CUFF, from: 1.6, to: 5.4, fill: RIBBON }); } });
  f.put(HEAD, () => { triciaHead(f); triciaHat(f); });
}

// --- Sitting in a cab and in a train, by the same two names.
const LAP = { near: [[-10.6, 133.8, 1], [-13.4, 136.6], [-18, 136.2], [-21.8, 131.8], [-22.8, 126], [-24.8, 117], [-24.6, 106], [-21.4, 97], [-13, 90, 1], [-8, 95, 1], [-14.4, 101.6], [-17, 109], [-15.8, 121], [-13.6, 127, 1]], far: [[10.8, 134, 1], [13.4, 136.8], [17.6, 136], [20.8, 131.6], [21.6, 125.8], [24, 117], [24, 106], [21, 97], [13, 90, 1], [8, 95, 1], [14, 101.6], [16.6, 109], [15.6, 121], [14.4, 128, 1]] };
const seat = (f, fill) => f.shape([[-9, 106.6, 1], [-16, 98], [-20, 86], [-21, 76, 1], [21, 76, 1], [19, 88], [14, 99], [9.4, 106.8, 1]], fill);
/** Side by side with others on the seat of a cab: origin at the neck. */
export function triciaRiding(f) {
  f.put({ x: -HEAD.x, y: -HEAD.y }, () => { f.put(HEAD, () => triciaKnot(f)); seat(f, CLARET); neckline(f); jacket(f); for (const side of ['far', 'near']) sleeve(f, LAP[side], CLARET, { tone: .27 }); f.put(HEAD, () => { triciaHead(f); triciaHat(f); }); });
}
export function jonesRiding(f) {
  f.put({ x: -HEAD.x, y: -HEAD.y }, () => { f.put(HEAD, () => triciaWaves(f)); seat(f, CLARET); blouse(f); string(f, [[-5.2, 134.4], [-7.4, 126], [-3, 121.6], [2.4, 123.4]]); string(f, [[4.6, 126.4], [6.6, 130], [6.3, 134.6]]); sleeve(f, LAP.near, CREAM); onBreast(f); f.put(HEAD, () => triciaHead(f, UNDONE)); });
}
/** On the bench of a train, turned to the right; origin on the floor, under the hips. The skirt falls from her knees to her shoes. */
function lapSkirt(f) {
  for (const [x, y] of [[34, 2.6], [21, -.4]]) f.shape([[x - 4, y + 3.4], [x + 3, y + 3.2], [x + 9.6, y + .6], [x + 8.4, y - 2], [x - 4, y - 1.6]], RIBBON, { sw: .5 }).d;
  const s = f.shape([[-15, 74.6, 1], [-6, 75.6], [7, 74.4, 1], [18, 70.6], [29, 66.4], [36.4, 59], [38.6, 46], [41, 26], [44, 6.4, 1], [32, 3], [18, 2.4], [7.4, 5.4, 1], [8.4, 24], [6, 37], [-6, 38.6], [-25, 40.6, 1], [-24, 54], [-19, 67]], CLARET);
  f.inside(s, () => {
    const dim = [[-30, 54], [-4, 53], [14, 52], [21, 44], [20, 24], [18, -2], [2, -2], [2, 34], [-30, 34]]; f.shape(dim, DARK, { sw: 0, op: .28 }); f.hatch(dim, { angle: 62, gap: 1.9, op: .42 }); f.shape([[4, 73], [20, 68], [31, 62], [35, 48], [36.6, 30], [38, 4], [33, 4], [31, 40], [26, 56], [6, 66]], '#ad4a56', { sw: 0, op: .45 });
    f.lines([[[-12, 66], [4, 64], [18, 58], [25, 46], [26, 26], [27, 8]], [[-8, 70], [8, 69], [22, 63], [30, 50], [32, 28], [35, 9]], [[14, 48], [15.4, 28], [14, 9]]], { sw: .42, op: .85 }); for (const y of [14, 9.6]) f.line([[4, y + 1.4], [18, y - 1.4], [32, y - .8], [46, y + 2.4]], { sw: 1.6, stroke: RIBBON });
  });
}
/** The dark side and the folds of a sleeve bent on the lap: the near one, and the far one. */
const BENT = { near: { dim: [[-30, 92], [-21, 90], [-20, 84], [-12, 80.4], [0, 79], [15, 80], [16, 70], [-30, 70]], folds: [[[-15.4, 101.4], [-19, 98.6], [-20.4, 92.6]], [[-17.4, 102.4], [-21.4, 98.6], [-22.8, 93]], [[-19.8, 102.6], [-23.8, 98], [-25, 93.4]], [[-17.6, 91.4], [-21.6, 90], [-26.4, 91.4]], [[-17.6, 86], [-20.4, 83.4], [-21.6, 80.4]], [[-14.6, 84], [-16.4, 81.4]]] }, far: { dim: [[9, 96], [12.6, 94], [13.6, 88], [17, 84], [28, 80], [26, 76], [9, 76]], folds: [[[10.4, 101.6], [13.4, 98.6], [14, 93]], [[12.4, 102.4], [15.8, 98.4], [16.6, 93.4]], [[12.4, 92.4], [15.4, 91.6], [19.6, 92.8]]] } };
const TRAIN = { x: -3.4, y: 112 - HEAD.y };
export function triciaPassenger(f) {
  f.put(TRAIN, () => f.put(HEAD, () => triciaKnot(f))); lapSkirt(f); f.put(TRAIN, () => { neckline(f); jacket(f); });
  // The bag stands on her knees, under both her hands.
  const bag = f.shape([[15.4, 79, 1], [27.6, 77, 1], [30.6, 70], [28.8, 62.6], [21.6, 62.4], [15, 65], [12.8, 72]], SABLE); f.inside(bag, () => f.lines([[[18, 78], [16.6, 70], [18, 63]], [[21.6, 78], [21.6, 62]], [[25.4, 77], [26.6, 70], [25.2, 62]]], { sw: .35, stroke: '#7a6a78' })); f.line([[15, 79], [28, 76.8]], { sw: 1.7, stroke: GILT }).dot(21.6, 79.2, .9, GILT, .3);
  { const h = hand(f, { side: 'left', ...KID, at: [24.2, 82.4], point: [.06, -.76, .65], back: [.2, .62, .76], pose: 'drape', elbow: [22.6, 96, -5] });
  sleeve(f, [[7.6, 100.8, 1], [10.2, 103.6], [14.4, 102.8], [18, 99.4], [21.6, 96], [26.4, 91.4], [27.4, 86.6, 1], [21, 85.6, 1], [16.4, 88.6], [12.6, 91], [11.2, 94.8, 1]], CLARET, { tone: .26, sat: BENT.far }); band(f, h, { ...CUFF, fill: RIBBON }); }
  const h = hand(f, { side: 'right', ...KID, at: [14, 81.6], point: [.92, -.24, .31], back: [.04, .84, .54], pose: 'drape', elbow: [-8, 79.4, -3] });
  sleeve(f, [[-14, 100.6, 1], [-16.8, 103.4], [-21.4, 103], [-25.2, 98.6], [-26, 92.8], [-26.4, 85], [-23, 77.6], [-14, 75.4], [-2, 76], [12.4, 78, 1], [12, 84.6, 1], [0, 83.2], [-10.6, 83.4], [-16.6, 86.4], [-18.6, 90], [-17, 93.8, 1]], CLARET, { tone: .28, sat: BENT.near }); band(f, h, { ...CUFF, fill: RIBBON });
  f.put(TRAIN, () => f.put(HEAD, () => { triciaHead(f); triciaHat(f); }));
}
export function jonesPassenger(f) {
  f.put(TRAIN, () => f.put(HEAD, () => triciaWaves(f))); lapSkirt(f); f.put(TRAIN, () => { blouse(f); string(f, [[-5.2, 134.4], [-7.4, 126], [-3, 121.6], [2.4, 123.4]]); string(f, [[4.6, 126.4], [6.6, 130], [6.3, 134.6]]); });
  f.put(TRAIN, () => { onBreast(f); f.put(HEAD, () => triciaHead(f, UNDONE)); });
  const h = hand(f, { side: 'right', ...LADY, at: [9.4, 78.2], point: [.9, -.28, .33], back: [-.02, .8, .6], pose: 'drape', elbow: [-8, 78, -3], hold: [{ at: [0, 13, -12], draw: () => handkerchief(f, 21, 72) }] });
  sleeve(f, [[-14, 100.6, 1], [-16.8, 103.4], [-21.4, 103], [-25.2, 98.6], [-26, 92.8], [-26.4, 85], [-23, 77.6], [-14, 74.4], [-3, 74], [7.6, 75.4, 1], [7.4, 81.4, 1], [-1, 80.6], [-10.6, 82], [-16.6, 86], [-18.6, 90], [-17, 93.8, 1]], CREAM, { sat: BENT.near }); band(f, h, CUFF);
}
const handkerchief = (f, x, y) => { const s = f.shape([[x - 4, y + 3], [x + 2, y + 4], [x + 5, y + 1], [x + 7.4, y - 4.6, 1], [x + 3.4, y - 3], [x + 1.4, y - 8, 1], [x - 1.6, y - 3.4], [x - 5, y - 5.4, 1]], '#fffaf0', { sw: .45 }); f.inside(s, () => f.lines([[[x, y + 3], [x + 1.6, y - 6]], [[x + 2.6, y + 2], [x + 5.6, y - 3]], [[x - 2, y + 2], [x - 3.4, y - 4]]], { sw: .26, op: .6 }), { sw: .45 }); };

// --- Mrs Jones: from her confession on the game calls her by her name.
const UNDONE = { loose: true, undone: true };
/** Her left hand, with the ring, pressed on her breast; the arm that goes with it. */
function onBreast(f) {
  const h = hand(f, { side: 'left', ...LADY, at: [11, 120.4], point: [-.84, .4, .36], back: [.34, .3, .89], pose: 'lie', elbow: [22, 110, -3] }); ring(f, h, 2);
  sleeve(f, [[10.8, 134, 1], [13.4, 136.8], [17.6, 136], [20.8, 131.6], [21.6, 125.8], [23.6, 118.4], [25.2, 111.6], [23.6, 107.4], [19.4, 107.6], [14.8, 112], [10.6, 117.2, 1], [14.2, 121.4, 1], [17.6, 117.4], [18.4, 118.4], [17, 122.4], [15.6, 125.4], [14.4, 128, 1]], CREAM);
  band(f, h, CUFF);
}
/** Her hair down, as she was in her rooms, without hat or gloves: one hand on her breast, a handkerchief in the other. */
export function jonesStanding(f) {
  f.put(HEAD, () => triciaWaves(f)); skirt(f); blouse(f); f.own(.1, () => { string(f, [[-5.2, 134.4], [-8, 125], [-5.6, 117.6], [-.6, 114.6], [4, 117]]); string(f, [[5.4, 126.6], [6.8, 130], [6.3, 134.6]]);
  const h = hand(f, { side: 'right', ...LADY, at: [-6.4, 104], point: [.9, -.28, .33], back: [-.14, .56, .82], pose: 'drape', elbow: [-22, 104.4, -3], hold: [{ at: [0, 13, -12], draw: () => handkerchief(f, 4.6, 97.6) }] });
  sleeve(f, [[-10.6, 133.8, 1], [-13.4, 136.6], [-18, 136.2], [-21.8, 131.8], [-22.8, 126], [-24.6, 118], [-26, 109.4], [-23.4, 103.4], [-17, 101], [-8, 101, 1], [-8, 107.2, 1], [-15, 108.2], [-17.8, 111], [-17, 116], [-15.4, 121.6], [-13.6, 127, 1]], CREAM); band(f, h, CUFF);
  onBreast(f); }); f.put(HEAD, () => triciaHead(f, UNDONE));
}

// --- The real Tricia, on the sofa of Mrs Jones' library, taken by everybody for Mrs Jones.
const HAIR = [GOLDEN, HONEY, ROOT, LIGHT];
/** Her head from behind: the face is turned to the back of the sofa, and nobody sees it. The nape comes out of a high collar; the hair, the same of Mrs Jones, is combed
 *  over the skull down to a low knot, which has come half undone. Of the other side there is only the ear, seen from behind. Origin where the neck begins; the crown is on the right.
 *  `hair`, `collar` and `skin`: the same head for the dead Mrs Brown; `lying: false` when it hangs, without what lies round it. */
export function triciaFallen(f, { hair: [GOLDEN, HONEY, ROOT, LIGHT] = HAIR, collar = MAUVE, skin = PALE, lying = true } = {}) {
  // The skull is a ball with these half measures; the hair goes along it from every side to the knot, so that its lines show how round it is.
  const C = [10.8, .2], R = [11.2, 8.9], K = [3.6, -4.6], P = (() => { const x = (K[0] - C[0]) / R[0], y = (K[1] - C[1]) / R[1]; return [x, y, Math.sqrt(Math.max(.05, 1 - x * x - y * y))]; })(), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => a.map(v => v / Math.hypot(...a)), U = unit(cross(P, [0, 1, 0])), V = cross(P, U);
  const strand = (deg, from = .5, to = 3) => { const a = deg * Math.PI / 180, d = U.map((u, i) => u * Math.cos(a) + V[i] * Math.sin(a)), l = []; for (let k = from; k <= to; k += .25) { const q = P.map((v, i) => v * Math.cos(k) + d[i] * Math.sin(k)); if (q[2] < -.02) break; l.push([C[0] + q[0] * R[0], C[1] + q[1] * R[1]]); } return l; };
  if (lying) f.shape([[-2, -8.4], [5, -10.6], [14, -11.4], [22, -9.6], [25.4, -6.4], [18, -5], [4, -5]], '#1a0f1c', { sw: 0, op: .34 });
  // The neck, and the ear behind the hair.
  const n = f.shape([[-3.4, -9.4, 1], [.6, -8.4], [5, -3], [5, 5], [1.6, 5.2], [-2.2, 2.4, 1]], skin, { sw: .8 }); f.shade(n, [[-16, -6.6], [-6, -5.8], [-1, -4], [1.4, 2], [3, 6], [8, 4], [6, -14], [-16, -14]], { tone: .17, op: 0, sw: .8 });
  // The high collar of her dress, as one wore it by day.
  const c = f.shape([[-6.2, -11.8, 1], [-3.2, -10, 1], [-2, -6], [-1.9, -1], [-2.6, 2.9, 1], [-5.2, 3, 1], [-4.9, -1], [-5.1, -6]], collar, { sw: .8 }); f.shade(c, [[-12, -6], [-6, -5], [-1, -3.6], [0, -12], [-12, -13]], { tone: .24, op: 0, sw: .8 }); f.line([[-3, -9.9], [-1.7, -6], [-1.5, -1], [-2.3, 2.8]], { sw: 1.5 }).line([[-3, -9.7], [-1.7, -6], [-1.5, -1], [-2.3, 2.6]], { sw: .9, stroke: '#eee6d6' });
  const e = f.shape([[1.2, 4], [.2, 5.8], [1, 8], [3.4, 9.9], [6.6, 10.7], [8.4, 9], [6, 5]], skin, { sw: .7 }); f.inside(e, () => f.shape([[0, 4], [2.4, 6.6], [5, 8], [9, 8.6], [9, 3]], '#1a0f1c', { sw: 0, op: .2 }), { sw: .7 }); f.line([[2, 6.4], [3.6, 7.9], [6.2, 8.8]], { sw: .4 });
  const s = f.shape([[.4, -6.6], [3.4, -8.4], [8.4, -9.3], [13.4, -8.9], [18.2, -6.4], [21.4, -2.2], [21.9, 2], [19.8, 5.9], [15.6, 8.5], [10.6, 9.2], [6.4, 8.5], [3.6, 6.8], [2, 4.2], [.8, 1.2], [.2, -2.4]], GOLDEN, { sw: .8 });
  f.inside(s, () => {
    f.shape([[-1, -2], [4, -2.4], [11, -4.4], [17, -4], [23, -1], [23, -12], [-2, -12]], HONEY, { sw: 0, op: .65 }); f.shape([[2, 4.4], [6, 7], [5.4, 3.6], [8.6, 0], [9.4, -5], [6, -9], [0, -9], [0, 0]], ROOT, { sw: 0, op: .24 });
    const comb = (n, at, from, to) => Array.from({ length: n }, (_, i) => strand(at + i * 360 / n, from + i % 3 * .12, to - i % 4 * .2)).filter(l => l.length > 2); f.lines(comb(26, 0, .45, 3.1), { sw: .5, stroke: ROOT }); f.lines(comb(19, 5, .9, 1.9), { sw: 1, stroke: LIGHT });
  }, { sw: .8 });
  // Some short hair on the nape.
  f.lines([[[.6, -1.4], [-1.2, -1.8], [-2.4, -1]], [[.4, .8], [-1, 1], [-1.8, 1.8]], [[.4, -3.6], [-1.6, -4.4], [-3.2, -4]]], { sw: .45, stroke: HONEY });
  // What has come out of the knot lies over the cushion, in waves.
  if (lying) { const tail = f.shape([[3, -6], [3.4, -9.4], [6.8, -12.6], [11.6, -13.4], [15.6, -15.4], [18.4, -18.6, 1], [18.8, -14.8], [16.6, -11.8], [20, -12.6], [23.4, -15.4, 1], [22.6, -11.6], [18.4, -9.4], [12.6, -9.8], [9.4, -8.6], [7.6, -5.6]], GOLDEN, { sw: .8 });
  f.inside(tail, () => { f.shape([[2, -10], [7, -13], [12, -13.6], [17, -16], [20, -20], [2, -20]], HONEY, { sw: 0, op: .6 }); f.lines([[[4.6, -6.4], [5.4, -9.2], [8.6, -11.2], [13, -11.8], [16.4, -13.8], [17.8, -16.4]], [[6, -6.4], [7.2, -8.8], [10.4, -10.4], [15, -10.8], [19, -11.2], [21.8, -13]]], { sw: .5, stroke: ROOT }); f.lines([[[5.6, -7.6], [7.4, -10], [11.4, -11]], [[15.4, -10.2], [18.6, -10.4], [21, -11.6]]], { sw: .9, stroke: LIGHT }); }, { sw: .8 }); }
  // The knot: two thick locks, one twisted over the other.
  const low = f.shape([[-.6, -5.6], [1, -8.4], [4.6, -9], [7.8, -7.2], [8.4, -4.6], [5, -4.6], [2, -5]], GOLDEN, { sw: .8 }); f.inside(low, () => { f.shape([[-2, -6.6], [4, -7], [9, -5.6], [9, -10], [-2, -10]], HONEY, { sw: 0, op: .8 }); f.lines([[[.6, -6.2], [2.8, -7.6], [5.6, -7.2], [7.6, -5.4]]], { sw: .45, stroke: ROOT }); }, { sw: .8 });
  const up = f.shape([[-.9, -4.4], [-.4, -1.8], [2.6, -.4], [6, -1.2], [8.6, -3.6], [8, -6.2], [5.2, -5.4], [2.6, -4.8], [.8, -6.4]], GOLDEN, { sw: .8 }); f.inside(up, () => { f.lines([[[.2, -4.2], [1.6, -2.4], [4.4, -2.4], [7.4, -4.6]], [[1, -5.2], [2.8, -3.8], [5.2, -4], [7.2, -5.4]]], { sw: .45, stroke: ROOT }); f.lines([[[.2, -2.9], [2.4, -1.3], [5.2, -1.8]]], { sw: .9, stroke: LIGHT }); }, { sw: .8 });
}
/** A point on something round that lies along a sofa: `rows` are its sections, each with the place along it, half the width and the height; `a` is the way round, in degrees from the top, towards us. */
const over = (at, rows, y, lift = 0) => (x, a) => { const i = Math.max(0, Math.min(rows.length - 2, rows.findIndex(r => r[0] > x) - 1)), [p, q] = [rows[i], rows[i + 1]], t = (x - p[0]) / (q[0] - p[0]), w = p[1] + (q[1] - p[1]) * t + lift, h = p[2] + (q[2] - p[2]) * t + lift, r = a * Math.PI / 180; return at([x, y - Math.sin(r) * w, .5 + Math.cos(r) * h]); };
/** What one sees of the back of her dress, over the edge of the sheet: the seam with its small buttons, the yoke, the darts. `at` takes a point of the sofa to the drawing. */
export function triciaBack(f, at, rows, y) {
  const on = over(at, rows, y), along = (a, l) => l.map(x => on(x, a));
  f.line(along(12, [0, .1, .2, .3, .4, .47, .53]), { sw: .5 }); for (let x = .13; x < .53; x += .06) { const [u, v] = on(x, 16); f.dot(u, v, .7, '#3f3247', .3); }
  f.line([-50, -25, 0, 25, 48].map(a => on(.4 - Math.abs(a) * .0008, a)), { sw: .5 }); f.lines([along(44, [.1, .18, .26, .32]), along(-20, [.1, .18, .26, .32])], { sw: .42, op: .75 }); f.lines([along(70, [.14, .2, .27]), along(58, [.12, .16, .21])], { sw: .4, op: .6 });
}
/** The folds of the sheet: the edge turned down at her waist, the legs under it, the cloth drawn tight from one to the other. */
export function sheeted(f, at, rows, y) {
  const on = over(at, rows, y, .014), along = (a, l) => l.map(x => on(x, a)); f.line([-60, -30, 0, 30, 60, 85].map(a => on(.045 + Math.sin(a / 14) * .004, a)), { sw: .6 });
  f.lines([along(8, [-.74, -.6, -.45, -.3]), [on(-.12, 62), on(-.24, 44), on(-.36, 20)], [on(-.02, 66), on(-.12, 40), on(-.18, 12)], [on(-.5, 70), on(-.6, 46), on(-.68, 20)], [on(-.3, 78), on(-.44, 58), on(-.54, 40)], [on(-.79, 60), on(-.73, 40), on(-.71, 12)]], { sw: .5, op: .6 });
}
/** Her arm, that hangs to the floor in the mauve sleeve of a widow; the hand has no wedding ring. Origin at the wrist; `m` is the middle of the sleeve, from under the sheet down. */
export function triciaArm(f, m) {
  hand(f, { ...VIEW.hangNear, ...LADY, skin: PALE, sw: .7, at: [0, .6], elbow: [...m[1].slice(0, 2), -1] });
  const l = [], r = []; m.forEach(([x, y, w], i) => { const a = m[Math.max(0, i - 1)], b = m[Math.min(m.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, end = i && i < m.length - 1 ? [] : [1]; l.push([x - dy / d * w, y + dx / d * w, ...end]); r.push([x + dy / d * w, y - dx / d * w, ...end]); });
  const s = f.shape([...l, ...r.reverse()], MAUVE, { sw: .8 }), [x0, y0] = m[0]; f.shade(s, [[x0 - 8, y0 + 4], [x0 - 2, y0 + 3], [-1.6, 9], [-1.2, 0], [-9, -1]], { tone: .24, op: .4, sw: .8 });
  f.shape([[-3.5, 3.4, 1], [3.5, 3.4, 1], [3.3, .2, 1], [-3.3, .2, 1]], '#eee6d6', { sw: .7 });
}
