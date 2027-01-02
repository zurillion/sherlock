// The two who can die in the game, the Major and Holmes, and who is there when it happens: Lestrade and Basil with the gun still in
// the hand, Watson on his knees. Nobody bleeds, and nobody's wound is seen. Centimetres, y upwards; who stands has the origin at his
// feet, who lies on the ground in the middle of him.
import { GLOVES, MEDAL, gold, lestradeStanding, overcoat } from './bodies.mjs';
import { toesUp } from './constables.mjs';
import { edges } from './figure.mjs';
import { bulldog, holding, lancaster, webley } from './guns.mjs';
import { BUILD, SHIRT, VIEW, folded, hand, reach } from './hands.mjs';
import { bowler, chineseHead, holmesHead, watsonHead } from './heads.mjs';
import { felt, oldHead, patch, plaid, stick } from './old-man.mjs';
import { BLACK, CAPE, DUST, GOLD, LINEN, NAVY, RUDDY, SALLOW, SILK, SKIN, ULSTER, checks, forearm, neck, tube, waist } from './parts.mjs';
import { BUFF, DRILL, FAT, FURRED, GLOVE, LINKS, NIGHT, OLIVE, RUST, RUST2, VELVET, basilCane, basilHome, basilStreet, bow, majorBowler, majorHead, smokes } from './suspects.mjs';

/** The arm with the gun. Who looks to the right has it on our side, bent before the coat; who looks to the left has it beyond him, stretched out: it is the right one both times. */
function armed(f, gun, { near, far, cloth, tone, w, turnup, ...look }) {
  const { upper, r, elbow, at, aim } = f.back ? far : near, spec = holding(gun, { at, aim, far: !!f.back, elbow, ...look });
  if (f.back) reach(f, spec, (end, z) => tube(f, [...upper, [elbow[0], elbow[1], r], ...end], cloth, { tone, sleeve: true, end: z }), { w, turnup }); else folded(f, upper, r, spec, cloth, { tone, w, turnup });
}

/** Lestrade, who has fired: the revolver is still towards who fell, the other arm hangs. */
export function lestradeArmed(f) {
  lestradeStanding(f, () => {
    const own = { build: BUILD.lestrade, skin: SALLOW, cuff: SHIRT, size: .92 }, gun = () => armed(f, webley, { near: { upper: [[-13.8, 140, 5.4], [-18.4, 127, 7]], r: 6.6, elbow: [-10.4, 112.4, -3], at: [23, 103.4], aim: -13 }, far: { upper: [[12.6, 139, 5], [20.4, 128, 6.4]], r: 6, elbow: [28, 117, 2], at: [52, 106], aim: -15 }, cloth: DUST, w: 5.2, ...own });
    const hangs = f.back ? () => { reach(f, { ...VIEW.hangNear, at: [-22.6, 88.6], elbow: [-23, 109, -3], ...own }, (end, z) => tube(f, [[-13.8, 140, 5.4], [-20.4, 126, 7.2], [-23, 108, 6.8], ...end], DUST, { sleeve: true, end: z }), { w: 5.5 }); } : () => { reach(f, { ...VIEW.hangFar, at: [21.6, 90.4], elbow: [22.6, 110, 2], ...own }, (end, z) => tube(f, [[12.6, 139, 5], [20, 125, 6.6], [22.6, 109, 6.2], ...end], DUST, { sleeve: true, end: z }), { w: 5.1 }); };
    if (f.back) { gun(); hangs(); } else { hangs(); gun(); }
  });
}

