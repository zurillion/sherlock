// Holmes, where Basil has shot him in a room with little floor: he has slid down with his back against what was behind him, and sits
// there. Drawn facing to the right and then mirrored: his back is on our right, his legs go to the left and a little towards us.
// Centimetres, y upwards, the origin on the ground under his hips; what he leans on is at x = 31.
import { GLOVES, MEDAL, gold, overcoat } from './bodies.mjs';
import { toesUp } from './constables.mjs';
import { edges } from './figure.mjs';
import { BUILD, SHIRT, VIEW, reach } from './hands.mjs';
import { bowler, chineseHead, holmesHead, watsonHead } from './heads.mjs';
import { felt, oldHead, patch, plaid, stick } from './old-man.mjs';
import { BLACK, CAPE, GOLD, LINEN, NAVY, RUDDY, SILK, SKIN, ULSTER, neck, tube, waist } from './parts.mjs';
import { cane, rolled, sleeved } from './shot.mjs';

/** Drawn to the right, seen to the left: what belongs to one side of him stays there. */
const turned = (f, draw) => { const { back, swapped } = f; Object.assign(f, { back: true, swapped: !swapped }); f.put({ flip: true }, draw); Object.assign(f, { back, swapped }); };
/** The legs: the far one a little bent, the near one stretched out. */
function legs(f, cloth, boot, w = 8.4) {
  toesUp(f, 81, -3.6, 34, boot); tube(f, [[6, 12, w * 1.06], [26, 21, w], [43, 23, w * .96], [59, 12.6, w * .84], [73.6, .4, w * .74]], cloth, { tone: .32 });
  toesUp(f, 75, -13, 40, boot); tube(f, [[-4, 7, w * 1.1], [20, 4.4, w * 1.04], [46, -3.6, w * .9], [68.4, -11.6, w * .78]], cloth);
}
/** The coat below the waist: over the far knee, and over the near leg down to the ground. `threads`: the pattern of the cloth between its edges. */
function skirts(f, cloth, threads, hem = 52) {
  const far = f.shape([[2, 30], [14, 31], [28, 34.4], [43, 35], [54, 28.6], [hem + 9, 18, 1], [hem + 4, 8], [hem - 2, 1, 1], [30, 4], [8, 8]], cloth); threads(far, [[2, 30], [20, 33], [42, 35], [hem + 9, 18]], [[2, 9], [20, 7], [36, 5], [hem - 2, 1]]); f.shade(far, [[0, 18], [20, 21], [40, 20], [50, 12], [hem, -4], [0, -2]], { op: .35, tone: .3 });
  const near = f.shape([[-27, 24], [-28.4, 10], [-27.6, -.6, 1], [-12, -5.4], [12, -9.4], [32, -14.6], [hem - 5, -20, 1], [hem, -12], [hem + 2, -2], [hem - 2, 6.4, 1], [34, 12.6], [18, 19], [8, 25], [-8, 30]], cloth); threads(near, [[-27, 24], [0, 27], [18, 19], [34, 12.6], [hem - 2, 6.4]], [[-27.6, -1], [-4, -7], [14, -10], [32, -14.6], [hem - 5, -20]]);
  f.shade(near, [[-34, 8], [-10, 5], [16, 0], [36, -7], [hem + 4, -11], [hem + 4, -26], [-34, -14]], { op: .4 }); f.lines([[[6, 21], [22, 13], [40, 6]], [[-4, 14], [12, 8], [34, -1]], [[14, -2], [28, -7], [40, -13]]], { sw: .45, op: .8 });
}

