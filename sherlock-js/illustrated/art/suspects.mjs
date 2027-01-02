// The suspects of Leatherhead, each with a head and a body of their own: Basil Phipps
// and Major Ffoulkes. Same measures as the others: centimetres, feet at the origin.
import { INK } from './kit.mjs';
import { ear, bowler, lid, topHat } from './heads.mjs';
import { VIEW, cigarette, folded, gloves, hand, pocketWatch, reach, ring, BUILD, knob } from './hands.mjs';
import { GOLD, tube, shoe, neck, checks, sideLegs, sideSkirt, waist } from './parts.mjs';

const WHITE = '#f3ead6', DARK = '#1a0f1c';

// ---------------------------------------------------------------- Basil Phipps
export const OLIVE = '#e2b088', JET = '#1c171d';
/** A handsome, sulky face, turned less than the others: high forehead, heavy low brows, large eyes
 *  under heavy lids, a long straight nose, full lips. Shaven, the hair short and shining.
 *  `asleep`: the lids down, the lips apart, and for once a lock out of its place. */
export function basilHead(f, { hat = false, asleep = false } = {}) {
  const skin = f.shape([[-6.5, 9], [-6.8, 15], [-5, 20.6], [.6, 23], [5.8, 21.8], [8.2, 18], [8.4, 14.8], [8, 12.4], [8.3, 9.8], [7.9, 6.2], [6.8, 2.2], [4.8, -.6], [1.6, -1.1], [-1.6, 0], [-4.9, 2.8], [-6.2, 6]], OLIVE);
  f.shade(skin, [[-9, 24], [-4.4, 21], [-4, 13], [-2.8, 8], [-1, 3.4], [1, -.4], [0, -4], [-10, -2]], { tone: .24, angle: 62, gap: 1.1, op: .45 });
  // Planes more than wrinkles: the sockets, the side of the nose, the hollow of the cheek, under the lip.
  f.shape([[-2.6, 14.8], [0, 15.6], [2.7, 14.8], [3.1, 12.6], [1.6, 11.6], [-1, 11.3], [-2.6, 12.4]], DARK, { sw: 0, op: .19 }); f.shape([[4.2, 14.6], [6.2, 15.4], [7.9, 14.6], [7.8, 12.4], [6, 11.6], [4.5, 12.2]], DARK, { sw: 0, op: .16 });
  f.shape([[-3, 9.4], [-.8, 7.6], [-.2, 3.8], [-1.6, 4], [-3.4, 7]], DARK, { sw: 0, op: .14 }); f.shape([[1.4, 2.1], [3, 2.5], [4.5, 2.1], [3, 1.6]], DARK, { sw: 0, op: .24 });
  for (const [x, w, k] of [[-.1, 1.95, 1], [5.75, 1.5, .96]]) {
    const y = 13.1; if (asleep) { f.shape([[x - w - .1, y - .2, 1], [x - w * .35, y + 1.35 * k], [x + w * .5, y + 1.25 * k], [x + w + .1, y - .15, 1], [x + w * .4, y - 1 * k], [x - w * .4, y - 1.05 * k]], '#c99a74', { sw: 0 }); f.line([[x - w - .3, y - .1], [x - w * .4, y - 1 * k], [x + w * .4, y - .95 * k], [x + w + .2, y - .05]], { sw: .6 }).line([[x - w * .85, y + .8 * k], [x - w * .1, y + 1.45 * k], [x + w * .85, y + 1.05 * k]], { sw: .24, op: .7 }); f.lines([[[x - w * .6, y - .8 * k], [x - w * .8, y - 1.6 * k]], [[x, y - 1.1 * k], [x - .05, y - 1.9 * k]], [[x + w * .6, y - .85 * k], [x + w * .75, y - 1.6 * k]]], { sw: .22 }); continue; }
    f.shape([[x - w, y - .15, 1], [x - w * .3, y + .85 * k], [x + w * .45, y + .8 * k], [x + w, y - .1, 1], [x + w * .3, y - .8 * k], [x - w * .45, y - .75 * k]], WHITE, { sw: .16 });
    f.dot(x - .32, y + .1, .86 * k, '#4a2c18').dot(x - .32, y + .1, .44 * k).dot(x - .06, y + .4, .17, WHITE);
    // The lid comes down over the iris; its fold runs above.
    f.shape([[x - w - .1, y - .1, 1], [x - w * .35, y + 1.35 * k], [x + w * .5, y + 1.25 * k], [x + w + .1, y - .05, 1], [x + w * .5, y + .52 * k], [x - w * .35, y + .56 * k]], '#c08d67', { sw: 0 });
    f.line([[x - w - .25, y - .2], [x - w * .35, y + .58 * k], [x + w * .5, y + .52 * k], [x + w + .15, y - .1]], { sw: .54 }).line([[x - w * .85, y + .8 * k], [x - w * .1, y + 1.45 * k], [x + w * .85, y + 1.05 * k]], { sw: .24, op: .8 }).line([[x - w * .6, y - 1.25 * k], [x + .1, y - 1.55 * k], [x + w * .7, y - 1.2 * k]], { sw: .24, op: .6 });
  }
  f.shape([[-3.2, 14.7, 1], [-1.9, 15.8], [.2, 16.1], [2.7, 15, 1], [2.5, 14.1], [.3, 14.9], [-1.6, 14.9]], JET, { sw: 0 }); f.shape([[4, 14.2, 1], [4, 15.1], [5.9, 16], [7.9, 15, 1], [6.2, 14.9], [4.7, 14.2]], JET, { sw: 0 });
  // The nose, long and straight: one side of it in the light, the other in the dark.
  f.shape([[2.5, 14.6], [3.3, 14.8], [3.6, 11.8], [4.1, 9], [3.3, 8.2], [1.8, 8.4], [1.6, 9.4], [2.2, 11.4]], DARK, { sw: 0, op: .22 }); f.shape([[1.5, 8.2], [3.4, 8.3], [5.3, 8], [4.4, 7.1], [2.4, 7.1]], DARK, { sw: 0, op: .26 });
  f.line([[3.9, 13.2], [4.2, 11.6], [5.4, 9.1], [5.6, 8.2], [5, 7.4], [4.4, 7.5], [3.6, 7]], { sw: .5 }).line([[2.1, 9.5], [1.3, 8.4], [1.7, 7.4], [2.7, 7.6], [3.6, 7]], { sw: .46 });
  f.line([[.8, 7.1], [-.3, 5.7], [-.6, 4.4]], { sw: .3, op: .65 }).line([[3.4, 6.4], [3.4, 5.6]], { sw: .26, op: .6 });
  // Full lips, one corner of them turned down.
  f.shape([[.3, 4.1, 1], [2.3, 5.1], [3.3, 4.85], [4.2, 5.1], [5.7, 4.4, 1], [3.3, 4.2]], '#a45c4a', { sw: 0 }); f.shape([[.3, 4.1, 1], [3.3, 4.2], [5.7, 4.4, 1], [4.8, 3], [3.2, 2.6], [1.5, 3]], '#c27c66', { sw: 0 });
  f.line([[-.1, 3.7], [.6, 4.15], [3.3, 4.25], [5.9, 4.5]], { sw: .46 }).line([[1.9, 2.6], [3.2, 2.3], [4.5, 2.6]], { sw: .26, op: .75 }); f.line([[3, 3.4], [4.2, 3.4]], { sw: .4, stroke: '#e0a08c', op: .8 });
  if (asleep) f.shape([[1.7, 3.95, 1], [3.3, 4.25], [5, 4.2, 1], [3.4, 3.35]], '#4a1c1e', { sw: .3 });
  ear(f, OLIVE, -6.2, 11.2);
  // Short hair, brushed back with brilliantine from a peak in the middle; bare temples.
  const h = f.shape([[8.2, 15.4, 1], [7.9, 18.6], [6.8, 20.4], [5, 20.9], [3.5, 19.5, 1], [1.6, 21], [-1.4, 21.3], [-3.4, 19.6], [-4.1, 16.8], [-4.4, 14], [-4.8, 11.4, 1], [-5.8, 13.8], [-7.2, 13], [-7.2, 9], [-6.8, 6.4, 1], [-8.2, 9], [-9, 14.6], [-8, 20.2], [-4, 23.9], [1.2, 24.8], [6, 23.4], [8.4, 20], [8.8, 16.6]], JET);
  if (!hat) f.inside(h, () => { f.lines([[[3.2, 20.8], [-.8, 22.5], [-5, 21.4], [-7.6, 17]], [[4.4, 21.5], [.2, 23.5], [-4.8, 22.7], [-8, 19]], [[-3.8, 19.8], [-6, 18], [-7.6, 13.8]], [[5, 21.8], [7.2, 20.8], [8.3, 18]]], { sw: .3, stroke: '#6f7488', op: .9 }); f.shape([[-1.6, 22.5], [2, 22.7], [4.6, 21.8], [2, 23.5], [-2, 23.5]], '#8f97ad', { sw: 0, op: .75 }); });
  else f.put({ x: -.4, y: 1, size: .96 }, () => topHat(f, '#1d1a22'));
  if (asleep) { f.shape([[1.4, 21.8, 1], [4.4, 20.4], [5.4, 17.6], [4.8, 15.4, 1], [6.8, 18], [6.2, 21.4]], JET, { sw: .3 }); f.line([[-2, 22.6], [.8, 20.2], [1.2, 17.4]], { sw: .7, stroke: JET }); }
}

