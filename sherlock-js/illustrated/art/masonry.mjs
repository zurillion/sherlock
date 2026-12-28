// A building as solid blocks that go into one another: walls, slopes of tiles, stacks. Of every
// face only what is outside the other blocks is left; then the eye decides which piece is painted
// first. So a roof meets a tower where the two really meet, from wherever one looks.
import { INK, Scene, box2, dark, mix, pale } from './kit.mjs';
import { SUN, sunlit } from './light.mjs';
import { KNOTS } from './pile.mjs';

const EPS = 1e-4, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const area = q => { let a = 0; q.forEach((p, i) => { const r = q[(i + 1) % q.length]; a += p[0] * r[1] - r[0] * p[1]; }); return a / 2; };
/** A convex outline cut by a line, [a, b, c] with a·x + b·y + c: what is on its positive side, and the rest. */
export function cutBy(q, [a, b, c]) {
  const v = q.map(p => a * p[0] + b * p[1] + c), pos = [], neg = []; if (v.every(d => d >= -EPS)) return [q, null]; if (v.every(d => d <= EPS)) return [null, q];
  q.forEach((p, i) => { const j = (i + 1) % q.length, r = q[j]; if (v[i] >= 0) pos.push(p); if (v[i] <= 0) neg.push(p); if (v[i] > 0 && v[j] < 0 || v[i] < 0 && v[j] > 0) { const t = v[i] / (v[i] - v[j]), m = [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]; pos.push(m); neg.push(m); } });
  const good = l => l.length > 2 && Math.abs(area(l)) > 1e-5 ? l : null; return [good(pos), good(neg)];
}
/** A convex outline inside another rectangle. */
export function within(q, [x0, y0, x1, y1]) { for (const l of [[1, 0, -x0], [-1, 0, x1], [0, 1, -y0], [0, -1, y1]]) { q = cutBy(q, l)[0]; if (!q) return null; } return q; }

