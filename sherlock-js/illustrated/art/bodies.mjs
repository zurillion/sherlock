// The characters from the neck down, one drawing for each pose and dress.
// Feet at the origin when they stand; the middle of the armchair when they sit.
import { INK } from './kit.mjs';
import { edges } from './figure.mjs';
import { holmesHead, chineseHead, lestradeHead, oldHead, stoutHead, strakerHead, thinHead, watsonHead } from './heads.mjs';

const SKIN = '#e9bd94', RUDDY = '#e6b08a', LINEN = '#f3ead6', GOLD = '#d8b04c', BLACK = '#1b181f';
const GOWN = '#6f7f96', QUILT = '#27305a', CLOTH = '#3a3440', CAPE = '#a58a5e', TWEED = '#8a5e3a', MUSTARD = '#c39a3d', NAVY = '#2b3654', SILK = '#274b86', ULSTER = '#6f6148', DUST = '#c3ad87', SERGE = '#3b3b46', SALLOW = '#dfb583';

/** A sleeve, a trouser leg: the left side of it in shade. A sleeve grows out of the
 *  shoulder without a seam: its inner edge is drawn only from the armpit down. */
function tube(f, points, fill, { tone = .24, gap = 1.6, op = .45, k = .1, sleeve = false, pattern } = {}) {
  const [a, b] = edges(points), s = f.shape([...a, ...[...b].reverse()], fill, { sw: sleeve ? 0 : .62 }), down = points.at(-1)[1] < points[0][1], left = down ? b : a;
  if (pattern) pattern(s);
  const mid = points.map(([x, y, w], i) => [x + (left[i][0] - x) * k, y + (left[i][1] - y) * k]), out = points.map(([x, y], i) => [x + (left[i][0] - x) * 1.7, y + (left[i][1] - y) * 1.7]);
  f.shade(s, [...out, ...mid.reverse()], { tone, gap, op, sw: sleeve ? 0 : .62 });
  if (sleeve) { const [outer, armpit] = points[0][0] < 0 ? [b, a] : [a, b]; f.line(outer, { sw: .62 }).line(armpit.slice(1), { sw: .62 }).line([a.at(-1), b.at(-1)], { sw: .62 }); }
  return s;
}
/** A closed hand seen from the back; origin in its middle, knuckles to the right. */
function fist(f, x, y, { turn = 0, flip = false, skin = SKIN } = {}) {
  f.put({ x, y, turn, flip }, () => {
    f.shape([[-5, 3], [-1, 4.4], [3, 4], [4.8, 2], [5, -1.4], [3.6, -4], [0, -4.2], [-3.4, -3.4], [-5, -2.4]], skin, { sw: .5 });
    f.lines([[[1.2, 1.9], [3.4, 1.7], [4.9, 1.6]], [[1, -.3], [3.4, -.5], [5, -.5]], [[1, -2.3], [3, -2.5], [4.4, -2.7]]], { sw: .36 }).line([[-2.4, 3.6], [.6, 2.6], [2.6, 3]], { sw: .36 });
  });
}
/** A hand that hangs, or lies over the end of an armrest: the back of it, the fingers down and
 *  the thumb to the right. Origin at the wrist; about 17 long, less with the fingers curled. */
