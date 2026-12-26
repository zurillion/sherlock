// The old man, that is Holmes with whiskers, a stoop and the patched ulster of the closet: head,
// collar and coat in one place, because every pose has to put them together in the same way.
// Centimetres, y upwards. The head and the collar have their origin at the point of the chin.
import { INK } from './kit.mjs';
import { face } from './heads.mjs';
import { SKIN, ULSTER, grip, shoe, tube } from './parts.mjs';
import { edges } from './figure.mjs';

const HOAR = '#ece4d2', ASH = '#d6cbb4', FELT = '#4a3a2a', FACING = '#83744f', TROUSERS = '#4a4038', BOOT = '#3a2a20', RUST = '#8a5a3a', MOSS = '#4e5a48', WOOD = '#7a5a34', KERCHIEF = '#7d3b34', SHADE = '#1a0f1c';
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** The checks of the cloth between its two edges, given by as many points: they bend with it.
 *  `across` threads go from end to end, `along` turn round it, bulging by `bow`. */
export function plaid(f, s, left, right, { across = 7, along = 9, bow = 0, sw = .3, op = .5 } = {}) {
  const at = (line, t) => { const q = t * (line.length - 1), i = Math.min(line.length - 2, Math.floor(q)); return mix(line[i], line[i + 1], q - i); };
  f.inside(s, () => {
    for (let i = 1; i < across; i++) f.line(left.map((p, n) => mix(p, right[n], i / across)), { sw: i % 2 ? sw : sw * 1.7, op });
    for (let i = 0; i <= along; i++) { const a = at(left, i / along), b = at(right, i / along), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = mix(a, b, .5); f.line([a, [m[0] + (b[1] - a[1]) / l * bow, m[1] - (b[0] - a[0]) / l * bow], b], { sw: i % 2 ? sw : sw * 1.7, op }); }
  }, { sw: 0 });
}
/** A patch, a little askew, with the stitches over its edge. */
export function patch(f, x, y, w, h, turn, fill) {
  f.put({ x, y, turn }, () => {
    const c = [[-w, -h * .94], [w * .96, -h], [w, h * .95], [-w * .95, h]]; f.shape(c.map(p => [...p, 1]), fill, { sw: .36 }); f.hatch(c.map(p => [...p, 1]), { angle: 28, gap: 1.5, sw: .2, op: .45 });
    c.forEach((a, i) => { const b = c[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 1.9), u = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; for (let k = 0; k < n; k++) { const m = mix(a, b, (k + .5) / n); f.line([[m[0] - u[0] * .55, m[1] - u[1] * .55], [m[0] + u[0] * .8, m[1] + u[1] * .8]], { sw: .34, stroke: '#d9cba6' }); } });
  });
}
/** A stick cut from a hedge, from its knob to its foot. */
export function stick(f, a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[1] - a[1]) / l, (a[0] - b[0]) / l], at = (k, w = 0) => { const m = mix(a, b, k), o = Math.sin(k * 11) * .7 + w; return [m[0] + u[0] * o, m[1] + u[1] * o]; }, R = [0, .16, .34, .5, .68, .84, 1], w = k => 1.75 - k * .55;
  const s = f.shape([...R.map(k => at(k, w(k))), ...[...R].reverse().map(k => at(k, -w(k)))], WOOD, { sw: .55 }); f.shade(s, [...R.map(k => at(k, .2)), ...[...R].reverse().map(k => at(k, 3))], { op: 0, tone: .3, sw: .55 });
  for (const [k, side] of [[.2, 1], [.42, -1], [.66, 1], [.86, -1]]) { const p = at(k, side * w(k) * .8); f.shape([[p[0] - .5, p[1] + 1.7], [p[0] + side * -1.1, p[1] + .2], [p[0] - .4, p[1] - 1.6], [p[0] + side * -.2, p[1]]], '#5c4124', { sw: .36 }); }
  f.shape([at(.975, 1.5), at(.975, -1.5), at(1.004, -1.3), at(1.004, 1.3)], '#2c2622', { sw: .4 });
}
/** The hand that lies over the knob: the wrist to the left, the knuckles in a row that goes away from us,
 *  the four fingers bent down over the wood, the little one nearest. Origin on the knob. */
