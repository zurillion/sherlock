// The three servants of the Browns: the gardener (8), the cook (9), who is his wife, and the maid (10).
// The game says what they do and what they heard, never how they look. Their clothes are those of the
// first years of the Nineties: see ACCURATEZZA-STORICA.md. Centimetres, y upwards, feet at the origin;
// the heads have their origin at the chin, like the others.
import { bowler, ear } from './heads.mjs';
import { VIEW, hand, reach, BUILD } from './hands.mjs';
import { limb, neck, shoe, tube } from './parts.mjs';

const DARK = '#1a0f1c', WHITE = '#f6f0e2', EYE = '#fff9ee', LEATHER = '#4a3020', BRASS = '#c79a3f';

/** The two eyes: white, iris, the upper lid as a thick line. `list`: [x, half width, how open]. */
function eyes(f, y, list, colour, { look = .3, iris = .68, lid = .5 } = {}) {
  for (const [x, w, h] of list) {
    const s = f.shape([[x - w, y - .2, 1], [x - w * .1, y + h], [x + w, y - .05, 1], [x, y - h * .85]], EYE, { sw: .18 });
    f.inside(s, () => { f.dot(x + look, y, iris, colour).dot(x + look, y, iris * .5, '#1a1014').dot(x + look + iris * .3, y + iris * .42, iris * .24, '#ffffff'); }, { sw: 0 });
    f.line([[x - w - .1, y - .2], [x - w * .1, y + h + .1], [x + w + .1, y]], { sw: lid });
  }
}
/** Red in the cheeks, that fades towards the edges. */
const blush = (f, x, y, w, h, colour, op) => { for (const [k, o] of [[1.35, .5], [1, .7], [.6, .8]]) f.shape([[-w * k, 0], [0, h * k], [w * k, h * .1], [0, -h * k]].map(([a, b]) => [x + a, y + b]), colour, { sw: 0, op: op * o }); };
/** A small print on a cotton: a sprig every few centimetres, in rows that alternate. One path for the flowers and one for the leaves. */
const sprigs = (f, [x0, y0, x1, y1], colour, { gap = 5.2, size = .62, leaf } = {}) => {
  let odd = 0, flowers = '', leaves = ''; const n = v => +v.toFixed(1); for (let y = y0; y < y1; y += gap * .72, odd ^= 1) for (let x = x0 + (odd ? gap / 2 : 0); x < x1; x += gap) { flowers += `M${n(x)} ${n(-y)}h0`; leaves += `M${n(x + size * .6)} ${n(size - y)}l${n(size * 1.5)} ${n(size * .5)}`; }
  for (const [d, stroke, width] of [[flowers, colour, size * 2], ...(leaf ? [[leaves, leaf, .34]] : [])]) f.raw(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`);
};
/** What is turned back at the end of a sleeve: `points` are those of the limb. */
function turned(f, points, fill, { wide = 1, deep = 5.4, pattern } = {}) {
  const [x, y, w] = points.at(-1), [u, v] = points.at(-2), q = w * wide; f.put({ x, y, turn: Math.atan2(y - v, x - u) * 180 / Math.PI + 90 }, () => {
    const c = f.shape([[-q - .8, deep * .6], [0, deep * .44], [q + .8, deep * .6], [q + 1.1, -deep * .3], [0, -deep * .5], [-q - 1.1, -deep * .3]], fill, { sw: .55 }); if (pattern) f.inside(c, pattern, { sw: .55 });
    f.shade(c, [[-q - 3, 6], [-q * .3, 6], [-q * .3, -6], [-q - 3, -6]], { op: 0, tone: .16, sw: .55 }); f.line([[-q - .9, deep * .1], [0, -deep * .06], [q + .9, deep * .1]], { sw: .32, op: .8 }); });
}
/** The shadow under the chin, on a collar or a neck. */
const under = (f, s, points) => f.inside(s, () => f.shape(points, DARK, { sw: 0, op: .2 }), { sw: .5 });

// ---------------------------------------------------------------- the gardener
const TAN = '#cf9468', SUN = '#b4523a', GRIZZLE = '#716963', PEPPER = '#2e2927', SALT = '#cdc6bb', SHIRT = '#e4dcc8', MOLE = '#6d5638', CORD = '#8a7752', BAIZE = '#4d6a43', KERCHIEF = '#a5382f', OLD = '#5a5138';

/** About fifty, and all of them out of doors: a lean brown face, short hair and a small beard of salt and pepper. */
export function gardenerHead(f, { hat = false } = {}) {
  const skin = f.shape([[-7.2, 8], [-7.6, 15], [-5.2, 20.6], [1, 22.8], [6.4, 21.2], [8.1, 17.8], [8.2, 15], [7.7, 12.9], [7.7, 10.2], [6.8, 6.8], [6.3, 3], [5.4, .2], [3.2, -1], [.2, -.7], [-3, 1.2], [-5.9, 4.6]], TAN);
  f.shade(skin, [[-9, 24], [-4, 21], [-4.2, 12], [-2, 7], [-.4, 2], [.6, -3], [-10, -2]], { tone: .2, angle: 62, gap: 1.1, op: .45 });
  f.shape([[-.2, 10], [2, 7.8], [2, 4.6], [.6, 5.8], [-1, 8.8]], DARK, { sw: 0, op: .15 }); blush(f, 1.2, 9.6, 1.9, 1.2, SUN, .22); blush(f, 7.1, 9.8, .7, 1.2, SUN, .22);
  // Eyes screwed up against the light all his life.
  eyes(f, 13.1, [[2.4, 1.35, .62], [6.75, .95, .58]], '#5f7a5a', { iris: .6, lid: .48 });
  f.lines([[[-.2, 13.6], [-1.8, 14.7]], [[-.3, 13], [-2.3, 13.3]], [[-.3, 12.5], [-2.1, 11.9]], [[-.1, 12], [-1.4, 10.8]], [[1, 11.7], [2.4, 11.2], [3.7, 11.6]], [[6, 11.7], [6.8, 11.3], [7.6, 11.7]]], { sw: .28, op: .8 });
  for (const b of [[[.1, 15], [1, 16.3], [3, 16.4], [5, 15.2], [4.4, 14.6], [2.8, 15.2], [1.2, 14.7]], [[5.7, 15], [6.6, 16.1], [7.8, 15.9], [8.4, 15], [7, 14.9]]]) f.shape(b, GRIZZLE, { sw: .34, stroke: PEPPER });
  // A long nose with a bend in it.
  f.shape([[4.2, 13.4], [5.2, 13.3], [6.7, 11.6], [8, 9.9], [9.2, 8.2], [8.4, 7.1], [6.6, 7], [5, 7.2], [4.2, 8.4], [4.8, 10.2]], TAN, { sw: 0 }); f.shape([[6.2, 8.8], [7.4, 9.9], [8.9, 8.8], [8.4, 7.3], [6.8, 7.1]], SUN, { sw: 0, op: .3 });
  f.line([[5.1, 13.3], [6.5, 11.8], [7.7, 10.4], [9.2, 8.2], [8.4, 7.1], [7.2, 7]], { sw: .58 }).line([[4.8, 9.8], [4.1, 8.3], [5, 7.1], [6.1, 7.3]], { sw: .42 }).line([[3.5, 7.3], [2.2, 5.6], [1.6, 3.8]], { sw: .32, op: .8 }).line([[-.6, 8], [-1, 5.8], [-.2, 3.6]], { sw: .3, op: .75 });
  // The small beard: the chin only; the cheeks were shaved on Sunday.
  for (const [x, y] of [[-3.8, 4.8], [-3, 3.4], [-2.2, 4.6], [-1.8, 2.4], [-1, 3.6], [-.8, 1.2], [-4.6, 6], [-3.2, 6.2], [0, 2.2], [-2.6, 1.8], [.4, .8], [-1.6, .8]]) f.dot(x, y, .16, '#5d5049');
  const chin = f.shape([[2.2, 4.4, 1], [1.2, 2], [.8, -.8], [1.6, -2.4], [2.6, -3.2, 1], [3.4, -3], [4.4, -4, 1], [5.1, -3.1], [5.9, -3.2, 1], [6.5, -1.7], [6.9, -.2], [7.2, 2.4], [7.4, 4.2, 1], [6.6, 2.6], [5, 2.2], [3.4, 2.8]], GRIZZLE, { stroke: PEPPER, sw: .5 });
  f.inside(chin, () => { f.shape([[0, 5], [2.4, 3], [2.2, -1], [2.8, -5], [-1, -5]], DARK, { sw: 0, op: .16 }); f.lines([[[2.2, 3], [1.8, 0], [2.6, -2.8]], [[3.4, 2.4], [3, -1], [3.8, -3.2]], [[4.8, 2], [4.7, -1.4], [4.8, -3.2]], [[6, 2], [6, -1], [5.7, -2.8]]], { sw: .4, stroke: PEPPER }).lines([[[2.8, 2.6], [2.4, -.4], [3.2, -3]], [[4.1, 2], [3.9, -1.4], [4.4, -4]], [[5.4, 1.8], [5.4, -1.2], [5.2, -3.4]], [[6.6, 2.4], [6.5, -.6]]], { sw: .42, stroke: SALT }); }, { sw: 0 });
  f.shape([[3.6, 3.6], [5, 3.9], [6.4, 3.6], [5.6, 2.7], [4.4, 2.6]], '#a9614b', { sw: .22 });
  const lip = f.shape([[6.4, 7], [4.6, 6.7], [2.8, 5.2], [1.5, 3.4, 1], [3.4, 3.9], [5.2, 4.7], [6.8, 4.4], [8.4, 3.7, 1], [8.1, 5.4], [7.6, 6.5]], GRIZZLE, { stroke: PEPPER, sw: .46 });
  f.inside(lip, () => f.lines([[[5.4, 6.4], [3.6, 5], [2, 3.7]], [[6.2, 6.2], [5, 5], [4, 4.2]], [[7, 6.2], [7.6, 5], [8.1, 4]]], { sw: .34, stroke: PEPPER }).lines([[[5.8, 6.3], [4.2, 5], [3, 4.1]], [[6.6, 6.4], [6.4, 4.8]]], { sw: .38, stroke: SALT }), { sw: 0 });
  ear(f, '#c98a60', -4.9);
  // The hair is cut short by his wife, on a stool in the kitchen.
  const h = f.shape(hat ? [[-3, 19], [-3.4, 15.4], [-3.8, 12, 1], [-5, 14.3], [-6.6, 13], [-6.4, 9.4], [-6, 6.4, 1], [-8.4, 9], [-9.4, 14], [-8.8, 19]]
    : [[7.6, 18.6, 1], [6.4, 20.4], [4, 20.8], [1.6, 19.8], [-.6, 19.4], [-2.6, 17.8], [-3.3, 15], [-3.8, 12, 1], [-5, 14.3], [-6.6, 13], [-6.4, 9.4], [-6, 6.4, 1], [-8.4, 9], [-9.5, 14.6], [-8.6, 20.6], [-5, 24], [0, 25.4], [5, 24.4], [7.8, 21.8]], GRIZZLE, { stroke: PEPPER, sw: .55 });
  f.inside(h, () => {
    f.shape([[-12, 26], [-6.6, 22], [-6, 14], [-5, 6], [-12, 6]], DARK, { sw: 0, op: .18 });
    f.lines(hat ? [[[-4, 18], [-4.8, 15]], [[-5.6, 18], [-7, 14], [-7, 9]], [[-7.4, 18], [-8.4, 13], [-7.6, 8.8]]] : [[[1.4, 20.4], [.2, 22.6], [-2, 24.4]], [[-.6, 20], [-3, 21.4], [-6.4, 20.4]], [[4, 21.4], [3.4, 23.4], [2, 24.8]], [[6.4, 21], [5.8, 22.8]], [[-2.8, 18.2], [-5, 18.6], [-7.8, 16]], [[-4, 15.6], [-6.2, 15.6], [-8.2, 12]], [[-6.8, 12], [-7.8, 9.6]]], { sw: .42, stroke: PEPPER });
    f.lines(hat ? [[[-4.8, 18], [-6, 14.4]], [[-6.6, 18], [-7.8, 13], [-7.2, 9]]] : [[[2.6, 20.8], [1.6, 23], [.2, 24.8]], [[.2, 20.2], [-1.6, 22], [-4.4, 22.8]], [[5.2, 21.2], [4.6, 23.2]], [[-1.8, 19], [-4.4, 20], [-7.6, 18.6]], [[-3.4, 16.8], [-5.6, 17], [-8.4, 14]], [[-7.2, 13.4], [-8, 10.6]]], { sw: .5, stroke: SALT });
  }, { sw: 0 });
  if (hat) oldBowler(f, { y: 1.6, turn: 4 });
}
/** His bowler: it has been black. The sun and the rain have made it green, and it has a feather of a jay. */
function oldBowler(f, { x = 0, y = 0, turn = 0, size = .98 } = {}) {
  f.put({ x, y, turn, size }, () => {
    bowler(f, OLD, { shine: false }); f.lines([[[-5.8, 27.4], [-3.6, 25], [-1, 25.2]], [[3.6, 28], [4, 25.8]]], { sw: .4, op: .85 }); f.shape([[5, 24.4], [7, 23.6], [7.8, 22.2], [5.8, 21.8], [4.2, 22.8]], DARK, { sw: 0, op: .12 });
    // The feather is on the left.
    f.own(-.6, () => f.put({ x: 5.4, y: 19.4, turn: -24 }, () => { const q = f.shape([[0, 0], [1.6, 3.4], [1.5, 7.4], [0, 10.4, 1], [-1.5, 7.4], [-1.2, 3.4]], '#3f6f9c', { sw: .4 }); f.inside(q, () => { for (let i = 0; i < 6; i++) f.line([[-2, 2 + i * 1.5], [2, 2.8 + i * 1.5]], { sw: .55, stroke: i % 2 ? '#1c2b3e' : '#cfe0ea' }); }, { sw: .4 }); f.line([[0, -1], [0, 9.6]], { sw: .3 }); }));
  });
}
/** Boots, corduroys tied under the knee to keep them out of the mud, and the apron of green baize. */
function gardenerLegs(f) {
  for (const [x, y, flip] of [[8.2, 9.6, false], [-7.6, 9, true]]) { tube(f, [[x, 26, 4.8], [x, 6, 5.2]], '#3a2a1f', { op: 0 }); shoe(f, x, y, { fill: '#3a2a1f', flip, size: 1.08 }); f.lines([[[x - 3, 17], [x + 3, 15.6]], [[x - 3, 13.4], [x + 3, 12]]], { sw: .5, stroke: '#c8b48c' }); f.shape([[x - 6, 4.6], [x - 2, 3.4], [x + 3, 2.4], [x + 6, .4], [x + 1, -.6], [x - 5.6, .2]].map(([a, b]) => flip ? [2 * x - a, b] : [a, b]), '#77603f', { sw: 0, op: .85 }); }
  for (const x of [8, -7.6]) { const s = tube(f, [[x * .8, 92, 8.4], [x, 60, 7.9], [x, 42, 7.3], [x, 34, 7.7], [x, 19, 6.7]], CORD, { op: 0, tone: .24 }); f.inside(s, () => { f.hatch(s, { angle: 90, gap: 1.35, sw: .28, op: .42 }); f.lines([[[x - 6, 46], [x, 44.2], [x + 6, 46]], [[x - 5, 50], [x - 1, 47.4]], [[x + 5.6, 51], [x + 2, 48]], [[x - 5, 34], [x - 2, 36]]], { sw: .42 }); }); const k = f.shape([[x - 7.5, 42.6, 1], [x, 41, 1], [x + 7.5, 42.6, 1], [x + 7.5, 39.6, 1], [x, 38, 1], [x - 7.5, 39.6, 1]], LEATHER, { sw: .45 }); void k; f.shape([[x + 2, 42.9, 1], [x + 5, 43.3, 1], [x + 5, 38.6, 1], [x + 2, 38.2, 1]], BRASS, { sw: .4 }); }
}
function gardenerBody(f, sleeves) {
  gardenerLegs(f);
  const torso = f.shape([[-6, 149], [-12, 147], [-17, 141], [-16.6, 124], [-14.6, 110], [-14, 92], [14, 92], [14, 110], [15.6, 124], [16, 141], [11.6, 147], [6, 149.4]], SHIRT); f.inside(torso, () => { for (let x = -18; x < 18; x += 2.6) f.line([[x, 90], [x, 150]], { sw: .5, stroke: '#7f8fa3', op: .75 }); });
  neck(f, .8, 150.6, TAN, 5.2); f.own(-.2, () => { for (const q of sleeves) { limb(f, q, SHIRT, { pattern: stripes(f) }); f.line([[q[1][0] - 4.6, q[1][1] + 3.4], [q[1][0] + 1, q[1][1] + 1.4], [q[1][0] + 4.4, q[1][1] + 2.6]], { sw: .36, op: .7 }); } });
  // The waistcoat of moleskin, the watch on a bootlace, one button that is not its own.
  const w = f.shape([[-8.6, 148.6, 1], [-13.4, 146.2, 1], [-12.8, 139], [-13.4, 132], [-15.4, 122], [-14.8, 104], [-15.2, 88, 1], [-5, 85.6], [2.4, 84, 1], [5, 86], [14.8, 88.4, 1], [14.2, 104], [14.6, 122], [12.8, 132], [12.2, 139], [12.8, 146.4, 1], [8.8, 148.8, 1], [6.6, 139], [2.8, 131, 1], [-3, 138]], MOLE);
  f.shade(w, [[-20, 150], [-11, 148], [-8.6, 128], [-9.4, 106], [-9, 82], [-20, 82]], { tone: .24, op: .42 }); f.line([[2.8, 131], [3.4, 112], [3, 85]], { sw: .5 });
  f.lines([[[-8.6, 148], [-5, 139.6], [2, 130.4]], [[-13, 108.6], [-6, 107.4]], [[8, 107.4], [13.6, 108.8]], [[9.4, 120], [13, 121]]], { sw: .45, op: .85 }); f.own(3.2, () => { for (const [y, c] of [[126, LEATHER], [118, LEATHER], [110, '#d9d2c0'], [102, LEATHER]]) f.dot(5, y, 1, c, .4);
  f.line([[5.2, 118], [8.6, 111.6], [11.4, 108]], { sw: .7, stroke: LEATHER }); });
  // The kerchief: tied once, by somebody who had other things to do.
  const k = f.shape([[-6.4, 150.4], [-7.6, 146.4], [-3, 142.4], [1.6, 141.4], [6, 143.4], [8.6, 147.4], [7, 150.6], [4.4, 146.8], [0, 145.4], [-4, 147]], KERCHIEF); f.inside(k, () => sprigs(f, [-9, 140, 10, 152], '#f1dfc6', { gap: 3, size: .42 }));
  for (const o of [[[1.4, 144], [4.8, 143.8], [8, 138], [6.4, 134.6, 1], [3.4, 138.6]], [[1.6, 144], [.8, 139], [-1.8, 134.4], [-3.6, 136.4, 1], [-1.8, 141]]]) f.inside(f.shape(o, KERCHIEF), () => sprigs(f, [-5, 132, 10, 146], '#f1dfc6', { gap: 3, size: .42 })); f.shape([[-.2, 144.8], [2.6, 145.6], [3.4, 143.2], [1.6, 141.6], [-.4, 142.6]], KERCHIEF, { sw: .5 });
  const a = f.shape([[-15.6, 96.6], [-5, 94.4], [6, 94.2], [15.2, 96.8], [17.4, 74], [18.4, 50, 1], [9, 47.6], [-2, 48.4], [-10, 47], [-18.6, 49.6, 1], [-17.8, 74]], BAIZE); f.shade(a, [[-24, 99], [-9, 98], [-10.4, 72], [-11.6, 44], [-24, 44]], { tone: .24, op: .42 });
  f.lines([[[-4, 92], [-5.4, 80]], [[-10.6, 93], [-12.4, 76]], [[9.6, 93], [11.4, 78]], [[12, 66], [13, 51]], [[-6.4, 60], [-7, 49]]], { sw: .42, op: .8 });
  // The pocket holds what a garden asks for: twine, a label, and the knife on its string.
  const p = f.shape([[-7, 82.4, 1], [2, 81], [11, 82.4, 1], [11, 66, 1], [9, 64], [-5, 64], [-7, 66, 1]], '#466140'); f.line([[-6, 80.2], [2, 79], [10, 80.2]], { sw: .34, stroke: '#9fb48e' }); void p;
  f.own(2, () => { f.put({ x: 6.4, y: 81.4 }, () => { f.shape([[-3, -1.4], [-3.6, 1.6], [-1.6, 4], [1.8, 3.8], [3.4, 1.4], [2.8, -1.4]], '#c6a669', { sw: .45 }); f.lines([[[-3, 2.6], [0, 1], [3, 2.8]], [[-3.4, 1], [0, -.6], [3.4, 1]], [[-1.4, 3.8], [.6, 1.6], [1, -1]]], { sw: .34, stroke: '#6f5426' }); }); f.shape([[-4.6, 81.4, 1], [-2.6, 80.9, 1], [-2.8, 87.6, 1], [-3.7, 88.8, 1], [-4.7, 87.8, 1]], '#e9dfc4', { sw: .38 }); f.line([[-3.6, 86.6], [-3.6, 83.4]], { sw: .28 }); });
  f.shape([[-15.8, 97.6], [-5, 95.4], [6, 95.2], [15.4, 97.8], [15.4, 95.4], [6, 92.8], [-5, 93], [-15.8, 95.2]], '#d8c9a2', { sw: .45 });
}
const stripes = f => points => { for (let i = -10; i <= 10; i += 2.6) f.line(points.map(([x, y]) => [x + i, y + (points[0][0] < 0 ? -i : i) * .3]), { sw: .5, stroke: '#7f8fa3', op: .75 }); };
const SLEEVES = { hat: [[[-13, 141.6, 5.8], [-20.6, 127, 6.4], [-22.6, 115, 6]], [[12.6, 141.6, 5.5], [20, 127, 6], [21.8, 115, 5.7]]], spade: [[[-13, 141.6, 5.8], [-22.4, 131, 6.4], [-28.6, 121, 6]], [[12.6, 141.6, 5.5], [20.6, 128.6, 6], [23.6, 116.6, 5.7]]] };
/** A hand and its forearm, as brown as the face, and the sleeve rolled up over the elbow. */
function bare(f, sleeve, spec) { const h = hand(f, { build: BUILD.gardener, skin: TAN, bare: [[12, 3.6], [22, 4.2]], ...spec }); turned(f, sleeve, '#efe8d6', { deep: 7 }); return h; }
/** Indoors: his hat in both hands. This is his wife's floor, and the lady of the house is dead. */
export function gardenerStanding(f) {
  gardenerBody(f, SLEEVES.hat); const hat = () => f.put({ x: .8, y: 69.6, turn: 2 }, () => oldBowler(f, { size: 1 }));
  // Each hand has the brim between the thumb, on our side, and the fingers.
  const way = { left: { at: [20.4, 92], point: [-.5, -.78, .38], back: [.78, -.36, .5], elbow: [22, 114, -3] }, right: { at: [-19.8, 91.6], point: [.5, -.78, .38], back: [-.78, -.36, .5], elbow: [-22.6, 114, -3] } };
  const side = (k, only) => ({ build: BUILD.gardener, side: k, ...way[k], pose: 'loose', hold: [{ at: h => [0, 0, h.thumb.joints[2][2] - .6], join: true }], only });
  for (const k of ['left', 'right']) hand(f, { skin: TAN, bare: [[12, 3.6], [22, 4.2]], ...side(k, 'before') }); hat(); for (const k of ['left', 'right']) hand(f, { skin: TAN, ...side(k, 'after') }); for (const s of SLEEVES.hat) turned(f, s, '#efe8d6', { deep: 7 });
  f.put({ x: 2.6, y: 150.2, turn: -6 }, () => gardenerHead(f));
}
/** In the garden: the hat on, and the spade under his right hand. */
export function gardenerDigging(f) {
  f.own(-.2, () => f.put({ x: -31, y: 0 }, () => {
    const b = f.shape([[-9, 27, 1], [9, 27, 1], [8.8, 8], [6, 1, 1], [0, -1.4], [-6, 1, 1], [-8.8, 8]], '#8f979b'); f.shade(b, [[-12, 30], [-4, 30], [-4.4, -4], [-12, -4]], { tone: .24, op: 0 }); f.shape([[-8.4, 9], [-3, 11.4], [3, 8.6], [8.4, 10.6], [6, 1], [0, -1.4], [-6, 1]], '#6b5336', { sw: 0, op: .9 }); f.line([[7, 25], [7, 13]], { sw: .5, stroke: '#dfe5e6' });
    f.shape([[-2.6, 24, 1], [-1.9, 44, 1], [1.9, 44, 1], [2.6, 24, 1], [0, 17, 1]], '#7a8286', { sw: .5 }); f.dot(0, 38, .5).dot(0, 30, .5); tube(f, [[0, 94, 1.7], [0, 43, 1.8]], '#a87a45', { op: 0 }); f.shape([[-7.4, 98, 1], [7.4, 98, 1], [7.6, 94.6], [2, 92.6], [-2, 92.6], [-7.6, 94.6]], '#a87a45', { sw: .55 });
  }));
  gardenerBody(f, SLEEVES.spade);
  f.own(-.2, () => { bare(f, SLEEVES.spade[1], { ...VIEW.hangFar, at: [20, 99], point: [-.2, -.97, .1], back: [.7, 0, .7], elbow: [23.6, 116, 3], bare: [[10, 3.6], [17, 4.2]] });
  bare(f, SLEEVES.spade[0], { side: 'right', on: [[-31, 95.6], [.2, 7.6, -2.6]], point: [-.1, -.42, .9], back: [-.1, .86, .5], pose: 'rod', elbow: [-29, 120, -7], bare: [[10, 3.5], [18, 4.3]] }); });
  f.put({ x: 2.6, y: 150.2, turn: -2 }, () => gardenerHead(f, { hat: true }));
}

// ---------------------------------------------------------------- the cook
const ROSY = '#eeb495', FIRE = '#d2503f', BLUE = '#6f86a6', SPRIG = '#e8ecef', NAVY = '#33425c', MOUSE = '#7d6350', GREY = '#c4b8a8';
/** The mob cap: a crown gathered into a band, and a frill that goes all round the face. */
function mob(f, { size = 1, y = 0, x = 0, turn = 0, ribbon = '#8fa3bd' } = {}) {
  f.put({ x, y, turn, size }, () => {
    // One curve goes round the head: the crown is sewn to it from above, the frill from below, the band covers the seam.
    const seam = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [-12 + 23.6 * t, 18.9 - 4 * (2 * t - 1) ** 2 + (t < .5 ? -1.4 * (1 - 2 * t) : 0)]; }), low = seam.map(([x, y], i) => [x + (i / 12 - .5) * 1.8, y - (i % 2 ? 4.3 : 3.1)]);
    const c = f.shape([[-12, 14.6, 1], [-13.8, 19.4], [-13, 25.4], [-8, 30.4], [-1, 32], [6, 30.4], [10.8, 26], [12.2, 20.4], [11.6, 15.4, 1], [0, 18.4]], WHITE); f.shade(c, [[-16, 34], [-7, 32], [-7.6, 24], [-6, 14], [-16, 12]], { tone: .16, op: .3 });
    f.lines([[[-10, 20], [-10.4, 24.6], [-7.4, 28.6]], [[-6.4, 21], [-6.4, 26], [-3.8, 29.8]], [[-2.2, 21.8], [-1.6, 26.4], [-.8, 30.4]], [[2, 21.8], [3, 25.6], [2.4, 29.2]], [[5.8, 21.2], [7.2, 24.6], [6, 28]], [[9, 20], [10, 23]]], { sw: .34, op: .75 });
    const frill = f.shape([...seam, ...low.reverse()], WHITE, { sw: .5 }); f.inside(frill, () => { for (const [i, [px, py]] of seam.entries()) f.line([[px, py], [px + (i / 12 - .5) * 1.4, py - 3]], { sw: .3, op: .7 }); }, { sw: 0 });
    f.shape([...seam.map(([x, y], i) => [x * (1 + .02 * Math.abs(i / 6 - 1)), y - .3]), ...seam.map(([x, y]) => [x * 1.05, y + 2.5]).reverse()], ribbon, { sw: .45 });
  });
}
/** Fifty, thirty of them at a stove: round, red, short of breath and of patience. She has cried, and does not want it known. */
export function cookHead(f) {
  const skin = f.shape([[-9, 7], [-9, 14], [-6.4, 20], [1, 22], [7.4, 20.4], [9, 16.6], [8.9, 14], [8.6, 12.2], [9.9, 9], [9.9, 5], [8.4, 1.4], [5.6, -1], [2, -1.6], [-3, -1.2], [-7.2, 1.6], [-8.8, 4.2]], ROSY);
  f.shade(skin, [[-12, 24], [-5.2, 21], [-5.4, 12], [-4.4, 6], [-3, 1], [-1, -4], [-12, -3]], { tone: .16, angle: 62, gap: 1.1, op: .36 });
  blush(f, .4, 7.6, 3, 2.4, FIRE, .3); blush(f, 8.2, 7.8, 1.3, 2.1, FIRE, .3); f.lines([[[-1.2, 8.6], [.2, 8.2], [1.4, 8.8]], [[-.8, 6.8], [.6, 6.4]], [[-1.8, 7.6], [-.8, 7.4]]], { sw: .24, stroke: '#b23a30', op: .75 });
  // Small eyes between lids that are swollen and cheeks that push them up.
  eyes(f, 12.1, [[2.4, 1.2, .62], [7.2, .85, .56]], '#6b4a2c', { iris: .62, lid: .46 }); f.lines([[[1, 10.9], [2.4, 10.4], [3.8, 11]], [[6.3, 10.9], [7.2, 10.5], [8.2, 11]], [[1, 13.5], [2.4, 13.9], [3.8, 13.3]], [[6.4, 13.4], [7.2, 13.7], [8.1, 13.3]], [[.8, 12.2], [-.6, 13]], [[.8, 11.7], [-.8, 11.6]]], { sw: .28, stroke: '#a04a3c', op: .85 });
  f.line([[.2, 14.4], [2, 15.7], [4.4, 15.6]], { sw: .72, stroke: MOUSE }).line([[6, 15.6], [7.3, 15.7], [8.6, 14.6]], { sw: .62, stroke: MOUSE });
  // A nose like a cherry.
  f.shape([[5, 11.4], [6, 11.2], [7.4, 10], [8.3, 8.6], [7.8, 7], [6.2, 6.5], [4.6, 6.9], [4, 8.2], [4.5, 9.8]], ROSY, { sw: 0 }); blush(f, 6.5, 8.2, 1.7, 1.5, FIRE, .42); f.line([[6.2, 11.2], [7.4, 10.1], [8.3, 8.6], [7.8, 7], [6.6, 6.5]], { sw: .54 }).line([[4.4, 9.2], [3.9, 7.9], [4.7, 6.8], [5.6, 7]], { sw: .4 }).line([[7, 9.4], [7.5, 8.8]], { sw: .7, stroke: '#ffdccb', op: .85 });
  // A mouth that has just said hush.
  f.shape([[3.4, 3.8, 1], [4.6, 4.7], [5.6, 4.4], [6.6, 4.7], [7.6, 3.9, 1], [6.6, 2.8], [5.4, 2.5], [4.3, 2.8]], '#b9574b', { sw: 0 }); f.line([[3, 3.5], [3.6, 3.8], [5.5, 3.6], [7.4, 3.9], [7.9, 3.7]], { sw: .46 }).line([[2.6, 5.6], [1.9, 4.2], [2.2, 2.8]], { sw: .34, op: .8 }).line([[8.6, 5.4], [9, 4.2], [8.7, 3]], { sw: .3, op: .7 }).line([[4.4, 1.2], [5.6, .9], [6.8, 1.3]], { sw: .28, op: .7 });
  const h = f.shape([[-6, 20], [-4.8, 14.6], [-5.6, 10.4], [-6.2, 8.2, 1], [-9.6, 8], [-11, 13], [-9.6, 19]], MOUSE, { sw: .5 }); f.inside(h, () => f.lines([[[-6, 18], [-7, 13], [-6.8, 9]], [[-7.6, 18], [-8.8, 13], [-8.2, 9]]], { sw: .36, stroke: GREY }), { sw: 0 });
  const front = f.shape([[4.4, 20.4, 1], [1.8, 19.2], [-1.6, 17.4], [-4.4, 13.4], [-5.8, 14], [-7, 19], [0, 23], [8.4, 20.4], [9.4, 15.4, 1], [7.6, 18]], MOUSE, { sw: .5 }); f.inside(front, () => { f.lines([[[4, 21], [0, 19.8], [-3.2, 17], [-4.8, 14.4]], [[4, 21.8], [-1, 21], [-5, 17.6]], [[5, 20.8], [7.6, 19.2], [8.8, 16.8]]], { sw: .4, stroke: '#4b382b' }).lines([[[3.4, 21.4], [-.6, 20.3], [-4.2, 17]], [[5, 21.4], [7.8, 20]]], { sw: .46, stroke: GREY }); }, { sw: 0 });
  ear(f, '#e8a185', -5.8, 10.2); mob(f, { size: 1, y: 1.9, x: .2 });
}
/** A plump hand is the hand of the others, a size larger. */
const PLUMP = { build: BUILD.cook, skin: ROSY, size: .96 };
export function cookStanding(f) {
  shoe(f, 12.4, 7.6, { fill: '#241d20', size: 1 }); shoe(f, -11.4, 7.2, { fill: '#241d20', flip: true, size: 1 });
  const skirt = f.shape([[-21, 98], [-29, 74], [-33, 44], [-36, 8, 1], [-20, 5.4], [0, 4.6], [20, 5.6], [36, 8.6, 1], [33.4, 44], [29.6, 74], [21.4, 98]], BLUE);
  f.inside(skirt, () => { sprigs(f, [-38, 4, 38, 100], SPRIG, { gap: 5.4, size: .6, leaf: NAVY }); f.shape([[-40, 100], [-20, 100], [-24, 40], [-25, 0], [-40, 0]], DARK, { sw: 0, op: .24 }); f.hatch([[-40, 100], [-21, 98], [-25, 40], [-26.6, 0], [-40, 0]], { angle: 62, gap: 1.9, op: .4 }); f.lines([[[-24, 90], [-28, 60], [-31, 12]], [[24, 90], [28.6, 60], [31, 12]], [[27.4, 60], [28, 20]]], { sw: .45, op: .85 }); });
  const body = f.shape([[-7, 137.4], [-15.6, 135.4], [-21.6, 128], [-24.6, 117], [-24, 107], [-21.8, 97], [21.6, 97], [24, 107], [24.6, 117], [21.4, 128], [15.2, 135.4], [7.4, 137.6]], BLUE);
  f.inside(body, () => { sprigs(f, [-26, 94, 26, 140], SPRIG, { gap: 5, size: .58, leaf: NAVY }); f.shape([[-28, 140], [-14, 137], [-15.4, 118], [-14, 94], [-28, 94]], DARK, { sw: 0, op: .24 }); f.hatch([[-28, 140], [-15, 137], [-16.4, 118], [-15, 94], [-28, 94]], { angle: 62, gap: 1.7, op: .4 }); });
  // The apron: a bib pinned on a great deal of bosom, and a skirt that goes nearly all the way round.
  const bib = f.shape([[-12.4, 128.4, 1], [0, 125.8], [13, 128.8, 1], [16.8, 117], [16.4, 106], [15, 98], [-15, 98], [-16.6, 106], [-16.8, 117]], WHITE); f.shade(bib, [[-20, 130], [-9.6, 129], [-10.8, 112], [-9.6, 95], [-20, 95]], { tone: .13, op: .3 }); f.lines([[[-11, 125.6], [0, 123.2], [12, 126]], [[-13.4, 110.6], [-7, 106.6], [0, 105.6]], [[14, 111], [8, 107], [3.4, 105.8]], [[-6, 103.6], [-6.6, 99]], [[6, 103.4], [6.6, 99]]], { sw: .38, op: .75 });
  for (const s of [[[-12.4, 128.4, 1], [-9.4, 136.6, 1], [-6.6, 136.8, 1], [-9, 127.6, 1]], [[13, 128.8, 1], [10.2, 137, 1], [7.4, 137, 1], [9.6, 127.8, 1]]]) f.shape(s, WHITE, { sw: .45 });
  const apron = f.shape([[-20.6, 100], [-8, 97], [8, 96.8], [20.8, 100], [26, 74], [28, 46], [28.6, 21, 1], [14, 18.4], [0, 19.4], [-14, 18], [-28.8, 20.6, 1], [-28, 46], [-25.8, 74]], WHITE);
  f.shade(apron, [[-34, 104], [-13.6, 101], [-17.6, 60], [-19, 14], [-34, 14]], { tone: .13, op: .3 }); f.lines([[[-8, 94], [-11, 70], [-12.4, 40]], [[-2.6, 94], [-3.4, 74], [-3.4, 54]], [[4, 94], [5.4, 70], [5.6, 30]], [[10, 95], [13.6, 72], [15.4, 48]], [[15.4, 96], [20.6, 74], [23, 44]], [[-14, 96], [-20, 72], [-22.6, 34]], [[-7.4, 34], [-7.6, 21]], [[19.6, 40], [20.4, 22]]], { sw: .4, op: .8 });
  // Flour, where she wipes her hands; and the wash has not taken out the gravy of Sunday.
  for (const [x, y, k] of [[12, 70, 1], [15, 63, .7], [9.4, 60, .6]]) f.shape([[-3.4, 0], [-1, 2.2], [2.8, 1.4], [3.2, -1.2], [0, -2.2]].map(([a, b]) => [x + a * k, y + b * k]), '#ffffff', { sw: 0, op: .95 }); f.shape([[-9, 58], [-7.4, 59.4], [-5.6, 58.6], [-6, 56.6], [-8, 56.4]], '#b98a52', { sw: 0, op: .45 });
  const band = f.shape([[-21.4, 102.6], [-8, 99.4], [8, 99.2], [21.6, 102.6], [21.2, 98.2], [8, 94.8], [-8, 95], [-21, 98.2]], WHITE, { sw: .55 }); void band;
  // The second chin rests on the collar.
  const chin = f.shape([[-7.6, 141.4], [-7.8, 136.4], [-3, 133.8], [3, 133.6], [8, 136], [9.2, 141], [4, 144], [-3, 144]], ROSY, { sw: .5 }); under(f, chin, [[-9, 145], [11, 145], [8, 138.8], [2, 137], [-4, 138], [-9, 140]]);
  f.shape([[-8, 138.4], [-8.8, 134.4], [-3, 131.2], [1.8, 130.4], [6, 131.6], [9.4, 134.8], [8.8, 138.6], [5, 135.2], [1.6, 134.2], [-3.4, 135]], WHITE, { sw: .5 }); f.dot(1.8, 131.8, 1.5, '#8d6b3c', .42).dot(1.8, 131.8, .8, '#d8c39a', .25);
  const print = box => () => sprigs(f, box, SPRIG, { gap: 4.8, size: .58, leaf: NAVY });
  // The near arm: the sleeve pushed up over the elbow, the fist on the hip.
  const near = [[-22, 126, 6.4], [-27.6, 118, 8.6], [-31.6, 109.6, 8.6]], far = [[21, 126.4, 6], [26, 118.6, 8], [29, 110, 8]];
  limb(f, [[-31, 111, 6.6], [-34, 104.6, 6.4], [-33, 102, 6]], ROSY, { tone: .16, op: .3 }); limb(f, near, BLUE, { set: [[-14, 136, 1], [-20.6, 134], [-28.4, 127.4]], pattern: print([-46, 94, -4, 140]) }); f.lines([[[-14, 135.8], [-16.4, 126], [-20.2, 113.6]], [[-18.4, 132.6], [-19.8, 129]], [[-23, 130.4], [-24.4, 126.8]], [[-38, 114.4], [-32, 114.6], [-26, 112]], [[-35.4, 119.6], [-30, 119], [-25, 116]]], { sw: .42, op: .85 }); turned(f, near, BLUE, { deep: 6.4, pattern: print([-14, -8, 14, 8]) });
  hand(f, { side: 'right', ...PLUMP, at: [-24, 98.4], point: [.5, -.5, .7], back: [-.62, .3, .72], pose: 'hip', elbow: [-35, 103.6, -4], bare: [[5, 4.2], [11.6, 5.8]] });
  // The far one, with the spoon: it has the right to speak too.
  limb(f, [[28.6, 111.6, 6.2], [31.6, 105.4, 6], [31, 102.6, 5.6]], ROSY, { tone: .14, op: .3 }); limb(f, far, BLUE, { set: [[14, 136.2, 1], [20, 134], [27, 127.6]], pattern: print([4, 94, 42, 140]) }); f.lines([[[14, 136], [16, 126], [19.4, 114.6]], [[18.2, 132.4], [19.4, 129]], [[22.4, 130.4], [23.6, 127]], [[33, 115.4], [28, 115.4], [23.6, 113]]], { sw: .42, op: .85 }); turned(f, far, BLUE, { deep: 6.4, pattern: print([-14, -8, 14, 8]) });
  const spoon = () => f.put({ x: 21.6, y: 121, turn: -10 }, () => { tube(f, [[0, -13, 1.05], [0, 16, 1.15]], '#c08d52', { op: 0 }); const b = f.shape([[-1.4, 14], [-3.8, 19], [-3.6, 25], [0, 28], [3.6, 25], [3.8, 19], [1.4, 14]], '#c08d52', { sw: .55 }); f.shade(b, [[-6, 30], [-1.4, 28], [-1.8, 13], [-6, 13]], { op: 0, tone: .16, sw: .55 }); f.line([[-1.6, 17.6], [-2, 22], [0, 25.4], [2, 22.4]], { sw: .34, op: .7 }); });
  hand(f, { side: 'left', ...PLUMP, on: [[21.4, 119], [0, 7.6, -2.6]], point: [-.74, .24, .62], back: [.58, .05, .8], pose: 'rod', elbow: [32.4, 103.6, -6], bare: [[7, 4.2], [19, 5.8]], hold: [{ at: [0, 7.6, -2.6], draw: spoon }] });
  f.put({ x: 1.6, y: 139.6, turn: 2 }, () => cookHead(f));
}

// ---------------------------------------------------------------- the maid
const FRESH = '#f3c9aa', ROSE = '#e08a72', LIP = '#e09a88', IRIS = '#5b3a24', RAVEN = '#33262a', SOFT = '#8a6a68', DUSK = '#8e4a4a', CREASE = '#a05c4c', LILAC = '#b79cba', STRIPE = '#7d5d86', SACK = '#cbb88f';
/** Fourteen, and in her first place: large dark eyes, freckles, a smudge from the stove. Her lips are apart,
 *  because she is about to say what she thinks, and two curls have found the way out of the cap. */
export function maidHead(f) {
  const knot = f.shape([[-6.6, 14.6], [-9.8, 14.8], [-12.2, 12], [-11.8, 8.4], [-9, 6.6], [-6.4, 7.8]], RAVEN, { sw: .55 }); f.inside(knot, () => f.lines([[[-7, 13.4], [-9.6, 13], [-10.8, 10.4], [-9.4, 8.2]], [[-6.8, 11.4], [-8.8, 11], [-9, 9.2]]], { sw: .42, stroke: SOFT }), { sw: .55 });
  const skin = f.shape([[-6.3, 8.8], [-6.8, 14.2], [-4.8, 19.6], [1, 21.8], [6, 20.4], [7.8, 16.8], [7.75, 13.8], [7.4, 11.8], [7.75, 9.6], [7.4, 6.8], [6.1, 3.9], [4.5, 2.1], [2.9, 1.5], [.8, 1.8], [-2.2, 3.2], [-4.9, 5.9]], FRESH, { sw: .56 });
  f.inside(skin, () => { f.shape([[-9, 21], [-4.4, 19], [-4, 11], [-3, 6.6], [-.6, 3.4], [1.2, 0], [-8, -1]], DUSK, { sw: 0, op: .17 }); f.shape([[-6, 20], [8, 19], [8, 16.4], [3, 17], [-4, 15.6]], DUSK, { sw: 0, op: .14 }); blush(f, -.4, 7.5, 2.1, 1.5, ROSE, .2); blush(f, 6.7, 7.6, .8, 1.3, ROSE, .2); }, { sw: .56 });
  for (const [x, y] of [[-1.5, 8.2], [-.7, 7.6], [.2, 8.1], [1, 7.5], [-.3, 6.9], [1.7, 8.1], [.6, 6.8], [6.3, 8.2], [6.9, 7.7], [6.4, 7.2], [4.5, 9.1], [3.9, 8.9]]) f.dot(x, y, .2, '#b9744f');
  f.shape([[-3, 6.4], [-1.6, 7], [-.6, 6.4], [-1.2, 5.8], [-2.6, 5.6]], '#4a4044', { sw: 0, op: .3 });
  // The eyes: as wide as the face lets them, with the shadow of the lid over the iris.
  for (const [x, w, k, out] of [[1, 1.85, 1.34, -1], [5.95, 1.35, 1.26, 1]]) {
    const y = 10.9, P = (t, v) => [x + out * w * t, y + v * k], shape = [[...P(1, -.05), 1], P(.55, .85), P(-.3, 1.05), [...P(-1, -.2), 1], P(-.4, -.95), P(.5, -.9)], e = f.shape(shape, '#fffaf0', { sw: .14 });
    f.inside(e, () => { f.dot(x + .3, y + .02, 1.18 * k, IRIS, .16).dot(x + .34, y + .02, .6 * k, '#1c100e').dot(x + .78, y + .52, .36, '#ffffff').dot(x - .1, y - .5, .16, '#e2b48c'); f.line([P(1, .1), P(.5, .8), P(-.3, 1), P(-1, 0)], { sw: .7, stroke: DUSK, op: .22 }); }, { sw: 0 });
    f.line([P(1.1, -.05), P(.55, .92), P(-.3, 1.12), P(-1.03, -.18)], { sw: .46 }).line([P(.7, 1.42), P(-.1, 1.68), P(-.8, 1.2)], { sw: .2, stroke: CREASE, op: .85 }).line([P(.7, -.95), P(0, -1.2), P(-.6, -1)], { sw: .18, stroke: CREASE, op: .7 });
  }
  f.line([[-1, 14], [.6, 15.2], [2.6, 14.9]], { sw: .5, stroke: RAVEN }).line([[4.9, 14.9], [6.3, 15.2], [7.4, 14.2]], { sw: .44, stroke: RAVEN });
  f.shape([[3.6, 8], [4.6, 8.4], [5.3, 7.7], [4.7, 6.9], [3.7, 7]], ROSE, { sw: 0, op: .3 }); f.line([[4.75, 9], [5, 8.4], [5.4, 7.85], [5.1, 7.25], [4.5, 7.05]], { sw: .34 }).line([[3.65, 7.75], [3.35, 7.25], [3.8, 6.95]], { sw: .26, op: .8 }).line([[4, 6.9], [4.4, 7.05]], { sw: .26, op: .8 });
  const m = f.shape([[2.5, 4.9, 1], [3.4, 5.35], [4, 5.1], [4.7, 5.35], [5.6, 5, 1], [4.9, 3.9], [4, 3.6], [3.2, 3.8]], '#7c3431', { sw: .26 }); f.inside(m, () => { f.shape([[2.6, 5.6], [5.6, 5.6], [5.3, 4.75], [4, 4.6], [2.9, 4.7]], '#fffaf0', { sw: 0 }); f.shape([[3, 3.7], [4, 4.15], [5, 3.8], [4, 3.2]], '#d97f74', { sw: 0 }); }, { sw: .26 });
  f.line([[3, 3.45], [4, 3.15], [5, 3.5]], { sw: .4, stroke: LIP }).line([[1.9, 5.3], [2.2, 4.8]], { sw: .24, op: .7 }).line([[3.6, 2.6], [4.1, 2.5], [4.6, 2.65]], { sw: .2, op: .45 });
  f.put({ x: -5, y: 10, size: 1.1 }, () => ear(f, '#e9b595', 0, 0));
  // Dark hair parted on the side; then the cap, and what comes out of it.
  const far = f.shape([[3.7, 19.6, 1], [5.6, 18.6], [6.9, 16.6], [7.5, 13.4, 1], [8.7, 14.8], [9, 18], [6, 21.6], [3.7, 21.6, 1]], RAVEN, { sw: .5 }), near = f.shape([[3.7, 19.6, 1], [1, 18], [-1.8, 15.8], [-3.2, 13], [-3.9, 10.4, 1], [-5.6, 11.6], [-6.4, 9.6], [-6.4, 7.6, 1], [-8.6, 10], [-9, 16], [-7, 21], [0, 23.4], [3.7, 21.6, 1]], RAVEN, { sw: .5 });
  f.inside(far, () => f.lines([[[4.4, 20.2], [6.6, 18.4], [7.8, 15.6]]], { sw: .42, stroke: SOFT }), { sw: .5 }); f.inside(near, () => f.lines([[[2.6, 20], [-.8, 18.2], [-3.4, 15], [-4.4, 11.6]], [[1.4, 21], [-3, 18.8], [-5.6, 15], [-6, 11.4]], [[-2, 20.6], [-6.4, 17], [-7.6, 12]]], { sw: .4, stroke: SOFT }), { sw: .5 });
  mob(f, { size: .94, y: 2.3, x: .2, turn: 3, ribbon: WHITE });
  for (const curl of [[[-3.6, 12.4], [-4.6, 9.6], [-3.2, 7.4], [-4.6, 5.4], [-3.6, 4]], [[7.7, 14], [8.9, 12], [8.1, 10], [9, 8.4]]]) f.line(curl, { sw: 1 }).line(curl, { sw: .6, stroke: RAVEN });
}
export function maidStanding(f) {
  for (const [x, flip] of [[5.4, false], [-5, true]]) { tube(f, [[x, 30, 3.6], [x, 18, 3.4], [x, 5, 3.7]], '#26222b', { op: 0 }); shoe(f, x, 7.4, { fill: '#2c2320', flip, size: .86 }); f.lines([[[x - 2.2, 10.2], [x + 2.2, 9.5]], [[x - 2.2, 7.8], [x + 2.2, 7.1]]], { sw: .4, stroke: '#8f8478' }); }
  const cotton = s => f.inside(s, () => { for (let x = -34; x < 34; x += 2.7) f.line([[x * .52, 134], [x * .62, 96], [x, 12]], { sw: .62, stroke: STRIPE, op: .8 }); }, { sw: 0 });
  const skirt = f.shape([[-11.4, 98], [-15.4, 76], [-18.6, 48], [-21, 20, 1], [-10, 17.8], [0, 18.6], [10, 17.6], [21, 20.2, 1], [18.6, 48], [15.4, 76], [11.6, 98]], LILAC); cotton(skirt);
  f.shade(skirt, [[-26, 100], [-10, 100], [-12.4, 60], [-14, 14], [-26, 14]], { tone: .24, op: .4 }); f.line([[-20.4, 27], [-8, 24.8], [8, 24.6], [20.4, 27.2]], { sw: .4 }).line([[-20.6, 24.4], [-8, 22.2], [8, 22], [20.6, 24.6]], { sw: .32, op: .8 });
  const waist = f.shape([[-5.6, 131], [-10.6, 129.4], [-13.4, 123], [-12, 110], [-10.6, 97], [10.8, 97], [12, 110], [13.2, 123], [10.4, 129.4], [5.8, 131.2]], LILAC); cotton(waist); f.shade(waist, [[-18, 133], [-7.6, 131], [-7, 112], [-6.4, 94], [-18, 94]], { tone: .24, op: .4 });
  neck(f, .2, 132, FRESH, 4.3); const c = f.shape([[-5.6, 131.6], [-6.4, 128], [-1, 125.4, 1], [.8, 127.6, 1], [2.8, 125.4, 1], [7, 128.4], [6.2, 131.8], [3.4, 129], [.6, 128.4], [-3, 129]], WHITE, { sw: .5 }); void c;
  // The coarse apron for the dirty work, with a bib: it was cut for a grown woman, and goes round her nearly twice.
  const a = f.shape([[-7.6, 122.6, 1], [0, 121.4], [8, 122.8, 1], [9, 110], [10.6, 100], [14.6, 78], [17, 52], [17.4, 31, 1], [8, 29], [-2, 30], [-10, 28.6], [-17.6, 30.6, 1], [-17, 52], [-14.6, 78], [-10.4, 100], [-8.8, 110]], SACK); f.shade(a, [[-24, 126], [-4.6, 124], [-5.4, 104], [-9.4, 70], [-11, 24], [-24, 24]], { tone: .18, op: .36 });
  f.lines([[[-6.6, 120.6], [0, 119.4], [7, 120.8]], [[-3, 94], [-5.6, 76], [-6.2, 46]], [[2.6, 94], [3.6, 72], [3.4, 44]], [[7.4, 94], [10.6, 74], [12, 50]], [[-7.4, 95], [-11, 74]], [[8.6, 44], [8.4, 32]]], { sw: .4, op: .8 }); for (const s of [[[-7.6, 122.6, 1], [-6.4, 129.4, 1], [-4.2, 129.8, 1], [-5, 122.2, 1]], [[8, 122.8, 1], [7.2, 129.8, 1], [5, 130, 1], [5.4, 122.4, 1]]]) f.shape(s, SACK, { sw: .42 });
  for (const [x, y, k] of [[6, 66, 1], [9, 58, .7], [-3, 60, .6]]) f.shape([[-3, 0], [-1, 1.8], [2.6, 1.2], [3, -1], [0, -2]].map(([p, q]) => [x + p * k, y + q * k]), '#4a434a', { sw: 0, op: .34 }); f.shape([[-11, 100.6], [0, 98.4], [11.2, 100.8], [11, 97], [0, 94.6], [-10.9, 96.8]], '#bda97f', { sw: .5 });
  const near = [[-14.2, 124, 4.6], [-17.6, 113.4, 5.4], [-15.4, 104, 5.2]], far = [[14.2, 124.2, 4.4], [20.4, 117, 5], [24.6, 109.6, 4.8]], cloth = points => { for (let i = -8; i <= 8; i += 2.4) f.line(points.map(([x, y], k) => { const [u, v] = points[Math.max(0, k - 1)], [p, q] = points[Math.min(points.length - 1, k + 1)], l = Math.hypot(p - u, q - v); return [x - (q - v) / l * i, y + (p - u) / l * i]; }), { sw: .6, stroke: STRIPE, op: .8 }); };
  // Each sleeve is gathered into the seam at the shoulder, outside the bib and its strap.
  const own = { build: BUILD.maid, skin: FRESH, size: .8 }, lower = { side: 'left', ...own, on: [[17.8, 96.6], [0, 7.6, -2.6]], point: [-.62, -.4, .68], back: [.72, -.05, .68], pose: 'rod', elbow: [26, 110, -6], hold: [{ at: [0, 7.6, -2.6] }] };
  const farArm = () => { const h = hand(f, { ...lower, only: 'after' }), l = [...far, h.sleeve(6, 4.5), h.sleeve(2.4, 4)]; limb(f, l, LILAC, { set: [[9.2, 130.2, 1], [13.6, 128.8], [18.6, 124.6]], pattern: cloth }); f.lines([[[9.2, 130], [10.2, 124], [12.6, 117.4]], [[12, 128], [13.2, 125.4]], [[15, 126.6], [16, 123.8]], [[26, 111.6], [22, 110.6], [18, 111.6]]], { sw: .4, op: .8 }); turned(f, l, WHITE, { deep: 5 }); }; hand(f, { ...lower, only: 'before' });
  // The broom is as tall as she is, and both her hands are on it.
  const broom = () => f.put({ x: 22, y: 0, turn: 2.5 }, () => { tube(f, [[0, 143, 1.15], [0, 20, 1.2]], '#b98a4e', { op: 0 }); const b = f.shape([[-2.4, 25, 1], [2.4, 25, 1], [3.6, 20], [7, 12], [9.4, 1, 1], [5, 0], [1, 1.2], [-3, -.2], [-8.6, 1, 1], [-6.4, 12], [-3.4, 20]], '#c9a75c'); f.inside(b, () => f.lines([[[-1.4, 22], [-3.6, 11], [-5.4, 0]], [[-.4, 22], [-1.2, 11], [-1.8, 0]], [[.6, 22], [1.4, 11], [1.8, 0]], [[1.6, 22], [4, 11], [5.6, 0]]], { sw: .4, stroke: '#6f5426' })); f.lines([[[-3, 21], [0, 20], [3, 21]], [[-4, 17.6], [0, 16.4], [4.2, 17.6]]], { sw: .7, stroke: '#7d2f2a' }); }); broom();
  farArm();
  reach(f, { ...VIEW.rodNear, ...own, on: [[17.2, 112], [0, 7.6, -2.6]], elbow: [-15, 103.4, -6], hold: [{ at: [0, 7.6, -2.6], draw: () => f.inside(f.shape([[0, 150, 1], [40, 150, 1], [40, 106.4, 1], [0, 106.4, 1]], 'none', { sw: 0 }), broom, { sw: 0 }) }] }, end => { near.push([-4, 102.6, 4.8], ...end.slice(1)); }, { gap: 2.4, w: 4 }); limb(f, near, LILAC, { set: [[-9, 130, 1], [-13.4, 128.6], [-18.4, 124]], pattern: cloth }); f.lines([[[-9, 129.8], [-9.8, 123.6], [-12.3, 113.9]], [[-11.8, 127.8], [-12.8, 125.2]], [[-14.8, 126.4], [-15.8, 123.6]], [[-20.6, 109], [-15.6, 109.4], [-11, 112]], [[-16, 99], [-12.6, 103.4], [-9, 106.4]]], { sw: .4, op: .85 }); turned(f, near, WHITE, { deep: 5 });
  f.put({ x: .4, y: 129.8, turn: 3, size: 1.06 }, () => maidHead(f));
}