// ---------------------------------------------------------------- Major Percival Ffoulkes
export const BRICK = '#dd9674', ASHEN = '#dcc6a8', TAR = '#2b201c';
/** A big, soft face on two chins: a short nose that turns up, small sunken eyes with pinpoint
 *  pupils and bags under them, waxed moustaches, a grin with too many teeth. In front of the
 *  body, `shaken`: pale and wet, the mouth open, one point of the moustache gone. */
export function majorHead(f, { shaken = false, out = false } = {}) {
  // Out: the eyes closed, without the hat, as when he is shaken, but at peace.
  shaken ||= out; const SKIN = out ? '#d4a98d' : shaken ? ASHEN : BRICK, RED = shaken ? '#b98f7c' : '#bf4a3c';
  const chin = f.shape([[-8.4, 3], [-8.6, -2], [-5, -6], [1.4, -7], [7, -5], [9, -1.4], [8.4, 3]], SKIN); f.shade(chin, [[-10, 4], [-3, 0], [3, -3], [9, -2.6], [9, 4]], { op: .4, tone: .26 });
  const skin = f.shape([[-9, 6], [-9, 14], [-6.4, 19.8], [0, 21.8], [6.2, 20.6], [8.4, 17], [8.4, 14.6], [8.2, 12.8], [9.8, 10], [10.6, 6.4], [9.9, 2], [7.4, -1.6], [3, -3.2], [-2, -2.8], [-6.6, -.6], [-8.6, 2.6]], SKIN);
  f.shade(skin, [[-11, 24], [-5, 21], [-4.8, 12], [-4, 6], [-2.6, 1], [0, -5], [-12, -4]], { tone: .2, angle: 62, gap: 1.1, op: .45 });
  for (const [k, op] of [[1.4, .14], [1, .16], [.6, .16]]) { f.shape([[-2.4, 0], [0, 2], [2.4, .4], [.2, -2]].map(([x, y]) => [.2 + x * k, 8.6 + y * k]), RED, { sw: 0, op }); f.shape([[-.7, 0], [.2, 1.6], [.9, 0], [.1, -1.6]].map(([x, y]) => [9.4 + x * k, 8.6 + y * k]), RED, { sw: 0, op }); }
  f.shape([[-.6, 14.6], [2, 15.2], [4.8, 14.4], [4.6, 12], [1.6, 11.2], [-.4, 12.2]], DARK, { sw: 0, op: .17 });
  for (const [x, w] of [[2.2, 1.3], [6.9, .95]]) {
    const y = 13, o = shaken ? 1.5 : 1; if (out) { lid(f, x, y, w); continue; }
    f.shape([[x - w, y, 1], [x - w * .1, y + .66 * o], [x + w, y + .1, 1], [x, y - .56 * o]], WHITE, { sw: .16 }); f.dot(x + (shaken ? .1 : .35), y + .04, .56, '#7a6a3a').dot(x + (shaken ? .1 : .35), y + .04, .17);
    f.line([[x - w - .15, y - .02], [x - w * .1, y + .8 * o], [x + w + .15, y + .12]], { sw: .5 }); f.line([[x - w * .9, y - 1], [x, y - 1.6], [x + w, y - .9]], { sw: .3, op: .85 }).line([[x - w * .7, y - 1.8], [x + .1, y - 2.4], [x + w * .9, y - 1.6]], { sw: .26, op: .65 });
  }
  // Thick brows: one goes up when he is sure of himself, both when he is not.
  if (shaken) { f.shape([[-1.2, 15, 1], [.6, 16.8], [3, 17.6], [4.8, 17, 1], [4.6, 16.2], [2.8, 16.4], [.8, 15.7]], TAR, { sw: 0 }); f.shape([[6, 17, 1], [7.2, 17.2], [8.8, 15.8, 1], [7.4, 16.2], [6.2, 16.1]], TAR, { sw: 0 }); f.lines([[[0, 18.6], [3, 19.4], [6.4, 18.8]], [[1, 19.9], [3.4, 20.4], [5.8, 20]]], { sw: .3, op: .7 }); }
  else { f.shape([[-1.4, 15.4, 1], [-.2, 17], [2, 17.2], [4.9, 14.7, 1], [4.4, 14.1], [2, 15.8], [.2, 15.8]], TAR, { sw: 0 }); f.shape([[5.7, 14.3, 1], [5.8, 15], [7.4, 16.2], [9, 15.8, 1], [7.5, 15.2]], TAR, { sw: 0 }); f.line([[4.9, 13.8], [5.2, 15.2]], { sw: .34, op: .8 }); }
  // The mouth, under the moustache.
  if (out) f.shape([[3.4, 3.5, 1], [5.6, 4.2], [7.8, 3.6, 1], [7, 2.3], [5.6, 1.9], [4.2, 2.3]], '#4a1c1e', { sw: .5 });
  else if (shaken) { const m = f.shape([[2.8, 3.6, 1], [4.4, 4.9], [6.6, 5], [8.2, 4, 1], [7.8, 1.4], [5.8, .4], [3.8, 1.2]], '#4a1c1e', { sw: .55 }); f.inside(m, () => { f.shape([[2, 4], [5.6, 4.1], [9, 4], [9, 6], [2, 6]], WHITE, { sw: .3 }); f.shape([[4, 0], [5.8, 1.9], [7.6, .4]], '#a85a50', { sw: 0 }); }, { sw: .55 }); f.line([[2, 3.4], [2.2, 1.6]], { sw: .34, op: .7 }); }
  else {
    const m = f.shape([[-.6, 6.6, 1], [1.8, 5.2], [5, 4.9], [8.2, 5.4], [10, 6.5, 1], [9.4, 3.4], [7.4, 1.2], [4.4, .7], [1.6, 2], [.2, 4]], WHITE, { sw: .55 }); f.inside(m, () => { f.line([[-.4, 5], [2, 3.4], [5, 2.9], [8, 3.3], [10, 4.6]], { sw: .34 }); f.lines([[[.9, 6.4], [.9, 2]], [[2.3, 6], [2.4, 1]], [[3.9, 6], [4, .4]], [[5.6, 6], [5.7, .4]], [[7.1, 6], [7.1, .6]], [[8.4, 6], [8.3, 1.4]]], { sw: .26, op: .8 }); f.shape([[2.35, 5.6, 1], [3.92, 5.4, 1], [3.96, 3.05, 1], [2.38, 3.3, 1]], GOLD, { sw: .26 }); }, { sw: .55 });
    f.line([[-1.4, 8.4], [-1.6, 6.6], [-.8, 5]], { sw: .4, op: .85 }).line([[3, -.6], [5, -1], [7, -.5]], { sw: .3, op: .7 });
  }
  // The nose: short and broad, it turns up and shows its nostrils.
  f.shape([[4.8, 13.4], [6.2, 13], [7.4, 11.9], [9.4, 11.3], [10.5, 9.9], [10.2, 8], [8.4, 7], [6, 6.9], [4.2, 7.6], [3.9, 9.2], [4.8, 11]], SKIN, { sw: 0 }); f.shape([[7.6, 8.4], [7.8, 10.6], [9.6, 11], [10.4, 9.4], [9.4, 7.6]], RED, { sw: 0, op: .22 });
  f.line([[6.2, 13.2], [6.8, 12.2], [8.2, 11.6], [9.6, 11.2], [10.5, 9.9], [10.2, 8], [8.6, 7]], { sw: .6 }).line([[4.6, 10.2], [3.8, 8.8], [4.4, 7.4], [6, 6.9], [7.2, 7.4]], { sw: .46 }); f.shape([[5.8, 8.8], [6.8, 9.1], [7.5, 8.3], [6.6, 7.7], [5.8, 8]], '#3a1614', { sw: 0 }); f.shape([[8.7, 8.9], [9.4, 9.1], [9.9, 8.4], [9.2, 7.9], [8.7, 8.2]], '#3a1614', { sw: 0 }); f.line([[7.2, 10.9], [8.6, 10.6]], { sw: .3, op: .5 });
  // Waxed points.
  const tip = shaken ? [[7.6, 6.9], [5, 6.8], [2.4, 5.4], [.6, 2.6], [.2, -.2, 1], [1.8, 2.4], [3.8, 4.4], [6, 5.4], [7.6, 5.7]] : [[7.6, 7], [4.8, 7.1], [1.4, 6], [-1.4, 6.6], [-3.2, 8.6], [-3.4, 11, 1], [-4.2, 8.2], [-2, 5], [1.6, 4.2], [5, 4.9], [7.6, 5.6]];
  f.shape(tip, TAR, { sw: .3 }); f.shape([[7.4, 7], [9.2, 6.9], [10.8, 6.2], [12, 7.4], [12.2, 9.8, 1], [13, 7.2], [11.4, 4.8], [9.2, 4.9], [7.4, 5.6]], TAR, { sw: .3 }); f.line(shaken ? [[6.8, 6.4], [4.4, 5.9], [2.4, 4.2]] : [[6.6, 6.4], [3.6, 5.9], [0, 5.4], [-2.4, 6.6]], { sw: .3, stroke: '#8a7364', op: .9 });
  ear(f, SKIN, -5.6, 11.2);
  if (shaken) {
    // No hat: what hair there is goes from one ear to the other. And he sweats.
    const h = f.shape([[-3.2, 17.6], [-3.6, 13.8], [-4, 11.8, 1], [-5.2, 14], [-6.8, 13.2], [-6.8, 9], [-6.4, 5.4, 1], [-8.8, 8], [-10.2, 13.6], [-9, 19], [-5.4, 22], [-3.8, 20.4]], TAR); f.inside(h, () => f.lines([[[-4.4, 19], [-7, 16], [-8.4, 10]], [[-5.4, 21], [-8.4, 17], [-9.4, 11]]], { sw: .32, stroke: '#8a7364' }));
    f.lines([[[-6, 21.2], [-1, 22.8], [4.6, 21.6]], [[-6.6, 20.2], [-1.6, 21.9], [3.6, 21.2]], [[-5.4, 21.9], [0, 23], [5.6, 21.2]]], { sw: .5, stroke: TAR });
    if (!out) for (const [x, y, k] of [[-1.6, 18, 1], [7.2, 19, .8], [-2.4, 8.4, 1], [9.6, 12, .8], [3, 21, .7]]) f.shape([[x, y + 1.6 * k, 1], [x + .8 * k, y], [x, y - .8 * k], [x - .8 * k, y]], '#dfeef0', { sw: .3 });
  } else {
    const h = f.shape([[-3, 18.4], [-3.4, 14], [-3, 9.8, 1], [-4.8, 9.6, 1], [-5, 13], [-6.8, 13.2], [-6.8, 9], [-6.4, 5.4, 1], [-8.8, 8], [-10.2, 13.6], [-9.4, 18.6]], TAR); f.inside(h, () => f.lines([[[-4.4, 17], [-7, 15], [-8.4, 10]], [[-5.8, 18], [-8.6, 14], [-9.2, 10]]], { sw: .32, stroke: '#8a7364' })); f.put({ x: -2.7, y: .2, turn: -5 }, () => majorBowler(f)); // Turned from the chin, it comes forward again to the middle of the skull.
  }
}
/** His bowler: fawn, with a striped ribbon round it. */
export function majorBowler(f) {
  bowler(f, '#8b7a5c', { y: 0, size: 1.06 }); const b = f.shape([[-9.9, 21.9, 1], [-4.2, 21], [1, 20.8], [9.6, 22, 1], [9.5, 18.6, 1], [5, 17.4], [0, 17.2], [-6, 17.6], [-9.8, 18.8, 1]], '#2f4a3a', { sw: .4 }); f.inside(b, () => f.line([[-10, 20.2], [-4.2, 19.3], [1, 19.1], [9.6, 20.4]], { sw: 1.1, stroke: '#d9a23a' }), { sw: .4 });
}

