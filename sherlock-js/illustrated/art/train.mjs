// Steam trains, built in metres along their own axis: at(u, v, z) is u to the
// right of the driver, v forwards from the front buffers (so mostly negative) and z
// up from the rails. The front of the engine always looks at the eye.
import { INK, Scene, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';

const BRASS = '#d0a444', BLACK = '#211f24', TEAK = '#8a4a22', IRON = '#4a484e';

/** x: the middle of the track; y: where the front buffers stop; z: the rails.
 *  side: 1 if the eye sees the right flank, -1 if it sees the left one. */
function frame(s, { x, y, z, side }) {
  const at = (u, v, h) => [x - u, y - v, z + h], w = (v, m, u = 1.2) => Math.max(.6, m * s.scale(at(side * u, v, 1.5)));
  // The flank as a surface that can be written on: a runs so that letters read well.
  const flank = u => { const p = s.plane(at(side * u, 0, 0), [0, -side, 0]); return { p, map: list => list.map(([v, h]) => [v * side, h]) }; };
  const nose = v => s.plane(at(0, v, 0), [1, 0, 0]);
  return { s, at, w, side, flank, nose };
}
/** A shape cut out of plate and laid on the flank. */
const plate = (F, u, list, style) => { const { p, map } = F.flank(u); p.poly(map(list), { stroke: INK, sw: 1.1, ...style }); return p; };
const lined = (F, u, list, style) => { const { p, map } = F.flank(u); p.lines(list.map(map), style); };

function drum(F, v0, v1, r, h, color, options) { F.s.loft([v0, v1].map(v => ring(0, 0, r, r, 28).map(([a, b]) => F.at(a, v, h + b))), color, { gap: .05, crease: .4, light: [-.5 * F.side, -.4, .75], ...options }); }
function hoop(F, v, r, h, style) { // The near half of a band round the boiler.
  const list = arc(0, 0, r, r, -60, 100, 18).map(([a, b]) => F.at(F.side * a, v, h + b)); F.s.line(list, style);
}
function wheel(F, v, r, u, spokes, color, { crank } = {}) {
  const { s, at, side, w } = F, c = q => ring(0, 0, q, q, 44).map(([a, b]) => at(side * u, v + a, r + b)), d = q => Scene.d(s.cut(c(q), true), true);
  s.path(d(r) + d(r - .07), { fill: '#8d8b92', stroke: INK, sw: 1, 'fill-rule': 'evenodd' }); s.path(d(r - .07) + d(r - .15), { fill: color, stroke: INK, sw: .9, 'fill-rule': 'evenodd' });
  const l = []; for (let i = 0; i < spokes; i++) { const t = (i + .5) / spokes * Math.PI * 2, q = m => at(side * u, v + Math.cos(t) * m, r + Math.sin(t) * m); l.push([q(.12), q(r - .14)]); }
  for (const k of l) s.line(k, { sw: w(v, .055) + 1.2 }); for (const k of l) s.line(k, { sw: w(v, .055), stroke: color }); s.poly(c(.15), { fill: color, stroke: INK, sw: 1 }); s.poly(c(.07), { fill: '#8d8b92', stroke: INK, sw: .8 });
}
const rod = (F, u, a, b, t = .09) => { const l = [a, b].map(([v, h]) => F.at(F.side * u, v, h)), k = F.w((a[0] + b[0]) / 2, t); F.s.line(l, { sw: k + 1.6 }).line(l, { sw: k, stroke: '#b9b8bf' }); };

/** The buffer beam with its buffers, the coupling and the lamps; the smokebox door above. */
function face(F, { beam, r, h, box, low = .98 }) {
  const { s, at, nose } = F, p = nose(-.42);
  p.rect(-1.22, low - .16, 2.44, .42, { fill: beam, stroke: INK, sw: 1.4 }).rect(-1.16, low - .1, 2.32, .3, { stroke: '#f0dfb0', sw: 1.3 });
  // Guard irons, and the shadow under the engine.
  for (const m of [-1, 1]) p.poly([[m * .74, low - .16], [m * .84, low - .16], [m * .8, .12], [m * .74, .12]], { fill: BLACK, stroke: INK, sw: .9 });
  // Smokebox: ring, door, hinges, handles.
  const q = nose(box); q.poly(ring(0, h, r, r, 40), { fill: BLACK, stroke: INK, sw: 1.4 }); q.poly(ring(0, h, r * .78, r * .78, 36), { fill: '#2f2d34', stroke: INK, sw: 1.2 }).poly(arc(0, h, r * .7, r * .7, 105, 200, 12).concat(arc(0, h, r * .6, r * .6, 200, 105, 12)), { fill: '#8b8f9c', op: .5 });
  q.poly([...arc(0, h, r, r, 190, 350, 24), ...arc(0, h - .08 * r, r * .98, r * .6, 350, 190, 24)], { fill: '#08070a', op: .4 }); for (const y of [-.3, .3]) q.rect(-r * .74, h + y * r - .03, r * .9, .06, { fill: '#45424b', stroke: INK, sw: .9 }); q.line([[0, h], [.02, h - r * .42]], { sw: F.w(box, .05) }).line([[0, h], [.24 * r, h + .1]], { sw: F.w(box, .05), stroke: '#c9c7cd' }).poly(ring(0, h, .055, .055, 12), { fill: '#c9c7cd', stroke: INK });
  for (const m of [-1, 1]) { s.loft([-.42, -.08].map(v => ring(m * .86, low + .05, .1, .1, 16).map(([a, b]) => at(-a, v, b))), '#3a3840', { gap: .05 }); s.loft([-.08, 0].map(v => ring(m * .86, low + .05, .22, .22, 22).map(([a, b]) => at(-a, v, b))), '#7d7b83', { gap: .05 }); }
  const c = nose(-.34); c.line([[0, low + .1], [.03, low - .1], [-.02, low - .3]], { sw: F.w(0, .055) }); for (let i = 0; i < 4; i++) c.poly(ring(i % 2 ? .015 : -.015, low - .04 - i * .11, .03, .07, 12), { stroke: '#8d8b92', sw: F.w(0, .025) });
}
function lampAt(F, u, v, h, night, color) {
  const [x, y] = F.s.project(F.at(u, v, h)), k = F.s.scale(F.at(u, v, h)), q = (a, b) => [x + a * k, y - b * k]; F.s.poly2([q(-.1, 0), q(.1, 0), q(.1, .24), q(-.1, .24)], { fill: '#e9e2d0', stroke: INK, sw: 1.1 }).poly2([q(-.07, .24), q(.07, .24), q(.05, .33), q(-.05, .33)], { fill: '#cfc8b6', stroke: INK, sw: .9 }).line2(arc(x, y - .33 * k, .07 * k, .09 * k, 180, 360, 8), { sw: 1.4 }).poly2(ring(...q(0, .12), .075 * k, .075 * k, 16), { fill: color ?? (night ? '#fff3bf' : '#c9c39c'), stroke: INK, sw: 1 });
  return [x, y - .12 * k];
}
/** White steam: soft clouds, denser near where it comes out. */
export function steam(s, list, night, op = 1) {
  const f = s.soft(9), g = s.soft(3); s.group({ op }, () => {
    for (const [x, y, r] of list) s.raw(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="${night ? '#a7b0d8' : '#fbf3e0'}" opacity=".5" filter="${f}"/>`);
    for (const [x, y, r] of list) s.raw(`<circle cx="${(x - r * .15).toFixed(0)}" cy="${(y - r * .2).toFixed(0)}" r="${(r * .62).toFixed(0)}" fill="${night ? '#c4cbea' : '#fffaf0'}" opacity=".42" filter="${g}"/>`);
  });
}

/** Metropolitan Railway, class A: condensing tank engine of 1864, for the tunnels. */
export function metropolitan(s, place, night) {
  const F = frame(s, place), { at, side, w } = F, RED = '#7a2c22', LINE = '#e0b64c', H = 2.02;
  // Bunker and weatherboard, then the boiler with its dome and the tank along it.
  s.loft([-9.4, -7.9].map(v => [[-1.2, 1.1], [1.2, 1.1], [1.2, 2.35], [-1.2, 2.35]].map(([a, b]) => at(a, v, b))), RED, { gap: .06 });
  s.loft([-7.2, -7.12].map(v => [[-1.18, 1.1], [1.18, 1.1], [1.18, 3.1], [.9, 3.32], [-.9, 3.32], [-1.18, 3.1]].map(([a, b]) => at(a, v, b))), RED, { gap: .06 }); for (const m of [-1, 1]) F.nose(-7.1).poly(ring(m * .72, 2.86, .22, .22, 20), { fill: night ? '#3b3226' : '#a9b2a8', stroke: LINE, sw: 2.4 });
  drum(F, -7.1, -1.75, .64, H, RED); for (const v of [-6.4, -5.1, -3.8, -2.5]) { hoop(F, v, .645, H, { sw: w(v, .06) + 1.2 }); hoop(F, v, .645, H, { sw: w(v, .04), stroke: LINE }); }
  s.turned([[.42, .5], [.36, .62], [.33, .9], [.3, 1.1], [.2, 1.26], [0, 1.33]], at(0, -4.4, H), BRASS, { shine: .5 }); s.turned([[.13, .55], [.12, .95], [.16, 1], [.16, 1.05], [0, 1.1]], at(0, -6.5, H), BRASS, { shine: .5 });
  s.loft([-7.1, -3.6].map(v => [[side * .5, 1.2], [side * 1.22, 1.2], [side * 1.22, 2.12], [side * 1.16, 2.18], [side * .5, 2.18]].map(([a, b]) => at(a, v, b))), RED, { gap: .06 });
  const panel = (v0, v1, z0, z1) => [[v0, z0], [v1, z0], [v1, z1], [v0, z1], [v0, z0]]; lined(F, 1.225, [panel(-6.95, -3.75, 1.32, 2.04)], { stroke: LINE, sw: 2.2, op: 1 }); lined(F, 1.225, [panel(-7.02, -3.68, 1.26, 2.1)], { sw: 1, op: .8 });
  // The condensing pipe, from the cylinders back to the tank.
  const pipe = [[-1.9, 1.5], [-2.2, 2.28], [-2.8, 2.36], [-3.7, 2.1]].map(([v, h]) => at(side * .82, v, h)); s.line(pipe, { sw: w(-2.6, .2) + 2 }).line(pipe, { sw: w(-2.6, .2), stroke: dark(RED, .1) }).line(pipe, { sw: w(-2.6, .04), stroke: '#c98a70', op: .8 });
  // Frames, running plate, wheels.
  plate(F, .9, [[-9.3, .62], [-.45, .62], [-.45, 1.12], [-9.3, 1.12]], { fill: '#4a201b' });
  wheel(F, -7.9, .87, .98, 14, RED); wheel(F, -5.2, .87, .98, 14, RED); wheel(F, -2.6, .46, .98, 8, RED); wheel(F, -1.4, .46, .98, 8, RED);
  s.box([Math.min(at(side * 1.26, 0, 0)[0], at(side * .8, 0, 0)[0]), at(0, -.42, 0)[1], at(0, 0, 1.12)[2]], [.46, 9, .07], '#3a3238', { hatch: false });
  for (const v of [-7.9, -5.2]) { const a = arc(v, .87, .98, .98, 28, 152, 14).map(([p, q]) => [p, Math.max(q, 1.18)]); plate(F, 1.2, a, { fill: RED }); lined(F, 1.205, [arc(v, .87, .9, .9, 34, 146, 12)], { stroke: LINE, sw: 1.8, op: 1 }); }
  rod(F, 1.1, [-7.9, .62], [-5.2, .62], .11); rod(F, 1.14, [-5.2, .62], [-2.5, 1.08], .09); drum2(F, 1.02, -2.4, -1.05, .27, 1.12, 1.24, RED, LINE);
  // Smokebox, chimney with its brass number, and the front.
  drum(F, -1.75, -.72, .7, H, BLACK); s.turned([[.3, .58], [.24, .72], [.2, .95], [.19, 1.75], [.25, 1.82], [.27, 1.95], [.21, 2.0]], at(0, -1.25, H), BLACK, { shine: .2 });
  s.turned([[.25, 1.8], [.27, 1.86], [.28, 1.96], [.22, 2.02]], at(0, -1.25, H), '#b8683a', { shine: .5 }); F.nose(-1.25).text('23', -.15, H + 1.2, .27, { fill: LINE, 'font-weight': 700 });
  face(F, { beam: '#b33a2c', r: .7, h: H, box: -.7 }); const lamps = [lampAt(F, -.72, -.4, 1.24, night), lampAt(F, .72, -.4, 1.24, night)];
  return { lamps, chimney: s.project(at(0, -1.25, H + 2.05)), cock: s.project(at(side * 1.1, -.6, .6)), k: s.scale(at(0, 0, 2)), end: -9.6 };
}
/** An outside cylinder: seen end on and along the flank, on a slope. */
function drum2(F, u, v0, v1, r, h0, h1, color, line) {
  F.s.loft([[v0, h1], [v1, h0]].map(([v, h]) => ring(F.side * u, h, r, r, 20).map(([a, b]) => F.at(a, v, b))), color, { gap: .05 }); const p = F.nose(v1 + .005), x = -F.side * u; p.poly(ring(x, h0, r * .8, r * .8, 20), { fill: '#6b6a72', stroke: INK }).poly(ring(x, h0, r * .3, r * .3, 14), { fill: '#a9a8b0', stroke: INK }).poly(ring(x, h0, r * .9, r * .9, 20), { stroke: line, sw: 1.4 });
}

/** Great Northern Railway: Patrick Stirling's eight-foot single of 1870, and its tender. */
export function single(s, place, night) {
  const F = frame(s, place), { at, side, w } = F, GREEN = '#5d8c43', EDGE = '#29482a', WHITE = '#efe9cf', FRAME = '#6b2a22', H = 2.16;
  // Tender, coal, and the cab in front of it.
  s.loft([-14.9, -10.4].map(v => [[-1.2, 1.25], [1.2, 1.25], [1.2, 2.3], [1.32, 2.48], [-1.32, 2.48], [-1.2, 2.3]].map(([a, b]) => at(a, v, b))), GREEN, { gap: .06 });
  { const c = []; for (let i = 0; i < 12; i++) c.push([-14.4 + i * .33, 2.5 + (i * 7 % 5) * .06]); plate(F, .8, [[-14.6, 2.46], ...c, [-10.6, 2.46]], { fill: '#1c1a1f' }); }
  const box = (v0, v1, z0, z1) => [[v0, z0], [v1, z0], [v1, z1], [v0, z1], [v0, z0]]; for (const [a, b] of [[-14.7, -12.75], [-12.6, -10.6]]) { lined(F, 1.205, [box(a, b, 1.4, 2.18)], { stroke: EDGE, sw: w(a, .07), op: 1 }); lined(F, 1.21, [box(a + .05, b - .05, 1.45, 2.13)], { stroke: WHITE, sw: 1.2, op: 1 }); }
  plate(F, 1.1, [[-14.9, .75], [-10.4, .75], [-10.4, 1.26], [-14.9, 1.26]], { fill: FRAME }); for (const v of [-14.1, -12.6, -11.1]) wheel(F, v, .62, 1.0, 12, GREEN);
  s.loft([-10, -8.4].map(v => [[-1.12, 1.3], [1.12, 1.3], [1.12, 3.02], ...arc(0, 3.02, 1.16, .36, 0, 180, 10), [-1.12, 3.02]].map(([a, b]) => at(a, v, b))), GREEN, { gap: .06 });
  plate(F, 1.125, [[-10, 2.95], [-9.45, 2.9], [-9.2, 2.6], [-9.35, 2.25], [-9.7, 2.1], [-10, 2.08]], { fill: '#1b1618' }); lined(F, 1.13, [box(-9.1, -8.5, 1.5, 2.85)], { stroke: WHITE, sw: 1.2, op: 1 }); for (const m of [-1, 1]) F.nose(-8.38).poly(ring(m * .78, 2.78, .2, .24, 18), { fill: night ? '#40372a' : '#aab3aa', stroke: BRASS, sw: 2.2 });
  // Boiler: no dome, only the polished cover of the safety valves.
  drum(F, -8.4, -1.95, .66, H, GREEN); for (const v of [-8, -6.7, -5.4, -4.1, -2.8]) { hoop(F, v, .665, H, { sw: w(v, .1), stroke: EDGE }); for (const d of [-.05, .05]) hoop(F, v + d, .667, H, { sw: 1.2, stroke: WHITE }); }
  s.turned([[.3, .6], [.24, .7], [.17, .85], [.15, 1.1], [.2, 1.2], [.12, 1.24]], at(0, -7.5, H), BRASS, { shine: .55 }); const rail = [[-8.4, H + .25], [-2, H + .25]].map(([v, h]) => at(side * .72, v, h)); s.line(rail, { sw: w(-5, .05) + 1.4 }).line(rail, { sw: w(-5, .05), stroke: '#c9c7cd' });
  // Frames and wheels: the great one stands up through its splasher.
  plate(F, .84, [[-9.9, .7], [-.45, .7], [-.45, 1.3], [-9.9, 1.3]], { fill: FRAME });
  wheel(F, -8.7, .62, .96, 12, GREEN); wheel(F, -5.75, 1.23, .96, 24, GREEN); wheel(F, -3.05, .6, .96, 10, GREEN); wheel(F, -1.15, .6, .96, 10, GREEN);
  { const o = arc(-5.75, 1.23, 1.38, 1.38, 8, 172, 26), i = arc(-5.75, 1.23, 1.18, 1.18, 172, 8, 26); plate(F, 1.12, [...o, ...i], { fill: GREEN }); lined(F, 1.125, [arc(-5.75, 1.23, 1.28, 1.28, 9, 171, 24)], { stroke: WHITE, sw: 1.3, op: 1 }); const top = o.map(([v, h]) => [at(side * 1.12, v, h), at(side * .7, v, h)]); for (let k = 0; k + 1 < top.length; k++) s.poly([top[k][0], top[k + 1][0], top[k + 1][1], top[k][1]], { fill: pale(GREEN, .1), stroke: pale(GREEN, .1), sw: .6 }); s.line(o.map(([v, h]) => at(side * 1.12, v, h)), { sw: 1.2 }); s.line(o.map(([v, h]) => at(side * .7, v, h)), { sw: 1 }); }
  // The running plate rises over the crank and falls again to the front.
  const foot = [[-9.9, 1.34], [-7.4, 1.34], [-4.1, 1.34], [-.4, 1.34]]; s.poly([...foot.map(([v, h]) => at(side * 1.2, v, h)), ...foot.map(([v, h]) => at(side * 1.2, v, h - .09)).reverse()], { fill: '#3b3238', stroke: INK });
  rod(F, 1.12, [-5.75, .92], [-2.7, 1.02], .11); drum2(F, 1.02, -2.75, -1.55, .27, 1.02, 1.02, GREEN, WHITE);
  drum(F, -1.95, -.86, .72, H, BLACK); s.turned([[.32, .6], [.25, .76], [.21, 1.0], [.2, 1.5], [.24, 1.6], [.29, 1.7], [.29, 1.76], [.22, 1.8]], at(0, -1.4, H), BLACK, { shine: .22 });
  face(F, { beam: '#b8342a', r: .72, h: H, box: -.84, low: 1.06 }); const lamps = [lampAt(F, -.78, -.4, 1.34, night), lampAt(F, .78, -.4, 1.34, night)];
  return { lamps, chimney: s.project(at(0, -1.4, H + 1.8)), cock: s.project(at(side * 1.1, -.8, .55)), k: s.scale(at(0, 0, 2)), end: -15.2 };
}

/** Carriages coupled one after the other, the last one drawn first. `tail` shows the
 *  end of the train to the eye, with its red lamp. */
export function carriages(s, place, from, { count = 5, length = 9.2, doors = 5, round = false, night, tail = false, color = TEAK, line = '#d9b266', initials }) {
  const F = frame(s, place), { at, side } = F, W = 1.3; let lamp;
  for (let i = count - 1; i >= 0; i--) {
    const v0 = from - i * (length + .55), v1 = v0 - length, near = s.scale(at(side * W, v0, 2)) > 34, k = s.scale(at(side * W, v0, 2));
    // Under the floor: frame, wheels, the two long steps.
    plate(F, W - .1, [[v1, .62], [v0, .62], [v0, 1.08], [v1, 1.08]], { fill: '#2a2326' }); if (near) for (const v of [v0 - 1.4, v0 - length / 2, v1 + 1.4]) wheel(F, v, .5, .96, 10, '#4a4147');
    for (const [h, o] of [[.95, .22], [.5, .26]]) { const y = [v0 - .1, v1 + .1]; s.poly([at(side * (W - .1), y[0], h), at(side * (W + o), y[0], h), at(side * (W + o), y[1], h), at(side * (W - .1), y[1], h)], { fill: '#8d7456', stroke: INK, sw: .8 }).poly([at(side * (W + o), y[0], h), at(side * (W + o), y[1], h), at(side * (W + o), y[1], h - .05), at(side * (W + o), y[0], h - .05)], { fill: '#5a4632', stroke: INK, sw: .8 }); }
    // Body and roof as one solid.
    s.loft([v1, v0].map(v => [[-W, 1.08], [W, 1.08], [W, 3.02], ...arc(0, 3.02, W + .06, .4, 0, 180, 12), [-W, 3.02]].map(([a, b]) => at(a, v, b))), color, { gap: .08, crease: .5 });
    const roof = arc(0, 3.03, W + .08, .42, 0, 180, 14); for (let q = 0; q + 1 < roof.length; q++) s.poly([[roof[q], v0], [roof[q + 1], v0], [roof[q + 1], v1], [roof[q], v1]].map(([[a, b], v]) => at(a, v, b)), { fill: '#a39d92', stroke: '#a39d92', sw: .5 }); s.line([at(side * (W + .08), v0, 3.03), at(side * (W + .08), v1, 3.03)], { sw: Math.max(1, k * .03) });
    // Compartments: a door and two quarter lights each.
    const { p, map } = F.flank(W + .006), cell = length / doors, glass = [], frames = [], split = [], knobs = [], gold = [];
    for (let d = 0; d < doors; d++) {
      const c = v0 - (d + .5) * cell, win = (a, w, z0 = 1.98, z1 = 2.78) => round ? [[a - w, z0], [a + w, z0], [a + w, z1 - .14], ...arc(a, z1 - .14, w, .14, 0, 180, 6), [a - w, z1 - .14]] : [[a - w, z0], [a + w, z0], [a + w, z1], [a - w, z1]];
      glass.push(map(win(c, .24)), map(win(c + .56, .2)), map(win(c - .56, .2))); for (const a of [c - .33, c + .33]) split.push(map([[a, 1.1], [a, round ? 2.82 : 2.95]])); if (round) split.push(map(arc(c, 2.8, .33, .15, 0, 180, 8))); split.push(map([[v0 - d * cell, 1.1], [v0 - d * cell, 3]]));
      knobs.push(map(ring(c - .26, 1.78, .035, .035, 8)), map(box2(c - .42, 1.7, .03, .4))); gold.push(map([[c - .27, 1.2], [c + .27, 1.2], [c + .27, 1.82], [c - .27, 1.82], [c - .27, 1.2]]), map([[c + .39, 1.2], [c + .39, 1.82], [c + .8, 1.82]]), map([[c - .39, 1.2], [c - .39, 1.82], [c - .8, 1.82]]));
    }
    const wood = []; if (near) for (let h = 1.14; h < 1.9; h += .06) wood.push(map([[v0, h], [v1, h]])); p.lines(wood, { stroke: dark(color, .4), sw: .6, op: .6 });
    p.lines([map([[v0, 1.9], [v1, 1.9]]), map([[v0, 2.88], [v1, 2.88]])], { sw: 1.1, op: .8 }).lines(split, { sw: Math.max(.6, k * .012), op: .9 }); if (near) p.lines(gold, { stroke: line, sw: Math.max(.8, k * .013), op: .95 });
    p.polys(glass, { fill: night ? '#ffd27c' : '#4b4a46', stroke: '#e6c178', sw: Math.max(.7, k * .02) }); if (near) { p.polys(knobs, { fill: BRASS, stroke: INK, sw: .6 }); if (!night) p.lines(glass.map(g => [[g[0][0] + .05 * side, 2.02], [g[1][0] - .05 * side, 2.6]]), { stroke: '#cfd3c8', sw: Math.max(1, k * .035), op: .35 }); if (initials) p.text(initials, side > 0 ? v0 - 1.2 * cell - .05 : -v0 + .8 * cell - .05, 1.4, .26, { fill: line, 'font-weight': 700 }); }
    if (i === 0) { // The end of the first one, or the tail of the train.
      const e = F.nose(v0 + .01), b = [];
      for (let a = -W + .2; a < W - .1; a += .2) b.push([[a, 1.1], [a, 3.02 + .38 * Math.sqrt(Math.max(0, 1 - (a / W) ** 2))]]); e.lines(b, { sw: .8, op: .5 }); e.poly([[-W, 1.08], [W, 1.08], [W, 3.02], ...arc(0, 3.02, W, .4, 0, 180, 14), [-W, 3.02]], { fill: '#1a0f1c', op: .28, stroke: INK, sw: 1.3 }); e.rect(-W, .72, 2 * W, .36, { fill: '#33292c', stroke: INK });
      if (tail) { for (const m of [-1, 1]) { const q = F.nose(v0 + .4); s.loft([v0, v0 + .36].map(v => ring(m * .86, .95, .08, .08, 12).map(([a, h]) => at(-a, v, h))), '#3a3840', { gap: .05 }); q.poly(ring(m * .86, .95, .2, .2, 20), { fill: '#7d7b83', stroke: INK, sw: 1.1 }); } lamp = lampAt(F, 0, v0 + .05, 1.3, night, '#d8321f'); }
    }
  }
  return { lamp, glow: [0, 1, 2].map(i => { const p = at(side * (W + 1.2), from - 2 - i * 8, .62); return { at: s.project(p), k: s.scale(p) }; }) };
}
