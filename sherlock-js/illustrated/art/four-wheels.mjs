// Two carriages on four wheels, seen from the street: the growler that the police of Leatherhead
// drive, and the phaeton of Basil Phipps with its pair. As in hansom.mjs, `at(u, v, z)` is u to
// the right of the carriage, v forwards from the back axle, z up; the eye is before it, on its right.
import { elevenDriving } from './constables.mjs';
import { Figure } from './figure.mjs';
import { HORSE, horse, lamp } from './hansom.mjs';
import { INK, arc, box2, dark, pale, ring, trace } from './kit.mjs';
import { NOW } from './light.mjs';

const BRASS = '#c79a3f', BLACK = '#201d24', IRON = '#2a272c', LEATHER = '#3a2320', GLASS = '#6d7a80';
/** The frame of a carriage: where its axes are, how large it looks, and its ways to draw. */
function turnout(s, [x, y], heading) {
  const t = heading * Math.PI / 180, F = [Math.cos(t), Math.sin(t)], U = [Math.sin(t), -Math.cos(t)], at = (u, v, z) => [x + U[0] * u + F[0] * v, y + U[1] * u + F[1] * v, z], k = s.scale(at(0, 1, 1)), w = m => Math.max(.7, m * k);
  const tube = (l, width, color) => s.line(l, { sw: +(w(width) + 1.6).toFixed(2) }).line(l, { sw: +w(width).toFixed(2), stroke: color }), poly = (l, style) => s.poly(l.map(p => at(...p)), { stroke: INK, sw: 1, ...style }), line = (l, style) => s.line(l.map(p => at(...p)), style), side = (u, l, style) => poly(l.map(([v, z]) => [u, v, z]), style);
  return { s, at, k, w, tube, poly, line, side };
}
const circle = (s, l) => 'M' + l.map(p => s.project(p).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
function wheel({ s, at, w }, u, v, R, n, color) {
  const c = r => ring(0, 0, r, r, 40).map(([a, b]) => at(u, v + a, R + b)), rim = (p, q, fill) => s.path(circle(s, c(p)) + circle(s, c(q)), { fill, stroke: INK, sw: .9, 'fill-rule': 'evenodd' }), spokes = Array.from({ length: n }, (_, i) => { const a = (i + .5) * 2 * Math.PI / n, q = r => at(u, v + Math.cos(a) * r, R + Math.sin(a) * r); return [q(.07), q(R - .05)]; });
  for (const l of spokes) s.line(l, { sw: +(w(.04) + 1.4).toFixed(2) }); for (const l of spokes) s.line(l, { sw: +w(.04).toFixed(2), stroke: color }); rim(R - .03, R - .08, color); rim(R, R - .03, '#77757c'); s.poly(c(.085), { fill: color, stroke: INK, sw: .9 }); s.poly(ring(0, 0, .045, .045, 14).map(([a, b]) => at(u + Math.sign(u) * .06, v + a, R + b)), { fill: BRASS, stroke: INK, sw: .7 });
}
const shadow = (T, l) => T.poly(l.map(([u, v]) => [u + .08, v - .05, .012]), { fill: '#0c0a10', stroke: undefined, sw: undefined, op: .42, filter: T.s.soft(2.5) });
/** The crown over the letters, in gold, as on the vans of the police. */
function royal(T, u, v, z, h) {
  const p = T.s.plane(T.at(u, v, z), T.at(0, 1, 0).map((q, i) => q - T.at(0, 0, 0)[i])), g = { fill: BRASS, stroke: INK, sw: .5 };
  p.poly([[-.8, .62], [-.95, 1.05], [-.5, .84], [0, 1.18], [.5, .84], [.95, 1.05], [.8, .62]].map(q => q.map(m => m * h)), g).rect(-.8 * h, .5 * h, 1.6 * h, .13 * h, g).poly(ring(0, 1.24 * h, .1 * h, .1 * h, 8), g).text('V R', 0, -.42 * h, .74 * h, { 'text-anchor': 'middle', 'font-weight': 700, fill: BRASS });
}
/** The reins, from the bits to the hands. */
function reins({ s, at, w }, off, hands, us = [-1, 1]) {
  const dip = (a, b, sag, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return a.map((v, j) => v + (b[j] - v) * t - (j === 2 ? Math.sin(t * Math.PI) * sag : 0)); }); for (const [du, dv] of off) for (const m of us) { const back = at(du + m * .2, dv + HORSE + .06, 1.6); s.line([...dip(at(du + m * .1, dv + HORSE + 1.39, 1.55), back, .02), ...dip(back, at(m * .05, ...hands), .1)], { sw: Math.max(.8, w(.016)), stroke: '#2a1a14' }); }
}