function hand(f, x, y, { turn = 0, flip = false, skin = SKIN, curl = 0, size = 1 } = {}) {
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
function grip(f, x, y, { wx = 4, wy = -13, turn = 0, flip = false, skin = SKIN, size = 1, thumb = true } = {}) {
  f.put({ x, y, turn, flip, size }, () => {
    const up = wy > 0; if (thumb) f.shape([[1, 2.4], [-1.4, 5.4], [-2.6, 8], [-1.4, 9.2], [.6, 8], [3.6, 5]], skin, { sw: .46 });
    const s = f.shape(up ? [[wx - 3, wy, 1], [wx + 3, wy, 1], [7.4, 4], [7.2, -2], [5.4, -5], [1.4, -5], [1, 3]] : [[1.4, 4.8], [4.8, 5.2], [7.2, 2.4], [7.6, -3], [wx + 3, wy, 1], [wx - 3, wy, 1], [1, -5.4]], skin, { sw: .5 });
    f.shade(s, up ? [[5.4, wy], [4.8, 4], [5, -6], [10, -6], [10, wy]] : [[5, 6], [5.4, 0], [wx + 1, wy - 1], [12, wy], [12, 6]], { op: 0, tone: .14, sw: .5 });
    for (const [i, l] of [6.2, 6.9, 6.5, 5.3].entries()) { const b = 3.7 - i * 2.45, r = 4.9 - i * .15; const o = [[r, b + 1.2, 1], [r - l * .5, b + 1.35], [r - l - 1.4, b + .95], [r - l - 2.1, b - .1], [r - l - 1.3, b - 1.1], [r - l * .5, b - 1.2], [r, b - 1.15, 1]]; f.shape(o, skin, { sw: 0 }); f.line(o, { sw: .44 }); f.line([[r - l * .62, b + .8], [r - l * .58, b - .7]], { sw: .26, op: .7 }); }
  });
}
/** An open hand lying on something, fingers to the right. */
function palm(f, x, y, { turn = 0, flip = false, skin = SKIN } = {}) {
  f.put({ x, y, turn, flip }, () => {
    f.shape([[-5, 3], [-1, 4], [4, 3.6], [9, 2.6], [11.6, 1], [11.8, -1], [10.4, -3], [6, -3.6], [2, -4.6], [-2, -3.6], [-5, -2.6]], skin, { sw: .5 });
    f.lines([[[3.6, 1.6], [7, 1.4], [11.4, .4]], [[3.6, -.6], [7, -.8], [11.4, -1]], [[-1.6, -2.6], [2, -2.4], [5.4, -2.2]]], { sw: .34 });
  });
}
/** A shoe seen from the front and turned a little to the right; origin at the ankle, sole 8 below. */
function shoe(f, x, y, { fill = BLACK, flip = false, turn = 0, size = 1 } = {}) {
  f.put({ x, y, flip, turn, size }, () => {
    f.shape([[-4.6, 3], [-5.4, -3], [-5.6, -7.4], [-2, -8.6], [4, -10.4], [10, -11.6], [13.4, -10.4], [13, -7.4], [9, -4.4], [5.4, -1.4], [4.6, 3]], fill);
    f.line([[-5.6, -6.6], [-1.6, -7.6], [5, -9.4], [10, -10.4], [13.2, -9.4]], { sw: .4, stroke: '#7c8597' }).line([[7, -4.6], [10.6, -6.4]], { sw: .6, stroke: '#9aa3b4' });
    f.lines([[[2.4, -1.6], [5.4, -2]], [[3.4, -3.2], [6.8, -3.6]]], { sw: .4, stroke: '#7c8597' });
  });
}
/** A low slipper over a stocking. */
function slipper(f, x, y, fill, sock = LINEN) {
  f.put({ x, y }, () => { f.shape([[-4.4, 6, 1], [4.4, 6, 1], [5, -3], [2, -6], [-5, -5]], sock, { sw: .5 }); f.shape([[-5.2, -1.6], [-5.8, -7.4], [-2, -8.6], [4, -10.4], [10, -11.6], [13.4, -10], [12.6, -7], [8, -4.6], [4, -4], [-1, -3]], fill); f.line([[-5.6, -6.8], [-1.6, -7.8], [5, -9.6], [10, -10.6], [13.2, -9.4]], { sw: .4, stroke: '#9aa3b4' }); });
}
/** The neck, narrower than the jaw, its nape hollow under the hair; origin at the point of the chin. */
function neck(f, x, y, skin, w = 5.4) {
  const k = w / 5.4, s = f.shape([[x - 4.5 * k, y + 8], [x - 4.1 * k, y + 3], [x - 4.3 * k, y - 2], [x - 5.8 * k, y - 6.4], [x + 4.4 * k, y - 6.4], [x + 3.1 * k, y - 2], [x + 3 * k, y + 2], [x + 4 * k, y + 5]], skin, { sw: .5 });
  f.inside(s, () => f.shape([[x - 7, y + 9], [x + 6, y + 6], [x + 5, y + 1.4], [x, y - .6], [x - 2.4, y - 3], [x - 3, y - 7], [x - 8, y - 7]], '#1a0f1c', { sw: 0, op: .28 }), { sw: .5 });
}
/** Standing collar and tie; origin at the neck. */
function collar(f, x, y, tie) {
  f.put({ x, y }, () => {
    f.shape([[-5, 1.8], [-5.8, -3.6], [-1.6, -7.4], [1.4, -5.4], [5, -6.6], [4.2, -.2], [1.8, -2.4], [-1.8, -1.4]], LINEN, { sw: .5 });
    f.shape([[-1.2, -3.8], [2.4, -3.8], [3, -7], [4.6, -15], [1, -19], [-2, -15], [-1, -7]], tie, { sw: .5 }); f.line([[-1, -7], [1.2, -6.4], [3, -7]], { sw: .4 }); f.dot(1.4, -11, .7, GOLD, .3);
  });
}
/** Holmes' calabash; origin where the lips hold it. */
function pipe(f, x, y) {
  f.put({ x, y }, () => {
    f.line([[-.6, .2], [3.6, -1.6], [7.4, -5.6], [9.4, -7.6]], { sw: 2.2 }).line([[-.6, .2], [3.6, -1.6], [7, -5.2]], { sw: 1.2, stroke: '#3a2a22' });
    f.shape([[7.4, -4.8], [8.2, -7.8], [10.6, -10], [13.4, -9], [14.6, -5], [14.8, -1], [10.2, -1], [9.6, -4]], '#8a4a22', { sw: .5 }); f.shape([[9.8, -1.4], [15.2, -1.4], [15.6, .4], [9.4, .4]], '#e9dfc4', { sw: .45 });
  });
}
function smoke(f, x, y) { f.line([[x, y], [x + 2, y + 5], [x - 1, y + 10], [x + 2, y + 16], [x + .4, y + 21]], { sw: 1.1, stroke: '#f3ead6', op: .5 }).line([[x + 1, y + 3], [x + 4, y + 8], [x + 2, y + 13]], { sw: .7, stroke: '#f3ead6', op: .4 }); }
const checks = (f, s, { gap = 5, sw = .3, op = .7, edge } = {}) => f.inside(s, () => { f.hatch(s, { angle: 90, gap, sw, op }); f.hatch(s, { angle: 0, gap, sw, op }); }, { sw: edge });

// ---------------------------------------------------------------- standing

function holmesHome(f) {
  // Trousers and slippers.
  slipper(f, 10, 9.4, '#7a2430', '#2c2935'); slipper(f, -10, 8.4, '#7a2430', '#2c2935'); tube(f, [[8, 50, 9], [9, 30, 7.8], [9.4, 7, 7.4]], CLOTH); tube(f, [[-9, 50, 9.6], [-9.6, 30, 8.2], [-10, 6, 7.8]], CLOTH);
  
  // The far sleeve, up to the pipe.
  tube(f, [[10, 148, 5], [17.4, 135, 6.4], [23, 121, 6]], GOWN, { sleeve: true }); f.shape([[15.4, 143, 1], [16.6, 128], [18.4, 116.6], [22.6, 111.6], [28, 112], [30.6, 117], [29.6, 129], [26.6, 144, 1]], GOWN); f.lines([[[19, 119], [23, 118.6], [25.4, 121]]], { sw: .4 });
  const gown = f.shape([[-6, 156], [-14, 152.6], [-20.6, 147], [-22, 134], [-19.4, 116], [-18, 101], [-20, 74], [-23, 44], [-24.6, 21, 1], [-14, 17.6], [-3, 17.4], [4, 19, 1], [11, 18], [18.6, 21, 1], [17.4, 48], [15.4, 78], [13.4, 101], [15.4, 118], [17.4, 136], [16.6, 147], [11, 152.4], [5, 156]], GOWN);
  f.shade(gown, [[-26, 156], [-15, 153], [-13, 128], [-11.6, 101], [-13, 70], [-15, 40], [-14, 10], [-32, 10]], { gap: 1.7 });
  f.inside(gown, () => { f.shape([[4, 18], [3.4, 50], [3, 98], [6, 98], [9, 60], [9.4, 17]], '#1a0f1c', { sw: 0, op: .2 }); });
  f.lines([[[-9, 97], [-11, 72], [-10, 40], [-11, 22]], [[-4, 97], [-3.4, 66], [-5, 34]], [[10, 97], [12, 70], [12.6, 40], [14, 24]], [[-14, 98], [-17, 78], [-18, 60]]], { sw: .45, op: .75 });
  // Shirt, cravat, and the quilted shawl collar down to the hem.
  neck(f, 0, 158, SKIN); f.shape([[-6, 154], [5, 154], [6.4, 140], [3, 118], [-4, 138]], LINEN, { sw: .5 }); collar(f, 0, 157, '#8c2434'); f.shape([[-2, 142], [4.6, 142], [3.2, 118]], '#4a4350', { sw: .5 });
  const lapelR = f.shape([[5, 156.4], [8.6, 154.6], [11.6, 142], [9.4, 122], [6.4, 104], [6, 60], [6.4, 19, 1], [2.4, 18.4, 1], [2, 60], [1.6, 104], [3.6, 118], [6.4, 138], [5.4, 150]], QUILT);
  const lapelL = f.shape([[-6, 157], [-10.6, 154], [-12, 142], [-7, 122], [-1, 104], [4, 101], [3.4, 112], [-1, 126], [-4.4, 140], [-5, 150]], QUILT);
  for (const s of [lapelR, lapelL]) f.inside(s, () => { f.hatch(s, { angle: 45, gap: 2.6, sw: .26, op: 1 }); f.hatch(s, { angle: -45, gap: 2.6, sw: .26, op: 1 }); });
  // The cord.
  f.line([[-18, 103], [-8, 100.6], [3, 100.4], [13.4, 102.6]], { sw: 2.9 }).line([[-18, 103], [-8, 100.6], [3, 100.4], [13.4, 102.6]], { sw: 1.9, stroke: GOLD });
  for (const l of [[[2.6, 100], [.4, 90], [1, 76]], [[4, 100], [6.6, 88], [6, 71]]]) { f.line(l, { sw: 2.3 }).line(l, { sw: 1.4, stroke: GOLD }); const [x, y] = l[2]; f.shape([[x - 1.2, y], [x + 1.2, y], [x + 2, y - 8, 1], [x - 2, y - 8, 1]], GOLD, { sw: .45 }); f.lines([[[x - .5, y - 2], [x - .8, y - 7.6]], [[x + .5, y - 2], [x + .8, y - 7.6]]], { sw: .25 }); }
  f.shape([[1, 102.6], [5.4, 102.4], [6, 98.6], [3, 97], [.6, 98.8]], GOLD, { sw: .5 });
  // The near arm: the hand goes into the pocket up to its knuckles, the thumb stays out.
  hand(f, -17.4, 99.6, { turn: 14 }); const pocket = f.shape([[-20, 91.4, 1], [-5.6, 90, 1], [-5.4, 74], [-8, 71.4], [-17.6, 72.4], [-20, 75]], GOWN, { sw: .5 }); f.shade(pocket, [[-24, 94], [-13, 92], [-13.6, 70], [-24, 70]], { op: .4, sw: .5 }); f.shape([[-20.6, 93, 1], [-5.2, 91.6, 1], [-5.4, 87.4, 1], [-20.4, 88.6, 1]], QUILT, { sw: .5 });
  f.shape([[-14.2, 98.2], [-11.8, 95.2], [-10.4, 90.4], [-11, 86.4], [-12.6, 86.4], [-13.6, 90], [-15, 94]], SKIN, { sw: .46 });
  tube(f, [[-13, 147.6, 5.2], [-19, 136, 6.6], [-22.8, 118, 6.6], [-20.4, 106, 6.2], [-18.4, 101, 5.8]], GOWN, { sleeve: true }); f.shape([[-26, 107.6, 1], [-13.6, 109.6, 1], [-11.4, 100, 1], [-23.6, 97.4, 1]], QUILT, { sw: .55 }); f.lines([[[-26, 124], [-20, 121], [-18.6, 117]]], { sw: .4 });
  // The far hand round the bowl of the pipe.
  tube(f, [[22.6, 134, 6.2], [21.4, 141, 6], [21, 145, 5.8]], QUILT, { op: 0 }); pipe(f, 5.6, 163); grip(f, 17, 155.4, { wx: 3.8, wy: -10.6, size: .94, thumb: false }); smoke(f, 18, 165);
  f.put({ x: 0, y: 158 }, () => holmesHead(f));
}

/** Dressed to go out, but for the cape and the cap that hang by the front door: a black frock
 *  coat over a grey waistcoat, one hand on the lapel. */
function holmesIndoors(f) {
  const COAT = '#2b2831', FACING = '#1c1a22', TROUSERS = '#5d5861';
  shoe(f, 10, 9.4); shoe(f, -9.8, 8.4); tube(f, [[8, 80, 9], [9, 40, 8], [9.6, 7.4, 7.4]], TROUSERS); tube(f, [[-8.4, 80, 9.4], [-9.4, 40, 8.4], [-9.8, 6.4, 7.8]], TROUSERS); f.shape([[-16, 98, 1], [12, 98, 1], [15, 78, 1], [1.4, 74, 1], [-1, 74, 1], [-17.6, 78, 1]], TROUSERS, { sw: 0 }); f.line([[0, 96], [.6, 84], [.2, 72]], { sw: .5 }).line([[.4, 76], [-5, 72]], { sw: .4 });
  f.shape([[-13, 150], [9, 150], [9, 92], [-13, 92]], '#77747c', { sw: 0 }); const vest = f.shape([[-9, 146], [8, 146], [9.6, 118], [9, 96], [4.6, 91, 1], [2, 94, 1], [-2, 90.6, 1], [-10, 95], [-11, 118]], '#77747c'); f.hatch(vest, { angle: 60, gap: 2.4, sw: .22, op: .5 });
  neck(f, 0, 158, SKIN); f.shape([[-6, 154], [5, 154], [6.4, 144], [2.4, 129], [-4, 142]], LINEN, { sw: .5 }); collar(f, 0, 157, '#8c2434'); f.line([[2.2, 129], [3, 112], [2.2, 94]], { sw: .5 }); for (const y of [124, 116, 108, 100]) f.dot(4.6, y, .8, '#1d1a20', .3);
  f.line([[4.4, 112], [7.4, 108.6], [10.4, 110.6]], { sw: 1.3 }).line([[4.4, 112], [7.4, 108.6], [10.4, 110.6]], { sw: .7, stroke: GOLD });
  const right = f.shape([[5, 156.4], [11, 152.4], [17, 147], [17.6, 136], [15.4, 118], [13.8, 103], [17, 80], [19.6, 53, 1], [9.4, 51, 1], [8.4, 78], [8.4, 100], [9.4, 122], [6.4, 140]], COAT); f.hatch(right, { angle: 70, gap: 1.8, sw: .22, op: .5 });
  const left = f.shape([[-5.4, 157], [-14, 152.6], [-20.6, 147], [-22, 134], [-19.4, 116], [-17.6, 102], [-20.4, 78], [-23, 52, 1], [-9, 49.6, 1], [-8, 78], [-8.6, 100], [-8.4, 120], [-5, 140]], COAT); f.shade(left, [[-26, 156], [-15, 153], [-14, 128], [-12.6, 101], [-15, 44], [-32, 44]], { tone: .34, gap: 1.7 });
  f.lines([[[-17.4, 102], [-12, 100], [-8.6, 100.6]], [[8.4, 100.6], [11, 100.2], [13.8, 102]], [[-13, 98], [-15, 74], [-15.6, 54]], [[12, 98], [13.6, 74], [14.4, 54]]], { sw: .5, stroke: '#6f7488', op: .9 });
  f.shape([[4.6, 157], [8.4, 154.6], [12.4, 144], [10, 140.6], [11.6, 137], [8.6, 118, 1], [5.8, 136], [4.8, 148]], FACING, { sw: .55 }); f.shape([[-5, 157.6], [-10, 154.6], [-13.4, 144], [-10.8, 140.4], [-12.4, 136], [-8, 117, 1], [-4.6, 138], [-4.6, 150]], FACING, { sw: .55 });
  // The far hand holds the lapel, the near one hangs.
  tube(f, [[10.6, 148, 5], [18.8, 134, 6.4], [22.6, 119, 6.2], [18.6, 114.4, 5.4]], COAT, { sleeve: true }); tube(f, [[21, 113, 5.8], [16.6, 119.6, 5.4], [13.4, 126, 4.8]], COAT, { sleeve: true }); f.put({ x: 13.4, y: 126, turn: 28 }, () => f.shape([[-5, 1.8], [5, 1.8], [4.8, -1.6], [-4.8, -1.6]], LINEN, { sw: .45 })); grip(f, 9, 132.6, { wx: 3.6, wy: -8, turn: 12, size: .9, thumb: false });
  tube(f, [[-13.4, 148, 5.2], [-20, 135, 6.6], [-23, 116, 6.2], [-22.6, 97, 5.6]], COAT, { tone: .34, sleeve: true }); f.shape([[-27.8, 98.4], [-17.4, 98.8], [-17.6, 95.2], [-27.6, 94.6]], LINEN, { sw: .45 }); hand(f, -22.6, 95.6, { curl: .5, turn: 4 }); f.lines([[[-28.6, 121], [-24, 118], [-21, 119]]], { sw: .5, stroke: '#6f7488' });
  f.put({ x: 0, y: 158 }, () => holmesHead(f));
}

function holmesStreet(f) {
  shoe(f, 10, 9.4); shoe(f, -9.8, 8.4); tube(f, [[8, 45, 8.6], [8.8, 27, 7.6], [9.4, 7.6, 7.2]], '#4a4148'); tube(f, [[-8, 45, 9], [-9, 27, 8], [-9.6, 6.6, 7.6]], '#4a4148');
  const coat = f.shape([[-10, 140], [-17, 112], [-18.4, 84], [-22, 52], [-23.6, 30, 1], [-12, 26.6], [0, 26.6], [4, 28, 1], [12, 27], [20, 30, 1], [18.6, 56], [15.4, 86], [14, 112], [10, 140]], CAPE);
  checks(f, coat); f.shade(coat, [[-28, 142], [-10, 142], [-9, 100], [-11, 64], [-12, 20], [-32, 20]], { op: .4 });
  f.line([[3, 106], [3.4, 66], [3.8, 28]], { sw: .7 }).lines([[[-9, 90], [-11, 60], [-12, 34]], [[9.6, 90], [12, 60], [13, 34]]], { sw: .45, op: .8 }); for (const y of [92, 78, 64]) f.dot(6.4, y, 1.1, '#3b2414', .4);
  // Cane, and the hand that holds it, under the edge of the cape.
  f.line([[-26, 93], [-27.4, 48], [-28.6, 1]], { sw: 2.5 }).line([[-26, 93], [-27.4, 48], [-28.6, 3]], { sw: 1.4, stroke: '#6d4122' }); f.line([[-28.5, 3], [-28.6, .6]], { sw: 2, stroke: GOLD });
  f.shape([[-28.4, 94], [-23.4, 94], [-23, 97.6], [-25.8, 99.6], [-28.8, 97.6]], GOLD, { sw: .45 }); grip(f, -26, 90, { wx: 4.4, wy: 11, skin: '#4a3024', thumb: false }); tube(f, [[-18.6, 120, 6.6], [-21, 107, 6.4], [-21.6, 98.6, 5.8]], CAPE);
  caped(f);
}
/** The cape, whose hem hides the arms down to the elbow, with the scarf and the head. */
function caped(f) {
  const cape = f.shape([[-6, 157], [-15, 153], [-22, 146], [-27, 128], [-30.6, 106, 1], [-22, 101.6], [-10, 100], [2, 101], [4, 102, 1], [12, 101], [20.6, 102], [27.4, 105, 1], [24, 126], [18.6, 145], [12, 152.6], [5, 157]], CAPE);
  checks(f, cape); f.shade(cape, [[-32, 158], [-16, 154], [-17, 130], [-18.6, 96], [-36, 96]], { op: .4 });
  f.lines([[[3.4, 152], [4, 128], [3.8, 102]], [[-9, 148], [-12, 126], [-12.6, 103]], [[13, 147], [15.6, 126], [16.4, 104]], [[-17, 146], [-21, 126], [-23, 105]]], { sw: .5, op: .85 }); f.dot(6, 144, 1.2, '#3b2414', .4); f.dot(6.6, 134, 1.2, '#3b2414', .4);
  // Collar, turned up a little, and a scarf.
  neck(f, 0, 158, SKIN); f.shape([[-7, 160], [-10.6, 155], [-7, 149], [0, 146.6], [6, 149], [8, 155], [5.6, 159], [2, 155.6], [-3, 155.6]], '#8c2434');
  f.shape([[-7.6, 160.4], [-12.6, 154], [-10, 147], [-1, 144, 1], [-2, 149], [-7, 153.6]], '#b3986a'); f.shape([[6.4, 159.4], [10.6, 154], [9.6, 148], [2.6, 144, 1], [3, 149], [6, 153]], '#b3986a');
  f.put({ x: 0, y: 158 }, () => holmesHead(f, { hat: true }));
}

const WORN = { gap: 4.4, op: .5, edge: 0 };
const MEDAL = (f, s, edge) => f.inside(s, () => { let k = 0; const [x0, x1, y0, y1] = box(s); for (let y = y0; y < y1; y += 8.6, k++) for (let x = x0 + (k % 2) * 4.6; x < x1; x += 9.2) f.raw(`<circle cx="${x.toFixed(1)}" cy="${(-y).toFixed(1)}" r="3" fill="none" stroke="#6f9ad4" stroke-width=".4"/><circle cx="${x.toFixed(1)}" cy="${(-y).toFixed(1)}" r="1.2" fill="none" stroke="#6f9ad4" stroke-width=".35"/>`); }, { sw: edge });
const box = s => [Math.min(...s.poly.map(p => p[0])), Math.max(...s.poly.map(p => p[0])), Math.min(...s.poly.map(p => p[1])), Math.max(...s.poly.map(p => p[1]))];
const gold = (f, line, w = 2) => f.line(line, { sw: w + 1 }).line(line, { sw: w, stroke: GOLD });
const toggles = (f, list) => { for (const [x, y, t = 0] of list) f.put({ x, y, turn: t }, () => { f.line([[-4.6, 0], [4.6, 0]], { sw: 2 }).line([[-4.6, 0], [4.6, 0]], { sw: 1.2, stroke: GOLD }); f.dot(0, 0, 1.3, '#a3262b', .4); }); };

function chineseStanding(f) {
  slipper(f, 9.4, 9.4, BLACK); slipper(f, -9.8, 8.4, BLACK); tube(f, [[7.6, 60, 9], [8.6, 34, 8.6], [9, 15, 8]], '#2d3140'); tube(f, [[-8.4, 60, 9.4], [-9.4, 34, 9], [-10, 14, 8.4]], '#2d3140');
  const robe = f.shape([[-5, 155], [-14, 151.6], [-20.6, 145], [-21, 126], [-19, 100], [-21, 70], [-24.4, 44, 1], [-12, 41], [0, 40.4], [10, 41], [21, 44, 1], [18, 72], [15.4, 100], [16.6, 126], [16.6, 145], [11, 151.6], [5, 155]], SILK);
  MEDAL(f, robe); f.shade(robe, [[-28, 156], [-14, 153], [-13, 120], [-12, 90], [-14, 36], [-32, 36]], { op: .4 });
  f.lines([[[-8, 92], [-11, 66], [-12, 46]], [[-1, 88], [-1.6, 64], [-1, 46]], [[15, 60], [16.4, 48]]], { sw: .45, op: .8 });
  gold(f, [[-23.6, 46.4], [-12, 43.6], [0, 43], [10, 43.6], [20.4, 46.4]], 2.4); gold(f, [[1, 153], [7, 148], [12.4, 140], [12.6, 118], [12, 90], [13, 66], [14.4, 47]], 1.6); toggles(f, [[6, 148.6, -30], [12.4, 134], [12, 88], [12.8, 70]]);
  neck(f, 0, 157, SKIN); f.shape([[-6.6, 159], [-7.4, 153], [0, 150.6], [6, 152.4], [6, 157], [1.4, 154.4]], GOLD, { sw: .5 });
  // Hands inside the sleeves.
  tube(f, [[10, 145.6, 5], [17, 132, 6.8], [19, 117, 7.6], [11, 109, 8], [2, 108, 8.6]], SILK, { op: .3, sleeve: true, pattern: s => MEDAL(f, s, 0) }); gold(f, [[1.4, 100], [-1, 108], [1, 116]], 2.2);
  tube(f, [[-13, 146.4, 5.2], [-20, 132, 7.2], [-22.4, 116, 8], [-14, 107.6, 8.6], [-1.6, 108.6, 9]], SILK, { op: .35, sleeve: true, pattern: s => MEDAL(f, s, 0) }); gold(f, [[-1.6, 99.6], [.8, 108.6], [-1.6, 117.6]], 2.2); f.lines([[[-26, 122], [-19, 118], [-16, 113]], [[-22, 108], [-17, 111]], [[21, 122], [16, 118]]], { sw: .42 });
  f.put({ x: 0, y: 157 }, () => chineseHead(f));
}

function patches(f, list) { for (const [x, y, w, h, t, c] of list) f.put({ x, y, turn: t }, () => { f.shape([[-w, -h, 1], [w, -h, 1], [w, h, 1], [-w, h, 1]], c, { sw: .4 }); f.raw(`<rect x="${-w - .8}" y="${-h - .8}" width="${2 * w + 1.6}" height="${2 * h + 1.6}" fill="none" stroke="${INK}" stroke-width=".4" stroke-dasharray="1.3 .9"/>`); }); }
function knotty(f, a, b) { const m = k => [a[0] + (b[0] - a[0]) * k + (k * 7 % 1 - .5) * 1.2, a[1] + (b[1] - a[1]) * k], l = [0, .2, .4, .6, .8, 1].map(m); f.line(l, { sw: 3.4 }).line(l, { sw: 2.3, stroke: '#7a5a34' }); for (const k of [.3, .55, .8]) f.dot(...m(k), 1.5, '#5c4124', .4); }

function oldStanding(f) {
  shoe(f, 11.4, 9.4, { fill: '#3a2a20' }); shoe(f, -10, 8.4, { fill: '#3a2a20' }); tube(f, [[8, 36, 8.4], [10, 22, 8], [11, 6.6, 7.6]], '#4a4038'); tube(f, [[-10, 36, 8.8], [-10, 22, 8.4], [-10, 5.6, 8]], '#4a4038');
  knotty(f, [31, 88], [35, 1]);
  const coat = f.shape([[2, 144], [-10, 145], [-20, 137], [-24.6, 122], [-22, 102], [-20.4, 78], [-23, 48], [-25, 20], [-18, 16.6, 1], [-13, 19.6], [-7, 15.4, 1], [0, 18.6], [7, 15.6, 1], [12, 18.6], [19.6, 17, 1], [18.6, 46], [17, 78], [18.4, 102], [20, 122], [18, 137], [13, 143]], ULSTER);
  checks(f, coat, { gap: 4.4, op: .5 }); f.shade(coat, [[-30, 148], [-13, 146], [-15, 120], [-12.6, 88], [-14, 50], [-14, 10], [-32, 10]], { op: .35 });
  f.lines([[[6, 112], [6.4, 70], [5.6, 18]], [[-10, 104], [-12, 70], [-13, 32]], [[13, 90], [14, 56], [14.6, 28]]], { sw: .5, op: .85 }); for (const y of [104, 88, 72]) f.dot(9.6, y, 1.4, '#2c1c12', .4);
  patches(f, [[-8, 58, 5, 6, 6, '#8a5a3a'], [12.6, 44, 3.6, 4.6, -5, '#4e5a48']]);
  f.shape([[-2, 145], [-9.6, 141], [-8, 126], [6, 111, 1], [15, 124], [18, 136], [16, 143], [10, 134], [4, 130]], '#83744f'); f.line([[-2, 145], [3, 128], [6, 111.6]], { sw: .5 }).line([[16.4, 143], [10, 128], [6, 111.6]], { sw: .5 });
  neck(f, 9, 146, SKIN);
  tube(f, [[12.4, 136, 4.8], [18.6, 122, 6.2], [24, 108, 6.4], [28.6, 95, 6]], ULSTER, { op: .3, sleeve: true, pattern: s => checks(f, s, WORN) }); f.shape([[28, 92], [34, 92], [35, 95.6], [31, 97.6], [27.4, 95.6]], '#7a5a34', { sw: .5 }); grip(f, 31.4, 87.6, { wx: 3, wy: 7, flip: true, thumb: false });
  tube(f, [[-12.2, 139, 5.4], [-20, 126, 7], [-24, 108, 7], [-23, 89, 6.4]], ULSTER, { op: .35, sleeve: true, pattern: s => checks(f, s, WORN) }); patches(f, [[-26, 107, 3.6, 4.6, 8, '#4e5a48']]); hand(f, -23, 90, { curl: .7, turn: 4 });
  f.put({ x: 10, y: 148 }, () => oldHead(f));
}

function suitLegs(f, fill = TWEED) {
  shoe(f, 11, 9.4, { fill: '#3a2218' }); shoe(f, -10.6, 8.4, { fill: '#3a2218' });
  f.shape([[-19, 96], [17, 96], [17.4, 80], [6, 66], [-4, 66], [-19.6, 80]], fill, { sw: 0 });
  tube(f, [[9.4, 74, 9.4], [10.2, 44, 8.6], [11, 7, 8]], fill); tube(f, [[-9.8, 76, 10.4], [-10.4, 44, 9.2], [-10.8, 6, 8.6]], fill); f.shape([[-20, 92], [17.4, 92], [18, 74, 1], [1, 72.4, 1], [-20.2, 76, 1]], fill, { sw: 0 });
  f.line([[-20, 90], [-20.2, 75]], { sw: .62 }).line([[17.6, 90], [18.6, 73]], { sw: .62 }).line([[0, 94], [.6, 82], [.2, 71]], { sw: .5 }).line([[.4, 74], [-5, 70]], { sw: .4 }).line([[1, 75], [6, 72]], { sw: .4 });
}
/** The paper folded and carried under the near arm: the arm holds it against the ribs, the forearm
 *  comes forward along it, the hand lies on its lower edge with the thumb up. The title is on top,
 *  and reads from the left also when the whole figure is mirrored. */
function tucked(f, { cloth, cuff, lap, skin, tone = .24, w = 0 }) {
  f.put({ x: -13, y: 108.6, turn: 7 }, () => {
    f.shape([[-22.6, 8, 1], [23.4, 9.6, 1], [24.2, -7.6, 1], [-22.6, -9, 1]], '#cfc4a6', { sw: .5 }); const s = f.shape([[-22.6, 9, 1], [22.4, 9, 1], [22.8, -8.4, 1], [-22.6, -9, 1]], '#ece3cb');
    f.inside(s, () => {
      f.raw(`<text transform="translate(21 -3.6)${f.back ? ' scale(-1 1)' : ''}" text-anchor="${f.back ? 'start' : 'end'}" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="4.2" fill="${INK}">DAILY CHRONICLE</text>`); f.line([[-24, 2.6], [21.6, 2.6]], { sw: .34 }).line([[-24, 1.9], [21.6, 1.9]], { sw: .34 });
      for (let c = 0; c < 4; c++) for (let i = 0; i < 6; i++) f.line([[20.6 - c * 8, .2 - i * 1.5], [14.4 - c * 8 + (i * 5 + c * 3) % 4 * .5, .2 - i * 1.5]], { sw: .36, op: .65 });
      f.shape([[-24, 9], [-2, 9], [-7, 1], [4, -3], [22, -4.4], [23, -9], [-24, -9]], '#1a0f1c', { sw: 0, op: .18 });
    });
  });
  tube(f, [[-15.6, 140.4, 5.8 + w], [-24.2, 126, 7.8 + w], [-28, 112.6, 7.6 + w], [-22.6, 103.8, 7.2 + w], [-9.6, 103, 6 + w]], cloth, { sleeve: true, tone });
  f.lines([[[-22.6, 112], [-26, 110.6], [-30.4, 111.4]], [[-21.6, 109.4], [-25.4, 107], [-28.6, 106.4]]], { sw: .42, op: .8 });
  hand(f, -8.4, 103.2, { turn: 94, skin, curl: .35, size: .96 }); f.shape([[-11.4, 109.8 + w], [-7.4, 109.2 + w], [-7, 97.2 - w], [-11, 96.8 - w]], cuff, { sw: lap ? .5 : .45 });
}
function waistcoat(f, x, y, h) {
  const v = f.shape([[x - 8, y], [x + 8, y], [x + 10, y - h * .5], [x + 9, y - h + 4], [x + 4.6, y - h, 1], [x + 1.4, y - h + 4, 1], [x - 2.4, y - h - 1, 1], [x - 10, y - h + 3], [x - 11, y - h * .5]], MUSTARD); f.inside(v, () => { f.hatch(v, { angle: 45, gap: 2, sw: .22, op: .5 }); });
  f.line([[x + 1.8, y - 14], [x + 2.4, y - h * .5], [x + 1.6, y - h + 4]], { sw: .5 }); for (let i = 0; i < 5; i++) f.dot(x + 3.6, y - 17 - i * (h - 22) / 5, .75, '#4a2f1c', .3); return v;
}
function watsonHome(f, paper) {
  suitLegs(f); waistcoat(f, 0, 146, 58);
  f.shape([[-7, 148], [7, 148], [3, 128], [.6, 126], [-3, 129]], LINEN, { sw: .5 }); neck(f, 0, 148, RUDDY, 6); collar(f, 0, 147, '#3f5a3a');
  f.line([[-8.6, 107], [-3, 103], [2.4, 107]], { sw: 1.4 }).line([[-8.6, 107], [-3, 103], [2.4, 107]], { sw: .8, stroke: GOLD });
  // The jacket, open.
  tube(f, [[13.4, 139.4, 5.4], [20.6, 124, 7.4], [23.4, 108, 7], [20.4, 96.6, 6.4]], TWEED, { sleeve: true });
  const right = f.shape([[7, 149], [15, 145], [22.6, 138], [22, 118], [19.4, 98], [20.4, 80], [18, 73], [11, 74], [9.4, 88], [10.4, 104], [8, 120], [6.6, 136]], TWEED); f.hatch(right, { angle: 70, gap: 1.8, sw: .22, op: .5 });
  const left = f.shape([[-7, 149], [-17, 145], [-25, 138], [-25, 118], [-22.4, 98], [-23.6, 79], [-20, 71.6], [-10, 72], [-7, 82], [-8, 102], [-6.4, 118], [-7, 136]], TWEED); f.shade(left, [[-30, 150], [-17, 146], [-16, 118], [-14, 96], [-15, 66], [-32, 66]], { gap: 1.7 });
  f.shape([[6.6, 149.6], [10.6, 146], [13.6, 136], [11, 132.6], [12.6, 129.4], [8.6, 114, 1], [6.4, 130], [5.6, 142]], '#9a6b43', { sw: .5 }); f.shape([[-7, 149.6], [-12.4, 146], [-14.6, 136], [-11.6, 132.6], [-13, 129], [-6.6, 113, 1], [-5, 130], [-5.8, 142]], '#9a6b43', { sw: .5 });
  // One hand in the pocket, the other hanging.
  hand(f, 19.4, 95.6, { flip: true, turn: -12, skin: RUDDY }); const flap = f.shape([[11.4, 87.4, 1], [22.4, 88.6, 1], [21, 75], [17.6, 73.4], [11.6, 74.4]], TWEED, { sw: .5 }); f.hatch(flap, { angle: 70, gap: 1.8, sw: .22, op: .5 }); f.shape([[11.2, 88.6, 1], [22.8, 89.8, 1], [22.6, 86.4, 1], [11.2, 85.2, 1]], '#9a6b43', { sw: .5 }); f.shape([[16.6, 94], [14.4, 91], [13.4, 86.4], [14.4, 83.4], [15.8, 84], [16.8, 88], [18, 91.4]], RUDDY, { sw: .46 }); f.shape([[13.6, 98.4], [26, 96.8], [25.6, 92.8], [13.6, 94.4]], LINEN, { sw: .45 });
  if (paper) tucked(f, { cloth: TWEED, cuff: LINEN, skin: RUDDY });
  else {
      tube(f, [[-15.6, 140.4, 5.8], [-23.4, 126, 7.8], [-27, 106, 7.4], [-26.6, 86, 6.8]], TWEED, { sleeve: true });
    f.shape([[-32.6, 87], [-20.4, 88], [-20.6, 84], [-32.4, 82.8]], LINEN, { sw: .45 }); hand(f, -26.4, 84.6, { skin: RUDDY, curl: .5, turn: 4 }); f.lines([[[-33, 112], [-28, 109], [-25, 110]], [[-29, 96], [-23, 98]]], { sw: .42 });
  }
  f.put({ x: 0, y: 148.5 }, () => watsonHead(f));
}
/** Double-breasted, down to the knee, without its sleeves. */
function overcoat(f) {
  const coat = f.shape([[-7, 149], [-17, 145.4], [-26, 138], [-26.4, 118], [-24, 98], [-26, 70], [-28, 44, 1], [-14, 40.6], [2, 40.6], [12, 41], [24, 44, 1], [22.4, 70], [20.6, 98], [23, 118], [23, 138], [15, 145.4], [7, 149]], NAVY);
  f.shade(coat, [[-34, 152], [-17, 147], [-16, 118], [-14, 96], [-16, 34], [-36, 34]], { tone: .34 }); f.lines([[[9, 124], [9.6, 90], [10, 41]], [[-10, 92], [-13, 66], [-14, 44]], [[16, 90], [18, 64], [18, 46]]], { sw: .55 }); f.lines([[[-6, 92], [-8, 66]], [[14, 84], [15, 62]]], { sw: .5, stroke: '#6b7ba6', op: .8 });
  for (const y of [112, 97, 82]) { f.dot(5, y, 1.4, GOLD, .4); f.dot(-7, y + .4, 1.4, GOLD, .4); }
  neck(f, 0, 148, RUDDY, 6); f.shape([[-7, 146], [6.6, 146], [3, 126], [-1, 124], [-4, 129]], LINEN, { sw: .5 }); collar(f, 0, 147, '#3f5a3a');
  f.shape([[6.4, 150.4], [11, 147], [16.4, 137], [12.6, 133], [14.4, 128.6], [9, 118, 1], [3, 124], [5.8, 140]], '#1d2438', { sw: .55 }); f.shape([[-7, 150.4], [-13, 147], [-17, 137], [-13.4, 132.6], [-15, 128], [-1, 119], [9, 118, 1], [-2, 127], [-6, 140]], '#1d2438', { sw: .55 });
}
function watsonStreet(f, paper) {
  suitLegs(f); tube(f, [[13.4, 139.4, 5.6], [21.4, 124, 8], [24.6, 106, 7.8], [20.4, 92, 7.2]], NAVY, { sleeve: true });
  overcoat(f);
  f.shape([[13, 90.4], [23, 92], [23, 87], [13, 85.6]], '#1d2438', { sw: .5 });
  if (paper) tucked(f, { cloth: NAVY, cuff: '#1d2438', lap: true, skin: '#6d4a30', tone: .34, w: .7 });
  else {
      tube(f, [[-16, 140.4, 6.2], [-24, 126, 8.4], [-28.4, 106, 8], [-28.2, 85, 7.6]], NAVY, { tone: .34, sleeve: true });
    f.shape([[-35, 90], [-21.4, 91], [-21.6, 84.4], [-35, 83]], '#1d2438', { sw: .5 }); hand(f, -28, 84.6, { skin: '#6d4a30', curl: .5, turn: 4 }); f.line([[-34, 112], [-29, 109], [-26, 110]], { sw: .5, stroke: '#6b7ba6' });
  }
  f.put({ x: 0, y: 148.5 }, () => watsonHead(f, { hat: true }));
}

/** Lestrade's light dustcoat, open over the dark suit of Scotland Yard; from the neck down to the hem. */
function dustcoat(f, hem = 50) {
  f.shape([[-13, 142], [13, 142], [14, 118], [12, 92], [-13, 92]], SERGE, { sw: 0 }); f.shape([[-6.4, 146], [6.4, 146], [3, 128], [.4, 125], [-3, 128]], LINEN, { sw: .5 }); neck(f, 0, 148, SALLOW, 5.2); collar(f, 0, 147, '#5e2a48');
  f.shape([[5, 144], [9.4, 138], [8, 126], [1.6, 117, 1], [2.6, 127]], '#4a4a58', { sw: .5 }); f.shape([[-5.4, 144], [-9.6, 138], [-8, 126], [1.6, 117, 1], [-2.4, 128]], '#4a4a58', { sw: .5 }); f.line([[1.6, 117], [2.4, 104], [2, 92]], { sw: .5 }); for (const y of [112, 104, 96]) f.dot(4.4, y, .85, '#15131a', .3);
  f.line([[4, 108], [8, 104.6], [11.6, 107]], { sw: 1.2 }).line([[4, 108], [8, 104.6], [11.6, 107]], { sw: .7, stroke: '#c9c7c2' });
  const right = f.shape([[6, 148.6], [13, 145], [19.4, 138.6], [19.4, 120], [17.4, 100], [19, 74], [20.6, hem, 1], [9.6, hem - 2.4, 1], [10, 80], [10.6, 104], [9.4, 124], [6, 138]], DUST); f.hatch(right, { angle: 72, gap: 2, sw: .22, op: .5 });
  const left = f.shape([[-6, 148.6], [-14, 145], [-21, 138.4], [-21.4, 120], [-19.4, 100], [-21.4, 74], [-23, hem, 1], [-11, hem - 3, 1], [-10.6, 80], [-11, 104], [-9.6, 124], [-6, 138]], DUST); f.shade(left, [[-28, 150], [-14.6, 146], [-14.6, 120], [-13, 96], [-15, hem - 8], [-30, hem - 8]], { gap: 1.8 });
  f.lines([[[-14, 96], [-15.6, 72], [-15, hem + 3]], [[15, 96], [16, 72], [16, hem + 4]]], { sw: .4, op: .8 }); for (const y of [118, 104, 90]) f.dot(12.4, y, 1.1, '#6b5233', .35);
  f.shape([[5.6, 149.4], [9.8, 146.6], [13.6, 137], [11, 133.6], [12, 129.6], [8.4, 118, 1], [6, 132], [4.8, 142]], '#d2be9a', { sw: .52 }); f.shape([[-6, 149.4], [-11, 146.6], [-14.6, 137], [-11.6, 133.4], [-12.8, 129.4], [-8.6, 117, 1], [-6, 132], [-5, 142]], '#b59d75', { sw: .52 });
}
/** Lestrade on his feet, small and straight: the notebook ready, the pencil behind it. */
function lestradeStanding(f) {
  f.put({ size: .945 }, () => {
    // Dark trousers into leather leggings, as for a day in the country; the left foot turns in.
    shoe(f, 9.6, 9.4, { fill: '#2b1d17', size: .95 }); shoe(f, -9.4, 8.4, { fill: '#2b1d17', size: .95, turn: 7 });
    for (const [x, w, k] of [[9.4, 7.6, 1], [-9.6, 8, 0]]) { tube(f, [[x - .6, 84, w + 1], [x, 58, w], [x, 34, w - .6]], SERGE); const g = tube(f, [[x, 38, w - .6], [x + .2, 24, w - .2], [x + (k ? .6 : 0), 6.4, w - 1.4]], '#7b5232'); f.inside(g, () => f.lines([[[x + 3.4, 40], [x + 3.8, 22], [x + 3.4, 6]]], { sw: .5 })); for (const y of [32, 26, 20, 14]) f.dot(x + 4.8, y, .6, GOLD, .25); }
    f.shape([[-17, 96], [16, 96], [16.4, 82], [1, 72], [-17.6, 82]], SERGE, { sw: 0 });
    dustcoat(f);
    // The far arm holds the notebook up, where he can read it.
    tube(f, [[12.6, 139, 5], [19.4, 124, 6.8], [21.6, 111, 6.4], [15.6, 103, 5.6]], DUST, { sleeve: true }); f.put({ x: 9, y: 106, turn: 12 }, () => { f.shape([[-6.4, -6, 1], [5.6, -6, 1], [5.6, 8.6, 1], [-6.4, 8.6, 1]], '#1c1a20', { sw: .6 }); f.shape([[-5.4, -5, 1], [5.4, -5, 1], [5.4, 9.4, 1], [-5.4, 9.4, 1]], '#ece3cb', { sw: .5 }); f.lines([6.6, 4.2, 1.8, -.6].map(y => [[-4, y], [3.6 - (y < 0 ? 3 : 0), y]]), { sw: .42, op: .75 }); f.line([[-5.8, 9.4], [5.8, 9.4]], { sw: 1.4, stroke: '#8c2434' }); }); fist(f, 12.4, 99, { turn: 150, skin: SALLOW });
    tube(f, [[-13.8, 140, 5.4], [-20, 126, 7.2], [-22.4, 107, 6.8], [-20, 93, 6]], DUST, { sleeve: true }); f.shape([[-26, 94.6], [-14.6, 95.4], [-14.8, 91.6], [-25.8, 90.6]], LINEN, { sw: .45 }); hand(f, -20.2, 92.4, { skin: SALLOW, curl: .5, turn: 4, size: .94 }); f.line([[-27.4, 112], [-22.6, 109.4], [-19.6, 110.4]], { sw: .42 });
    f.put({ x: 0, y: 148.4 }, () => lestradeHead(f));
  });
}

const BRAID = '#0d0f18', SHEEN = '#66739f', FLUSH = '#dd9a78';
/** A cord of black braid with the light on it. */
const cord = (f, list, w = 1.5) => f.lines(list, { sw: w, stroke: BRAID }).lines(list.map(l => l.map(([x, y]) => [x - .1, y + .28])), { sw: .32, stroke: SHEEN });
/** Straker on his feet, square as on a quarterdeck: chest out, one hand behind his back, the
 *  gloves in the other. The patrol jacket of the officers, with its frogs of braid. */
function strakerStanding(f) {
  shoe(f, 11.4, 9.4, { size: 1.04 }); shoe(f, -11, 8.4, { size: 1.04 }); f.shape([[-20, 96], [19, 96], [19, 80], [6, 66], [-4, 66], [-20.4, 80]], '#20263c', { sw: 0 });
  tube(f, [[10, 82, 10.4], [11, 46, 9], [11.6, 7, 8]], '#20263c'); tube(f, [[-10.4, 82, 11], [-11, 46, 9.6], [-11.2, 6, 8.6]], '#20263c'); f.line([[18.8, 78], [19.4, 46], [19, 10]], { sw: 1.3, stroke: BRAID }).line([[-3, 74], [-4.2, 44], [-4.6, 10]], { sw: .4, stroke: SHEEN, op: .7 });
  // The far arm goes behind the back.
  tube(f, [[15, 139.6, 6], [24.6, 126, 8], [27.4, 111, 7.6], [20, 98, 7]], NAVY, { tone: .3, sleeve: true }); f.lines([[[31, 118], [27, 113.4], [22, 112]], [[31.6, 111.4], [27, 109]]], { sw: .45, stroke: SHEEN, op: .9 });
  const coat = f.shape([[-7, 150], [-17, 146], [-26.4, 138.6], [-27, 120], [-24.6, 104], [-25, 92], [-26.6, 77, 1], [-12, 74.4], [4, 74], [16, 74.6], [26, 77.4, 1], [24.6, 92], [25.8, 104], [25.6, 118], [24.4, 138.6], [16, 146], [7, 150]], NAVY);
  f.shade(coat, [[-36, 154], [-17, 148], [-16, 122], [-14.4, 100], [-16, 70], [-36, 70]], { tone: .34 }); f.lines([[[21.4, 116], [22.6, 107], [22, 98]], [[-15, 92], [-17, 78]], [[15.4, 92], [17, 78]]], { sw: .5, stroke: SHEEN, op: .7 });
  // The edge in the middle, and the frogs on both sides of it: shorter as they go down.
  cord(f, [[[4.4, 147], [6, 126], [6.4, 106], [5.4, 92], [5.8, 74.6]]], 1.7);
  for (let i = 0; i < 6; i++) { const y = 139 - i * 6.7, x = 5 + Math.min(i, 2) * .5, R = 15.4 - i * .85, L = 21 - i * 1.3; cord(f, [[[x, y], [x + R * .5, y + .7], [x + R, y + 1.8]], [[x, y - 1.9], [x + R * .5, y - 1.2], [x + R, y + 1.8]], [[x, y], [x - L * .5, y + .6], [x - L, y + 1.6]], [[x, y - 1.9], [x - L * .5, y - 1.3], [x - L, y + 1.6]]], 1.05); for (const [a, b] of [[x + R + .8, y + 1.9], [x - L - .9, y + 1.7]]) { f.dot(a, b, 1.5, BRAID); f.dot(a, b, .6, NAVY); } f.shape([[x - 2, y - .2], [x, y + .8], [x + 2, y - .2], [x, y - 1.9]], BRAID, { sw: .3 }); f.line([[x - 1.2, y + .1], [x + .8, y + .2]], { sw: .3, stroke: SHEEN }); }
  // The belt with its clasp, the chain of the whistle.
  const belt = f.shape([[-25.2, 101.6], [-8, 98.4], [8, 98], [25.6, 101], [25.4, 95.4], [8, 92.2], [-8, 92.6], [-25, 95.8]], '#17151a', { sw: .6 }); f.inside(belt, () => f.line([[-25, 100], [-8, 97], [8, 96.6], [25, 99.4]], { sw: .4, stroke: '#7a7d8e' })); f.shape([[1.4, 98.6, 1], [10, 98.6, 1], [10, 91.6, 1], [1.4, 91.6, 1]], '#cfccc2', { sw: .55 }); f.dot(5.7, 95.1, 2.1, '#a9a69c', .4); f.dot(5.7, 95.1, .8, '#e9e6da', .25);
  f.line([[7, 128], [10.6, 121.6], [15.4, 122.6], [16.6, 127]], { sw: 1.3 }).line([[7, 128], [10.6, 121.6], [15.4, 122.6], [16.6, 127]], { sw: .7, stroke: '#d6d5cf' });
  // The stand collar holds the chin up.
  neck(f, 0, 149, FLUSH, 6.4); const c = f.shape([[-8.6, 150.6], [-7.8, 144], [0, 140.8], [5, 141.6], [8.4, 144.6], [8.6, 150], [4.6, 146.6], [-1, 146.2]], NAVY); f.shade(c, [[-12, 153], [-4, 149], [-3.6, 139], [-12, 139]], { tone: .34, op: 0 }); cord(f, [[[-8, 149], [-1, 144.9], [4.6, 145.3], [8.3, 148.6]]], 1);
  // The near arm, with the knot of braid on its cuff, and the gloves.
  tube(f, [[-16.4, 140.8, 6.4], [-25.4, 126, 8.6], [-29.6, 106, 8], [-29, 86, 7.2]], NAVY, { tone: .34, sleeve: true }); f.line([[-35.6, 112], [-31, 109], [-27.6, 110]], { sw: .5, stroke: SHEEN }); cord(f, [[[-35.8, 90.4], [-29, 91.8], [-22.2, 91.2]], [[-34, 91], [-29.6, 98], [-28.6, 104], [-30.4, 106.6], [-31.6, 104], [-29.4, 98], [-24, 91.6]]], 1.1);
  f.shape([[-31.6, 78], [-26, 78.4], [-24.4, 72], [-24.8, 63], [-26.2, 60.6], [-27.4, 63.4], [-28.4, 59.6], [-30, 62.6], [-31.6, 60.8], [-32.6, 66], [-32.2, 72]], '#efe9da', { sw: .5 }); f.lines([[[-27.4, 63.6], [-27, 70]], [[-30, 63], [-29.6, 70.4]], [[-31.8, 74], [-25.4, 74.4]]], { sw: .34 }); hand(f, -28.8, 85.6, { skin: FLUSH, curl: 1, turn: 2, size: 1.06 });
  f.put({ x: 0, y: 149.4 }, () => strakerHead(f));
}

// ---------------------------------------------------------------- seated
// Seen almost from the front, as the armchair is. What a seated figure needs is
// returned in two parts: `base` goes before the near arm of the chair, `front` after it.

/** From the neck to the lap; origin at the neck. */
const TORSO = {
  holmes(f) {
    const s = f.shape([[-6, -2], [-14, -5.4], [-20.6, -11], [-22, -24], [-19.4, -42], [-19, -62], [16, -62], [15.4, -40], [17.4, -22], [16.6, -11], [11, -5.6], [5, -2]], GOWN); f.shade(s, [[-26, 0], [-15, -5], [-13, -30], [-12, -66], [-32, -66]], { gap: 1.7 });
    neck(f, 0, 0, SKIN); f.shape([[-6, -4], [5, -4], [6.4, -18], [3, -40], [-4, -20]], LINEN, { sw: .5 }); collar(f, 0, -1, '#8c2434'); f.shape([[-2, -16], [4.6, -16], [3.2, -40]], '#4a4350', { sw: .5 });
    const r = f.shape([[5, -1.6], [8.6, -3.4], [11.6, -16], [9.4, -36], [7, -62, 1], [1, -62, 1], [3.6, -40], [6.4, -20], [5.4, -8]], QUILT), l = f.shape([[-6, -1], [-10.6, -4], [-12, -16], [-7, -36], [0, -62, 1], [6, -62, 1], [3.4, -46], [-1, -32], [-4.4, -18], [-5, -8]], QUILT);
    for (const q of [r, l]) f.inside(q, () => { for (const angle of [45, -45]) f.hatch(q, { angle, gap: 2.6, sw: .26, op: 1 }); });
    f.line([[-19, -55], [-6, -57], [4, -57], [15.6, -55]], { sw: 2.9 }).line([[-19, -55], [-6, -57], [4, -57], [15.6, -55]], { sw: 1.9, stroke: GOLD });
  },
  'china-man'(f) {
    const s = f.shape([[-5, -2], [-14, -5.4], [-20.6, -12], [-21, -31], [-20, -62], [17, -62], [16.6, -31], [16.6, -12], [11, -5.4], [5, -2]], SILK); MEDAL(f, s); f.shade(s, [[-28, 0], [-14, -4], [-13, -37], [-12, -66], [-32, -66]], { op: .4 });
    gold(f, [[1, -4], [7, -9], [12.4, -17], [12.6, -39], [12, -62]], 1.6); toggles(f, [[6, -8.4, -30], [12.4, -23]]); neck(f, 0, 0, SKIN); f.shape([[-6.6, 2], [-7.4, -4], [0, -6.4], [6, -4.6], [6, 0], [1.4, -2.6]], GOLD, { sw: .5 });
  },
  'old-man'(f) {
    const s = f.shape([[-2, -3], [-12, -4], [-21, -11], [-24, -26], [-22, -46], [-21, -62], [18, -62], [19, -44], [20, -26], [17, -11], [10, -4]], ULSTER); checks(f, s, { gap: 4.4, op: .5 }); f.shade(s, [[-30, 0], [-14, -4], [-15, -30], [-13, -66], [-32, -66]], { op: .35 });
    f.shape([[-5, -2], [-12, -7], [-10, -22], [3, -37, 1], [12, -24], [15, -12], [12, -5], [6, -12], [1, -16]], '#83744f'); f.line([[-5, -2], [0, -20], [3, -36.6]], { sw: .5 }).line([[12.6, -5], [7, -20], [3, -36.6]], { sw: .5 }); f.dot(6, -46, 1.4, '#2c1c12', .4); neck(f, -1, 0, SKIN);
  },
  watson(f) {
    f.shape([[-20, -60], [-21, -40], [-10, -10], [10, -10], [19, -40], [18, -60]], TWEED, { sw: 0 }); waistcoat(f, 0, -2, 58); f.shape([[-7, 0], [7, 0], [3, -20], [.6, -22], [-3, -19]], LINEN, { sw: .5 }); neck(f, 0, 0, RUDDY, 6); collar(f, 0, -1, '#3f5a3a');
    f.line([[-8.6, -41], [-3, -45], [2.4, -41]], { sw: 1.4 }).line([[-8.6, -41], [-3, -45], [2.4, -41]], { sw: .8, stroke: GOLD });
    const r = f.shape([[7, 1], [15, -3], [22.6, -10], [22, -30], [21, -50], [22, -62], [13, -62], [10.4, -44], [8, -28], [6.6, -12]], TWEED); f.hatch(r, { angle: 70, gap: 1.8, sw: .22, op: .5 }); const l = f.shape([[-7, 1], [-17, -3], [-25, -10], [-25, -30], [-23.4, -50], [-24, -62], [-12, -62], [-8, -46], [-6.4, -30], [-7, -12]], TWEED); f.shade(l, [[-30, 2], [-17, -2], [-16, -30], [-14, -66], [-32, -66]], { gap: 1.7 });
    f.shape([[6.6, 1.6], [10.6, -2], [13.6, -12], [11, -15.4], [12.6, -18.6], [8.6, -34, 1], [6.4, -18], [5.6, -6]], '#9a6b43', { sw: .5 }); f.shape([[-7, 1.6], [-12.4, -2], [-14.6, -12], [-11.6, -15.4], [-13, -19], [-6.6, -35, 1], [-5, -18], [-5.8, -6]], '#9a6b43', { sw: .5 });
  },
};
const HEAD = { holmes: holmesHead, 'china-man': chineseHead, 'old-man': oldHead, watson: watsonHead };
const SLEEVE = {
  holmes: (f, line) => { tube(f, line, GOWN, { sleeve: true }); }, watson: (f, line) => { tube(f, line, TWEED, { sleeve: true }); },
  'china-man': (f, line) => { tube(f, line, SILK, { sleeve: true, op: .35, pattern: s => MEDAL(f, s, 0) }); }, 'old-man': (f, line) => { tube(f, line, ULSTER, { sleeve: true, op: .35, pattern: s => checks(f, s, WORN) }); },
};
/** The end of a sleeve, with its cuff, and the hand that comes out of it. */
function cuff(f, who, x, y, turn) {
  f.put({ x, y, turn }, () => {
    if (who === 'watson') f.shape([[-1, 6.4], [3, 6], [3, -6], [-1, -6.4]], LINEN, { sw: .45 });
    else if (who !== 'old-man') f.shape([[-6, 7.6], [1, 7.4], [1.4, -7.4], [-6, -7.6]], who === 'holmes' ? QUILT : GOLD, { sw: .5 });
  });
}
const LEGS = { holmes: CLOTH, 'china-man': '#2d3140', 'old-man': '#4a4038', watson: TWEED };
/** The joints of somebody who sits in the chair, where its own perspective puts them. `f.at(n, v, z)`
 *  is a point of the chair in metres: n towards its near arm, v from the front to the back, z up.
 *  `ahead` and `up` are for who sits on somebody's knees, `wide` for who is underneath. */
function joints(f, { wide = 0, ahead = 0, up = 0 } = {}) {
  const at = (n, v, z) => f.at(n, v - ahead, z + up), side = k => ({ hip: at(k * .1, .46, .575), knee: at(k * (.13 + wide), 0, .555), ankle: at(k * (.12 + wide), -.03, .085), toe: at(k * (.14 + wide), -.25, 0), heel: at(k * (.12 + wide), .02, 0) });
  return { at, near: side(1), far: side(-1) };
}
/** One leg, bent at the knee: the thigh comes forward along the seat, the shin goes down to the floor. */
function leg(f, { hip: h, knee: k, ankle: a, heel, toe }, fill, foot) {
  const l = Math.hypot(k[0] - h[0], k[1] - h[1]), t = [(k[0] - h[0]) / l, (k[1] - h[1]) / l], u = [-t[1], t[0]], up = (p, w, o = 0) => [p[0] + u[0] * w + t[0] * o, p[1] + u[1] * w + t[1] * o];
  foot(a, Math.atan2(toe[1] - heel[1], toe[0] - heel[0]) * 57.3);
  const s = f.shape([up(h, 9), up(h, 9.2, l * .5), up(k, 7.8, -1), [k[0] + 8, k[1] + 2.4], [k[0] + 8.6, k[1] - 8], [(k[0] + a[0]) / 2 + 7.6, (k[1] + a[1]) / 2], [a[0] + 7.4, a[1] + 1.4, 1], [a[0], a[1] - .6], [a[0] - 6.8, a[1] + 2.4, 1], [(k[0] + a[0]) / 2 - 7.4, (k[1] + a[1]) / 2], [k[0] - 7.6, k[1] - 14], up(k, -8.6, -l * .4), up(h, -9)], fill);
  // The shin is in the shade of the knee, the calf and the underside of the thigh are dark.
  f.shade(s, [up(h, -2), up(k, -2.6, -4), [k[0] - 1, k[1] - 6], [k[0] - 1.6, k[1] - 24], [a[0] - 1.6, a[1] - 4], [a[0] - 14, a[1] - 4], [k[0] - 16, k[1] - 14], up(h, -14)], { op: .45 });
  f.lines([[[k[0] - 6.6, k[1] - 8], [k[0] - 1, k[1] - 6.6], [k[0] + 5, k[1] - 7.4]], [[k[0] - 6.4, k[1] - 11], [k[0] - 2, k[1] - 10.6]], [[a[0] - 5.4, a[1] + 8], [a[0], a[1] + 6.4], [a[0] + 5.4, a[1] + 7.4]]], { sw: .42, op: .8 });
}
/** A shoe seen from in front and above, pointing `turn` degrees from the right; origin at the ankle. */
function footing(f, who) {
  const [fill, sock] = who === 'holmes' ? ['#7a2430', '#2c2935'] : who === 'china-man' ? [BLACK, LINEN] : ['#3a2218', '#2c2935'];
  return ([x, y], turn) => f.put({ x, y, turn: turn + 40 }, () => {
    f.shape([[-4.4, 5, 1], [4.8, 5, 1], [5, -3], [-4, -4]], sock, { sw: .5 }); const s = f.shape([[-5, 1], [-6, -4], [-5.4, -8.6], [-1, -11.4], [5, -16], [10.6, -19], [14.4, -17.6], [14.6, -13.6], [11, -8], [7, -2.6], [4.8, .4], [0, -2]], fill);
    f.shade(s, [[-8, 0], [-3, -5], [3, -10], [9, -15], [15, -20], [0, -20], [-8, -12]], { op: 0, tone: .25 }); f.line([[-5.6, -7.4], [-1, -10.2], [5, -14.8], [10.4, -17.8], [14, -16.4]], { sw: .42, stroke: '#8b8f9c' });
    if (sock !== LINEN && who !== 'holmes') f.lines([[[2.6, -3.6], [6, -3]], [[4, -5.6], [7.4, -5]], [[5.6, -7.6], [9, -7]]], { sw: .42, stroke: '#8b8f9c' });
  });
}
/** The near leg thrown over the other: the thigh goes across, its knee is above the far one, and the shin
 *  hangs beyond it with the foot in the air. Thigh, knee and shin are one shape. */
function crossed(f, at, fill) {
  const h = at(.1, .44, .6), k = at(-.09, -.03, .7), a = at(-.19, -.16, .275);
  const unit = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, t = unit(h, k), s = unit(k, a);
  const T = (c, w, o = 0) => { const p = [h[0] + (k[0] - h[0]) * c, h[1] + (k[1] - h[1]) * c]; return [p[0] - t[1] * w + t[0] * o, p[1] + t[0] * w + t[1] * o]; }; // along the thigh, w upwards
  const C = (c, w, o = 0) => { const p = [k[0] + (a[0] - k[0]) * c, k[1] + (a[1] - k[1]) * c]; return [p[0] - s[1] * w + s[0] * o, p[1] + s[0] * w + s[1] * o]; }; // along the shin, w to its front
  // The foot follows the shin, its toe let down a little.
  f.put({ x: a[0], y: a[1], turn: Math.atan2(s[1], s[0]) * 57.3 + 90 - 32, size: 1.12 }, () => slipper(f, .4, -1, '#7a2430', '#2c2935'));
  const l = f.shape([T(0, 10), T(.4, 10.4), T(.8, 9.4), T(.97, 8.4), T(1, 5.4, 6.4), C(.07, 9.2), C(.24, 8), C(.55, 7), [...C(1, 6.6), 1], C(1, 0, 1.6), [...C(1, -6.4), 1], C(.7, -7.4), C(.42, -8.8), C(.24, -8.6), T(.62, -10.4), T(.3, -11.6), T(0, -11)], fill);
  f.shade(l, [T(0, -4), T(.4, -4.6), T(.78, -3.4), C(.12, -.6), C(.4, -1.4), C(1, -1.6), C(1.1, -16), C(.3, -18), T(.5, -22), T(0, -22)], { op: .45, angle: 40 });
  f.lines([[T(.7, -8.6), T(.84, -5.4), T(.95, -1)], [T(.76, -9.4), T(.92, -7), T(1, -4)], [T(.2, 5.6), T(.36, 1), T(.46, -4.6)], [T(.98, 5.4), C(.04, 5), C(.12, 5.8)], [C(.84, 5.6), C(.88, 0), C(.86, -5.2)]], { sw: .42, op: .8 });
}
/** The far skirt of the dressing gown, hanging from the seat behind the legs. */
function gownFar(f, at) {
  const s = f.shape([at(-.16, .42, .6), at(-.24, .3, .54), at(-.25, .02, .44), at(-.25, -.01, .26), [...at(-.25, -.01, .1), 1], at(-.15, -.02, .075), [...at(-.04, -.01, .1), 1], at(-.05, 0, .3), at(-.05, .04, .5)], GOWN);
  f.shade(s, [at(-.1, .3, .6), at(-.17, 0, .45), at(-.18, 0, .04), at(.05, 0, .04), at(.05, .1, .55)], { op: .4, angle: 80 });
}
/** The near one: over the hip and the root of the crossed thigh, then down the front of the seat in one fall. */
function gownNear(f, at) {
  const [x, y] = at(0, .53, 1.105), hem = [at(.25, -.012, .1), at(.16, -.03, .07), at(.075, -.012, .095)];
  const s = f.shape([[x - 16, y - 40], [x - 18, y - 50], at(.24, .36, .52), at(.255, .1, .46), at(.255, .0, .36), [...hem[0], 1], hem[1], [...hem[2], 1], at(.085, 0, .3), at(.09, .02, .47), at(.07, .1, .62), at(.02, .22, .72), [x + 5, y - 45], [x, y - 40]], GOWN);
  f.shade(s, [[x - 30, y - 36], [x - 13, y - 42], at(.17, .3, .62), at(.19, .1, .5), at(.2, 0, .38), at(.215, 0, .03), at(.4, 0, 0), at(.4, .5, .5)], { op: .4, angle: 80 });
  f.lines([[[x - 5, y - 44], at(.1, .3, .67), at(.13, .1, .55), at(.13, 0, .4), at(.125, -.02, .22)], [at(.17, .06, .46), at(.17, -.01, .3), at(.165, -.025, .1)], [at(.215, 0, .3), at(.21, -.02, .1)]], { sw: .42, op: .8 });
}
/** The skirts of a gown or a coat, over the thighs and down on either side of the shins. */
function coatLap(f, { at, near, far }, fill, { low = .2, pattern } = {}) {
  for (const [k, { knee }] of [[-1, far], [1, near]]) {
    const n = v => (k < 0 ? -v : v), s = f.shape([at(n(.0), .5, .66), at(n(.05), .2, .66), [knee[0] + 1, knee[1] + 9], [knee[0] + 9, knee[1] + 3], [knee[0] + 9.8, knee[1] - 9], [knee[0] + 9.4, knee[1] - 25, 1], [knee[0] + 2, knee[1] - 28], ...(k < 0 ? [[knee[0] - 8.6, knee[1] - 26, 1], [knee[0] - 8.8, knee[1] - 12], [knee[0] - 16, knee[1] - 4], at(-.02, .3, .54)] : [[knee[0] - 7, knee[1] - 32], [...at(.25, .08, low), 1], at(.25, .1, .42), at(.22, .46, .52), at(.16, .5, .66)])], fill, { sw: .62 });
    if (pattern) pattern(s); f.shade(s, [at(k * .3, .5, .56), at(k * .14, .2, .54), [knee[0] - 2, knee[1] - 4], [knee[0] - 3, knee[1] - 60], [knee[0] - 30, knee[1] - 60], at(k * .5, .5, .4)], { op: .4 }); f.line([[knee[0] - 5, knee[1] - 3], [knee[0] + 1, knee[1] - 1.4], [knee[0] + 7, knee[1] - 3]], { sw: .42, op: .8 });
  }
}
/** The silk robe, stretched from one knee to the other and falling to the shins. */
function silkLap(f, { at, near, far }) {
  const s = f.shape([at(.14, .5, .68), at(.24, .4, .52), at(.25, .05, .42), at(.25, .02, .13), at(.1, -.04, .11), at(-.1, -.04, .11), at(-.24, -.02, .13), at(-.25, -.03, .42), [far.knee[0] + 4, far.knee[1] + 7], at(-.14, .3, .66), at(-.12, .5, .68), at(0, .3, .6)], SILK); MEDAL(f, s);
  const [a, b] = [near.knee, far.knee]; f.shade(s, [[a[0] + 9, a[1]], [a[0] + 8, a[1] - 24], [a[0] + 9, a[1] - 50], [b[0] - 9, b[1] - 50], [b[0] - 9, b[1] - 20], [b[0] - 8, b[1] - 2], at(0, .25, .58)], { op: 0, tone: .26 }); f.shade(s, [at(.3, .5, .6), at(.14, .1, .52), at(.15, 0, .3), at(.15, 0, 0), at(.5, 0, 0), at(.5, .3, .5)], { op: .4 });
  f.lines([[[a[0] - 8, a[1] - 5], [a[0], a[1] - 2.6], [a[0] + 8, a[1] - 4]], [[b[0] - 8, b[1] - 4], [b[0], b[1] - 2], [b[0] + 6, b[1] - 4]], [[a[0] + 6, a[1] - 10], [a[0] + 7, a[1] - 26], [a[0] + 5, a[1] - 38]], [[b[0] - 6, b[1] - 10], [b[0] - 5, b[1] - 26], [b[0] - 6, b[1] - 38]]], { sw: .45, op: .8 });
  gold(f, [at(.245, .015, .16), at(.1, -.04, .14), at(-.1, -.04, .14), at(-.235, -.02, .16)], 2.2);
}
const legs = (f, who, j) => { leg(f, j.far, LEGS[who], footing(f, who)); leg(f, j.near, LEGS[who], footing(f, who)); };
/** Watson from the neck to the shoes: the jacket opens on the thighs, and its corners lie on the seat. */
function watsonSeated(f, options) {
  const j = joints(f, options), [x, y] = j.at(0, .53, 1.105); f.put({ x, y }, () => TORSO.watson(f)); leg(f, j.far, TWEED, footing(f, 'watson'));
  f.shape([[x + 21, y - 40], [x + 23, y - 50], j.at(-.24, .36, .6), j.at(-.2, .24, .6), j.at(-.12, .34, .64), [x + 11, y - 46]], TWEED); leg(f, j.near, TWEED, footing(f, 'watson'));
  const s = f.shape([[x - 23, y - 38], [x - 25, y - 52], j.at(.23, .34, .5), j.at(.18, .2, .55), j.at(.1, .3, .65), [x - 9, y - 46]], TWEED); f.shade(s, [[x - 30, y - 36], [x - 17, y - 40], [x - 14, y - 54], [x - 12, y - 80], [x - 34, y - 80]], { op: .4 });
}
function watsonArms(f, { paper }, options) {
  const { at, far } = joints(f, options), [x, y] = at(0, .53, 1.105);
  if (paper) {
    const pages = PAGES((n, v, z) => at(n, v, z)), [nx, ny] = pages(-1, 1, .52), [fx, fy] = pages(1, 1, .5);
    SLEEVE.watson(f, [[x + 14, y - 9, 5.4], [x + 27, y - 19, 7], [fx + 1, fy - 3, 6]]); SLEEVE.watson(f, [[x - 16, y - 8, 5.8], [x - 28, y - 24, 7.6], [nx - 6, ny - 9, 6.6], [nx - 1, ny - 3, 6]]); newspaper(f, { pages }); f.put({ x, y: y + 1 }, () => watsonHead(f, { down: true })); return;
  }
  // One hand on the thigh, the other along the arm of the chair, or on the other thigh when there is no room for it.
  const k = far.knee; SLEEVE.watson(f, [[x + 14, y - 9, 5.4], [x + 24, y - 27, 7.2], [x + 25, y - 40, 6.8], [k[0] - 12, k[1] + 15, 6]]); f.put({ x: k[0] - 11, y: k[1] + 14.4, turn: 52 }, () => f.shape([[-6, 2], [6, 2], [5.6, -1.6], [-5.6, -1.6]], LINEN, { sw: .45 })); hand(f, k[0] - 10, k[1] + 13.4, { turn: 52, flip: true, skin: RUDDY, curl: .2, size: .95 });
  if (options) { const q = joints(f, options).near.knee; SLEEVE.watson(f, [[x - 16, y - 8, 5.8], [x - 26, y - 25, 7.6], [x - 24, y - 40, 7.2], [q[0] - 11, q[1] + 15, 6.2]]); f.put({ x: q[0] - 10, y: q[1] + 14, turn: 46 }, () => f.shape([[-6.4, 2], [6.4, 2], [6, -1.6], [-6, -1.6]], LINEN, { sw: .45 })); hand(f, q[0] - 9.4, q[1] + 13, { turn: 46, skin: RUDDY, curl: .2, size: .95 }); }
  else nearArm(f, 'watson', x - 16, y - 8, RUDDY);
  f.put({ x, y: y + 1 }, () => watsonHead(f));
}

const SEATED = {
  holmes: {
    base(f) {
      const j = joints(f), { at } = j; gownFar(f, at); f.put({ x: -2, y: 112 }, () => TORSO.holmes(f)); leg(f, j.far, CLOTH, footing(f, 'holmes')); crossed(f, at, CLOTH); gownNear(f, at);
      // The pipe, the elbow on the far arm of the chair.
      SLEEVE.holmes(f, [[9.6, 101, 5], [18, 88, 6.4], [25.6, 76, 6.2]]); f.shape([[14, 95, 1], [16.4, 82], [20, 71.6], [25, 66.4], [30.6, 67.6], [32.6, 73], [29.4, 84], [24.6, 97, 1]], GOWN); f.shape([[13.4, 101, 1], [14.8, 91.6, 1], [26.8, 93.4, 1], [24, 103, 1]], QUILT, { sw: .5 }); pipe(f, 3.6, 117); grip(f, 15, 109.4, { wx: 4, wy: -9.6, size: .94, thumb: false }); smoke(f, 16, 119);
      f.put({ x: -2, y: 112 }, () => holmesHead(f));
    },
    front(f) { nearArm(f, 'holmes', -15, 101.6); },
  },
  'china-man': {
    base(f) {
      const j = joints(f); legs(f, 'china-man', j); f.put({ x: -4, y: 112 }, () => TORSO['china-man'](f)); silkLap(f, j);
      SLEEVE['china-man'](f, [[7, 100.6, 5], [15, 88, 6.8], [18, 76, 7.4], [11, 69, 7.8], [1, 68, 8.4]]); gold(f, [[-.6, 60], [-3, 68], [-1, 76]], 2.2);
      SLEEVE['china-man'](f, [[-17, 101.4, 5.2], [-24, 88, 7.2], [-25, 75, 8], [-15, 67.6, 8.4], [-3.4, 68.6, 8.8]]); gold(f, [[-3.6, 59.8], [-1.2, 68.6], [-3.6, 77.4]], 2.2); f.put({ x: -4, y: 112 }, () => chineseHead(f));
    },
  },
  'old-man': {
    base(f) {
      const j = joints(f), plaid = s => checks(f, s, { gap: 4.4, op: .5 }), [cx, cy] = j.at(0, -.1, .74), foot = j.at(0, -.2, 0); legs(f, 'old-man', j); f.put({ x: -2, y: 106 }, () => TORSO['old-man'](f)); coatLap(f, j, ULSTER, { pattern: plaid });
      patches(f, [[j.near.knee[0] + 2, j.near.knee[1] - 10, 3.2, 4.2, -8, '#8a5a3a']]); knotty(f, [cx, cy], foot); f.shape([[cx - 4, cy - 1], [cx + 3.4, cy - 1], [cx + 4.4, cy + 2.6], [cx, cy + 4.4], [cx - 4.6, cy + 2.6]], '#7a5a34', { sw: .5 });
      SLEEVE['old-man'](f, [[10, 94.6, 4.8], [20, 82, 6.2], [23, 71, 6], [cx + 6, cy - 2, 5.4]]); grip(f, cx, cy - 4, { wx: 7, wy: 6, size: .95, thumb: false }); SLEEVE['old-man'](f, [[-15, 96, 5.4], [-23, 81, 7], [-16, 68, 7], [cx - 11, cy - 11, 5.8]]); hand(f, cx - 7, cy - 10.4, { turn: 84, curl: .6, size: .95 });
      patches(f, [[-23, 78, 3.4, 4.2, 10, '#4e5a48']]); f.put({ x: -1, y: 107 }, () => oldHead(f));
    },
  },
  watson: { base(f) { watsonSeated(f); }, front(f, options) { watsonArms(f, options); } },
};
/** The near arm along the arm of the chair, the hand over its end. */
function nearArm(f, who, x, y, skin = SKIN) {
  const elbow = f.at(.34, .44, .72), wrist = f.at(.35, .13, .7), end = f.at(.35, .055, .685); SLEEVE[who](f, [[x, y, 5.2], [(x + elbow[0]) / 2 - 3, (y + elbow[1]) / 2 + 2, 6.8], [elbow[0], elbow[1], 7], [wrist[0], wrist[1], 6]]);
  hand(f, end[0] - .6, end[1] + 1, { turn: 4, skin, curl: .35, size: .98 }); f.put({ x: wrist[0], y: wrist[1], turn: Math.atan2(end[1] - elbow[1], end[0] - elbow[0]) * 57.3 }, () => {
    if (who === 'watson') f.shape([[-1, 6.2], [3, 6], [3, -5.8], [-1, -6]], LINEN, { sw: .45 }); else if (who !== 'old-man') f.shape([[-7, 7.4], [2.4, 7], [2.8, -6.4], [-6.6, -7]], who === 'holmes' ? QUILT : GOLD, { sw: .5 });
  });
}
/** The four corners of an open paper, in the space of who holds it (n towards us, v away from him): two
 *  pages that bend back from the fold. Gives a point of a page: which side, how far from the fold, how far down. */
const PAGES = at => { const pair = (n, v) => [at(n, v, 1.05), at(n, v, .57)], fold = pair(0, 0), sides = { '-1': pair(.34, .15), 1: pair(-.34, .15) };
  return (side, u, v) => [0, 1].map(i => { const a = fold[0][i] + (fold[1][i] - fold[0][i]) * v, b = sides[side][0][i] + (sides[side][1][i] - sides[side][0][i]) * v; return a + (b - a) * u; }); };
const HELD = { fold: [[14, 103], [14, 51]], near: [[-27, 102], [-27, 48]], far: [[42, 108], [42, 61]] };
const FLAT = PAGES((n, v, z) => (n ? n > 0 ? HELD.near : HELD.far : HELD.fold)[z > .8 ? 0 : 1]);
/** The open Daily Chronicle, in both hands. From outside the front page is always the one on our right. */
function newspaper(f, { pages: at = FLAT, skin = RUDDY, size = 1 } = {}) {
  const front = f.back ? -1 : 1, rows = (side, u0, u1, v0, v1, step) => { for (let v = v0, i = 0; v < v1; v += step, i++) f.line([at(side, u0, v), at(side, u1 - (i % 5 === 4 ? .08 : 0), v)], { sw: .42, op: .62 }); };
  const page = side => f.shape([at(side, 0, 0), at(side, 1, 0), at(side, 1, 1), at(side, 0, 1)].map(p => [...p, 1]), side > 0 ? '#ddd2b4' : '#ece3cb'), columns = [[.06, .32], [.37, .63], [.68, .94]];
  f.inside(page(-front), () => { for (const [a, b] of columns) { f.line([at(-front, a, .06), at(-front, b, .06)], { sw: 1.1 }); rows(-front, a, b, .11, .96, .045); } });
  f.inside(page(front), () => {
    // The title lies on the page: along its upper edge, and as foreshortened as it is.
    const o = at(front, .06, .105), e = at(front, .94, .105), d = at(front, .06, .205), m = [(e[0] - o[0]) / 100, -(e[1] - o[1]) / 100, (d[0] - o[0]) / 14, -(d[1] - o[1]) / 14, o[0], -o[1]].map(v => v.toFixed(4)).join(' ');
    f.raw(`<text transform="matrix(${m})" font-size="9.6" font-weight="700" textLength="100" lengthAdjust="spacingAndGlyphs" font-family="Georgia,'Times New Roman',serif" fill="${INK}">DAILY CHRONICLE</text>`);
    for (const [v, sw] of [[.13, .5], [.155, .3]]) f.line([at(front, .05, v), at(front, .95, v)], { sw });
    for (const [a, b] of columns) { f.line([at(front, a, .2), at(front, b, .2)], { sw: 1.2 }); rows(front, a, b, .25, a > .3 && a < .6 ? .5 : .96, .045); } f.shape([[.37, .55], [.63, .55], [.63, .8], [.37, .8]].map(([u, v]) => [...at(front, u, v), 1]), '#b9ac8d', { sw: .35 }); rows(front, .37, .63, .85, .96, .045);
  });
  f.line([at(1, 0, 0), at(1, 0, 1)], { sw: .7 });
  for (const k of [-1, 1]) { const [x, y] = at(k, 1, k < 0 ? .52 : .5); f.put({ x: x - k * .4, y, flip: k > 0, size }, () => { f.shape([[-5, 5], [-1, 5.4], [3, 4.6], [6.4, 4], [6.6, 2], [3, 1.4], [4, .6], [4, -4], [1, -6], [-4, -5]], skin, { sw: .5 }); f.lines([[[-1, 1], [2, .8], [3.6, .6]], [[-1, -2], [2, -2.2], [4, -2]]], { sw: .34 }); }); }
}

/** With a friend on the knees: pressed against the back, looking over a shoulder. */
const ASIDE = { x: -21, y: 118, turn: 6 }; // Head, neck and shoulders lean out together.
const UNDER = who => ({
  base(f) {
    const j = joints(f, { wide: .09 }), wrist = j.at(-.335, .14, .7); legs(f, who, j); f.put(ASIDE, () => TORSO[who](f));
    if (who === 'china-man') silkLap(f, j); else coatLap(f, j, who === 'holmes' ? GOWN : ULSTER, { low: .13, pattern: who === 'holmes' ? undefined : s => checks(f, s, { gap: 4.4, op: .5 }) });
    SLEEVE[who](f, [[0, 101, 5], [14, 90, 6.4], [wrist[0] - 9, wrist[1] + 8, 6.4], [wrist[0] - 2, wrist[1] + 1.6, 6]]); hand(f, wrist[0], wrist[1], { turn: 40, flip: true, curl: .4, size: .92 });
    f.put(ASIDE, () => HEAD[who](f, { brow: 1.5, gaze: .35 }));
  },
  front(f) { nearArm(f, who, -35, 106); },
});
/** Watson on somebody's knees: higher, nearer, his feet off the floor. */
const LAP = { ahead: .17, up: .14 };
const ON_LAP = { base(f) { watsonSeated(f, LAP); }, front(f, options) { watsonArms(f, options, LAP); } };
export const SITTING = { ...SEATED, under: { holmes: UNDER('holmes'), 'china-man': UNDER('china-man'), 'old-man': UNDER('old-man') }, lap: ON_LAP };


export const STANDING = { holmes: { home: holmesHome, indoors: holmesIndoors, street: holmesStreet }, 'china-man': { home: chineseStanding, street: chineseStanding }, 'old-man': { home: oldStanding, street: oldStanding }, watson: { home: watsonHome, street: watsonStreet }, lestrade: { home: lestradeStanding, street: lestradeStanding }, straker: { home: strakerStanding, street: strakerStanding } };

// ---------------------------------------------------------------- the drivers, and who is seen inside a cab
/** Seen from the front, from the waist up: a box coat with capes, whip and reins. Origin 48 below the seat. */
const cabman = (head, coat, scarf, wide) => f => {
  const w = wide, body = f.shape([[-7, 96], [-15 - w, 92], [-22 - w, 84], [-25 - w, 64], [-25 - w, 34, 1], [25 + w, 34, 1], [25 + w, 64], [21 + w, 84], [14 + w, 92], [7, 96]], coat); f.shade(body, [[-40, 98], [-14, 94], [-13, 64], [-14, 30], [-40, 30]], { op: .4 });
  f.line([[4, 84], [5, 60], [5, 34]], { sw: .6 }); for (const y of [70, 56, 42]) f.dot(8.6, y, 1.5, GOLD, .4);
  // The whip, upright in the near hand, and the reins in the other.
  f.line([[-25 - w, 50], [-30 - w, 92], [-32 - w, 134]], { sw: 1.9 }).line([[-25 - w, 50], [-30 - w, 92], [-32 - w, 134]], { sw: 1, stroke: '#8a5a34' }).line([[-32 - w, 134], [-36 - w, 142], [-44 - w, 138], [-46 - w, 122]], { sw: .7 });
  tube(f, [[13 + w, 88, 5], [20 + w, 72, 7], [18 + w, 56, 7], [8, 50, 6.4]], coat, { sleeve: true }); tube(f, [[-14 - w, 88, 5.4], [-22 - w, 72, 7.4], [-24 - w, 60, 7], [-25 - w, 54, 6.4]], coat, { sleeve: true });
  fist(f, 3, 48, { turn: 176, skin: '#6d4a30' }); fist(f, -26 - w, 50, { turn: 60, skin: '#6d4a30' });
  for (const [low, out] of [[66, 27], [74, 23], [82, 18]]) { const c = f.shape([[-6, 96], [-13 - w, 92], [-out + 2 - w, 84], [-out - 1 - w, low, 1], [-10, low - 3], [4, low - 2], [out - w * .2 + w, low, 1], [out - 3 + w, 84], [13 + w, 92], [6, 96]], coat); f.shade(c, [[-40, 98], [-13, 94], [-13, low - 8], [-40, low - 8]], { op: .35 }); }
  f.shape([[-9, 98], [-10, 91], [-3, 87], [5, 87.6], [10, 92], [8, 98], [0, 95]], scarf); f.lines([[[-7, 94], [0, 90], [7, 94]]], { sw: .4 }); f.put({ x: 0, y: 97 }, () => head(f));
};
export const DRIVER = { 31: cabman(stoutHead, '#6b4a34', '#8c2434', 4), 34: cabman(thinHead, '#5a6250', '#c39a3d', 0) };

/** Side by side on the seat of a cab: the half doors hide them from the waist down. Origin at the neck. */
export const RIDING = {
  holmes(f) {
    f.put({ y: -158 }, () => { const s = f.shape([[-19, 112], [-24, 84], [-24, 60], [22, 60], [22, 84], [17, 112]], CAPE); checks(f, s); f.shade(s, [[-30, 114], [-12, 112], [-12, 56], [-32, 56]], { op: .4 }); caped(f); });
  },
  'china-man'(f) { TORSO['china-man'](f); SLEEVE['china-man'](f, [[10, -11, 5], [17, -25, 6.8], [20, -40, 7.4], [18, -58, 7.6]]); SLEEVE['china-man'](f, [[-13, -10.6, 5.2], [-21, -25, 7.2], [-24, -40, 7.8], [-22, -58, 8]]); chineseHead(f); },
  'old-man'(f) { TORSO['old-man'](f); SLEEVE['old-man'](f, [[12, -11.4, 4.8], [19, -24, 6.4], [20, -40, 6.8], [18, -58, 7]]); SLEEVE['old-man'](f, [[-13, -10, 5.4], [-22, -23, 7], [-23, -40, 7.2], [-20, -58, 7.4]]); patches(f, [[-23, -30, 3.4, 4.2, 10, '#4e5a48']]); f.put({ x: 1, y: 1 }, () => oldHead(f)); },
  watson(f, paper) {
    f.put({ y: -148.5 }, () => overcoat(f)); const arm = l => tube(f, l, NAVY, { tone: .34, sleeve: true });
    if (!paper) { arm([[13.4, -9, 5.6], [22, -24, 8], [24.6, -42, 7.8], [22, -60, 7.4]]); arm([[-16, -8, 6.2], [-24.6, -23, 8.2], [-27, -42, 8], [-24, -60, 7.6]]); f.put({ y: .4 }, () => watsonHead(f, { hat: true })); return; }
    arm([[13.4, -9, 5.6], [23, -23, 8], [25, -33, 7.4], [22, -40, 6.4]]); arm([[-16, -8, 6.2], [-26, -22, 8.2], [-27, -33, 7.6], [-22, -40, 6.6]]);
    f.put({ x: -4, y: -75, size: .64 }, () => newspaper(f, { skin: '#6d4a30', size: 1.5 }));
    f.put({ y: .4 }, () => watsonHead(f, { hat: true, down: true }));
  },
  lestrade(f) {
    f.put({ size: .945 }, () => { f.put({ y: -148 }, () => dustcoat(f, 40)); const arm = l => tube(f, l, DUST, { sleeve: true }); arm([[12.6, -9, 5], [20, -24, 6.8], [22.4, -40, 6.6], [19, -60, 6.4]]); arm([[-13.8, -8, 5.4], [-21, -23, 7.2], [-24, -40, 7], [-21, -60, 6.8]]); f.put({ y: .4 }, () => lestradeHead(f)); });
  },
};

// ---------------------------------------------------------------- in a train
/** A shoe from its side, toe to the right; origin at the ankle. */
function sideShoe(f, x, y, fill) {
  f.put({ x, y }, () => { f.shape([[-5.4, 4, 1], [5.2, 4, 1], [6.4, .4], [11, -3], [17.6, -5], [20, -8], [19, -10.4, 1], [-5.6, -10.4, 1], [-6.6, -4]], fill); f.line([[-5.8, -8.6], [6, -8.8], [19.4, -8.8]], { sw: .45, stroke: '#8b8f9c' }).lines([[[2.6, -.4], [6, -1.4]], [[4.6, -2.6], [8, -3]]], { sw: .45, stroke: '#8b8f9c' }); });
}
/** Legs of somebody on a bench that faces to the right: both thighs go that way, the far one first. */
function sideLegs(f, cloth, shoeFill, { gaiter } = {}) {
  sideShoe(f, 33, 9, shoeFill); f.shade(f.shape([[-2, 63], [18, 65], [32, 62], [39.6, 54], [40, 40], [38.4, 10, 1], [26.4, 10, 1], [25, 38], [20, 46], [-2, 46]], cloth), [[20, 48], [31, 50], [33, 38], [32, 6], [20, 6]], { op: .35 });
  sideShoe(f, 21.4, 2, shoeFill); const s = f.shape([[-14, 60], [8, 61], [23, 57], [30.6, 48], [30.6, 34], [28.4, 3, 1], [15.4, 3, 1], [14.6, 32], [10, 42.6], [-14, 42.6]], cloth);
  f.shade(s, [[-16, 46], [10, 47], [20, 43], [21, 30], [20, 0], [10, 0], [10, 36], [-16, 36]], { op: .4 }); f.lines([[[14, 42], [20, 47], [28, 48]], [[17, 38], [22, 41]]], { sw: .4, op: .8 });
  if (gaiter) f.inside(s, () => { f.shape([[12, 27, 1], [32, 29, 1], [31, 0, 1], [12, 0, 1]], gaiter, { sw: .6 }); f.line([[24.6, 28], [24.8, 14], [23.8, 2]], { sw: .5 }); for (const y of [24, 18, 12, 6]) f.dot(26.6, y, .6, GOLD, .25); });
}
/** The skirt of a coat over the near thigh, falling from the knee. */
function sideSkirt(f, fill, { low = 20, back = -24, pattern } = {}) {
  const s = f.shape([[-20, 74], [4, 72], [18, 64], [28, 59], [33.4, 49], [33.6, 36], [32, low + 2, 1], [20, low - 1], [12, low + 3, 1], [11, 34], [2, 40], [-10, 39], [back, 41, 1], [back, 58]], fill); if (pattern) pattern(s);
  f.shade(s, [[-28, 52], [2, 50], [18, 48], [22, 38], [21, low - 4], [8, low - 4], [6, 36], [-28, 36]], { op: .4 }); f.lines([[[12, 58], [22, 54], [27, 44]], [[2, 62], [12, 56], [18, 47]], [[27, 40], [26.6, low + 6]]], { sw: .45, op: .8 }); return s;
}
const waist = (f, y, draw) => { const s = f.shape([[-60, y, 1], [60, y, 1], [60, 190, 1], [-60, 190, 1]], 'none', { sw: 0 }); f.inside(s, draw, { sw: 0 }); };

/** On a bench, turned three quarters towards us and facing right; origin on the floor, under the hips. */
export const PASSENGER = {
  holmes(f) {
    const plaid = s => checks(f, s); sideLegs(f, '#4a4148', BLACK); f.put({ x: -3, y: 112 }, () => { const s = f.shape([[-12, -14], [-20, -34], [-21, -60], [16, -60], [16, -34], [10, -14]], CAPE); plaid(s); f.shade(s, [[-28, 0], [-12, 0], [-12, -60], [-28, -60]], { op: .4 }); });
    sideSkirt(f, CAPE, { low: 17, pattern: plaid });
    // The cane between the knees, both gloves on it.
    f.line([[36.4, 70], [38, 36], [40, -3]], { sw: 2.5 }).line([[36.4, 70], [38, 36], [40, -1.6]], { sw: 1.4, stroke: '#6d4122' });
    tube(f, [[14, 66, 6], [24, 64, 5.8], [32, 66, 5.2]], CAPE); f.shape([[33.4, 71], [39.4, 71], [40, 74.6], [36.4, 76.6], [33, 74.6]], GOLD, { sw: .5 }); fist(f, 36.4, 67.4, { skin: '#4a3024' });
    tube(f, [[8, 60, 6.4], [20, 58, 6.2], [30, 60, 5.4]], CAPE); f.put({ x: -3, y: -46 }, () => caped(f)); fist(f, 33.6, 60.4, { skin: '#4a3024' });
  },
  'china-man'(f) {
    sideLegs(f, '#2d3140', BLACK); f.put({ x: -3, y: 112 }, () => TORSO['china-man'](f)); sideSkirt(f, SILK, { low: 10, pattern: q => MEDAL(f, q, 0) }); gold(f, [[12, 14.4], [20, 10.6], [31.8, 13.4]], 2);
    SLEEVE['china-man'](f, [[8, 101, 5], [18, 88, 6.8], [22, 74, 7.4], [15, 66, 7.8], [6, 66, 8.2]]); SLEEVE['china-man'](f, [[-16, 101.4, 5.2], [-23, 87, 7.2], [-23, 73, 8], [-12, 65, 8.4], [3, 66, 8.6]]); gold(f, [[3, 57.6], [5, 66], [2.8, 74.6]], 2.2); f.put({ x: -3, y: 112 }, () => chineseHead(f));
  },
  'old-man'(f) {
    const plaid = s => checks(f, s, { gap: 4.4, op: .5 }); sideLegs(f, LEGS['old-man'], '#3a2a20'); f.put({ x: 0, y: 105 }, () => TORSO['old-man'](f)); sideSkirt(f, ULSTER, { low: 15, pattern: plaid }); patches(f, [[24, 40, 3.6, 4.6, -12, '#8a5a3a']]);
    knotty(f, [36, 72], [41, -3]); f.shape([[32, 71], [39, 71], [40, 74.6], [36, 76.4], [31.6, 74.6]], '#7a5a34', { sw: .5 });
    SLEEVE['old-man'](f, [[12, 93.6, 4.8], [22, 82, 6.2], [25, 73, 6], [31, 69, 5.4]]); fist(f, 35.6, 68.4); SLEEVE['old-man'](f, [[-13, 95, 5.4], [-21, 80, 7], [-14, 67, 7], [6, 61, 6.4], [25, 61.6, 5.6]]); fist(f, 31, 62); patches(f, [[-20, 76, 3.4, 4.2, 10, '#4e5a48']]); f.put({ x: 1, y: 106 }, () => oldHead(f));
  },
  watson(f, paper) {
    sideLegs(f, TWEED, '#3a2218'); waist(f, 52, () => f.put({ x: -2, y: -36.5 }, () => overcoat(f))); sideSkirt(f, NAVY, { low: 18, back: -29 }); const arm = l => tube(f, l, NAVY, { tone: .34, sleeve: true }), GLOVE = '#6d4a30';
    if (!paper) { arm([[11.4, 103, 5.6], [22, 87, 7.8], [25, 73, 7.2], [27, 64, 6.2]]); fist(f, 29.4, 58.6, { turn: -40, skin: GLOVE }); arm([[-18, 104, 6.2], [-27, 88, 8.2], [-24, 73, 8], [-10, 63, 7], [4, 60, 6.2]]); fist(f, 9.6, 59.4, { turn: -8, skin: GLOVE }); f.put({ x: -2, y: 112.4 }, () => watsonHead(f, { hat: true })); return; }
    arm([[11.4, 103, 5.6], [23, 89, 7.8], [29, 80, 7], [32, 76, 6.2]]); arm([[-18, 104, 6.2], [-28, 89, 8.2], [-28, 78, 7.6], [-20, 73, 6.6]]);
    f.put({ x: 2, y: 33, size: .72 }, () => newspaper(f, { skin: GLOVE, size: 1.35 }));
    f.put({ x: -2, y: 112.4 }, () => watsonHead(f, { hat: true, down: true }));
  },
  lestrade(f) {
    f.put({ size: .945 }, () => {
      sideLegs(f, SERGE, '#2b1d17', { gaiter: '#7b5232' }); waist(f, 54, () => f.put({ x: -3, y: -36 }, () => dustcoat(f, 40))); sideSkirt(f, DUST, { low: 31 });
      // The notebook on his knee, and the pencil over it.
      f.put({ x: 24, y: 68, turn: -16 }, () => { f.shape([[-9, -3.4, 1], [8, -3.4, 1], [10.6, 5.6, 1], [-6.4, 5.6, 1]], '#1c1a20', { sw: .6 }); f.shape([[-8, -2.6, 1], [7.6, -2.6, 1], [10, 5.8, 1], [-5.6, 5.8, 1]], '#ece3cb', { sw: .5 }); f.lines([[[-3.4, 3.4], [6.4, 3.4]], [[-4.2, 1.2], [4, 1.2]]], { sw: .4, op: .75 }); f.line([[-5.8, 5.8], [10, 5.8]], { sw: 1.4, stroke: '#8c2434' }); });
      const arm = l => tube(f, l, DUST, { sleeve: true }); arm([[10, 103, 5], [19, 88, 6.6], [24, 76, 6], [29, 71, 5.2]]); fist(f, 32.6, 68, { turn: -30, skin: SALLOW }); arm([[-16.8, 104, 5.4], [-24, 89, 7.2], [-21, 76, 7], [-6, 70, 6.2], [9, 72, 5.4]]); f.line([[19, 71], [25, 82]], { sw: 1.5 }).line([[19.4, 71.6], [25, 82]], { sw: .9, stroke: GOLD }); fist(f, 14.6, 73, { turn: 6, skin: SALLOW });
      f.put({ x: -3, y: 112.4 }, () => lestradeHead(f));
    });
  },
};
