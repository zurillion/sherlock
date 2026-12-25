// Materials and furniture shared by every room of 221B Baker Street.
// See locations/baker-street.md: change the description first.
import { INK, PALMETTE, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';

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

export function armchair(s, [x, y], yaw, color, { wings = true, trim = '#d8b26a' } = {}) {
  const a = yaw * Math.PI / 180, U = [Math.cos(a), Math.sin(a)], V = [-Math.sin(a), Math.cos(a)], w = .82;
  const put = (u, v) => [x + U[0] * (u - w / 2) + V[0] * (v - .4), y + U[1] * (u - w / 2) + V[1] * (v - .4), 0], near = Math.sin(a) >= 0 ? 0 : 1;
  const part = (u, v, width, profile, opt) => s.extrude(profile, put(u, v), width, color, { yaw, light: [.35, -.55, .75], ...opt });
  s.poly(ring(x, y + .02, .62, .5).map(p => [...p, .002]), { fill: '#120a0c', op: .45 });
  for (const [u, v] of [[.06, .74], [w - .06, .74], [.06, .06], [w - .06, .06]]) s.turned([[.025, 0], [.02, .03], [.035, .07], [.03, .13]], put(u, v), WOOD, { hatch: false });
  const back = trace('M.6 .2 L.8 .2 L.94 .95 C.98 1.1 .9 1.18 .82 1.12 C.78 1.05 .76 .95 .72 .8 Z', 6);
  part(.06, 0, w - .12, back);
  const rake = h => .6 + (h - .2) * .2, inner = (u, h) => { const p = put(u, rake(h) - .01); return [p[0], p[1], h]; };
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4 - r % 2; c++) {
    const p = s.project(inner(.2 + (c + (r % 2) / 2) * .14, .56 + r * .14)), k = s.scale(inner(.4, .8));
    s.poly2(ring(...p, .011 * k, .011 * k, 8), { fill: trim, stroke: INK, sw: .8 });
    s.path(`M${p.map(Math.round).join(' ')}l${Math.round(.06 * k)} ${Math.round(-.11 * k)}M${p.map(Math.round).join(' ')}l${Math.round(-.06 * k)} ${Math.round(-.11 * k)}`, { stroke: INK, sw: .8, op: .55 });
  }
  const wing = trace('M.42 .6 L.72 .56 L.84 1.1 C.72 1.12 .62 1.06 .58 .92 C.54 .78 .44 .74 .42 .6 Z', 6);
  const arm = trace('M.02 .13 L.74 .13 L.74 .64 L.14 .66 C.03 .72 -.05 .62 .02 .54 Z', 6), side = i => (i ? w - .15 : 0);
  if (wings) part(side(1 - near) + .03, 0, .08, wing);
  part(side(1 - near), 0, .15, arm);
  part(.13, 0, w - .26, trace('M0 .14 L.66 .14 L.66 .42 L.06 .42 L0 .38 Z', 4)); part(.14, 0, w - .28, trace('M.02 .4 L.64 .38 L.64 .48 C.4 .54 .2 .54 .06 .52 C-.03 .5 -.03 .42 .02 .4 Z', 6));
  if (wings) part(side(near) + .04, 0, .08, wing);
  part(side(near), 0, .15, arm);
  // Front scrolls of the arms.
  for (const i of [0, 1]) { const c = put(side(i) + .075, -.03), k = s.scale(c), [px, py] = s.project([c[0], c[1], .61]); s.poly2(ring(px, py, .075 * k * Math.abs(Math.cos(a)) + 2, .07 * k), { fill: pale(color, .12), stroke: INK, sw: 1 }); s.poly2(ring(px, py, .03 * k * Math.abs(Math.cos(a)) + 1, .03 * k), { fill: dark(color, .3), stroke: INK, sw: .7 }); }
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
