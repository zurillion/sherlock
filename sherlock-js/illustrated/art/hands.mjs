// A hand in the round: bones, joints and measures in centimetres, seen from in front as the rest of a figure.
// It is drawn once for each view and each grip, so it always has five fingers and the right foreshortening.
// The space is the paper's: x to the right, y up, z towards us.
import { INK } from './kit.mjs';
import { LINEN, SKIN, forearm, tube } from './parts.mjs';

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), RAD = Math.PI / 180;

/** A hand 19.2 long and 8.7 wide, from the wrist, which is the origin: towards the thumb, along the fingers, out of the back.
 *  For each finger, from the forefinger: where its knuckle is, how long its three bones are, how thick they are. */
const FINGERS = [[[2.95, 8.9, 0], [4.7, 2.6, 1.8], [1.02, .93, .84, .68]], [[.95, 9.2, .3], [5.1, 3, 1.9], [1.05, .96, .86, .7]], [[-1, 8.8, .15], [4.7, 2.9, 1.9], [1, .9, .82, .68]], [[-2.8, 7.9, -.3], [3.7, 2.2, 1.7], [.9, .79, .71, .58]]];
const THUMB = { root: [1.9, 1.5, -.9], bones: [4.5, 3.2, 2], thick: [1.55, 1.25, 1.1, .84] };

/** Whose hands they are. `size`: of the whole; `wide`: of the palm; `long`: of the fingers; `stout`: how thick it all is; `knot`: how much
 *  the joints stand out; `tip`: how thick the ends of the fingers are. */
export const BUILD = {
  holmes: { size: 1.06, wide: .98, long: 1.1, stout: .98, knot: 1.1, tip: 1.02 }, watson: { size: 1.06, wide: 1.12, long: .96, stout: 1.16, knot: 1.02, tip: 1.2 }, lestrade: { size: 1, wide: 1.02, long: .98, stout: 1.02, knot: 1.08, tip: 1.08 }, straker: { size: 1.06, wide: 1.16, long: .9, stout: 1.26, knot: 1, tip: 1.16 },
  basil: { size: 1, wide: .92, long: 1.1, stout: .88, knot: 1, tip: .84 }, major: { size: 1.08, wide: 1.22, long: .86, stout: 1.4, knot: .94, tip: 1.06 }, german: { size: 1.08, wide: 1.1, long: 1, stout: 1.14, knot: 1.06, tip: 1.2 }, cabbie: { size: 1.1, wide: 1.16, long: .94, stout: 1.3, knot: 1, tip: 1.2 },
  eleven: { size: 1.08, wide: 1, long: 1.08, stout: 1, knot: 1.14, tip: 1.14 }, twelve: { size: 1.12, wide: 1.2, long: .9, stout: 1.34, knot: 1, tip: 1.16 }, gardener: { size: 1.1, wide: 1.16, long: .96, stout: 1.22, knot: 1.14, tip: 1.24 }, cook: { size: 1, wide: 1.1, long: .86, stout: 1.3, knot: .92, tip: .9 },
  maid: { size: 1, wide: .98, long: .96, stout: .98, knot: 1, tip: .96 }, daphne: { size: 1, wide: .86, long: 1.14, stout: .84, knot: .98, tip: .74 }, tricia: { size: 1, wide: .92, long: 1.04, stout: .94, knot: .98, tip: .8 },
};

/** How a hand holds itself. For each finger three bends, in degrees, and how far it leans towards the thumb; for the thumb
 *  the directions of its three bones, in the space of the hand. */
export const POSES = {
  rest: { bend: [[22, 32, 16], [30, 38, 18], [36, 42, 20], [42, 44, 20]], lean: [5, 1, -3, -7], thumb: [[.5, .8, -.42], [.26, .9, -.36], [.16, .92, -.4]] },
  loose: { bend: [[36, 52, 26], [46, 60, 28], [54, 62, 30], [60, 62, 30]], lean: [3, 1, -2, -5], thumb: [[.42, .8, -.5], [.12, .9, -.46], [0, .9, -.5]] },
  fist: { bend: [[72, 100, 52], [76, 102, 54], [80, 102, 54], [84, 100, 52]], lean: [1, 0, -1, -2], thumb: [[.46, .66, -.66], [-.2, .72, -.68], [-.78, .44, -.42]] },
  lie: { bend: [[14, 24, 12], [18, 30, 14], [22, 32, 15], [26, 34, 15]], lean: [5, 1, -4, -9], thumb: [[.62, .72, -.3], [.4, .88, -.25], [.3, .92, -.25]] },
  drape: { bend: [[24, 52, 22], [28, 56, 24], [32, 58, 24], [36, 58, 24]], lean: [4, 1, -3, -7], thumb: [[.6, .74, -.3], [.36, .9, -.28], [.24, .94, -.3]] },
  hip: { bend: [[20, 44, 20], [26, 48, 22], [32, 50, 22], [36, 50, 22]], lean: [3, 0, -2, -5], thumb: [[.7, .6, -.35], [.62, .74, -.2], [.55, .82, -.1]] },
  belt: { bend: [[22, 44, 20], [26, 48, 22], [30, 50, 22], [34, 50, 22]], lean: [1, 0, -2, -4], thumb: [[.72, .6, -.5], [.62, .74, -.35], [.52, .84, -.2]] },
  page: { bend: [[46, 62, 26], [50, 66, 28], [54, 68, 28], [58, 68, 28]], lean: [2, 0, -1, -3], thumb: [[.45, .72, -.6], [.2, .9, -.45], [.1, .95, -.2]] },
  grip: { bend: [[40, 70, 16], [60, 84, 30], [64, 86, 32], [68, 86, 32]], lean: [3, 0, -1, -3], thumb: [[.5, .75, -.6], [.2, .9, -.45], [.1, .95, -.2]] },
  pen: { bend: [[44, 50, 20], [52, 62, 24], [62, 74, 30], [68, 78, 32]], lean: [2, 1, -1, -3], thumb: [[.36, .72, -.6], [.1, .84, -.56], [-.1, .8, -.5]] },
  cigarette: { bend: [[14, 24, 14], [20, 30, 16], [58, 62, 30], [66, 66, 30]], lean: [6, 1, -3, -5], thumb: [[.5, .75, -.5], [.2, .9, -.4], [.1, .9, -.4]] },
  rod: { bend: [[58, 84, 46], [62, 88, 48], [66, 90, 48], [70, 90, 46]], lean: [2, 0, -1, -3], thumb: [[.4, .6, -.74], [-.3, .62, -.72], [-.72, .58, -.3]] },
};

