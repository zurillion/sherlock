// The characters from the neck down, one drawing for each pose and dress.
// Feet at the origin when they stand; the middle of the armchair when they sit.
import { INK } from './kit.mjs';
import { SKIN, RUDDY, LINEN, GOLD, BLACK, GOWN, QUILT, CLOTH, CAPE, TWEED, MUSTARD, NAVY, SILK, ULSTER, DUST, SERGE, SALLOW, tube, bent, shoe, slipper, neck, collar, checks, sideLegs, sideSkirt, waist } from './parts.mjs';
import { holmesHead, chineseHead, lestradeHead, stoutHead, strakerHead, thinHead, watsonHead } from './heads.mjs';
import { daphneAsleep, daphneNight, daphneOnSofa, daphneSobbing, daphneStanding } from './daphne.mjs';
import { jonesPassenger, jonesRiding, jonesStanding, triciaHome, triciaPassenger, triciaRiding, triciaStreet } from './tricia.mjs';
import { basilAsleep, basilHome, basilPassenger, basilRiding, basilStreet, majorRiding, majorShaken, majorStanding } from './suspects.mjs';
import { elevenCarrying, elevenHurt, elevenStanding, twelveCarrying, twelveStanding } from './constables.mjs';
import { germanPassenger, germanRiding, germanStanding } from './german.mjs';
import { cookStanding, gardenerDigging, gardenerStanding, maidStanding } from './servants.mjs';
import { edges } from './figure.mjs';
import { POSES, hand as inHand, folded, gloves, knob as roundKnob, reach, reading, band, writing, BUILD, SHIRT, VIEW } from './hands.mjs';
import { lighting } from './lamp.mjs';
import { lapChecks, lapPatch, oldHead, oldPassenger, oldRiding, oldSeated, oldStanding, plaid, sleeve as oldSleeve, trunk } from './old-man.mjs';

/** The turned up cuff of the dressing gown. */
const quilted = (from = 3, r = 6.2, to = from + 8) => ({ from, to, r, s: r + .3, fill: QUILT, sw: .55, pattern: (s, f) => f.inside(s, () => { for (const angle of [45, -45]) f.hatch(s, { angle, gap: 2.6, sw: .26, op: 1 }); }, { sw: .55 }) });
/** Holmes' calabash; origin where the lips hold it. */
function pipe(f, x, y) {
  f.put({ x, y }, () => {
    f.line([[-.6, .2], [3.6, -1.6], [7.4, -5.6], [9.4, -7.6]], { sw: 2.2 }).line([[-.6, .2], [3.6, -1.6], [7, -5.2]], { sw: 1.2, stroke: '#3a2a22' });
    f.shape([[7.4, -4.8], [8.2, -7.8], [10.6, -10], [13.4, -9], [14.6, -5], [14.8, -1], [10.2, -1], [9.6, -4]], '#8a4a22', { sw: .5 }); f.shape([[9.8, -1.4], [15.2, -1.4], [15.6, .4], [9.4, .4]], '#e9dfc4', { sw: .45 });
  });
}
/** The pipe at his lips, and the left hand round its bowl: the fingers before it, the thumb on the side of his face. */
function smokes(f, x, y, elbow) {
  const h = inHand(f, { build: BUILD.holmes, side: 'left', on: [[x + 11.6, y - 5.2], [.2, 7.6, -3.3]], pose: { ...POSES.rod, bend: [[44, 62, 40], [46, 64, 40], [48, 66, 40], [50, 68, 40]], lean: [3, 1, -1, -3] }, point: [-.4, .5, .77], back: [.85, .1, .5], elbow, size: .92, inside: [quilted(2)], hold: [{ at: [.2, 7.6, -3.3], draw: () => pipe(f, x, y) }] });
  band(f, h, quilted(2)); smoke(f, x + 12.4, y + 2);
}
function smoke(f, x, y) { f.line([[x, y], [x + 2, y + 5], [x - 1, y + 10], [x + 2, y + 16], [x + .4, y + 21]], { sw: 1.1, stroke: '#f3ead6', op: .5 }).line([[x + 1, y + 3], [x + 4, y + 8], [x + 2, y + 13]], { sw: .7, stroke: '#f3ead6', op: .4 }); }

// ---------------------------------------------------------------- standing

function holmesHome(f) {
  // Trousers and slippers.
  slipper(f, 10, 9.4, '#7a2430', '#2c2935'); slipper(f, -10, 8.4, '#7a2430', '#2c2935'); tube(f, [[8, 50, 9], [9, 30, 7.8], [9.4, 7, 7.4]], CLOTH); tube(f, [[-9, 50, 9.6], [-9.6, 30, 8.2], [-10, 6, 7.8]], CLOTH);

  // The far sleeve, up to the pipe.
  bent(f, [[10, 148, 5], [18, 134, 6.6]], [24.4, 118, 6.3], [[23.2, 130, 6.2], [21, 143.6, 5.6]], GOWN); f.lines([[[19, 119], [23, 118.6], [25.4, 121]]], { sw: .4 });
  const gown = f.shape([[-6, 156], [-14, 152.6], [-20.6, 147], [-22, 134], [-19.4, 116], [-18, 101], [-20, 74], [-23, 44], [-24.6, 21, 1], [-14, 17.6], [-3, 17.4], [4, 19, 1], [11, 18], [18.6, 21, 1], [17.4, 48], [15.4, 78], [13.4, 101], [15.4, 118], [17.4, 136], [16.6, 147], [11, 152.4], [5, 156]], GOWN);
  f.shade(gown, [[-26, 156], [-15, 153], [-13, 128], [-11.6, 101], [-13, 70], [-15, 40], [-14, 10], [-32, 10]], { gap: 1.7 });
  f.inside(gown, () => { f.shape([[4, 18], [3.4, 50], [3, 98], [6, 98], [9, 60], [9.4, 17]], '#1a0f1c', { sw: 0, op: .2 }); });
  f.lines([[[-9, 97], [-11, 72], [-10, 40], [-11, 22]], [[-4, 97], [-3.4, 66], [-5, 34]], [[10, 97], [12, 70], [12.6, 40], [14, 24]], [[-14, 98], [-17, 78], [-18, 60]]], { sw: .45, op: .75 });
  // Shirt, cravat, and the quilted shawl collar down to the hem.
  neck(f, 0, 158, SKIN); f.shape([[-6, 154], [5, 154], [6.4, 140], [3, 118], [-4, 138]], '#4a4350', { sw: .5 }); collar(f, 0, 157, '#8c2434', f.shape([[-6, 154], [5, 154], [5.8, 145], [2.2, 130, 1], [-3.8, 143]], LINEN, { sw: .5 }));
  const lapels = [() => f.shape([[5, 156.4], [8.6, 154.6], [11.6, 142], [9.4, 122], [6.4, 104], [6, 60], [6.4, 19, 1], [2.4, 18.4, 1], [2, 60], [1.6, 104], [3.6, 118], [6.4, 138], [5.4, 150]], QUILT), () => f.shape([[-6, 157], [-10.6, 154], [-12, 142], [-7, 122], [-1, 104], [4, 101], [3.4, 112], [-1, 126], [-4.4, 140], [-5, 150]], QUILT)];
  // The left one lies over the right.
  for (const draw of f.back ? lapels : lapels.reverse()) { const s = draw(); f.inside(s, () => { f.hatch(s, { angle: 45, gap: 2.6, sw: .26, op: 1 }); f.hatch(s, { angle: -45, gap: 2.6, sw: .26, op: 1 }); }); }
  // The cord.
  f.line([[-18, 103], [-8, 100.6], [3, 100.4], [13.4, 102.6]], { sw: 2.9 }).line([[-18, 103], [-8, 100.6], [3, 100.4], [13.4, 102.6]], { sw: 1.9, stroke: GOLD });
  for (const l of [[[2.6, 100], [.4, 90], [1, 76]], [[4, 100], [6.6, 88], [6, 71]]]) { f.line(l, { sw: 2.3 }).line(l, { sw: 1.4, stroke: GOLD }); const [x, y] = l[2]; f.shape([[x - 1.2, y], [x + 1.2, y], [x + 2, y - 8, 1], [x - 2, y - 8, 1]], GOLD, { sw: .45 }); f.lines([[[x - .5, y - 2], [x - .8, y - 7.6]], [[x + .5, y - 2], [x + .8, y - 7.6]]], { sw: .25 }); }
  f.shape([[1, 102.6], [5.4, 102.4], [6, 98.6], [3, 97], [.6, 98.8]], GOLD, { sw: .5 });
  // The near arm: the hand is in the pocket, thumb and all, and only its back is seen.
  reach(f, { build: BUILD.holmes, ...VIEW.hangNear, at: [-16.4, 97.4], point: [.26, -.96, .05], elbow: [-22.8, 119, -3], pose: 'loose', size: .94 }, (end, z) => {
    const pocket = f.shape([[-21, 92, 1], [-4.6, 90.4, 1], [-4.4, 73], [-7, 70.4], [-18.6, 71.4], [-21, 74]], GOWN, { sw: .5 }); f.shade(pocket, [[-25, 95], [-13, 93], [-13.6, 69], [-25, 69]], { op: .4, sw: .5 }); f.shape([[-21.6, 93.6, 1], [-4.2, 92, 1], [-4.4, 87.8, 1], [-21.4, 89.2, 1]], QUILT, { sw: .5 });
    tube(f, [[-13, 147.6, 5.2], [-19.4, 136, 6.6], [-22.8, 120, 6.8], ...end], GOWN, { sleeve: true, end: z });
  }, { w: 5.8, turnup: quilted(1.8, 6.6) }); f.lines([[[-26, 124], [-20, 121], [-18.6, 117]]], { sw: .4 });
  // The far hand round the bowl of the pipe.
  smokes(f, 5.6, 163, [24.4, 118, -8]);
  f.put({ x: 0, y: 158 }, () => holmesHead(f));
}

/** Dressed to go out, but for the cape and the cap that hang by the front door: a black frock
 *  coat over a grey waistcoat, one hand on the lapel. */