export function resting(f, x, y, { turn = 0, size = 1 } = {}) {
  f.put({ x, y, turn, size }, () => {
    const s = f.shape([[-11, 3.5, 1], [-6, 4.6], [-1, 6], [4, 6.9], [8, 6.2], [9.6, 4], [8.6, 1], [4, -1.4], [-.4, -2.4], [-4, -3.4], [-11, -3.4, 1]], SKIN, { sw: .5 });
    f.shade(s, [[-12, -.8], [-5, -1], [-1, .4], [1, -4], [-12, -7]], { op: 0, tone: .16, sw: .5 });
    for (const [a, b, l, w] of [[8.3, 4.2, 6.6, 1.25], [5.9, 4.1, 8, 1.4], [3.2, 3.1, 7.8, 1.42], [.5, 1.7, 6.4, 1.3]]) {
      const o = [[a - w, b, 1], [a - w * .72, b - l * .45], [a - w * .5, b - l + .9], [a + w * .3, b - l], [a + w * 1.15, b - l + .9], [a + w * 1.3, b - l * .45], [a + w, b, 1]];
      const q = f.shape(o, SKIN, { sw: 0 }); f.inside(q, () => f.shape([[a - w * 2, b + 1], [a - w * .3, b + 1], [a + w * .1, b - l * .5], [a + w * .2, b - l - 1], [a - w * 2, b - l - 1]], SHADE, { sw: 0, op: .13 }), { sw: 0 }); f.line(o, { sw: .44 });
      f.line([[a - w * .4, b - l * .5], [a + w * .7, b - l * .46]], { sw: .26, op: .7 }).line([[a - w * .8, b + .2], [a, b + 1], [a + w * .8, b + .3]], { sw: .3, op: .8 });
    }
    f.lines([[[-7, 2.9], [-3, 3.6], [-.4, 3]], [[-6, 1], [-3, 1.2], [-1.2, .9]], [[-3.6, 4.7], [.4, 5.2], [2.6, 4.8]]], { sw: .28, op: .7 });
  });
}

/** The stick with both hands on it: the near one over the knob, the far one round the wood below. The near
 *  sleeve comes after, so that the wrist goes into it. */
export function leaning(f, knob, foot, { below = 17, size = 1 } = {}) {
  const k = below / Math.hypot(foot[0] - knob[0], foot[1] - knob[1]), [x, y] = mix(knob, foot, k);
  stick(f, knob, foot); grip(f, x - .4, y, { wx: 4.2, wy: 8.6, size: .94 * size, thumb: false }); resting(f, knob[0] - 2.4, knob[1] - 1, { turn: 3, size });
}
/** A sleeve along its middle line, with the checks that turn round it. */
export function sleeve(f, line, { across = 4, bow = -1.4 } = {}) {
  let long = 0; line.forEach((p, i) => { if (i) long += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]); });
  const [a, b] = edges(line); return tube(f, line, ULSTER, { sleeve: true, op: .35, pattern: s => plaid(f, s, a, b, { across, along: Math.round(long / 5), bow }) });
}
/** The coat from the collar to the lap of somebody who sits: the same stoop as on his feet. Origin at the
 *  point of the chin, which comes before the chest; `lean` moves the hips back. */
export function trunk(f, { lean = 0, low = -66 } = {}) {
  const at = p => [p[0] + lean * p[1] / 60, Math.max(low, p[1]), ...p.slice(2)];
  collar.behind(f); const coat = f.shape([[-11, 3.6], [-18, 3], [-26, -2], [-31.8, -11], [-33.6, -24], [-32.4, -40], [-32.6, -66, 1], [5, -66, 1], [4.4, -42], [6.4, -27], [8.6, -15], [8, -7.4], [3, -2], [-4, 2]].map(at), ULSTER);
  plaid(f, coat, [[-29, 3], [-34, -23], [-32.4, -44], [-33, -66]].map(at), [[7, 1], [8.6, -23], [4.6, -44], [5, -66]].map(at), { across: 8, along: 14, bow: 1.6 }); f.shade(coat, [[-43, 7], [-24, 3], [-26, -21], [-23.6, -47], [-24, -70], [-47, -70]].map(at), { op: .35 });
  f.line([[-2.2, -31], [-3.6, -46], [-3.6, -66]].map(at), { sw: .6 }); for (const y of [-41, -55]) { const [x, z] = at([-.2, y]); f.dot(x, z, 1.5, '#2c1c12', .4); f.dot(x - .4, z + .4, .4, '#8b7355'); }
  collar.front(f);
}

