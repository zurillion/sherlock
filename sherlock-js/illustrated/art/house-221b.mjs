// Materials and furniture shared by every room of 221B Baker Street.
// See locations/baker-street.md: change the description first.
import { INK, PALMETTE, Scene, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';

export const WOOD = '#6b3420', BRASS = '#d9a441', CEILING = '#e3cfa4', PLASTER = '#efdfba';
export const HALL = { paper: '#a8402c', ink: '#7d2a1e', dado: '#7a3322' };
export const ROOM = { paper: '#8f2433', ink: '#681524', dado: '#5e2f20' };
export { PALMETTE };

export function ceiling(s, x0, x1, y0, y1, z) {
  const c = s.plane([0, y1, z], [1, 0, 0], [0, -1, 0]);
  c.poly([[x0, 0], [x1, 0], [x1, y1 - y0], [x0, y1 - y0]], { fill: CEILING, stroke: INK, sw: 1 });
  c.hatch(box2(x0, 0, x1 - x0, y1 - y0), { angle: 0, gap: .09, op: .22 });
}
/** Plaster cornice along a wall: `a` to `a+w` at height z. */
export function cornice(wall, a, w, z, h = .22) {
  wall.rect(a, z - h, w, h, { fill: PLASTER, stroke: INK, sw: 1 });
  wall.lines([.25, .4, .8].map(k => [[a, z - h * k], [a + w, z - h * k]]), { op: .6 });
  const teeth = []; for (let x = a; x < a + w; x += .11) teeth.push(box2(x, z - h * .74, .06, h * .26));
  wall.polys(teeth, { fill: dark(PLASTER, .3), stroke: INK, sw: .5 });
}
export function boards(s, x0, x1, y0, y1, color, width = .17) {
  const f = s.floor(), r = s.random; f.rect(x0, y0, x1 - x0, y1 - y0, { fill: color });
  for (let x = x0, i = 0; x < x1; x += width, i++) {
    f.rect(x, y0, Math.min(width, x1 - x), y1 - y0, { fill: mix(color, i % 2 ? '#2a130c' : '#a5653a', r() * .22), stroke: INK, sw: .8 });
    const g = []; for (let k = 0; k < 9; k++) { const a = x + r() * width, b = r.range(y0, y1); g.push([[a, b], [a + .008, Math.min(y1, b + r.range(.2, .9))]]); }
    f.lines(g, { op: .35, sw: .6 }); const j = r.range(y0, y1); f.line([[x, j], [x + width, j]], { sw: .8, op: .8 });
  }
}
/** Gas bracket: a plate, a curled arm and a glass globe. Returns the globe's place on screen. */
export function gas(s, wall, a, b, reach = .3, lit = false) {
  const P = (x, y, o) => s.project(wall.at(x, y, o)), k = s.scale(wall.at(a, b, reach));
  s.poly2(ring(...P(a, b, .01), .055 * k, .08 * k), { fill: BRASS, stroke: INK, sw: 1 });
  const p0 = P(a, b, .02), p1 = P(a, b - .1, reach * .5), p2 = P(a, b, reach);
  for (const [w, c] of [[.034 * k, INK], [.022 * k, BRASS]]) s.path(`M${p0.map(Math.round).join(' ')}Q${p1.map(Math.round).join(' ')} ${p2.map(Math.round).join(' ')}`, { stroke: c, sw: Math.round(w * 10) / 10, cap: 'round' });
  const at = wall.at(a, b, reach);
  s.turned([[.05, 0], [.03, .03], [.05, .05], [.052, .06]], at, BRASS);
  s.turned(trace('M.045 .06 C.13 .09 .13 .2 .06 .24 L.075 .27', 5), at, lit ? '#ffe9a8' : '#dfe5d8', { shine: .7, fill: lit ? '#fff0b8' : undefined });
  if (lit) s.poly2(trace(`M${p2[0] - .03 * k} ${p2[1] - .1 * k} Q${p2[0] - .05 * k} ${p2[1] - .15 * k} ${p2[0]} ${p2[1] - .21 * k} Q${p2[0] + .05 * k} ${p2[1] - .15 * k} ${p2[0] + .03 * k} ${p2[1] - .1 * k}Z`), { fill: '#fffdf0', stroke: '#f0a63a', sw: 1 });
  return s.project(wall.at(a, b + .15, reach));
}
/** A framed picture: `draw(plane,w,h)` fills the sheet. */
export function picture(wall, a, b, w, h, draw, { frame = '#8a5a22', mat = '#e9dcb8' } = {}) {
  const f = Math.min(w, h) * .11;
  wall.panel(a - f, b - f, w + 2 * f, h + 2 * f, frame, { bevel: f * .55, sunk: true }); wall.rect(a, b, w, h, { fill: mat, stroke: INK, sw: .8 });
  draw?.(wall.shift(a, b, .005), w, h);
}
/** Stair or landing balusters between two points of a surface. */
export function baluster(s, at, height, color = WOOD) {
  const h = height, p = [[.028, 0], [.028, .12], [.018, .15], [.03, .2], [.036, .32], [.024, .5], [.016, .62], [.028, .66], [.016, .7], [.026, .8], [.028, .84], [.028, 1]];
  s.turned(p.map(([r, y]) => [r, y * h]), at, color, { line: .8, shine: .3 });
}
export function newel(s, [x, y, z], height, color = WOOD, size = .15) {
  s.box([x - size / 2, y - size / 2, z], [size, size, height * .32], color); s.turned([[.055, 0], [.075, .04], [.06, .1], [.07, .3], [.05, .42], [.07, .46]].map(([r, h]) => [r, h * height]), [x, y, z + height * .32], color);
  s.box([x - size / 2, y - size / 2, z + height * .76], [size, size, height * .2], color, { faces: { front: (f, w, h) => f.panel(w * .2, h * .15, w * .6, h * .7, color, { bevel: .015 }) } });
  s.box([x - size * .65, y - size * .65, z + height * .96], [size * 1.3, size * 1.3, .035], color);
  s.turned([...arc(0, .1, .085, .085, -70, 90, 8)].map(([r, h]) => [Math.max(0, r), h]), [x, y, z + height * .96 + .03], color);
}

/** Wing chair with rolled arms, built from the parts of a real one: two arms from the
 *  legs up, a raked back between them, two wings that stand on the arms and lean on the
 *  back, a seat rail and a loose cushion. u across, v from the front to the back. */
export function armchair(s, [x, y], yaw, color, { trim = '#d8b26a' } = {}) {
  const a = yaw * Math.PI / 180, U = [Math.cos(a), Math.sin(a), 0], V = [-Math.sin(a), Math.cos(a), 0], near = Math.sin(a) >= 0 ? -1 : 1;
  const at = (u, v, z) => [x + U[0] * u + V[0] * (v - .4), y + U[1] * u + V[1] * (v - .4), z], look = { light: [.35, -.55, .75], line: 1.1 };
  const ARM = .345, ROLL = .07, SEAT = .275, LOW = .15, FRONT = .03;
  s.poly(trace('M-.46 .02 C-.5 -.06 .5 -.06 .46 .02 L.46 .84 C.46 .94 -.46 .94 -.46 .84 Z').map(([u, v]) => at(u, v, .002)), { fill: '#120a0c', op: .45 });
  for (const [u, v] of [[-near * .33, .74], [near * .33, .74], [-near * .33, .09], [near * .33, .09]]) s.turned([[.012, 0], [.02, .012], [.02, .03], [.012, .04], [.026, .055], [.038, .1], [.034, LOW + .01]], at(u, v, 0), WOOD, { hatch: false });

  const arm = side => {
    const cut = [[SEAT, LOW], [SEAT, .36], ...arc(ARM, .58, ROLL, ROLL, 180, -55, 14), [.374, .49], [.372, LOW]];
    const face = s.plane(at(0, FRONT, 0), U, [0, 0, 1]), m = list => list.map(([u, z]) => [u * side, z]);
    const front = () => {
      const curl = Array.from({ length: 31 }, (_, i) => { const t = (200 - i * 17) * Math.PI / 180, r = .056 - i * .0013; return [ARM + r * Math.cos(t), .58 + r * Math.sin(t)]; });
      face.line(m([[SEAT + .014, LOW + .02], [SEAT + .014, .56], ...curl]), { sw: 1, op: .85 }).line(m([[.358, LOW + .02], [.36, .49], [.378, .53]]), { sw: 1, op: .85 });
      face.poly(m(ring(ARM, .58, .013, .013, 10)), { fill: trim, stroke: INK, sw: .7 });
    };
    s.loft([FRONT, .3, .56, .82].map(v => cut.map(([u, z]) => at(u * side, v, z))), color, { ...look, caps: [front] });
  };
  const wing = side => {
    const shape = trace('M.3 .642 C.42 .66 .5 .72 .5 .84 C.5 .92 .47 .95 .48 1 C.5 1.1 .62 1.115 .74 1.09 L.87 1.06 L.81 .63 Z', 7), c = [.65, .87];
    const layer = (u, k) => shape.map(([v, z]) => { const p = [c[0] + (v - c[0]) * k, z < .66 ? z : c[1] + (z - c[1]) * k]; return at(side * (u + .035 * Math.max(0, (z - .64) / .46) * Math.max(0, .85 - v)), ...p); });
    const seam = u => () => s.line([...layer(u, .9).slice(1, -4)], { sw: .9, op: .6 });
    s.loft([layer(.318, .96), layer(.33, 1), layer(.366, 1), layer(.378, .96)], color, { ...look, crease: .3, caps: [seam(.317), seam(.379)], capShade: .02 });
  };
  const face = (u, z) => .635 + (z - .4) * .17 - .03 * Math.cos(Math.PI * u / .66) * Math.sin(Math.PI * Math.min(1, Math.max(0, (z - .3) / .85))), top = u => 1.055 + .06 * Math.cos(Math.PI * u / .66);
  const back = () => {
    const stations = Array.from({ length: 11 }, (_, i) => -.325 + i * .065);
    s.loft(stations.map(u => {
      const h = top(u), f = face(u, h - .05); return [...[.3, .45, .6, .75, .9].map(z => [face(u, z), z]), [f, h - .05], [f + .012, h - .02], [f + .035, h - .004], [f + .06, h], [f + .09, h - .015], [f + .105, h - .05], [.8, LOW]].map(([v, z]) => at(u, v, z));
    }), color, { ...look, crease: .3 });
    // Buttons in quincunx: every fold runs from one to the next, the outer ones to the border.
    const P = (u, z) => at(u, face(u, z) - .004, z), folds = [], buttons = [], du = .13, dz = .115, z0 = .56;
    for (let r = 0; r < 5; r++) for (let c = -2; c <= 2; c++) {
      const u = (c + (r % 2 ? .5 : 0)) * du, z = z0 + r * dz; if (Math.abs(u) > .27 || z > top(u) - .08) continue;
      buttons.push([u, z]); for (const [i, j] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const p = [Math.max(-.32, Math.min(.32, u + i * du / 2)), Math.max(.47, Math.min(top(u) - .035, z + j * dz))]; folds.push([[u, z], [(u + p[0]) / 2 + i * .006, (z + p[1]) / 2 - .006], p]); }
    }
    s.path(folds.map(l => Scene.d(l.map(p => s.project(P(...p))))).join(''), { stroke: INK, sw: .9, op: .55, cap: 'round' });
    for (const b of buttons) { const p = s.project(P(...b)), k = s.scale(P(...b)); s.poly2(ring(...p, .009 * k, .009 * k, 8), { fill: trim, stroke: INK, sw: .8 }); }
  };
  const seat = () => {
    s.loft([-SEAT, SEAT].map(u => [[.055, LOW], [.055, .345], [.7, .345], [.7, LOW]].map(([v, z]) => at(u, v, z))), color, look);
    s.line([at(-SEAT, .054, LOW + .02), at(SEAT, .054, LOW + .02)], { sw: .9, op: .6 });
    const round = (c, p) => Math.sign(c) * Math.abs(c) ** p, cushion = (u, k) => Array.from({ length: 28 }, (_, i) => { const t = i * Math.PI / 14, z = round(Math.sin(t), .5) * .066 * k; return at(u, .35 + round(Math.cos(t), .35) * .33 * (k * .1 + .9), .412 + z + (z > 0 ? .022 * Math.cos(Math.PI * u / .6) : 0)); });
    s.loft([[-.273, .8], [-.26, 1], [-.15, 1], [0, 1], [.15, 1], [.26, 1], [.273, .8]].map(l => cushion(...l)), color, { ...look, crease: .2, gap: .03 });
    for (const z of [.37, .452]) s.line([-.27, -.14, 0, .14, .27].map(u => at(u, .021, z + (z > .4 ? .014 * Math.cos(Math.PI * u / .6) : 0))), { sw: .9, op: .7 });
  };
  // From the far side to the near one: each part covers what is behind it.
  arm(-near); wing(-near); back(); seat(); arm(near); wing(near);
}

export function books(face, a, b, w, h, r, { lean = true } = {}) {
  const palette = ['#5a1f1c', '#23402f', '#26334f', '#6d4a1e', '#3b2718', '#7a5b2c', '#402036'];
  for (let x = a; x < a + w - .02;) {
    const t = r.range(.022, .05), k = r.range(.7, .96) * h, c = r.pick(palette); if (x + t > a + w) break;
    face.rect(x, b, t, k, { fill: c, stroke: INK, sw: .6 }); face.lines([.2, .75, .82].map(q => [[x, b + k * q], [x + t, b + k * q]]), { stroke: BRASS, sw: .7, op: .8 }); x += t;
  }
}
export function papers(s, [x, y, z], [w, d, h], r, tied = true) {
  s.box([x, y, z], [w, d, h], '#d9c594', { hatch: false, faces: { front: (f, a, b) => f.lines(Array.from({ length: 9 }, (_, i) => [[0, b * (i + r()) / 9], [a, b * (i + r()) / 9]]), { op: .5, sw: .5 }), right: (f, a, b) => f.hatch(box2(0, 0, a, b), { angle: 0, gap: .02 }), left: (f, a, b) => f.hatch(box2(0, 0, a, b), { angle: 0, gap: .02 }) } });
  if (tied) s.line([[x + w / 2, y, z], [x + w / 2, y, z + h], [x + w / 2, y + d, z + h]], { stroke: '#8c2f26', sw: 1.8 });
}

/** What an open door shows: a slice of the next room, seen in the same perspective.
 *  The leaf is folded back against the room's own wall, out of sight. */
export function beyond(p, a, w, h, { depth, look, more = () => {} }) {
  const s = p.scene, far = p.shift(0, 0, -depth), x = a - 6, n = w + 12;
  s.clip2(box2(a, 0, w, h).map(q => p.screen(...q)), () => {
    s.poly([[x, 0], [x + n, 0], [x + n, -depth], [x, -depth]].map(([q, o]) => p.at(q, 0, o)), { fill: '#5c3420', stroke: INK });
    const l = []; for (let o = .17; o < depth; o += .17) l.push(o); for (const o of l) s.line([p.at(x, 0, -o), p.at(x + n, 0, -o)], { sw: .8, op: .7 });
    far.rect(x, .9, n, 2.4, { fill: look.paper, stroke: INK }).paper(box2(x, .97, n, 2.2), PALMETTE, { size: .3, fill: look.ink }).dado(x, n, .97, look.dado, WOOD, { panel: .5 }); more(far, p);
    const t = .13; for (const [q, k] of [[a, .35], [a + w, .2]]) s.poly([p.at(q, 0), p.at(q, h), p.at(q, h, -t), p.at(q, 0, -t)], { fill: dark(WOOD, k), stroke: INK });
    s.poly([p.at(a, .004), p.at(a + w, .004), p.at(a + w, .004, -t), p.at(a, .004, -t)], { fill: dark(WOOD, .2), stroke: INK }).poly([p.at(a, h), p.at(a + w, h), p.at(a + w, h, -t), p.at(a, h, -t)], { fill: dark(WOOD, .45), stroke: INK });
  });
}
