// Is every picture possible? node illustrated/check.mjs [scene]
// The drawings are painted from the back to the front. This check paints them again on a
// coarse grid, with the true distance of every surface, and lists what covers something
// that stands nearer to the eye, and the edges that show although a surface hides them.
import { fileURLToPath } from 'node:url';
import { Plane, Scene } from './art/kit.mjs';

const CELL = 4, SLACK = .14, FEW = 5; // Pixels for a cell; metres that are not worth a word, and cells.

/** Draws a scene and returns its mistakes, the largest first. In `map.depth` it leaves how far every cell of the picture is. */
export function audit(draw, light = 'morning', undersides = false, map = {}) {
  const W = 1600 / CELL, H = 720 / CELL, depth = new Float64Array(W * H).fill(Infinity), who = new Array(W * H).fill(null), wrong = new Array(W * H).fill(null), cut = new Array(W * H).fill(null), under = new Array(W * H).fill(null), faults = new Map(), masks = [], keep = {};
  let off = 0, solid = null;
  const place = () => (Error().stack.split('\n').filter(l => l.includes('/art/') && !l.includes('/art/kit.mjs')).slice(0, 3).map(l => l.match(/art\/([\w-]+\.mjs:\d+)/)?.[1]).join(' < '));
  const cells = points => { // The cells whose middle is inside an outline on the screen.
    const list = [], q = points.map(([x, y]) => [x / CELL - .5, y / CELL - .5]), y0 = Math.max(0, Math.ceil(Math.min(...q.map(p => p[1])))), y1 = Math.min(H - 1, Math.floor(Math.max(...q.map(p => p[1]))));
    for (let y = y0; y <= y1; y++) { const xs = []; q.forEach((a, i) => { const b = q[(i + 1) % q.length]; if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i])); x <= Math.min(W - 1, xs[i + 1]); x++) list.push(y * W + x); }
    return masks.length ? list.filter(c => masks.every(m => m.has(c))) : list;
  };
  // `depth` is the nearest surface met so far in a cell. What is painted later takes the fault of a cell away, or gives it another.
  const total = list => list.forEach((f, c) => { if (!f) return; const key = `${f.kind} ${f.at}`, all = faults.get(key) ?? { ...f, cells: 0, x: 0, y: 0, by: 0 }; all.cells++; all.x += (c % W) * CELL; all.y += Math.floor(c / W) * CELL; all.by = Math.max(all.by, f.by); faults.set(key, all); });
  /** The distance of a flat surface in every direction; null if its points are not on one plane. */
  const plane = (s, points) => {
    const v = points.map(p => s.view(p)), n = [0, 0, 0], m = [0, 0, 0]; v.forEach((a, i) => { const b = v[(i + 1) % v.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); for (let k = 0; k < 3; k++) m[k] += a[k] / v.length; });
    const l = Math.hypot(...n); if (l < 1e-9) return null; const u = n.map(q => q / l), c = u[0] * m[0] + u[1] * m[1] + u[2] * m[2], { f, cx, hy } = s.camera;
    if (v.some(a => Math.abs(a[0] * u[0] + a[1] * u[1] + a[2] * u[2] - c) > .05)) return null;
    return i => { const X = ((i % W + .5) * CELL - cx) / f, Z = (hy - (Math.floor(i / W) + .5) * CELL) / f; return c / (u[0] * X + u[1] + u[2] * Z); };
  };
  const paint = (list, far) => { const at = place(); for (const c of list) { cut[c] = under[c] = null; const d = far ? far(c) : Infinity; if (!(d < 1e6)) { depth[c] = Infinity; wrong[c] = null; who[c] = at; continue; } if (d > depth[c] + SLACK + depth[c] * .012) wrong[c] = { kind: 'covers', at, by: d - depth[c], over: who[c] }; else { wrong[c] = null; if (d <= depth[c]) { depth[c] = Math.max(d, 0); who[c] = at; } } } };
  const opaque = style => style?.fill && style.fill !== 'none' && (style.op ?? 1) >= .85;
  // What is measured here is not drawn: a scene that keeps what it draws of each thing (art/spots.mjs) must not hear of it.
  const apart = (s, measure) => s.unnamed ? s.unnamed(measure) : measure();
  const poly = (s, points, style) => apart(s, () => { if (off || !opaque(style)) return; const seen = s.cut(points, true); if (seen.length > 2) { const p = plane(s, points); paint(cells(seen), p); } });
  const line = (s, whole) => apart(s, () => { if (off) return; const points = s.lower(whole); for (let i = 0; i + 1 < points.length; i++) { const a = s.view(points[i]), b = s.view(points[i + 1]), n = 40; let last = -1; for (let k = 0; k <= n; k++) { const t = k / n, d = 1 / ((1 - t) / Math.max(a[1], .12) + t / Math.max(b[1], .12)); if (a[1] < .12 || b[1] < .12) return; const pa = s.flat(a), pb = s.flat(b), x = Math.floor((pa[0] + (pb[0] - pa[0]) * t) / CELL), y = Math.floor((pa[1] + (pb[1] - pa[1]) * t) / CELL), c = y * W + x; if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1 || c === last || masks.some(m => !m.has(c))) continue; last = c; const near = Math.max(...[c, c - 1, c + 1, c - W, c + W].map(q => depth[q])); if (d > near + SLACK + near * .012) cut[c] ??= { kind: 'shows through', at: place(), by: d - near, over: who[c] }; } } });
  const swap = (type, name, make) => { const old = type.prototype[name]; keep[name + (type === Plane ? '/p' : '')] = [type, name, old]; type.prototype[name] = make(old); };
  swap(Scene, 'poly', old => function (points, style, ...rest) { poly(this, points, style); return old.call(this, points, style, ...rest); });
  swap(Scene, 'line', old => function (points, style) { line(this, points); return old.call(this, points, style); });
  swap(Plane, 'polys', old => function (list, style) { for (const l of list) poly(this.scene, l.map(p => this.at(...p)), style); return old.call(this, list, style); });
  swap(Plane, 'lines', old => function (list, style) { if ((style?.op ?? 1) > .6) for (const l of list) line(this.scene, l.map(p => this.at(...p))); return old.call(this, list, style); });
  swap(Scene, 'poly2', old => function (points, style) { if (!off && opaque(style)) paint(cells(points), solid === null ? null : () => solid); return old.call(this, points, style); });
  // Turned work is flat for the grid: it stands where its axis is. Only its top, where the eye sees it, lies at its own distances.
  swap(Scene, 'turned', old => function (profile, at, ...rest) { const before = solid, near = solid = apart(this, () => this.view(at))[1] - Math.max(...profile.map(p => p[0])); try { return old.call(this, profile, at, ...rest); } finally { solid = before; const [r, h] = profile.at(-1); if (!off && r > .02 && at[2] + h < this.camera.at[2] && !rest[1]?.tilt) { const top = Array.from({ length: 24 }, (_, i) => [at[0] + r * Math.cos(i * Math.PI / 12), at[1] + r * Math.sin(i * Math.PI / 12), at[2] + h]), [seen, far] = apart(this, () => [this.cut(top, true), plane(this, top)]); if (seen.length > 2 && far) for (const c of cells(seen)) if (depth[c] === Math.max(near, 0) && far(c) < 1e6) depth[c] = far(c); } } });
  // The underside of a box that shows: right for a beam or an eave, wrong for what should stand on something.
  swap(Scene, 'box', old => function (at, size, ...rest) { old.call(this, at, size, ...rest); if (!off && this.camera.at[2] < at[2] && !rest[1]?.yaw) { const [x, y, z] = at, [w, d] = size, at_ = place(); for (const c of cells(apart(this, () => this.cut([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], true)))) under[c] = { kind: 'underside', at: at_, by: 0, over: null }; } return this; });
  swap(Scene, 'stand', old => function (at, draw) { const before = solid; solid = apart(this, () => this.view(at))[1]; try { return old.call(this, at, draw); } finally { solid = before; } });
  // Through an opening the far side is meant to be seen; hidden layers and light are not solid.
  swap(Scene, 'clip2', old => function (points, draw, trim) { return old.call(this, points, () => { const m = new Set(cells(points)); if (!off && !solid && !trim) for (const c of m) { depth[c] = Infinity; wrong[c] = cut[c] = null; } masks.push(m); try { draw(); } finally { masks.pop(); } }); });
  swap(Scene, 'group', old => function (attrs, draw) { const hide = attrs.display === 'none' || /blend/.test(attrs.style ?? '') || attrs.filter || attrs.op < .85; if (hide) off++; try { return old.call(this, attrs, draw); } finally { if (hide) off--; } });
  try { draw(light); } finally { for (const [type, name, old] of Object.values(keep)) type.prototype[name] = old; }
  map.depth = depth; total(wrong); total(cut); if (undersides) total(under); return [...faults.values()].filter(f => f.cells >= FEW).map(f => ({ ...f, x: Math.round(f.x / f.cells), y: Math.round(f.y / f.cells), by: +f.by.toFixed(2) })).sort((a, b) => b.cells - a.cells);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { SCENES } = await import('./art/scenes.mjs'), only = process.argv[2];
  for (const scene of SCENES) { if (only && !scene.key.startsWith(only)) continue; const list = audit(scene.draw, 'morning', process.argv.includes('--under')); console.log(`${scene.key}: ${list.length}`); for (const f of list.slice(0, only ? 60 : 6)) console.log(`  ${f.kind} ${f.cells} cells near ${f.x},${f.y}, by ${f.by} m: ${f.at}  (over ${f.over})`); }
}