export class Masonry {
  /** sun: towards it, in the measures of this building; veil: what the air does to a colour. */
  constructor(s, { name = 'house', sun = SUN, night = false, veil = c => c } = {}) { Object.assign(this, { s, name, sun, night, veil, solids: [], details: [], r: s.random }); }
  /** faces: [corners, seen from outside anticlockwise, look, key]. A face without a look only closes the block. */
  solid(faces, { ghost = false, soft = false } = {}) {
    const i = this.solids.length, list = faces.map(([p, look, key]) => { const n = unit(p.reduce((n, a, k) => { const b = p[(k + 1) % p.length]; return [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])]; }, [0, 0, 0])); const c = dot(n, p[0]), u = Math.abs(n[2]) > .999 ? unit([1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]]) : unit(cross([0, 0, 1], n)), v = cross(n, u), o = n.map(q => q * c); return { n, c, u, v, o, look, key, solid: i, q: p.map(a => { const d = a.map((q, k) => q - o[k]); return [dot(d, u), dot(d, v)]; }) }; });
    this.solids.push({ faces: list, ghost, soft, lo: [0, 1, 2].map(k => Math.min(...faces.flatMap(f => f[0].map(a => a[k])))), hi: [0, 1, 2].map(k => Math.max(...faces.flatMap(f => f[0].map(a => a[k])))) }); return this;
  }
  /** An upright outline (anticlockwise from above) from z0 to z1. looks: one, or one for each side; top and under. */
  prism(foot, z0, z1, looks, top, under, keys = []) { const n = foot.length, look = i => Array.isArray(looks) ? looks[i] : looks; return this.solid([...foot.map((a, i) => { const b = foot[(i + 1) % n]; return [[[...a, z0], [...b, z0], [...b, z1], [...a, z1]], look(i), keys[i]]; }), [foot.map(a => [...a, z1]), top], [foot.map(a => [...a, z0]).reverse(), under]]); }
  box([x0, y0, z0], [x1, y1, z1], looks, top = looks, under, keys) { return this.prism([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, looks, top, under, keys); }
  /** A section carried along x or y from a to b: the section is [across, height], anticlockwise seen from the end of larger x (or smaller y).  */
  carried(axis, section, a, b, looks, ends, options) {
    const at = axis === 'x' ? (t, [p, z]) => [t, p, z] : (t, [p, z]) => [p, t, z], n = section.length, list = section.map((p, i) => { const q = section[(i + 1) % n]; return [axis === 'x' ? [at(b, p), at(b, q), at(a, q), at(a, p)].reverse() : [at(a, p), at(a, q), at(b, q), at(b, p)].reverse(), looks[i]?.look ?? looks[i], looks[i]?.key]; });
    const e0 = section.map(p => at(a, p)), e1 = section.map(p => at(b, p)); return this.solid([...list, [axis === 'x' ? [...e0].reverse() : e0, ends[0]?.look ?? ends[0], ends[0]?.key], [axis === 'x' ? e1 : [...e1].reverse(), ends[1]?.look ?? ends[1], ends[1]?.key]], options);
  }
  /** Something flat on a face: `box` is the room it takes there, `key` the face. */
  detail(key, box, draw) { this.details.push({ key, box, draw }); return this; }

  pieces() {
    const eye = this.s.camera.at, out = []; for (const S of this.solids) for (const f of S.faces) {
      if (!f.look || dot(f.n, eye) - f.c <= 1e-3) continue; let list = [f.q];
      for (const [j, B] of this.solids.entries()) {
        if (B === S || B.ghost || !list.length || [0, 1, 2].some(k => B.lo[k] > S.hi[k] + EPS || B.hi[k] < S.lo[k] - EPS)) continue;
        // The line where each side of the block B meets this face; along a side of B itself the face is hidden, or it belongs to the first of the two.
        let same = null; const lines = []; for (const g of B.faces) { const l = [dot(g.n, f.u), dot(g.n, f.v), dot(g.n, f.o) - g.c]; if (Math.hypot(l[0], l[1]) < 1e-6) { if (l[2] > EPS) { same = 'out'; break; } if (l[2] > -EPS && dot(g.n, f.n) > 0 && j > S.faces[0].solid) { same = 'out'; break; } } else { const h = Math.hypot(l[0], l[1]); lines.push(l.map(v => v / h)); } } if (same) continue;
        list = list.flatMap(q => { const keep = []; let rest = q; for (const l of lines) { const [o, i] = cutBy(rest, l); if (o) keep.push(o); rest = i; if (!rest) break; } return rest ? keep : [q]; });
      }
      for (const q of list) out.push({ f, q });
    }
    return out;
  }
  paint() {
    const { s } = this, eye = s.camera.at; let list = this.pieces().map(p => this.measure(p)).filter(Boolean);
    // Two pieces that cross each other are cut where they cross.
    for (let cuts = 0, i = 0; i < list.length && cuts < 400; i++) for (let j = 0; j < list.length; j++) { if (i === j) continue; const p = list[i], q = list[j]; if (!apart(p, q) && hides(p, q) && hides(q, p)) { const g = q.f, f = p.f, l = [dot(g.n, f.u), dot(g.n, f.v), dot(g.n, f.o) - g.c], parts = cutBy(p.q, l).filter(Boolean); if (parts.length === 2) { cuts++; list.splice(i, 1, ...parts.map(q => this.measure({ f, q })).filter(Boolean)); i--; break; } } }
    for (const p of list) p.after = new Set(); for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const p = list[i], q = list[j]; if (apart(p, q)) continue; const a = hides(p, q), b = hides(q, p); if (a === b) continue; (a ? p : q).after.add(a ? q : p); }
    const order = [], left = [...list]; while (left.length) { let k = left.findIndex(p => !p.after.size); if (k < 0) { KNOTS.push(`${this.name}: ${left.slice(0, 4).map(p => p.f.key ?? p.f.look.name).join(' | ')}`); k = left.reduce((b, p, i) => p.after.size < left[b].after.size ? i : b, 0); } const [p] = left.splice(k, 1); order.push(p); for (const q of left) q.after.delete(p); }
    // A window belongs to the last piece of its wall that it touches.
    for (const d of this.details) { const p = order.findLast(p => p.f.key === d.key && touch(p.q, d.box)); if (p) (p.details ??= []).push(d); }
    for (const p of order) { const t = this.tone(p.f), sun = Math.max(0, dot(p.f.n, this.sun)), c = (q, k = 0) => this.veil(sunlit(k < 0 ? pale(dark(q, t), -k) : dark(q, Math.min(.9, t + k)), sun), p.depth), plane = s.plane(p.f.o, p.f.u, p.f.v), v = { c, k: p.k, depth: p.depth, r: this.r, night: this.night, sun, full: p.f.q, ink: this.veil(INK, p.depth), house: this }; p.f.look(plane, p.q, v); this.outline(plane, p, list, v); for (const d of p.details ?? []) d.draw(plane, v); }
    this.solids = []; this.details = []; return this;
  }
  /** Where a piece is on the screen; nothing if it is out of the picture. */
  measure({ f, q }) { const { s } = this, w = q.map(([a, b]) => f.o.map((o, i) => o + f.u[i] * a + f.v[i] * b)), c = s.cut(w, true); if (c.length < 3) return null; const x = c.map(p => p[0]), y = c.map(p => p[1]), box = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)], win = s.pane ?? [-40, -40, s.width + 40, s.height + 40]; if (box[2] < win[0] || box[0] > win[2] || box[3] < win[1] || box[1] > win[3]) return null; const m = w.reduce((a, p) => a.map((v, i) => v + p[i] / w.length), [0, 0, 0]), depth = Math.max(.4, s.view(m)[1]); return { f, q, w, screen: c, box, depth, k: s.camera.f / depth }; }
  tone(f) { const t = dot(f.n, this.sun), k = this.night ? .6 : 1; return f.n[2] < -.5 ? .5 : t > 0 ? .02 + .1 * k * (1 - t) : .13 + .14 * k * Math.min(1, -t * 1.4); }
  /** The true edges of a piece: not where it was only cut in two, and not between two walls in one plane. */
  outline(plane, p, list, v) {
    const near = list.filter(q => q !== p && q.f.look === p.f.look && Math.abs(q.f.c - p.f.c) < 1e-3 && dot(q.f.n, p.f.n) > .9999), out = [], onto = q => q.f === p.f ? q.q : q.w.map(a => { const d = a.map((x, i) => x - p.f.o[i]); return [dot(d, p.f.u), dot(d, p.f.v)]; }), others = near.map(onto);
    // On something round the lines between two of its sides are not drawn: only its foot, its top and its outline.
    const soft = this.solids[p.f.solid].soft, mates = soft ? list.filter(q => q !== p && q.f.solid === p.f.solid) : [], shared = m => mates.some(q => q.w.some((c, j) => { const d = q.w[(j + 1) % q.w.length], e = d.map((x, k) => x - c[k]), t = Math.max(0, Math.min(1, dot(m.map((x, k) => x - c[k]), e) / (dot(e, e) || 1))); return Math.hypot(...m.map((x, k) => x - c[k] - e[k] * t)) < .01; }));
    p.q.forEach((a, i) => { const b = p.q[(i + 1) % p.q.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .005) return; if (soft && shared(p.w[i].map((x, k) => (x + p.w[(i + 1) % p.w.length][k]) / 2))) return; const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let free = [[0, L]];
      for (const q of others) q.forEach((c, j) => { const d = q[(j + 1) % q.length], h = e => (e[0] - a[0]) * u[1] - (e[1] - a[1]) * u[0]; if (Math.abs(h(c)) > .004 || Math.abs(h(d)) > .004) return; const [t0, t1] = [c, d].map(e => (e[0] - a[0]) * u[0] + (e[1] - a[1]) * u[1]).sort((x, y) => x - y); free = free.flatMap(([x, y]) => t1 <= x || t0 >= y ? [[x, y]] : [[x, t0], [t1, y]].filter(([m, n]) => n - m > .01)); });
      for (const [x, y] of free) out.push([[a[0] + u[0] * x, a[1] + u[1] * x], [a[0] + u[0] * y, a[1] + u[1] * y]]); });
    if (out.length) plane.lines(out, { stroke: v.ink, sw: +Math.max(.5, Math.min(1.3, p.k / 28)).toFixed(2) });
  }
}
/** p can hide q: q is not all on the eye's side of p, and p not all beyond q. */
const hides = (p, q) => !(q.w.every(a => dot(p.f.n, a) - p.f.c >= -1e-3) || p.w.every(a => dot(q.f.n, a) - q.f.c <= 1e-3));
/** Two outlines on the screen with a line between them. */
function apart(p, q) {
  if (p.box[0] >= q.box[2] - .05 || q.box[0] >= p.box[2] - .05 || p.box[1] >= q.box[3] - .05 || q.box[1] >= p.box[3] - .05) return true;
  for (const [a, b] of [[p.screen, q.screen], [q.screen, p.screen]]) { const turn = Math.sign(area(a)) || 1; for (let i = 0; i < a.length; i++) { const c = a[i], d = a[(i + 1) % a.length], nx = (d[1] - c[1]) * turn, ny = (c[0] - d[0]) * turn, l = Math.hypot(nx, ny); if (l > .01 && b.every(e => ((e[0] - c[0]) * nx + (e[1] - c[1]) * ny) / l >= -.06)) return true; } }
  return false;
}
function touch(q, [x0, y0, x1, y1]) { return Boolean(within(q, [x0, y0, x1, y1])); }

