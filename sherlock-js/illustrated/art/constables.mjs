// The two constables of Leatherhead, that the game calls both "local police man": one keeps the
// gate of Mrs Jones (11), the other the gate of the Browns (12). The number on the collar and on
// the helmet is the one the game knows them by. Centimetres, y upwards, feet at the origin.
// The uniform is that of two photographs of 1891: see ACCURATEZZA-STORICA.md.
import { ear } from './heads.mjs';
import { POSES, VIEW, folded, hand, reach, BUILD } from './hands.mjs';
import { carried } from './carried.mjs';
import { BLACK, NAVY, neck, shoe, tube } from './parts.mjs';

const TROUSER = '#20263c', METAL = '#d9d7cf', LEATHER = '#17151a', SHEEN = '#7483b4', WHITE = '#f6f0e2', GLOVE = '#efe9da', BRASS = '#c79a3f', CAPE = '#1e2439', DARK = '#1a0f1c';

/** A 1 and a 2, stamped in metal: `x` is the left of the number, `h` its height. */
function digits(f, x, y, text, h, { sw = .5, stroke = METAL, slant = 0 } = {}) {
  // It is read from the left also when the whole figure is mirrored.
  const step = h * .62, wide = step * (text.length - 1) + h * (text.endsWith('1') ? .2 : .46);
  [...text].forEach((c, i) => { const a = i * step, b = y + (f.back ? text.length - 1 - i : i) * slant; f.line((c === '1' ? [[0, .78], [.2, 1, 1], [.2, 0, 1]] : [[0, .74], [.2, 1], [.42, .74], [.2, .34], [0, 0, 1], [.46, 0, 1]]).map(([u, v, ...k]) => [f.back ? x + wide - a - u * h : x + a + u * h, b + v * h, ...k]), { sw, stroke }); });
}
/** The helmet, over a head whose chin is at the origin: cork under dark cloth, a rose of metal on the top,
 *  the star with its crown in front, the brim that comes down before and behind. `dent`: what the Major left of it. */
export function helmet(f, number, { dent = false } = {}) {
  const dome = f.shape(dent ? [[-9.4, 17.4, 1], [-9.7, 21], [-9.6, 25], [-7.8, 27.2, 1], [-5.4, 26.4], [-3.6, 29.6, 1], [-1, 32.6], [1.6, 32.6], [5.8, 30.6], [8.7, 25.8], [9.4, 21], [9.2, 17.4, 1], [0, 16, 1]] : [[-9.4, 17.4, 1], [-9.7, 21], [-8.8, 26.4], [-5.4, 31], [0, 32.8], [5.4, 31], [8.7, 26.2], [9.4, 21], [9.2, 17.4, 1], [0, 16, 1]], NAVY);
  f.shade(dome, [[-13, 35], [-4.4, 34], [-5.4, 26], [-4.8, 14], [-13, 14]], { tone: .36, op: .3 }); f.line([[6.4, 28.6], [7.8, 25.4], [8.3, 22.4]], { sw: .6, stroke: SHEEN }); f.line([[-1.8, 32.4], [-4.4, 26.6], [-5.2, 20.4]], { sw: .3, op: .7 });
  if (dent) f.lines([[[-7.8, 27.2], [-6.2, 24.6], [-6.4, 22.6]], [[-3.6, 29.6], [-4.4, 27], [-3.2, 25]], [[-5.6, 26.2], [-5, 24], [-5.6, 22]]], { sw: .4 });
  // The rose on its little plate.
  f.shape([[-2.9, 32.1], [-1.8, 33.4], [1.8, 33.4], [2.9, 32.1], [0, 31.5]], METAL, { sw: .4 }); for (const [x, y] of [[-1.3, 33.9], [1.3, 33.9], [0, 33.5], [-.75, 35], [.75, 35]]) f.dot(x, y, .85, METAL, .3); f.dot(0, 34.3, .5, '#a9a69c', .25);
  // The band, and the brim all round.
  const band = f.shape([[-9.7, 20.6, 1], [-4, 19.4], [1.6, 19.2], [9.5, 20.8, 1], [9.4, 17.6, 1], [0, 16, 1], [-9.6, 17.4, 1]], '#1c2338', { sw: 0 }); f.line([[-9.7, 20.6], [-4, 19.4], [1.6, 19.2], [9.5, 20.8]], { sw: .42, stroke: '#0e1120' }); void band;
  const brim = f.shape([[-9.6, 18.8], [-12.4, 16.2], [-14.6, 12.4], [-13.7, 11.7], [-10, 14], [-5, 15.4], [0, 15.5], [5, 14.9], [9, 14.2], [13.2, 12.6], [14, 13.5], [12.2, 16.4], [9.4, 18.9], [4.6, 17.7], [0, 17.4], [-5, 17.8]], NAVY); f.shade(brim, [[-16, 20], [-6, 18.4], [-5, 13], [-16, 10]], { tone: .36, op: 0 }); f.line([[-13.6, 12.5], [-9.6, 14.9], [-4.6, 16.2], [.4, 16.3], [5.4, 15.7], [9.4, 14.9], [13.2, 13.4]], { sw: .34, stroke: SHEEN, op: .9 });
  // The plate: a crown over a star, and the number in the middle.
  const star = []; for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8 + Math.PI / 2, q = i % 2 ? 2.5 : 4.2; star.push([4.3 + Math.cos(t) * q * .82, 23.8 + Math.sin(t) * q, 1]); }
  f.shape(star, METAL, { sw: .36 }); f.shape([[2.5, 28.2, 1], [2.2, 30], [3.4, 29.6], [4.3, 30.7], [5.2, 29.6], [6.3, 29.9], [6, 28.2, 1]], METAL, { sw: .32 }); f.dot(4.3, 23.8, 1.95, '#1c2338', .3); digits(f, 3.45, 22.9, number, 1.8, { sw: .36 });
}

/** The eyes of both: the white, the iris, the lids. */
function eyes(f, list, colour, { lid = 0, look = .3 } = {}) {
  for (const [x, w, h] of list) { f.shape([[x - w, 12.8, 1], [x - w * .1, 13.1 + h], [x + w, 12.9, 1], [x, 12.8 - h * .8]], '#fff9ee', { sw: .18 }); f.dot(x + look, 13 - lid * .2, .68, colour).dot(x + look, 13 - lid * .2, .32, '#1a1014').dot(x + look + .2, 13.3 - lid * .3, .14, '#fff9ee'); f.line([[x - w - .1, 12.8], [x - w * .1, 13.2 + h - lid * .5], [x + w + .1, 12.95]], { sw: .5 }); }
}

/** Eleven: twenty years old and all ears. The helmet, a size too large, comes down to his eyebrows.
 *  `helmeted: false` leaves his head bare; `out`, with his eyes shut; `bandage` and `dazed`, after the Major. */