const BULLDOG = { near: { upper: [[-14.4, 144.4, 5], [-18.6, 131, 6.2]], r: 5.8, elbow: [-12, 115, -3], at: [21.6, 104.6], aim: -11 }, far: { upper: [[12.4, 144.6, 4.8], [20.6, 132, 5.8]], r: 5.4, elbow: [28, 121, 2], at: [51, 111], aim: -14 } };
/** Basil at home: he has not even put down the cigarette. */
export function basilArmed(f) {
  basilHome(f, () => {
    const gun = () => armed(f, bulldog, { ...BULLDOG, cloth: VELVET, tone: .32, w: 4.9, build: BUILD.basil, skin: OLIVE, size: .92, cuff: LINKS }), smoke = () => f.own(-1, () => { folded(f, [[12.4, 144.6, 4.8], [22, 130, 6]], 5.8, smokes([23.4, 134.6], [26.4, 110.4, -5], { skin: OLIVE, cuff: LINKS }), VELVET, { w: 4.6 }); });
    if (f.back) { gun(); smoke(); } else { smoke(); gun(); }
  });
}
/** Basil in his coat, with the gloves on: the cane has gone over to the left hand. */
export function basilArmedStreet(f) {
  basilStreet(f, () => {
    const gun = () => armed(f, bulldog, { ...BULLDOG, cloth: NIGHT, tone: .36, w: 5.2, turnup: FURRED, build: BUILD.basil, skin: GLOVE, glove: true, size: .92 }), cane = () => f.own(-.5, () => f.put({ x: -1, flip: true }, () => basilCane(f)));
    if (f.back) { gun(); cane(); } else { cane(); gun(); }
  });
}

// ---------------------------------------------------------------- on the ground, the head to the left, seen from their right side
/** What lies flat on the ground is seen from above as little as the ground is: `draw` makes it as it is from above. */
export const flat = (f, [x, y], turn, draw, squash = .46) => { f.raw(`<g transform="translate(${x} ${-y}) scale(1 ${squash}) rotate(${-turn})">`); draw(f); f.raw('</g>'); };
/** Both legs from under the coat to the ankles, which are where the boots are; `from`: where they come out of it, `w` how wide they are there. */
function legs(f, cloth, boot, { from, low = 11.4, w, far = [82, 17, 76], near = [80, 6, 56], pattern }) {
  toesUp(f, ...far, boot); tube(f, [[from, low, w], [(from + far[0]) / 2, (low + far[1]) / 2 + .6, w * .9], [far[0] - 8, far[1] - .4, w * .74]], cloth, { tone: .32, ...(pattern && { op: 0, pattern }) });
  toesUp(f, ...near, boot); tube(f, [[from, 7.6, w * 1.08], [(from + near[0]) / 2, 7.4, w * .96], [near[0] - 7, near[1] - .6, w * .8]], cloth, { ...(pattern && { op: 0, pattern }) });
}

