// The characters from the neck down, one drawing for each pose and dress.
// Feet at the origin when they stand; the middle of the armchair when they sit.
import { INK } from './kit.mjs';
import { edges } from './figure.mjs';
import { holmesHead, chineseHead, lestradeHead, oldHead, stoutHead, thinHead, watsonHead } from './heads.mjs';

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
function neck(f, x, y, skin, w = 5.4) { f.shape([[x - w - .4, y + 8], [x + w - .6, y + 4], [x + w - 1, y - 6], [x - w, y - 6]], skin, { sw: .5 }); f.shape([[x - w, y + 5], [x + w - 1, y + 2.4], [x + w - 1.4, y - 2], [x - w, y - 4]], '#1a0f1c', { sw: 0, op: .28 }); }
/** Standing collar and tie; origin at the neck. */
function collar(f, x, y, tie) {
  f.put({ x, y }, () => {
    f.shape([[-6.4, 1.6], [-6.6, -3.6], [-1.6, -7.4], [1.4, -5.4], [5.4, -6.6], [5.4, -.4], [2, -2.6], [-2, -1.8]], LINEN, { sw: .5 });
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
  // The near arm, its hand in the pocket.
  f.shape([[-17, 92], [-7, 91], [-7.4, 87.6], [-17.4, 88.6]], QUILT, { sw: .5 });
  tube(f, [[-13, 147.6, 5.2], [-19, 136, 6.6], [-22.8, 118, 6.6], [-21, 106, 6.4], [-15.4, 95.4, 6]], GOWN, { sleeve: true }); f.shape([[-23, 101], [-16, 106.6], [-10.4, 97.6], [-12.4, 91], [-17, 91]], QUILT, { sw: .5 }); f.lines([[[-26, 124], [-20, 121], [-18.6, 117]], [[-25.4, 113], [-20, 114.6]]], { sw: .4 });
  // The far hand and the pipe.
  tube(f, [[22.6, 134, 6.2], [20.4, 143, 6], [19.4, 147.6, 5.8]], QUILT, { op: 0 }); pipe(f, 5.6, 163); fist(f, 18, 152.6, { turn: 100, flip: true }); smoke(f, 18, 165);
  f.put({ x: 0, y: 158 }, () => holmesHead(f));
}

function holmesStreet(f) {
  shoe(f, 10, 9.4); shoe(f, -9.8, 8.4); tube(f, [[8, 45, 8.6], [8.8, 27, 7.6], [9.4, 7.6, 7.2]], '#4a4148'); tube(f, [[-8, 45, 9], [-9, 27, 8], [-9.6, 6.6, 7.6]], '#4a4148');
  const coat = f.shape([[-10, 140], [-17, 112], [-18.4, 84], [-22, 52], [-23.6, 30, 1], [-12, 26.6], [0, 26.6], [4, 28, 1], [12, 27], [20, 30, 1], [18.6, 56], [15.4, 86], [14, 112], [10, 140]], CAPE);
  checks(f, coat); f.shade(coat, [[-28, 142], [-10, 142], [-9, 100], [-11, 64], [-12, 20], [-32, 20]], { op: .4 });
  f.line([[3, 106], [3.4, 66], [3.8, 28]], { sw: .7 }).lines([[[-9, 90], [-11, 60], [-12, 34]], [[9.6, 90], [12, 60], [13, 34]]], { sw: .45, op: .8 }); for (const y of [92, 78, 64]) f.dot(6.4, y, 1.1, '#3b2414', .4);
  // Cane, and the hand that holds it, under the edge of the cape.
  f.line([[-26, 93], [-27.4, 48], [-28.6, 1]], { sw: 2.5 }).line([[-26, 93], [-27.4, 48], [-28.6, 3]], { sw: 1.4, stroke: '#6d4122' }); f.line([[-28.5, 3], [-28.6, .6]], { sw: 2, stroke: GOLD });
  tube(f, [[-19, 120, 6.6], [-23, 107, 6.4], [-25, 98.6, 5.8]], CAPE); fist(f, -25.6, 93, { turn: -86, skin: '#4a3024' }); f.shape([[-28, 98.6], [-23.6, 98.4], [-23, 101], [-25.6, 103], [-28.6, 101.4]], GOLD, { sw: .45 });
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
  tube(f, [[12.4, 136, 4.8], [18.6, 122, 6.2], [24, 108, 6.4], [28.6, 95, 6]], ULSTER, { op: .3, sleeve: true, pattern: s => checks(f, s, WORN) }); fist(f, 31, 89, { turn: -10 }); f.shape([[29, 93], [33.4, 93], [34, 95.6], [30.6, 97], [28.4, 95.6]], '#7a5a34', { sw: .5 });
  tube(f, [[-12.2, 139, 5.4], [-20, 126, 7], [-24, 108, 7], [-23, 89, 6.4]], ULSTER, { op: .35, sleeve: true, pattern: s => checks(f, s, WORN) }); patches(f, [[-26, 107, 3.6, 4.6, 8, '#4e5a48']]); fist(f, -23.4, 82.6, { turn: -84 });
  f.put({ x: 10, y: 148 }, () => oldHead(f));
}

function suitLegs(f, fill = TWEED) {
  shoe(f, 11, 9.4, { fill: '#3a2218' }); shoe(f, -10.6, 8.4, { fill: '#3a2218' });
  f.shape([[-19, 96], [17, 96], [17.4, 80], [6, 66], [-4, 66], [-19.6, 80]], fill, { sw: 0 });
  tube(f, [[9.4, 74, 9.4], [10.2, 44, 8.6], [11, 7, 8]], fill); tube(f, [[-9.8, 76, 10.4], [-10.4, 44, 9.2], [-10.8, 6, 8.6]], fill); f.shape([[-20, 92], [17.4, 92], [18, 74, 1], [1, 72.4, 1], [-20.2, 76, 1]], fill, { sw: 0 });
  f.line([[-20, 90], [-20.2, 75]], { sw: .62 }).line([[17.6, 90], [18.6, 73]], { sw: .62 }).line([[0, 94], [.6, 82], [.2, 71]], { sw: .5 }).line([[.4, 74], [-5, 70]], { sw: .4 }).line([[1, 75], [6, 72]], { sw: .4 });
}
/** The folded paper in the hand that hangs. */
function folded(f, x, y) {
  f.put({ x, y, turn: -14 }, () => { const s = f.shape([[-4.4, 15, 1], [4.6, 15.6, 1], [5, -15, 1], [-4, -15.6, 1]], '#ece3cb'); f.inside(s, () => { f.lines([[[-3.4, 12], [3.8, 12.4]]], { sw: 1.3 }); for (let i = 0; i < 9; i++) f.line([[-3.2, 9 - i * 2.6], [.1, 9.1 - i * 2.6]], { sw: .4, op: .7 }).line([[1, 9.1 - i * 2.6], [4, 9.2 - i * 2.6]], { sw: .4, op: .7 }); }); f.line([[5.8, 15], [6.2, -14.6]], { sw: .4 }); });
}
function waistcoat(f, x, y, h) {
  const v = f.shape([[x - 8, y], [x + 8, y], [x + 10, y - h * .5], [x + 9, y - h + 4], [x + 4.6, y - h, 1], [x + 1.4, y - h + 4, 1], [x - 2.4, y - h - 1, 1], [x - 10, y - h + 3], [x - 11, y - h * .5]], MUSTARD); f.inside(v, () => { f.hatch(v, { angle: 45, gap: 2, sw: .22, op: .5 }); });
  f.line([[x + 1.8, y - 14], [x + 2.4, y - h * .5], [x + 1.6, y - h + 4]], { sw: .5 }); for (let i = 0; i < 5; i++) f.dot(x + 3.6, y - 17 - i * (h - 22) / 5, .75, '#4a2f1c', .3); return v;
}
function watsonHome(f, paper) {
  suitLegs(f); waistcoat(f, 0, 146, 58);
  f.shape([[-7, 148], [7, 148], [3, 128], [.6, 126], [-3, 129]], LINEN, { sw: .5 }); neck(f, 0, 148, RUDDY, 6.4); collar(f, 0, 147, '#3f5a3a');
  f.line([[-8.6, 107], [-3, 103], [2.4, 107]], { sw: 1.4 }).line([[-8.6, 107], [-3, 103], [2.4, 107]], { sw: .8, stroke: GOLD });
  // The jacket, open.
  tube(f, [[13.4, 139.4, 5.4], [20.6, 124, 7.4], [23.6, 106, 7.2], [20, 92, 6.8]], TWEED, { sleeve: true });
  const right = f.shape([[7, 149], [15, 145], [22.6, 138], [22, 118], [19.4, 98], [20.4, 80], [18, 73], [11, 74], [9.4, 88], [10.4, 104], [8, 120], [6.6, 136]], TWEED); f.hatch(right, { angle: 70, gap: 1.8, sw: .22, op: .5 });
  const left = f.shape([[-7, 149], [-17, 145], [-25, 138], [-25, 118], [-22.4, 98], [-23.6, 79], [-20, 71.6], [-10, 72], [-7, 82], [-8, 102], [-6.4, 118], [-7, 136]], TWEED); f.shade(left, [[-30, 150], [-17, 146], [-16, 118], [-14, 96], [-15, 66], [-32, 66]], { gap: 1.7 });
  f.shape([[6.6, 149.6], [10.6, 146], [13.6, 136], [11, 132.6], [12.6, 129.4], [8.6, 114, 1], [6.4, 130], [5.6, 142]], '#9a6b43', { sw: .5 }); f.shape([[-7, 149.6], [-12.4, 146], [-14.6, 136], [-11.6, 132.6], [-13, 129], [-6.6, 113, 1], [-5, 130], [-5.8, 142]], '#9a6b43', { sw: .5 });
  // One hand in the pocket, the other hanging.
  f.shape([[12, 93], [21, 94], [21, 90.6], [12, 89.6]], '#7a5030', { sw: .5 }); f.shape([[12.6, 97], [24, 100], [25, 95], [13.6, 91]], '#9a6b43', { sw: .5 });
  if (paper) folded(f, -25.4, 76);
  tube(f, [[-15.6, 140.4, 5.8], [-23.4, 126, 7.8], [-27, 106, 7.4], [-26.6, 86, 6.8]], TWEED, { sleeve: true }); f.shape([[-32.6, 87], [-20.4, 88], [-20.6, 84], [-32.4, 82.8]], LINEN, { sw: .45 }); fist(f, -26, 78.4, { turn: -84, skin: RUDDY }); f.lines([[[-33, 112], [-28, 109], [-25, 110]], [[-29, 96], [-23, 98]]], { sw: .42 });
  f.put({ x: 0, y: 148.5 }, () => watsonHead(f));
}
/** Double-breasted, down to the knee, without its sleeves. */
function overcoat(f) {
  const coat = f.shape([[-7, 149], [-17, 145.4], [-26, 138], [-26.4, 118], [-24, 98], [-26, 70], [-28, 44, 1], [-14, 40.6], [2, 40.6], [12, 41], [24, 44, 1], [22.4, 70], [20.6, 98], [23, 118], [23, 138], [15, 145.4], [7, 149]], NAVY);
  f.shade(coat, [[-34, 152], [-17, 147], [-16, 118], [-14, 96], [-16, 34], [-36, 34]], { tone: .34 }); f.lines([[[9, 124], [9.6, 90], [10, 41]], [[-10, 92], [-13, 66], [-14, 44]], [[16, 90], [18, 64], [18, 46]]], { sw: .55 }); f.lines([[[-6, 92], [-8, 66]], [[14, 84], [15, 62]]], { sw: .5, stroke: '#6b7ba6', op: .8 });
  for (const y of [112, 97, 82]) { f.dot(5, y, 1.4, GOLD, .4); f.dot(-7, y + .4, 1.4, GOLD, .4); }
  neck(f, 0, 148, RUDDY, 6.4); f.shape([[-7, 146], [6.6, 146], [3, 126], [-1, 124], [-4, 129]], LINEN, { sw: .5 }); collar(f, 0, 147, '#3f5a3a');
  f.shape([[6.4, 150.4], [11, 147], [16.4, 137], [12.6, 133], [14.4, 128.6], [9, 118, 1], [3, 124], [5.8, 140]], '#1d2438', { sw: .55 }); f.shape([[-7, 150.4], [-13, 147], [-17, 137], [-13.4, 132.6], [-15, 128], [-1, 119], [9, 118, 1], [-2, 127], [-6, 140]], '#1d2438', { sw: .55 });
}
function watsonStreet(f, paper) {
  suitLegs(f); tube(f, [[13.4, 139.4, 5.6], [21.4, 124, 8], [24.6, 106, 7.8], [20.4, 92, 7.2]], NAVY, { sleeve: true });
  overcoat(f);
  f.shape([[13, 90.4], [23, 92], [23, 87], [13, 85.6]], '#1d2438', { sw: .5 });
  if (paper) folded(f, -27.4, 75);
  tube(f, [[-16, 140.4, 6.2], [-24, 126, 8.4], [-28.4, 106, 8], [-28.2, 85, 7.6]], NAVY, { tone: .34, sleeve: true }); f.shape([[-35, 90], [-21.4, 91], [-21.6, 84.4], [-35, 83]], '#1d2438', { sw: .5 }); fist(f, -27.8, 77.4, { turn: -84, skin: '#6d4a30' }); f.line([[-34, 112], [-29, 109], [-26, 110]], { sw: .5, stroke: '#6b7ba6' });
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
    tube(f, [[-13.8, 140, 5.4], [-20, 126, 7.2], [-22.4, 107, 6.8], [-20, 93, 6]], DUST, { sleeve: true }); f.shape([[-26, 94.6], [-14.6, 95.4], [-14.8, 91.6], [-25.8, 90.6]], LINEN, { sw: .45 }); fist(f, -19.8, 86, { turn: -84, skin: SALLOW }); f.line([[-27.4, 112], [-22.6, 109.4], [-19.6, 110.4]], { sw: .42 });
    f.put({ x: 0, y: 148.4 }, () => lestradeHead(f));
  });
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
    f.shape([[-20, -60], [-21, -40], [-10, -10], [10, -10], [19, -40], [18, -60]], TWEED, { sw: 0 }); waistcoat(f, 0, -2, 58); f.shape([[-7, 0], [7, 0], [3, -20], [.6, -22], [-3, -19]], LINEN, { sw: .5 }); neck(f, 0, 0, RUDDY, 6.4); collar(f, 0, -1, '#3f5a3a');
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
/** Both feet on the floor, knees apart, seen from the front: the shins, and then the
 *  thighs, which come towards us from the lap and hide the top of the shins. */
function shins(f, who, { wide = 0 } = {}) {
  const L = -13 - wide, R = 15 + wide, foot = (x, y) => who === 'holmes' ? slipper(f, x, y, '#7a2430', '#2c2935') : who === 'china-man' ? slipper(f, x, y, BLACK) : shoe(f, x, y, { fill: '#3a2218', size: 1.06 });
  const hem = who === 'china-man' ? -4 : -10; foot(R + 1, -8); foot(L, -9);
  for (const [x, w, y] of [[R, 9, hem], [L, 9.4, hem - 1]]) { const s = tube(f, [[x, 40, w + .6], [x, 24, w], [x + .4, y, w - .8]], LEGS[who]); f.inside(s, () => f.shape([[x - 13, 42], [x + 13, 42], [x + 12, 24], [x, 19], [x - 12, 24]], '#1a0f1c', { sw: 0, op: .26 })); }
}
function thighs(f, who, { wide = 0 } = {}) {
  const fill = LEGS[who], L = -13 - wide, R = 15 + wide;
  f.shape([[4, 65], [18 + wide * .4, 64], [R + 10, 50], [R + 10.6, 38], [R + 5, 29], [R - 5, 28.6], [R - 10.6, 36], [2, 54]], fill);
  const s = f.shape([[0, 65], [-17 - wide * .4, 64], [L - 10, 50], [L - 11, 38], [L - 5, 28.4], [L + 5, 28], [L + 11, 36], [0, 55]], fill); f.shade(s, [[L - 16, 68], [-12 - wide * .4, 66], [L - 4, 50], [L - 5, 38], [L - 1, 26], [L - 16, 24]]);
  f.lines([[[L - 7, 38], [L, 34.6], [L + 7, 37]], [[R - 7, 38], [R, 35], [R + 7, 38]], [[-6, 60], [-9, 54]], [[8, 60], [11, 54]]], { sw: .4, op: .8 });
}
/** Skirts of a gown or coat: behind the legs, down the front of the seat. */
function skirts(f, fill, { wide = 0, low = 0, pattern } = {}) {
  for (const s of [f.shape([[-16, 62], [-25 - wide, 50], [-27 - wide, 26], [-28 - wide, low, 1], [-20 - wide, low - 3], [-8, low, 1], [-4, 40]], fill), f.shape([[14, 62], [26 + wide, 50], [28 + wide, 26], [28 + wide, low + 1, 1], [20 + wide, low - 2], [10, low + 1, 1], [8, 40]], fill)]) { if (pattern) pattern(s); f.hatch(s, { angle: 80, gap: 2, sw: .3, op: .5 }); }
}
function silkLap(f, wide) {
  const s = f.shape([[-18, 64], [-25 - wide, 50], [-27 - wide, 34], [-27 - wide, 5, 1], [-14, 2], [2, 3.6], [16, 3], [29 + wide, 6, 1], [29 + wide, 34], [26 + wide, 50], [16, 64], [-1, 60]], SILK); MEDAL(f, s);
  f.shade(s, [[-3, 52], [2, 40], [1, 6], [8, 6], [7, 40]], { op: 0, tone: .28 }); f.shade(s, [[-32 - wide, 60], [-21 - wide, 50], [-20 - wide, 30], [-21 - wide, 4], [-34 - wide, 4]], { op: .4 }); f.lines([[[-24 - wide, 36], [-14, 31], [-4, 37]], [[6, 37], [16, 31.6], [26 + wide, 37]], [[-7, 32], [-5, 18], [-6, 5]], [[9, 32], [11, 18], [10, 6]]], { sw: .45, op: .8 }); gold(f, [[-26.4 - wide, 7.4], [-14, 4.8], [2, 6.2], [16, 5.6], [28.4 + wide, 8.2]], 2.2);
}

/** The corners of a jacket, fallen open on either side of the thighs. */
function tails(f) { f.shape([[-24, 70], [-26.6, 58], [-26, 47], [-21, 44], [-17, 54], [-11, 64]], TWEED); f.shape([[22, 70], [25, 58], [25.6, 47], [21, 44], [16, 54], [11, 64]], TWEED); }

const SEATED = {
  holmes: {
    base(f) {
      skirts(f, GOWN, { low: -2 }); f.put({ x: -2, y: 112 }, () => TORSO.holmes(f));
      slipper(f, 15, -8, '#7a2430', '#2c2935'); tube(f, [[12, 40, 9.8], [13.4, 24, 9], [15, -10, 7.8]], CLOTH);
      // The other leg, thrown over the first.
      f.put({ x: 33, y: 15, turn: -14 }, () => slipper(f, 0, 0, '#7a2430', '#2c2935')); tube(f, [[18, 47, 9], [25, 33, 8.8], [32, 15, 7.6]], CLOTH);
      const s = f.shape([[-14, 64], [-22, 54], [-22.6, 44], [-15, 36], [-4, 34], [8, 36], [20, 38], [27, 43], [28, 51], [22, 58], [10, 63]], CLOTH); f.shade(s, [[-26, 46], [-12, 41], [4, 40], [18, 43], [31, 48], [28, 30], [-24, 28]], { angle: 20 });
      f.line([[-14, 45], [0, 49], [12, 54]], { sw: .45, op: .8 }).line([[16, 52], [22, 50], [26, 46]], { sw: .4, op: .8 });
      f.shape([[-20, 68], [-26, 54], [-27, 38], [-20, 36], [-16, 46], [-8, 56], [-1, 60], [-4, 64]], GOWN); f.lines([[[-23, 44], [-17, 54], [-9, 60]]], { sw: .4 });
      // The pipe, the elbow on the far arm of the chair.
      SLEEVE.holmes(f, [[9.6, 101, 5], [18, 88, 6.4], [25.6, 76, 6.2]]); f.shape([[14, 95, 1], [16.4, 82], [20, 71.6], [25, 66.4], [30.6, 67.6], [32.6, 73], [29.4, 84], [24.6, 97, 1]], GOWN); f.shape([[13.4, 101, 1], [14.8, 91.6, 1], [26.8, 93.4, 1], [24, 103, 1]], QUILT, { sw: .5 }); pipe(f, 3.6, 117); fist(f, 16.2, 106.6, { turn: 100, flip: true }); smoke(f, 16, 119);
      f.put({ x: -2, y: 112 }, () => holmesHead(f));
    },
    front(f) { nearArm(f, 'holmes', -14.6, 101.6); },
  },
  'china-man': {
    base(f) {
      slipper(f, 16, -8, BLACK); slipper(f, -13, -9, BLACK); tube(f, [[15, 30, 9], [16, -4, 8.4]], '#2d3140'); tube(f, [[-13, 30, 9.4], [-13.4, -5, 8.8]], '#2d3140'); f.put({ x: -2, y: 112 }, () => TORSO['china-man'](f)); silkLap(f, 0);
      SLEEVE['china-man'](f, [[8, 100.6, 5], [16, 87, 6.8], [19, 73, 7.6], [11, 65, 8], [1, 64, 8.6]]); gold(f, [[-.6, 56], [-3, 64], [-1, 72]], 2.2);
      SLEEVE['china-man'](f, [[-15, 101.4, 5.2], [-22, 87, 7.2], [-24, 72, 8], [-15, 63.6, 8.6], [-3.4, 64.6, 9]]); gold(f, [[-3.6, 55.6], [-1.2, 64.6], [-3.6, 73.6]], 2.2); f.put({ x: -2, y: 112 }, () => chineseHead(f));
    },
  },
  'old-man': {
    base(f) {
      skirts(f, ULSTER, { low: -4, pattern: s => checks(f, s, { gap: 4.4, op: .5 }) }); shins(f, 'old-man'); f.put({ x: 1, y: 105 }, () => TORSO['old-man'](f)); thighs(f, 'old-man');
      for (const q of [[[-20, 68], [-26, 52], [-27, 36], [-19, 33], [-12, 44], [-4, 54], [1, 62], [-4, 66]], [[21, 68], [27, 52], [28.6, 36], [21, 33], [14, 44], [7, 54], [1, 62], [8, 66]]]) { const s = f.shape(q, ULSTER); checks(f, s, { gap: 4.4, op: .5 }); } patches(f, [[21.6, 48, 3.4, 4.4, -18, '#8a5a3a']]);
      knotty(f, [5, 66], [8, -15]); f.shape([[2, 65], [8, 65], [9, 68.6], [5, 70.4], [1.4, 68.6]], '#7a5a34', { sw: .5 });
      SLEEVE['old-man'](f, [[13, 93.6, 4.8], [20, 81, 6.4], [19, 70, 6.6], [12, 65, 6]]); fist(f, 7.6, 63.6, { turn: 172 }); SLEEVE['old-man'](f, [[-12, 95, 5.4], [-21, 82, 7], [-19, 70, 7], [-8, 66, 6.2]]); fist(f, -2, 66.4, { turn: 4 });
      patches(f, [[-23, 78, 3.4, 4.2, 10, '#4e5a48']]); f.put({ x: 2, y: 106 }, () => oldHead(f));
    },
  },
  watson: {
    base(f) { shins(f, 'watson'); f.put({ x: -1, y: 111 }, () => TORSO.watson(f)); thighs(f, 'watson'); tails(f); },
    front(f, { paper }) {
      if (paper) {
        SLEEVE.watson(f, [[13, 102, 5.4], [25, 88, 7.4], [34, 74, 6.4]]); SLEEVE.watson(f, [[-16.6, 103, 5.8], [-28, 88, 7.8], [-34, 73, 6.6]]); newspaper(f); f.put({ x: -1, y: 112 }, () => watsonHead(f, { down: true })); return;
      }
      SLEEVE.watson(f, [[13, 102, 5.4], [22, 84, 7.2], [23, 68, 7], [19, 52, 6]]); cuff(f, 'watson', 18.4, 50.6, -110); palm(f, 16.4, 45, { turn: -106, skin: RUDDY });
      SLEEVE.watson(f, [[-16.6, 103, 5.8], [-25, 86, 7.6], [-25, 68, 7.2], [-17.6, 52, 6.2]]); cuff(f, 'watson', -16.6, 50.4, -66); palm(f, -14.4, 44.6, { turn: -70, skin: RUDDY }); f.put({ x: -1, y: 112 }, () => watsonHead(f));
    },
  },
};
/** The near arm along the arm of the chair, the hand over its end. */
function nearArm(f, who, x, y) {
  SLEEVE[who](f, [[x, y, 5.2], [x - 9, y - 15, 6.8], [-30.6, 70, 7], [-34, 61, 6.4]]); cuff(f, who, -34, 62, -104); palm(f, -35, 55, { turn: -98 });
}
/** The open Daily Chronicle, held in both hands. */
function newspaper(f, hands = true) {
  const PAPER = '#ece3cb', far = f.shape([[1, 100, 1], [38, 104, 1], [39, 52, 1], [1, 46, 1]], PAPER), near = f.shape([[1, 100, 1], [-36, 104, 1], [-37, 52, 1], [1, 46, 1]], '#e2d7bb');
  // Lines that follow each page, which leans back from the fold.
  const at = (side, u, v) => side > 0 ? [1 + 37.4 * u, 100 - 54 * v + u * (4 + 2 * v)] : [1 - 37.4 * u, 100 - 54 * v + u * (4 + 2 * v)], rows = (side, u0, u1, v0, v1, step) => { for (let v = v0, i = 0; v < v1; v += step, i++) f.line([at(side, u0, v), at(side, u1 - (i % 5 === 4 ? .08 : 0), v)], { sw: .42, op: .62 }); };
  f.inside(far, () => {
    f.raw(`<g transform="translate(${f.back ? 37 : 3.4} -94.6) rotate(${f.back ? 6 : -6})${f.back ? ' scale(-1 1)' : ''}"><text font-size="3.3" font-weight="700" textLength="32" lengthAdjust="spacingAndGlyphs" font-family="Georgia,'Times New Roman',serif" fill="${INK}">DAILY CHRONICLE</text></g>`);
    f.line([at(1, .05, .13), at(1, .95, .13)], { sw: .5 }).line([at(1, .05, .16), at(1, .95, .16)], { sw: .3 });
    for (const [a, b] of [[.06, .32], [.37, .63], [.68, .94]]) { f.line([at(1, a, .21), at(1, b, .21)], { sw: 1.3 }); rows(1, a, b, .26, a > .3 && a < .6 ? .52 : .95, .045); } f.shape([at(1, .37, .56), at(1, .63, .56), at(1, .63, .8), at(1, .37, .8)].map(p => [...p, 1]), '#b9ac8d', { sw: .35 }); rows(1, .37, .63, .85, .95, .045);
  });
  f.inside(near, () => { for (const [a, b] of [[.06, .32], [.37, .63], [.68, .94]]) { f.line([at(-1, a, .08), at(-1, b, .08)], { sw: 1.1 }); rows(-1, a, b, .13, .95, .045); } f.shape([[1, 101], [-5, 101], [-4, 45], [1, 45]], '#1a0f1c', { sw: 0, op: .2 }); });
  f.line([[1, 100], [1, 46]], { sw: .7 });
  if (hands) for (const k of [-1, 1]) f.put({ x: k * 37.6 + .8, y: 74, flip: k > 0 }, () => { f.shape([[-5, 5], [-1, 5.4], [3, 4.6], [6.4, 4], [6.6, 2], [3, 1.4], [4, .6], [4, -4], [1, -6], [-4, -5]], RUDDY, { sw: .5 }); f.lines([[[-1, 1], [2, .8], [3.6, .6]], [[-1, -2], [2, -2.2], [4, -2]]], { sw: .34 }); });
}

/** With a friend on the knees: pressed against the back, looking over a shoulder. */
const UNDER = who => ({
  base(f) {
    if (who === 'china-man') { slipper(f, 24, -8, BLACK); slipper(f, -21, -9, BLACK); tube(f, [[23, 30, 9], [24, -4, 8.4]], '#2d3140'); tube(f, [[-21, 30, 9.4], [-21.4, -5, 8.8]], '#2d3140'); }
    else { skirts(f, who === 'holmes' ? GOWN : ULSTER, { wide: 5, low: -3, pattern: who === 'holmes' ? undefined : s => checks(f, s, { gap: 4.4, op: .5 }) }); shins(f, who, { wide: 9 }); }
    f.put({ x: -13, y: 113 }, () => TORSO[who](f)); if (who === 'china-man') silkLap(f, 7); else thighs(f, who, { wide: 9 }); SLEEVE[who](f, [[0, 101, 5], [14, 90, 6.4], [27, 76, 6.6], [34, 66, 6.2]]); cuff(f, who, 34, 67, -56); palm(f, 37, 61.4, { turn: -62 });
    f.put({ x: -20, y: 121, turn: 5 }, () => HEAD[who](f, { brow: 1.5, gaze: .35 }));
  },
  front(f) { nearArm(f, who, -25, 101); },
});
/** Watson on somebody's knees: higher, nearer, his feet off the floor. */
const ON_LAP = {
  base(f) {
    f.put({ x: 9, y: 15, size: 1.04 }, () => {
      for (const [x, y, t] of [[15, 3, -20], [-12, 1, -16]]) shoe(f, x, y, { fill: '#3a2218', turn: t, size: 1.06 });
      for (const [x, w, y] of [[15, 9, 2], [-13, 9.4, 0]]) { const s = tube(f, [[x, 40, w + .6], [x, 24, w], [x + .4, y, w - .8]], TWEED); f.inside(s, () => f.shape([[x - 13, 42], [x + 13, 42], [x + 12, 24], [x, 19], [x - 12, 24]], '#1a0f1c', { sw: 0, op: .26 })); }
      f.put({ x: -1, y: 111 }, () => TORSO.watson(f)); thighs(f, 'watson'); tails(f);
    });
  },
  front(f, options) { f.put({ x: 9, y: 15, size: 1.04 }, () => SEATED.watson.front(f, options)); },
};
export const SITTING = { ...SEATED, under: { holmes: UNDER('holmes'), 'china-man': UNDER('china-man'), 'old-man': UNDER('old-man') }, lap: ON_LAP };


export const STANDING = { holmes: { home: holmesHome, street: holmesStreet }, 'china-man': { home: chineseStanding, street: chineseStanding }, 'old-man': { home: oldStanding, street: oldStanding }, watson: { home: watsonHome, street: watsonStreet }, lestrade: { home: lestradeStanding, street: lestradeStanding } };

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
    f.put({ x: -1, y: -73, size: .62 }, () => newspaper(f, false)); for (const k of [-1, 1]) f.put({ x: k * 22.6, y: -29, flip: k > 0 }, () => { f.shape([[-5, 5], [-1, 5.4], [3, 4.6], [6.4, 4], [6.6, 2], [3, 1.4], [4, .6], [4, -4], [1, -6], [-4, -5]], '#6d4a30', { sw: .5 }); f.lines([[[-1, 1], [2, .8], [3.6, .6]], [[-1, -2], [2, -2.2], [4, -2]]], { sw: .34 }); });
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
    f.put({ x: 6, y: 33, size: .7 }, () => newspaper(f, false)); for (const [x, flip] of [[-20.4, false], [32.6, true]]) f.put({ x, y: 84, flip }, () => { f.shape([[-5, 5], [-1, 5.4], [3, 4.6], [6.4, 4], [6.6, 2], [3, 1.4], [4, .6], [4, -4], [1, -6], [-4, -5]], GLOVE, { sw: .5 }); f.lines([[[-1, 1], [2, .8], [3.6, .6]], [[-1, -2], [2, -2.2], [4, -2]]], { sw: .34 }); });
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