export function elevenHead(f, { helmeted = true, out = false, bandage = false, dazed = false, dent = false } = {}) {
  const FAIR = '#efc7a6', RED = '#d2674e', STRAW = '#d8b066', SHADE = '#94703a';
  const skin = f.shape([[-6.6, 8], [-7, 15], [-4.8, 20.4], [1, 22.4], [6, 21], [7.5, 17.6], [7.4, 14.8], [6.8, 12.6], [7.1, 9.6], [6.4, 5.6], [5.4, 2], [3.8, -.4], [1.4, -.5], [-2.2, 1.6], [-5.2, 4.8]], FAIR);
  f.shade(skin, [[-9, 24], [-3.8, 21], [-4, 12], [-2.2, 7], [-.4, 2.4], [.6, -3], [-10, -2]], { tone: .17, angle: 62, gap: 1.1, op: .36 });
  for (const [x, y, k] of [[1, 8.4, 1.2], [6.6, 8.8, .6]]) f.shape([[-2, 0], [0, 1.6], [2, .2], [0, -1.6]].map(([a, b]) => [x + a * k, y + b * k]), RED, { sw: 0, op: .16 });
  for (const [x, y] of [[-.4, 9.6], [.6, 10.4], [1.6, 9.7], [2.7, 10.3], [.3, 8.5], [1.4, 8.2], [2.4, 8.9], [6.7, 10], [6.9, 8.9], [6.4, 8.3], [-1, 8.2]]) f.dot(x, y, .24, '#b9784f');
  if (out) f.lines([[[1, 13], [2.3, 12.4], [3.7, 13]], [[5.1, 13], [6, 12.5], [6.9, 13]]], { sw: .5 }).lines([[[.8, 14], [2.2, 14.5], [3.6, 14.1]]], { sw: .26, op: .7 }); else if (dazed) { eyes(f, [[2.4, 1.5, .5]], '#5d8fb0', { lid: 1, look: .1 }); f.line([[5, 13], [6, 12.4], [7, 13.1]], { sw: .5 }).lines([[[.8, 11.5], [2.2, 10.9], [3.6, 11.3]], [[.9, 14.4], [2.4, 14.6], [3.8, 14]]], { sw: .28, op: .7 }); }
  else eyes(f, [[2.4, 1.5, .95], [6.1, 1, .85]], '#5d8fb0');
  f.line([[.6, 15.7], [2.2, 16.7], [4, 16.1]], { sw: .85, stroke: SHADE }).line([[5.2, 16.1], [6.3, 16.6], [7.3, 15.9]], { sw: .75, stroke: SHADE });
  // A straight nose that has caught the sun.
  f.shape([[4.8, 13.6], [5.8, 13.2], [7.2, 10.8], [8.7, 9], [8.4, 7.7], [6.8, 7.3], [5, 7.5], [4.3, 8.6], [4.8, 10.2]], FAIR, { sw: 0 }); f.shape([[5.8, 9], [7.2, 10], [8.5, 8.9], [8, 7.6], [6.4, 7.5]], RED, { sw: 0, op: .3 });
  f.line([[5.8, 13.2], [7.1, 10.9], [8.7, 9], [8.4, 7.7], [7, 7.3]], { sw: .56 }).line([[4.8, 9.6], [4.2, 8.4], [5, 7.4], [6, 7.6]], { sw: .4 });
  // The first moustache of his life; you can count its hairs.
  f.lines([[[3.2, 5.6], [3.6, 6.4]], [[3.9, 5.5], [4.3, 6.5]], [[4.6, 5.5], [5, 6.5]], [[5.4, 5.5], [5.5, 6.5]], [[6.1, 5.5], [6, 6.4]], [[6.8, 5.5], [6.5, 6.3]]], { sw: .42, stroke: '#b98b45' });
  if (out) f.shape([[3.4, 4.2], [5, 4.7], [6.6, 4.2], [5, 3.2]], '#7a2f2c', { sw: .4 }); else f.line([[3.2, 4.2], [5, 3.9], [6.7, 4.3]], { sw: .56 }).line([[4, 2.7], [5.1, 2.4], [6, 2.7]], { sw: .28, op: .7 });
  const back = f.shape([[-3, 18], [-3.6, 14.6], [-4.4, 13.6], [-6, 13.2], [-6.4, 9.4], [-6, 6.6, 1], [-8, 9], [-8.6, 13], [-8, 18]], STRAW, { stroke: SHADE, sw: .45 }); void back;
  if (!helmeted) { const h = f.shape([[-8.4, 12], [-8.8, 18], [-6.4, 23], [-1, 25.2], [5, 24.2], [8.2, 20.6], [7.8, 17.4, 1], [6.2, 19.4], [3, 18.6], [1.6, 20], [-1, 18.4], [-3, 18.6], [-3.4, 14.6, 1], [-5.6, 14]], STRAW, { stroke: SHADE, sw: .5 }); f.inside(h, () => f.lines([[[-1, 25], [-4, 22], [-6, 16]], [[1, 25], [-1.4, 22], [-3.4, 18]], [[2.6, 24.8], [3.4, 21.6], [2.6, 18.6]], [[5, 24], [6, 21.4], [6, 19]]], { sw: .34, stroke: SHADE }), { sw: 0 }); f.line([[1, 24.8], [2.4, 27], [4, 26.6]], { sw: .7, stroke: STRAW }); }
  f.put({ x: -6, y: 11.2, size: 1.42 }, () => ear(f, '#e9b595', 0, 0));
  if (bandage) {
    const b = f.shape([[-9, 15.4, 1], [-9.1, 21], [-4, 20.4], [2, 20.6], [8.2, 21.8, 1], [8, 17.2, 1], [2, 16.2], [-4, 15.4]], WHITE); f.inside(b, () => { f.shape([[-10, 14], [-5, 14], [-5.6, 22], [-10, 22]], DARK, { sw: 0, op: .16 }); f.lines([[[-9, 17.2], [-3, 17], [8, 19]], [[-9, 19.2], [-2, 18.6], [8.2, 20.4]], [[-6, 21], [0, 17.6], [6, 16.4]]], { sw: .3, op: .75 }); f.own(0, () => f.shape([[-7.4, 19.6], [-6, 20.4], [-4.8, 19.2], [-5.6, 17.6], [-7, 17.8]], '#b3362c', { sw: 0, op: .75 })); });
f.lines([[[-8.8, 16.6], [-10, 15.4], [-9.6, 13.6]], [[-8.8, 17], [-10.6, 16.6], [-11.2, 15]]], { sw: 1.3 }).lines([[[-8.8, 16.6], [-10, 15.4], [-9.6, 13.6]], [[-8.8, 17], [-10.6, 16.6], [-11.2, 15]]], { sw: .75, stroke: WHITE });
  }
  if (!helmeted) return;
  f.put({ y: -1.7, size: 1.05 }, () => helmet(f, '11', { dent }));
  // The strap goes under the lower lip, as on parade.
  f.line([[-4.6, 14.4], [-3.6, 8], [-.4, 3.6], [3.4, 1.9], [5.8, 2]], { sw: 1.05, stroke: '#0e0d12' }).line([[-4.6, 14.2], [-3.6, 8], [-.4, 3.7], [3.4, 2.05], [5.7, 2.1]], { sw: .3, stroke: '#7a7d8e' }).line([[6.9, 6.8], [6.6, 5], [5.8, 2]], { sw: .8, stroke: '#0e0d12' });
}