/** In his own clothes: the cap is still on, the chin on the scarf; a hand in his lap, the other on the floor. */
export function holmesSlumped(f) { turned(f, () => {
  const threads = (s, a, b) => plaid(f, s, a, b, { across: 5, along: 11, bow: -1.6, op: .7 }), glove = { build: BUILD.holmes, skin: GLOVES, glove: true };
  legs(f, '#4a4148', BLACK);
  const trunk = f.shape([[-8, 56], [-22, 52], [-30, 38], [-28.4, 20], [-23, 6], [6, 6], [17, 20], [16, 34], [10, 50]], CAPE); threads(trunk, [[-20, 56], [-30, 38], [-29, 4]], [[8, 54], [16, 34], [10, 5]]);
  skirts(f, CAPE, threads);
  // The far hand, in his lap; then the cape, which opens over the chest.
  reach(f, { ...VIEW.thighFar, ...glove, at: [26, 30], elbow: [14, 27, -4], size: .92 }, (end, z) => { const l = [[8, 42, 5.6], [14, 28, 6], ...end]; return tube(f, l, CAPE, { sleeve: 'forearm', end: z, pattern: s => sleeved(4)(f, s, l) }); }, { w: 5 });
  const far = f.shape([[2, 54], [9, 52], [16, 46], [20.6, 37], [22, 27, 1], [16, 23.6], [8, 22.4, 1], [9, 34], [6, 46]], CAPE); plaid(f, far, [[2, 54], [6, 46], [9, 34], [8, 22.4]], [[9, 52], [17, 45], [21, 36], [22, 27]], { across: 3, along: 6, bow: 1, op: .7 }); f.shade(far, [[0, 58], [8, 50], [13, 40], [14, 20], [2, 18]], { op: .35, tone: .3 });
  // The near arm hangs from under it: the back of the hand is on the floor.
  reach(f, { ...glove, side: 'right', at: [4, -10], point: [.9, -.3, .3], back: [.1, -.8, -.6], pose: 'loose', elbow: [-14, 7, 2], size: .96 }, (end, z) => { const l = [[-15.4, 24, 6.4], [-15, 9, 6.6], ...end]; return tube(f, l, CAPE, { sleeve: 'forearm', end: z, pattern: s => sleeved(4)(f, s, l) }); }, { w: 5.4 });
  const back = [[-8, 57], [-19, 54], [-27, 46.6], [-31, 35], [-31.6, 18]], front = [[2, 54], [7, 47], [10, 38], [11, 29], [10, 21]];
  const cape = f.shape([...back.slice(0, 4), [-31.6, 18, 1], [-25, 13], [-14, 11], [-2, 14], [10, 21, 1], ...front.slice(1, 4).reverse(), [2, 54]], CAPE); plaid(f, cape, back, front, { across: 7, along: 9, bow: 5, op: .7 }); f.shade(cape, [[-36, 60], [-18, 56], [-22, 44], [-22.6, 30], [-20, 6], [-38, 6]], { op: .4 });
  f.lines([[[-14, 50], [-21, 36], [-21, 15]], [[-8, 48], [-10, 32], [-7, 13]], [[1, 46], [4, 34], [3, 18]]], { sw: .5, op: .85 }); f.dot(6, 39, 1.2, '#3b2414', .4); f.dot(7.4, 30, 1.2, '#3b2414', .4);
  // The head hangs on the chest.
  f.put({ x: -2.6, y: 54, turn: -22 }, () => neck(f, 0, 0, SKIN)); f.shape([[-9.4, 62], [-11.6, 55], [-5, 49], [3, 47], [9, 50], [9, 56], [4, 60]], '#8c2434'); f.lines([[[-9, 55], [-3, 51.6], [4, 50.6]]], { sw: .4, op: .8 });
  const collar = f.shape([[-9, 65], [-14.6, 61.4], [-16.4, 54], [-12, 48], [-4, 45], [4, 46, 1], [1, 49], [-5, 52], [-8.6, 57]], '#b3986a'); f.shade(collar, [[-18, 64], [-12, 60], [-12, 51], [-7, 43], [-20, 43]], { op: 0, tone: .2 });
  f.put({ x: 3, y: 54, turn: -30 }, () => holmesHead(f, { hat: true, shut: true }));
}); rolled(f, [16, -32], 186, cane); }