/** The Major, where Lestrade has left him, in Slater Street: on his back, as large as he was; the coat has fallen open, the hat has rolled off, the stick is beyond him and the pistol by his hand. */
export function majorFallen(f) {
  const cloth = s => checks(f, s, { gap: 4.4, sw: .3, op: .55, edge: 0 });
  // The stick, beyond the legs: the other hand had it.
  f.put({ x: 24, y: 33 }, () => { const l = [[0, 0], [48, -2.4], [95, -5.6]]; f.line(l, { sw: 3.5 }).line(l, { sw: 2.4, stroke: '#7a4a26' }); for (const x of [16, 30, 44, 58, 72]) f.line([[x, -.9 - x * .05], [x + .8, 1 - x * .05]], { sw: .5 }); f.line([[91, -5.3], [95.4, -5.6]], { sw: 2.8, stroke: '#bdb9ae' }); const k = f.shape([[.6, -2.6], [.6, 2.8], [-3.6, 6], [-8.8, 5.6], [-11.8, .4], [-9, -5], [-3.8, -5.6]], '#5c3417', { sw: .6 }); f.shade(k, [[-13, -1.4], [-4, -1.6], [2, -1], [2, -8], [-13, -8]], { op: 0, tone: .3 }); f.line([[-9, 2.2], [-6, 3.8]], { sw: .8, stroke: '#c98d58', op: .9 }); f.shape([[-.4, -3], [-.4, 3], [1.6, 2.7], [1.6, -2.7]], '#bdb9ae', { sw: .45 }); });
  // The coat beyond him, then the legs, then the belly: a hill, with the waistcoat on it.
  const beyond = f.shape([[-54, 20], [-40, 30], [-6, 31], [22, 29.6], [40, 28.4, 1], [43, 22, 1], [20, 18], [-30, 16]], RUST); f.shade(beyond, [[-54, 24], [0, 26], [44, 25], [44, 14], [-54, 14]], { op: 0, tone: .24 });
  legs(f, DRILL, '#4a2a1a', { from: 4, low: 15.6, w: 11.4, far: [84, 16.4, 78], near: [81, 5.4, 54], pattern: cloth }); f.lines([[[14, 14], [22, 11.6], [30, 12.4]], [[12, 20], [19, 17]]], { sw: .4 });
  const belly = f.shape([[-57, 5], [-57, 20], [-50, 27.6], [-40, 34.4], [-28, 40.6], [-14, 43.4], [-1, 40.6], [8, 33.6], [13, 25, 1], [16.4, 21, 1], [12.6, 15.6, 1], [14, 4, 1], [-10, 1], [-40, 1]], BUFF);
  f.inside(belly, () => { for (const [a, b] of [[12, 6], [18, 13], [23.6, 20], [28.6, 26.6], [33, 32.6], [37, 37.6]]) f.line([[-58, a - 6], [-42, (a + b) / 2 + 1], [-14, b + 5.4 + (b - 6) * .02], [6, a - 1], [16, a - 9]], { sw: .42, stroke: '#a4532b', op: .75 }); for (const x of [-50, -43, -35.6, -28, -20.4, -12.8, -5.2, 2.2, 9]) f.line([[x + 3, 46], [x + 1.4, 30], [x - 1, 15], [x - 1.6, 0]], { sw: .36, stroke: '#4b6a45', op: .75 }); });
  f.shade(belly, [[-60, 10], [-40, 15], [-12, 17], [18, 10], [18, -4], [-60, -4]], { tone: .24 }); f.line([[-52, 24], [-38, 32.2], [-24, 37.8], [-12, 39], [0, 35.6], [8, 28.4], [14, 21]], { sw: .55 }); for (const [x, y] of [[-45, 27], [-35, 31.8], [-24.4, 35.6], [-13, 36.8], [-2, 34.2], [6, 27.8]]) f.dot(x, y, 1, '#4a2a1a', .35);
  f.lines([[[-24, 34], [-26, 29.4], [-25, 26]], [[-13, 35], [-13.6, 30.6]]], { sw: .34, op: .7 });
  // The chain has slid down the near side of it, with the claw.
  const chain = [[-13, 36.6], [-17.6, 30], [-18.6, 23], [-15, 17.6], [-10, 15]]; f.line(chain, { sw: 1.7 }).line(chain, { sw: .95, stroke: GOLD }); f.put({ x: -18.6, y: 24, turn: -12 }, () => { f.shape([[-1.2, .4], [1.2, .4], [1.6, -3.2], [0, -8, 1], [-2, -3.4]], '#efe3c2', { sw: .42 }); f.shape([[-1.7, 1.2], [1.6, 1.2], [1.7, -1.2], [-1.9, -1.2]], GOLD, { sw: .4 }); });
  // Shirt and collar, then the head: it has rolled a little towards us. The collar of the coat is still turned up, behind it.
  const up = f.shape([[-54, 28], [-61, 33.6], [-71, 31], [-76, 21], [-75.6, 6], [-69, -2.6], [-58, -2], [-53, 8]], '#6e3319', { sw: .56 }); f.shade(up, [[-80, 10], [-60, 6], [-52, 4], [-52, -6], [-80, -6]], { op: 0, tone: .3 });
  f.shape([[-50, 27], [-57, 26], [-63, 20], [-63, 7], [-55, 4], [-49, 12]], LINEN, { sw: .5 });
  f.put({ x: -64, y: 11.6, turn: 80 }, () => majorHead(f, { out: true })); f.put({ x: -54.4, y: 17.6, turn: 84, size: .94 }, () => bow(f, 0, 0, { loose: true }));
  // The coat on our side: from under the arm it falls on the ground.
  const near = f.shape([[-57, 17], [-52, 23.6], [-46, 19], [-38, 11.6], [-22, 6.4], [0, 3.4], [22, 2.4], [39, 3, 1], [43, -10, 1], [24, -12.6], [4, -11.6], [-18, -12.8], [-40, -9], [-54, -3.6], [-59, 5]], RUST); f.shade(near, [[-62, 2], [-40, -3], [-10, -6.6], [44, -5.6], [46, -18], [-62, -18]], { tone: .28 });
  f.shape([[-52, 24], [-45, 19.4], [-35, 12], [-33.4, 7.6, 1], [-41, 8.6], [-40, 4.4, 1], [-50, 8], [-56, 15]], '#6e3319', { sw: .56 }); f.lines([[[-12, 3.6], [-9, -3], [-10, -10]], [[12, 1.6], [16, -4], [15, -10.6]], [[28, 1], [30, -5]]], { sw: .45, op: .8 }); for (const [x, y] of [[-2, 1.2], [16, .2]]) f.dot(x, y, 1.1, '#4a2a1a', .35);
  // The arm that had the pistol.
  reach(f, { side: 'right', ...FAT, skin: '#d4a98d', at: [-5.6, -15.6], point: [.96, -.06, .28], back: [.05, -.7, -.7], pose: 'loose', elbow: [-29, -9.4, -2] }, (end, z) => tube(f, [[-51, 13.6, 8.4], [-44, -1, 8.6], [-30, -9, 7.8], ...end], RUST, { tone: .3, sleeve: 'whole', end: z }), { w: 6.4, turnup: { from: 2.4, to: 8.6, r: 7.2, fill: RUST2, sw: .55 } }); f.lines([[[-45, 4], [-40, -2.4], [-41, -8.4]], [[-36, -2], [-33.6, -7]]], { sw: .45, op: .8 });
  flat(f, [24, -21], 16, () => lancaster(f));
  f.put({ x: -101, y: -3.4, turn: 64 }, () => f.put({ y: -19 }, () => majorBowler(f)));
}