// ------------------------------------------------------------------ the cab of the police
const HALF = .58, TRACK = .68, BACK = .54, FRONT = .42, AXLE = 1.72, ROOF = 2, AHEAD = .8, STEP = [[-.8, -.7], [.8, -.7], [.8, 2.2], [.42, 2.6], [.42, 4.9], [-.42, 4.9], [-.42, 2.6], [-.8, 2.2]];
/** Black, closed, with a door on each side and the box of the driver in front: what everybody called a growler.
 *  Constable Eleven drives. Three and a half metres long and two high, as the one of the Carriage Foundation. */
export function growler(s, place, heading, night) {
  const T = turnout(s, place, heading), { at, k, w, tube, poly, line, side } = T, shiny = s.down([0, pale(BLACK, .2)], [.5, BLACK], [1, dark(BLACK, .4)]), RED = '#7d2a26', glass = night ? '#e9b765' : GLASS, ahead = (u, v, z) => at(u, v + AHEAD, z); shadow(T, STEP);
  wheel(T, -TRACK, 0, BACK, 14, RED); wheel(T, -TRACK, AXLE, FRONT, 12, RED); tube([at(-TRACK, 0, BACK), at(TRACK, 0, BACK)], .05, IRON); tube([at(-TRACK, AXLE, FRONT), at(TRACK, AXLE, FRONT)], .05, IRON); tube([[-.46, AXLE, .6], [-.5, AXLE + .45, .82], [-.42, AHEAD + HORSE - .3, 1.12], [-.36, AHEAD + HORSE + .55, 1.16]].map(p => at(...p)), .05, '#5a3320');
  // The closed body: the front, the side with its curved floor, the roof.
  const wall = trace(`M1.36 .78 L1.36 ${ROOF - .06} L-.46 ${ROOF - .06} C-.5 1.7 -.48 1.4 -.42 1.12 C-.36 .82 -.14 .6 .2 .54 L.28 .44 L.9 .44 L.98 .54 C1.14 .58 1.26 .66 1.36 .78 Z`, 6);
  poly([[-HALF, 1.36, .78], [HALF, 1.36, .78], [HALF, 1.36, ROOF - .06], [-HALF, 1.36, ROOF - .06]], { fill: shiny, sw: 1.1 }); for (const [a, b] of [[-HALF + .08, -.05], [.05, HALF - .08]]) poly([[a, 1.365, 1.3], [b, 1.365, 1.3], [b, 1.365, 1.84], [a, 1.365, 1.84]], { fill: glass, stroke: '#4a2b22', sw: Math.max(1.2, w(.03)) });
  side(HALF, wall, { fill: shiny, sw: 1.3 }); const e = HALF + .004, pane = (v0, v1) => { side(e, box2(v0, 1.27, v1 - v0, .57), { fill: glass, stroke: '#4a2b22', sw: Math.max(1.2, w(.03)) }); side(e + .002, [[v0 + (v1 - v0) * .15, 1.27], [v0 + (v1 - v0) * .45, 1.27], [v0 + (v1 - v0) * .8, 1.84], [v0 + (v1 - v0) * .5, 1.84]], { fill: '#f0ead4', stroke: undefined, sw: undefined, op: NOW.key === 'night' ? .12 : .32 }); };
  side(e, box2(.3, .47, .58, 1.42), { sw: 1.1 }); s.group({ 'data-seat': 'window' }, () => pane(.37, .81)); pane(.97, 1.28); side(e, box2(-.38, 1.27, .56, .57), { fill: dark(BLACK, .25), stroke: '#3a3540', sw: .8 }); line([[e, -.42, 1.18], [e, 1.36, 1.18]], { stroke: BRASS, sw: Math.max(.8, w(.014)) }); poly([[e, .84, 1.06], [e, .76, 1.06], [e, .76, 1.09], [e, .84, 1.09]], { fill: BRASS, sw: .6 }); if (k > 24) royal(T, e + .004, .59, .8, .17);
  poly([[HALF - .02, .32, .3], [HALF + .16, .32, .3], [HALF + .16, .84, .3], [HALF - .02, .84, .3]], { fill: IRON }); line([[HALF, .4, .46], [HALF + .1, .4, .3]], { sw: w(.025), stroke: IRON }); line([[HALF, .78, .46], [HALF + .1, .78, .3]], { sw: w(.025), stroke: IRON });
  poly([[-HALF - .05, 1.44, ROOF], [HALF + .05, 1.44, ROOF], [HALF + .05, -.54, ROOF], [-HALF - .05, -.54, ROOF]], { fill: '#3b3840' }); poly([[HALF + .05, 1.44, ROOF], [HALF + .05, -.54, ROOF], [HALF + .05, -.54, ROOF - .08], [HALF + .05, 1.44, ROOF - .08]], { fill: BLACK }); poly([[-HALF - .05, 1.44, ROOF], [HALF + .05, 1.44, ROOF], [HALF + .05, 1.44, ROOF - .08], [-HALF - .05, 1.44, ROOF - .08]], { fill: '#2f2c34' });
  const rail = [[-.5, 1.3], [-.5, -.4], [.5, -.4], [.5, 1.3], [-.5, 1.3]]; for (const [u, v] of rail.slice(0, 4).concat([[.5, .45], [-.5, .45]])) line([[u, v, ROOF], [u, v, ROOF + .13]], { sw: w(.02) + .8, stroke: IRON }); line(rail.map(q => [...q, ROOF + .13]), { sw: w(.022) + .8, stroke: IRON });
  // The boot with the seat over it, the constable, and the apron that covers his knees down to the board for his feet.
  poly([[-.42, 1.8, .74], [.42, 1.8, .74], [.42, 1.8, 1.34], [-.42, 1.8, 1.34]], { fill: '#2b2529' }); poly([[.42, 1.36, .74], [.42, 1.8, .74], [.42, 1.8, 1.34], [.42, 1.36, 1.34]], { fill: BLACK }); poly([[-.46, 1.36, 1.36], [.46, 1.36, 1.36], [.46, 1.84, 1.36], [-.46, 1.84, 1.36]], { fill: LEATHER }); poly([[.46, 1.36, 1.36], [.46, 1.84, 1.36], [.46, 1.84, 1.46], [.46, 1.36, 1.46]], { fill: dark(LEATHER, .2) });
  const [X, Y] = s.project(at(0, 1.56, .56)), q = s.scale(at(0, 1.56, 1.6)) / 100, f = new Figure(s.id('e')); elevenDriving(f); s.group({ 'data-driver': 11 }, () => s.raw(`<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) scale(${q.toFixed(4)})">${f.svg()}</g>`));
  poly([[-.4, 1.86, .74], [.4, 1.86, .74], [.4, 2.36, .98], [-.4, 2.36, .98]], { fill: '#2b2529' }); const RUG = '#2a3350'; poly([[.27, 1.44, 1.42], [.27, 1.5, 1.58], [.29, 1.98, 1.56], [.31, 2.24, .96], [.31, 1.98, .84], [.29, 1.8, 1.34]], { fill: dark(RUG, .25) }); poly([[-.27, 1.5, 1.58], [.27, 1.5, 1.58], [.29, 1.98, 1.56], [-.29, 1.98, 1.56]], { fill: pale(RUG, .12) }); poly([[-.29, 1.98, 1.56], [.29, 1.98, 1.56], [.31, 2.24, .96], [-.31, 2.24, .96]], { fill: RUG }); for (const u of [-.1, .1]) line([[u, 1.99, 1.52], [u * 1.1, 2.23, 1]], { sw: .7, op: .6 });
  wheel(T, TRACK, 0, BACK, 14, RED); wheel(T, TRACK, AXLE, FRONT, 12, RED); { const a = arc(0, 0, FRONT + .08, FRONT + .08, 24, 156, 10), g = arc(0, 0, BACK + .08, BACK + .08, 40, 140, 10); for (const [l, v, R] of [[a, AXLE, FRONT], [g, 0, BACK]]) poly([...l.map(([p, z]) => [TRACK - .08, v + p, R + z]), ...[...l].reverse().map(([p, z]) => [TRACK + .08, v + p, R + z])], { fill: BLACK }); }
  const L = at(HALF + .1, 1.42, 1.5); lamp(s, L, k, night);
  { const draw = () => { horse(s, ahead, w, '#3d2a22', '#17110f', tube, [[.46, AXLE - AHEAD, .6], [.5, AXLE - AHEAD + .45, .82], [.42, HORSE + .1, 1.13], [.38, HORSE + .6, 1.17]]); reins(T, [[0, AHEAD]], [1.86, 1.72]); }; s.unnamed ? s.unnamed(draw) : draw(); } return { lamp: s.project(at(HALF + .1, 1.42, 1.6)), k, foot: s.project(at(.5, 2.4, 0)) };
}