// ---------------------------------------------------------------- Basil on his feet
export const VELVET = '#1f4e58', SATIN = '#163942', CREAM = '#ebdfbe', PEARL = '#a9a6ae', PLUM = '#6d2f5f', NIGHT = '#23263a', FUR = '#6a4428';
/** High collar and a wide cravat with its pearl, puffed out of the waistcoat, that hides its ends; x and y are the point of the chin, `shirt` the opening it fills. */
function cravat(f, x, y, tie, shirt) {
  f.put({ x, y }, () => { f.shape([[-5.4, 3], [-6, -3.4], [-2, -6.6], [2, -5], [6, -6], [5.4, 2], [2.6, -1.8], [-1.6, -1.6]], WHITE, { sw: .5 }); f.line([[2, -5], [2.4, -2]], { sw: .34 }); });
  f.inside(shirt, () => f.put({ x, y }, () => {
    const s = f.shape([[-2.2, -4.4], [4.6, -4.2], [5.4, -7.6], [8.6, -13], [9.6, -22], [9, -44, 1], [-9, -44, 1], [-8.4, -22], [-6.6, -13], [-3.2, -7.6]], tie, { sw: .5 }); f.shade(s, [[-9, -4], [-1, -6], [-2, -14], [-.6, -28], [-2, -46], [-12, -46]], { op: 0, tone: .26, sw: .5 });
    f.lines([[[-2.6, -7], [1, -8.4], [5, -7.2]], [[1, -8.4], [-1.8, -14], [-1.2, -24], [.8, -34]], [[1.6, -8.4], [4.8, -14], [4.2, -23], [1.8, -34]]], { sw: .36 }); f.dot(1.2, -11.4, 1.05, '#f7f2e6', .35);
  }), { sw: .5 });
}
/** Light trousers over patent shoes with white spats; the weight on one leg. */
function dandyLegs(f, cloth, { spats = true } = {}) {
  shoe(f, 11, 9.4, { size: .94, fill: '#121015' }); shoe(f, -8.4, 8.4, { size: .94, fill: '#121015' });
  if (spats) for (const [x, y] of [[11, 9.4], [-8.4, 8.4]]) f.put({ x, y, size: .94 }, () => { f.shape([[-5, 8, 1], [5, 8, 1], [5.4, 0], [8.6, -4.4], [6.8, -6.6], [.4, -5.8], [-3.4, -7.4], [-5.8, -6.6], [-5.4, -2]], WHITE, { sw: .5 }); for (const [a, b] of [[3.4, 3.4], [4, .4], [5.2, -2.2]]) f.dot(a, b, .42, INK); });
  const pleat = s => f.inside(s, () => f.hatch(s, { angle: 88, gap: 2.2, sw: .24, op: .55 }), { sw: 0 });
  f.shape([[-6, 100, 1], [8, 100, 1], [6, 78, 1], [-3, 78, 1]], cloth, { sw: 0 }); tube(f, [[6, 102, 8.6], [7.4, 82, 8.6], [9.4, 50, 7.2], [10.8, 12, 6.4]], cloth, { op: 0, pattern: pleat }); tube(f, [[-7, 102, 8.6], [-7.2, 82, 8.8], [-7.8, 50, 7.6], [-8.4, 11, 6.8]], cloth, { op: 0, pattern: pleat });
  f.lines([[[1.6, 82], [-3.6, 78.6]], [[2, 83], [6, 80.4]]], { sw: .4 });
}
/** The raised left hand, its palm towards him, with a cigarette he forgets to smoke. */
export const smokes = (at, elbow, o) => ({ build: BUILD.basil, side: 'left', at, point: [-.16, .93, .3], back: [.74, .06, .66], pose: 'cigarette', elbow, size: .92, hold: [cigarette(WHITE)], ...o });
/** The cuff of a shirt with a gold stud, and the cuff of fur. */
export const LINKS = [{ from: 1.2, to: 4.8, r: 3.2, pattern: (s, f) => { const xs = s.poly.map(p => p[0]), ys = s.poly.map(p => p[1]); f.dot(Math.min(...xs) * .3 + Math.max(...xs) * .7, (Math.min(...ys) + Math.max(...ys)) / 2, .55, GOLD, .28); } }];
export const FURRED = { from: 2, to: 7.8, r: 6, draw: (f, b) => { const xs = b.map(p => p[0]), ys = b.map(p => p[1]), [x, X, y, Y] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], m = x + (X - x) * .42; fur(f, b, [[x - 2, Y + 2], [m, Y + 2], [m, y - 2], [x - 2, y - 2]]); } };