/** As a Chinese: the plait has come forward over the shoulder, the wide sleeve is spread on the floor. */
export function chineseSlumped(f) { turned(f, () => {
  const medals = s => MEDAL(f, s, 0), skin = { build: BUILD.holmes, skin: SKIN };
  legs(f, '#2d3140', LINEN, 9); for (const [x, y, turn] of [[81, -3.6, 34], [75, -13, 40]]) f.put({ x, y, turn }, () => slipperUp(f));
  skirts(f, SILK, medals, 48);
  f.put({ x: -2.6, y: 55, turn: -22 }, () => neck(f, 0, 0, SKIN));
  const trunk = f.shape([[-6, 57], [-19, 54], [-28, 46], [-31, 34], [-31, 18], [-27, 6], [-8, 7], [9, 16], [17, 25], [18, 35], [14, 46], [6, 54]], SILK); medals(trunk); f.shade(trunk, [[-36, 60], [-18, 56], [-20, 40], [-19, 24], [-10, 8], [-34, 0]], { op: .4 });
  gold(f, [[2, 51], [8, 45], [12, 36], [11, 24], [9, 17]], 1.6);
  reach(f, { ...VIEW.thighFar, ...skin, at: [27, 29], elbow: [14, 27, -4], size: .92 }, () => { const s = f.shape([[7, 49], [14, 46.6], [21, 40], [27.6, 36.4, 1], [30, 30], [28.6, 22.6, 1], [20, 21], [12, 23], [8, 32]], SILK); medals(s); f.shade(s, [[4, 50], [12, 42], [18, 32], [31, 28], [30, 18], [4, 18]], { op: .35 }); gold(f, [[27.4, 36], [29.6, 30], [28.4, 23]], 2); });
  reach(f, { ...skin, side: 'right', at: [6, -11], point: [.9, -.3, .3], back: [.1, -.8, -.6], pose: 'loose', elbow: [-16, 7, 2], size: .96 }, () => { const s = f.shape([[-20, 50], [-12, 47], [-8, 38], [-7, 26], [-4, 14], [5, 1, 1], [6.4, -8], [3, -19, 1], [-10, -13], [-21, -2], [-28.6, 12], [-31, 28], [-28.6, 42]], SILK); medals(s); f.shade(s, [[-36, 50], [-24, 46], [-23, 26], [-16, 8], [0, -6], [8, -10], [4, -24], [-36, -10]], { op: .4 }); gold(f, [[4.6, .6], [6, -8], [3, -18.4]], 2.2); f.lines([[[-17, 30], [-19, 18], [-15, 8]], [[-12, 22], [-9, 10], [-4, 2]]], { sw: .45, op: .8 }); });
  f.shape([[-9, 62], [-11.6, 55], [-6, 49.6], [3, 47.6], [9, 50.6], [8.4, 55], [2, 53], [-5, 55.6]], GOLD, { sw: .5 });
  f.put({ x: 3, y: 54, turn: -30 }, () => chineseHead(f, { shut: true, loose: true }));
  const plait = f.shape([[2, 69], [-4, 68.4], [-11, 63.6], [-15.4, 55], [-14.8, 45], [-12, 36], [-12, 27, 1], [-8.4, 28, 1], [-7.4, 37], [-9.8, 46], [-10, 54], [-6.6, 60], [0, 63.4]], '#241c22', { sw: .55 }); f.inside(plait, () => f.lines([[[-5.4, 70], [-2.6, 61]], [[-10.6, 66], [-5.6, 58.6]], [[-14.8, 60.6], [-8, 56]], [[-16.4, 54], [-9, 52]], [[-16, 48], [-9, 48.4]], [[-14.8, 42], [-7.6, 43.6]], [[-13.6, 37], [-6.6, 38.6]], [[-13, 32], [-7, 33.4]]], { sw: .45, stroke: '#7c8597' })); f.shape([[-12.4, 30.4, 1], [-7.9, 31.6, 1], [-8.3, 28.6, 1], [-12.3, 27.4, 1]], '#a3262b', { sw: .4 });
}); }
const slipperUp = f => { f.shape([[-5.4, -1.6], [-3, -2.4], [2, -1.2], [6, .2], [10, -1], [17, -3], [19.6, -6], [18.8, -8.6, 1], [-5.4, -8.6, 1], [-6, -5]], BLACK); f.line([[-5.2, -7], [6, -7.2], [18.8, -7]], { sw: .45, stroke: '#8b8f9c' }); };

const MOSS = '#4e5a48', PATCH = '#8a5a3a', FACING = '#83744f';
/** As the old man: the beard on the chest, the hat and the stick on the floor. */
export function oldSlumped(f) { turned(f, () => {
  const threads = (s, a, b) => plaid(f, s, a, b, { across: 5, along: 11, bow: -1.6, op: .5 }), skin = { build: BUILD.holmes, skin: SKIN }, arm = (l, end, z) => { const line = [...l, ...end]; return tube(f, line, ULSTER, { sleeve: 'forearm', end: z, op: .35, pattern: s => sleeved(5, .5)(f, s, line) }); };
  legs(f, '#4a4038', '#3a2a20', 8.8); skirts(f, ULSTER, threads, 50); patch(f, 34, -2, 4.4, 4.4, -24, PATCH); patch(f, 47, 24, 3.4, 3.8, -22, MOSS);
  const trunk = f.shape([[-8, 57], [-20, 54], [-29, 46], [-31, 34], [-31, 18], [-27, 6], [-6, 8], [10, 17], [17, 26], [18, 36], [14, 47], [6, 55]], ULSTER); threads(trunk, [[-18, 56], [-30, 38], [-30, 8]], [[10, 52], [18, 34], [12, 16]]); f.shade(trunk, [[-36, 60], [-20, 56], [-22, 40], [-20, 22], [-12, 6], [-34, 0]], { op: .4 });
  f.shape([[-6, 52], [8, 52], [11, 42], [8, 30, 1], [0, 38]], '#54473c', { sw: .5 }); f.shape([[8, 54], [13, 48], [15, 41, 1], [12.4, 40, 1], [13, 36, 1], [8.4, 28, 1], [9.4, 38], [7, 46]], FACING, { sw: .56 }); f.line([[8.4, 28], [9, 18]], { sw: .6 }); f.dot(11, 23, 1.4, '#2c1c12', .4);
  const lapel = f.shape([[-7, 60], [-13, 57], [-15.6, 50], [-14, 43, 1], [-9.6, 43.6, 1], [-11.6, 38.6, 1], [-3, 32], [8.4, 28, 1], [2, 37], [-3, 46], [-4, 53]], FACING, { sw: .6 }); f.shade(lapel, [[-18, 60], [-12, 56], [-12, 46], [-9, 38], [8, 27], [-8, 28], [-20, 40]], { op: .35, tone: .2, sw: .6 });
  reach(f, { ...VIEW.thighFar, ...skin, at: [30, 29], elbow: [20, 36, -4], size: .92 }, (end, z) => arm([[9, 47, 5.6], [16, 40.6, 6.6], [21, 35, 6.2]], end, z), { w: 5 });
  reach(f, { ...skin, side: 'right', at: [4, -10], point: [.9, -.3, .3], back: [.1, -.8, -.6], pose: 'loose', elbow: [-19, 8, 2], size: .96 }, (end, z) => arm([[-18.6, 47, 6], [-23.6, 34, 7.2], [-22.8, 18, 7.2], [-16.4, 6, 7]], end, z), { w: 5.5 }); patch(f, -22.6, 17, 3.6, 4.2, 12, MOSS);
  f.put({ x: 4, y: 56, turn: -24 }, () => oldHead(f, { bare: true, shut: true }));
}); rolled(f, [18, -32], 185, () => stick(f, [0, 0], [94, 0])); f.put({ x: 20, y: -27, turn: -16 }, () => f.put({ y: -14 }, () => felt(f))); }