/** Where the near sleeve is sewn to the shoulder, over both; the same origin as the trunk. */
const seam = f => f.line([[-23, .6], [-17.8, -5.4], [-16.4, -13]], { sw: .42, op: .85 });

/** Whiskers, spectacles and hat over the face of Holmes. The moods are the ones of the face. */
export function oldHead(f, mood = {}) {
  const up = (mood.brow ?? 0) * .7;
  // Long hair behind the ear, down to the collar.
  const hair = f.shape([[-3.4, 19], [-9.2, 19], [-11, 14], [-11.4, 8], [-12, 3], [-13.6, -.6, 1], [-11.2, -.2], [-10.8, -3.4, 1], [-8.8, -1.4], [-7.6, -4, 1], [-5.6, -.6], [-3.6, 3], [-3, 9]], ASH, { sw: .52 });
  f.shade(hair, [[-13, 20], [-9, 19], [-9, 8], [-7.6, 1], [-7, -6], [-15, -6]], { angle: 78, gap: 1.1, tone: .14, op: .35, sw: .52 }); f.lines([[[-6.4, 18], [-7.4, 11], [-7, 4], [-7.8, -1]], [[-8.4, 17], [-9.6, 10], [-9.6, 3], [-10.6, -1]], [[-5.4, 8], [-5.2, 3], [-6.2, -1]]], { sw: .34, op: .7 });
  face(f, mood);
  // What the years would have done: furrows, bags, a fold beside the nose.
  f.lines([[[.2, 17], [2.6, 16.8], [5.6, 17.2]], [[.9, 10.6], [2.4, 9.9], [4, 10.3]], [[1.4, 9.7], [2.6, 9.2], [3.8, 9.5]], [[-.6, 13.2], [-1.7, 13.9]], [[-.6, 12.5], [-1.8, 12.3]], [[-.4, 11.8], [-1.5, 11]]], { sw: .27, op: .75 });
  // The whisker starts under the hat, passes before the ear and becomes beard along the jaw.
  const beard = f.shape([[-1.5, 18.6], [-3.4, 18.4], [-3.3, 14], [-3.4, 10.6], [-4.9, 8.2], [-6.7, 4.6], [-7, 0], [-6, -4.4], [-4.3, -7.4], [-4.1, -9.6, 1], [-2.5, -9.4], [-1.1, -12.2], [-.8, -14.6, 1], [1, -13.2], [3, -15.4], [4.4, -18.4, 1], [5.4, -14.8], [7, -13], [7.9, -13.6, 1], [8.3, -9.4], [9.4, -4.6], [9.5, .2], [8.9, 3.6], [7.4, 5.8], [4.6, 6.4], [1.8, 6.6], [-.2, 8.6], [-1.3, 11.6], [-1.2, 15]], HOAR, { sw: .56 });
  f.shade(beard, [[-3, 11], [-2.6, 6], [-3, 1], [-1.4, -4], [1.4, -8], [4.2, -11], [8, -9.6], [12, -8], [8, -22], [-10, -14], [-10, 8]], { tone: .13, angle: 74, gap: 1.15, op: .32, sw: .56 });
  f.lines([[[-2.4, 17], [-2.3, 12.6], [-1.9, 9.4]], [[-3.6, 9], [-4.6, 5], [-4.6, .6], [-3.4, -4]], [[-1.8, 7.4], [-3, 3.4], [-2.8, -1.6], [-1.6, -7]], [[.2, 4.6], [-.8, 0], [-.2, -5], [1, -10]], [[2.6, 1.2], [1.8, -3.4], [2.8, -8.6], [3.8, -13]], [[5, .8], [4.8, -4], [5.4, -9], [5.2, -12.6]], [[7.4, 1.2], [7.6, -3.4], [7, -8.4]], [[-5.8, 2], [-5.8, -1.4], [-5, -4]]], { sw: .33, op: .72 });
  // Mouth, half hidden, then the moustache that falls on either side of it.
  f.shape([[3.6, 3.9], [6, 4.4], [8.4, 3.6], [7.7, 2.7], [6, 2.5], [4.4, 2.8]], '#4a2422', { sw: 0 }); f.shape([[4.8, 2.9], [6, 3.1], [7.5, 2.9], [6.9, 2.2], [6, 2], [5.3, 2.2]], '#a8685a', { sw: .24 });
  const lip = f.shape([[7, 7.7], [5, 7.9], [2.8, 6.8], [1, 4.4], [-.6, 1.4], [-2.6, .2, 1], [.4, -.2], [2.6, 1.2], [4.4, 3], [6.6, 4.3], [8.2, 3], [9.6, .8, 1], [10.1, 2.8], [9.6, 5.2], [8.6, 7]], '#f7f1e2', { sw: .5 });
  f.inside(lip, () => f.lines([[[6.2, 7], [4, 5.6], [1.8, 3], [-.2, .8]], [[6.6, 6], [4.6, 4.4], [2.6, 2]], [[7.4, 6.8], [8.8, 4.8], [9.4, 2.4]]], { sw: .3, op: .65 }), { sw: 0 });
  // Bushy brows, then the spectacles: the far glass is behind the nose.
  f.shape([[-.8, 14.7 + up * .4], [.4, 16.5 + up], [2.4, 17 + up], [4.4, 16.1 + up * .7], [4.9, 14.8 + up * .4], [3.4, 15.2 + up * .8], [1.4, 15.1 + up * .7]], '#f7f1e2', { sw: .4 }); f.shape([[5.5, 14.9], [6, 16.2], [7.3, 16.5], [8.3, 15.2], [7.2, 15.1]], '#f7f1e2', { sw: .38 }); f.lines([[[.8, 15.7 + up], [1.2, 16.6 + up]], [[2.2, 15.7 + up], [2.7, 16.7 + up]], [[3.5, 15.6 + up], [3.9, 16.3 + up]]], { sw: .26, op: .7 });
  f.raw(`<ellipse cx="7.3" cy="-12.7" rx="1.35" ry="2.15" fill="rgba(214,230,226,.3)" stroke="${INK}" stroke-width=".46"/>`);
  f.shape([[5.5, 14.2], [6.9, 12.5], [8.2, 11], [7.4, 10.2], [5.4, 11]], SKIN, { sw: 0 }); f.line([[5.4, 14.4], [7, 12.5], [9, 10]], { sw: .6 });
  f.raw(`<ellipse cx="2.45" cy="-12.8" rx="2.4" ry="2.5" fill="rgba(214,230,226,.3)" stroke="${INK}" stroke-width=".5"/>`); f.line([[4.75, 13.4], [5.6, 13.9], [6.3, 13.2]], { sw: .5 }).line([[.1, 13.2], [-1.8, 13.1], [-4.2, 12.8]], { sw: .5 }).line([[1.1, 13.9], [2.2, 14.6]], { sw: .4, stroke: '#ffffff', op: .8 });
  // The hat, down on the forehead: its shadow, crown, band and the limp brim.
  f.put({ x: -.3, y: 1.5, turn: 1 }, () => {
  f.shape([[-3, 18.4], [-1.2, 15.9], [3, 16], [7.4, 15.8], [7.9, 18.4]], SHADE, { sw: 0, op: .2 });
  const hat = f.shape([[-9.6, 17.4], [-10.2, 21.6], [-9, 26.4], [-5.8, 28.6], [-2.6, 27.6], [.2, 26.5], [3.2, 28], [6.4, 26.8], [8.2, 22.6], [8.6, 17.8], [0, 17]], FELT, { sw: .6 }); f.shade(hat, [[-12, 30], [-6, 29], [-5.6, 23], [-6, 15], [-12, 15]], { op: .45, sw: .6 });
  f.lines([[[-4.2, 28], [-2, 25.6], [.4, 24.4], [2.6, 25.4], [3.6, 27.6]], [[-1.6, 25], [-1.8, 22.8]], [[6, 24.6], [6.8, 22.4]]], { sw: .42, op: .85 }); f.shape([[-9.8, 21.4], [-4, 20.6], [2, 20.5], [8.4, 21.3], [8.6, 17.6], [0, 16.8], [-9.7, 17.6]], '#241812', { sw: .45 });
  const brim = f.shape([[-17, 13.4], [-15.4, 16.2], [-11.6, 18.6], [-6, 18.5], [0, 17.9], [6, 18.6], [10.6, 18.6], [14.6, 15.8], [16.2, 12.2], [13, 13.2], [8.6, 15.4], [3, 16.3], [-3, 16], [-8.4, 14.8], [-13, 13]], FELT, { sw: .6 });
  f.shade(brim, [[-18, 12], [-13, 14.4], [-8, 16], [-2, 17], [4, 17.2], [10, 16.2], [17, 13], [14, 10], [-14, 9]], { op: 0, tone: .26, sw: .6 }); f.line([[-14.8, 15.6], [-11, 17.6], [-6, 17.4]], { sw: .34, stroke: '#8b7355', op: .8 });
  });
}