/** At home: a peacock velvet jacket cut close, a cream waistcoat, lilac grey trousers. Nobody would say there is mourning in the house. `arms`: both of them, when they do something else. */
export function basilHome(f, arms) {
  f.put({ size: .925 }, () => {
    dandyLegs(f, PEARL);
    // Waistcoat and shirt.
    f.shape([[-12, 150], [10, 150], [11, 96], [-12, 96]], CREAM, { sw: 0 }); const vest = f.shape([[-8, 148], [8, 148], [10, 118], [9.6, 98], [5, 91.6, 1], [2, 95.4, 1], [-2, 91, 1], [-10.4, 97], [-11, 118]], CREAM);
    f.inside(vest, () => { for (let y = 92, k = 0; y < 146; y += 5.4, k++) for (let x = -12 + (k % 2) * 2.8; x < 12; x += 5.6) f.line([[x - 1, y], [x, y + 1.5], [x + 1, y], [x, y - 1.5], [x - 1, y]], { sw: .3, stroke: '#b08a3e' }); });
    f.line([[2.4, 128], [3, 112], [2, 95.4]], { sw: .5 }); f.own(2.5, () => { for (const y of [122, 115, 108, 101]) f.dot(4.6, y, .8, '#f7f2e6', .35); f.line([[4.6, 110], [8, 105.6], [11, 108]], { sw: 1.2 }).line([[4.6, 110], [8, 105.6], [11, 108]], { sw: .6, stroke: GOLD }); });
    const shirt = f.shape([[-7.4, 150], [8, 150], [8.6, 140], [2.6, 124, 1], [-7.6, 138]], WHITE, { sw: .5 }); neck(f, .6, 154, OLIVE, 5.6); cravat(f, .8, 153, PLUM, shirt);
    // The jacket: shoulders of a fencer, waist of a dancer.
    const right = f.shape([[6.4, 152.6], [13, 149], [20.4, 144], [20, 132], [16, 116], [14, 106], [16.4, 92], [18.6, 78], [14.6, 73.4], [9.6, 76, 1], [10.4, 92], [9.4, 106], [9, 120], [7.6, 138]], VELVET);
    f.shade(right, [[9, 152], [12, 140], [11, 118], [11, 104], [12.6, 72], [6, 72], [6, 150]], { op: 0, tone: .2 }); f.line([[17.6, 141], [16.6, 131]], { sw: 1.1, stroke: '#5f949c', op: .7 }).line([[14.8, 100], [16.8, 84]], { sw: .9, stroke: '#5f949c', op: .6 });
    const left = f.shape([[-6, 152.6], [-14, 149], [-22, 143.6], [-22, 132], [-17.6, 116], [-15.6, 106], [-18, 91], [-20.6, 76.6], [-15.6, 71.6], [-8.6, 74, 1], [-7.4, 92], [-9, 106], [-9.4, 120], [-7, 138]], VELVET);
    f.shade(left, [[-28, 156], [-16, 150], [-15, 130], [-12.4, 108], [-14.6, 68], [-30, 68]], { tone: .32, gap: 1.7 }); f.line([[-11, 100], [-11.6, 84]], { sw: .9, stroke: '#5f949c', op: .5 });
    for (const l of [[[9.6, 104], [9.9, 92], [9.4, 77], [14.4, 74.4], [18, 78.4]], [[-9, 104], [-7.6, 92], [-8.6, 75], [-15.4, 72.6], [-20, 77.2]]]) f.line(l, { sw: .9, stroke: '#0e252b' });
    f.shape([[5.6, 153.6], [9.6, 150.6], [14.4, 139], [11.4, 134.6], [12.6, 130.4], [9.6, 113, 1], [7.4, 128], [6.4, 142]], SATIN, { sw: .55 }); f.shape([[-5.4, 153.6], [-10, 150.6], [-15.4, 139], [-12, 134.4], [-13.4, 130], [-9.6, 112, 1], [-7.6, 128], [-6.4, 142]], SATIN, { sw: .55 });
    f.line([[8.6, 148.6], [11.8, 139]], { sw: .5, stroke: '#7fb0b6', op: .8 }).line([[-9, 148.6], [-12.8, 139]], { sw: .5, stroke: '#7fb0b6', op: .6 });
    // A gardenia, fresh, in the left lapel.
    f.own(-.4, () => { f.shape([[-14.6, 138.4], [-11.6, 135.4], [-8.8, 136.6], [-10.6, 139.6]], '#4d6b3a', { sw: .35 }); for (const [a, b] of [[-13.4, 142], [-10.4, 142.2], [-14, 139.4], [-9.8, 139.4], [-11.9, 138]]) f.dot(a, b, 1.7, '#fbf7ec', .32); f.dot(-11.9, 140.3, 1.15, '#f1e6b8', .28); }, true);
    // The left hand up, with a cigarette he forgets to smoke; the other strangles his gloves.
    if (arms) arms(f); else f.own(-1, () => { const h = folded(f, [[12.4, 144.6, 4.8], [22, 130, 6]], 5.8, smokes([23.4, 134.6], [26.4, 110.4, -5], { skin: OLIVE, cuff: LINKS }), VELVET, { w: 4.6 }); ring(f, h, 3); f.line([[29.4, 127], [30.6, 117]], { sw: .8, stroke: '#5f949c', op: .7 });
    reach(f, { build: BUILD.basil, ...VIEW.hangNear, at: [-24.4, 91.4], elbow: [-25, 114, -3], skin: OLIVE, pose: 'fist', size: .92, hold: [gloves('#cfc7d2', '#b5acb9')], cuff: LINKS }, (end, z) => tube(f, [[-14.4, 144.4, 5], [-21.6, 131, 6.4], [-25, 114, 6], ...end], VELVET, { tone: .32, sleeve: true, end: z }), { w: 4.9 }); f.lines([[[-30, 118], [-25.6, 115.4], [-22.4, 116.4]]], { sw: .45, stroke: '#5f949c', op: .8 }); });
    f.put({ x: .4, y: 154, turn: -3 }, () => basilHead(f));
  });
}