// ---------------------------------------------------------------- Holmes, and the two that he pretends to be
/** A long coat on who lies on his back: higher on the chest and lower on the legs, with its skirts fallen on our side. `hem`: where it ends, along the shins. */
const long = hem => [[-62, 6], [-61, 17], [-54, 24.4], [-40, 27.6], [-22, 26.2], [-6, 23.4], [10, 24.4], [28, 22.8], [44, 21.6], [hem - 1, 20, 1], [hem + 3.4, 12], [hem + 4, 2], [hem + .6, -8.4, 1], [hem - 18, -9], [hem - 38, -6.4], [6, -3.2], [-14, -1.8], [-42, -.6], [-56, 1]];
/** Its threads: they go along him, and round him. */
const threads = (f, s, hem, look) => plaid(f, s, [[-62, 15], [-50, 26], [-36, 27.6], [-20, 26], [-4, 23.4], [12, 24.4], [30, 22.8], [hem, 20]], [[-60, 0], [-48, -1], [-34, -1.4], [-18, -2], [-2, -2.8], [12, -4], [30, -7], [hem, -9]], { across: 7, along: Math.round((hem + 62) / 5), bow: 1.8, sw: .3, op: .7, ...look });
const dim = (f, s, hem) => f.shade(s, [[-64, 5], [-36, 8], [-10, 6.4], [14, 7.4], [hem - 10, 4], [hem + 6, 4.6], [hem + 6, -14], [-64, -9]], { op: .4 });
/** The arm on our side: it lies along him down to the elbow, which is on the ground, and from there it comes up to the hand, on the belly. As long as on his feet: 30 cm and 26.
 *  `upper`: from the shoulder to the elbow; `fore`: the rest, that is over the coat. */