/** The ways of holding an arm, for a figure that looks at us turned a little to the right: its right hand is the near one, on our left. */
export const VIEW = {
  hangNear: { side: 'right', point: [.1, -1, .05], back: [-.5, 0, .87], pose: 'rest' },
  hangFar: { side: 'left', point: [-.1, -1, .1], back: [.84, 0, .5], pose: 'rest' },
  // Lying on a thigh, or on the arm of a chair, of somebody who sits turned to the right.
  thighNear: { side: 'right', point: [.85, -.34, .4], back: [.05, .88, .5], pose: 'lie' },
  thighFar: { side: 'left', point: [.8, -.36, .46], back: [.1, .9, .4], pose: 'lie' },
  // Closed on something upright that stands before one: the near hand shows its back, the far one its fingers.
  rodNear: { side: 'right', point: [.93, -.05, .25], back: [-.22, .15, .95], pose: 'rod' },
  rodFar: { side: 'left', point: [.9, .05, .1], back: [.1, .15, -.97], pose: 'rod' },
  // Over the knob of a stick.
  knobNear: { side: 'right', point: [.72, -.34, .6], back: [.2, .9, .4], pose: 'rod' },
  knobFar: { side: 'left', point: [.72, -.34, .6], back: [.2, .9, .4], pose: 'rod' },
};
/** The cuff of a shirt, a finger's breadth out of the coat. */
export const SHIRT = [{ from: 1.3, to: 4.8, r: 3.3 }];
/** The openings that one sees into, when the forearm comes towards us. */
const lined = (spec, gap, w, turnup) => ({ ...spec, inside: [{ from: gap, r: w, fill: 'cloth' }, ...(turnup ? [{ ...turnup, fill: 'cloth' }] : []), ...(spec.inside ?? [])] });
/** The same with an arm that bends before the chest: the upper arm is behind the hand, the forearm after it. `upper` goes from the
 *  shoulder to the elbow, whose width is its third number; the elbow itself is the one of the hand. */
export function folded(f, upper, r, spec, cloth, { gap = 2.9, w = 5, up = w + .5, turnup, ...look } = {}) {
  const [x, y] = spec.elbow; tube(f, [...upper, [x, y, r]], cloth, { sleeve: true, ...look }); const h = hand(f, lined(spec, gap, w, turnup)); forearm(f, [x, y, r], [h.sleeve(gap + 5, up), h.sleeve(gap, w)], cloth, { ...look, end: h.fore[2] }); if (turnup) band(f, h, turnup); return h;
}
/** Both hands on an open paper, closed on its edges: the thumb is on the side of who reads, behind the page for us, and the four fingers, one
 *  above the other, are on our side; the first lies along the page. The arms are behind it. Near side first: `grips` where the hands are, `arms` from the shoulder to the elbow. */
