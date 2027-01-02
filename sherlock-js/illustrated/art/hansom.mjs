// The hansom cab, its horse and its driver, seen from the street. Everything is
// built in metres on the axis of the carriage: `at(u, v, z)` is u to its right,
// v forwards from the axle, z up from the road.
import { INK, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';
import { lanterns } from './gloom.mjs';
import { NOW, hue } from './light.mjs';
import { Figure } from './figure.mjs';
import { DRIVER } from './bodies.mjs';

const BRASS = '#c79a3f', BLACK = '#201d24', LEATHER = '#3a2320', IRON = '#2a272c';
export const LIVERY = { 30: { panel: '#2c4f3a', coat: '#7a4a28', mane: '#1f1512', driver: 31 }, 33: { panel: '#6d2430', coat: '#a9a49c', mane: '#4a474c', driver: 34 } };
export const HORSE = 2.45; const R = .7, TRACK = .72, HALF = .56, ROOF = 2.3;

/** Joins round limbs into one body: a single ink outline around all of them. Each
 *  limb is a row of [point, half width] in the world. */
export function flesh(s, limbs, color, { line = 1.1 } = {}) {
  const shapes = limbs.map(l => outline(l.map(([p, w]) => [...s.project(p), w * s.scale(p)])));
  for (const q of shapes) s.poly2(q, { fill: INK, stroke: INK, sw: line * 2, join: 'round' });
  for (const q of shapes) s.poly2(q, { fill: color, stroke: color, sw: .3 });
  return shapes;
}
/** What a row of circles covers when the space between each two is filled in. */
function outline(circles) {
  // A smooth curve through the circles, so that no joint shows a corner.
  const pts = [], g = i => circles[Math.max(0, Math.min(circles.length - 1, i))];
  for (let i = 0; i + 1 < circles.length; i++) for (let k = 0; k < 6; k++) { const t = k / 6; pts.push(g(i).map((v, j) => { const a = g(i - 1)[j], b = g(i + 1)[j], c = g(i + 2)[j]; return v + (b - a) * t / 2 + (2 * a - 5 * v + 4 * b - c) * t * t / 2 + (3 * v - a - 3 * b + c) * t * t * t / 2; })); } pts.push(circles.at(-1));
  const side = m => pts.map(([x, y, w], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [x - dy / l * w * m, y + dx / l * w * m]; });
  const cap = ([x, y, w], from) => { const t = Math.atan2(from[1] - y, from[0] - x) * 180 / Math.PI; return arc(x, y, w, w, t, t - 180, 16).slice(1, -1); };
  const a = side(1), b = side(-1); return [...a, ...cap(pts.at(-1), a.at(-1)), ...b.reverse(), ...cap(pts[0], b.at(-1))];
}

export function hansom(s, [x, y], heading, id, night) {
  const t = heading * Math.PI / 180, F = [Math.cos(t), Math.sin(t), 0], U = [Math.sin(t), -Math.cos(t), 0], { panel, coat, mane, driver } = LIVERY[id];
  const at = (u, v, z) => [x + U[0] * u + F[0] * v, y + U[1] * u + F[1] * v, z], px = p => s.project(p), k = s.scale(at(0, 0, 1)), w = m => Math.max(.7, m * k);
  const tube = (list, width, color) => s.line(list, { sw: w(width) + 1.6 }).line(list, { sw: w(width), stroke: color });
  // Shadow of the whole turn-out.
  s.poly([[-.85, -.9], [.85, -.9], [.8, 1.2], [.42, 1.6], [.42, HORSE + 1], [-.42, HORSE + 1], [-.42, 1.6], [-.8, 1.2]].map(([u, v]) => at(u + .08, v - .05, .005)), { fill: '#0c0a10', op: .42, filter: s.soft(2.5) });

  driverOn(s, at, driver, k, false);
  wheel(s, at, -TRACK, w); springs(s, at, w, tube);
  body(s, at, w, panel, night);
  wheel(s, at, TRACK, w); guard(s, at);
  lamp(s, at(HALF + .1, .34, 1.42), k, night);
  { const draw = () => { horse(s, at, w, coat, mane, tube); reins(s, at, w); }; s.unnamed ? s.unnamed(draw) : draw(); } // Who looks at the cab goes to the cab, not to the horse.
  return { lamp: px(at(HALF + .1, .34, 1.52)), k, foot: px(at(.5, 1.2, 0)) };
}

function wheel(s, at, u, w) {
  const c = r => ring(0, 0, r, r, 40).map(([a, b]) => at(u, a, R + b)), rim = (r1, r2, fill) => s.path(circle(s, c(r1)) + circle(s, c(r2)), { fill, stroke: INK, sw: 1, 'fill-rule': 'evenodd' });
  const spoke = []; for (let i = 0; i < 14; i++) { const a = (i + .5) * Math.PI / 7, q = r => at(u, Math.cos(a) * r, R + Math.sin(a) * r); spoke.push([q(.08), q(R - .06)]); }
  for (const l of spoke) s.line(l, { sw: w(.045) + 1.4 }); for (const l of spoke) s.line(l, { sw: w(.045), stroke: '#8e2f2a' });
  rim(R - .035, R - .095, '#8e2f2a'); rim(R, R - .035, '#77757c'); s.poly(c(.1), { fill: '#8e2f2a', stroke: INK, sw: 1 }); s.poly(ring(0, 0, .055, .055, 16).map(([a, b]) => at(u + Math.sign(u) * .07, a, R + b)), { fill: BRASS, stroke: INK, sw: .8 });
}
const circle = (s, points) => 'M' + points.map(p => s.project(p).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';

function springs(s, at, w, tube) {
  tube([at(-TRACK, 0, R), at(TRACK, 0, R)], .05, IRON);
  // The shafts run from under the body to the collar of the horse.
  tube([[-.5, -.4, .62], [-.5, .7, .74], [-.42, 1.5, 1.02], [-.36, HORSE + .55, 1.16]].map(p => at(...p)), .055, '#5a3320');
}

/** One mudguard over each wheel, curved and thin. */
function guard(s, at) {
  const a = arc(0, 0, R + .09, R + .09, 20, 158, 14); s.poly([...a.map(([v, z]) => at(TRACK - .1, v, R + z)), ...a.reverse().map(([v, z]) => at(TRACK + .1, v, R + z))], { fill: BLACK, stroke: INK, sw: 1 });
}

function body(s, at, w, panel, night) {
  const side = u => p => at(u, p[0], p[1]), rail = 1.22, shiny = s.down([0, pale(BLACK, .16)], [.5, BLACK], [1, dark(BLACK, .4)]);
  // Inside: the far wall, the buttoned back, the seat. The front above the doors is open.
  const mouth = [at(-HALF, .44, rail - .12), at(HALF, .44, rail - .12), at(HALF, .55, ROOF), at(-HALF, .55, ROOF)];
  s.poly([at(-HALF, -.52, .9), at(-HALF, .5, .9), at(-HALF, .5, ROOF - .05), at(-HALF, -.6, ROOF - .05)], { fill: '#4a1c1e', stroke: INK, sw: .8 });
  // The balloon of who sits inside comes out of here (../balloons.mjs).
  s.group({ 'data-seat': 'front' }, () => s.clip2(mouth.map(p => s.project(p)), () => {
    s.poly([at(-HALF, -.5, .8), at(HALF, -.5, .8), at(HALF, -.58, ROOF), at(-HALF, -.58, ROOF)], { fill: '#6a2526', stroke: INK, sw: 1 });
    const quilt = []; for (let i = -5; i < 6; i++) for (const m of [-1, 1]) quilt.push([[i * .14 - .5 * m, .8], [i * .14 + .9 * m, 2.3]]); for (const [a, b] of quilt) s.line([at(a[0], -.49, a[1]), at(b[0], -.56, b[1])], { sw: .6, op: .6 });
    s.poly([at(-HALF, -.6, ROOF - .06), at(HALF, -.6, ROOF - .06), at(HALF, .6, ROOF - .06), at(-HALF, .6, ROOF - .06)], { fill: '#2a1416' });
    s.poly([at(-HALF, .5, ROOF), at(HALF, .5, ROOF), at(HALF, .5, 1.98), at(-HALF, .5, 2.08)], { fill: '#0b080c', op: .45 });
  }));
  // The two half doors, leaning back from the footboard, and the dashboard in front.
  s.poly([at(-HALF, .82, .52), at(HALF, .82, .52), at(HALF, 1.12, .54), at(-HALF, 1.12, .54)], { fill: LEATHER, stroke: INK });
  for (const [a, b] of [[-HALF, 0], [0, HALF]]) {
    s.poly([at(a, .82, .54), at(b, .82, .54), at(b, .46, rail), at(a, .46, rail)], { fill: shiny, stroke: INK, sw: 1.1 });
    s.poly([at(a + .06, .78, .62), at(b - .06, .78, .62), at(b - .06, .52, rail - .1), at(a + .06, .52, rail - .1)], { fill: panel, stroke: INK, sw: .8 });
  }
  s.line([at(-HALF, .46, rail), at(HALF, .46, rail)], { sw: w(.05) + 1.2 }).line([at(-HALF, .46, rail), at(HALF, .46, rail)], { sw: w(.05), stroke: '#4a2b22' });
  s.poly([at(-.5, 1.1, .52), at(.5, 1.1, .52), at(.5, 1.22, .92), at(-.5, 1.22, .92)], { fill: '#2b2529', stroke: INK, sw: 1.1 }); s.line([at(-.46, 1.13, .6), at(.46, 1.13, .6)], { stroke: '#7d7a88', sw: .7, op: .7 });
  // Near side: one curved panel, with its window.
  const wall = trace(`M.82 .52 L.46 ${rail} L.5 ${ROOF - .04} L-.62 ${ROOF - .04} C-.66 1.7 -.66 1.3 -.56 1.02 C-.5 .8 -.3 .62 0 .56 Z`, 8); s.poly(wall.map(side(HALF)), { fill: shiny, stroke: INK, sw: 1.3 });
  const low = trace('M.72 .6 L.42 1.16 L-.56 1.16 C-.5 .86 -.3 .68 0 .62 Z', 8); s.poly(low.map(side(HALF + .004)), { fill: panel, stroke: INK, sw: .9 }); s.line([[.44, 1.22], [-.6, 1.22]].map(side(HALF + .006)), { stroke: BRASS, sw: Math.max(.8, w(.014)) });
  const glass = trace('M.34 1.36 L.36 2.06 C.36 2.12 .32 2.14 .26 2.14 L-.32 2.14 C-.38 2.14 -.4 2.1 -.4 2.04 L-.4 1.36 Z', 5); s.poly(glass.map(side(HALF + .006)), { fill: hue('#6d7a80', '#1a2450'), stroke: '#6b4a34', sw: Math.max(1.4, w(.04)) }); s.poly([[.1, 1.38], [.3, 1.38], [-.02, 2.12], [-.2, 2.12]].map(side(HALF + .008)), { fill: '#e9e2c8', op: NOW.key === 'night' ? .1 : .35 });
  // Roof, its front edge and the guide the reins run through.
  s.poly([at(-HALF - .05, .6, ROOF), at(HALF + .05, .6, ROOF), at(HALF + .05, -.66, ROOF), at(-HALF - .05, -.66, ROOF)], { fill: '#3b3840', stroke: INK });
  s.poly([at(HALF + .05, .6, ROOF), at(HALF + .05, -.66, ROOF), at(HALF + .05, -.66, ROOF - .07), at(HALF + .05, .6, ROOF - .07)], { fill: BLACK, stroke: INK }); s.poly([at(-HALF - .05, .6, ROOF), at(HALF + .05, .6, ROOF), at(HALF + .05, .6, ROOF - .1), at(-HALF - .05, .6, ROOF - .1)], { fill: '#2f2c34', stroke: INK });
  s.line([at(-.12, .56, ROOF), at(-.12, .56, ROOF + .13), at(.12, .56, ROOF + .13), at(.12, .56, ROOF)], { sw: w(.03) + 1 }).line([at(-.12, .56, ROOF), at(-.12, .56, ROOF + .13), at(.12, .56, ROOF + .13), at(.12, .56, ROOF)], { sw: w(.03), stroke: BRASS });
}

/** The driver sits behind the roof, over the back of the carriage. */
function driverOn(s, at, id, k) {
  const p = at(0, -.86, 1.8), [X, Y] = s.project(p), q = s.scale(p) / 100, f = new Figure(s.id('d'));
  s.poly([at(-.34, -.7, 1.3), at(.34, -.7, 1.3), at(.34, -.7, 2.16), at(-.34, -.7, 2.16)], { fill: BLACK, stroke: INK });
  DRIVER[id](f); s.group({ 'data-driver': id }, () => s.raw(`<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) scale(${q.toFixed(4)})">${f.svg()}</g>`));
}

export function lamp(s, p, k, night) {
  const [X, Y] = s.project(p), q = (a, b) => [X + a * k, Y - b * k];
  s.poly2([q(-.05, -.14), q(.05, -.14), q(.03, 0), q(-.03, 0)], { fill: BRASS, stroke: INK, sw: .8 }).poly2([q(-.08, 0), q(.08, 0), q(.09, .2), q(-.09, .2)], { fill: night ? '#fff0b8' : '#dcd9c4', stroke: INK, sw: 1.1 }).poly2([q(-.1, .2), q(.1, .2), q(.05, .28), q(-.05, .28)], { fill: BLACK, stroke: INK, sw: .9 }).poly2(ring(...q(0, .31), .03 * k, .035 * k, 8), { fill: BRASS, stroke: INK, sw: .7 });
}

/** The horse. `shaft`: the near one, from the carriage to the collar; null for a horse that pulls beside another, at a pole. */
export function horse(s, at, w, coat, mane, tube, shaft = [[.5, -.4, .62], [.52, .7, .74], [.46, 1.5, 1.02], [.42, HORSE + .1, 1.13], [.38, HORSE + .6, 1.17]]) {
  const H = HORSE, k = s.scale(at(0, HORSE, 1.4)), h = (u, v, z) => at(u, H + v, z), shade = dark(coat, .3), hoof = '#1c1719';
  const leg = (u, joints, color) => { const q = joints.map(([v, z, r]) => [h(u, v, z), r]); flesh(s, [q], color); const [v, z] = joints.at(-1); s.loft([[z, .062], [.0, .078]].map(([b, r]) => ring(v + .02, b, r, 0, 10).map(([a], i) => h(u + Math.sin(i / 10 * 2 * Math.PI) * r, v + .02 + Math.cos(i / 10 * 2 * Math.PI) * r * 1.2, b))), hoof, { line: .8, gap: 9 }); };
  const fore = (d = 0) => [[.5, 1.15, .15], [.5, .92, .1], [.53 + d, .56, .066], [.52 + d, .34, .046], [.51 + d, .16, .056], [.56 + d, .08, .05]], hind = (d = 0) => [[-.66, 1.15, .24], [-.6, .86, .15], [-.82 + d, .6, .078], [-.8 + d, .36, .05], [-.78 + d, .17, .058], [-.72 + d, .08, .05]];
  // The far legs, in shade; the tail; then the body, neck and head as one.
  leg(-.17, hind(.1), shade); leg(-.16, fore(-.05), shade);
  flesh(s, [[[h(0, -.98, 1.4), .06], [h(.02, -1.1, 1.05), .1], [h(.02, -1.1, .62), .05]]], mane);
  leg(.17, hind(), coat);
  const trunk = [[h(0, -.72, 1.25), .3], [h(0, -.36, 1.2), .33], [h(0, .08, 1.17), .335], [h(0, .46, 1.21), .31]], neck = [[h(0, .6, 1.4), .235], [h(0, .78, 1.62), .175], [h(0, .95, 1.83), .13], [h(0, 1.06, 1.96), .108]], head = [[h(0, 1.06, 1.95), .118], [h(0, 1.17, 1.83), .118], [h(0, 1.32, 1.64), .082], [h(0, 1.4, 1.53), .07], [h(0, 1.44, 1.47), .066]];
  const [body] = flesh(s, [trunk], coat, { line: 1.3 });
  // Shade under the belly and behind the shoulder, hatched like everything else.
  const strokes = (list, op = .5) => { for (const l of list) s.line(l.map(p => h(...p)), { sw: .8, op }); };
  s.clip2(body, () => s.poly([[.3, -1.05, .8], [.3, .8, .8], [.36, .6, 1.02], [.36, -.2, 1.0], [.36, -.8, 1.08]].map(p => h(...p)), { fill: '#140c12', op: .3 }));
  const belly = []; for (let v = -.6; v < .5; v += .07) belly.push([[.34, v, 1.12], [.24, v + .04, .92]]); strokes(belly, .45);
  strokes([[[.3, -.5, 1.42], [.35, -.56, 1.2], [.28, -.46, 1.0]], [[.27, .34, 1.42], [.33, .3, 1.2], [.28, .4, 1.0]], [[.12, .6, 1.3], [.1, .7, 1.12], [.02, .72, 1.0]]], .7);
  leg(.16, fore(), coat);
  // The collar sits on the shoulders; the neck comes out of it towards us.
  const hoop = (a, b, n = 30) => ring(0, 0, a, b, n).map(([u, z]) => h(u, .56 - z * .5, 1.3 + z)), hames = hoop(.25, .37), pad = hoop(.215, .335);
  s.path(circle(s, hames), { stroke: INK, sw: w(.085) + 2 }).path(circle(s, hames), { stroke: BRASS, sw: w(.085) }).path(circle(s, pad), { stroke: INK, sw: w(.085) + 1.6, fill: coat }).path(circle(s, pad), { stroke: '#4a2a20', sw: w(.085) });
  const ear = u => s.poly2([h(u - .04, 1.03, 2.03), h(u - .01, 1.05, 2.2), h(u + .012, 1.05, 2.2), h(u + .045, 1.02, 2.02)].map(p => s.project(p)), { fill: coat, stroke: INK, sw: 1 });
  // A hogged mane: short, along the crest, seen over the neck.
  const crest = [[.36, 1.62], [.5, 1.74], [.66, 1.88], [.82, 2.02], [.96, 2.12], [1.05, 2.12]], hair = crest.flatMap(([v, z], i) => i ? [[0, (v + crest[i - 1][0]) / 2 - .02, (z + crest[i - 1][1]) / 2 + .055], [0, v, z + .01]] : [[0, v, z]]);
  s.poly([...hair, [0, 1.06, 1.9], [0, .7, 1.55], [0, .5, 1.45]].map(p => h(...p)), { fill: mane, stroke: INK, sw: 1 });
  ear(-.07); flesh(s, [neck, head], coat, { line: 1.2 }); ear(.07);
  // Where the neck joins the chest there is no edge.
  s.clip2(pad.map(p => s.project(p)), () => s.poly2(ring(...s.project(h(.0, .62, 1.3)), .235 * k, .2 * k), { fill: coat, filter: s.soft(1.5) }));
  strokes([[[.14, .62, 1.62], [.2, .66, 1.42], [.12, .72, 1.2]], [[.06, .82, 1.62], [.05, .8, 1.44], [0, .76, 1.28]]], .55);
  // Face: blaze, blinkers, bridle, nostrils.
  const f = (u, v, z) => h(u, v, z); s.poly([f(-.03, 1.22, 1.9), f(.035, 1.22, 1.9), f(.03, 1.42, 1.62), f(0, 1.5, 1.54), f(-.03, 1.42, 1.62)], { fill: '#efe6d2', stroke: INK, sw: .7 });
  s.poly(ring(1.19, 1.86, .035, .022, 10).map(([v, z]) => f(.112, v, z)), { fill: '#120d0f', stroke: INK, sw: .6 });
  for (const m of [-1, 1]) { s.poly(ring(1.46, 1.5, .02, .028, 8).map(([v, z]) => f(m * .05, v + .04, z)), { fill: INK }); s.poly([f(m * .1, 1.13, 1.92), f(m * .17, 1.25, 1.9), f(m * .16, 1.3, 1.76), f(m * .105, 1.2, 1.74)], { fill: BLACK, stroke: INK, sw: .9 }); }
  for (const l of [[[-.115, 1.1, 1.92], [0, 1.18, 1.97], [.115, 1.1, 1.92]], [[-.095, 1.35, 1.66], [0, 1.45, 1.68], [.095, 1.35, 1.66]], [[.12, 1.04, 1.98], [.12, 1.2, 1.76], [.095, 1.38, 1.55]]]) s.line(l.map(p => f(...p)), { sw: w(.024), stroke: '#2a1a14' });
  s.poly(ring(0, 0, .03, .03, 10).map(([a, b]) => f(.1, 1.39 + a, 1.55 + b)), { fill: BRASS, stroke: INK, sw: .8 });
  // The forelock, between the ears.
  s.poly([[-.05, 1.05, 2.07], [0, 1.05, 2.1], [.05, 1.05, 2.07], [.035, 1.17, 1.96], [.01, 1.24, 1.86], [-.02, 1.17, 1.95]].map(p => f(...p)), { fill: mane, stroke: INK, sw: .8 });
  // Saddle and girth, breeching, near shaft.
  const over = (v, z0) => arc(0, 1.2, .36, .37, -20, 100, 12).map(([u, z]) => h(u, v, z)); s.line(over(.06), { sw: w(.1) + 1.6 }).line(over(.06), { sw: w(.1), stroke: '#3a2320' }); s.line([h(.34, .06, 1.08), h(.24, .06, .9)], { sw: w(.05), stroke: '#3a2320' });
  s.line([h(.33, -.94, 1.12), h(.36, -.5, 1.12), h(.37, -.1, 1.14)], { sw: w(.05) + 1.2 }).line([h(.33, -.94, 1.12), h(.36, -.5, 1.12), h(.37, -.1, 1.14)], { sw: w(.05), stroke: '#3a2320' }).line([h(.1, -.62, 1.55), h(.32, -.66, 1.34), h(.35, -.7, 1.12)], { sw: w(.03), stroke: '#3a2320' });
  if (shaft) { tube(shaft.map(p => at(...p)), .055, '#5a3320'); s.line([at(.42, HORSE + .02, 1.24), at(.44, HORSE + .02, 1.02)], { sw: w(.05), stroke: '#2a1a14' }); }
}

function reins(s, at, w) {
  const bit = m => at(m * .1, HORSE + 1.39, 1.55), dip = (a, b, sag, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return a.map((v, j) => v + (b[j] - v) * t - (j === 2 ? Math.sin(t * Math.PI) * sag : 0)); });
  for (const m of [-1, 1]) { const back = at(m * .2, HORSE + .06, 1.6); s.line([...dip(bit(m), back, .02), ...dip(back, at(m * .05, .56, ROOF + .09), .1), at(m * .05, -.5, ROOF + .12)], { sw: Math.max(1, w(.018)), stroke: '#2a1a14' }); }
}

/** The places where cabs stop in a street, each drawn for either cab and hidden until
 *  the game sends one there: the first to come takes the front, the other waits behind. */
export function cabs(s, slots, night, after) {
  const seen = [];
  for (const slot of ['back', 'front']) { for (const id of [30, 33]) s.group({ 'data-cab': id, 'data-slot': slot, display: 'none' }, () => seen.push({ id, slot, ...hansom(s, slots[slot].at, slots[slot].heading, id, night) })); after?.(slot); }
  return seen;
}
/** Inside the light map, and again over it: what the lamps of each cab light up. */
export function cabLights(s, seen, over) {
  if (NOW.gloom) { if (!over) for (const cab of seen) lanterns(s, cab); return; }
  for (const { id, slot, lamp: p, foot, k } of seen) s.group({ 'data-cab': id, 'data-slot': slot, display: 'none' }, () => {
    if (over) { s.pool(p, k * .9, k * .9, '#ffdf9a', .7); s.pool(p, k * .24, k * .24, '#fffbe2', .95); } else { s.pool(p, k * 2.4, k * 2, '#ffd28a', .95); s.pool(foot, k * 2.6, k * .8, '#ffcf8a', .8); }
  });
}
