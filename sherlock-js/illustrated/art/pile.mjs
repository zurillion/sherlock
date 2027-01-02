// Solid pieces in one room, or in one piece of furniture: each says what room it takes, and the
// eye decides which is painted first. Nothing has to be put in order by hand.
import { box2 } from './kit.mjs';

/** The name of who is there only when the game is over: nobody goes to look at a thing among them (spots.mjs). */
export const OVER = 'person, when it is over';
const EPS = 2e-3, PERSON = /^person/;
/** The pieces that hid each other in a circle, for the test: there must be none. */
export const KNOTS = [];

export class Pile {
  constructor(s, name = '') { Object.assign(this, { s, name, parts: [] }); }
  /** foot: [x0, y0, x1, y1], or the corners of a convex outline, or the two ends of a wall;
   *  z: how low and how high. Where two pieces share the same room, the first comes first. */
  add(foot, z, draw, name = '') {
    if (foot[0]?.foot) { // A thing of several solids, painted in one go: it is behind another when all of them are.
      const all = foot.map(q => new Pile(this.s).add(q.foot, q.z, null).parts[0]), pts = all.flatMap(q => q.foot); this.parts.push({ all, foot: pts, z: [Math.min(...all.map(q => q.z[0])), Math.max(...all.map(q => q.z[1]))], draw, name }); return this;
    }
    let f = typeof foot[0] === 'number' ? box2(foot[0], foot[1], foot[2] - foot[0], foot[3] - foot[1]) : foot;
    if (f.length > 2 && f.reduce((a, p, i) => { const q = f[(i + 1) % f.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) f = [...f].reverse();
    this.parts.push({ foot: f, z, draw, name }); return this;
  }

  // What furniture is made of. Everything is in the measures of the piece itself.
  box([x, y, z], [w, d, h], color, options = {}) { return this.add([x, y, x + w, y + d], [z, z + h], () => this.s.box([x, y, z], [w, d, h], color, { hatch: false, ...options })); }
  turned(profile, [x, y, z], color, options) { const r = Math.max(...profile.map(p => p[0])), h = profile.map(p => p[1]); return this.add([x - r, y - r, x + r, y + r], [z + Math.min(...h), z + Math.max(...h)], () => this.s.turned(profile, [x, y, z], color, { hatch: false, ...options })); }
  loft(rings, color, options) { const [x0, x1, y0, y1, z0, z1] = room(rings.flat()); return this.add([x0, y0, x1, y1], [z0, z1], () => this.s.loft(rings, color, options)); }
  /** A section carried from one height to another. */
  slab(outline, z, h, color, options) { return this.loft([z, z + h].map(q => outline.map(([x, y]) => [x, y, q])), color, { gap: 9, ...options }); }
  /** A profile (across, height) carried from y0 to y1, or, with `along: 'x'`, a profile (depth, height) from x0 to x1. */
  bar(profile, a, b, color, { along = 'y', ...options } = {}) { return this.loft([a, b].map(q => profile.map(([p, h]) => along === 'y' ? [p, q, h] : [q, p, h])), color, { gap: 9, ...options }); }

  paint() {
    const { s } = this, eye = s.camera.at, win = s.pane ?? [-1e9, -1e9, 1e9, 1e9], list = [];
    for (const [i, p] of this.parts.entries()) {
      const v = p.foot.flatMap(([x, y]) => p.z.map(z => s.view([x, y, z]))); if (v.every(q => q[1] < .12)) continue;
      const c = v.map(q => s.flat([q[0], Math.max(q[1], .05), q[2]])), x = c.map(q => q[0]), y = c.map(q => q[1]), seen = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)];
      if (seen[1] < win[0] || seen[0] > win[2] || seen[3] < win[1] || seen[2] > win[3]) continue; list.push({ ...p, i, seen, far: Math.min(...v.map(q => q[1])), after: new Set() });
    }
    list.forEach((p, i) => { for (let j = i + 1; j < list.length; j++) { const q = list[j]; if (p.seen[0] > q.seen[1] || q.seen[0] > p.seen[1] || p.seen[2] > q.seen[3] || q.seen[2] > p.seen[3]) continue; let a = rests(p, q, eye), b = rests(q, p, eye); if (!a && !b && (p.core || q.core)) { const m = p.core ?? p, n = q.core ?? q; a = rests(m, n, eye); b = rests(n, m, eye); } if (a && b) continue; if (a || !b) q.after.add(p); else p.after.add(q); } });
    // People come last, the farthest first, as soon as nothing else can go before them: so whoever goes among them later, bent over a thing, has behind him all that is farther.
    // `painted` keeps where in the drawing each piece begins and ends: who comes to look at a thing is put between two of them (spots.mjs).
    this.painted = []; const left = [...list]; while (left.length) {
      let k = left.findIndex(p => !p.after.size && !PERSON.test(p.name)); if (k < 0) k = left.reduce((b, p, i) => (p.after.size || b >= 0 && left[b].far >= p.far ? b : i), -1); if (k < 0) { const walk = [left[0]]; for (;;) { const next = [...walk.at(-1).after][0], i = walk.indexOf(next); if (i >= 0) { KNOTS.push(`${this.name}: ${walk.slice(i).map(p => p.name || p.foot.flat().map(v => +v.toFixed(2)).join(' ')).join(' | ')}`); break; } walk.push(next); } k = left.reduce((b, p, i) => p.after.size < left[b].after.size ? i : b, 0); }
      const [p] = left.splice(k, 1); p.from = s.out.length; p.draw(s); p.to = s.out.length; this.painted.push(p); for (const q of left) q.after.delete(p);
    }
    this.parts = []; return this;
  }
}
const room = pts => { const r = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity]; for (const p of pts) for (let k = 0; k < 3; k++) { r[2 * k] = Math.min(r[2 * k], p[k]); r[2 * k + 1] = Math.max(r[2 * k + 1], p[k]); } return r; };

/** p cannot hide q. */
export const rests = (p, q, eye) => (p.all ?? [p]).every(a => (q.all ?? [q]).every(b => behind(a, b, eye)));
/** True when a flat surface parts the two and the eye is on q's side of it: then p cannot hide q. */
function behind(p, q, eye) {
  if (p.z[1] <= q.z[0] + EPS && eye[2] >= p.z[1] - EPS || p.z[0] >= q.z[1] - EPS && eye[2] <= p.z[0] + EPS) return true;
  const parts = (a, b, sign) => a.foot.some((u, i) => {
    const v = a.foot[(i + 1) % a.foot.length], l = Math.hypot(v[0] - u[0], v[1] - u[1]); if (l < 1e-9) return false; const n = [(v[1] - u[1]) / l, (u[0] - v[0]) / l], c = u[0] * n[0] + u[1] * n[1], e = eye[0] * n[0] + eye[1] * n[1] - c;
    return sign * e >= -EPS && b.foot.every(w => w[0] * n[0] + w[1] * n[1] - c >= -EPS);
  });
  // Along a side of p the eye must be beyond it, with q; along a side of q it must be on q's own side.
  return parts(p, q, 1) || parts(q, p, -1);
}

/** Furniture in its own measures: `at` is its origin in the room, `turn` its turn anticlockwise. */
export function build(s, at, turn, name, make) { return s.frame(at, turn, () => { const q = new Pile(s, name); make(q); q.paint(); }); }
