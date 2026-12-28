// How rolling stock is built. Everything is measured in metres along the train
// itself: a across it, growing towards the eye; v forwards from the front buffers,
// so mostly negative; h up from the rails. The same drawing serves both hands.
import { INK, Scene, arc, dark, mix, pale, ring } from './kit.mjs';
import { hue } from './light.mjs';

export const STEEL = '#b9b7bd', BLACK = '#242228', BRASS = '#d9a93c';
/** Half the distance between the wheels: their inner and their outer face. */
export const GAUGE = [.68, .82];

export class Stock {
  /** x: the middle of the track; y: where the front buffers stop; z: the rails. */
  constructor(s, { x, y, z, side }) {
    const eye = s.camera.at; Object.assign(this, { s, side, x: Math.abs(x), y, z, parts: [], knots: [] }); this.eye = [this.x - side * eye[0], y - eye[1], eye[2] - z];
    this.sun = [-.5 * side, -.42, .75];
  }
  at(a, v, h) { return [this.side * (this.x - a), this.y - v, this.z + h]; }
  /** How many pixels m metres are at v; never less than `least`. */
  px(v, m, least = .6, a = 1) { return Math.max(least, m * this.s.scale(this.at(a, v, 1.5))); }

  /** A piece and the room it takes: [a0, a1, v0, v1, h0, h1]. Pieces are painted from
   *  the far one to the near one; where two share the same room, the first comes first.
   *  Pieces that hide each other in a circle are counted in `knots`: there must be none. */
  part(box, draw) { this.parts.push({ box, draw }); return this; }
  paint() {
    const { eye, s } = this, list = this.parts.map(({ box, draw }) => {
      const c = []; for (const a of [0, 1]) for (const v of [2, 3]) for (const h of [4, 5]) c.push(s.project(this.at(box[a], box[v], box[h])));
      const x = c.map(p => p[0]), y = c.map(p => p[1]); return { box, draw, seen: [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)], after: new Set() };
    });
    // p cannot hide q when a flat surface parts them and the eye is on q's side of it.
    const e = 1e-6, clear = (p, q) => [0, 1, 2].some(i => { const [l, u] = [p.box[2 * i], p.box[2 * i + 1]], [m, n] = [q.box[2 * i], q.box[2 * i + 1]]; return u <= m + e && eye[i] >= u - e || l >= n - e && eye[i] <= l + e; });
    list.forEach((p, i) => list.forEach((q, j) => {
      if (j <= i || p.seen[0] > q.seen[1] || q.seen[0] > p.seen[1] || p.seen[2] > q.seen[3] || q.seen[2] > p.seen[3]) return;
      const a = clear(p, q), b = clear(q, p); if (a && b) return; if (a || !b) q.after.add(p); else p.after.add(q);
    }));
    const left = [...list]; while (left.length) {
      let k = left.findIndex(p => !p.after.size); if (k < 0) { // Follow who waits for whom until somebody comes back.
        const walk = [left[0]]; for (;;) { const next = [...walk.at(-1).after][0], i = walk.indexOf(next); if (i >= 0) { this.knots.push(walk.slice(i).map(p => p.box.map(v => +v.toFixed(2)).join(' ')).join(' | ')); break; } walk.push(next); }
        k = left.reduce((b, p, i) => p.after.size < left[b].after.size ? i : b, 0);
      }
      const [p] = left.splice(k, 1); p.draw(this); for (const q of left) q.after.delete(p);
    }
    this.parts = [];
  }

  // Solids.
  solid(rings, color, options) { this.s.loft(rings.map(r => r.map(p => this.at(...p))), color, { gap: .05, crease: .5, light: this.sun, ...options }); return this; }
  /** A section (a, h) carried along the train. */
  along(v0, v1, section, color, options) { return this.solid([v0, v1].map(v => section.map(([a, h]) => [a, v, h])), color, options); }
  /** A profile (v, h) carried across it. */
  across(a0, a1, profile, color, options) { return this.solid([a0, a1].map(a => profile.map(([v, h]) => [a, v, h])), color, options); }
  box(a0, a1, v0, v1, h0, h1, color, options) { return this.along(v0, v1, [[a0, h0], [a1, h0], [a1, h1], [a0, h1]], color, { gap: .07, ...options }); }
  drum(v0, v1, a, h, r, color, options) { return this.along(v0, v1, ring(a, h, r, r, options?.steps ?? (r * this.px(v1, 1) < 6 ? 12 : 30)), color, options); }
  axle(a0, a1, v, h, r, color, options) { return this.across(a0, a1, ring(v, h, r, r, 16), color, options); }
  /** A pipe through a row of points [v, h] at the same a. */
  pipe(a, points, r, color, options) {
    return this.solid(points.map(([v, h], i) => {
      const p = points[Math.max(0, i - 1)], q = points[Math.min(points.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
      return ring(0, 0, r, r, 12).map(([x, y]) => [a + x, v + n[0] * y, h + n[1] * y]);
    }), color, { gap: .05, crease: .1, ...options });
  }
  /** Turned work standing on the round of a boiler (radius R, middle H): the skirt
   *  follows the boiler, the rest is a silhouette. profile: (radius, height from H). */
  stand(v, H, R, skirt, profile, color, options) {
    this.s.turned(profile, this.at(0, v, H), color, options); const n = 28, saddle = skirt[0];
    const low = ring(0, 0, saddle, saddle, n).map(([a, b]) => [a, v + b, H + Math.sqrt(Math.max(0, R * R - a * a)) + .004]);
    return this.solid([low, ...skirt.slice(1).map(([r, h]) => ring(0, 0, r, r, n).map(([a, b]) => [a, v + b, H + h]))], color, { open: true, gap: .06, crease: -.2, line: .9 });
  }

  // Flat work: on a flank, on a front, on a top.
  flank(a, list, style) { this.s.poly(list.map(([v, h]) => this.at(a, v, h)), { stroke: INK, sw: 1, ...style }); return this; }
  front(v, list, style) { this.s.poly(list.map(([a, h]) => this.at(a, v, h)), { stroke: INK, sw: 1, ...style }); return this; }
  many(points, closed, style) { this.s.path(points.map(l => Scene.d(this.s.cut(l.map(p => this.at(...p)), closed), closed)).join(''), { stroke: INK, sw: .8, cap: 'round', join: 'round', ...style }); return this; }
  flanks(a, lists, style) { return this.many(lists.map(l => l.map(([v, h]) => [a, v, h])), true, style); }
  flankLines(a, lists, style) { return this.many(lists.map(l => l.map(([v, h]) => [a, v, h])), false, style); }
  fronts(v, lists, style) { return this.many(lists.map(l => l.map(([a, h]) => [a, v, h])), true, style); }
  line(points, style) { this.s.line(points.map(p => this.at(...p)), style); return this; }
  /** A round bar or a rail: dark outline, metal, a light along it. */
  bar(points, m, color = STEEL, cap = 'round') { const w = this.px(points[0][1], m, 1), p = this.px(points.at(-1)[1], m, 1), k = (w + p) / 2; this.line(points, { sw: k + 1.5, cap }).line(points, { sw: k, stroke: color, cap }); if (k > 3) this.line(points, { sw: k * .28, stroke: '#fff', op: .5, cap }); return this; }
  letters(a, text, v, h, size, style) { const { side } = this; this.s.plane(this.at(a, 0, 0), [0, -side, 0]).text(text, side * v, h, size, { 'text-anchor': 'middle', 'font-weight': 700, ...style }); return this; }
  title(text, v, a, h, size, style) { this.s.plane(this.at(0, v, 0)).text(text, -this.side * a, h, size, { 'text-anchor': 'middle', 'font-weight': 700, ...style }); return this; }

  /** A strip round the boiler from v0 to v1: only the part that the eye can see. */
  hoop(v0, v1, H, r, fill, style) {
    const x = this.eye[0], y = this.eye[2] - H, c = Math.atan2(y, x) * 180 / Math.PI, w = Math.acos(Math.min(1, r / Math.hypot(x, y))) * 180 / Math.PI, l = arc(0, H, r, r, c - w, c + w, 30);
    this.s.poly([...l.map(([a, h]) => this.at(a, v0, h)), ...l.reverse().map(([a, h]) => this.at(a, v1, h))], { fill, stroke: fill, sw: .5, ...style }); return this;
  }
  band(v, H, r, color, line) { this.hoop(v - .055, v + .055, H, r, line).hoop(v - .038, v + .038, H, r, color); return this; }
  /** The light that runs along polished work at this angle. */
  gleam(v0, v1, a, h, r, angle, m = .06, op = .55) { const t = angle * Math.PI / 180, p = v => this.at(a + r * Math.cos(t), v, h + r * Math.sin(t)); this.s.poly([p(v0), p(v1)].flatMap((q, i) => { const w = this.px(i ? v1 : v0, m) / this.s.scale(q) / 2; return i ? [[q[0], q[1], q[2] - w], [q[0], q[1], q[2] + w]] : [[q[0], q[1], q[2] + w], [q[0], q[1], q[2] - w]]; }), { fill: '#fff3d6', op }); return this; }

  /** A reflection: a thin spindle of light. */
  streak(a, v0, v1, h, m, op) { const n = 10, up = steps(0, 1, n).map(t => [a, v0 + (v1 - v0) * t, h + m * Math.sin(t * Math.PI)]), low = steps(1, 0, n).map(t => [a, v0 + (v1 - v0) * t, h - m * Math.sin(t * Math.PI)]); this.s.poly([...up, ...low].map(p => this.at(...p)), { fill: '#d3d9e6', op }); return this; }

  /** A wheel between a0 and a1, the face that looks at the eye. */
  wheel(v, r, near, { color, spokes = 12, disc = false, line, weight = 0, crank } = {}) {
    const [i, o] = GAUGE, a0 = near ? i : -o, a1 = near ? o : -i, { eye } = this, tyre = .06, rim = r > .8 ? .075 : .06, q = r - tyre - rim, k = this.px(v, 1, 0, a1), N = k < 26 ? 16 : k < 48 ? 24 : r > .8 ? 56 : 36, face = (R, a = a1) => ring(v, r, R, R, N).map(([x, h]) => [a, x, h]);
    const tread = (R, inward, fill) => { const l = [], f = face(R), b = face(R, a0); f.forEach((p, k) => { const m = (k + 1) % N, n = [p[1] - v, p[2] - r], s = (eye[1] - p[1]) * n[0] + (eye[2] - p[2]) * n[1]; if (s * (inward ? -1 : 1) > 0) l.push([p, f[m], b[m], b[k]]); }); this.many(l, true, { fill, stroke: fill, sw: .7 }); };
    if (disc) this.many([face(r)], true, { fill: color }); else tread(q, true, dark(color, .55)); tread(r, false, '#77747c');
    const ringed = (A, B, fill, sw) => this.many([face(A), face(B)], true, { fill, sw, 'fill-rule': 'evenodd' });
    if (!disc) {
      const l = [], edge = []; for (let k = 0; k < spokes; k++) { const t = (k + .5) / spokes * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), m = (d, w) => [a1, v + c * d - s * w, r + s * d + c * w]; l.push([m(.1, .034), m(q + .01, .021), m(q + .01, -.021), m(.1, -.034)]); edge.push([m(.16, 0), m(q - .03, 0)]); }
      this.many(l, true, { fill: color, sw: .8 }).many(edge, false, { stroke: pale(color, .28), sw: this.px(v, .012, .5), op: .7 });
      if (weight) this.many([arc(v, r, q + .01, q + .01, weight - 24, weight + 24, 10).concat(arc(v, r, q * .72, q * .72, weight + 24, weight - 24, 10)).map(([x, h]) => [a1, x, h])], true, { fill: color, sw: .9 });
    }
    ringed(r, r - tyre, '#a7a5ac', 1); ringed(r - tyre, q, disc ? dark(color, .25) : color, .8); if (line) this.many([face(q + rim * .5)], true, { fill: 'none', stroke: line, sw: this.px(v, .01, .6) });
    if (disc && k > 26) { const l = []; for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2; l.push([[a1, v + Math.cos(t) * .2, r + Math.sin(t) * .2], [a1, v + Math.cos(t) * q, r + Math.sin(t) * q]]); } this.many(l, false, { sw: .7, op: .6 }); }
    if (k < 26) return this;
    // The boss stands out from the spokes; a driving wheel has the crank on it.
    if (crank) { const t = crank.at * Math.PI / 180, [x, h] = [v + Math.cos(t) * crank.r, r + Math.sin(t) * crank.r]; if (near) this.across(a1, a1 + .05, [...arc(v, r, .19, .19, crank.at + 90, crank.at + 270, 10), ...arc(x, h, .11, .11, crank.at - 90, crank.at + 90, 10)], color, { gap: .2 }); }
    const b = disc ? .16 : r > .8 ? .15 : .12, out = a1 + (near ? .06 : .02); this.axle(a1, out, v, r, b, disc ? '#5a565c' : color, { gap: .2 }).many([ring(v, r, b * .55, b * .55, 16).map(([x, h]) => [out, x, h])], true, { fill: '#8f8d94', sw: .8 });
    return this;
  }
  /** Two wheels on their axle, in their places. */
  pair(v, r, options = {}) {
    const [i, o] = GAUGE; this.part([-o, -i, v - r, v + r, 0, 2 * r], () => this.wheel(v, r, false, { ...options, line: undefined })).part([-i, i, v - .09, v + .09, r - .09, r + .09], () => this.axle(-i, i, v, r, .08, '#5b5860')).part([i, o + .06, v - r, v + r, 0, 2 * r], () => this.wheel(v, r, true, options));
    return this;
  }
  /** Buffers, both of them: a tapered case, the ram and the plate. They end at v. */
  buffers(v, h, back, color, face = STEEL, a = .87) {
    for (const m of [-a, a]) this.part([m - .22, m + .22, back, v, h - .22, h + .22], () => {
      this.box(m - .2, m + .2, back, back + .03, h - .19, h + .19, color).solid([[back + .03, .165], [back + .12, .15], [v - .15, .115], [v - .13, .13], [v - .12, .13]].map(([x, r]) => ring(m, h, r, r, 20).map(([p, q]) => [p, x, q])), color, { crease: .2, gap: .06 }).drum(v - .12, v - .045, m, h, .05, '#8b8990', { steps: 12 });
      this.solid([[v - .045, .15], [v - .03, .215], [v, .215]].map(([x, r]) => ring(m, h, r, r, 24).map(([p, q]) => [p, x, q])), face, { gap: .1, capShade: -.0 }).fronts(v + .001, [ring(m, h, .16, .16, 22), ring(m, h, .03, .03, 10)], { stroke: INK, sw: .7, op: .7 });
    });
    return this;
  }
  /** Hook, screw and links in the middle of the beam, and the two safety chains. */
  coupling(v, h) {
    const w = m => this.px(v, m, 1), at = (l, x) => l.map(([a, z]) => [a, x, z]);
    return this.part([-.38, .38, v, v + .16, h - .62, h + .12], () => {
      this.line(at([[0, h + .02], [.05, h + .05], [.08, h - .02], [.04, h - .09], [-.03, h - .06]], v + .1), { sw: w(.055) + 1.4 }).line(at([[0, h + .02], [.05, h + .05], [.08, h - .02], [.04, h - .09], [-.03, h - .06]], v + .1), { sw: w(.055), stroke: '#8e8c93' });
      for (const [a, n, z] of [[0, 1, h - .1], [-.33, 5, h - .02], [.33, 5, h - .02]]) { if (n === 1) { this.many([[[-.05, v + .12, z], [.05, v + .12, z], [.05, v + .12, z - .2], [-.05, v + .12, z - .2]]], true, { stroke: INK, sw: w(.03) + 1.4 }).many([[[-.05, v + .12, z], [.05, v + .12, z], [.05, v + .12, z - .2], [-.05, v + .12, z - .2]]], true, { stroke: '#8e8c93', sw: w(.03) }).bar([[0, v + .12, z - .16], [0, v + .12, z - .46]], .05, '#8e8c93').bar([[-.07, v + .12, z - .34], [.07, v + .12, z - .34]], .035, '#8e8c93'); continue; }
        for (let k = 0; k < n; k++) for (const p of [INK, '#8e8c93']) this.many([ring(a, z - k * .075, k % 2 ? .012 : .028, .05, 12).map(([x, q]) => [x, v + .06, q])], true, { stroke: p, sw: w(.017) + (p === INK ? 1.2 : 0) }); }
    });
  }
  /** An oil lamp on its iron. Answers where its flame is. */
  lamp(a, v, h, night, color, body = '#2b292f') {
    this.part([a - .13, a + .13, v - .12, v + .13, h - .06, h + .46], () => {
      this.box(a - .03, a + .03, v - .02, v + .02, h - .06, h, '#3a383e').box(a - .105, a + .105, v - .1, v + .1, h, h + .24, body, { gap: .09 });
      this.s.turned([[.1, .24], [.06, .3], [.055, .34], [.07, .345], [.05, .37]], this.at(a, v, h), body, { hatch: false, shine: .4 }); this.line(arc(a, h + .3, .1, .16, 10, 170, 12).map(([x, z]) => [x, v, z]), { sw: this.px(v, .02, 1) });
      this.solid([[v + .1, .085], [v + .13, .085]].map(([x, r]) => ring(a, h + .12, r, r, 18).map(([p, q]) => [p, x, q])), BRASS, { gap: .2 }).front(v + .131, ring(a, h + .12, .066, .066, 16), { fill: color ?? (night ? '#fff3bf' : '#d8d3b0'), sw: .8 }); if (!night) this.line(arc(a - .0, h + .12, .04, .04, 100, 170, 5).map(([x, z]) => [x, v + .132, z]), { stroke: '#fff', sw: 1.2 });
    });
    return this.s.project(this.at(a, v + .13, h + .12));
  }
  /** Heads of rivets along a row of points, big enough to be seen or not at all. */
  rivets(points, m = .022, color = '#6d6a72') { const l = points.map(p => { const [x, y] = this.s.project(this.at(...p)), k = m * this.s.scale(this.at(...p)); return k < .55 ? '' : `M${(x - k).toFixed(1)} ${y.toFixed(1)}a${k.toFixed(1)} ${k.toFixed(1)} 0 1 0 ${(2 * k).toFixed(1)} 0a${k.toFixed(1)} ${k.toFixed(1)} 0 1 0 ${(-2 * k).toFixed(1)} 0`; }); this.s.path(l.join(''), { fill: color, stroke: INK, sw: .5 }); return this; }
}
export const rect = (v0, v1, h0, h1) => [[v0, h0], [v1, h0], [v1, h1], [v0, h1]];
/** The same with round corners. */
export const soft = (v0, v1, h0, h1, r = .05) => { const [a, b] = [Math.min(v0, v1), Math.max(v0, v1)], q = Math.min(r, (b - a) / 2, (h1 - h0) / 2); return [...arc(b - q, h1 - q, q, q, 0, 90, 4), ...arc(a + q, h1 - q, q, q, 90, 180, 4), ...arc(a + q, h0 + q, q, q, 180, 270, 4), ...arc(b - q, h0 + q, q, q, 270, 360, 4)]; };
export const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

/** White steam: soft clouds, denser near where it comes out. */
export function steam(s, list, night, op = 1) {
  const f = s.soft(9), g = s.soft(3); s.group({ op }, () => {
    for (const [x, y, r] of list) s.raw(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="${hue('#fbf3e0', '#a7b0d8')}" opacity=".5" filter="${f}"/>`);
    for (const [x, y, r] of list) s.raw(`<circle cx="${(x - r * .15).toFixed(0)}" cy="${(y - r * .2).toFixed(0)}" r="${(r * .62).toFixed(0)}" fill="${hue('#fffaf0', '#c4cbea')}" opacity=".42" filter="${g}"/>`);
  });
}