function holmesIndoors(f) {
  const COAT = '#2b2831', FACING = '#1c1a22', TROUSERS = '#5d5861';
  shoe(f, 10, 9.4); shoe(f, -9.8, 8.4); tube(f, [[8, 80, 9], [9, 40, 8], [9.6, 7.4, 7.4]], TROUSERS); tube(f, [[-8.4, 80, 9.4], [-9.4, 40, 8.4], [-9.8, 6.4, 7.8]], TROUSERS); f.shape([[-16, 98, 1], [12, 98, 1], [15, 78, 1], [1.4, 74, 1], [-1, 74, 1], [-17.6, 78, 1]], TROUSERS, { sw: 0 }); f.line([[0, 96], [.6, 84], [.2, 72]], { sw: .5 }).line([[.4, 76], [-5, 72]], { sw: .4 });
  f.shape([[-13, 150], [9, 150], [9, 92], [-13, 92]], '#77747c', { sw: 0 }); const vest = f.shape([[-9, 146], [8, 146], [9.6, 118], [9, 96], [4.6, 91, 1], [2, 94, 1], [-2, 90.6, 1], [-10, 95], [-11, 118]], '#77747c'); f.hatch(vest, { angle: 60, gap: 2.4, sw: .22, op: .5 });
  neck(f, 0, 158, SKIN); collar(f, 0, 157, '#8c2434', f.shape([[-6, 154], [5, 154], [6.4, 144], [2.4, 129, 1], [-4, 142]], LINEN, { sw: .5 })); f.line([[2.2, 129], [3, 112], [2.2, 94]], { sw: .5 }); for (const y of [124, 116, 108, 100]) f.dot(4.6, y, .8, '#1d1a20', .3);
  f.line([[4.4, 112], [7.4, 108.6], [10.4, 110.6]], { sw: 1.3 }).line([[4.4, 112], [7.4, 108.6], [10.4, 110.6]], { sw: .7, stroke: GOLD });
  const right = f.shape([[5, 156.4], [11, 152.4], [17, 147], [17.6, 136], [15.4, 118], [13.8, 103], [17, 80], [19.6, 53, 1], [9.4, 51, 1], [8.4, 78], [8.4, 100], [9.4, 122], [6.4, 140]], COAT); f.hatch(right, { angle: 70, gap: 1.8, sw: .22, op: .5 });
  const left = f.shape([[-5.4, 157], [-14, 152.6], [-20.6, 147], [-22, 134], [-19.4, 116], [-17.6, 102], [-20.4, 78], [-23, 52, 1], [-9, 49.6, 1], [-8, 78], [-8.6, 100], [-8.4, 120], [-5, 140]], COAT); f.shade(left, [[-26, 156], [-15, 153], [-14, 128], [-12.6, 101], [-15, 44], [-32, 44]], { tone: .34, gap: 1.7 });
  f.lines([[[-17.4, 102], [-12, 100], [-8.6, 100.6]], [[8.4, 100.6], [11, 100.2], [13.8, 102]], [[-13, 98], [-15, 74], [-15.6, 54]], [[12, 98], [13.6, 74], [14.4, 54]]], { sw: .5, stroke: '#6f7488', op: .9 });
  f.shape([[4.6, 157], [8.4, 154.6], [12.4, 144], [10, 140.6], [11.6, 137], [8.6, 118, 1], [5.8, 136], [4.8, 148]], FACING, { sw: .55 }); f.shape([[-5, 157.6], [-10, 154.6], [-13.4, 144], [-10.8, 140.4], [-12.4, 136], [-8, 117, 1], [-4.6, 138], [-4.6, 150]], FACING, { sw: .55 });
  // The far hand holds the lapel, the fingers behind it and the thumb on it; the near one hangs.
  folded(f, [[10.6, 148, 5], [18.8, 132, 6.4]], 6, { build: BUILD.holmes, side: 'left', on: [[9.4, 134], [1.2, 9, -1]], point: [-.62, .7, .3], back: [.5, .2, .84], elbow: [22.8, 113, -8], size: .9, pose: 'rod', cuff: SHIRT }, COAT, { w: 4.9 });
  reach(f, { build: BUILD.holmes, ...VIEW.hangNear, at: [-22.6, 92.6], elbow: [-23, 117, -3], size: .94, cuff: SHIRT }, (end, z) => tube(f, [[-13.4, 148, 5.2], [-20, 135, 6.6], [-23, 117, 6.2], ...end], COAT, { tone: .34, sleeve: true, end: z })); f.lines([[[-28.6, 121], [-24, 118], [-21, 119]]], { sw: .5, stroke: '#6f7488' });
  f.put({ x: 0, y: 158 }, () => holmesHead(f));
}

export const GLOVES = '#4a3024';
/** A sleeve of the travelling coat, with the checks that turn round it. */
const tweed = (f, line, end = 0) => { let long = 0; line.forEach((p, i) => { if (i) long += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]); }); const [a, b] = edges(line); return tube(f, line, CAPE, { end, pattern: s => plaid(f, s, a, b, { across: 3, along: Math.round(long / 4.6), bow: -1, op: .7 }) }); };
/** The palm on the gold knob, the arm a little away from the body: the cane stands by itself under it. */
function caneKnob(f) {
  f.line([[-31, 87], [-32.4, 45], [-33.8, 1]], { sw: 2.5 }).line([[-31, 87], [-32.4, 45], [-33.7, 3]], { sw: 1.4, stroke: '#6d4122' }); f.line([[-33.7, 3], [-33.8, .6]], { sw: 2, stroke: GOLD });
  const c = [-31, 88], r = 3.5;
  // In front of him when it is the far hand, out to his side when it is the near one: the knob shows between the forefinger and the thumb.
  reach(f, { build: BUILD.holmes, side: 'right', round: { c, r, rod: [-.03, -1] }, point: f.back ? [-.6, -.36, .7] : [-.74, -.4, .52], back: f.back ? [-.05, .92, .4] : [-.12, .9, .4], elbow: [-22.6, 118, -8], skin: GLOVES, glove: true, size: .94, hold: [{ draw: () => roundKnob(f, c, r, GOLD, { rod: [-.03, -1] }) }] }, (end, z) => tweed(f, [[-19, 124, 6.6], [-22.6, 115, 6.6], ...end], z));
}
/** The glove round the wood, under the knob. */
function caneShaft(f) {
  f.line([[-26, 93], [-27.4, 48], [-28.6, 1]], { sw: 2.5 }).line([[-26, 93], [-27.4, 48], [-28.6, 3]], { sw: 1.4, stroke: '#6d4122' }); f.line([[-28.5, 3], [-28.6, .6]], { sw: 2, stroke: GOLD });
  const knob = () => f.shape([[-28.4, 94], [-23.4, 94], [-23, 97.6], [-25.8, 99.6], [-28.8, 97.6]], GOLD, { sw: .45 });
  reach(f, { build: BUILD.holmes, side: 'right', on: [[-26.2, 86.6], [0, 7.6, -2.6]], point: [.5, -.25, .82], back: [-.8, .1, .6], pose: 'rod', elbow: [-22.4, 112, -8], skin: GLOVES, glove: true, size: .94 }, (end, z) => tweed(f, [[-18.6, 122, 6.6], [-22.4, 110, 6.5], ...end], z)); f.line([[-25.9, 95], [-26.1, 91.4]], { sw: 2.5 }).line([[-25.9, 95], [-26.1, 91]], { sw: 1.4, stroke: '#6d4122' }); knob();
}
/** The cane is always in his left hand, so that the right one is free for the lens, the purse or the revolver: it is the
 *  near hand when he looks to the left, and the far one, a little smaller, when he looks to the right. */
function holmesStreet(f, _, lit = false) {
  const lamp = () => lighting(f, { build: BUILD.holmes, elbow: [-26, 114, -26], skin: GLOVES, glove: true }, (end, z) => tweed(f, [[-17, 128, 6.6], [-26, 114, 6.6], ...end], z), { w: 5.5 });
  const cane = () => f.grips({ knob: () => caneKnob(f), shaft: () => caneShaft(f) });
  shoe(f, 10, 9.4); shoe(f, -9.8, 8.4); tube(f, [[8, 45, 8.6], [8.8, 27, 7.6], [9.4, 7.6, 7.2]], '#4a4148'); tube(f, [[-8, 45, 9], [-9, 27, 8], [-9.6, 6.6, 7.6]], '#4a4148');
  // The far arm comes from under the cape, half behind the coat.
  if (f.back && lit) lamp();
  else if (f.back) reach(f, { build: BUILD.holmes, ...VIEW.hangFar, at: [22.8, 90.4], elbow: [21.6, 112, 2], skin: GLOVES, glove: true, size: .94 }, (end, z) => tweed(f, [[18, 124, 6.2], [21.6, 109, 6.4], ...end], z), { w: 5.4 });
  else f.put({ x: -.4, y: 1.6, flip: true, size: .98 }, cane);
  const coat = f.shape([[-10, 140], [-17, 112], [-18.4, 84], [-22, 52], [-23.6, 30, 1], [-12, 26.6], [0, 26.6], [4, 28, 1], [12, 27], [20, 30, 1], [18.6, 56], [15.4, 86], [14, 112], [10, 140]], CAPE);
  checks(f, coat); f.shade(coat, [[-28, 142], [-10, 142], [-9, 100], [-11, 64], [-12, 20], [-32, 20]], { op: .4 });
  f.line([[3, 106], [3.4, 66], [3.8, 28]], { sw: .7 }).lines([[[-9, 90], [-11, 60], [-12, 34]], [[9.6, 90], [12, 60], [13, 34]]], { sw: .45, op: .8 }); for (const y of [92, 78, 64]) f.dot(f.back ? .4 : 6.4, y, 1.1, '#3b2414', .4);
  // The near one, under the edge of the cape.
  if (f.back) cane(); else if (lit) lamp(); else reach(f, { build: BUILD.holmes, ...VIEW.hangNear, at: [-23, 90.6], elbow: [-21.8, 112, -3], skin: GLOVES, glove: true, size: .96 }, (end, z) => tweed(f, [[-18, 122, 6.6], [-21.8, 108, 6.6], ...end], z), { w: 5.5 });
  caped(f);
}
/** The cape, whose hem hides the arms down to the elbow, with the scarf and the head. */
function caped(f) {
  const cape = f.shape([[-6, 157], [-15, 153], [-22, 146], [-27, 128], [-30.6, 106, 1], [-22, 101.6], [-10, 100], [2, 101], [4, 102, 1], [12, 101], [20.6, 102], [27.4, 105, 1], [24, 126], [18.6, 145], [12, 152.6], [5, 157]], CAPE);
  checks(f, cape); f.shade(cape, [[-32, 158], [-16, 154], [-17, 130], [-18.6, 96], [-36, 96]], { op: .4 });
  f.lines([[[3.4, 152], [4, 128], [3.8, 102]], [[-9, 148], [-12, 126], [-12.6, 103]], [[13, 147], [15.6, 126], [16.4, 104]], [[-17, 146], [-21, 126], [-23, 105]]], { sw: .5, op: .85 }); f.own(3.8, () => f.dot(6, 144, 1.2, '#3b2414', .4).dot(6.6, 134, 1.2, '#3b2414', .4));
  // Collar, turned up a little, and a scarf.
  neck(f, 0, 158, SKIN); f.shape([[-7, 160], [-10.6, 155], [-7, 149], [0, 146.6], [6, 149], [8, 155], [5.6, 159], [2, 155.6], [-3, 155.6]], '#8c2434');
  f.shape([[-7.6, 160.4], [-12.6, 154], [-10, 147], [-1, 144, 1], [-2, 149], [-7, 153.6]], '#b3986a'); f.shape([[6.4, 159.4], [10.6, 154], [9.6, 148], [2.6, 144, 1], [3, 149], [6, 153]], '#b3986a');
  f.put({ x: 0, y: 158 }, () => holmesHead(f, { hat: true }));
}

export const MEDAL = (f, s, edge) => f.inside(s, () => { let k = 0; const [x0, x1, y0, y1] = box(s); for (let y = y0; y < y1; y += 8.6, k++) for (let x = x0 + (k % 2) * 4.6; x < x1; x += 9.2) f.raw(`<circle cx="${x.toFixed(1)}" cy="${(-y).toFixed(1)}" r="3" fill="none" stroke="#6f9ad4" stroke-width=".4"/><circle cx="${x.toFixed(1)}" cy="${(-y).toFixed(1)}" r="1.2" fill="none" stroke="#6f9ad4" stroke-width=".35"/>`); }, { sw: edge });
const box = s => [Math.min(...s.poly.map(p => p[0])), Math.max(...s.poly.map(p => p[0])), Math.min(...s.poly.map(p => p[1])), Math.max(...s.poly.map(p => p[1]))];
export const gold = (f, line, w = 2) => f.line(line, { sw: w + 1 }).line(line, { sw: w, stroke: GOLD });
const toggles = (f, list) => { for (const [x, y, t = 0] of list) f.put({ x, y, turn: t }, () => { f.line([[-4.6, 0], [4.6, 0]], { sw: 2 }).line([[-4.6, 0], [4.6, 0]], { sw: 1.2, stroke: GOLD }); f.dot(0, 0, 1.3, '#a3262b', .4); }); };