const bentArm = ([x, y, r], cloth, threads, { w, ...look }) => ({
  upper(f, from) { const l = [...from, [x, y, r]]; threads(f, tube(f, l, cloth, { sleeve: 'whole' }), l); },
  fore(f) { const h = hand(f, { side: 'right', build: BUILD.holmes, size: .96, pose: 'lie', point: [.9, .22, .34], back: [-.28, .86, .42], elbow: [x, y, -4], ...look }), l = [h.sleeve(8, w + .8), h.sleeve(2.9, w)], s = forearm(f, [x, y, r], l, cloth, { end: h.fore[2], low: true }); threads(f, s, [[x, y, r], ...l]); },
});
export const sleeved = (along, op = .7) => (f, s, l) => { const [a, b] = edges(l); plaid(f, s, a, b, { across: 3, along, bow: -1, op }); };
/** A cane or a stick that has rolled before him: `draw` has it from left to right. */
export const rolled = (f, at, turn, draw) => flat(f, at, turn, draw, .8);

/** The cane of Holmes, from its knob. */
export const cane = f => { const l = [[0, 0], [45, 0], [90, 0]]; f.line(l, { sw: 2.9 }).line(l, { sw: 1.7, stroke: '#6d4122' }); f.line([[87, 0], [90.4, 0]], { sw: 2.2, stroke: GOLD }); f.dot(-2.6, 0, 3.6, GOLD, .6); f.line([[-3.6, 1.6], [-2, 2]], { sw: .6, stroke: '#f8e6a8' }); f.shape([[.4, -1.8, 1], [3, -1.5, 1], [3, 1.5, 1], [.4, 1.8, 1]], GOLD, { sw: .45 }); };