/** The collar that goes round the neck and runs on into the lapels, crossed on the chest. `behind` first,
 *  then the coat, then `front`, then the head. */
export const collar = {
  behind(f) { f.shape([[-2, 2], [-9, 4.4], [-14, 2.4], [-17.4, -3], [-17, -9], [-6, -12], [4, -9], [6, -2]], '#6b5e40', { sw: .56 }); f.shape([[-8, 5], [-9, -1], [-10.6, -8], [2, -14], [5, -6], [4.6, 2]], SKIN, { sw: .5 }); f.shape([[-8, 5], [-9, -1], [-10.6, -8], [2, -14], [5, -6], [4.6, 2]], SHADE, { sw: 0, op: .34 }); },
  front(f) {
    // Waistcoat and neckerchief, in the opening: a dark ground, so that the beard is read by itself.
    f.shape([[-9, -5], [3.4, -4], [5, -12], [-1.4, -29], [-8, -18]], '#54473c', { sw: .5 }); f.shape([[-9, -2], [3.4, -2], [4.4, -9], [2, -14.6], [-1.4, -18.4], [-5.4, -14.6], [-8.8, -9]], KERCHIEF, { sw: .5 }); f.lines([[[-8.2, -6], [-5, -11], [-1.8, -15]], [[-6.6, -4], [-3.6, -9.6], [-1.2, -13]], [[3, -6], [1.4, -11], [-.8, -15]]], { sw: .34, op: .8 }); f.line([[-1.6, -17], [-1.9, -28]], { sw: .4 }); f.dot(-.6, -20, .7, '#2c1c12', .3); f.dot(-.9, -24.6, .7, '#2c1c12', .3);
    const far = f.shape([[3, -1], [6.4, -3.6], [9.4, -8.4], [8.8, -11.6, 1], [6.4, -12, 1], [8.4, -14.6, 1], [4.8, -23], [-2, -31, 1], [1.2, -19], [2.2, -9]], FACING, { sw: .56 }); f.shade(far, [[-4, -33], [2, -28], [4, -18], [3.6, -6], [0, -6], [-1, -20]], { op: 0, tone: .16, sw: .56 }); f.line([[6.4, -12], [3.6, -11.4]], { sw: .42 });
    const near = f.shape([[-8, 3.4], [-12.4, .4], [-15.8, -5.4], [-15.4, -12, 1], [-10.8, -11.6, 1], [-14.4, -16.8, 1], [-9.8, -24], [-2, -31, 1], [-3.8, -21], [-6.4, -11.4], [-7.6, -3.4]], FACING, { sw: .6 }); f.shade(near, [[-18, 4], [-11.6, 1], [-12, -8], [-11, -18], [-3.4, -31], [-10, -34], [-20, -18]], { angle: 66, gap: 1.6, op: .4, tone: .2, sw: .6 });
    f.lines([[[-10.8, -11.6], [-7.2, -9.4]], [[-9.8, 1], [-11.2, -4.4], [-9.8, -9.6]]], { sw: .42 });
  },
};