/** To travel: a fitted dark coat with a fur collar, the silk hat, gloves on and an ebony cane. */
export function basilStreet(f, arms) {
  f.put({ size: .925 }, () => {
    dandyLegs(f, PEARL); basilCoat(f);
    // The left arm, bent, with its hand on the coat; the right one leans on the cane.
    if (arms) arms(f); else f.own(-.5, () => { folded(f, [[16.8, 142.6, 4.6], [23.8, 127, 5.8]], 5.8, { build: BUILD.basil, side: 'left', on: [[6.4, 117], [1.2, 9, -1]], point: [-.84, .4, .36], back: [.3, .22, .93], pose: 'rod', elbow: [24.4, 105.6, -8], ...KID, size: .9 }, NIGHT, { tone: .34, w: 5 });
    f.grips({ knob: () => basilCane(f), shaft() {
    f.line([[-27.6, 92], [-28.8, 48], [-29.8, 1]], { sw: 2.1 }).line([[-27.6, 92], [-28.8, 48], [-29.7, 3]], { sw: 1.1, stroke: '#2f2a35' }); f.line([[-29.7, 4], [-29.8, .8]], { sw: 1.7, stroke: '#d6d5cf' });
    reach(f, { build: BUILD.basil, side: 'right', on: [[-27.7, 88.6], [0, 7.6, -2.6]], point: [.5, -.25, .82], back: [-.8, .1, .6], pose: 'rod', elbow: [-25.6, 113, -8], ...KID, size: .92 }, (end, z) => tube(f, [[-17.8, 142, 5], [-24.4, 128.6, 5.8], [-25.6, 112, 6.2], ...end], NIGHT, { tone: .36, sleeve: true, end: z }), { w: 5.2, turnup: FURRED }); f.line([[-31, 116], [-26.6, 113.4], [-23.4, 114.6]], { sw: .45, stroke: '#6b7199' });
    f.shape([[-29.6, 94], [-25.6, 94], [-24.6, 97.4], [-27.6, 100.2], [-30.6, 97.4]], '#d6d5cf', { sw: .5 }); f.line([[-26.8, 98.8], [-25.8, 97.4]], { sw: .4, stroke: WHITE });
    } }); });
    f.put({ x: .4, y: 154, turn: -3 }, () => basilHead(f, { hat: true }));
  });
}
/** The palm on the silver knob, the elbow a little out: he is posing. */
export function basilCane(f) {
  f.line([[-35, 88], [-36, 45], [-37, 1]], { sw: 2.1 }).line([[-35, 88], [-36, 45], [-36.9, 3]], { sw: 1.1, stroke: '#2f2a35' }); f.line([[-36.9, 4], [-37, .8]], { sw: 1.7, stroke: '#d6d5cf' });
  const c = [-35, 89.4], r = 3.8;
  reach(f, { build: BUILD.basil, side: 'right', round: { c, r, rod: [-.02, -1] }, hold: [{ draw: () => knob(f, c, r, '#d6d5cf', { rod: [-.02, -1], shine: '#ffffff' }) }], point: [-.6, -.36, .7], back: [-.05, .92, .4], elbow: [-28.4, 117, -8], ...KID, size: .92 }, (end, z) => tube(f, [[-17.8, 142, 5], [-24.8, 129.4, 5.8], [-28.4, 117, 6.2], ...end], NIGHT, { tone: .36, sleeve: true, end: z }), { w: 5.2, turnup: FURRED }); f.line([[-33, 120], [-28.6, 117], [-25.6, 118]], { sw: .45, stroke: '#6b7199' });
}
/** The coat with its fur, the collar and the cravat; neck at 154. */
function basilCoat(f) {
  const coat = f.shape([[-6, 152.6], [-14, 149], [-22.4, 143.6], [-22.6, 131], [-18.6, 115], [-16.8, 105], [-19.4, 82], [-23.4, 46, 1], [-10, 42.4], [4, 42.2], [12, 42.6], [22.4, 46, 1], [18.4, 82], [15.4, 105], [17, 115], [20.6, 131], [20.6, 143.6], [13.4, 149], [6.4, 152.6]], NIGHT);
  f.shade(coat, [[-30, 156], [-16, 150], [-15, 128], [-12.6, 106], [-15, 74], [-17, 36], [-34, 36]], { tone: .36, gap: 1.7 }); f.lines([[[-10, 98], [-12.6, 70], [-13.6, 47]], [[13, 98], [15.4, 70], [16.4, 48]]], { sw: .5 }); f.line([[17.4, 134], [15.6, 118]], { sw: .7, stroke: '#6b7199', op: .8 });
  // It closes as the coats of men do, the left side over the right.
  f.own(-.6, () => f.line([[8, 116], [7.6, 90], [8.4, 43]], { sw: .5 }).line([[9.4, 100], [10, 74], [10.6, 48]], { sw: .7, stroke: '#6b7199', op: .8 }), true);
  for (const y of [109, 97, 85]) { f.dot(4.4, y, 1.3, '#0f1018', .4); f.dot(4, y + .4, .4, '#8a90a6'); f.dot(-5.6, y + .3, 1.3, '#0f1018', .4); f.dot(-6, y + .7, .4, '#8a90a6'); }
  neck(f, .6, 154, OLIVE, 5.6); cravat(f, .8, 153, PLUM, f.shape([[-6.4, 151], [7, 151], [8, 138], [2, 112, 1], [-7, 136]], WHITE, { sw: .5 }));
  // The fur: a shawl that crosses over the chest, its edge ragged.
  f.own(.5, () => { fur(f, [[7.4, 156.4], [13.4, 152.4], [18.4, 143], [17.4, 132], [11.8, 120], [6.4, 111.6, 1], [1.6, 117], [5, 128], [6.6, 140], [5.6, 150]], [[5, 156], [8, 148], [8.6, 134], [5, 112], [-2, 112], [0, 156]]);
  fur(f, [[-6.4, 157], [-13, 153], [-17.8, 143.4], [-16.2, 131.6], [-9.8, 119.6], [2, 110.4], [7.2, 111.6, 1], [5, 118], [-2, 125], [-6, 136], [-6, 148]], [[-24, 158], [-14, 150], [-14, 134], [-6, 122], [4, 108], [-10, 106], [-26, 130]]); }, true);
}
export function fur(f, points, inner) { const s = f.shape(points, FUR, { sw: .6 }); f.shade(s, inner, { op: 0, tone: .24, sw: .6 }); f.inside(s, () => { const { poly } = s, xs = poly.map(p => p[0]), ys = poly.map(p => p[1]); let k = 0; for (let y = Math.min(...ys); y < Math.max(...ys); y += 2.5) for (let x = Math.min(...xs) + (k++ % 3); x < Math.max(...xs); x += 3.1) { const t = (x * 7 + y * 3) % 5 / 5, side = x < 0 ? -1 : 1; f.line([[x, y], [x + side * (.7 + t * .5), y - 1.5 - t]], { sw: .42, stroke: (k + Math.round(x)) % 3 ? '#2f1c12' : '#b3834f', op: .85 }); } }, { sw: .6 }); return s; }
export const GLOVE = '#cfc7d2', KID = { skin: GLOVE, glove: true };

// ---------------------------------------------------------------- the Major on his feet
export const RUST = '#a4532b', RUST2 = '#8a4222', DRILL = '#8d8a72', BUFF = '#e0cf9f', GREEN = '#2f6b45';
function majorLegs(f) {
  shoe(f, 13.4, 9.4, { fill: '#4a2a1a', size: 1.08 }); shoe(f, -13, 8.4, { fill: '#4a2a1a', size: 1.08 }); f.shape([[-10, 98, 1], [10, 98, 1], [8, 70, 1], [-6, 70, 1]], DRILL, { sw: 0 });
  const plaid = s => checks(f, s, { gap: 4.4, sw: .3, op: .55, edge: 0 }); tube(f, [[11.4, 100, 12.8], [11.8, 78, 12.4], [12.8, 44, 10], [13.4, 7, 8.4]], DRILL, { op: 0, pattern: plaid }); tube(f, [[-11.8, 100, 13], [-12, 78, 12.8], [-12.8, 44, 10.4], [-13.2, 6, 8.8]], DRILL, { op: 0, pattern: plaid }); f.lines([[[1.2, 76], [-5, 72]], [[1.8, 77], [7, 74]]], { sw: .4 });
}
/** The belly in its waistcoat, and the coat that no longer meets over it. */
function majorTrunk(f) {
  const belly = f.shape([[-9, 149], [9, 149], [17, 134], [22, 116], [22.4, 102], [18, 92], [8, 86.4], [4.8, 84, 1], [1.4, 86.6, 1], [-3, 83.6, 1], [-14, 88], [-21, 97], [-22.6, 110], [-19, 130]], BUFF);
  f.inside(belly, () => { for (const k of [-24, -18.6, -13.2, -7.8, -2.4, 3, 8.4, 13.8, 19.2]) f.line([[k * .55, 150], [k * .95, 124], [k * 1.05, 106], [k * .75, 82]], { sw: .42, stroke: '#a4532b', op: .75 }); for (let y = 88; y < 148; y += 6) f.line([[-24, y + 3.4], [-10, y], [6, y - .6], [23, y + 3]], { sw: .36, stroke: '#4b6a45', op: .75 }); });
  f.shade(belly, [[-28, 150], [-10, 146], [-9, 120], [-11, 98], [-4, 80], [-28, 80]], { op: .35, tone: .2 }); f.line([[2.6, 134], [6, 116], [6, 102], [3.4, 86]], { sw: .55 }); for (const [x, y] of [[5.6, 128], [7.6, 118.6], [8.2, 109.2], [7.6, 100], [5.8, 91.6]]) f.dot(f.back ? x - 4.4 : x, y, 1, '#4a2a1a', .35);
  f.lines([[[8.8, 109], [12.4, 110], [15, 109.4]], [[8, 100], [12, 100.4]]], { sw: .34, op: .7 });
  // The chain, right across, with a tiger's claw mounted in gold.
  const chain = [[-25, 116], [-19, 111], [-12, 104.6], [-3, 101.6], [6.6, 105.4], [13, 104], [19, 109], [25, 116]]; f.line(chain, { sw: 1.7 }).line(chain, { sw: .95, stroke: GOLD }); f.shape([[-4.2, 101.2], [-1.8, 101.2], [-1.4, 97.6], [-3, 92.8, 1], [-5, 97.4]], '#efe3c2', { sw: .42 }); f.shape([[-4.7, 102.2], [-1.4, 102.2], [-1.3, 99.8], [-4.9, 99.8]], GOLD, { sw: .4 });
  // Shirt, collar and the green bow; two chins rest on them.
  f.shape([[-9.4, 152], [9.6, 152], [6.4, 140], [2.6, 133], [-4, 139]], WHITE, { sw: .5 }); f.shape([[-9, 152], [-9.8, 145.4], [-3.6, 140.6], [1.4, 143], [6, 140.4], [10.8, 145.4], [10.4, 151], [4, 146.6], [-4, 146.6]], WHITE, { sw: .5 });
}
export function bow(f, x, y, { loose = false } = {}) {
  f.put({ x, y, turn: loose ? -16 : 0 }, () => { for (const k of [-1, 1]) { const s = f.shape([[k * 1.4, 1.4], [k * 5, 4.4], [k * 10.4, 5.4], [k * 11.4, 0], [k * 10, loose ? -7 : -5], [k * 5, -3.6], [k * 1.4, -1.6]], GREEN, { sw: .5 }); f.inside(s, () => { for (const a of [4, 7.6]) for (const b of [-3, .4, 3.6]) f.dot(k * a, b, .55, WHITE); }, { sw: .5 }); f.line([[k * 2.4, 0], [k * 6, .9]], { sw: .34 }); } f.shape([[-2, 2], [2, 2], [2.2, -2.2], [-2.2, -2.2]], '#24543a', { sw: .5 }); });
}
export const flap = [[[14, 128], [22.6, 137.4], [21, 143], [17, 152.6], [11.6, 157], [9, 153.6], [12.6, 146], [12.4, 138]], [[-14, 127.6], [-23.4, 137], [-21.4, 143], [-17.6, 153], [-12, 157.6], [-9.2, 153.6], [-13, 146], [-12.6, 138]]], LOW = [[[13.6, 146], [19.8, 142.6], [25.6, 131, 1], [22.4, 98, 1], [18.4, 116], [13, 134]], [[-13.6, 146], [-20.4, 142.6], [-26.6, 131, 1], [-22.6, 97, 1], [-19, 116], [-13, 134]]];
/** The coat, wide open: a big collar turned up, broad lapels. `fly`: how far its skirts are blown behind him, when he leaps. */
function majorCoat(f, fly = 0) {
  const blown = l => fly ? l.map(([x, y, ...r]) => { const k = Math.max(0, (112 - y) / 62); return [x - fly * k ** 1.4, y + fly * .4 * k ** 1.6, ...r]; }) : l;
  const right = f.shape(blown([[9, 151], [18, 147.6], [28.4, 139.6], [30.4, 124], [30, 106], [31.4, 78], [32.4, 50, 1], [19, 46.6, 1], [20.6, 74], [22.4, 98], [21, 118], [15, 134]]), RUST); f.shade(right, blown([[12, 150], [20, 134], [25, 118], [25.4, 98], [23.6, 44], [14, 44]]), { op: 0, tone: .16 });
  const left = f.shape(blown([[-9, 151], [-18, 147.6], [-29.4, 139.6], [-32, 124], [-31.6, 106], [-33.4, 78], [-34.6, 50, 1], [-19.4, 45.6, 1], [-20.4, 74], [-22.6, 98], [-21.4, 118], [-15, 134]]), RUST); f.shade(left, blown([[-42, 154], [-20, 148], [-22, 124], [-24.6, 100], [-27, 40], [-44, 40]]), { tone: .3, gap: 1.8 });
  f.lines([[[-25.4, 94], [-27, 70], [-27, 50]], [[26.4, 94], [27.4, 70], [27.4, 51]]].map(blown), { sw: .45, op: .8 }); for (const y of [92, 78, 64]) for (const x of [24.8, -23.6]) { const [[u, v]] = blown([[x, y]]); f.dot(u, v, 1.6, '#4a2a1a', .4); }
  for (const [i, l] of LOW.entries()) { const s = f.shape(l, RUST2, { sw: .56 }); if (i) f.shade(s, [[-30, 146], [-19, 140], [-20, 96], [-30, 96]], { op: 0, tone: .2, sw: .56 }); }
  for (const i of [0, 1]) majorCollar(f, i);
}
function majorCollar(f, i) {
  { const s = f.shape(flap[i], '#6e3319', { sw: .56 }); void s; f.line(i ? [[-20, 142], [-15.6, 151.6], [-12, 155.4]] : [[19.6, 142], [15.4, 151.4], [12, 155]], { sw: .4, stroke: '#c07a4e', op: .8 }); }
}
/** Fat hands, and wide cuffs. */
export const FAT = { build: BUILD.major, cuff: [{ from: 1.3, to: 5.4, r: 4.3 }] };
/** The Major as he would like to be seen: chest out, a thumb in the armhole, the grin, the
 *  hat over one eye; in his fist a Penang lawyer, the stick with lead in its knob. */