/** Watson beyond the legs of his friend, on his knees: a hand on his shoulder, the other on the hand that lies in his lap. `part`: "base", which goes before Holmes, or "front", his arms, which go over him. */
export function beside(f, part) { f.put({ x: -46 }, () => {
  const TRUNK = { x: -55, y: -41, turn: -24 }, t = TRUNK.turn * Math.PI / 180, on = (x, y) => [TRUNK.x + x * Math.cos(t) - y * Math.sin(t), TRUNK.y + x * Math.sin(t) + y * Math.cos(t)];
  const bare = { build: BUILD.watson, skin: RUDDY, cuff: SHIRT }, CUFF = { from: 2.4, to: 9, r: 7, fill: '#1d2438', sw: .5 }, pull = { stroke: '#6b7ba6', sw: .5, op: .8 };
  if (part === 'base') {
    f.put({ x: -87, y: 1, turn: 4 }, () => bowler(f, '#26232b'));
    f.put(TRUNK, () => waist(f, 92, () => overcoat(f)));
    const edge = [[[...on(-24.5, 108), 1], [-38.4, 59], [-43.6, 53], [-52, 50.4], [-62, 45], [-70, 32], [-75, 18], [-77.6, 7], [-70, 2.6], [-50, 1.4]], [[-20, 1.6], [4, 2.4], [13.6, 5], [13.4, 16], [10.6, 28], [7, 38], [...on(21, 106), 1]]], l = edge.flat(), s = f.shape(l, NAVY, { sw: 0 }); f.shade(s, [[-82, 62], [-54, 58], [-58, 42], [-62, 24], [-62, -2], [-82, -2]], { tone: .34, sw: 0 }); f.line(l, { sw: .62 });
    f.line([on(-9, 100), on(-9.4, 90), [-16, 24], [-12, 8]], { sw: .55 }); f.lines([[[-44, 46], [-50, 32], [-52, 14]], [[-30, 42], [-33, 28], [-32, 12]], [[-2, 30], [2, 22], [3, 12]]], { sw: .5, op: .9 }); f.line([[-50, 50], [-58, 36], [-61, 20]], pull);
    const [x, y] = on(0, 148.5); f.put({ x, y, turn: -38 }, () => watsonHead(f, { down: true }));
  } else {
    reach(f, { ...bare, side: 'left', at: [23.6, 50], elbow: [15, 60, -4], point: [.86, -.2, .4], back: [.1, .8, .5], pose: 'lie', size: .94 }, (end, z) => tube(f, [[...on(13.4, 139.4), 5.6], [17, 70, 7.4], [17.4, 59, 7], ...end], NAVY, { sleeve: true, end: z }), { w: 6, turnup: CUFF });
    reach(f, { ...bare, side: 'right', at: [5.8, 37.4], elbow: [-13, 58, -3], point: [.72, -.6, .3], back: [.2, .6, .74], pose: 'drape', size: .96 }, (end, z) => tube(f, [[...on(-16, 140.4), 6.2], [...on(-22.4, 127), 8], [-16, 61, 7.6], ...end], NAVY, { tone: .34, sleeve: true, end: z }), { w: 6.4, turnup: CUFF });
  }
}); }
/** The two of them together. `who`: one of the three above. */
export function consoled(f, who) { beside(f, 'base'); who(f); beside(f, 'front'); }