/** Twelve: thirty years of night rounds. Jowls, a walrus moustache, eyes that have seen it all already. */
export function twelveHead(f) {
  const TAN = '#d59a76', RED = '#b8453a', GREY = '#8f8577', DEEP = '#4d453d';
  const skin = f.shape([[-8.4, 7.6], [-8.4, 15], [-5.8, 20.6], [1, 22.6], [6.8, 21], [8.4, 17.4], [8.4, 14.8], [7.9, 12.8], [8.9, 9.6], [9.2, 5.6], [8.4, 1.8], [6.6, -1], [3.4, -2.6], [-1.4, -2.4], [-6, -.4], [-8.4, 3.4]], TAN);
  f.shade(skin, [[-11, 24], [-4.6, 21], [-4.8, 12], [-3.4, 6], [-1.8, .6], [-1, -5], [-12, -3]], { tone: .2, angle: 62, gap: 1.1, op: .42 });
  for (const [x, y, k] of [[1.4, 8.8, 1.25], [7.9, 9, .6]]) f.shape([[-2, 0], [0, 1.6], [2, .2], [0, -1.6]].map(([a, b]) => [x + a * k, y + b * k]), RED, { sw: 0, op: .24 });
  f.line([[-1, -.6], [2.4, -1.4], [6, -.4]], { sw: .34, op: .8 }).line([[-.6, 7], [-1.4, 4.2], [-.4, 1.6]], { sw: .34, op: .8 });
  // Eyelids at half mast, bags, crow's feet.
  eyes(f, [[2.6, 1.6, .55], [7, 1.05, .5]], '#6b5a34', { lid: .9, look: .5 }); for (const [x, w] of [[2.6, 1.6], [7, 1.05]]) { const l = f.shape([[x - w - .1, 12.9, 1], [x - w * .2, 14.5], [x + w + .1, 13.4, 1], [x, 13.2]], '#c98a68', { sw: .34 }); void l; f.line([[x - w, 11.6], [x, 10.7], [x + w, 11.6]], { sw: .34, op: .85 }); }
  f.lines([[[.4, 13.2], [-1.6, 14.2]], [[.3, 12.6], [-1.9, 12.6]], [[.4, 12], [-1.4, 11.2]]], { sw: .28, op: .75 });
  for (const b of [[[0, 15.2], [1, 16.6], [3.2, 16.7], [5.2, 15.5], [4.6, 14.8], [2.8, 15.5], [1.2, 14.9]], [[6.1, 15.2], [7, 16.3], [8.4, 16], [9, 15], [7.4, 15]]]) f.shape(b, GREY, { sw: .34, stroke: DEEP });
  // A nose like a potato.
  f.shape([[5, 13.6], [6.2, 13.4], [7.6, 11.4], [9.6, 10.4], [10.6, 8.6], [9.8, 6.8], [7.6, 6.4], [5.2, 6.6], [4, 8], [4.6, 10]], TAN, { sw: 0 }); f.shape([[6, 8.6], [7.6, 10.4], [9.8, 9.8], [10.2, 7.8], [8.4, 6.6], [6.4, 6.9]], RED, { sw: 0, op: .34 });
  f.line([[6.2, 13.4], [7.5, 11.5], [9.6, 10.4], [10.6, 8.6], [9.8, 6.8], [7.8, 6.4]], { sw: .6 }).line([[4.7, 9.8], [3.9, 8.1], [4.8, 6.7], [6.3, 6.9]], { sw: .44 });
  const back = f.shape([[-4, 19], [-4.6, 14.6], [-5.8, 13.4], [-7.2, 11], [-7.2, 7.6, 1], [-9.4, 9], [-10, 14], [-9, 19]], GREY, { stroke: DEEP, sw: .45 }); f.inside(back, () => f.lines([[[-5.4, 17], [-7.4, 13], [-7.8, 9]], [[-7.2, 18], [-8.8, 13], [-8.6, 9]]], { sw: .32, stroke: DEEP }), { sw: 0 });
  // The moustache hides the mouth and hangs over the jowls.
  const m = f.shape([[6.6, 6.9], [4, 6.6], [1.4, 4.6], [-.2, 1.4], [-1, -2.2, 1], [.6, -1.2], [1.4, -2.2, 1], [2.8, .4], [4.4, 1.6], [6.2, 2.2], [7.8, 1.8], [8.8, .4], [9.8, -1.6, 1], [10.6, 1.4], [10, 4.4], [8.6, 6.4]], GREY, { stroke: DEEP, sw: .5 });
  f.inside(m, () => { f.shape([[-2, -3], [2, 1], [6, 1.4], [10, .2], [12, -3]], DARK, { sw: 0, op: .16 }); f.lines([[[6, 6.4], [3, 4.6], [.8, .8]], [[6.2, 5.6], [4, 3.8], [2.2, .8]], [[6.6, 5], [5.4, 3.4], [4.6, 2]], [[7.2, 6.2], [9, 4], [9.6, .8]], [[7, 5.4], [8, 3.6], [8.4, 1.8]], [[4.8, 6.4], [1.8, 4], [-.2, -.4]]], { sw: .32, stroke: DEEP }); f.lines([[[5, 5.8], [2.6, 4]], [[7.8, 5.4], [9.2, 3.2]]], { sw: .5, stroke: '#c9c0b0', op: .9 }); }, { sw: 0 });
  ear(f, TAN, -5.6, 11.2); f.put({ y: .6, size: 1.02 }, () => helmet(f, '12'));
}