/** In his own clothes: the cap has stayed on, the cane has rolled away. */
export function holmesFallen(f) {
  legs(f, '#4a4148', BLACK, { from: 40, w: 8.4, far: [84, 17, 80], near: [80, 2.6, 46] });
  const coat = f.shape(long(62), CAPE); threads(f, coat, 62); dim(f, coat, 62); f.line([[-20, 21.6], [4, 19.4], [30, 18.4], [64, 13.6]], { sw: .7 }); f.lines([[[2, 15], [24, 12.6], [50, 8]], [[10, 6], [30, 2.6], [54, -2.4]]], { sw: .45, op: .8 }); for (const [x, y] of [[-2, 17.4], [16, 16.4], [34, 15.4]]) f.dot(x, y, 1.1, '#3b2414', .4);
  f.put({ x: -67, y: 12.4, turn: 82 }, () => { neck(f, 0, -2.4, SKIN); holmesHead(f, { hat: true, shut: true }); });
  // The arm comes from under the cape, whose hem is at the elbow, as when he is on his feet.
  bentArm([-25, .6, 7], CAPE, sleeved(5), { w: 5.2, at: [4, 17], skin: GLOVES, glove: true }).fore(f);
  // The cape: it goes over the shoulder and the arm, which raises it, and lies on the ground beyond them.
  const cape = f.shape([[-63, 7], [-61.4, 17.6], [-54, 26], [-40, 30], [-26, 29], [-15, 26.8, 1], [-12.4, 20], [-11.4, 13], [-12, 6], [-15.4, -2], [-19, -8.6, 1], [-32, -11.4], [-46, -9.4], [-58, -2.6]], CAPE);
  plaid(f, cape, [[-62, 14], [-54, 27], [-38, 30], [-15, 27]], [[-60, -3], [-46, -9.4], [-32, -11.4], [-19, -8.6]], { across: 7, along: 10, bow: 2.2, sw: .3, op: .7 }); f.shade(cape, [[-66, 3], [-48, 3.6], [-30, -1], [-8, -2], [-8, -16], [-66, -16]], { op: .4 });
  f.lines([[[-58, 20], [-38, 24.8], [-14, 22.8]], [[-54, 14], [-42, 13.4], [-30, 9.4], [-22, 9]], [[-30, -4.6], [-24, -3.4], [-17.6, -5]], [[-45, -1], [-38, -3.6], [-34, -7.4]]], { sw: .5, op: .85 }); f.dot(-52, 20, 1.2, '#3b2414', .4);
  f.shape([[-58.4, 23.6], [-63.6, 21], [-66.8, 12.6], [-64, 3.6], [-58.6, .8], [-55.6, 7], [-55.6, 17]], '#8c2434'); f.shape([[-57, 26.6], [-62.6, 24.4], [-61, 17], [-53.4, 15, 1], [-53, 22]], '#b3986a'); f.shape([[-62, 9], [-64.6, 2.6], [-60, -3.4], [-52.6, -1], [-53.4, 8], [-54.4, 14.6, 1], [-58.4, 13]], '#b3986a');
  rolled(f, [-2, -19], -6, cane);
}
/** As a Chinese: the plait on the ground, and the hand that comes out of its wide sleeve. */
export function chineseFallen(f) {
  legs(f, '#2d3140', LINEN, { from: 30, w: 9, far: [84, 17, 80], near: [80, 2.6, 46] });
  for (const [x, y, turn] of [[84, 17, 80], [80, 2.6, 46]]) f.put({ x, y, turn }, () => { f.shape([[-5.4, -1.6], [-3, -2.4], [2, -1.2], [6, .2], [10, -1], [17, -3], [19.6, -6], [18.8, -8.6, 1], [-5.4, -8.6, 1], [-6, -5]], BLACK); f.line([[-5.2, -7], [6, -7.2], [18.8, -7]], { sw: .45, stroke: '#8b8f9c' }); });
  // The plait has fallen round on our side.
  const plait = f.shape([[-80, 6], [-72, .4], [-66.4, -1.6], [-64.4, -6], [-68.4, -9.8], [-76, -11.4], [-86, -11.8], [-96, -14.6, 1], [-86, -15.6], [-76, -15.4], [-66, -13.8], [-58.8, -8.4], [-59.4, -.4], [-65, 4.4], [-74, 9]], '#241c22', { sw: .55 }); f.inside(plait, () => f.lines([[[-73, 1], [-70.4, 7]], [[-67.4, -1], [-64, 3.8]], [[-63.6, -3.4], [-58.6, -4.6]], [[-64.6, -7], [-60.6, -11]], [[-68.6, -9], [-67.4, -14.4]], [[-73.6, -10.4], [-73.6, -16]], [[-79, -11], [-79.6, -16]], [[-84.6, -11], [-85.6, -16]]], { sw: .45, stroke: '#7c8597' })); f.shape([[-87, -11.4, 1], [-84.8, -11.2, 1], [-85.6, -16, 1], [-88, -16, 1]], '#a3262b', { sw: .4 });
  f.put({ x: -67, y: 12, turn: 82 }, () => { neck(f, 0, -2.4, SKIN); chineseHead(f, { shut: true, loose: true }); });
  const robe = f.shape(long(50), SILK); MEDAL(f, robe); dim(f, robe, 50); f.lines([[[0, 19], [20, 17.6], [44, 15.6]], [[6, 5], [26, 1.6], [46, -2.4]], [[-10, 23], [-7, 16], [-9, 10]]], { sw: .45, op: .8 });
  gold(f, [[-61, 18.6], [-55, 15.6], [-48, 11.4], [-20, 9], [8, 9.4], [30, 6.4], [53, 3.4]], 1.6); gold(f, [[49, 19.6], [53, 11.6], [53.6, 2], [50.6, -8]], 2.4); f.shape([[-58, 23.6], [-63.4, 21], [-64.6, 11], [-61, 3], [-56.6, 4], [-58.6, 12]], GOLD, { sw: .5 });
  for (const [x, y, t] of [[-51, 13, 62], [-32, 9.8, 88], [-4, 9.2, 90], [22, 7.6, 80]]) f.put({ x, y, turn: t }, () => { f.line([[-4.6, 0], [4.6, 0]], { sw: 2 }).line([[-4.6, 0], [4.6, 0]], { sw: 1.2, stroke: GOLD }); f.dot(0, 0, 1.3, '#a3262b', .4); });
  // The wide sleeve, flat on the ground, and the hand with its palm up.
  reach(f, { build: BUILD.holmes, side: 'right', at: [-12, -16], point: [.96, -.05, .28], back: [.05, -.72, -.7], pose: 'loose', elbow: [-34, -9, -2], skin: SKIN, size: .96 }, () => { const s = f.shape([[-55, 16], [-48, 19.6], [-41, 15], [-36, 6], [-28, 0], [-10.6, -6.6, 1], [-9.4, -14], [-13.4, -24.6, 1], [-28, -20], [-42, -12.4], [-52, -2], [-57, 8]], SILK); MEDAL(f, s, 0); f.shade(s, [[-60, 2], [-46, -2], [-34, -9], [-8, -16], [-8, -28], [-60, -28]], { op: .35 }); gold(f, [[-10.8, -7], [-9.6, -14.4], [-13.2, -24]], 2.2); f.lines([[[-47, 8], [-42, 3], [-43, -3]], [[-38, 1], [-34, -5]], [[-28, -6], [-18, -11]]], { sw: .42 }); });
}
const HEM = 54, MOSS = '#4e5a48', PATCH = '#8a5a3a', FACING = '#83744f';
/** As the old man: the hat off, and the stick of the hedge beside him. */
export function oldFallen(f) {
  legs(f, '#4a4038', '#3a2a20', { from: 36, w: 8.8, far: [84, 17, 80], near: [80, 2.6, 46] });
  f.put({ x: -106, y: -6, turn: 64 }, () => f.put({ y: -20 }, () => felt(f)));
  // The head, without the coat that would hide the beard, then the coat, then the beard over it.
  const coat = f.shape(long(HEM), ULSTER); threads(f, coat, HEM, { op: .5 }); dim(f, coat, HEM); f.line([[-24, 20], [4, 19.4], [30, 18.2], [56.6, 12.6]], { sw: .62 }); f.lines([[[2, 14], [24, 11.6], [46, 7]], [[10, 5], [30, 1.6], [48, -3]]], { sw: .44, op: .8 }); for (const [x, y] of [[-8, 17], [10, 16.4], [28, 15.2]]) { f.dot(x, y, 1.5, '#2c1c12', .4); f.dot(x - .4, y + .4, .4, '#8b7355'); }
  patch(f, 38, 2.6, 4.6, 4.8, -6, PATCH); patch(f, 21, 21, 4, 2.4, -3, MOSS);
  // The waistcoat and the neckerchief in the opening, and the far lapel.
  f.shape([[-58, 22], [-60, 8], [-50, 6], [-38, 12], [-27, 18.4, 1], [-36, 23.4], [-48, 25]], '#54473c', { sw: .5 }); f.dot(-37, 18, .8, '#2c1c12', .3); f.dot(-43.6, 16.6, .8, '#2c1c12', .3); f.shape([[-60, 22], [-64, 14], [-62, 3], [-54, 5], [-46, 12.6], [-47, 18], [-54, 22.6]], '#7d3b34', { sw: .5 });
  f.shape([[-57, 24], [-50, 27.4], [-43.6, 27.6, 1], [-43, 25, 1], [-39.6, 27, 1], [-32, 23.6], [-26.4, 18.4, 1], [-36, 20], [-47, 22]], FACING, { sw: .56 });
  const arm = bentArm([-25, -3.2, 7.4], ULSTER, sleeved(5, .5), { w: 5.5, at: [4, 15.4], skin: SKIN }); arm.upper(f, [[-54, 6, 8.2], [-41, -2.2, 8.6]]);
  const near = f.shape([[-62, 8], [-65, 1.6], [-58, -3.6], [-48, -1.6], [-43.6, 2.4, 1], [-44.6, 5.6, 1], [-39.6, 3.4, 1], [-34, 9], [-27, 18, 1], [-38, 14.6], [-50, 9.4], [-58, 9.4]], FACING, { sw: .6 }); f.shade(near, [[-66, 2], [-50, 2], [-38, 7], [-26, 14], [-26, -6], [-66, -6]], { op: .35, tone: .2, sw: .6 }); f.line([[-44.6, 5.6], [-47, 8.8]], { sw: .42 });
  f.put({ x: -66, y: 12, turn: 80 }, () => { neck(f, 0, -2.4, SKIN); oldHead(f, { bare: true, shut: true }); });
  arm.fore(f); patch(f, -25.6, -3, 3.8, 4, 34, MOSS);
  rolled(f, [-4, -19], -5, () => stick(f, [0, 0], [94, 0]));
}