function chineseStanding(f, _, lit = false) {
  const lamp = () => lighting(f, { build: BUILD.holmes, elbow: [-27, 116, -26], skin: SKIN, size: .92 }, (end, z) => tube(f, [[-13, 146.4, 5.2], [-21.6, 133, 7.2], [-27.4, 117, 8.2], ...end], SILK, { op: .35, sleeve: true, pattern: s => MEDAL(f, s, 0), end: z }), { w: 7, gap: 4.4, turnup: { from: 4.4, to: 6.2, r: 7.4, fill: GOLD, sw: .5 } });
  if (lit && f.back) lamp();
  slipper(f, 9.4, 9.4, BLACK); slipper(f, -9.8, 8.4, BLACK); tube(f, [[7.6, 60, 9], [8.6, 34, 8.6], [9, 15, 8]], '#2d3140'); tube(f, [[-8.4, 60, 9.4], [-9.4, 34, 9], [-10, 14, 8.4]], '#2d3140');
  const robe = f.shape([[-5, 155], [-14, 151.6], [-20.6, 145], [-21, 126], [-19, 100], [-21, 70], [-24.4, 44, 1], [-12, 41], [0, 40.4], [10, 41], [21, 44, 1], [18, 72], [15.4, 100], [16.6, 126], [16.6, 145], [11, 151.6], [5, 155]], SILK);
  MEDAL(f, robe); f.shade(robe, [[-28, 156], [-14, 153], [-13, 120], [-12, 90], [-14, 36], [-32, 36]], { op: .4 });
  f.lines([[[-8, 92], [-11, 66], [-12, 46]], [[-1, 88], [-1.6, 64], [-1, 46]], [[15, 60], [16.4, 48]]], { sw: .45, op: .8 });
  gold(f, [[-23.6, 46.4], [-12, 43.6], [0, 43], [10, 43.6], [20.4, 46.4]], 2.4);
  // It closes on his right side.
  f.own(-1, () => { gold(f, [[1, 153], [7, 148], [12.4, 140], [12.6, 118], [12, 90], [13, 66], [14.4, 47]], 1.6); toggles(f, [[6, 148.6, -30], [12.4, 134], [12, 88], [12.8, 70]]); }, true);
  neck(f, 0, 157, SKIN); f.shape([[-6.6, 159], [-7.4, 153], [0, 150.6], [6, 152.4], [6, 157], [1.4, 154.4]], GOLD, { sw: .5 });
  // Hands inside the sleeves.
  if (!lit || !f.back) tube(f, [[10.6, 145.6, 5], [20, 131.6, 6.4], [22.4, 118, 7.4], [14, 109, 8], [2, 108, 8.6]], SILK, { op: .3, sleeve: true, pattern: s => MEDAL(f, s, 0) }); gold(f, [[1.4, 100], [-1, 108], [1, 116]], 2.2);
  if (lit && !f.back) lamp(); else { tube(f, [[-13, 146.4, 5.2], [-20, 132, 7.2], [-22.4, 116, 8], [-14, 107.6, 8.6], [-1.6, 108.6, 9]], SILK, { op: .35, sleeve: true, pattern: s => MEDAL(f, s, 0) }); gold(f, [[-1.6, 99.6], [.8, 108.6], [-1.6, 117.6]], 2.2); } f.lines([[[-26, 122], [-19, 118], [-16, 113]], [[-22, 108], [-17, 111]], [[21, 122], [16, 118]]].slice(...lit ? f.back ? [0, 2] : [2] : []), { sw: .42 });
  f.put({ x: 0, y: 157 }, () => chineseHead(f));
}

function suitLegs(f, fill = TWEED) {
  shoe(f, 11, 9.4, { fill: '#3a2218' }); shoe(f, -10.6, 8.4, { fill: '#3a2218' });
  f.shape([[-19, 96], [17, 96], [17.4, 80], [6, 66], [-4, 66], [-19.6, 80]], fill, { sw: 0 });
  tube(f, [[9.4, 74, 9.4], [10.2, 44, 8.6], [11, 7, 8]], fill); tube(f, [[-9.8, 76, 10.4], [-10.4, 44, 9.2], [-10.8, 6, 8.6]], fill); f.shape([[-20, 92], [17.4, 92], [18, 74, 1], [1, 72.4, 1], [-20.2, 76, 1]], fill, { sw: 0 });
  f.line([[-20, 90], [-20.2, 75]], { sw: .62 }).line([[17.6, 90], [18.6, 73]], { sw: .62 }).line([[0, 94], [.6, 82], [.2, 71]], { sw: .5 }).line([[.4, 74], [-5, 70]], { sw: .4 }).line([[1, 75], [6, 72]], { sw: .4 });
}
/** The Daily Chronicle, as the game numbers it. */
const CHRONICLE = 25;
/** The paper folded and carried under the right arm: the arm holds it against the ribs, the forearm comes forward
 *  along it, and the open hand carries it from below, with the palm along its lower edge: the thumb in front, the four fingers up behind it, where we do not see them. The title is on top,
 *  and reads from the left also when the whole figure is mirrored. */
function tucked(f, { cloth, cuff, lap = false, skin, tone = .24, w = 0 }) {
  const paper = () => f.thing(CHRONICLE, () => f.put({ x: -13, y: 106, turn: 7 }, () => {
    f.shape([[-22.6, 8, 1], [23.4, 9.6, 1], [24.2, -7.6, 1], [-22.6, -9, 1]], '#cfc4a6', { sw: .5 }); const s = f.shape([[-22.6, 9, 1], [22.4, 9, 1], [22.8, -8.4, 1], [-22.6, -9, 1]], '#ece3cb');
    f.inside(s, () => {
      f.raw(`<text transform="translate(21 -3.6)${f.back ? ' scale(-1 1)' : ''}" text-anchor="${f.back ? 'start' : 'end'}" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="4.2" fill="${INK}">DAILY CHRONICLE</text>`); f.line([[-24, 2.6], [21.6, 2.6]], { sw: .34 }).line([[-24, 1.9], [21.6, 1.9]], { sw: .34 });
      for (let c = 0; c < 4; c++) for (let i = 0; i < 6; i++) f.line([[20.6 - c * 8, .2 - i * 1.5], [14.4 - c * 8 + (i * 5 + c * 3) % 4 * .5, .2 - i * 1.5]], { sw: .36, op: .65 });
      f.shape([[-24, 9], [-2, 9], [-7, 1], [4, -3], [22, -4.4], [23, -9], [-24, -9]], '#1a0f1c', { sw: 0, op: .18 });
    });
  }));
  const pose = { bend: [[62, 14, 8], [62, 14, 8], [64, 14, 8], [66, 14, 8]], lean: [3, 1, -1, -4], thumb: [[.68, .64, -.25], [.35, .74, -.55], [.24, .84, -.45]] };
  reach(f, { build: BUILD.watson, side: 'right', on: [[2, 99.2], [2.4, 6, -1.4]], point: [.98, .12, -.15], back: [0, -.95, .35], pose, elbow: [-26.6, 101.6, -4], skin, glove: lap, size: .94, hold: [{ at: [2, 6, -2], over: 1, draw: paper, join: true }], ...(!lap && { cuff: SHIRT }) }, (end, z) => tube(f, [[-15.6, 140.4, 5.8 + w], [-24.2, 126, 7.8 + w], [-28, 112.6, 7.6 + w], [-23, 102.8, 6.9 + w], ...end], cloth, { sleeve: true, tone, end: z }), { w: 5.6 + w, ...(lap && { turnup: { from: 2.2, to: 7.4, r: 6.6, fill: cuff, sw: .5 } }) });
  // Where the flesh of the thumb comes up over the edge of the paper, the line goes round it to the edge.
  f.lines([[[-.6, 101.4], [-1.5, 100.5], [-2, 99.6], [-2.1, 98.5]], [[2.52, 100.5], [2.72, 100.2], [2.3, 99.5]]], { sw: .5 });
  f.lines([[[-22.6, 112], [-26, 110.6], [-30.4, 111.4]], [[-21.6, 109.4], [-25.4, 107], [-28.6, 106.4]]], { sw: .42, op: .8 });

}
function waistcoat(f, x, y, h) {
  const v = f.shape([[x - 8, y], [x + 8, y], [x + 10, y - h * .5], [x + 9, y - h + 4], [x + 4.6, y - h, 1], [x + 1.4, y - h + 4, 1], [x - 2.4, y - h - 1, 1], [x - 10, y - h + 3], [x - 11, y - h * .5]], MUSTARD); f.inside(v, () => { f.hatch(v, { angle: 45, gap: 2, sw: .22, op: .5 }); });
  f.line([[x + 1.8, y - 14], [x + 2.4, y - h * .5], [x + 1.6, y - h + 4]], { sw: .5 }); for (let i = 0; i < 5; i++) f.dot(x + (f.back ? .2 : 3.6), y - 17 - i * (h - 22) / 5, .75, '#4a2f1c', .3); return v;
}
function watsonHome(f, paper) {
  suitLegs(f); waistcoat(f, 0, 146, 58);
  const shirt = f.shape([[-7, 148], [7, 148], [5.6, 138], [1.2, 124, 1], [-4.6, 137]], LINEN, { sw: .5 }); neck(f, 0, 148, RUDDY, 6); collar(f, 0, 147, '#3f5a3a', shirt);
  f.line([[-8.6, 107], [-3, 103], [2.4, 107]], { sw: 1.4 }).line([[-8.6, 107], [-3, 103], [2.4, 107]], { sw: .8, stroke: GOLD });
  // The jacket, open.
  const right = f.shape([[7, 149], [15, 145], [22.6, 138], [22, 118], [19.4, 98], [20.4, 80], [18, 73], [11, 74], [9.4, 88], [10.4, 104], [8, 120], [6.6, 136]], TWEED); f.hatch(right, { angle: 70, gap: 1.8, sw: .22, op: .5 });
  const left = f.shape([[-7, 149], [-17, 145], [-25, 138], [-25, 118], [-22.4, 98], [-23.6, 79], [-20, 71.6], [-10, 72], [-7, 82], [-8, 102], [-6.4, 118], [-7, 136]], TWEED); f.shade(left, [[-30, 150], [-17, 146], [-16, 118], [-14, 96], [-15, 66], [-32, 66]], { gap: 1.7 });
  f.shape([[6.6, 149.6], [10.6, 146], [13.6, 136], [11, 132.6], [12.6, 129.4], [8.6, 114, 1], [6.4, 130], [5.6, 142]], '#9a6b43', { sw: .5 }); f.shape([[-7, 149.6], [-12.4, 146], [-14.6, 136], [-11.6, 132.6], [-13, 129], [-6.6, 113, 1], [-5, 130], [-5.8, 142]], '#9a6b43', { sw: .5 });
  // The left hand in the pocket, as in the street; the other hanging, or with the paper under its arm.
  f.own(-1.1, () => { f.inside(f.shape([[22, 150, 1], [60, 150, 1], [60, 80, 1], [22.4, 80, 1], [22.4, 88.4, 1], [11.6, 87.4, 1], [11.6, 110, 1], [18.4, 111.6, 1], [20.4, 114.6, 1], [22, 118, 1]], 'none', { sw: 0 }), () => reach(f, { build: BUILD.watson, ...VIEW.hangFar, at: [20.4, 93.2], point: [-.26, -.96, .1], elbow: [26, 110.4, -5], size: .92, skin: RUDDY, cuff: SHIRT }, (end, z) => tube(f, [[13.4, 139.4, 5.4], [21, 125, 7.4], [26, 110.4, 7.2], ...end], TWEED, { sleeve: true, end: z }), { w: 5.6 }), { sw: 0 });
    f.line([[22.4, 137.6], [22.2, 128], [22, 118.4], [20.6, 115], [18.4, 111.6]], { sw: .62 }); f.lines([[[30, 117], [26.6, 113.6], [23, 113.4]], [[31, 110.6], [27.4, 108]]], { sw: .42 }); const flap = f.shape([[11.4, 87.4, 1], [22.4, 88.6, 1], [21, 75], [17.6, 73.4], [11.6, 74.4]], TWEED, { sw: .5 }); f.hatch(flap, { angle: 70, gap: 1.8, sw: .22, op: .5 }); f.shape([[11.2, 88.6, 1], [22.8, 89.8, 1], [22.6, 86.4, 1], [11.2, 85.2, 1]], '#9a6b43', { sw: .5 });
  if (paper) tucked(f, { cloth: TWEED, cuff: LINEN, skin: RUDDY });
  else {
      reach(f, { build: BUILD.watson, ...VIEW.hangNear, at: [-26.2, 81.6], elbow: [-27, 106, -3], skin: RUDDY, size: .94, cuff: SHIRT }, (end, z) => tube(f, [[-15.6, 140.4, 5.8], [-23.4, 126, 7.8], [-27, 106, 7.4], ...end], TWEED, { sleeve: true, end: z }), { w: 6.2 }); f.lines([[[-33, 112], [-28, 109], [-25, 110]], [[-29, 96], [-23, 98]]], { sw: .42 });
  } });
  f.put({ x: 0, y: 148.5 }, () => watsonHead(f));
}
/** Double-breasted, down to the knee, without its sleeves. */
export function overcoat(f) {
  const coat = f.shape([[-7, 149], [-17, 145.4], [-26, 138], [-26.4, 118], [-24, 98], [-26, 70], [-28, 44, 1], [-14, 40.6], [2, 40.6], [12, 41], [24, 44, 1], [22.4, 70], [20.6, 98], [23, 118], [23, 138], [15, 145.4], [7, 149]], NAVY);
  f.shade(coat, [[-34, 152], [-17, 147], [-16, 118], [-14, 96], [-16, 34], [-36, 34]], { tone: .34 }); f.lines([[[-10, 92], [-13, 66], [-14, 44]], [[17, 78], [18, 62], [18, 46]]], { sw: .55 }); f.lines([[[-6, 92], [-8, 66]], [[14, 77], [15, 60]]], { sw: .5, stroke: '#6b7ba6', op: .8 });
  // The left side closes over the right.
  f.own(-.6, () => { f.line([[9, 124], [9.6, 90], [10, 41]], { sw: .55 }); for (const y of [112, 97, 82]) { f.dot(5, y, 1.4, GOLD, .4); f.dot(-7, y + .4, 1.4, GOLD, .4); } }, true);
  neck(f, 0, 148, RUDDY, 6); collar(f, 0, 147, '#3f5a3a', f.shape([[-7, 146], [6.6, 146], [5, 132], [1, 120, 1], [-4.6, 130]], LINEN, { sw: .5 }));
  f.own(-.3, () => { f.shape([[6.4, 150.4], [11, 147], [16.4, 137], [12.6, 133], [14.4, 128.6], [9, 118, 1], [3, 124], [5.8, 140]], '#1d2438', { sw: .55 }); f.shape([[-7, 150.4], [-13, 147], [-17, 137], [-13.4, 132.6], [-15, 128], [-1, 119], [9, 118, 1], [-2, 127], [-6, 140]], '#1d2438', { sw: .55 }); }, true);
}
function watsonStreet(f, paper, lit = false) {
  const navy = (from, more) => (end, z) => tube(f, [...from, ...end], NAVY, { tone: .34, sleeve: true, end: z, ...more }), lamp = () => lighting(f, { build: BUILD.watson, elbow: [-29, 113, -26], skin: '#6d4a30', glove: true }, navy([[-16, 140.4, 6.2], [-24.6, 127.6, 8.2], [-29.6, 113.4, 7.8]]), { w: 6.4, turnup: { from: 2.4, to: 8.4, r: 7, fill: '#1d2438', sw: .5 } });
  suitLegs(f); overcoat(f);
  // The left hand goes into the pocket: the upper arm is behind the chest, the forearm comes out before the side of the coat. What the welt covers is not drawn.
  f.own(-1.3, () => { if (lit && paper) f.own(0, () => tucked(f, { cloth: NAVY, cuff: '#1d2438', lap: true, skin: '#6d4a30', tone: .34, w: .7 }), true); else { f.inside(f.shape([[23, 150, 1], [60, 150, 1], [60, 80, 1], [23.4, 80, 1], [23.4, 86.6, 1], [9.9, 82, 1], [9.9, 112, 1], [19, 112.2, 1], [21.3, 115, 1], [23, 118.4, 1]], 'none', { sw: 0 }), () => reach(f, { build: BUILD.watson, ...VIEW.hangFar, at: [20, 88.4], point: [-.34, -.93, .1], elbow: [27.4, 109, -6], size: .94, skin: '#6d4a30', glove: true }, (end, z) => tube(f, [[13.4, 139.4, 5.6], [22, 125, 8], [27.4, 109, 7.8], ...end], NAVY, { sleeve: true, end: z }), { w: 6.2, turnup: { from: 2.2, to: 8, r: 6.9, fill: '#1d2438', sw: .5 } }), { sw: 0 });
    f.line([[22.6, 139], [23, 128], [23, 118.6], [21.4, 115.4], [18.9, 112]], { sw: .62 }); f.shape([[9.8, 83.5, 1], [22.6, 87.7, 1], [23.4, 84.5, 1], [10.6, 80.3, 1]], '#1d2438', { sw: .5 }); f.lines([[[32, 116], [28.4, 112.2], [24.4, 112]], [[33, 109.4], [29, 106.6]]], { sw: .45, stroke: '#6b7ba6', op: .8 }); }
  if (lit) lamp(); else if (paper) tucked(f, { cloth: NAVY, cuff: '#1d2438', lap: true, skin: '#6d4a30', tone: .34, w: .7 });
  else {
      reach(f, { build: BUILD.watson, ...VIEW.hangNear, at: [-28, 80.6], elbow: [-28.4, 106, -3], skin: '#6d4a30', glove: true, size: .96 }, (end, z) => tube(f, [[-16, 140.4, 6.2], [-24, 126, 8.4], [-28.4, 106, 8], ...end], NAVY, { tone: .34, sleeve: true, end: z }), { w: 6.6, turnup: { from: 2.4, to: 9, r: 7.2, fill: '#1d2438', sw: .5 } }); f.line([[-34, 112], [-29, 109], [-26, 110]], { sw: .5, stroke: '#6b7ba6' });
  } });
  f.put({ x: 0, y: 148.5 }, () => watsonHead(f, { hat: true }));
}