// ------------------------------------------------------------------ roofs, over the plan of leatherhead.mjs
const TILES = .13;
/** The block of a house with its roof: walls from z0 to the slopes, slopes with eaves that stand out. `side` gives the look of each wall, 'S' 'E' 'N' 'W'. */
export function block(m, { rect: [x0, y0, x1, y1], low, top, axis, lean, hip, porch, open }, z0, { wall, roof, soffit, edge, board = null, over = .35, verge = over, tag = '' }) {
  const key = d => ({ look: wall, key: d + tag }), rim = { look: edge ?? soffit };
  if (axis === 'tip' || hip) {
    const h = Math.min(y1 - y0, x1 - x0) / 2, k = (top - low) / h, z = low - k * over * .5, my = (y0 + y1) / 2, mx = (x0 + x1) / 2, a = hip ? [x0 + h, my, top] : [mx, my, top], b = hip ? [x1 - h, my, top] : a, o = over, q = [[x0 - o, y0 - o, z], [x1 + o, y0 - o, z], [x1 + o, y1 + o, z], [x0 - o, y1 + o, z]];
    m.box([x0, y0, z0], [x1, y1, low], ['S', 'E', 'N', 'W'].map(() => wall), null, null, ['S', 'E', 'N', 'W'].map(d => d + tag)); m.box([x0 - o, y0 - o, z - .16], [x1 + o, y1 + o, z], edge ?? soffit, null, soffit);
    return m.solid([[hip ? [q[0], q[1], b, a] : [q[0], q[1], a], roof], [[q[1], q[2], b], roof], [hip ? [q[2], q[3], a, b] : [q[2], q[3], a], roof], [[q[3], q[0], a], roof], [[q[3], q[2], q[1], q[0]]]]);
  }
  if (lean) {
    const X = lean === 'N' || lean === 'S', run = X ? y1 - y0 : x1 - x0, k = (top - low) / run, far = { N: t => y1 - t, S: t => y0 + t, W: t => x0 + t, E: t => x1 - t }[lean], flip = l => lean === 'N' || lean === 'E' ? l : [...l].reverse(), [a, b] = X ? [x0, x1] : [y0, y1], E = X ? ['W', 'E'] : ['S', 'N'], back = { N: 'S', S: 'N', W: 'E', E: 'W' }[lean];
    // Sections go round with the low side at larger values for N and E, at smaller ones for S and W.
    const sec = l => flip(l.map(([t, z]) => [far(t), z])), looks = (l, n = l.length) => lean === 'N' || lean === 'E' ? l : Array.from({ length: n }, (_, i) => l[(2 * n - 2 - i) % n]);
    if (!open) m.carried(X ? 'x' : 'y', sec([[run, z0], [0, z0], [0, low], [run, top]]), a, b, looks([null, key(lean), null, key(back)]), X || true ? [key(E[0]), key(E[1])] : []);
    const o = over, e = verge * .5; return m.carried(X ? 'x' : 'y', sec([[run, top], [-o, low - k * o], [-o, low - k * o + TILES], [run, top + TILES]]), a - e, b + e, looks([soffit, rim, roof, null]), [rim, rim]);
  }
  const X = axis === 'x', [p0, p1] = X ? [y0, y1] : [x0, x1], [a, b] = X ? [x0, x1] : [y0, y1], h = (p1 - p0) / 2, mid = (p0 + p1) / 2, k = (top - low) / h, sides = X ? ['S', 'N'] : ['W', 'E'], ends = X ? ['W', 'E'] : ['S', 'N'];
  if (!open) m.carried(axis, [[p0, z0], [p1, z0], [p1, low], [mid, top], [p0, low]], a, b, [null, key(sides[1]), null, null, key(sides[0])], [key(ends[0]), key(ends[1])]);
  const A = porch ? a : a - verge, B = b + verge; m.carried(axis, [[mid, top], [p1 + over, low - k * over], [p1 + over, low - k * over + TILES], [mid, top + TILES]], A, B, [soffit, rim, roof, null], [rim, rim]);
  m.carried(axis, [[p0 - over, low - k * over], [mid, top], [mid, top + TILES], [p0 - over, low - k * over + TILES]], A, B, [soffit, null, roof, rim], [rim, rim]);
  // The boards along the gable.
  if (board) for (const [t, s] of porch ? [[B, 1]] : [[A, -1], [B, 1]]) { const D = board.deep ?? .3, w = .06, [c, d] = s < 0 ? [t, t + w] : [t - w, t]; m.carried(axis, [[mid, top - D], [p1 + over, low - k * over - D], [p1 + over, low - k * over], [mid, top]], c, d, [board.look, board.look, null, null], [board.look, board.look]); m.carried(axis, [[p0 - over, low - k * over - D], [mid, top - D], [mid, top], [p0 - over, low - k * over]], c, d, [board.look, null, null, board.look], [board.look, board.look]); }
  return m;
}
/** A stack from the ground up, with its cap and pots. */
export function chimney(m, [x, y, w, d, top], z0, { brick, cap, pot }) {
  m.box([x, y, z0], [x + w, y + d, top - .34], brick, null, null); m.box([x - .07, y - .07, top - .34], [x + w + .07, y + d + .07, top - .16], cap, cap, cap); m.box([x - .14, y - .14, top - .16], [x + w + .14, y + d + .14, top], cap, cap, cap);
  const n = Math.max(1, Math.round(Math.max(w, d) / .55)); for (let i = 0; i < n; i++) { const u = (i + .5) / n, cx = x + (w >= d ? u * w : w / 2), cy = y + (w >= d ? d / 2 : u * d), ring = q => Array.from({ length: 6 }, (_, k) => { const a = (k + .5) * Math.PI / 3; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }); m.prism(ring(.13), top, top + .5, pot, null); m.prism(ring(.17), top + .5, top + .58, pot, pot); }
  return m;
}
/** A round (or many-sided) block that may narrow upwards: turrets, domes, the drums of a column. */
export function drum(m, [x, y], r0, r1, z0, z1, look, { n = 14, top = null, under = null, key, from = .5, soft = true } = {}) {
  const p = (r, z) => Array.from({ length: n }, (_, i) => { const a = (i + from) * 2 * Math.PI / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; }), a = p(Math.max(r0, 1e-3), z0), b = p(Math.max(r1, 1e-3), z1), tip = r1 < .02;
  return m.solid([...a.map((q, i) => { const j = (i + 1) % n; return [tip ? [q, a[j], [x, y, z1]] : [q, a[j], b[j], b[i]], look, key && key + i]; }), ...(tip ? [] : [[b, top]]), [[...a].reverse(), under]], { soft });
}
/** A block on a rectangle that narrows by `inset` on every side: a mansard, a spire, an obelisk. */
export function frustum(m, [x0, y0, x1, y1], z0, z1, inset, look, top = null, under = null, keys = []) {
  const e = Math.min(inset, (x1 - x0) / 2 - .01, (y1 - y0) / 2 - .01), a = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], b = [[x0 + e, y0 + e, z1], [x1 - e, y0 + e, z1], [x1 - e, y1 - e, z1], [x0 + e, y1 - e, z1]];
  return m.solid([...a.map((q, i) => { const j = (i + 1) % 4; return [[q, a[j], b[j], b[i]], look, keys[i]]; }), [b, top], [[...a].reverse(), under]]);
}
export { box2, mix, Scene };
