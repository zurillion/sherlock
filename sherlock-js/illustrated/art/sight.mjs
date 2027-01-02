// The lie of the land as one eye sees it. The ground is measured along columns of the picture, from
// the feet to the horizon: so one knows what a rise hides, and can lay on the ground a path, a
// stream or a shadow with its true edge, by asking of each point only how far inside it is.
import { WATER, ground } from '../area/leatherhead.mjs';
import { INK, Scene } from './kit.mjs';
import { NOW } from './light.mjs';

export const surface = (x, y) => Math.max(ground(x, y), WATER), STEP = 8, FAR = 260;
/** Finer near the eye, where a bank is large in the picture. */
const DEPTHS = []; for (let d = .9; d < FAR; d *= d < 45 ? 1.02 : 1.05) DEPTHS.push(d);
const row = d => { let a = 0, b = DEPTHS.length - 1; while (a < b) { const m = a + b + 1 >> 1; if (DEPTHS[m] <= d) a = m; else b = m - 1; } return a; };

export class Sight {
  constructor(s) {
    const { camera: c, pane } = s, [left, , right, foot] = pane ?? [0, 0, s.width, s.height], x0 = Math.floor((left - 4) / STEP) * STEP, x1 = Math.ceil((right + 4) / STEP) * STEP; this.s = s; this.x0 = x0; this.cols = (x1 - x0) / STEP + 1; this.foot = foot;
    this.depth = DEPTHS; this.rows = this.depth.length; const n = this.cols * this.rows; this.X = new Float64Array(n); this.Y = new Float64Array(n); this.Z = new Float64Array(n); this.y = new Float64Array(n); this.top = new Float64Array(n);
    for (let i = 0; i < this.cols; i++) { const u = (x0 + i * STEP - c.cx) / c.f; let best = Infinity; for (let j = 0; j < this.rows; j++) { const d = this.depth[j], k = i * this.rows + j, X = c.at[0] + (u * s.cos + s.sin) * d, Y = c.at[1] + (s.cos - u * s.sin) * d, z = surface(X, Y); this.X[k] = X; this.Y[k] = Y; this.Z[k] = z; this.y[k] = c.hy - c.f * (z - c.at[2]) / d; best = Math.min(best, this.y[k]); this.top[k] = best; } }
  }
  at(i, j) { return i * this.rows + j; }
  /** How high the ground nearer than a depth reaches in a column of the picture. */
  crest(x, d) {
    const u = Math.max(0, Math.min(this.cols - 1.001, (x - this.x0) / STEP)), i = Math.floor(u), t = u - i, j = row(d), a = this.top[this.at(i, j)], b = this.top[this.at(i + 1, j)]; return a + (b - a) * t;
  }
  /** What is left in sight of something that stands at a depth: nothing to cut, or the outline above the ground in front of it. */
  above(box, d) {
    const [x0, y0, x1, y1] = box, l = []; let cut = false; for (let x = Math.max(x0 - STEP, this.x0); x <= Math.min(x1 + STEP, this.x0 + (this.cols - 1) * STEP); x += STEP) { const y = this.crest(x, d); if (y < y1 - .8) cut = true; l.push([x, y]); }
    if (!cut || l.length < 2) return null; return [[l[0][0] - 1, y0 - 60], [l.at(-1)[0] + 1, y0 - 60], ...slim(l, .5).reverse()];
  }
  /** The part of the ground in sight where `f(x, y, z)` is more than nothing, as one outline, and its edges as lines. */
  cover(f, { near = 0, far = FAR } = {}) {
    const { rows, cols, top, y } = this, v = new Float64Array(cols * rows).fill(-1), put = (a, b) => [a[0] + (b[0] - a[0]) * a[2] / (a[2] - b[2]), a[1] + (b[1] - a[1]) * a[2] / (a[2] - b[2])], cells = [], edges = [];
    const j0 = Math.max(0, this.depth.findIndex(d => d >= near)), j1 = this.depth.findLastIndex(d => d <= far); for (let i = 0; i < cols; i++) for (let j = j0; j <= j1; j++) { const k = this.at(i, j); v[k] = f(this.X[k], this.Y[k], this.Z[k]); if (!Number.isFinite(v[k])) v[k] = -1; }
    for (let j = j0; j < j1; j++) for (let i = 0; i + 1 < cols; i++) {
      const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const k = this.at(a, b); return [this.x0 + a * STEP, top[k], v[k], y[k] <= top[k] + .01]; }); if (q.every(p => p[2] <= 0) || q.every(p => !p[3]) || q[0][1] - q[3][1] < .02 && q[1][1] - q[2][1] < .02 || Math.min(q[2][1], q[3][1]) > this.foot + 20) continue;
      if (q.every(p => p[2] > 0)) { const last = cells.at(-1); if (last?.run && last.j === j && last.i1 === i) { last.near.push([q[1][0], q[1][1]]); last.back.push([q[2][0], q[2][1]]); last.i1 = i + 1; } else cells.push({ run: true, j, i1: i + 1, near: [q[0], q[1]].map(p => p.slice(0, 2)), back: [q[3], q[2]].map(p => p.slice(0, 2)) }); continue; }
      const out = [], cut = []; q.forEach((a, k) => { const b = q[(k + 1) % 4]; if (a[2] > 0) out.push([a[0], a[1]]); if (a[2] > 0 !== b[2] > 0) { const p = put(a, b); out.push(p); cut.push(p); } }); if (out.length > 2) cells.push({ pts: out }); for (let k = 0; k + 1 < cut.length; k += 2) edges.push([cut[k], cut[k + 1]]);
    }
    return { d: cells.map(c => Scene.d(c.run ? [...slim(c.near), ...slim(c.back).reverse()] : c.pts, true)).join(''), lines: chain(edges) };
  }
  /** Points of the ground in sight, scattered evenly over the picture where `f` is more than nothing. */
  pick(n, r, f = () => 1, { near = 0, far = FAR } = {}) {
    const out = [], { rows, top, y } = this; for (let q = 0; q < n; q++) {
      const i = Math.floor(r() * this.cols), a = this.at(i, 0), low = Math.min(this.foot + 6, top[a]), high = top[a + rows - 1], v = high + r() * (low - high); let lo = 0, hi = rows - 1; while (lo < hi) { const m = lo + hi >> 1; if (top[a + m] > v) lo = m + 1; else hi = m; }
      const k = a + lo, d = this.depth[lo]; if (d < near || d > far || y[k] > top[k] + .01 || !(f(this.X[k], this.Y[k], this.Z[k]) > 0)) continue; out.push({ x: this.x0 + (i + r() - .5) * STEP, y: top[k], at: [this.X[k], this.Y[k], this.Z[k]], d, k: this.s.camera.f / d });
    } return out;
  }
  /** A colour on the ground, as the fog of the other night leaves it from here to the horizon. */
  fog(c) { const { f, hy, at: [x, y, z] } = this.s.camera; return NOW.gloom && c?.startsWith('#') ? this.s.shaded(c, { x: 0, y: 1, at: d => hy + f * (z - surface(x, y)) / d }) : c; }
  /** Fills it, and draws its edge. */
  lay(f, { fill, ...style }, edge, range) { const { d, lines } = this.cover(f, range); style = { fill: this.fog(fill), ...style }; if (edge) edge = { ...edge, stroke: this.fog(edge.stroke ?? INK) }; if (d) this.s.path(d, style.stroke ? style : { stroke: style.fill, sw: .5, ...style }); if (edge && lines.length) this.s.path(lines.map(l => Scene.d(l)).join(''), { stroke: INK, sw: 1, cap: 'round', join: 'round', ...edge }); return this; }
  /** Where the ground turns away and hides what is behind: the brows of the banks. */
  brows({ step = .35 } = {}) {
    const { rows, cols, top, y } = this, list = []; let open = [];
    for (let i = 0; i < cols; i++) { const here = []; for (let j = 1; j + 1 < rows; j++) { const k = this.at(i, j); if (y[k] <= top[k] + .01 && y[k + 1] > top[k] + .3) { let m = j + 1; while (m < rows - 1 && y[this.at(i, m)] > top[k]) m++; if (this.depth[m] - this.depth[j] > step && this.depth[m] / this.depth[j] > 1.12) here.push({ p: [this.x0 + i * STEP, top[k]], d: this.depth[j] }); j = m; } }
      const next = []; for (const h of here) { const o = open.find(o => !o.used && Math.abs(Math.log(o.d / h.d)) < .16 && Math.abs(o.l.at(-1)[1] - h.p[1]) < 14); if (o) { o.used = true; o.l.push(h.p); o.d = h.d; next.push(o); } else { const n = { l: [h.p], d: h.d }; list.push(n); next.push(n); } } open = next.map(o => ({ ...o, used: false, l: o.l })); }
    return list.filter(o => o.l.length > 2).map(o => slim(o.l, .6));
  }
}
/** The same line with fewer points. */
export function slim(l, e = .25) {
  if (l.length < 3) return l; const [a, b] = [l[0], l.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; let far = 0, at = 0; for (let i = 1; i < l.length - 1; i++) { const d = Math.abs((l[i][0] - a[0]) * dy - (l[i][1] - a[1]) * dx) / n; if (d > far) { far = d; at = i; } } return far <= e ? [a, b] : [...slim(l.slice(0, at + 1), e).slice(0, -1), ...slim(l.slice(at), e)];
}
/** Short edges joined end to end. */
function chain(edges) {
  const key = p => `${Math.round(p[0] * 20)},${Math.round(p[1] * 20)}`, ends = new Map(), used = new Set(), out = []; edges.forEach((e, i) => e.forEach(p => { const k = key(p); if (!ends.has(k)) ends.set(k, []); ends.get(k).push(i); }));
  const grow = l => { for (;;) { const k = key(l.at(-1)), i = ends.get(k)?.find(i => !used.has(i)); if (i === undefined) return l; used.add(i); const [a, b] = edges[i]; l.push(key(a) === k ? b : a); } };
  edges.forEach((e, i) => { if (used.has(i)) return; used.add(i); const l = grow([...e]); out.push(slim([...grow([...e].reverse()).slice(2).reverse(), ...l], .35)); }); return out;
}