/** Lestrade's light dustcoat, open over the dark suit of Scotland Yard; from the neck down to the hem. */
function dustcoat(f, hem = 50) {
  f.shape([[-13, 142], [13, 142], [14, 118], [12, 92], [-13, 92]], SERGE, { sw: 0 }); const shirt = f.shape([[-6.4, 146], [6.4, 146], [4.6, 132], [1.6, 117, 1], [-3.8, 131]], LINEN, { sw: .5 }); neck(f, 0, 148, SALLOW, 5.2); collar(f, 0, 147, '#5e2a48', shirt);
  f.shape([[5, 144], [9.4, 138], [8, 126], [1.6, 117, 1], [2.6, 127]], '#4a4a58', { sw: .5 }); f.shape([[-5.4, 144], [-9.6, 138], [-8, 126], [1.6, 117, 1], [-2.4, 128]], '#4a4a58', { sw: .5 }); f.line([[1.6, 117], [2.4, 104], [2, 92]], { sw: .5 }); f.own(2.2, () => { for (const y of [112, 104, 96]) f.dot(4.4, y, .85, '#15131a', .3);
  f.line([[4, 108], [8, 104.6], [11.6, 107]], { sw: 1.2 }).line([[4, 108], [8, 104.6], [11.6, 107]], { sw: .7, stroke: '#c9c7c2' }); });
  const right = f.shape([[6, 148.6], [13, 145], [19.4, 138.6], [19.4, 120], [17.4, 100], [19, 74], [20.6, hem, 1], [9.6, hem - 2.4, 1], [10, 80], [10.6, 104], [9.4, 124], [6, 138]], DUST); f.hatch(right, { angle: 72, gap: 2, sw: .22, op: .5 });
  const left = f.shape([[-6, 148.6], [-14, 145], [-21, 138.4], [-21.4, 120], [-19.4, 100], [-21.4, 74], [-23, hem, 1], [-11, hem - 3, 1], [-10.6, 80], [-11, 104], [-9.6, 124], [-6, 138]], DUST); f.shade(left, [[-28, 150], [-14.6, 146], [-14.6, 120], [-13, 96], [-15, hem - 8], [-30, hem - 8]], { gap: 1.8 });
  f.lines([[[-14, 96], [-15.6, 72], [-15, hem + 3]], [[15, 96], [16, 72], [16, hem + 4]]], { sw: .4, op: .8 }); for (const y of [118, 104, 90]) f.dot(f.back ? 12.4 : -12.8, y, 1.1, '#6b5233', .35);
  f.shape([[5.6, 149.4], [9.8, 146.6], [13.6, 137], [11, 133.6], [12, 129.6], [8.4, 118, 1], [6, 132], [4.8, 142]], '#d2be9a', { sw: .52 }); f.shape([[-6, 149.4], [-11, 146.6], [-14.6, 137], [-11.6, 133.4], [-12.8, 129.4], [-8.6, 117, 1], [-6, 132], [-5, 142]], '#b59d75', { sw: .52 });
}
/** Lestrade on his feet, small and straight: the notebook on one hand, the pencil in the other. `arms`: both of them, when they do something else. */
export function lestradeStanding(f, arms) {
  f.put({ size: .945 }, () => {
    // Dark trousers into leather leggings, as for a day in the country; the left foot turns in.
    shoe(f, 9.6, 9.4, { fill: '#2b1d17', size: .95 }); shoe(f, -9.4, 8.4, { fill: '#2b1d17', size: .95, turn: 7 });
    for (const [x, w, k] of [[9.4, 7.6, 1], [-9.6, 8, 0]]) { tube(f, [[x - .6, 84, w + 1], [x, 58, w], [x, 34, w - .6]], SERGE); const g = tube(f, [[x, 38, w - .6], [x + .2, 24, w - .2], [x + (k ? .6 : 0), 6.4, w - 1.4]], '#7b5232'); f.inside(g, () => f.lines([[[x + 3.4, 40], [x + 3.8, 22], [x + 3.4, 6]]], { sw: .5 })); for (const y of [32, 26, 20, 14]) f.dot(x + 4.8, y, .6, GOLD, .25); }
    const hip = arms ? 13 : 16; f.shape([[-hip - 1, 96], [hip, 96], [hip + .4, 82], [1, 72], [-hip - 1.6, 82]], SERGE, { sw: 0 });
    dustcoat(f);
    // The left arm holds the notebook up, where he can read it; the pencil is in the right hand.
    if (arms) arms(f); else f.own(-.6, () => { const note = () => f.put({ x: 6.6, y: 120, turn: 12 }, () => {
      f.shape([[-5.4, -7.4, 1], [6.8, -7.4, 1], [6.8, 8.4, 1], [-5.4, 8.4, 1]], '#ece3cb', { sw: .5 }); f.lines([[[6.2, -7], [6.2, 8]]], { sw: .25, op: .7 });
      f.shape([[-6.2, -8, 1], [5.8, -8, 1], [5.8, 8, 1], [-6.2, 8, 1]], '#1c1a20', { sw: .6 }); f.line([[3.6, -7.8], [3.6, 7.8]], { sw: .7, stroke: '#8c2434' }); f.line([[-6, 8.4], [6.4, 8.6]], { sw: 1.5, stroke: '#8c2434' }); f.line([[-5.2, 6.4], [-5.2, -6.4]], { sw: .4, stroke: '#6a6672', op: .8 });
    });
    // It lies on his open hand: the four fingers are behind it, on our side, and the thumb comes round its edge to the page.
    folded(f, [[12.6, 139, 5], [19.8, 125, 6.6]], 6.2, { build: BUILD.lestrade, side: 'left', on: [[9, 117], [.4, 10, -1.3]], point: [-.66, .62, .42], back: [.3, -.3, .9], pose: { bend: [[10, 18, 10], [12, 20, 10], [12, 20, 10], [10, 18, 10]], lean: [5, 1, -4, -10], thumb: [[.9, .4, -.3], [.6, .74, -.5], [.1, .85, -.7]] }, elbow: [24, 103, -9], skin: SALLOW, size: .9, cuff: SHIRT, hold: [{ at: [.6, 9, -2.4], draw: note, join: true }] }, DUST, { w: 5 });
    const pencil = (f, h) => { const a = h.put([2.5, 12, -3.6]), b = h.put([3.9, 6.4, .6]), at = k => [0, 1].map(i => a[i] + (a[i] - b[i]) * k); f.line([at(.62), at(0), at(-1.5)], { sw: 1.5 }).line([at(.34), at(0), at(-1.42)], { sw: .9, stroke: '#d8b04c' }); };
    reach(f, { build: BUILD.lestrade, ...VIEW.hangNear, at: [-20.4, 89.4], elbow: [-22.4, 108, -3], skin: SALLOW, size: .92, cuff: SHIRT, pose: 'pen', point: [.34, -.88, .34], hold: [{ at: [2.2, 12, -4], draw: pencil }] }, (end, z) => tube(f, [[-13.8, 140, 5.4], [-20, 126, 7.2], [-22.4, 108, 6.8], ...end], DUST, { sleeve: true, end: z }), { w: 5.5 }); f.line([[-27.4, 112], [-22.6, 109.4], [-19.6, 110.4]], { sw: .42 }); });
    f.put({ x: 0, y: 148.4 }, () => lestradeHead(f));
  });
}

