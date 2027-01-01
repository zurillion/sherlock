// Drawing tools for the characters: shapes measured in centimetres, y upwards,
// with the feet at the origin. Same ink, flat colours and hatching as the scenes.
import { INK, hatching } from './kit.mjs';

const n = v => { const r = Math.round(v * 100) / 100; return Object.is(r, -0) ? 0 : r; };
const P = ([x, y]) => `${n(x)} ${n(-y)}`;
/** Bezier pieces through the points; a third value in a point makes it a corner. */
function curve(points, closed, tension = .5) {
  const m = points.length, at = i => closed ? points[(i + m) % m] : points[Math.max(0, Math.min(m - 1, i))], out = [];
  const handle = (i, sign, len) => {
    const p = at(i); if (p[2]) return p;
    const a = at(i - 1), b = at(i + 1), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, k = sign * len * tension * .68 / l;
    return [p[0] + dx * k, p[1] + dy * k];
  };
  for (let i = 0; i < (closed ? m : m - 1); i++) { const a = at(i), b = at(i + 1), len = Math.hypot(b[0] - a[0], b[1] - a[1]); out.push([a, handle(i, 1, len), handle(i + 1, -1, len), b]); }
  return out;
}
const d = (pieces, closed) => `M${P(pieces[0][0])}` + pieces.map(([, b, c, e]) => `C${P(b)} ${P(c)} ${P(e)}`).join('') + (closed ? 'Z' : '');
const flat = pieces => pieces.flatMap(([a, b, c, e]) => [0, .25, .5, .75].map(t => { const u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * e[k]); }));