/** Where it stops in a street, hidden until the game sends it there. It has a place of its own, apart from the two of the hansoms: they can all be there. */
export function police(s, { at, heading }, night) {
  let seen; s.group({ 'data-cab': 109, 'data-slot': 'police', display: 'none' }, () => { seen = { id: 109, slot: 'police', ...growler(s, at, heading, night) }; }); return seen;
}

// ------------------------------------------------------------------ the carriage of Basil Phipps
/** An open phaeton for two, that its owner drives himself, with the hood down and a pair of chestnuts at the pole. */
export function phaeton(s, place, heading, night) {
  const T = turnout(s, place, heading), { at, k, w, tube, poly, line, side } = T, BODY = '#24406b', WHEELS = '#d9b95a', SEAT = '#8c2f36', half = .56, track = .66, axle = 1.5, ahead = 1.0, pair = [-.46, .46]; shadow(T, [[-.75, -.6], [.75, -.6], [.75, 1.9], [.9, 2.4], [.9, 4.9], [-.9, 4.9], [-.9, 2.4], [-.75, 1.9]]);
  wheel(T, -track, 0, .56, 14, WHEELS); wheel(T, -track, axle, .44, 12, WHEELS); tube([at(-track, 0, .56), at(track, 0, .56)], .05, IRON); tube([at(-track, axle, .44), at(track, axle, .44)], .05, IRON); tube([at(0, 0, .6), at(0, axle, .52)], .06, WHEELS);
  // The far side, the seat with its buttoned back, the hood folded behind it, then the near side and the dashboard.
  side(-half, trace('M1.7 .72 L1.72 .84 L.9 .92 C.76 1.16 .7 1.3 .5 1.34 L-.1 1.36 L-.22 .78 Z', 5), { fill: dark(BODY, .35) }); poly([[-half, .1, .98], [half, .1, .98], [half, .78, .98], [-half, .78, .98]], { fill: dark(SEAT, .15) }); poly([[-half, .1, .98], [half, .1, .98], [half, -.08, 1.52], [-half, -.08, 1.52]], { fill: SEAT }); if (k > 26) for (const u of [-.28, 0, .28]) line([[u, .08, 1], [u, -.07, 1.5]], { sw: .6, op: .6 });
  // The hood lies folded: a thick roll of leather over the back, with the edges of its folds.
  const fold = [[-.06, 1.5], [-.1, 1.62], [-.3, 1.64], [-.56, 1.52], [-.62, 1.4], [-.46, 1.32], [-.14, 1.36]], roll = m => fold.map(([v, z]) => [m * (half + .05), v, z]); poly(roll(-1), { fill: BLACK }); for (let i = 0; i < 4; i++) poly([roll(-1)[i], roll(1)[i], roll(1)[i + 1], roll(-1)[i + 1]], { fill: [ '#2b262d', '#3a343c', '#322d35', '#242027'][i] }); poly(roll(1), { fill: '#1b181e' }); for (const d of [.05, .1]) line([[half + .054, -.12, 1.6 - d], [half + .054, -.3, 1.62 - d], [half + .054, -.55, 1.5 - d]], { sw: .7, stroke: '#55505c' });
  poly([[-half, .78, .98], [half, .78, .98], [half, .84, .74], [-half, .84, .74]], { fill: dark(SEAT, .3) }); poly([[-half, .84, .74], [half, .84, .74], [half, 1.6, .72], [-half, 1.6, .72]], { fill: '#4a3a30' });
  side(half, trace('M1.66 .62 L1.72 .84 L.98 .9 C.8 1.12 .74 1.28 .52 1.33 L-.12 1.36 C-.24 1.1 -.26 .9 -.2 .74 C.2 .6 1.2 .6 1.66 .62 Z', 5), { fill: s.down([0, pale(BODY, .22)], [.6, BODY], [1, dark(BODY, .3)]), sw: 1.2 }); line([[half + .004, 1.6, .7], [half + .004, .1, .7], [half + .004, -.16, .84]], { stroke: WHEELS, sw: Math.max(.7, w(.014)) }); poly([[-half, 1.66, .7], [half, 1.66, .7], [half, 1.86, 1.2], [-half, 1.86, 1.2]], { fill: '#2b2529' });
  wheel(T, track, 0, .56, 14, WHEELS); wheel(T, track, axle, .44, 12, WHEELS); for (const m of [-1, 1]) if (m > 0) lamp(s, at(half + .08, 1.5, .98), k * .8, night); const [far, near] = pair.map(du => (u, v, z) => at(u + du, v + ahead, z));
  horse(s, far, w, '#8f4f2a', '#3a1f14', tube, null); tube([[0, 1.6, .56], [0, ahead + HORSE - .4, .84], [0, ahead + HORSE + .8, 1.12]].map(p => at(...p)), .05, WHEELS); horse(s, near, w, '#96562e', '#3a1f14', tube, null); for (const du of pair) line([[du + .36, 1.66, .62], [du + .37, ahead + HORSE + .42, 1.14]], { sw: w(.03), stroke: LEATHER });
  reins(T, pair.map(du => [du, ahead]), [1.86, 1.2]); return { lamp: s.project(at(half + .08, 1.5, 1.06)), k, foot: s.project(at(.5, 2, 0)) };
}