export function majorStanding(f) {
  majorLegs(f); majorTrunk(f); majorCoat(f);
  // The far thumb goes under the collar of the coat, the fingers on the waistcoat.
  f.own(-.5, () => ring(f, folded(f, [[22, 139.6, 6], [33.8, 125, 7.8]], 7.4, { side: 'left', at: [23, 121.6], point: [-.86, .34, .36], back: [.3, .15, .94], pose: 'rest', elbow: [36, 105.6, -9], ...FAT, skin: BRICK }, RUST, { w: 6.4 }), 3)); majorCollar(f, f.back ? 1 : 0); bow(f, 1, 141);
  f.own(-.5, () => majorStick(f));
  f.put({ x: .6, y: 152 }, () => majorHead(f));
}
/** His stick in the air, from the knob to the ferrule, with the origin where the knob begins. */
const penang = (f, { shaft = true, knob = true } = {}) => {
  if (shaft) { const l = [[.2, 0], [-1.6, -48], [-3.4, -96]]; f.line(l, { sw: 3.5 }).line([l[0], l[1], [-3.4, -94.6]], { sw: 2.4, stroke: '#7a4a26' }); for (const y of [-17, -31, -45, -59, -73]) f.line([[y * .03 - 1.3, y], [y * .02 + .6, y + .8]], { sw: .5 }); f.line([[-3.4, -92], [-3.5, -96.2]], { sw: 2.8, stroke: '#bdb9ae' }); }
  if (!knob) return; const k = f.shape([[-2.6, -.6], [2.8, -.6], [6, 3.6], [5.6, 8.8], [.4, 11.8], [-5, 9], [-5.6, 3.8]], '#5c3417', { sw: .6 }); f.shade(k, [[-7.4, 13], [-1.4, 11], [-1.4, -2], [-7.4, -2]], { op: 0, tone: .3 }); f.line([[1.2, 9.4], [3.6, 6.6]], { sw: .8, stroke: '#c98d58', op: .9 }); f.shape([[-3, .4], [3.2, .4], [2.8, -1.6], [-2.6, -1.6]], '#bdb9ae', { sw: .45 });
};
function majorStick(f) {
  // Planted; the right fist on it just under the knob, that comes in front of the cuff.
  const top = [-37.4, 98], stick = () => { f.line([top, [-39.4, 50], [-41, 1]], { sw: 3.5 }).line([top, [-39.4, 50], [-41, 2.4]], { sw: 2.4, stroke: '#7a4a26' }); for (const y of [80, 66, 52, 38, 24]) f.line([[-39.9 + (y - 24) * .03, y], [-37.6 + (y - 24) * .02, y + .8]], { sw: .5 }); f.line([[-41, 5], [-41.1, .8]], { sw: 2.8, stroke: '#bdb9ae' }); };
  reach(f, { side: 'right', on: [[-38, 85.6], [0, 7.6, -2.6]], point: [.72, -.3, .62], back: [-.6, .1, .78], pose: 'rod', elbow: [-45, 101, -20], ...FAT, cuff: [], skin: BRICK, hold: [{ at: [0, 7.6, -2.6], draw: stick }] }, (end, z) => tube(f, [[-23, 140, 6.2], [-34.4, 126.6, 7.8], [-37.4, 114, 8.4], ...end], RUST, { tone: .3, sleeve: true, end: z }), { w: 6.8, turnup: { from: 2.4, to: 9, r: 7.6, fill: RUST2, sw: .55 } }); f.line([[-45, 120], [-40, 116.6], [-36, 118]], { sw: .45, op: .8 });

  const knob = f.shape([[-40.2, 96.4], [-34.8, 96.4], [-31.6, 100.6], [-32, 105.8], [-37.2, 108.8], [-42.6, 106], [-43.2, 100.8]], '#5c3417', { sw: .6 }); f.shade(knob, [[-45, 110], [-39, 108], [-39, 95], [-45, 95]], { op: 0, tone: .3 }); f.line([[-36.4, 106.4], [-34, 103.6]], { sw: .8, stroke: '#c98d58', op: .9 }); f.shape([[-40.6, 97.4], [-34.4, 97.4], [-34.8, 95.4], [-40.2, 95.4]], '#bdb9ae', { sw: .45 });
}
const swing = (grip, turn, k) => { const t = turn * Math.PI / 180; return { x: grip[0] - Math.sin(t) * k, y: grip[1] + Math.cos(t) * k, turn }; };
/** Behind somebody, the stick by its thin end, over his shoulder: one sees the back of his hand. */
export function majorRaising(f) {
  majorLegs(f); majorTrunk(f); majorCoat(f); bow(f, 1, 141); majorFarArm(f); f.put({ x: .6, y: 152, turn: 2 }, () => majorHead(f));
  const grip = [-45, 178], top = swing(grip, 58, 78);
  reach(f, { side: 'right', on: [grip, [0, 7.6, -2.6]], ...FAT, cuff: [], skin: BRICK, pose: 'rod', hold: [{ at: [0, 7.6, -2.6], draw: f => f.put(top, () => penang(f)) }], point: [.3, .86, .4], back: [-.5, -.2, .84], elbow: [-46, 150, -6] }, (end, z) => tube(f, [[-19, 135.6, 9], [-32, 140, 8.8], [-44.6, 151, 8], ...end], RUST, { tone: .3, sleeve: 'whole', end: z }), { w: 6.8, turnup: { from: 2.4, to: 9, r: 7.6, fill: RUST2, sw: .55 } });
  // A raised sleeve comes up out of the shoulder: its lower edge goes on into the side of the coat, and the seam goes round it.
  f.line([[-31.8, 129], [-35.4, 131.8], [-39.6, 135.4]], { sw: .62 }).line([[-31, 131], [-26, 136.6], [-23.6, 145]], { sw: .4, op: .75 }); majorCollar(f, 1);
}
const majorFarArm = f => reach(f, { ...VIEW.hangFar, at: [37, 88], elbow: [38, 110, -2], ...FAT, cuff: [], skin: BRICK, pose: 'fist' }, (end, z) => tube(f, [[22, 139.6, 6], [34, 125, 7.8], [38, 109, 8], ...end], RUST, { tone: .22, sleeve: true, end: z }), { w: 6.6, turnup: { from: 2.2, to: 8, r: 7.4, fill: RUST2, sw: .55 } });
/** The blow: he leaps, with all his weight behind the arm, which is stretched before his own face, and the lead of the knob at the end of it.
 *  The thumb is towards the knob and the palm on our side: the fingers come up behind the wood, go over it and close before it, and the
 *  thumb closes on them. `aim`: where the knob begins, on the paper outside; `lift`: how high he leaps. */