export class Figure {
  /** `pieces`: the cloth already laid, in the space of the whole figure. `in2out` and `out2in` go there and back. */
  constructor(name) { this.name = name; this.out = []; this.ids = 0; this.pieces = []; this.out2in = this.in2out = p => p; }
  raw(text) { this.out.push(text); return this; }
  /** Draw inside a moved, turned, mirrored or scaled copy of the paper. */
  put({ x = 0, y = 0, turn = 0, flip = false, size = 1 }, draw) {
    const { in2out, out2in } = this, c = Math.cos(turn * Math.PI / 180), s = Math.sin(turn * Math.PI / 180), k = flip ? -size : size;
    this.in2out = ([p, q]) => in2out([x + c * k * p - s * size * q, y + s * k * p + c * size * q]);
    this.out2in = r => { const [p, q] = out2in(r), u = p - x, v = q - y; return [(c * u + s * v) / k, (c * v - s * u) / size]; };
    this.raw(`<g transform="translate(${n(x)} ${n(-y)})${turn ? ` rotate(${n(-turn)})` : ''}${flip || size !== 1 ? ` scale(${flip ? -size : size} ${size})` : ''}">`); draw(this); Object.assign(this, { in2out, out2in }); return this.raw('</g>');
  }
  /** What belongs to one side of a person: the cane to the hand that holds it, a flower to the left lapel. Who looks to the left is drawn
   *  mirrored, `back`; here it is mirrored once more, round the middle of the body, `c`, and stays on its side. `as`: whether it is
   *  drawn here as it is on somebody mirrored. `swapped`: the light still comes from where it came. */
  own(c, draw, as = false) {
    const { back, swapped } = this; if (!!back === as) { draw(this); return this; }
    Object.assign(this, { back: as, swapped: !swapped }); this.put({ x: 2 * c, flip: true }, draw); return Object.assign(this, { back, swapped });
  }
  /** A shape drawn by `own`, as it is outside of it. */
  mirror({ poly }, c) { const q = poly.map(([x, y]) => [2 * c - x, y, 1]), pieces = curve(q, true); return { d: d(pieces, true), poly: flat(pieces) }; }
  /** What somebody holds that is a thing of the game: the page can point at it by itself. */
  thing(id, draw) { this.raw(`<g data-thing="${id}">`); draw(this); return this.raw('</g>'); }
  /** A closed shape: returned, so that it can be shaded. */
  shape(points, fill, { sw = .62, stroke = INK, op } = {}) {
    const pieces = curve(points, true), s = { d: d(pieces, true), poly: flat(pieces) }; this.pieces.push({ fill, poly: s.poly.map(this.in2out) });
    this.raw(`<path d="${s.d}" fill="${fill}"${sw ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"` : ''}${op ? ` opacity="${op}"` : ''}/>`); return s;
  }
  /** The outline of the coat where a sleeve is sewn: from its point nearest to `from`, on the top of the shoulder, outwards and
   *  down to where the sleeve comes out of it. The coat is the last piece of the same cloth under `at`, where the arm begins. */
  shoulder(fill, at, [from, next], sleeve) {
    const coat = this.pieces.findLast(p => p.fill === fill && within(p.poly, this.in2out(at))); if (!coat) return [from];
    const line = coat.poly.map(this.out2in), there = i => line[(i + line.length) % line.length], far = ([x, y]) => Math.hypot(x - from[0], y - from[1]);
    let i = line.reduce((best, p, k) => far(p) < far(line[best]) ? k : best, 0); const step = Math.abs(there(i + 1)[0]) > Math.abs(there(i - 1)[0]) ? 1 : -1, top = [[...there(i), 1]];
    // An arm that lies inside the outline, as along a round back, never comes out of it.
    while (!within(sleeve, there(i += step))) { if (there(i)[1] < next[1] || top.length > 11) return [from]; top.push(there(i)); }
    // The shoulder is round: what would be a hollow between the coat and the sleeve is skipped.
    const side = Math.sign(at[0]) || 1, hollow = ([p, q], [r, s], [t, u]) => ((r - p) * (u - s) - (s - q) * (t - r)) * side > -.3; top.push(next);
    for (let k = 1; k < top.length - 1;) if (hollow(...top.slice(k - 1, k + 2))) { top.splice(k, 1); k = Math.max(1, k - 1); } else k++;
    return top.slice(0, -1);
  }
  line(points, { sw = .5, stroke = INK, op } = {}) {
    this.raw(`<path d="${d(curve(points, false), false)}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${op ? ` opacity="${op}"` : ''}/>`); return this;
  }
  lines(list, style) { for (const l of list) this.line(l, style); return this; }
  dot(x, y, r, fill = INK, sw = 0) { return this.raw(`<circle cx="${n(x)}" cy="${n(-y)}" r="${r}" fill="${fill}"${sw ? ` stroke="${INK}" stroke-width="${sw}"` : ''}/>`); }
  /** Whatever is drawn shows only inside the shape, whose outline is then drawn again. */
  inside(s, draw, { sw = .62 } = {}) {
    const id = `${this.name}-${++this.ids}`; this.raw(`<clipPath id="${id}"><path d="${s.d}"/></clipPath><g clip-path="url(#${id})">`); draw(this); this.raw('</g>');
    if (sw) this.raw(`<path d="${s.d}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`); return this;
  }
  hatch(points, { angle = 60, gap = 1.5, sw = .3, op = .6 } = {}) {
    const poly = Array.isArray(points) ? flat(curve(points, true)) : points.poly, r = v => Math.round(v * 10) / 10;
    const path = hatching(poly.map(([x, y]) => [x, y]), angle, gap).map(([a, b]) => `M${r(a[0])} ${r(-a[1])}L${r(b[0])} ${r(-b[1])}`).join('');
    return path ? this.raw(`<path d="${path}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" opacity="${op}"/>`) : this;
  }
  /** The dark side of a shape: a flat darker tone, with hatching along its edge. */
  shade(s, points, { tone = .22, angle = 60, gap = 1.5, op = .5, sw } = {}) {
    return this.inside(s, f => { f.shape(points, '#1a0f1c', { sw: 0, op: tone }); if (op) f.hatch(points, { angle, gap, op }); }, { sw });
  }
  /** Two ways to hold a cane: the hand over its knob, as everybody does, or round the wood under it. The page
   *  shows one of them; in the catalogue `grip` says which, and the other is not drawn. */
  grips(ways) {
    if (this.grip) { ways[this.grip]?.(this); return this; }
    for (const [name, draw] of Object.entries(ways)) { this.raw(`<g data-grip="${name}"${name === 'shaft' ? ' display="none"' : ''}>`); draw(this); this.raw('</g>'); }
    return this;
  }
  svg() { return this.out.join(''); }
}
/** Is a point inside a closed shape? */
export function within(poly, [x, y]) { let odd = false; poly.forEach(([x1, y1], i) => { const [x2, y2] = poly[(i + 1) % poly.length]; if (y1 > y !== y2 > y && x < x1 + (y - y1) / (y2 - y1) * (x2 - x1)) odd = !odd; }); return odd; }
export const mirror = points => points.map(([x, ...rest]) => [-x, ...rest]);
/** The two edges of a limb: points along its middle with half its width there. Its ends are cut square. */
export function edges(points) {
  const side = k => points.map(([x, y, w], i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, p = [x - dy / l * w * k, y + dx / l * w * k];
    return i && i < points.length - 1 ? p : [...p, 1]; });
  return [side(1), side(-1)];
}