/** What the two tunics share: the edge with its buttons, the chain of the whistle, the collar with the number. */
const buttons = (f, list) => { for (const [x, y] of list) { f.dot(x, y, 1.15, METAL, .34); f.dot(x - .25, y + .3, .4, '#fbfaf4'); } };
const chain = (f, points) => { f.line(points, { sw: 1.15 }); f.line(points, { sw: .6, stroke: METAL }); };
/** The band of the men on duty, on the left cuff: blue and white, the stripes along the arm. Origin in the middle of its lower edge. */
function band(f, x, y, half, turn = 0) { f.put({ x, y, turn }, () => { const b = f.shape([[-half, 6.4, 1], [0, 5.8], [half, 6.4, 1], [half, 0, 1], [0, -.7], [-half, 0, 1]], WHITE, { sw: .5 }); f.inside(b, () => { for (let i = -half + 1.3; i < half; i += 2.6) f.line([[i, -2], [i, 8]], { sw: 1.25, stroke: '#33508f' }); f.shape([[-half - 1, 8], [-half * .5, 8], [-half * .5, -2], [-half - 1, -2]], DARK, { sw: 0, op: .14 }); }, { sw: .5 }); }); }
/** The clasp: two rings and a snake between them. */
const clasp = (f, x, y) => { for (const d of [-2.7, 2.7]) { f.dot(x + d, y, 2, METAL, .45); f.dot(x + d, y, .8, '#a9a69c', .25); } f.line([[x - 1.5, y + .9], [x, y - .9], [x + 1.5, y + .9]], { sw: 1.4 }).line([[x - 1.5, y + .9], [x, y - .9], [x + 1.5, y + .9]], { sw: .8, stroke: METAL }); };
/** Gloves whose cuffs do not meet the sleeves: in between, the wrist. Without them, the hands of a boy. */
const PALE = '#efc7a6', PAIR = { build: BUILD.eleven, skin: GLOVE, glove: true, size: .92, cuff: [{ from: 3.2, to: 8, r: 2.3, fill: PALE }, { from: .8, to: 3.4, r: 2.6, fill: GLOVE }] }, SHORT = { gap: 5.4, w: 4.9 };