export const BRAID = '#0d0f18', SHEEN = '#66739f', FLUSH = '#dd9a78';
/** A cord of black braid with the light on it. */
const cord = (f, list, w = 1.5) => f.lines(list, { sw: w, stroke: BRAID }).lines(list.map(l => l.map(([x, y]) => [x - .1, y + .28])), { sw: .32, stroke: SHEEN });
/** Straker on his feet, square as on a quarterdeck: chest out, one hand behind his back, the
 *  gloves in the other. The patrol jacket of the officers, with its frogs of braid. */
/** His frock of blue cloth with six frogs, belt and collar; the neck is in it. */
export function strakerTunic(f, { nod = false } = {}) {
  const coat = f.shape([[-7, 150], [-17, 146], [-26.4, 138.6], [-27, 120], [-24.6, 104], [-25, 92], [-26.6, 77, 1], [-12, 74.4], [4, 74], [16, 74.6], [26, 77.4, 1], [24.6, 92], [25.8, 104], [25.6, 118], [24.4, 138.6], [16, 146], [7, 150]], NAVY);
  f.shade(coat, [[-36, 154], [-17, 148], [-16, 122], [-14.4, 100], [-16, 70], [-36, 70]], { tone: .34 }); f.lines([[[21.4, 116], [22.6, 107], [22, 98]], [[-15, 92], [-17, 78]], [[15.4, 92], [17, 78]]], { sw: .5, stroke: SHEEN, op: .7 });
  // The edge in the middle, and the frogs on both sides of it: shorter as they go down.
  cord(f, [[[4.4, 147], [6, 126], [6.4, 106], [5.4, 92], [5.8, 74.6]]], 1.7);
  for (let i = 0; i < 6; i++) { const y = 139 - i * 6.7, x = 5 + Math.min(i, 2) * .5, R = 15.4 - i * .85, L = 21 - i * 1.3; cord(f, [[[x, y], [x + R * .5, y + .7], [x + R, y + 1.8]], [[x, y - 1.9], [x + R * .5, y - 1.2], [x + R, y + 1.8]], [[x, y], [x - L * .5, y + .6], [x - L, y + 1.6]], [[x, y - 1.9], [x - L * .5, y - 1.3], [x - L, y + 1.6]]], 1.05); for (const [a, b] of [[x + R + .8, y + 1.9], [x - L - .9, y + 1.7]]) { f.dot(a, b, 1.5, BRAID); f.dot(a, b, .6, NAVY); } f.shape([[x - 2, y - .2], [x, y + .8], [x + 2, y - .2], [x, y - 1.9]], BRAID, { sw: .3 }); f.line([[x - 1.2, y + .1], [x + .8, y + .2]], { sw: .3, stroke: SHEEN }); }
  // The belt with its clasp, the chain of the whistle.
  const belt = f.shape([[-25.2, 101.6], [-8, 98.4], [8, 98], [25.6, 101], [25.4, 95.4], [8, 92.2], [-8, 92.6], [-25, 95.8]], '#17151a', { sw: .6 }); f.inside(belt, () => f.line([[-25, 100], [-8, 97], [8, 96.6], [25, 99.4]], { sw: .4, stroke: '#7a7d8e' })); f.shape([[1.4, 98.6, 1], [10, 98.6, 1], [10, 91.6, 1], [1.4, 91.6, 1]], '#cfccc2', { sw: .55 }); f.dot(5.7, 95.1, 2.1, '#a9a69c', .4); f.dot(5.7, 95.1, .8, '#e9e6da', .25);
  f.own(6, () => f.line([[7, 128], [10.6, 121.6], [15.4, 122.6], [16.6, 127]], { sw: 1.3 }).line([[7, 128], [10.6, 121.6], [15.4, 122.6], [16.6, 127]], { sw: .7, stroke: '#d6d5cf' }));
  // The stand collar holds the chin up. When he bends his head, the nape goes forward with it, under the hair.
  if (nod) f.shade(f.shape([[0, 157], [-2.6, 155], [-4.4, 151.6], [-5.2, 147], [-6.8, 142.6], [5.2, 142.6], [4, 148], [5, 154]], FLUSH, { sw: .5 }), [[-9, 158], [2, 157], [1, 149], [-2, 141], [-9, 141]], { op: 0, tone: .28, sw: .5 }); else neck(f, 0, 149, FLUSH, 6.4); const c = f.shape([[-8.6, 150.6], [-7.8, 144], [0, 140.8], [5, 141.6], [8.4, 144.6], [8.6, 150], [4.6, 146.6], [-1, 146.2]], NAVY); f.shade(c, [[-12, 153], [-4, 149], [-3.6, 139], [-12, 139]], { tone: .34, op: 0 }); cord(f, [[[-8, 149], [-1, 144.9], [4.6, 145.3], [8.3, 148.6]]], 1);
}
function strakerStanding(f) {
  shoe(f, 11.4, 9.4, { size: 1.04 }); shoe(f, -11, 8.4, { size: 1.04 }); f.shape([[-20, 96], [19, 96], [19, 80], [6, 66], [-4, 66], [-20.4, 80]], '#20263c', { sw: 0 });
  tube(f, [[10, 82, 10.4], [11, 46, 9], [11.6, 7, 8]], '#20263c'); tube(f, [[-10.4, 82, 11], [-11, 46, 9.6], [-11.2, 6, 8.6]], '#20263c'); f.line([[18.8, 78], [19.4, 46], [19, 10]], { sw: 1.3, stroke: BRAID }).line([[-3, 74], [-4.2, 44], [-4.6, 10]], { sw: .4, stroke: SHEEN, op: .7 });
  // The left arm goes behind the back.
  f.own(-.7, () => { tube(f, [[15, 139.6, 6], [24.6, 126, 8], [27.4, 111, 7.6], [20, 98, 7]], NAVY, { tone: .3, sleeve: true }); f.lines([[[31, 118], [27, 113.4], [22, 112]], [[31.6, 111.4], [27, 109]]], { sw: .45, stroke: SHEEN, op: .9 }); });
  strakerTunic(f);
  // The right one, with the knot of braid on its cuff, and the gloves.
  f.own(-.7, () => { reach(f, { build: BUILD.straker, ...VIEW.hangNear, at: [-28.8, 84.6], elbow: [-29.6, 108, -3], skin: FLUSH, pose: 'fist', hold: [gloves()], cuff: SHIRT }, (end, z) => tube(f, [[-16.4, 140.8, 6.4], [-25.4, 126, 8.6], [-29.6, 108, 8], ...end], NAVY, { tone: .34, sleeve: true, end: z }), { w: 6.4 }); f.line([[-35.6, 112], [-31, 109], [-27.6, 110]], { sw: .5, stroke: SHEEN });
  cord(f, [[[-35.4, 91], [-29, 92.6], [-22.8, 91.6]], [[-34, 91.6], [-29.6, 98.6], [-28.6, 104.6], [-30.4, 107.2], [-31.6, 104.6], [-29.4, 98.6], [-24, 92.2]]], 1.1); });
  f.put({ x: 0, y: 149.4 }, () => strakerHead(f));
}

// ---------------------------------------------------------------- seated
// Seen almost from the front, as the armchair is. What a seated figure needs is
// returned in two parts: `base` goes before the near arm of the chair, `front` after it.

/** The chin of the old man comes forward, and lower than the neck of the others. */
const STOOP = { x: 7, y: -4 };
/** From the neck to the lap; origin at the neck. */
const TORSO = {
  holmes(f) {
    const s = f.shape([[-6, -2], [-14, -5.4], [-20.6, -11], [-22, -24], [-19.4, -42], [-19, -62], [16, -62], [15.4, -40], [17.4, -22], [16.6, -11], [11, -5.6], [5, -2]], GOWN); f.shade(s, [[-26, 0], [-15, -5], [-13, -30], [-12, -66], [-32, -66]], { gap: 1.7 });
    neck(f, 0, 0, SKIN); f.shape([[-6, -4], [5, -4], [6.4, -18], [3, -40], [-4, -20]], '#4a4350', { sw: .5 }); collar(f, 0, -1, '#8c2434', f.shape([[-6, -4], [5, -4], [5.8, -13], [2.2, -28, 1], [-3.8, -15]], LINEN, { sw: .5 }));
    f.own(-.5, () => { const r = f.shape([[5, -1.6], [8.6, -3.4], [11.6, -16], [9.4, -36], [7, -62, 1], [1, -62, 1], [3.6, -40], [6.4, -20], [5.4, -8]], QUILT), l = f.shape([[-6, -1], [-10.6, -4], [-12, -16], [-7, -36], [0, -62, 1], [6, -62, 1], [3.4, -46], [-1, -32], [-4.4, -18], [-5, -8]], QUILT);
    for (const q of [r, l]) f.inside(q, () => { for (const angle of [45, -45]) f.hatch(q, { angle, gap: 2.6, sw: .26, op: 1 }); }); }, true);
    f.line([[-19, -55], [-6, -57], [4, -57], [15.6, -55]], { sw: 2.9 }).line([[-19, -55], [-6, -57], [4, -57], [15.6, -55]], { sw: 1.9, stroke: GOLD });
  },
  'china-man'(f) {
    const s = f.shape([[-5, -2], [-14, -5.4], [-20.6, -12], [-21, -31], [-20, -62], [17, -62], [16.6, -31], [16.6, -12], [11, -5.4], [5, -2]], SILK); MEDAL(f, s); f.shade(s, [[-28, 0], [-14, -4], [-13, -37], [-12, -66], [-32, -66]], { op: .4 });
    f.own(-1, () => { gold(f, [[1, -4], [7, -9], [12.4, -17], [12.6, -39], [12, -62]], 1.6); toggles(f, [[6, -8.4, -30], [12.4, -23]]); }, true); neck(f, 0, 0, SKIN); f.shape([[-6.6, 2], [-7.4, -4], [0, -6.4], [6, -4.6], [6, 0], [1.4, -2.6]], GOLD, { sw: .5 });
  },
  'old-man'(f) { f.put(STOOP, () => trunk(f)); },
  watson(f) {
    f.shape([[-20, -60], [-21, -40], [-10, -10], [10, -10], [19, -40], [18, -60]], TWEED, { sw: 0 }); waistcoat(f, 0, -2, 58); const shirt = f.shape([[-7, 0], [7, 0], [5.6, -10], [1.2, -24, 1], [-4.6, -11]], LINEN, { sw: .5 }); neck(f, 0, 0, RUDDY, 6); collar(f, 0, -1, '#3f5a3a', shirt);
    f.line([[-8.6, -41], [-3, -45], [2.4, -41]], { sw: 1.4 }).line([[-8.6, -41], [-3, -45], [2.4, -41]], { sw: .8, stroke: GOLD });
    const r = f.shape([[7, 1], [15, -3], [22.6, -10], [22, -30], [21, -50], [22, -62], [13, -62], [10.4, -44], [8, -28], [6.6, -12]], TWEED); f.hatch(r, { angle: 70, gap: 1.8, sw: .22, op: .5 }); const l = f.shape([[-7, 1], [-17, -3], [-25, -10], [-25, -30], [-23.4, -50], [-24, -62], [-12, -62], [-8, -46], [-6.4, -30], [-7, -12]], TWEED); f.shade(l, [[-30, 2], [-17, -2], [-16, -30], [-14, -66], [-32, -66]], { gap: 1.7 });
    f.shape([[6.6, 1.6], [10.6, -2], [13.6, -12], [11, -15.4], [12.6, -18.6], [8.6, -34, 1], [6.4, -18], [5.6, -6]], '#9a6b43', { sw: .5 }); f.shape([[-7, 1.6], [-12.4, -2], [-14.6, -12], [-11.6, -15.4], [-13, -19], [-6.6, -35, 1], [-5, -18], [-5.8, -6]], '#9a6b43', { sw: .5 });
  },
};
const HEAD = { holmes: holmesHead, 'china-man': chineseHead, 'old-man': (f, mood) => f.put(STOOP, () => oldHead(f, mood)), watson: watsonHead };
const SLEEVE = {
  holmes: (f, line, sleeve = true, end = 0) => { tube(f, line, GOWN, { sleeve, end }); }, watson: (f, line, sleeve = true, end = 0) => { tube(f, line, TWEED, { sleeve, end }); },
  'china-man': (f, line, sleeve = true, end = 0) => { tube(f, line, SILK, { sleeve, end, op: .35, pattern: s => MEDAL(f, s, 0) }); }, 'old-man': (f, line, sleeve = true, end = 0) => { oldSleeve(f, line, { sleeve, end }); },
};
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
    if (pattern) pattern(s, [at(n(-.02), .5, .68), at(n(-.01), .22, .68), [knee[0] - 8 * k, knee[1] + 7], [knee[0] - 9 * k, knee[1] - 10], [knee[0] - 8.6 * k, knee[1] - 34]], [at(n(.24), .5, .56), at(n(.25), .2, .5), [knee[0] + 10 * k, knee[1] + 1], [knee[0] + 10.4 * k, knee[1] - 12], [knee[0] + 10 * k, knee[1] - 34]]);
    f.shade(s, [at(k * .3, .5, .56), at(k * .14, .2, .54), [knee[0] - 2, knee[1] - 4], [knee[0] - 3, knee[1] - 60], [knee[0] - 30, knee[1] - 60], at(k * .5, .5, .4)], { op: .4 }); f.line([[knee[0] - 5, knee[1] - 3], [knee[0] + 1, knee[1] - 1.4], [knee[0] + 7, knee[1] - 3]], { sw: .42, op: .8 });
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
    reading(f, { build: BUILD.watson, grips: [[nx, ny], [fx, fy]], arms: [[[x - 16, y - 8, 5.8], [x - 28, y - 24, 7.6], [nx - 6, ny - 9, 6.6]], [[x + 14, y - 9, 5.4], [x + 27, y - 19, 7]]], sleeve: (line, end) => tube(f, line, TWEED, { sleeve: true, end }), skin: RUDDY, cuff: SHIRT, size: 1.06 }, () => newspaper(f, { pages })); f.put({ x, y: y + 1 }, () => watsonHead(f, { down: true })); return;
  }
  // One hand on the thigh, the other along the arm of the chair, or on the other thigh when there is no room for it.
  const k = far.knee, sit = [x + 25, y - 41, 6.8], on = { skin: RUDDY, size: .94, cuff: SHIRT, pose: 'lie' }; reach(f, { build: BUILD.watson, side: 'left', ...on, at: [k[0] - 9, k[1] + 17.6], point: [.34, -.66, .66], back: [.2, .68, .7], elbow: [x + 24, y - 42, -14] }, (end, z) => tube(f, [[x + 14, y - 9, 5.4], [x + 24, y - 27, 7.2], sit, ...end], TWEED, { sleeve: true, end: z }), { w: 5.6 });
  if (options) { const q = joints(f, options).near.knee; reach(f, { build: BUILD.watson, side: 'right', ...on, at: [q[0] - 9, q[1] + 17], point: [.5, -.6, .62], back: [.1, .7, .7], elbow: [x - 25, y - 42, -14] }, (end, z) => tube(f, [[x - 16, y - 8, 5.8], [x - 26, y - 25, 7.6], [x - 24, y - 41, 7.2], ...end], TWEED, { sleeve: true, end: z }), { w: 5.8 }); }
  else nearArm(f, 'watson', x - 16, y - 8, { skin: RUDDY });
  f.put({ x, y: y + 1 }, () => watsonHead(f));
}