// ---------------------------------------------------------------- Watson beside him
/** On his knees beyond the body, which hides his legs: a hand on the shoulder of his friend, the other on the heart; his hat is on the ground. He looks to the
 *  left, so he is drawn mirrored. `part`: "base", which goes before the body, or "front", his hands, which go over it; he is at `x` along it. */
export const BESIDE = -37;
export function kneeling(f, part, x = BESIDE) {
  const side = draw => { const { back, swapped } = f; Object.assign(f, { back: true, swapped: !swapped }); f.put({ x, flip: true }, draw); Object.assign(f, { back, swapped }); };
  const TRUNK = { x: -55, y: -41, turn: -24 }, t = TRUNK.turn * Math.PI / 180, on = (x, y) => [TRUNK.x + x * Math.cos(t) - y * Math.sin(t), TRUNK.y + x * Math.sin(t) + y * Math.cos(t)];
  const bare = { build: BUILD.watson, skin: RUDDY, cuff: SHIRT }, CUFF = { from: 2.4, to: 9, r: 7, fill: '#1d2438', sw: .5 }, pull = { stroke: '#6b7ba6', sw: .5, op: .8 };
  if (part === 'base') { side(() => {
    f.put(TRUNK, () => waist(f, 92, () => overcoat(f)));
    // He sits back on his heels: the coat goes over his thighs, and opens on the ground.
    const edge = [[[...on(-24.5, 108), 1], [-38.4, 59], [-43.6, 53], [-52, 50.4], [-62, 45], [-70, 32], [-74, 18], [-75, 6, 1]], [[14, 6, 1], [13.4, 16], [10.6, 28], [7, 38], [...on(21, 106), 1]]], s = f.shape([...edge[0], ...edge[1]], NAVY, { sw: 0 }); f.shade(s, [[-80, 62], [-54, 58], [-58, 42], [-62, 24], [-62, 2], [-80, 2]], { tone: .34, sw: 0 }); for (const l of edge) f.line(l, { sw: .62 });
    f.line([on(-9, 100), on(-9.4, 90), [-16, 24], [-12, 8]], { sw: .55 }); f.lines([[[-44, 46], [-50, 32], [-52, 14]], [[-30, 42], [-33, 28], [-32, 12]], [[-2, 30], [2, 22], [3, 12]]], { sw: .5, op: .9 }); f.line([[-50, 50], [-58, 36], [-61, 20]], pull);
    const [x, y] = on(0, 148.5); f.put({ x, y, turn: -42 }, () => watsonHead(f, { down: true }));
  });
  f.put({ x: x + 84, y: 6.6, turn: 3 }, () => bowler(f, '#26232b')); } else side(() => {
    reach(f, { ...bare, side: 'left', at: [16, 36], elbow: [21, 58, -4], point: [-.06, -.7, .7], back: [.3, .7, .64], pose: 'lie', size: .94 }, (end, z) => tube(f, [[...on(13.4, 139.4), 5.6], [20, 72, 7.6], [21, 58, 7.2], ...end], NAVY, { sleeve: true, end: z }), { w: 6, turnup: CUFF });
    reach(f, { ...bare, side: 'right', at: [-13.4, 35], elbow: [-23, 61, -3], point: [.1, -.94, .3], back: [-.3, .24, .92], pose: 'drape', size: .96 }, (end, z) => tube(f, [[...on(-16, 140.4), 6.2], [...on(-23.4, 127), 8], [-23.6, 62, 7.6], ...end], NAVY, { tone: .34, sleeve: true, end: z }), { w: 6.4, turnup: CUFF }); f.lines([[[-29, 66], [-24, 63], [-20, 64]]], pull);
  });
}
/** The two of them together. `who`: one of the three above. */
export function mourned(f, who) { kneeling(f, 'base'); who(f); kneeling(f, 'front'); }