export function majorStriking(f, { aim, lift }) {
  const plaid = s => checks(f, s, { gap: 4.4, sw: .3, op: .55, edge: 0 }), boot = (x, y, turn) => shoe(f, x, y, { fill: '#4a2a1a', size: 1.08, turn }), lean = 15, base = [-8, 1];
  // The far knee comes up before him, the near leg trails behind the leap.
  boot(33, 33, -24); f.shape([[0, 98, 1], [20, 98, 1], [9, 85, 1]], DRILL, { sw: 0 }); tube(f, [[14, 100, 12.8], [30, 78, 12.6], [35.4, 64, 11.4], [32.6, 31, 8.4]], DRILL, { op: 0, pattern: plaid });
  boot(-37.6, 21.6, -52); tube(f, [[-2.6, 98, 12.4], [-9, 76, 12.6], [-18, 52, 11], [-35.6, 20.6, 8.6]], DRILL, { op: 0, pattern: plaid }); f.lines([[[5, 80], [-2, 74]], [[24, 70], [31, 66], [37, 67]], [[-24, 54], [-17, 50], [-10, 52]]], { sw: .4 });
  f.put({ x: base[0], y: base[1], turn: -lean }, () => {
    majorTrunk(f); majorCoat(f, 15); bow(f, 1, 141); majorFarArm(f); f.put({ x: 1, y: 154, turn: 4 }, () => majorHead(f));
    const a = lean * Math.PI / 180, [p, q] = [aim[0] - base[0], aim[1] - lift - base[1]], knob = [p * Math.cos(a) - q * Math.sin(a), p * Math.sin(a) + q * Math.cos(a)];
    // The arm: from the shoulder, up and forward, as long as it is.
    const up = 31 * Math.PI / 180, u = [Math.cos(up), Math.sin(up)], on = (k, w = 0) => [-23 + u[0] * k - u[1] * w, 131 + u[1] * k + u[0] * w], elbow = on(30), grip = on(62, 2.4), k = Math.hypot(knob[0] - grip[0], knob[1] - grip[1]), top = swing(grip, -Math.atan2(knob[0] - grip[0], knob[1] - grip[1]) * 180 / Math.PI, k), held = [0, 5.1, -2.9];
    // Where the hand points, across the wood and a little away from us, and where its back looks, so that the wood lies along the palm.
    const rod = [(knob[0] - grip[0]) / k, (knob[1] - grip[1]) / k, 0], along = (88 + lean) * Math.PI / 180, point = [Math.cos(along) * .954, Math.sin(along) * .954, -.3], c = point[0] * rod[0] + point[1] * rod[1], s = Math.sqrt(1 - c * c), side = rod.map((v, i) => (v - c * point[i]) / s), back = [point[1] * side[2] - point[2] * side[1], point[2] * side[0] - point[0] * side[2], point[0] * side[1] - point[1] * side[0]];
    const sleeve = ([a]) => {
      const rim = ([x, y, w], s) => [x - u[1] * w * s, y + u[0] * w * s], over = [[-28.8, 140.2, 1], [-23.4, 145], on(13.5, 11.2), on(30, 8.8), [...rim(a, 1), 1]], under = [[-24.4, 115.4, 1], on(7.5, -12.4), on(17, -9.8), on(30, -8.6), [...rim(a, -1), 1]], seam = [[-28.8, 140.2], [-29.4, 133], [-28.4, 125], [-24.4, 115.4]];
      const s = f.shape([...over, ...[...under].reverse(), seam[2], seam[1]], RUST, { sw: 0 }); f.shade(s, [[-30, 112], on(7, -4), on(18, -2.6), on(32, -2.4), on(56, -2), on(56, -14), on(20, -18)], { tone: .24, gap: 1.6, op: .45, sw: 0 });
      f.line(over, { sw: .62 }).line(under, { sw: .62 }).line(seam, { sw: .45, op: .85 });
      // The cloth pulls from the armpit, in the sleeve and in the coat.
      f.lines([[[-23.6, 117.4], on(8, -6), on(15, -2)], [[-25, 119.6], on(3.4, -3), on(7, 2)], [[-24.6, 114.6], [-26.2, 108], [-26.4, 102]], [on(26, 7.4), on(29, 2.4), on(28.4, -1.6)], [on(33, -7.6), on(31.4, -3)]], { sw: .4, op: .7 });
    };
    const fist = { side: 'right', on: [grip, held], ...FAT, cuff: [], skin: BRICK, pose: 'rod', wraps: true, lean: [5, 1, -1, -2], thumb: [[.5, .62, -.6], [-.1, .7, -.7], [-.6, .66, -.45]], point, back, elbow: [...elbow, 3], hold: [{ at: held, over: -2.5, join: true, draw: f => f.put(top, () => penang(f)) }] };
    reach(f, fist, sleeve, { w: 6.8, turnup: { from: 2.4, to: 9, r: 7.6, fill: RUST2, sw: .55 } });
    // The end of the stick comes out of the fist on the side of the palm, which is ours: it passes before the sleeve, and the fingers are still over it.
    f.put(top, () => { const y0 = -k - 1, x = -1.6 + (y0 + 48) * .0375, edge = s => [[x + s, y0, 1], [-3.4 + s, -95.4, 1]], [a, b] = [edge(-1.45), edge(1.45)]; f.shape([...a, ...[...b].reverse()], '#7a4a26', { sw: 0 }); f.line(a, { sw: .55 }).line(b, { sw: .55 }); f.line([[-3.35, -90.6], [-3.5, -96.2]], { sw: 3.5 }).line([[-3.35, -90.8], [-3.5, -96]], { sw: 2.5, stroke: '#bdb9ae' }); });
    const h = hand(f, { ...fist, only: 'after' });
    // The lower side of the thumb and the ball of it, on the palm.
    f.line([[1.5, 6.7], [2.2, 4.4], [2.1, 2.2], [1.5, .2]].map(([x, y]) => h.put([x, y, -2.4]).slice(0, 2)), { sw: .4, op: .75 });
  });
}
/** In front of the body, or among the pipes of the den: no swagger left. Pale, wet, the bow askew;
 *  the hat hangs from one hand, the other pulls a handkerchief. */
export function majorShaken(f) {
  majorLegs(f); f.put({ y: -1.6 }, () => {
    majorTrunk(f); majorCoat(f); bow(f, 1, 141, { loose: true });
    const cloth = () => { const h = f.shape([[10.6, 127], [16, 129.6], [15, 121], [18, 113, 1], [12.4, 115], [9.4, 108.6, 1], [8, 115], [2.6, 113.6, 1], [6.4, 121]], '#f7f2e6', { sw: .5 }); void h; f.lines([[[11.6, 125], [10.4, 118], [9.6, 111]], [[13, 125], [14, 119], [16.4, 114.4]], [[10.4, 124.6], [7.6, 119], [4.4, 114.8]]], { sw: .34 }); };
    ring(f, folded(f, [[22, 139.6, 6], [33.4, 124, 7.6]], 7.4, { side: 'left', on: [[11.6, 127], [0, 8.4, -2.4]], point: [-.62, .6, .5], back: [.45, .1, .88], pose: 'fist', elbow: [33.4, 102.6, -9], ...FAT, skin: ASHEN, hold: [{ at: [0, 9, -2.2], draw: cloth }] }, RUST, { w: 6.2 }), 3);
    // Seen from under the brim: the hat hangs crown down.
    const brim = () => f.put({ x: -30.4, y: 76, turn: 176, size: .92 }, () => f.put({ y: -17 }, () => majorBowler(f)));
    reach(f, { ...VIEW.hangNear, at: [-32.4, 87.6], elbow: [-34, 108, -3], ...FAT, cuff: [], skin: ASHEN, pose: 'loose', hold: [{ at: [0, 12, -3.4], draw: brim }] }, (end, z) => tube(f, [[-23, 140, 6.2], [-34.2, 125, 7.8], [-34.2, 106, 8.2], ...end], RUST, { tone: .3, sleeve: true, end: z }), { w: 6.6, turnup: { from: 2.2, to: 8, r: 7.4, fill: RUST2, sw: .55 } }); f.line([[-40.6, 110], [-36, 107], [-32, 108]], { sw: .45, op: .8 });
    f.put({ x: 1.6, y: 151, turn: -4 }, () => majorHead(f, { shaken: true }));
  });
}