export function reading(f, { grips, arms, sleeve, ...look }, paper) {
  const AT = [.6, 8.6, -2.4], hands = [1, 0].map(i => { const k = i ? -1 : 1, spec = { side: i ? 'left' : 'right', point: [.15 * k, .05, 1], back: [-.85 * k, .05, .5], on: [grips[i], AT], pose: 'grip', thumb: [[.3, .84, -.4], [.1, .1, -1], [0, .1, -1]], elbow: [...arms[i].at(-1).slice(0, 2), -70], ...look, inside: [{ from: 2.9, r: 5.2, fill: 'cloth' }], hold: [{ at: AT, over: -2.4 }] }; return [i, spec]; });
  for (const [i, spec] of hands) { const h = bones(spec), fore = unit([spec.elbow[0] - h.at[0], spec.elbow[1] - h.at[1], -70]), end = [h.at[0] + fore[0] * 2.9, h.at[1] + fore[1] * 2.9, 5.2]; sleeve([...arms[i], end], fore[2]); hand(f, { ...spec, only: 'before' }); }
  paper(); for (const [, spec] of hands) hand(f, { ...spec, only: 'after' });
}
/** The near hand with a pencil, writing on something that lies before it. `on` is where the point is. */
export function writing(f, { on: [x, y], ...spec }, sleeve, more) {
  const pencil = () => f.line([[x, y], [x - 3.6, y + 14.6]], { sw: 1.5 }).line([[x - .5, y + 2], [x - 3.6, y + 14.6]], { sw: .9, stroke: '#d8b04c' });
  return reach(f, { side: 'right', on: [[x - 1.4, y + 4.4], [2.2, 12, -4]], point: [.84, -.3, .42], back: [-.1, .62, .76], pose: 'pen', ...spec, hold: [{ at: [2.2, 12, -4], draw: pencil }] }, sleeve, more);
}
/** A hand and the sleeve it comes out of, which ends round the wrist along the forearm: `sleeve` gets its last two points, and how
 *  much they come towards us. `turnup` is the cuff of the coat, over the sleeve. */
export function reach(f, spec, sleeve, { gap = 2.9, w = 5, up = w + .5, turnup } = {}) {
  const { at } = bones(spec), fore = unit([spec.elbow[0] - at[0], spec.elbow[1] - at[1], spec.elbow[2]]), end = k => [at[0] + fore[0] * k, at[1] + fore[1] * k], arm = () => { sleeve([[...end(gap + 5), up], [...end(gap), w]], fore[2]); if (turnup) band(f, { at, fore }, turnup); };
  // An arm that comes straight at us is all behind its hand.
  if (fore[2] < -.66) { arm(); return hand(f, lined(spec, gap, w, turnup)); } const h = hand(f, lined(spec, gap, w, turnup)); arm(); return h;
}


// ---------------------------------------------------------------- small things in the hands
/** The round knob of a cane with its collar. `rod`: the way the wood goes from it. For a hand with `round`. */
export function knob(f, [x, y], r, fill, { rod = [0, -1], collar = fill, shine = '#f8e6a8' } = {}) {
  const [u, v] = unit([...rod, 0]), at = (k, w) => [x + u * k - v * w, y + v * k + u * w, 1]; if (collar) f.shape([at(r - .6, 1.7), at(r + 2, 1.4), at(r + 2, -1.4), at(r - .6, -1.7)], collar, { sw: .45 });
  const b = f.shape(Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * Math.PI / 6) * r, y + Math.sin(i * Math.PI / 6) * r]), fill, { sw: .5 }); f.shade(b, [[x - r * 1.3, y + r], [x - r * .5, y + r * .5], [x - r * .3, y - r * .4], [x + r * .6, y - r * .7], [x + r, y - r * 1.4], [x - r * 1.3, y - r * 1.4]], { op: 0, tone: .24, sw: .5 }); f.line([[x + r * .1, y + r * .62], [x + r * .42, y + r * .46], [x + r * .6, y + r * .16]], { sw: .55, stroke: shine });
}
/** A pair of gloves held by the cuffs in a hand that hangs. For the grip 'fist'. */
export const gloves = (light = '#efe9da', dark = '#d9d2c2') => ({ at: [0, 9, -2.4], draw: (f, { at: [x, y] }) => f.put({ x, y }, () => {
  f.shape([[1.8, -5.6], [6.8, -6.6], [8.4, -11.6], [8.4, -20.6], [7, -27], [5.4, -22.6], [4, -28.2], [2.4, -23.6], [1.2, -26], [.2, -19.6], [.4, -12.6]], dark, { sw: .5 }); f.shape([[2.8, -5], [8.2, -4.6], [11.6, -9], [12.4, -17.6], [11.8, -23.8], [10.4, -20], [9.2, -25.8], [7.8, -20.8], [6.2, -24.2], [5.4, -18.6], [5.4, -12.2]], light, { sw: .5 });
  f.lines([[[10.4, -20], [10.2, -14.6]], [[7.8, -20.8], [8, -14.6]]], { sw: .34 });
}) });
/** A cigarette between the forefinger and the middle one, straight through them: the end for the mouth on the side of the palm, the
 *  lit one on the side of the back. For the grip 'cigarette'. */