/** The long legs and the tunic of Eleven, that he has not filled yet. */
function elevenLegs(f) {
  for (const [x, y] of [[5.8, 9.4], [-5.6, 8.4]]) { tube(f, [[x, 20, 3.9], [x, 6, 4.5]], BLACK, { op: 0 }); shoe(f, x, y, { size: 1.02 }); }
  f.shape([[-12.4, 100], [12, 100], [12, 84], [2, 76], [-3, 76], [-12.6, 84]], TROUSER, { sw: 0 });
  tube(f, [[6.2, 90, 6.6], [6.2, 52, 5.8], [6, 16.4, 5.4]], TROUSER); tube(f, [[-6, 90, 7], [-6, 52, 6.2], [-5.8, 15.4, 5.8]], TROUSER); f.lines([[[-3.4, 84], [-3.6, 50], [-3.4, 18]], [[8.4, 82], [8.4, 50], [8, 20]]], { sw: .4, stroke: SHEEN, op: .7 });
}
function elevenTunic(f) {
  const s = f.shape([[-6, 163], [-12.4, 159.8], [-17, 154], [-17.4, 136], [-14, 120], [-14.4, 108], [-17.6, 84.4, 1], [-7, 82], [5, 81.8], [16.6, 84.8, 1], [14, 108], [13.6, 120], [15.6, 136], [15.6, 154], [11.4, 159.8], [6, 163]], NAVY);
  f.shade(s, [[-28, 166], [-12, 160], [-10, 134], [-7.6, 116], [-8.8, 78], [-28, 78]], { tone: .32 }); f.line([[4, 159], [4.8, 140], [4.8, 118], [4.4, 104], [5.2, 82]], { sw: .55 });
  f.lines([[[-10.4, 109], [-11.6, 96], [-12.4, 85]], [[9.6, 109], [11, 97]], [[-13, 124], [-8.4, 121], [-4, 120.6]], [[12.6, 126], [9.4, 122]], [[-11, 150], [-9.4, 143]]], { sw: .42, stroke: SHEEN, op: .8 });
  const b = f.shape([[-14.6, 118], [-5, 115.8], [6, 115.6], [14, 117.4], [14.2, 111.6], [6, 109.8], [-5, 110], [-14.8, 112.2]], LEATHER, { sw: .55 }); f.inside(b, () => f.line([[-14, 116.6], [-5, 114.5], [6, 114.3], [14, 116]], { sw: .4, stroke: '#7a7d8e' })); clasp(f, 4.6, 112.7);
  buttons(f, [[4.4, 153.6], [4.7, 147.4], [4.8, 141.2], [4.9, 135], [4.9, 128.8], [4.8, 122.4], [4.6, 105.6]]); f.own(4.7, () => chain(f, [[4.7, 147.4], [8, 142.4], [8.8, 137], [5.8, 131.8]]));
  neck(f, .2, 165, '#efc7a6', 4.8); f.line([[2, 163.8], [3.3, 162.2], [2.6, 160.6]], { sw: .4, op: .85 });
  const c = f.shape([[-7.4, 162.4], [-6.8, 156.6], [0, 153.8], [4.2, 154.4], [6.8, 157], [7.2, 161.6], [4, 158.6], [-1, 158.2]], NAVY); f.shade(c, [[-11, 165], [-5.4, 161], [-5, 152], [-11, 152]], { tone: .32, op: 0 }); digits(f, -4.9, 156, '11', 2.6, { sw: .5, slant: -.5 });
}
const nearArm = f => { reach(f, { ...VIEW.hangNear, ...PAIR, at: [-20.2, 95.2], elbow: [-20.4, 119, -3], pose: 'loose' }, (end, z) => tube(f, [[-12.2, 151, 5.6], [-18.6, 138, 6], [-20.4, 119, 5.7], ...end], NAVY, { tone: .32, sleeve: true, end: z }), SHORT); f.lines([[[-23, 126], [-19.4, 123], [-16, 124]], [[-24.4, 120], [-20, 118.4]]], { sw: .42, stroke: SHEEN, op: .9 }); if (f.back) band(f, -20.2, 102, 5.6); else f.line([[-25, 104.6], [-15, 104.4]], { sw: .5, stroke: SHEEN }); };
/** On duty: heels together, chest out, chin up. Nobody has told him he may breathe. */
export function elevenStanding(f) {
  elevenLegs(f);
  reach(f, { ...VIEW.hangFar, ...PAIR, at: [18.2, 97], elbow: [18.4, 120, 2], pose: 'loose' }, (end, z) => tube(f, [[11.4, 151.4, 5.2], [17, 138, 5.6], [18.4, 120, 5.4], ...end], NAVY, { tone: .3, sleeve: true, end: z }), SHORT); if (!f.back) band(f, 18.2, 103.8, 5.3);
  elevenTunic(f); nearArm(f);
  f.put({ x: .4, y: 164.4, turn: 3 }, () => elevenHead(f));
}
/** On the box of the police cab, the reins in his hands: the apron of the carriage hides him from the lap down. */
export function elevenDriving(f) {
  elevenTunic(f); const rein = l => ({ at: [0, 8.6, -2.4], draw: () => f.line(l, { sw: 1.5 }).line(l, { sw: .9, stroke: '#4a2f22' }) });
  const h = folded(f, [[12, 151, 5.2], [20, 135, 5.8]], 5.7, { side: 'left', ...PAIR, on: [[6.6, 113.4], [0, 7.8, -2.4]], point: [-.62, -.1, .78], back: [.74, .1, .66], pose: 'fist', elbow: [20.4, 119.4, -14], hold: [rein([[7, 117.6], [5, 104], [1, 92]])] }, NAVY, { tone: .3, gap: 4.6, w: 4.7 }), d = h.sleeve(5.4);
  band(f, d[0], d[1], 5, Math.atan2(-h.fore[0], h.fore[1]) * 180 / Math.PI);
  reach(f, { side: 'right', ...PAIR, on: [[-5, 116.6], [0, 7.8, -2.4]], point: [.62, -.1, .78], back: [-.74, .1, .66], pose: 'fist', elbow: [-20, 121.6, -14], hold: [rein([[-5.4, 120.6], [-4, 106], [-1, 92]])] }, (end, z) => tube(f, [[-12.4, 151, 5.8], [-21.2, 136, 6.2], [-20.6, 123.4, 5.9], ...end], NAVY, { tone: .32, sleeve: true, end: z }), { gap: 4.6, w: 4.9 });
  f.put({ x: .4, y: 164.4, turn: 2 }, () => elevenHead(f));
}
/** From three in the afternoon: on his feet again, with a bandage, a hand on the bump, and what is left of the helmet. */
export function elevenHurt(f) {
  elevenLegs(f);
  const bare = { build: BUILD.eleven, skin: PALE, size: .92 }, cap = () => f.put({ x: 4.3, y: 77.6, turn: 9 }, () => helmet(f, '11', { dent: true }));
  const wound = f.back ? 2.2 : 0, sore = { side: 'right', ...bare, at: f.back ? [-20.4, 171.6] : [-15, 164.6], point: f.back ? [.68, .7, .2] : [.5, .82, .26], back: [-.72, .2, .66], pose: 'drape', elbow: [-28.6, 149, -3] };
  f.own(wound, () => reach(f, sore, (end, z) => { tube(f, [[-11.4 + 2 * wound, 150, 6], [-22, 145, 6.4], [-29.6, 148.4, 6], ...end], NAVY, { tone: .3, sleeve: 'whole', end: z }); f.line([[-30.4, 143.4], [-22, 138.6], [-14, 139.4]], { sw: .62 }); }, { gap: 3.4, w: 4.5 }));
  elevenTunic(f); f.own(0, () => reach(f, { side: 'left', ...bare, at: [22.6, 98.4], elbow: [25.6, 121, -3], point: [-.6, -.7, .2], back: [.72, -.5, .45], pose: { ...POSES.loose, bend: [[28, 40, 20], [32, 42, 20], [35, 44, 22], [38, 46, 22]] }, hold: [{ at: h => [0, 0, h.thumb.joints[2][2] - .6], draw: cap, join: true }] }, (end, z) => tube(f, [[11.4, 151.4, 5.2], [20.4, 137, 5.8], [25.6, 121, 5.6], ...end], NAVY, { tone: .3, sleeve: true, end: z }), { gap: 3.4, w: 4.7 }));
  f.put({ x: .8, y: 163.6, turn: -7 }, () => elevenHead(f, { helmeted: false, bandage: true, dazed: true })); f.own(wound, () => hand(f, { ...sore, stem: 2.4 }));
}
/** The blow on his helmet: his knees give way, and he goes back. */
export function elevenStruck(f) {
  for (const [x, y] of [[9.6, 9.4], [-8.6, 8.4]]) { tube(f, [[x, 20, 3.9], [x, 6, 4.5]], BLACK, { op: 0 }); shoe(f, x, y, { size: 1.02 }); }
  tube(f, [[3.6, 84, 6.6], [12.4, 50, 6], [9.4, 16.4, 5.4]], TROUSER); tube(f, [[-7.6, 84, 7], [-1.6, 49, 6.4], [-8.8, 15.4, 5.8]], TROUSER); f.lines([[[-9, 52], [-3, 49], [3, 51]], [[7, 52], [12, 50], [17, 52]]], { sw: .42, stroke: SHEEN, op: .8 });
  f.put({ x: 5.6, y: -4.6, turn: 6 }, () => {
    reach(f, { side: 'left', ...PAIR, at: [37, 117], elbow: [29, 128, 2], point: [.82, .5, .2], back: [.3, -.5, .8], pose: 'lie' }, (end, z) => tube(f, [[11.4, 151.4, 5.2], [21, 140, 5.8], [29, 127, 5.4], ...end], NAVY, { tone: .3, sleeve: true, end: z }), SHORT); band(f, 32.6, 121.4, 5.2, 38);
    elevenTunic(f);
    reach(f, { side: 'right', ...PAIR, at: [-37, 112], elbow: [-28, 125, -3], point: [-.86, .36, .3], back: [-.3, -.4, .86], pose: 'lie' }, (end, z) => tube(f, [[-12.2, 151, 5.6], [-21, 138, 6.2], [-28.4, 124, 5.8], ...end], NAVY, { tone: .32, sleeve: true, end: z }), SHORT);
    f.put({ x: -.6, y: 163.8, turn: 8 }, () => elevenHead(f, { dent: true, dazed: true }));
  });
}
/** Later in the afternoon he takes the body out of the house: the helmet on again, over the bandage, his feet apart under the weight. */
export function elevenCarrying(f) {
  for (const [x, y, flip] of [[10.8, 9.4, false], [-10.8, 8.4, true]]) { tube(f, [[x, 20, 3.9], [x, 6, 4.5]], BLACK, { op: 0 }); shoe(f, x, y, { size: 1.02, flip }); }
  f.shape([[-12.4, 100], [12, 100], [12, 84], [2, 74], [-3, 74], [-12.6, 84]], TROUSER, { sw: 0 });
  tube(f, [[6.4, 90, 6.6], [9.4, 52, 5.8], [10.8, 16.4, 5.4]], TROUSER); tube(f, [[-6.2, 90, 7], [-9.6, 52, 6.2], [-10.8, 15.4, 5.8]], TROUSER); f.lines([[[-3.8, 80], [-7, 50], [-8.4, 18]], [[9, 80], [11.8, 50], [12.8, 20]], [[-14.6, 47], [-10, 49], [-5, 47.6]], [[5, 48], [9.6, 49.4], [14, 47.4]]], { sw: .42, stroke: SHEEN, op: .7 });
  elevenTunic(f);
  const far = { side: 'left', ...PAIR, at: [25, 97.6], elbow: [14, 104, -14], point: [.16, .95, -.26], back: [.1, .3, .95], pose: 'rest' }, near = { side: 'right', ...PAIR, at: [-25, 113.4], elbow: [-29, 106, -8], point: [.5, .8, -.3], back: [-.1, .3, .95], pose: 'rest' };
  tube(f, [[11.4, 151.4, 5.2], [19, 137, 5.8], [23, 121, 5.8], [23, 108, 5]], NAVY, { tone: .3, sleeve: true }); tube(f, [[-12.2, 151, 5.6], [-22, 137, 6], [-27.6, 124, 6], [-28, 112, 5.6]], NAVY, { tone: .32, sleeve: true });
  f.put({ x: 1, y: 164.4, turn: -3 }, () => elevenHead(f, { dent: true, bandage: true }));
  const under = (s, from) => reach(f, s, (end, z) => tube(f, [from, ...end], NAVY, { tone: .3, sleeve: 'whole', end: z }), SHORT);
  carried(f, 'tricia', () => under(far, [14, 106, 5.8])); under(near, [-29, 116, 5.8]); hand(f, far);
}
/** The boot of who lies on his back, from the side; origin at the ankle. */
export const toesUp = (f, x, y, turn, fill = BLACK) => f.put({ x, y, turn }, () => { const b = f.shape([[-4.6, 9, 1], [4.4, 9, 1], [4.8, 3], [10, -1], [17, -3], [19.6, -6], [18.8, -8.6, 1], [-5.4, -8.6, 1], [-6, -3]], fill); f.shade(b, [[-8, 10], [-1.4, 10], [-2, -4], [20, -6], [20, -10], [-8, -10]], { op: 0, tone: .3 }); f.line([[-5.2, -7], [6, -7.2], [18.8, -7]], { sw: .45, stroke: '#8b8f9c' }).lines([[[2.4, 1.4], [5.6, .4]], [[4, -.8], [7.6, -1.4]]], { sw: .45, stroke: '#8b8f9c' }); });
/** On the ground: his legs, and his trunk. */
function fallenLegs(f) {
  // The far leg and the near one: the boots fall outwards.
  const boot = (x, y, turn) => toesUp(f, x, y, turn);
  boot(82, 17, 78); tube(f, [[6, 18, 7], [40, 18, 6.4], [74, 17, 5.6]], TROUSER, { tone: .3 });
  boot(80, 6, 58); tube(f, [[4, 9.4, 8], [40, 9, 7], [73, 5.6, 6]], TROUSER); f.lines([[[12, 13], [40, 12.4], [70, 8.6]], [[34, 5], [38, 9], [37, 14]], [[41, 4], [44, 8.4]]], { sw: .42, stroke: SHEEN, op: .7 });
}
function fallenTrunk(f) {
  const s = f.shape([[-61, 10], [-60, 19.6], [-52, 25.6], [-36, 28], [-18, 25.6], [-4, 25], [17, 26, 1], [19.6, 14], [18, 1.6, 1], [-4, 1.2], [-20, 2], [-40, .4], [-56, 2]], NAVY); f.shade(s, [[-64, 6], [-40, 7.6], [-10, 8.6], [21, 8], [21, -3], [-64, -3]], { tone: .34 });
  f.line([[-60, 20], [-46, 21.4], [-30, 21.8], [-14, 19.8], [2, 20.4], [18.6, 21]], { sw: .5 }); f.lines([[[-14, 7], [2, 8.6], [16, 8]], [[-24, 24.6], [-30, 20], [-31, 14]], [[-26, 4], [-29, 8]]], { sw: .42, stroke: SHEEN, op: .8 });
  const b = f.shape([[-19.4, 26, 1], [-13.4, 25.4, 1], [-11.8, 14], [-13.6, 1.4, 1], [-19.8, 1.6, 1], [-18, 14]], LEATHER, { sw: .55 }); f.inside(b, () => f.line([[-14.8, 25], [-13.2, 14], [-14.8, 2]], { sw: .4, stroke: '#7a7d8e' })); f.put({ x: -15.6, y: 19.8, turn: 90 }, () => clasp(f, 0, 0));
  buttons(f, [[-53, 21], [-46.6, 21.6], [-40.2, 21.9], [-33.8, 22], [-27.4, 21.6], [-21.8, 20.8], [-6, 20.2]]);
  const c = f.shape([[-63.6, 21], [-59.6, 21.6], [-56.6, 13], [-58.6, 3.4], [-62.8, 4], [-61, 12.6]], NAVY); f.shade(c, [[-66, 8], [-54, 8], [-54, 0], [-66, 0]], { tone: .32, op: 0 });
}
const rolled = f => f.put({ x: -93, y: -4.6, turn: 66 }, () => helmet(f, '11', { dent: true }));
const whistle = (f, x, y) => f.put({ x, y, turn: 20 }, () => { f.shape([[-1.5, 1, 1], [1.5, 1, 1], [1.5, -7, 1], [-1.5, -7, 1]], METAL, { sw: .45 }); f.line([[-.4, -.4], [-.4, -6]], { sw: .3, stroke: '#fbfaf4' }).line([[.1, -5.4], [1.4, -5.4]], { sw: .6 }); });
/** From the blow of the Major to three o'clock: on his back in the grass. Origin on the ground, in the middle of him. */
export function elevenOut(f) {
  fallenLegs(f);
  // The head has rolled a little towards us; the tunic, its buttons along the ridge.
  f.put({ x: -64, y: 11, turn: 82 }, () => { neck(f, 0, -2.4, '#efc7a6', 5); elevenHead(f, { helmeted: false, out: true }); });
  fallenTrunk(f);
  // The near arm on the ground, the palm up; the whistle out of its pocket, too late.
  reach(f, { side: 'right', ...PAIR, at: [-9.6, -11.8], point: [.95, -.08, .3], back: [.05, -.72, -.7], pose: 'rest', elbow: [-32, -7.4, -2] }, (end, z) => tube(f, [[-52, 14, 7], [-46, 2, 6.4], [-32, -7, 5.8], ...end], NAVY, { tone: .3, sleeve: true, end: z }), SHORT); f.lines([[[-44, 6], [-40, 0], [-41, -5]], [[-37, 0], [-35, -5]]], { sw: .42, stroke: SHEEN, op: .9 });
  chain(f, [[-46.6, 21.6], [-45, 14], [-39, 9], [-30, 8.6], [-24, 3.4], [-22, -3]]); whistle(f, -21.6, -4);
  // The helmet rolled away, with the mark of a stick full of lead.
  rolled(f);
}
/** Straker brings him round: `behind` draws the one who holds him up by the shoulders, `before` his hands. */
const LIFT = -27, HIP = [8, 12];
export function elevenRaised(f, behind, before) {
  const t = LIFT * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), lifted = draw => f.put({ x: HIP[0] - c * HIP[0] + s * HIP[1], y: HIP[1] - s * HIP[0] - c * HIP[1], turn: LIFT }, draw);
  behind(); fallenLegs(f);
  lifted(() => { f.put({ x: -63, y: 12, turn: 76 }, () => { neck(f, 0, -2.4, '#efc7a6', 5); elevenHead(f, { helmeted: false, out: true }); }); fallenTrunk(f); });
  chain(f, [[-31, 45], [-33, 36], [-29, 28], [-22, 24], [-19, 14], [-19.6, 6]]); whistle(f, -19.4, 5);
  // The near arm hangs from the shoulder to the ground.
  reach(f, { side: 'right', ...PAIR, at: [-22, -7], point: [.9, -.3, .3], back: [.1, -.72, -.68], pose: 'rest', elbow: [-43, 10, -2] }, (end, z) => tube(f, [[-43, 40, 6.6], [-46, 24, 6.4], [-42, 9, 5.8], ...end], NAVY, { tone: .3, sleeve: true, end: z }), SHORT); f.lines([[[-50, 16], [-45, 13], [-40, 15]], [[-46, 6], [-42, 4]]], { sw: .42, stroke: SHEEN, op: .9 });
  before(); rolled(f);
}