const SEATED = {
  holmes: {
    base(f) {
      const j = joints(f), { at } = j; gownFar(f, at); f.put({ x: -2, y: 112 }, () => TORSO.holmes(f)); leg(f, j.far, CLOTH, footing(f, 'holmes')); crossed(f, at, CLOTH); gownNear(f, at);
      // The pipe, the elbow on the far arm of the chair.
      SLEEVE.holmes(f, [[9.6, 101, 5], [18, 88, 6.4], [25.6, 76, 6.2]]); f.shape([[14, 95, 1], [16.4, 82], [20, 71.6], [25, 66.4], [30.6, 67.6], [32.6, 73], [29.4, 84], [24.6, 97, 1]], GOWN); smokes(f, 3.6, 117, [24.6, 74, -8]);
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
      const j = joints(f); oldSeated(f, { knob: j.at(0, -.1, .8), foot: j.at(0, -.2, 0), lap() { legs(f, 'old-man', j); coatLap(f, j, ULSTER, { pattern: (...s) => lapChecks(f, ...s) }); // The patches are on his right elbow and on his right knee.
        const k = f.back ? j.far.knee : j.near.knee; lapPatch(f, k[0] + (f.back ? 2 : 1), k[1] - 11); } });
    },
  },
  watson: { base(f) { watsonSeated(f); }, front(f, options) { watsonArms(f, options); } },
};
/** The near arm along the arm of the chair, the hand over its end. */
function nearArm(f, who, x, y, { skin = SKIN, sleeve } = {}) {
  const elbow = f.at(.34, .44, .72), [u, v] = f.at(.35, .1, .715), quilt = who === 'holmes' ? QUILT : GOLD, plain = who === 'old-man' || who === 'watson';
  reach(f, { build: BUILD[who] ?? BUILD.holmes, side: 'right', at: [u, v - .6], point: [.2, -.74, .64], back: [.02, .66, .75], pose: 'drape', elbow: [...elbow, -12], skin, size: .94, ...(who === 'watson' && { cuff: SHIRT }) }, (end, z) => SLEEVE[who](f, [[x, y, 5.2], [(x + elbow[0]) / 2 - 3, (y + elbow[1]) / 2 + 2, 6.8], [elbow[0], elbow[1], 7], ...end.slice(1)], sleeve, z), { w: 5.6, ...(!plain && { turnup: who === 'holmes' ? quilted(2.2, 6.6) : { from: 2, to: 5.4, r: 6.6, fill: quilt } }) });
}
/** The four corners of an open paper, in the space of who holds it (n towards us, v away from him): two
 *  pages that bend back from the fold. Gives a point of a page: which side, how far from the fold, how far down. */
const PAGES = at => { const pair = (n, v) => [at(n, v, 1.05), at(n, v, .57)], fold = pair(0, 0), sides = { '-1': pair(.34, .15), 1: pair(-.34, .15) };
  return (side, u, v) => [0, 1].map(i => { const a = fold[0][i] + (fold[1][i] - fold[0][i]) * v, b = sides[side][0][i] + (sides[side][1][i] - sides[side][0][i]) * v; return a + (b - a) * u; }); };
const HELD = { fold: [[14, 103], [14, 51]], near: [[-27, 102], [-27, 48]], far: [[42, 108], [42, 61]] };
const FLAT = PAGES((n, v, z) => (n ? n > 0 ? HELD.near : HELD.far : HELD.fold)[z > .8 ? 0 : 1]);
/** The open Daily Chronicle, in both hands. From outside the front page is always the one on our right. */
function newspaper(f, { pages: at = FLAT } = {}) {
  const front = f.back ? -1 : 1, rows = (side, u0, u1, v0, v1, step) => { for (let v = v0, i = 0; v < v1; v += step, i++) f.line([at(side, u0, v), at(side, u1 - (i % 5 === 4 ? .08 : 0), v)], { sw: .42, op: .62 }); };
  const page = side => f.shape([at(side, 0, 0), at(side, 1, 0), at(side, 1, 1), at(side, 0, 1)].map(p => [...p, 1]), side > 0 ? '#ddd2b4' : '#ece3cb'), columns = [[.06, .32], [.37, .63], [.68, .94]];
  f.thing(CHRONICLE, () => { f.inside(page(-front), () => { for (const [a, b] of columns) { f.line([at(-front, a, .06), at(-front, b, .06)], { sw: 1.1 }); rows(-front, a, b, .11, .96, .045); } });
  f.inside(page(front), () => {
    // The title lies on the page: along its upper edge, and as foreshortened as it is.
    const o = at(front, .06, .105), e = at(front, .94, .105), d = at(front, .06, .205), m = [(e[0] - o[0]) / 100, -(e[1] - o[1]) / 100, (d[0] - o[0]) / 14, -(d[1] - o[1]) / 14, o[0], -o[1]].map(v => v.toFixed(4)).join(' ');
    f.raw(`<text transform="matrix(${m})" font-size="9.6" font-weight="700" textLength="100" lengthAdjust="spacingAndGlyphs" font-family="Georgia,'Times New Roman',serif" fill="${INK}">DAILY CHRONICLE</text>`);
    for (const [v, sw] of [[.13, .5], [.155, .3]]) f.line([at(front, .05, v), at(front, .95, v)], { sw });
    for (const [a, b] of columns) { f.line([at(front, a, .2), at(front, b, .2)], { sw: 1.2 }); rows(front, a, b, .25, a > .3 && a < .6 ? .5 : .96, .045); } f.shape([[.37, .55], [.63, .55], [.63, .8], [.37, .8]].map(([u, v]) => [...at(front, u, v), 1]), '#b9ac8d', { sw: .35 }); rows(front, .37, .63, .85, .96, .045);
  });
  f.line([at(1, 0, 0), at(1, 0, 1)], { sw: .7 }); });

}

/** The open paper in the gloves of Watson, smaller when he has less room; where its fold begins and its scale, then his two arms. */
function held(f, [x, y, k], arms) {
  const put = ([a, b]) => [x + a * k, y + b * k], at = (...p) => put(FLAT(...p));
  reading(f, { grips: [at(-1, 1, .52), at(1, 1, .5)], arms, sleeve: (line, end) => tube(f, line, NAVY, { tone: .34, sleeve: true, end }), skin: '#6d4a30', glove: true, size: 1.02 }, () => f.put({ x, y, size: k }, () => newspaper(f)));
}
/** With a friend on the knees: pressed against the back, looking over a shoulder. */
const ASIDE = { x: -21, y: 118, turn: 6 }; // Head, neck and shoulders lean out together.
const UNDER = who => ({
  base(f) {
    const j = joints(f, { wide: .09 }), wrist = j.at(-.335, .14, .7); legs(f, who, j); f.put(ASIDE, () => TORSO[who](f));
    if (who === 'china-man') silkLap(f, j); else coatLap(f, j, who === 'holmes' ? GOWN : ULSTER, { low: .13, pattern: who === 'holmes' ? undefined : (...s) => lapChecks(f, ...s) });
    reach(f, { build: BUILD[who] ?? BUILD.holmes, side: 'left', at: [wrist[0] - .6, wrist[1] - .8], point: [.72, -.34, .6], back: [0, .88, .5], pose: 'drape', elbow: [18, 82, -16], size: .9, ...(who === 'watson' && { cuff: SHIRT }) }, (end, z) => SLEEVE[who](f, [[0, 101, 5], [12, 90, 6.4], [20, 82, 6.6], ...end], true, z), { w: 5.2, ...(who === 'holmes' && { turnup: quilted(2.2, 6) }), ...(who === 'china-man' && { turnup: { from: 2, to: 5.4, r: 6, fill: GOLD } }) });
    f.put(ASIDE, () => HEAD[who](f, { brow: 1.5, gaze: .35 }));
  },
  front(f) { nearArm(f, who, -35, 106, { sleeve: 'whole' }); },
});
/** Watson on somebody's knees: higher, nearer, his feet off the floor. */
const LAP = { ahead: .17, up: .14 };
const ON_LAP = { base(f) { watsonSeated(f, LAP); }, front(f, options) { watsonArms(f, options, LAP); } };
export const SITTING = { ...SEATED, under: { holmes: UNDER('holmes'), 'china-man': UNDER('china-man'), 'old-man': UNDER('old-man') }, lap: ON_LAP };


/** With the lamp in the right hand, in the dark places of the other night: nobody else ever needs it there. */
const lit = draw => (f, paper) => draw(f, paper, true);
export const STANDING = { holmes: { lamp: lit(holmesStreet), home: holmesHome, indoors: holmesIndoors, street: holmesStreet }, 'china-man': { lamp: lit(chineseStanding), home: chineseStanding, street: chineseStanding }, 'old-man': { lamp: lit(oldStanding), home: oldStanding, street: oldStanding }, watson: { lamp: lit(watsonStreet), home: watsonHome, street: watsonStreet }, lestrade: { home: lestradeStanding, street: lestradeStanding }, straker: { home: strakerStanding, street: strakerStanding },
  basil: { home: basilHome, street: basilStreet }, major: { home: majorStanding, street: majorStanding, shaken: majorShaken },
  daphne: { home: daphneStanding, sobbing: daphneSobbing, night: daphneNight }, eleven: { home: elevenStanding, hurt: elevenHurt, carrying: elevenCarrying }, twelve: { home: twelveStanding, carrying: twelveCarrying },
  tricia: { home: triciaHome, indoors: triciaStreet, street: triciaStreet }, jones: { home: jonesStanding },
  gardener: { home: gardenerStanding, street: gardenerDigging }, cook: { home: cookStanding }, maid: { home: maidStanding }, german: { home: f => germanStanding(f) } };