const between = ({ fingers: [a, b] }) => mix(mix(a.joints[2], a.joints[3], .3), mix(b.joints[2], b.joints[3], .3), .5), through = ({ fingers: [a, b] }) => unit(add(a.backs[1], b.backs[1]));
export const cigarette = (smoke = '#f3ead6') => ({ at: h => [0, 0, (mean(h.fingers[0].joints.slice(1)) + mean(h.fingers[1].joints.slice(1))) / 2], draw(f, h) {
  const c = between(h), d = through(h), at = k => add(c, d, k).slice(0, 2), [x, y] = at(4.3), line = (a, b, sw, stroke = INK) => f.line([at(a), at((a + b) / 2), at(b)], { sw, stroke });
  f.line([[x, y + .4], [x + 2.2, y + 6], [x + .2, y + 12], [x + 3.4, y + 19], [x + 1.4, y + 26], [x + 4, y + 33]], { sw: .9, stroke: smoke, op: .6 }); line(-3.4, 4.2, 1.5); line(-3.2, 4, .85, '#fbf7ec'); line(3.6, 4.1, .95, '#d0532c');
} });
/** A ring on a finger, from the forefinger, 0, to the little one, 3. */
export function ring(f, { fingers, R }, i) { const { joints, thick, backs } = fingers[i], p = mix(joints[0], joints[1], .66), d = unit([joints[1][0] - joints[0][0], joints[1][1] - joints[0][1], .001]), w = thick[0] * .97, k = backs[0][2] * .5 * w, at = (s, u) => [p[0] - d[1] * s * w + d[0] * u, p[1] + d[0] * s * w + d[1] * u], l = [at(-.95, 0), at(0, -k), at(.95, 0)]; f.line(l, { sw: R(1.05) }).line(l, { sw: R(.6), stroke: '#f0c84e' }); }
/** A pocket watch, a disc in the round: `n` is where the dial looks, `up` where twelve is. `time`: hours and minutes. */
export function pocketWatch(f, c, { n = [-.3, .42, .85], up = [.3, 1, 0], r = 2.7, time = [3, 0], chain } = {}) {
  n = unit(n); const u = unit(add(up, n, -dot(up, n))), v = cross(u, n), at = (a, k, z = 0) => add(add(add(c, u, Math.cos(a) * k), v, Math.sin(a) * k), n, z).slice(0, 2), disc = (k, z, fill, sw) => f.shape(Array.from({ length: 14 }, (_, i) => at(i * Math.PI / 7, k, z)), fill, { sw }), g = '#d8b04c';
  if (chain) { const l = [at(0, r + 1.6), ...chain]; f.line(l, { sw: 1.15 }).line(l, { sw: .58, stroke: g }); } disc(r, -.9, '#9c7a2e', .5); f.line([at(0, r - .2), at(0, r + .6), at(0, r + 1)], { sw: 1.3 }).line([at(0, r - .2), at(0, r + .6), at(0, r + .9)], { sw: .7, stroke: g }); f.dot(...at(0, r + 1.5), .85, 'none', .8); f.dot(...at(0, r + 1.5), .85, 'none', .01);
  disc(r, 0, g, .5); disc(r * .8, .05, '#fbf6e6', .3); for (let i = 0; i < 12; i++) f.line([at(i * Math.PI / 6, r * .6), at(i * Math.PI / 6, r * .66), at(i * Math.PI / 6, r * .72)], { sw: .24 });
  const [h, m] = time, H = (h + m / 60) * Math.PI / 6, M = m * Math.PI / 30; f.line([at(0, 0), at(H, r * .2), at(H, r * .42)], { sw: .44 }).line([at(0, 0), at(M, r * .3), at(M, r * .62)], { sw: .3 });
}