// ---------------------------------------------------------------- in a cab, in a train, in bed
/** A cane or a stick held upright by its head, between the knees or beside them. */
const upright = (f, x, y, x1, y1, w, tone) => f.line([[x, y], [x1, y1]], { sw: w + 1 }).line([[x, y], [x1, y1]], { sw: w, stroke: tone });
/** Basil squeezed in between two others, his shoulders drawn in: he smokes, gloves on, not to touch anything. Origin at the neck. */
export function basilRiding(f) {
  f.put({ size: .925 }, () => f.put({ y: -154 }, () => {
    basilCoat(f); folded(f, [[16.8, 142.6, 4.6], [23.4, 128, 5.8]], 5.8, smokes([20.4, 133], [23.4, 106, -6], KID), NIGHT, { tone: .34, w: 5, turnup: FURRED });
    tube(f, [[-17.8, 142, 5], [-24.6, 128.6, 5.6], [-25, 112, 6.6], [-18.6, 96, 5.8]], NIGHT, { tone: .36, sleeve: true });
    f.put({ x: .4, y: 154, turn: -3 }, () => basilHead(f, { hat: true }));
  }));
}
/** On the edge of a bench, his back straight, the cane against the knee: he looks at his watch again. Origin on the floor, under the hips. */
export function basilPassenger(f) {
  f.put({ size: .925 }, () => {
    sideLegs(f, PEARL, '#121015', { gaiter: undefined }); for (const [x, y] of [[33, 9], [21.4, 2]]) f.put({ x, y }, () => { f.shape([[-6, 9, 1], [6, 9, 1], [6.6, .8], [12.4, -3], [10, -7.4], [3, -6.6], [-6, -7.4, 1]], WHITE, { sw: .5 }); for (const [a, b] of [[4, 6], [4.4, 3], [5.2, .2]]) f.dot(a, b, .42, INK); });
    waist(f, 52, () => f.put({ x: -3, y: -36 }, () => basilCoat(f))); sideSkirt(f, NIGHT, { low: 26 });
    const cane = () => { upright(f, 35.6, 74, 40.4, -2, 1.3, '#2f2a35'); }, c = [35.4, 75.4], ball = () => knob(f, c, 3.8, '#d6d5cf', { rod: [.06, -1], shine: '#ffffff' }), far = (spec, elbow) => folded(f, [[13.8, 106.6, 4.6], [20.6, 92, 5.8]], 5.8, { ...spec, ...KID, size: .88, elbow }, NIGHT, { tone: .34, w: 4.9 });
    f.grips({ knob() { cane(); far({ build: BUILD.basil, ...VIEW.knobFar, round: { c, r: 3.8, rod: [.06, -1] }, hold: [{ draw: ball }] }, [18, 74.6, -12]); }, shaft() { far({ build: BUILD.basil, ...VIEW.rodFar, on: [[36.1, 66.6], [0, 7.6, -2.6]], hold: [{ at: [0, 7.6, -2.6], draw: () => { cane(); ball(); } }] }, [18.6, 74, -8]); } });
    // The watch, open on the palm: gold, and always too slow.
    reach(f, { build: BUILD.basil, side: 'right', at: [3.6, 79.6], point: [.78, .4, .48], back: [.4, -.82, -.42], pose: 'drape', elbow: [-20, 75, -7], ...KID, size: .9, hold: [{ at: [0, 9, -2.6], draw: (f, h) => pocketWatch(f, h.put([.2, 8.8, -3]), { time: [4, 0], chain: [[9, 97], [3, 102], [-3, 104]] }) }] }, (end, z) => tube(f, [[-20.8, 106, 5], [-27.8, 92, 5.8], [-24, 79, 6.6], [-13, 75.4, 6.2], ...end], NIGHT, { tone: .36, sleeve: true, end: z }), { w: 5.2, turnup: FURRED });
    f.put({ x: -2.6, y: 118, turn: -7 }, () => basilHead(f, { hat: true }));
  });
}
const SLEEPWEAR = '#8c2f4a', PIPING = '#e8d9b0';
/** Lying on his side, turned to us, the head to the right on its pillow: silk pyjamas with a cream edge.
 *  First head and shoulders; then, over the covers, the arm that has slipped forward, the fist closed on the sheet. Origin at the neck. */
export function basilAsleep(f, { over }) {
  f.put({ size: .925, turn: -90, flip: true }, () => {
    if (!over) {
      const s = f.shape([[-6, 1], [-13, -4], [-18, -10], [-19, -22], [-18, -40, 1], [18, -40, 1], [19, -22], [17, -9], [12, -3], [6, 1]], SLEEPWEAR); f.shade(s, [[-26, 2], [-10, 2], [-9, -20], [-10, -44], [-28, -44]], { op: .4 });
      neck(f, .6, 0, OLIVE, 5.6); f.shape([[-6, 3], [-9, -2], [-6, -9], [1, -17, 1], [.4, -9], [-3, -2]], SLEEPWEAR, { sw: .5 }); f.shape([[6, 3], [8.6, -2], [6.4, -9], [1, -17, 1], [2.6, -8], [4.6, -2]], SLEEPWEAR, { sw: .5 }); f.lines([[[-6.4, 2], [-8.2, -2], [-5.4, -8.6], [.6, -16]], [[6.4, 2], [7.8, -2], [6, -8.4], [1.4, -16]], [[1, -17], [1.2, -40]]], { sw: .8, stroke: PIPING }); f.line([[-4, -24], [6, -24]], { sw: 1.6 }).line([[-4, -24], [6, -24]], { sw: .9, stroke: PIPING }); f.dot(1.2, -24, 1, PIPING, .4);
      basilHead(f, { asleep: true });
    } else {
      // The sheet, pulled down from its fold as far as his fist.
      const t = f.shape([[-11.6, -37], [-12.6, -26], [-15, -17], [-22, -13], [-31, -6], [-31.4, -17], [-28, -30], [-24.6, -42], [-18, -45]], '#e6dcc6', { sw: .5 }); f.shade(t, [[-22, -13], [-24, -30], [-22, -48], [-36, -44], [-36, -4]], { tone: .16, op: .3, sw: .5 }); f.lines([[[-18, -36], [-20, -26], [-25, -12]], [[-16, -35], [-16.4, -26], [-18, -17]], [[-20, -38], [-24, -30], [-29, -16]]], { sw: .34 });
      folded(f, [[11.8, -7, 5.4], [17.4, -22, 7]], 6.4, { build: BUILD.basil, side: 'left', on: [[-16.6, -37], [0, 9, -2]], point: [-.93, .05, .3], back: [.12, .1, .98], pose: 'loose', elbow: [13.6, -36, -5], size: .9, skin: OLIVE }, SLEEPWEAR, { tone: .3, w: 4.9, turnup: { from: 2.8, to: 6, r: 5.5, fill: PIPING } });
    }
  });
}
/** The Major fills his side of the cab: the coat open, both hands on the lead knob of the stick. Origin at the neck. */
export function majorRiding(f) {
  f.put({ y: -152 }, () => {
    majorTrunk(f); majorCoat(f); bow(f, 1, 141);
    const stick = () => { upright(f, 4, 104, 5, 40, 2.4, '#7a4a26'); const k = f.shape([[1.4, 101.6], [6.8, 101.6], [10, 105.8], [9.6, 111], [4.4, 114], [-1, 111.2], [-1.6, 106]], '#5c3417', { sw: .6 }); f.shade(k, [[-4, 115], [2, 113], [2, 100], [-4, 100]], { op: 0, tone: .3 }); f.line([[5.2, 111.6], [7.6, 108.8]], { sw: .8, stroke: '#c98d58', op: .9 }); };
    folded(f, [[22, 139.6, 6], [32.8, 124, 7.6]], 7.2, { ...VIEW.rodFar, point: [-.9, .05, .1], back: [-.1, .15, .97], on: [[4.3, 97], [0, 7.6, -2.6]], elbow: [32, 103, -8], ...FAT, skin: BRICK, hold: [{ at: [0, 7.6, -2.6], draw: stick }] }, RUST, { w: 6.2 });
    reach(f, { ...VIEW.rodNear, on: [[4.4, 86], [0, 7.6, -2.6]], elbow: [-24, 90, -8], ...FAT, skin: BRICK }, (end, z) => tube(f, [[-23, 140, 6.2], [-34, 124, 7.8], [-33, 104, 8.4], [-24, 91, 7.6], ...end], RUST, { tone: .3, sleeve: true, end: z }), { w: 6.4 });
    f.put({ x: .6, y: 152 }, () => majorHead(f));
  });
}