export function oldStanding(f) {
  shoe(f, 11.6, 9.4, { fill: BOOT }); shoe(f, -9.4, 8.4, { fill: BOOT }); tube(f, [[9.4, 40, 8.2], [11.8, 25, 7.8], [11.2, 7.4, 7.2]], TROUSERS); tube(f, [[-9.4, 40, 8.8], [-8, 25, 8.4], [-9, 6.4, 7.8]], TROUSERS);
  f.lines([[[6, 13], [11, 11], [17, 12.6]], [[8, 18], [13, 16.4]], [[-15, 12.4], [-9, 10], [-3, 11.4]], [[-12, 17.6], [-6, 16]]], { sw: .42, op: .8 });
  // The far arm, behind the chest and the stick.
  const farL = [[14, 136], [17, 116], [22, 96]], farR = [[23, 133.6], [31.4, 115], [33.4, 96.6]];
  const far = f.shape([[12, 137], [22, 134.6], [28.6, 125], [33, 110], [34.2, 95.2, 1], [28, 93.4], [21.6, 94, 1], [18, 104], [12, 116]], ULSTER, { sw: .62 }); plaid(f, far, farL, farR, { across: 4, along: 8, bow: 1.6 }); f.shade(far, [[8, 138], [19, 134], [22.6, 122], [25, 108], [25, 92], [8, 92]], { op: .35, tone: .3 }); f.lines([[[31, 116], [27, 113.4], [23.6, 113.6]], [[32, 111], [28.4, 109.6]]], { sw: .42 });
  f.put({ x: 13, y: 139 }, () => collar.behind(f));
  const coat = f.shape([[2, 142.6], [-5, 142], [-13, 137], [-18.8, 128], [-20.6, 115], [-18.8, 101], [-18.6, 84], [-20.4, 60], [-23, 38], [-24, 27, 1], [-15, 23.8], [-5, 22], [4, 21.6], [9.4, 21.8, 1], [15, 22.4], [22.4, 25, 1], [22, 42], [19.8, 62], [17, 84], [16.6, 98], [19, 112], [21.6, 124], [21, 131.6], [16, 137], [9, 141]], ULSTER);
  plaid(f, coat, [[-16, 142], [-21, 116], [-19, 86], [-22, 54], [-25, 22]], [[20, 140], [21.6, 116], [17, 86], [21, 54], [23, 21]], { across: 8, along: 22, bow: 1.6 });
  f.shade(coat, [[-30, 146], [-11, 142], [-13, 118], [-10.6, 92], [-12.4, 60], [-15, 18], [-34, 18]], { op: .35 });
  f.inside(coat, () => f.shape([[-24, 96], [20, 98], [19, 88.6], [4, 85], [-24, 85]], SHADE, { sw: 0, op: .22 }), { sw: .62 });
  // The edge of the front, the buttons, and the folds that fall from the chest and the seat.
  f.line([[10.6, 109], [8.6, 90], [8.4, 60], [9.4, 22]], { sw: .62 }).lines([[[-8, 86], [-10.6, 60], [-13, 28]], [[1.4, 84], [-.4, 58], [-1, 30]], [[15, 84], [16.6, 58], [18, 30]], [[-15.4, 80], [-17.4, 58], [-19.4, 38]]], { sw: .44, op: .8 });
  for (const y of [82, 66, 50]) { f.dot(12.2, y, 1.5, '#2c1c12', .4); f.dot(11.8, y + .4, .4, '#8b7355'); }
  patch(f, -6.4, 47, 4.6, 5.6, 6, RUST); patch(f, 15.4, 38.6, 3.4, 4.4, -5, MOSS);
  f.put({ x: 13, y: 139 }, () => collar.front(f));
  leaning(f, [25.8, 103], [30.6, .6]);
  // The near arm: down to the elbow, then forward to the knob.
  const near = f.shape([[-6, 139.6], [-9, 139.4], [-17, 131.6], [-21.8, 118], [-22.8, 104], [-19, 94], [-10, 90], [3, 90.8], [15.6, 93.6, 1], [16.8, 99.4], [16.6, 105.2, 1], [6, 105.6], [-3, 108.2], [-4.6, 113], [-3, 123], [-3.8, 132]], ULSTER, { sw: 0 }); plaid(f, near, [[-7, 141], [-18, 131], [-23, 114], [-22.6, 100], [-14, 90], [0, 90], [17, 93]], [[-4, 138], [-3, 128], [-3.6, 118], [-4.4, 111], [-3, 107], [4, 105.6], [17, 105.4]], { across: 4, along: 15, bow: -1.4 });
  f.shade(near, [[-24, 140], [-13, 137], [-16.4, 120], [-16, 104], [-9, 96.4], [16, 97.4], [18, 88], [-26, 86]], { op: .35, sw: 0 });
  f.line([[-9, 139.4], [-17, 131.6], [-21.8, 118], [-22.8, 104], [-19, 94], [-10, 90], [3, 90.8], [15.6, 93.6]], { sw: .62 }).line([[15.6, 93.6], [16.8, 99.4], [16.6, 105.2]], { sw: .62 }).line([[16.6, 105.2], [6, 105.6], [-3, 108.2], [-4.6, 113], [-3.4, 119]], { sw: .62 });
  f.lines([[[-9, 139.4], [-4.2, 133], [-3, 124]], [[-4.6, 111.6], [-9, 108], [-12.4, 107.4]], [[-3.6, 109], [-7, 104.6]], [[-21, 108], [-17.4, 106.6]]], { sw: .42, op: .85 }); patch(f, -14.6, 98.6, 4.4, 4.9, 38, MOSS);
  f.put({ x: 13, y: 139, turn: -4 }, () => oldHead(f));
}