// ---------------------------------------------------------------- the drivers, and who is seen inside a cab
/** Seen from the front, from the waist up: a box coat with capes, whip and reins. Origin 48 below the seat. */
const cabman = (head, coat, scarf, wide, skin, thick) => f => {
  const w = wide, body = f.shape([[-7, 96], [-15 - w, 92], [-22 - w, 84], [-25 - w, 64], [-25 - w, 34, 1], [25 + w, 34, 1], [25 + w, 64], [21 + w, 84], [14 + w, 92], [7, 96]], coat); f.shade(body, [[-40, 98], [-14, 94], [-13, 64], [-14, 30], [-40, 30]], { op: .4 });
  f.line([[4, 84], [5, 60], [5, 34]], { sw: .6 }); for (const y of [70, 56, 42]) f.dot(8.6, y, 1.5, GOLD, .4);
  // The whip, upright in the near hand, and the reins in the other.
  const upper = [[-26.6 - w, 52.6], [-29.6 - w, 74], [-32 - w, 90]], whip = [[-25.4 - w, 42], [-32 - w, 90], [-37 - w, 134]], G = { skin: '#6d4a30', glove: true, size: .96 };
  reach(f, { build: BUILD.cabbie, side: 'left', ...G, on: [[3.4, 47.6], [0, 7.8, -2.4]], point: [-.72, -.1, .68], back: [.62, .15, .77], pose: 'fist', elbow: [18 + w, 55, -12], hold: [{ at: [0, 8.6, -2.4], draw: () => { for (const l of [[[2.4, 52], [3, 43], [1.6, 33]], [[4.4, 51.6], [5.6, 43], [5.4, 33]]]) f.line(l, { sw: 1.5 }).line(l, { sw: .9, stroke: '#4a2f22' }); } }] }, (end, z) => tube(f, [[12 + w, 85, 4.4], [20 + w, 72, 7], [19 + w, 58, 7], ...end], coat, { sleeve: true, end: z }), { w: 5.8 });
  reach(f, { build: BUILD.cabbie, side: 'right', ...G, on: [[-25.9 - w, 48], [0, 7.6, -2.6]], point: [.42, -.1, .9], back: [-.8, .15, .55], pose: 'rod', elbow: [-27 - w, 64, -14], hold: [{ at: [0, 7.6, -2.6], draw: () => f.line(whip, { sw: 1.9 }).line(whip, { sw: 1, stroke: '#8a5a34' }).line([whip[2], [-40 - w, 141], [-47 - w, 138], [-49 - w, 122]], { sw: .7 }) }] }, (end, z) => tube(f, [[-12.6 - w, 85, 4.6], [-22 - w, 74, 7.4], [-27 - w, 64, 7.2], ...end], coat, { sleeve: true, end: z }), { w: 5.9 }); f.line(upper, { sw: 1.9 }).line(upper, { sw: 1, stroke: '#8a5a34' });
  for (const [low, out] of [[66, 27], [74, 23], [82, 18]]) { const c = f.shape([[-6, 96], [-13 - w, 92], [-out + 2 - w, 84], [-out - 1 - w, low, 1], [-10, low - 3], [4, low - 2], [out - w * .2 + w, low, 1], [out - 3 + w, 84], [13 + w, 92], [6, 96]], coat); f.shade(c, [[-40, 98], [-13, 94], [-13, low - 8], [-40, low - 8]], { op: .35 }); }
  // The scarf goes round the neck: its far turn behind, the neck, then the near turn and the end that hangs from the knot.
  const k = thick / 5.4, back = f.shape([[-7.4 * k, 95], [-6.6 * k, 99], [-2 * k, 100], [3 * k, 99.6], [6.2 * k, 97.6], [6.4 * k, 94], [0, 92]], scarf); f.shade(back, [[-20, 110], [20, 110], [20, 88], [-20, 88]], { op: .3, tone: .34 });
  neck(f, -.6, 97, skin, thick);
  f.shape([[2, 91], [7.4, 91.4], [9.4, 82], [8.6, 73.4, 1], [1.8, 74.4, 1], [2.4, 83]], scarf); f.lines([[[4.2, 88], [4.6, 81], [4, 75.6]], [[6.6, 88], [7.2, 81], [6.6, 75]]], { sw: .36, op: .8 }); f.lines([2.4, 4, 5.6, 7.4].map(x => [[x, 74.2], [x - .2, 71.4]]), { sw: .9, stroke: scarf });
  const front = f.shape([[-7.8 * k, 98.6], [-8.8 * k, 94.6], [-6.4 * k, 89.4], [-1, 87], [4.4 * k, 88], [7.6 * k, 91.6], [7.4 * k, 96.8], [5 * k, 96], [1.4, 93.8], [-3 * k, 94.6]], scarf); f.shade(front, [[-20, 102], [-4.6 * k, 98], [-4 * k, 84], [-20, 84]], { op: .35, tone: .26 });
  f.lines([[[-7.2 * k, 95.4], [-3 * k, 91.4], [2, 90.6], [6.4 * k, 93.4]], [[-5 * k, 90.8], [-1, 89], [3, 89]]], { sw: .4, op: .85 }); f.shape([[1.6, 92.8], [6.6, 93], [8, 90.2], [6.4, 87.2], [2, 87.4], [.8, 90]], scarf, { sw: .5 }); f.line([[2.4, 91], [4.6, 90], [6.6, 90.6]], { sw: .34, op: .8 });
  f.put({ x: 0, y: 97 }, () => head(f));
};
export const DRIVER = { 31: cabman(stoutHead, '#6b4a34', '#8c2434', 4, '#e2a07c', 8), 34: cabman(thinHead, '#5a6250', '#c39a3d', 0, '#dcae88', 5.6) };

/** Side by side on the seat of a cab: the half doors hide them from the waist down. Origin at the neck. */
export const RIDING = {
  holmes(f) {
    f.put({ y: -158 }, () => { const s = f.shape([[-19, 112], [-24, 84], [-24, 60], [22, 60], [22, 84], [17, 112]], CAPE); checks(f, s); f.shade(s, [[-30, 114], [-12, 112], [-12, 56], [-32, 56]], { op: .4 }); caped(f); });
  },
  'china-man'(f) { TORSO['china-man'](f); SLEEVE['china-man'](f, [[10.6, -11, 5], [20, -25, 6.4], [23, -40, 7.4], [21, -58, 7.6]]); SLEEVE['china-man'](f, [[-13, -10.6, 5.2], [-21, -25, 7.2], [-24, -40, 7.8], [-22, -58, 8]]); chineseHead(f); },
  'old-man': oldRiding,
  watson(f, paper) {
    f.put({ y: -148.5 }, () => overcoat(f)); const arm = l => tube(f, l, NAVY, { tone: .34, sleeve: true });
    if (!paper) { arm([[13.4, -9, 5.6], [22, -24, 8], [24.6, -42, 7.8], [22, -60, 7.4]]); arm([[-16, -8, 6.2], [-24.6, -23, 8.2], [-27, -42, 8], [-24, -60, 7.6]]); f.put({ y: .4 }, () => watsonHead(f, { hat: true })); return; }
    held(f, [-4, -75, .64], [[[-16, -8, 6.2], [-26, -22, 8.2], [-27, -35, 7.4]], [[13.4, -9, 5.6], [23, -22, 7.8], [26, -36, 7]]]);
    f.put({ y: .4 }, () => watsonHead(f, { hat: true, down: true }));
  },
  lestrade(f) {
    f.put({ size: .945 }, () => { f.put({ y: -148 }, () => dustcoat(f, 40)); const arm = l => tube(f, l, DUST, { sleeve: true }); arm([[12.6, -9, 5], [20, -24, 6.8], [22.4, -40, 6.6], [19, -60, 6.4]]); arm([[-13.8, -8, 5.4], [-21, -23, 7.2], [-24, -40, 7], [-21, -60, 6.8]]); f.put({ y: .4 }, () => lestradeHead(f)); });
  },
  basil: basilRiding, major: majorRiding, tricia: triciaRiding, jones: jonesRiding, german: germanRiding,
};

// ---------------------------------------------------------------- in a train
/** On a bench, turned three quarters towards us and facing right; origin on the floor, under the hips. */
/** The cape on somebody who sits turned to the right: it opens on that side, over the lap. The far flap comes behind
 *  the near arm, the near one lies on the shoulder and falls behind the elbow. Chin at (-3, 112). */