// ---------------------------------------------------------------- outlines: soft unions of round cones, followed and made smooth
const cone = ([ax, ay, ra], [bx, by, rb]) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; return (x, y) => { const t = l < 1e-6 ? +(rb > ra) : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)); return Math.hypot(x - ax - t * dx, y - ay - t * dy) - ra - t * (rb - ra); }; };
const soft = (list, k) => (x, y) => { let d = Infinity; for (const g of list) { const e = g(x, y), h = Math.max(k - Math.abs(d - e), 0) / k; d = (d === Infinity ? e : Math.min(d, e) - h * h * k / 4); } return d; };
const STEP = .22;
/** The longest closed line where a field is zero, as few points. */
function outline(field, [x0, y0, x1, y1], tol = .05) {
  const nx = Math.ceil((x1 - x0) / STEP) + 2, ny = Math.ceil((y1 - y0) / STEP) + 2, v = Array.from({ length: nx + 1 }, (_, i) => Float64Array.from({ length: ny + 1 }, (_, j) => field(x0 + (i - 1) * STEP, y0 + (j - 1) * STEP))), next = new Map();
  const cut = (i, j, k, l) => { const a = v[i][j], b = v[k][l], t = a / (a - b); return [x0 + (i - 1 + (k - i) * t) * STEP, y0 + (j - 1 + (l - j) * t) * STEP]; };
  const E = (i, j) => [[`${i},${j}h`, () => cut(i, j, i + 1, j)], [`${i + 1},${j}v`, () => cut(i + 1, j, i + 1, j + 1)], [`${i},${j + 1}h`, () => cut(i, j + 1, i + 1, j + 1)], [`${i},${j}v`, () => cut(i, j, i, j + 1)]];
  // Each square of the grid: the line leaves the inside on its left.
  const CASE = { 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 2], [1, 0]], 6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[2, 0]], 10: [[0, 3], [2, 1]], 11: [[2, 1]], 12: [[1, 3]], 13: [[1, 0]], 14: [[0, 3]] };
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const c = (v[i][j] < 0) + 2 * (v[i + 1][j] < 0) + 4 * (v[i + 1][j + 1] < 0) + 8 * (v[i][j + 1] < 0); if (CASE[c]) { const e = E(i, j); for (const [a, b] of CASE[c]) next.set(e[a][0], [e[a][1](), e[b][0]]); } }
  let best = []; while (next.size) { let k = next.keys().next().value; const loop = []; while (next.has(k)) { const [p, q] = next.get(k); next.delete(k); loop.push(p); k = q; } if (loop.length > best.length) best = loop; }
  return fewer(best, tol);
}
/** The same line with points only where it turns. */
function fewer(loop, tol) {
  if (loop.length < 8) return loop; const far = loop.reduce((m, p, i) => Math.hypot(p[0] - loop[0][0], p[1] - loop[0][1]) > Math.hypot(loop[m][0] - loop[0][0], loop[m][1] - loop[0][1]) ? i : m, 0);
  const half = l => { if (l.length < 3) return [l[0]]; const [a, b] = [l[0], l.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; let m = 0, at = 0; l.forEach((p, i) => { const d = Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / n; if (d > m) { m = d; at = i; } }); return m < tol && n < 4 ? [a] : m < tol ? [a, l[l.length >> 1]] : [...half(l.slice(0, at + 1)), ...half(l.slice(at))]; };
  return [...half(loop.slice(0, far + 1)), ...half([...loop.slice(far), loop[0]])];
}
const box = (balls, pad = .7) => [Math.min(...balls.map(b => b[0] - b[2])) - pad, Math.min(...balls.map(b => b[1] - b[2])) - pad, Math.max(...balls.map(b => b[0] + b[2])) + pad, Math.max(...balls.map(b => b[1] + b[2])) + pad];

// ---------------------------------------------------------------- the hand
/** The bones of a hand on the paper. `point`: where the straight fingers would point; `back`: where its back looks. */
export function bones({ side = 'right', at = [0, 0, 0], on, point, back, pose = 'rest', size = 1, stout = 1, build, round, bend, lean, thumb }) {
  const B = { size: 1, wide: 1, long: 1, stout: 1, knot: 1, tip: 1, ...build }; size *= B.size; stout *= B.stout; const W = B.wide, fit = ([x, y, z]) => [x * W, y > 9 ? 9 + (y - 9) * B.long : y, z * (.4 + .6 * stout)], own = (long, thick) => [long.map(v => v * B.long), thick.map((v, k) => v * stout * [1, B.knot, B.knot, B.tip][k])];
  const fingerOf = FINGERS.map(([root, ...q]) => [[root[0] * W, root[1], root[2]], ...own(...q)]), thumbOf = own(THUMB.bones, THUMB.thick); thumbOf[0][0] = THUMB.bones[0]; const thumbRoot = [THUMB.root[0] * W, THUMB.root[1], THUMB.root[2]];
  const p = { ...(typeof pose === 'string' ? POSES[pose] : pose), ...(bend && { bend }), ...(lean && { lean }), ...(thumb && { thumb }) }, Y = unit(point), Z = unit(add(back, Y, -dot(back, Y))), X = side === 'right' ? cross(Z, Y) : cross(Y, Z);
  const turn = ([x, y, z]) => [X[0] * x + Y[0] * y + Z[0] * z, X[1] * x + Y[1] * y + Z[1] * z, X[2] * x + Y[2] * y + Z[2] * z], local = d => [dot(X, d), dot(Y, d), dot(Z, d)];
  // Round a knob: the palm lies on it, and the fingers and the thumb close until they touch it, or the wood under it.
  let C; if (round) { const k = round.r / size, [a, b] = round.palm ?? [.3, 7.4]; C = [a * W, b, -(1.1 * stout + k)]; const s = closing({ fingerOf, thumbOf, thumbRoot, C, r: k, rod: unit(local([...(round.rod ?? [0, -1]), 0])), wood: (round.wood ?? 1.3) / size, lean: round.lean, ...(round.thumb && { aim: round.thumb }) }); p.bend = s.bend; p.lean = s.lean; p.thumb = s.thumb; }
  const wrist = round ? add([...round.c, 0], turn(C), -size) : on ? add([...on[0], on[0][2] ?? 0].slice(0, 3), turn(fit(on[1])), -size) : [...at, 0].slice(0, 3), put = q => add(wrist, turn(q), size), R = r => r * size * stout, T = r => r * size;
  const fingers = fingerOf.map(([root, long, thick], i) => {
    const s = p.lean[i] * RAD; let a = 0, q = root; const joints = [put(q)], backs = [];
    for (const [k, b] of p.bend[i].entries()) { a += b * RAD; const d = [Math.sin(s) * Math.cos(a), Math.cos(s) * Math.cos(a), -Math.sin(a)]; q = add(q, d, long[k]); joints.push(put(q)); backs.push(turn([Math.sin(s) * Math.sin(a), Math.cos(s) * Math.sin(a), Math.cos(a)])); }
    return { joints, backs, thick: thick.map(T) };
  });
  let q = thumbRoot; const t = { joints: [put(q)], backs: [], thick: thumbOf[1].map(T) };
  p.thumb.forEach((d, k) => { q = add(q, unit(d), thumbOf[0][k]); t.joints.push(put(q)); t.backs.push(turn(unit(add(cross([0, 1, 0], d).map(v => -v), [.6, .1, .5], .6)))); });
  return { fingers, thumb: t, put, turn, fit, C: C && put(C), W, X, Y, Z, size, R, at: wrist };
}
/** Fingers that close on a ball, the knob, and on the wood that comes out of it: each bone turns until it touches. In the space of the hand. */
const closed = new Map();
function closing(g) {
  const key = JSON.stringify(g); if (closed.has(key)) return closed.get(key); const { fingerOf, thumbOf, thumbRoot, C, r, rod, wood, lean = [9, 2, -6, -14], aim = [.72, .5, -.5] } = g;
  const clear = (a, b, t) => { let m = Infinity; for (let i = 1; i <= 6; i++) { const q = add(mix(a, b, i / 6), C, -1), k = dot(q, rod); m = Math.min(m, Math.hypot(...q) - r - t); if (k > 0) m = Math.min(m, Math.hypot(...add(q, rod, -k)) - wood - t); } return m; };
  const bend = fingerOf.map(([root, long, thick], i) => { const s = lean[i] * RAD; let a = -8 * RAD, q = root; return long.map((l, k) => { const d = v => [Math.sin(s) * Math.cos(v), Math.cos(s) * Math.cos(v), -Math.sin(v)], t = (thick[k] + thick[k + 1]) * .46, from = k ? a + 4 * RAD : a, to = a + [76, 84, 46][k] * RAD; let v = from; while (v < to && clear(q, add(q, d(v + 2 * RAD), l), t) > 0) v += 2 * RAD; const b = (v - (k ? a : 0)) / RAD; a = v; q = add(q, d(v), l); return b; }); });
  const T = add(C, unit(aim), r + thumbOf[1][3]), fan = (d, open) => { const u = unit(cross(d, [0, 0, 1])), w = cross(u, d); return [d, ...[.5, 1].flatMap(k => Array.from({ length: 8 }, (_, i) => unit(add(add(d, u, Math.cos(i * Math.PI / 4) * k * open), w, Math.sin(i * Math.PI / 4) * k * open))))]; };
  let best, cost = Infinity; for (const a of fan(unit([.62, .66, -.44]), .36)) { const p = add(thumbRoot, a, thumbOf[0][0]), ca = Math.max(0, -clear(thumbRoot, p, thumbOf[1][1] * .9)) * 3; if (ca >= cost) continue; for (const b of fan(a, .7)) { const q = add(p, b, thumbOf[0][1]), cb = ca + Math.max(0, -clear(p, q, thumbOf[1][2] * .9)) * 4; if (cb >= cost) continue; for (const c of fan(b, .6)) { const e = add(q, c, thumbOf[0][2]), m = clear(q, e, thumbOf[1][3] * .9), v = cb + (m < 0 ? -m * 4 : m * .8) + Math.hypot(...add(e, T, -1)) * .5; if (v < cost) { cost = v; best = [a, b, c]; } } } }
  const s = { bend, lean, thumb: best }; closed.set(key, s); return s;
}
const ball = (p, r) => [p[0], p[1], r], mean = list => list.reduce((s, p) => s + p[2], 0) / list.length;

/** Draws a hand. `hold`: what it holds, `{ at: a point of the hand, draw }`, painted between what is behind it and what is in front;
 *  `join`: it goes in up to the root of the thumb, so that the flesh goes on round it without a line.
 *  `bare`: the forearm of who has no sleeve there, `[how far from the wrist, how thick]`, that goes on from the hand without a line.
 *  `wraps`: the fingers go round what it holds, so that each is in two pieces, the first behind it and the rest before it.
 *  `glove`: no nails nor creases, but the seams on the back. Returns its bones. */
export function hand(f, spec) {
  const { skin = SKIN, glove = false, hold = [], sw = .5 } = spec, h = bones(spec), elbow = unit(spec.elbow ? [spec.elbow[0] - h.at[0], spec.elbow[1] - h.at[1], spec.elbow[2] ?? 0] : spec.fore ?? h.Y.map(v => -v)), { fingers, thumb, put, R, Z, size, W } = h, parts = [];
  // The palm: the bones from the wrist to the knuckles, the beginning of the fingers up to where they divide, the root of the thumb.
  const split = fingers.map(({ joints, thick }) => ball(mix(joints[0], joints[1], .36), thick[0] * .98)), wrist = [.9, -.9].map(x => ball(put([x * W, 0, 0]), R(2.05))), stem = [.9, -.9].map(x => ball(add(put([x * W, 0, 0]), elbow, (spec.stem ?? 4) * size), R(2.1))), low = [[1.5, 1.8, 0], [-1.6, 1.8, 0]].map(([x, y, z]) => ball(put([x * W, y, z]), R(1.65)));
  const knuckle = fingers.map(({ joints, thick }) => ball(joints[0], thick[0] * 1.06)), heel = [ball(put([-2.1 * W, 2, -.8]), R(1.35)), ball(put([-2.85 * W, 6.4, -.6]), R(1.1))], root = [ball(thumb.joints[0], thumb.thick[0]), ball(thumb.joints[1], thumb.thick[1])];
  const arm = (spec.bare ?? []).map(([k, r]) => ball(add(h.at, elbow, k), r)), pairs = [[stem[0], wrist[0]], [stem[1], wrist[1]], [stem[0], stem[1]], ...arm.flatMap((b, i) => i ? [[arm[i - 1], b]] : stem.map(s => [s, b])), [wrist[0], low[0]], [wrist[1], low[1]], [wrist[0], wrist[1]], [low[0], low[1]], ...knuckle.map((k, i) => [low[i < 2 ? 0 : 1], k]), [low[0], knuckle[3]], [low[1], knuckle[0]], ...[0, 1, 2].map(i => [knuckle[i], knuckle[i + 1]]), ...knuckle.map((k, i) => [k, split[i]]), heel, root, [root[1], ball(mix(thumb.joints[1], fingers[0].joints[0], .5), R(.55))]];
  parts.push({ what: 'palm', depth: mean([...fingers.map(g => g.joints[0]), put([0, 1, 0]), put([0, 4, 0])]), balls: pairs.flat(), field: soft(pairs.map(p => cone(...p)), R(1)) });
  // Each finger from where it leaves the others; where it folds on itself it is two pieces.
  const limb = (g, from, what) => {
    const pts = [from, ...g.joints.slice(what === 'thumb' ? 2 : 1)], r = what === 'thumb' ? g.thick.slice(1) : g.thick, sizes = [from[3] ?? r[0], ...r.slice(1)], runs = [[0]];
    for (let i = 1; i < pts.length; i++) {
      const run = runs.at(-1); run.push(i); if (i === pts.length - 1) break; const a = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]], b = [pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]], l = Math.hypot(...a), m = Math.hypot(...b);
      if ((spec.wraps && what !== 'thumb' && i === 1) || (l > .5 * size && m > .5 * size && (a[0] * b[0] + a[1] * b[1]) / l / m < .1)) runs.push([i]);
    }
    let prev; for (const run of runs) { const balls = run.map(i => ball(pts[i], sizes[i])), list = balls.slice(1).map((b, i) => cone(balls[i], b)), part = { what, g, run, pts, sizes, depth: mean(run.map(i => pts[i])), balls, field: soft(list, R(.25)) }; part.from = prev ?? parts[0]; if (!prev) { part.stub = pts[0]; part.reach = Math.hypot(...[0, 1, 2].map(i => pts[1][i] - pts[0][i])); } parts.push(part); prev = part; }
  };
  fingers.forEach((g, i) => limb(g, [...mix(g.joints[0], g.joints[1], .3), g.thick[0] * .97], i)); limb(thumb, [...thumb.joints[1], thumb.thick[1]], 'thumb');
  for (const p of parts) p.line = outline(p.field, box(p.balls));
  const girth = (.9 * W + 2.1 * (spec.stout ?? 1) * (spec.build?.stout ?? 1)) * size + .3, bands = (spec.cuff ?? []).map(b => b.fill ? b : { ...b, r: Math.max(b.r, girth) }), towards = elbow[2] < -.12; h.fore = elbow; h.sleeve = (k, w) => [h.at[0] + elbow[0] * k, h.at[1] + elbow[1] * k, w];
  // A forearm that comes straight at us is behind its hand, with its cuffs; else the cuffs go over the wrist.
  const behind = elbow[2] < -.66; if (towards && spec.only !== 'after') for (const b of [...bands, ...(spec.inside ?? [])].reverse()) { if (behind && bands.includes(b)) band(f, h, b); band(f, h, b, 'hole'); }
  const things = [].concat(hold).map(t => ({ thing: t, depth: (t.at === undefined ? h.C : typeof t.at === 'function' ? t.at(h) : put(h.fit(t.at)))[2] + (t.over ?? 0) })), done = [];
  let now = spec.only !== 'after'; for (const p of [...parts, ...things].sort((a, b) => a.depth - b.depth)) {
    if (p.thing) { if (spec.only) { now = !now; continue; } p.thing.draw(f, h); if (!p.thing.join) done.length = 0; continue; } if (!now) { if (things.some(t => t.thing.join)) done.push(p); continue; }
    f.shape(p.line, skin, { sw }); done.push(p); shadow(f, p, R);
    // Two pieces of the same flesh: no line where they meet, and the line round both stays.
    for (const q of done) { const own = p.from === q ? p : q.from === p ? q : undefined; if (!own) continue;
      const other = own === p ? q : p, [a, b] = own.balls, l = Math.hypot(b[0] - a[0], b[1] - a[1]), palm = other.what === 'palm'; if (own.stub && own.what !== 'thumb' && p === other && l < own.reach * .5) continue;
      const u = l < .01 ? [0, 0] : [(b[0] - a[0]) / l, (b[1] - a[1]) / l], e = palm ? Math.min(l, R(2.1)) : .3 * a[2], near = cone([a[0] - u[0] * a[2], a[1] - u[1] * a[2], a[2] * 1.12], [a[0] + u[0] * e, a[1] + u[1] * e, a[2] * 1.12]), m = sw * .6;
      const line = outline((x, y) => Math.max(near(x, y), Math.min(own.field(x, y), other.field(x, y)) + m), box([[a[0], a[1], R(4)]], 0), .06); if (line.length > 3) f.shape(line, skin, { sw: 0 });
    }
    if (p.g && !glove) marks(f, p, h, skin);
  }
  if (spec.only === 'before') return h;
  if (Z[2] > .45 && !spec.plain) knuckles(f, h, glove);
  if (!behind) for (const b of bands) band(f, h, b);
  return h;
}
/** The side away from the light, a thin crescent along the lower left. */
function shadow(f, { field, balls }, R) { const k = R(.42), g = (x, y) => Math.max(field(x, y) + .05, -field(x - k * 1.25, y - k * .75) - .02), line = outline(g, box(balls)); if (line.length > 4) f.shape(line, '#1a0f1c', { sw: 0, op: .15 }); }
/** On a finger: the nail, and the folds of the skin at the joints, on the side that one sees. */
function marks(f, { what, g, run }, { size, R }, skin) {
  const thumb = what === 'thumb', last = g.joints.length - 1, n = run.at(-1) + (thumb ? 1 : 0);
  for (const i of run.slice(1)) { const k = i + (thumb ? 1 : 0); if (k >= last) continue; const b = g.backs[k], r = g.thick[k], d = unit(add(g.joints[k + 1], g.joints[k - 1], -1)), across = unit(cross(b, d)), side = Math.sign(b[2]); if (Math.abs(b[2]) < .4) continue;
    const at = t => add(add(g.joints[k], across, t * r), b, side * r * Math.sqrt(Math.max(0, 1 - t * t)) * .9), w = side > 0 ? .5 : .72; f.line([at(-w), add(at(0), d, -.12 * size), at(w)], { sw: .26, op: .6 }); }
  if (n !== last || g.backs.at(-1)[2] < .25) return; const b = g.backs.at(-1), r = g.thick.at(-1), d = unit(add(g.joints[last], g.joints[last - 1], -1)), across = unit(cross(b, d));
  const at = (t, u) => { const w = t * .62; return add(add(add(g.joints[last], d, u * r), across, w * r), b, r * Math.sqrt(1 - w * w) * .96); };
  f.shape([at(-.95, -.9), at(0, -1.15), at(.95, -.9), at(1, .1), at(.55, .62), at(-.55, .62), at(-1, .1)], '#fff6e8', { sw: .24, op: .55 });
}
/** The knuckles of the back, or the three seams of a glove. */
function knuckles(f, { fingers, put, Z, size }, glove) {
  if (glove) { for (const [a, b] of [[[1.9, 7.6], [1.3, 4.2]], [[0, 7.8], [-.1, 4.2]], [[-1.9, 7], [-1.4, 4]]]) f.line([put([...a, 1.2]), put([...b, 1.3])], { sw: .32, op: .6 }); return; }
  for (const { joints, thick } of fingers) { const [x, y] = add(joints[0], Z, thick[0] * .8), d = unit([joints[1][0] - joints[0][0], joints[1][1] - joints[0][1], .001]); if (Math.hypot(joints[1][0] - joints[0][0], joints[1][1] - joints[0][1]) < 1.6 * size) continue; f.line([[x - d[1] * .5 * size, y + d[0] * .5 * size], [x + d[0] * .3 * size, y + d[1] * .3 * size], [x + d[1] * .5 * size, y - d[0] * .5 * size]], { sw: .26, op: .45 }); }
}
/** A cuff: a short cylinder round the forearm, `from` and `to` along it from the wrist to the elbow, as wide as `r` and, at the
 *  other end, `s`. When its opening looks at us we see into it: `hole` draws that, before the hand that comes out. */
export function band(f, { at, fore }, { from, to, r, s = r, fill = LINEN, sw = .5, pattern, draw }, hole) {
  const l = Math.hypot(fore[0], fore[1]) || .001, [ux, uy] = [fore[0] / l, fore[1] / l], squash = Math.max(.1, Math.min(.62, Math.abs(fore[2]))) * (fore[2] < -.12 ? -1 : 1), place = (k, w, a) => [at[0] + fore[0] * k - uy * w * Math.cos(a) - ux * w * squash * Math.sin(a), at[1] + fore[1] * k + ux * w * Math.cos(a) - uy * w * squash * Math.sin(a)];
  if (hole) { f.shape(Array.from({ length: 10 }, (_, i) => place(from, r * .97, i * Math.PI / 5)), fill === LINEN ? '#8d8379' : '#2a1f24', { sw }); return; }
  const rim = (k, w, back) => { const a = [0, .2, .5, .8, 1].map(t => place(k, w, (back ? 1 - t : t) * Math.PI)); a[0].push(1); a[4].push(1); return a; }, body = [...rim(from, r), ...rim(to, s, true)];
  if (draw) draw(f, body); else { const o = f.shape(body, fill, { sw }); pattern?.(o, f); }
}