/** In an armchair, both hands on the stick between the knees. `lap` draws the legs and the skirts of the coat. */
export function oldSeated(f, { knob, foot, lap }) {
  const chin = [9, 101], [x, y] = knob; f.put({ x: chin[0], y: chin[1] }, () => trunk(f, { lean: 1, low: -48 })); lap();
  sleeve(f, [[16.4, 93, 5], [Math.max(29, x + 11), 80, 6.6], [Math.max(29, x + 12), 66, 6.6], [x + 6, y - 6, 5.6]], { bow: 1.4 }); leaning(f, knob, foot, { below: 16, size: .96 });
  sleeve(f, [[-12.8, 94.6, 5.4], [-19.4, 81, 7.6], [-16.4, 68.6, 7.2], [-6, y - .6, 6.6], [x - 9.4, y + .6, 5.6]]); patch(f, -20.4, 72, 3.6, 4.2, 24, MOSS); f.put({ x: chin[0], y: chin[1] }, () => seam(f)); f.put({ x: chin[0], y: chin[1], turn: -3 }, () => oldHead(f));
}
/** On a bench, from the side. */
export function oldPassenger(f, { lap }) {
  f.put({ x: 13, y: 102 }, () => trunk(f, { lean: 4, low: -56 })); lap(); const knob = [35, 75];
  sleeve(f, [[20, 94, 5], [32, 82, 6.4], [38, 73, 6.2], [40.4, 65, 5.4]], { bow: 1.4 }); leaning(f, knob, [41, -3], { below: 15.6, size: .96 });
  sleeve(f, [[-8.8, 95.6, 5.4], [-14.4, 82, 7.8], [-9, 69, 7.4], [6, 69, 6.8], [24.6, 74.6, 5.8]]); patch(f, -12.4, 71.6, 3.6, 4.2, 30, MOSS); f.put({ x: 13, y: 102 }, () => seam(f)); f.put({ x: 13, y: 102, turn: -3 }, () => oldHead(f));
}
/** In a cab, from the waist up. */
export function oldRiding(f) {
  const at = { x: 8, y: -5 }; f.put(at, () => trunk(f)); sleeve(f, [[12, -13, 5.6], [19.4, -26, 7], [19.4, -42, 7.4], [16, -62, 7.6]], { bow: 1.4 }); sleeve(f, [[-14, -11, 5.4], [-20.6, -26, 7.8], [-22, -42, 7.8], [-18, -62, 7.6]]); f.put(at, () => seam(f)); f.put({ ...at, turn: -3 }, () => oldHead(f));
}
/** The checks of a skirt that lies on the thighs and falls from the knees. */
export const lapChecks = (f, s, left, right) => plaid(f, s, left, right, { across: 5, along: 13, bow: 1 });
export const lapPatch = (f, x, y) => patch(f, x, y, 3.4, 4.2, -8, RUST);