const sideCape = {
  far(f) {
    const s = f.shape([[1, 109], [9, 107], [16.6, 100.6], [21.4, 90], [23.4, 76.4, 1], [18.6, 73.6], [12, 73, 1], [11.4, 84], [8, 97]], CAPE); plaid(f, s, [[1, 109], [8, 97], [11.4, 84], [12, 73]], [[9, 107], [18, 98], [22, 87], [23.4, 76.4]], { across: 3, along: 9, bow: 1, op: .7 });
    f.shade(s, [[0, 112], [9, 104], [15.6, 92], [17, 70], [6, 70]], { op: .35, tone: .3 });
  },
  near(f) {
    const back = [[-9, 111], [-18.4, 104.6], [-23.6, 95], [-26, 81], [-27.4, 65]], front = [[0, 109], [6.6, 101.6], [11.4, 92], [14.4, 81], [15.6, 70.6]];
    const s = f.shape([...back.slice(0, 4), [-27.4, 65, 1], [-20, 60.8], [-10, 59.4], [0, 61.4], [9, 66], [15.6, 70.6, 1], ...front.slice(1, 4).reverse(), [0, 109]], CAPE);
    plaid(f, s, back, front, { across: 8, along: 11, bow: 6.6, op: .7 }); f.shade(s, [[-32, 114], [-10, 111], [-15.6, 98], [-17.6, 82], [-18.6, 54], [-36, 54]], { op: .4 });
    f.lines([[[-13, 103], [-17.4, 86], [-18.4, 62.4]], [[-7.6, 101], [-8.6, 82], [-7, 61]], [[1.4, 100], [4.6, 84], [5, 65.4]]], { sw: .5, op: .85 }); f.dot(9.4, 90, 1.2, '#3b2414', .4); f.dot(12.2, 80, 1.2, '#3b2414', .4);
  },
  /** The scarf and the collar, open under the chin where he looks. */
  collar(f) {
    neck(f, -3, 112, SKIN); f.shape([[-9.4, 113.6], [-11.4, 108], [-6, 102.6], [2.4, 99], [6.6, 103.6], [5.6, 110], [3, 112.4], [0, 108.8], [-5, 109]], '#8c2434'); f.lines([[[-9, 109], [-4, 105.4], [2.4, 104]], [[-6.6, 105], [-1, 102.4], [3.4, 101.6]]], { sw: .4, op: .8 });
    f.shape([[3.4, 112.6], [7.4, 111], [10.4, 106.6], [9.4, 101.4], [4.6, 98.4, 1], [5.4, 103], [4.6, 108]], '#b3986a');
    const s = f.shape([[-9.6, 115], [-14.4, 111.4], [-16, 106], [-12.6, 100.6], [-4, 97.4], [4.6, 98.4, 1], [1.6, 101.8], [-4.6, 104.6], [-8, 109]], '#b3986a'); f.shade(s, [[-18, 116], [-11.6, 112], [-11.8, 104], [-7, 96], [-20, 96]], { op: 0, tone: .2 }); f.line([[-9.4, 113], [-11.4, 107.4], [-6, 102.4], [1.4, 100.2]], { sw: .34, op: .6 });
  },
};
export const PASSENGER = {
  holmes(f) {
    const squares = s => checks(f, s); sideLegs(f, '#4a4148', BLACK); f.put({ x: -3, y: 112 }, () => { const s = f.shape([[-12, -14], [-17, -34], [-18, -60, 1], [16, -60, 1], [16, -34], [10, -14]], CAPE); squares(s); f.shade(s, [[-28, 0], [-12, 0], [-12, -60], [-28, -60]], { op: .4 }); });
    sideSkirt(f, CAPE, { low: 17, pattern: squares });
    // The cane between the knees: one glove over the other on the knob, or both round the wood.
    const cane = () => f.line([[36.4, 70], [38, 36], [40, -3]], { sw: 2.5 }).line([[36.4, 70], [38, 36], [40, -1.6]], { sw: 1.4, stroke: '#6d4122' });
    f.grips({ knob() {
    cane(); const g = { build: BUILD.holmes, skin: GLOVES, glove: true }, c = [36.4, 73], r = 3.5;
    reach(f, { ...VIEW.knobFar, ...g, pose: 'drape', round: { c, r, rod: [.04, -1] }, hold: [{ draw: () => roundKnob(f, c, r, GOLD, { rod: [.04, -1] }) }], elbow: [8, 69, -12], size: .9 }, (end, z) => tweed(f, [[2, 72, 6], [8, 69, 6], ...end], z), { w: 5 }); sideCape.far(f); reach(f, { ...VIEW.knobNear, ...g, on: [[33.4, 82], [.2, 8.4, -2]], point: [.84, -.2, .5], pose: 'drape', elbow: [-6, 69, -10], size: .94 }, (end, z) => tweed(f, [[-16, 72, 6.8], [-6, 67, 6.8], ...end], z), { w: 5.4 });
    }, shaft() {
    const g = { skin: GLOVES, glove: true }; f.shape([[33.4, 71], [39.4, 71], [40, 74.6], [36.4, 76.6], [33, 74.6]], GOLD, { sw: .5 });
    reach(f, { build: BUILD.holmes, ...VIEW.rodFar, ...g, on: [[36.6, 66], [0, 7.6, -2.6]], elbow: [10, 68, -6], size: .9, hold: [{ at: [0, 7.6, -2.6], draw: cane }] }, (end, z) => tweed(f, [[2, 72, 6.2], [10, 68, 6.2], ...end], z), { w: 5 }); sideCape.far(f);
    reach(f, { build: BUILD.holmes, ...VIEW.rodNear, ...g, on: [[37, 56.6], [0, 7.6, -2.6]], elbow: [2, 59, -8], size: .94 }, (end, z) => tweed(f, [[-10, 66, 6.8], [2, 59, 6.6], ...end], z), { w: 5.3 });
    } });
    sideCape.near(f); sideCape.collar(f); f.put({ x: -3, y: 112 }, () => holmesHead(f, { hat: true }));
  },
  'china-man'(f) {
    sideLegs(f, '#2d3140', BLACK); f.put({ x: -3, y: 112 }, () => TORSO['china-man'](f)); sideSkirt(f, SILK, { low: 10, pattern: q => MEDAL(f, q, 0) }); gold(f, [[12, 14.4], [20, 10.6], [31.8, 13.4]], 2);
    SLEEVE['china-man'](f, [[8, 101, 5], [18, 88, 6.8], [22, 74, 7.4], [15, 66, 7.8], [6, 66, 8.2]]); SLEEVE['china-man'](f, [[-16, 101.4, 5.2], [-23, 87, 7.2], [-23, 73, 8], [-12, 65, 8.4], [3, 66, 8.6]]); gold(f, [[3, 57.6], [5, 66], [2.8, 74.6]], 2.2); f.put({ x: -3, y: 112 }, () => chineseHead(f));
  },
  'old-man'(f) {
    oldPassenger(f, { lap() { sideLegs(f, LEGS['old-man'], '#3a2a20'); sideSkirt(f, ULSTER, { low: 15, pattern: s => lapChecks(f, s, [[-26, 75], [4, 73], [18, 65], [28.6, 59.4], [34, 49], [34, 36], [32, 14]], [[-26, 40], [-10, 38], [1, 39.6], [8, 38], [11, 33], [12, 26], [11.6, 14]]) }); lapPatch(f, 23, 38); } });
  },
  watson(f, paper) {
    sideLegs(f, TWEED, '#3a2218'); waist(f, 52, () => f.put({ x: -2, y: -36.5 }, () => overcoat(f))); sideSkirt(f, NAVY, { low: 18, back: -29 }); const arm = l => tube(f, l, NAVY, { tone: .34, sleeve: true }), GLOVE = '#6d4a30';
    if (!paper) { const g = { skin: GLOVE, glove: true, size: .94 }; reach(f, { build: BUILD.watson, ...VIEW.thighFar, ...g, at: [25.6, 61.6], elbow: [24, 74, -18] }, (end, z) => tube(f, [[11.4, 103, 5.6], [21, 88, 7.6], [24, 74, 7.2], ...end], NAVY, { tone: .34, sleeve: true, end: z }), { w: 5.8 }); reach(f, { build: BUILD.watson, ...VIEW.thighNear, ...g, at: [2, 60.4], elbow: [-20, 68, -10] }, (end, z) => tube(f, [[-18, 104, 6.2], [-27, 88, 8.2], [-20, 68, 7.8], ...end], NAVY, { tone: .34, sleeve: true, end: z }), { w: 6.2 }); f.put({ x: -2, y: 112.4 }, () => watsonHead(f, { hat: true })); return; }
    held(f, [2, 33, .72], [[[-18, 104, 6.2], [-28, 90, 8.2], [-28, 79, 7.4]], [[11.4, 103, 5.6], [21.6, 89, 7.4], [29, 78, 6.6]]]);
    f.put({ x: -2, y: 112.4 }, () => watsonHead(f, { hat: true, down: true }));
  },
  lestrade(f) {
    f.put({ size: .945 }, () => {
      sideLegs(f, SERGE, '#2b1d17', { gaiter: '#7b5232' }); waist(f, 54, () => f.put({ x: -3, y: -36 }, () => dustcoat(f, 40))); sideSkirt(f, DUST, { low: 31 });
      // The notebook on his knee, and the pencil over it.
      // Its page is turned to him: the lines go from his left hand to his right one, and the next is nearer to him. The left is the far one,
      // but not when he looks to the left, as he always does in the game: then it holds the book, and the far one writes.
      f.put({ x: 23.4, y: 67.4, turn: -14 }, () => {
        const at = (u, v) => [-10 + u * 20 + v * 3.6, -4.6 + v * 10.6, 1], leaf = (a, b, c, d) => [at(a, b), at(c, b), at(c, d), at(a, d)]; f.shape(leaf(-.05, -.08, 1.03, 1).map(([x, y]) => [x + .2, y - .9, 1]), '#1c1a20', { sw: .6 }); f.shape(leaf(0, 0, 1, 1), '#ece3cb', { sw: .5 });
        f.line([at(1, -.03), at(1, .5), at(1, 1.03)].map(p => p.slice(0, 2)), { sw: 1.7, stroke: '#8c2434' }); f.lines([[.88, .1], [.76, .2], [.64, .08], [.52, .26], [.4, .5]].map(([u, v]) => [.9, (v + .9) / 2, v].map(t => at(u, f.back ? 1 - t : t).slice(0, 2))), { sw: .5, op: .8 });
      });
      if (f.back) { lestradeWrites(f); f.put({ x: -3, y: 112.4 }, () => lestradeHead(f)); return; }
      reach(f, { build: BUILD.lestrade, ...VIEW.thighFar, at: [30.4, 76.4], point: [.12, -.82, .56], back: [.5, .5, .7], elbow: [22, 83, -12], skin: SALLOW, size: .9, cuff: SHIRT }, (end, z) => tube(f, [[10, 103, 5], [18.6, 91, 6.4], [22, 83, 6.2], ...end], DUST, { sleeve: true, end: z }), { w: 5 });
      writing(f, { build: BUILD.lestrade, on: [23, 69.6], elbow: [-14, 71, -8], skin: SALLOW, size: .92, cuff: SHIRT }, (end, z) => tube(f, [[-16.8, 104, 5.4], [-24, 88, 7.2], [-14, 71, 6.8], ...end], DUST, { sleeve: true, end: z }), { w: 5.4 });
      f.put({ x: -3, y: 112.4 }, () => lestradeHead(f));
    });
  },
  /** In the cab of the police: his hands on his thighs, a glove off, as one who gives orders and waits. */
  straker(f) {
    sideLegs(f, '#20263c', BLACK); f.line([[21, 55], [27.6, 47], [27.4, 34], [25.4, 6]], { sw: 1.2, stroke: BRAID });
    waist(f, 53, () => f.put({ x: -2, y: -37 }, () => strakerTunic(f))); const lap = f.shape([[-26.6, 60], [-10, 61.6], [6, 62], [18, 59.6], [23.4, 55, 1], [22, 45], [12, 40.4], [-6, 39.4], [-27.4, 40.6, 1]], NAVY); f.shade(lap, [[-32, 50], [4, 51], [18, 50], [26, 42], [4, 34], [-32, 34]], { tone: .34 }); cord(f, [[[23, 54.6], [21.8, 45.4], [12, 41], [-6, 40], [-27, 41.2]]], 1); f.lines([[[-4, 60], [4, 55], [8, 48]], [[8, 60], [14, 56], [17, 50]]], { sw: .45, stroke: SHEEN, op: .8 });
    const g = { skin: FLUSH, size: .98, cuff: SHIRT }; reach(f, { build: BUILD.straker, ...VIEW.thighFar, ...g, at: [26, 61.6], elbow: [25, 76, -18] }, (end, z) => tube(f, [[12.6, 103, 6], [22.6, 89, 7.8], [25, 76, 7.4], ...end], NAVY, { tone: .34, sleeve: true, end: z }), { w: 6 });
    const h = reach(f, { ...VIEW.thighNear, ...g, at: [2, 60.6], elbow: [-20, 69, -10] }, (end, z) => tube(f, [[-18.4, 103.6, 6.4], [-28, 88, 8.6], [-20, 69, 8.2], ...end], NAVY, { tone: .34, sleeve: true, end: z }), { w: 6.4 }), K = (k, w) => { const [a, b] = h.sleeve(k), l = Math.hypot(h.fore[0], h.fore[1]); return [a - h.fore[1] / l * w, b + h.fore[0] / l * w]; };
    cord(f, [[K(4.6, 6.4), K(5.4, 0), K(4.6, -6.4)], [K(5.4, 5), K(13, 1), K(18, 0), K(20.6, 1.4), K(18, 2.4), K(13, 0), K(5.4, -5)]], 1.05); f.lines([[[-31.4, 80], [-27, 77.6], [-22, 78.4]], [[-29, 74], [-25, 72.4]]], { sw: .45, stroke: SHEEN, op: .9 });
    f.put({ x: -2, y: 112.4 }, () => strakerHead(f));
  },
  basil: basilPassenger, tricia: triciaPassenger, jones: jonesPassenger, german: germanPassenger,
};

/** Lestrade on a seat, turned to the left: the far hand, the right one, writes in the notebook that the near one holds on his knee. */
function lestradeWrites(f) {
  const look = { build: BUILD.lestrade, skin: SALLOW, cuff: SHIRT };
  writing(f, { ...look, side: 'left', on: [25.4, 70], at: undefined, point: [-.5, -.5, .6], back: [.5, .7, .45], elbow: [24, 86, -10], size: .9 }, (end, z) => tube(f, [[10, 103, 5], [20, 92, 6.4], [25, 86, 6.2], ...end], DUST, { sleeve: true, end: z }), { w: 5 });
  reach(f, { ...look, side: 'right', on: [[13.6, 66], [0, 8.6, -2]], point: [.9, -.1, .4], back: [-.1, .7, .7], pose: 'grip', elbow: [-14, 69, -8], size: .92 }, (end, z) => tube(f, [[-16.8, 104, 5.4], [-24, 88, 7.2], [-14, 69, 6.8], ...end], DUST, { sleeve: true, end: z }), { w: 5.4 });
}
/** In bed, the head to the right: first what the covers hide in part, then what lies over them. Origin at the neck. */
export const ASLEEP = { basil: basilAsleep, daphne: daphneAsleep };
/** With the arms on the back of a sofa that we see from behind: by day and by night. */
export const LOUNGING = { daphne: { alone: f => daphneOnSofa(f), night: f => daphneOnSofa(f, { night: true }) } };