/** The lions' heads of the cape, with their chain. */
function clasped(f) {
  const lion = (x, y) => { const mane = []; for (let i = 0; i < 18; i++) { const t = i * Math.PI / 9, q = i % 2 ? 1.9 : 2.7; mane.push([x + Math.cos(t) * q, y + Math.sin(t) * q]); } f.shape(mane, BRASS, { sw: .42 }); f.shape([[x - 1.2, y + .9], [x + 1.2, y + .9], [x + .9, y - .9], [x, y - 1.5], [x - .9, y - .9]], '#e2bd62', { sw: .28 }); f.lines([[[x - .8, y + .4], [x - .3, y + .3]], [[x + .3, y + .3], [x + .8, y + .4]]], { sw: .36 }); f.shape([[x - .45, y - .3, 1], [x + .45, y - .3, 1], [x, y - .9, 1]], '#4a3312', { sw: 0 }); };
  const links = [[-9.4, 140], [-5, 135.6], [.4, 134.2], [6, 135.6], [10.4, 140]]; f.line(links, { sw: 1.5 }).line(links, { sw: .9, stroke: BRASS }); for (let i = 1; i < 14; i++) { const t = i / 14; f.dot(-9.4 + 19.8 * t, 140 - 5.9 * Math.sin(Math.PI * t) ** .8, .26, '#4a3312'); } lion(-9.6, 141.4); lion(10.6, 141.4);
}
/** His legs, the cape behind him, the tunic with the belt; `belt` draws it once more over what is tucked in it. */
function twelveBody(f) {
  // The cape behind him, down to the hips.
  const back = f.shape([[-9, 147], [-26, 141], [-36, 126], [-41, 104], [-42, 84, 1], [-20, 82], [20, 82], [39.6, 85, 1], [38.6, 106], [34, 127], [24, 141], [9, 147]], '#151a2c'); f.lines([[[-34, 112], [-36, 86]], [[33, 112], [34.4, 87]]], { sw: .4, stroke: SHEEN, op: .6 }); void back;
  shoe(f, 13.8, 9.4, { size: 1.08 }); shoe(f, -13.8, 8.8, { flip: true, size: 1.08 }); f.shape([[-22, 92], [22, 92], [22, 78], [7, 62], [-6, 62], [-22.4, 78]], TROUSER, { sw: 0 });
  tube(f, [[11, 78, 11.4], [12.8, 44, 9.6], [13.6, 8, 8.8]], TROUSER); tube(f, [[-11.4, 78, 12], [-13.2, 44, 10.2], [-13.8, 7.4, 9.4]], TROUSER); f.lines([[[17, 70], [17.4, 44], [17.6, 14]], [[-6, 70], [-8, 42], [-8.6, 14]]], { sw: .42, stroke: SHEEN, op: .7 }); f.lines([[[-20, 40], [-15, 42], [-9, 40.6]], [[7, 41], [12, 42.6], [18, 40.4]]], { sw: .42, op: .8 });
  const s = f.shape([[-7, 150], [-17, 146.4], [-24.6, 138], [-27, 122], [-29.6, 108], [-28.6, 97], [-26.4, 90], [-28, 71.6, 1], [-10, 68.6], [6, 68.2], [27, 71.8, 1], [25.8, 90], [29.4, 99], [30.4, 110], [27.6, 123], [23.8, 138], [16, 146.4], [7, 150]], NAVY);
  f.shade(s, [[-40, 154], [-17, 148], [-15.6, 126], [-19, 108], [-15, 92], [-17, 64], [-40, 64]], { tone: .32 }); f.line([[4.6, 146], [7.8, 132], [10.2, 114], [9.8, 100], [8.4, 88], [9.6, 68.4]], { sw: .55 });
  // The cloth pulls at the buttons over so much belly.
  f.lines([[[8.4, 122.6], [2, 124], [-6, 122.4]], [[9.8, 122.4], [16, 123.6], [22, 121.6]], [[9.8, 114.6], [1, 115], [-9, 112]], [[11, 114.4], [18, 115], [25, 112.2]], [[9.8, 106.4], [0, 105.4], [-10, 101.6]], [[11, 106.4], [18, 105.6], [25, 102.6]], [[-19, 86], [-21, 73]], [[19, 86], [20.6, 73.4]], [[-3, 84], [-4.6, 70]]], { sw: .44, stroke: SHEEN, op: .85 });
  const belt = () => { const b = f.shape([[-28.4, 97.6], [-12, 91.6], [6, 90], [28.4, 97], [27, 90.8], [6, 83.8], [-12, 85.4], [-26.6, 91]], LEATHER, { sw: .55 }); f.inside(b, () => f.line([[-28, 96], [-12, 90.2], [6, 88.6], [28, 95.4]], { sw: .4, stroke: '#7a7d8e' })); }; belt(); clasp(f, 9, 87.4);
  buttons(f, [[5.4, 142], [7, 135.4], [8.4, 128.8], [9.5, 122.2], [10.2, 114.6], [10.2, 106.6], [9.6, 98.6], [8.8, 77]]); if (f.back) chain(f, [[7, 135.4], [3.4, 130], [2.6, 124], [7.6, 118.6]]); else chain(f, [[7, 135.4], [11.4, 130.4], [13, 124.6], [10.4, 118.6]]);
  neck(f, 0, 150, '#d59a76', 6.6); const c = f.shape([[-9, 151], [-8.2, 144], [0, 140.8], [5, 141.6], [8.6, 144.6], [9, 150.4], [4.8, 146.6], [-1, 146.2]], NAVY); f.shade(c, [[-13, 154], [-6.4, 149.6], [-6, 139], [-13, 139]], { tone: .32, op: 0 }); digits(f, -4.4, 143, '12', 2.6, { sw: .5, slant: -.3 });
  return belt;
}
/** The lantern, on its hook in front: black tin, a lens like an eye, a chimney like the crust of a pie. */
function lantern(f, x, low = 0) {
  f.put({ x, y: 74 - low }, () => {
    f.shape([[-3, 17 + low, 1], [3, 17 + low, 1], [2.6, 12, 1], [-2.6, 12, 1]], LEATHER, { sw: .45 }); f.shape([[-3.6, 13.6], [-4.4, 16], [-2.4, 15.4], [-1.6, 17], [0, 15.6], [1.6, 17], [2.4, 15.4], [4.4, 16], [3.6, 13.6]], '#2a2a30', { sw: .45 }); f.shape([[-4.2, 13.8, 1], [4.2, 13.8, 1], [5, 11.4, 1], [-5, 11.4, 1]], '#2a2a30', { sw: .45 });
    const t = f.shape([[-5, 11.6, 1], [5, 11.6, 1], [5.2, -1, 1], [0, -2], [-5.2, -1, 1]], '#23232a'); f.shade(t, [[-7, 13], [-2.8, 13], [-3, -4], [-7, -4]], { tone: .36, op: 0 }); f.line([[4, 10.6], [4.1, 1]], { sw: .4, stroke: '#8b8f9c' }); f.dot(.8, 5.2, 4.2, BRASS, .5); f.dot(.8, 5.2, 3.1, '#e8dfae', .4); f.dot(.8, 5.2, 2, '#fff4c8'); f.line([[-1, 6.4], [0, 7.4], [1.4, 7.6]], { sw: .55, stroke: '#fffdf2' }); f.line([[-5.6, -.4], [0, -1.6], [5.6, -.4]], { sw: .9 });
  });
}
/** On duty: thumbs in his belt, the cape of the night thrown back, the lantern still hanging there. */
export function twelveStanding(f) {
  const belt = twelveBody(f); lantern(f, f.back ? 18.6 : -7, f.back ? 11 : 0);
  // The near arm, and both hands that hang by their thumbs.
  const tucked = k => ({ at: h => [0, 0, h.thumb.joints[2][2] + 1.2], draw: () => { f.inside(f.shape([[k > 0 ? 4 : -12.6, 110, 1], [k * 40, 110, 1], [k * 40, 76, 1], [k > 0 ? 4 : -12.6, 76, 1]], 'none', { sw: 0 }), belt, { sw: 0 }); if (k > 0) clasp(f, 9, 87.4); } }), big = { build: BUILD.twelve, pose: 'belt' };
  const far = reach(f, { side: 'left', ...big, skin: '#cf9270', at: [26, 94.4], point: [-.34, -.9, .25], back: [.25, .15, .95], elbow: [34.6, 109, -6], hold: [tucked(1)] }, (end, z) => tube(f, [[17.6, 138.6, 6.6], [28.4, 122, 8], [34.4, 110, 7.6], ...end], NAVY, { tone: .3, sleeve: true, end: z }), { w: 5.9 }), near = reach(f, { side: 'right', ...big, skin: '#d59a76', at: [-27, 94.6], point: [.34, -.9, .25], back: [-.25, .15, .95], elbow: [-36, 109, -6], hold: [tucked(-1)] }, (end, z) => tube(f, [[-18.4, 139, 7], [-30, 122, 8.6], [-36, 110, 8.2], ...end], NAVY, { tone: .32, sleeve: true, end: z }), { w: 6.2 }); f.lines([[[-41, 114], [-36, 112], [-31, 114]], [[-41, 108], [-36, 107]]], { sw: .45, stroke: SHEEN, op: .9 });
  const h = f.back ? near : far, d = h.sleeve(3.6); band(f, d[0], d[1], 6.3, Math.atan2(-h.fore[0], h.fore[1]) * 180 / Math.PI);
  // The two sides of the cape over the shoulders and the elbows, and the lions' heads with their chain.
  const side = f.shape([[-6.8, 148.4], [-18, 147.6], [-31, 140], [-41, 124], [-46.4, 105], [-47.4, 82.4, 1], [-41, 80], [-34.6, 81.4, 1], [-35.4, 97], [-32, 111], [-25, 125], [-15, 136], [-7.6, 141]], CAPE); f.shade(side, [[-52, 150], [-28, 146], [-34, 128], [-39, 106], [-40, 76], [-52, 76]], { tone: .32, op: .34 }); f.lines([[[-12, 143.4], [-23, 134], [-32, 118], [-36.6, 98]], [[-17, 144.4], [-29, 133], [-38, 114], [-41, 88]]], { sw: .42, stroke: SHEEN, op: .85 });
  const other = f.shape([[7.4, 148.4], [17, 147.4], [29.4, 140], [38.4, 124], [43, 105], [44, 83.4, 1], [38, 81.4], [33.4, 82.6, 1], [34, 98], [30.6, 112], [24, 125], [15.4, 136], [8.4, 141]], CAPE); f.shade(other, [[33.4, 104], [36, 122], [28, 142], [48, 142], [48, 78], [36, 78]], { tone: .24, op: 0 }); f.lines([[[12, 143.4], [22.6, 134], [31, 118], [35.4, 99]], [[17, 144], [28, 133], [35.6, 116], [39, 92]]], { sw: .42, stroke: SHEEN, op: .85 });
  clasped(f); f.put({ x: 0, y: 150 }, () => twelveHead(f));
}
/** The same with the dead woman of the bridge in his arms: she weighs on the belly, and the cape is thrown behind. */
export function twelveCarrying(f) {
  twelveBody(f);
  const far = { side: 'left', build: BUILD.twelve, skin: '#cf9270', at: [31, 91.4], elbow: [20, 98, -14], point: [.16, .95, -.26], back: [.1, .3, .95], pose: 'rest' }, near = { side: 'right', build: BUILD.twelve, skin: '#d59a76', at: [-29, 104.6], elbow: [-36, 98, -8], point: [.5, .8, -.3], back: [-.1, .3, .95], pose: 'rest' };
  tube(f, [[17.6, 138.6, 6.6], [28.4, 124, 8], [31, 108, 7.6], [30, 95, 6.6]], NAVY, { tone: .3, sleeve: true }); tube(f, [[-18.4, 139, 7], [-31, 125, 8.4], [-36, 110, 8], [-35.4, 97, 7]], NAVY, { tone: .32, sleeve: true });
  const thrown = [f.shape([[-6.8, 148.4], [-18, 147.8], [-28.6, 141.6], [-37, 129], [-41.6, 110], [-37.4, 112], [-32, 127], [-24, 135.4], [-15, 139], [-7.6, 141]], CAPE), f.shape([[7.4, 148.4], [17, 147.4], [27, 141.6], [35, 129], [39.6, 112], [35.6, 113], [30, 127], [23, 135.4], [15.4, 139], [8.4, 141]], CAPE)]; f.shade(thrown[0], [[-46, 150], [-26, 145], [-33, 128], [-36, 106], [-46, 106]], { tone: .32, op: .34 }); f.lines([[[-12, 144.4], [-25, 139], [-34, 127]], [[12, 144.4], [24, 139], [32.6, 127]]], { sw: .42, stroke: SHEEN, op: .85 });
  clasped(f); f.put({ x: -.6, y: 150, turn: -2 }, () => twelveHead(f));
  const under = (s, from) => reach(f, s, (end, z) => tube(f, [from, ...end], NAVY, { tone: .3, sleeve: 'whole', end: z }), { w: 6 });
  f.put({ x: -1, y: -8.6, size: 1.06 }, () => carried(f, 'brown', () => f.put({ x: .94, y: 8.1, size: 1 / 1.06 }, () => under(far, [20, 98, 7])))); under(near, [-36.6, 101, 7.6]); hand(f, far);
}
