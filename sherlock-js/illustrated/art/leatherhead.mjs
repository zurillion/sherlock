// Leatherhead station as Charles Driver built it in 1867: the pieces that the three
// pictures of it share, and room 53, the front seen from the forecourt. The wall of the
// booking hall lies on y = 0; x runs from the stationmaster's house to the right.
import { standing } from './cast.mjs';
import { INK, Scene, arc, box2, dark, mix, pale, ring, trace, veiled } from './kit.mjs';
import { NOW, SUN, at as hours, heavens, hue, skyGlass } from './light.mjs';
import { trunk } from './platforms.mjs';
import { lamp } from './street.mjs';

export const BRICK = '#a9512f', STONE = '#eadfbf', BUFF = '#d2ab62', SOOT = '#4d3029', TILE = '#b1492b', LEAD = '#6d7480', IRON = '#3d6152', CREAM = '#efe6cb', DOOR = '#3d6152', GLASS = '#77807d', LIT = '#ffcd76';
export const NIGHT = '#4c5b98', SIGN = '#1f2f4a', mid = { 'font-weight': 700, 'text-anchor': 'middle' };

// ------------------------------------------------------------------ pieces
/** Courses of brick, and a few bricks burnt darker, inside a shape of a wall. */
export function courses(p, poly, r, { gap = .15, op = .3, tints = 60, sw = .55 } = {}) {
  const xs = poly.map(q => q[0]), ys = poly.map(q => q[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], ink = [], in_ = (x, y) => { let c = false; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; }); return c; };
  for (let i = 0; i < tints; i++) { const q = box2(r.range(x0, x1), y0 + Math.floor(r() * (y1 - y0) / gap) * gap, gap * 1.6, gap); if (q.every(([x, y]) => in_(x, y))) ink.push(q); }
  p.polys(ink, { fill: '#4a1f16', op: .26 }); p.hatch(poly, { angle: 0, gap, jitter: 0, sw, op }); return p;
}
export const arched = (c, w, b, h) => [[c - w, b], [c + w, b], [c + w, h], ...arc(c, h, w, w, 0, 180, 18), [c - w, h]];
/** A round arch of bricks in three colours, with a stone at its top. */
export function voussoirs(p, c, w, h, t = .34, { n = 13, key = true, line = .7 } = {}) {
  const at = (k, q) => { const a = 180 * k / n / 57.2958; return [c + Math.cos(a) * q, h + Math.sin(a) * q]; };
  for (let i = 0; i < n; i++) p.poly([at(i, w), at(i + 1, w), at(i + 1, w + t), at(i, w + t)], { fill: i % 3 === 0 ? STONE : i % 3 === 1 ? '#8c3a22' : BUFF, stroke: INK, sw: line });
  p.lines([arc(c, h, w + t, w + t, 0, 180, 22)], { sw: line * 1.5 }); if (key) p.poly([[c - .1, h + w - .02], [c + .1, h + w - .02], [c + .17, h + w + t + .1], [c - .17, h + w + t + .1]], { fill: STONE, stroke: INK, sw: line });
}
/** A sash in a round arch. */
export function sash(p, c, w, b, h, night, { lit = true, bars = 1, frame = .09 } = {}) {
  p.poly(arched(c, w, b, h), { fill: STONE, stroke: INK, sw: .9 }).poly(arched(c, w - frame, b + frame, h), { fill: night && lit ? LIT : hue(GLASS, '#2b3768'), stroke: INK, sw: .7 }); const top = h + w - frame;
  if (NOW.key !== 'night' && !(night && lit)) p.poly([[c - w + frame, b + (h - b) * .4], [c + w - frame, b + (h - b) * .75], [c + w - frame, h], [c - w + frame, h - .1]], { fill: skyGlass('#d9dcc4'), op: .5 });
  const l = [[[c - w + frame, (b + h) / 2 + .1], [c + w - frame, (b + h) / 2 + .1]]]; for (let i = 1; i <= bars; i++) { const x = c - w + 2 * w * i / (bars + 1); l.push([[x, b + frame], [x, h + Math.sqrt(Math.max(0, (w - frame) ** 2 - (x - c) ** 2))]]); } p.lines(l, { stroke: STONE, sw: 3 }).lines(l, { sw: .5, op: .4 }); return top;
}
/** Bricks of two colours laid in zigzags. */
export function zigzag(p, a, b, w, h, step = .42) { p.rect(a, b, w, h, { fill: BUFF, stroke: INK, sw: .8 }); for (const z of [.16, .5, .84]) { const l = []; const n = Math.round(w / step); for (let i = 0; i <= n; i++) l.push([a + w * i / n, b + h * (z + (i % 2 ? .13 : -.13))]); p.line(l, { stroke: '#7a2f1e', sw: 2.4 }); } }

/** The little tower: shaft, zigzag band, white frieze on brackets, pyramid of tiles. `k`: near enough for its bricks. */
export function tower(s, [x, y], r, night, { size = 3.2, H = 7.7, k = true, lit = true } = {}) {
  const w = size, tile = NOW.key === 'night' ? mix(TILE, NIGHT, .15) : TILE;
  const face = window => (f, a, h) => { if (k) courses(f, box2(0, 0, a, h), r, { gap: .2, tints: 40 }); f.rect(0, 3.57, a, .2, { fill: STONE, stroke: INK, sw: .8 }); zigzag(f, 0, h - 1, a, .8); if (window) { voussoirs(f, a / 2, .42, 5.6, .24, { n: 9, line: .6 }); sash(f, a / 2, .42, 4.4, 5.6, night, { lit, bars: 0 }); } };
  // The eye is below: point, tiles, eaves, frieze, and last the shaft.
  const o = .3, z = H + .65, q = [[x - o, y - o], [x + w + o, y - o], [x + w + o, y + w + o], [x - o, y + w + o]], c = [x + w / 2, y + w / 2], top = H + 4, eye = s.camera.at, tip = p => [c[0] + (p[0] - c[0]) * .02, c[1] + (p[1] - c[1]) * .02, top];
  s.line([[...c, top - .1], [...c, top + 1.4]], { sw: k ? 2.6 : 1.4 }); const v = s.plane([c[0], c[1], 0]); v.lines([[[-.32, top + .75], [.32, top + .75]], ring(0, top + .42, .13, .13, 10), [[-.16, top + 1.05], [0, top + 1.4], [.16, top + 1.05]]], { sw: k ? 1.8 : .9 });
  s.loft([q.map(p => [...p, z + .12]), q.map(tip)], tile, { gap: k ? .16 : 9, line: 1.2, open: true });
  const steep = (w / 2 + o) / (top - z - .12), away = [[0, -1], [1, 0], [0, 1], [-1, 0]], shows = away.map(([a, b]) => (eye[0] - c[0]) * a + (eye[1] - c[1]) * b + (eye[2] - top) * steep > 0); q.forEach((p, i) => { if (!shows[i] && !shows[(i + 3) % 4]) return; const l = [[...p, z + .12], [...c, top]]; s.line(l, { sw: k ? 4 : 2 }).line(l, { sw: k ? 2.4 : 1, stroke: LEAD }); });
  s.box([x - o, y - o, z], [w + 2 * o, w + 2 * o, .12], CREAM, { hatch: false, line: 1 });
  const brackets = near => { for (const [on, at, size] of [[eye[1] < y, a => [x + a, y - .28], [.16, .28, .24]], [eye[0] < x, a => [x - .28, y + a], [.28, .16, .24]], [eye[0] > x + w, a => [x + w, y + a], [.28, .16, .24]]]) if (on === near) for (let i = 7; i >= 0; i--) s.box([...at(i * (w - .16) / 7), H + .4], size, CREAM, { hatch: false, line: .7 }); };
  brackets(false); s.box([x - .05, y - .05, H + .25], [w + .1, w + .1, .4], CREAM, { hatch: false, line: .9 }); brackets(true); s.box([x - .12, y - .12, H - .05], [w + .24, w + .24, .3], STONE, { hatch: false, line: .9 });
  s.box([x, y, 0], [w, w, H], BRICK, { hatch: false, line: 1.3, faces: { front: face(true), left: face(true), right: face(false) } });
}

/** A fretted board that hangs from the edge of a roof. `out`: how each point of it is laid on the plane. */
export function valance(p, a, b, z, h, { step = .24, color = CREAM, near = true } = {}) {
  const pts = [[a, z + h]], n = Math.max(2, Math.round((b - a) / step)), w = (b - a) / n; for (let i = 0; i < n; i++) pts.push(...(near ? [[a + w * i, z + .1], [a + w * (i + .2), z], [a + w * (i + .5), z - .05], [a + w * (i + .8), z]] : [[a + w * i, z + .08], [a + w * (i + .5), z - .04]])); pts.push([b, z + .1], [b, z + h]);
  p.poly(pts, { fill: color, stroke: INK, sw: 1.1 }); const l = []; for (let i = 1; i < n; i++) l.push([[a + w * i, z + .1], [a + w * i, z + h - .12]]); p.lines(l, { sw: .7, op: .6 }); if (near) p.polys(Array.from({ length: n }, (_, i) => ring(a + w * (i + .5), z + .13, .035, .045, 8)), { fill: '#4b4436', stroke: INK, sw: .4 }); p.rect(a, z + h - .1, b - a, .12, { fill: pale(color, .3), stroke: INK, sw: .9 });
}
/** A slender column of iron, with pierced brackets that spread along `u`, the way the roof runs. */
export function column(s, [x, y, z], top, { u = [1, 0, 0], v = [0, 1, 0], reach = .95, color = IRON, sides = [-1, 1] } = {}) {
  const h = top - z, k = s.scale([x, y, z]), near = k > 34;
  s.turned([[.15, 0], [.15, .12], [.11, .2], [.11, .8], [.13, .84], [.075, .92], [.062, h - 1.05], [.12, h - .98], [.09, h - .9], [.07, h - .8], [.07, h]], [x, y, z], color, { shine: .3, hatch: near });
  const p = s.plane([x, y, z], u), draw = (p, m, R) => { const X = a => m * a * R, outer = trace(`M.06 ${h - .95} C.12 ${h - .5} .5 ${h - .3} 1 ${h - .08}`, 9).map(([a, b]) => [X(a), b]); p.poly([...outer, [X(1), h], [X(.06), h]], { fill: color, op: .32 }); p.lines([outer, [[X(.06), h - .03], [X(1), h - .03]]], { stroke: INK, sw: near ? 4 : 2 }).lines([outer, [[X(.06), h - .03], [X(1), h - .03]]], { stroke: color, sw: near ? 2.6 : 1.2 }); if (near) p.lines([ring(X(.22), h - .27, .13, .13, 12), ring(X(.47), h - .17, .08, .08, 10), ring(X(.67), h - .12, .05, .05, 8), trace(`M${X(.1)} ${h - .7} C${X(.2)} ${h - .6} ${X(.2)} ${h - .5} ${X(.1)} ${h - .45}`, 6)], { stroke: color, sw: 2 }); };
  for (const m of sides) draw(p, m, reach); if (v) draw(s.plane([x, y, z], v), 1, reach * .9);
}
/**
 * A chimney. On a roof it stands astride the `ridge`: { axis: the coordinate that is the same
 * all along it, at, z, k: the fall of the tiles for a metre }. The half towards the eye goes down
 * to the tiles, with a strip of lead; the strip folds over the ridge and goes down the other
 * slope, where the ridge soon hides it with the rest of that half.
 * The eye is below, so what stands higher is painted first and the lower part covers it.
 */
export function stack(s, [x, y, z], [w, d, h], pots = 2, brick = BRICK, ridge = null) {
  const top = z + h, eye = s.camera.at, i = ridge?.axis === 'y' ? 1 : 0, tiles = p => ridge ? ridge.z - ridge.k * Math.abs(p[i] - ridge.at) : z; for (let i = 0; i < pots; i++) { const a = w >= d ? [x + (i + .5) * w / pots, y + d / 2] : [x + w / 2, y + (pots - i - .5) * d / pots]; s.turned([[.12, 0], [.1, .4], [.13, .46]], [...a, top + .34], '#bb6a40', { hatch: false, line: .8 }); }
  s.box([x - .02, y - .02, top + .18], [w + .04, d + .04, .16], brick, { hatch: false }); s.box([x - .08, y - .08, top], [w + .16, d + .16, .18], BUFF, { hatch: false });
  // The outline of the roof against the sky: what is beyond the ridge shows only above it.
  const sky = ridge && (() => { const [a, b] = (i ? [[x - 8, ridge.at], [x + w + 8, ridge.at]] : [[ridge.at, y - 8], [ridge.at, y + d + 8]]).map(p => s.project([...p, ridge.z])); return [a, b, [b[0], -4000], [a[0], -4000]]; })();
  const piece = (a, b, t0, t1, low, tone) => { // A part of a face, from its foot up, with its courses and the corners of the whole face.
    const at = (t, q) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, q], k0 = low(at(t0)), k1 = low(at(t1)); s.poly([at(t0, k0), at(t1, k1), at(t1, top), at(t0, top)], { fill: dark(brick, tone) });
    for (let q = top - .22; q > Math.min(k0, k1); q -= .22) { const t = k0 === k1 ? t0 : t0 + (t1 - t0) * (q - k0) / (k1 - k0), over = q > Math.max(k0, k1); s.line([at(over || k0 < k1 ? t0 : t, q), at(over || k0 >= k1 ? t1 : t, q)], { sw: .5, op: .4 }); }
    if (t0 === 0) s.line([at(0, k0), at(0, top)], { sw: 1.2 }); if (t1 === 1) s.line([at(1, k1), at(1, top)], { sw: 1.2 });
  };
  const lead = (a, b, t0, t1) => { // The strip along the foot of a part of a face; it has an edge only at the corners of the stack.
    const at = (t, up) => { const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return [...p, tiles(p) + up]; }; s.poly([at(t0, 0), at(t1, 0), at(t1, .14), at(t0, .14)], { fill: LEAD, stroke: LEAD, sw: .5 });
    for (const l of [[at(t0, 0), at(t1, 0)], [at(t0, .14), at(t1, .14)], ...[t0, t1].filter(t => t === 0 || t === 1).map(t => [at(t, 0), at(t, .14)])]) s.line(l, { sw: .9 });
  };
  const side = (a, b, on, tone) => {
    if (!on) return; if (!ridge) { piece(a, b, 0, 1, () => z, tone); return; }
    const cut = (ridge.at - a[i]) / (b[i] - a[i]), ends = cut > 0 && cut < 1 ? [0, cut, 1] : [0, 1], parts = ends.slice(1).map((t1, n) => [ends[n], t1]), near = ([t0, t1]) => ((a[i] + (b[i] - a[i]) * (t0 + t1) / 2) - ridge.at) * (eye[i] - ridge.at) >= 0;
    for (const q of parts) if (!near(q)) s.clip2(sky, () => { piece(a, b, q[0] && q[0] - .06, q[1] === 1 ? 1 : q[1] + .06, () => ridge.z - 1.5, tone); lead(a, b, ...q); });
    for (const q of parts) if (near(q)) { piece(a, b, ...q, tiles, tone); lead(a, b, ...q); }
    // The ridge passes in front of the hidden half, on its way to the eye.
    if (ends.length > 2) { const p = [...a]; p[i] = ridge.at; const q = [...p]; q[1 - i] += .8 * Math.sign(eye[1 - i] - p[1 - i]); s.line([[...p, ridge.z], [...q, ridge.z]], { sw: 1.2 }); }
  };
  side([x, y + d], [x + w, y + d], eye[1] > y + d, .3); side([x, y], [x, y + d], eye[0] < x, .26); side([x + w, y], [x + w, y + d], eye[0] > x + w, .26); side([x, y], [x + w, y], eye[1] < y, .06);
}
/**
 * A building with a roof of two slopes, seen from the side of its gable. `at` is the foot of
 * the gable on the left, `u` runs along it, `n` goes into the building. What shows is worked
 * out from the eye: the tiles from above, or the boards under them. Returns its ridge, for the
 * chimneys.
 */
export function gabled(s, { at: [x, y], u, n, w, depth, eaves, top, base = 0, over = .3, eave = over, wall = BRICK, roof = TILE, gap = .36, front, side }) {
  const P = (a, b, z) => [x + u[0] * a + n[0] * b, y + u[1] * a + n[1] * b, z], m = w / 2, k = (top - eaves) / m, T = .1, eye = s.camera.at, ea = (eye[0] - x) * u[0] + (eye[1] - y) * u[1];
  const slopes = [-1, 1].map(g => { const wallAt = g < 0 ? 0 : w, e = g < 0 ? -eave : w + eave, Z = a => top + T - (a - m) * g * k; return { g, wallAt, e, Z, above: eye[2] > Z(ea), face: g < 0 ? ea < 0 : ea > w }; });
  for (const q of slopes) if (q.face) { const p = s.plane(P(q.wallAt, 0, 0), n); p.rect(0, base, depth, eaves - base, { fill: dark(wall, .24), stroke: INK }); side?.(p); }
  const p = s.plane(P(0, 0, 0), u); p.poly([[0, base], [w, base], [w, eaves], [m, top], [0, eaves]], { fill: wall, stroke: INK, sw: 1.3 }); front?.(p);
  for (const q of slopes) if (!q.above) { const { e, Z, wallAt: a } = q; s.poly([P(e, -over, Z(e) - T), P(m, -over, top), P(m, 0, top), P(a, 0, Z(a) - T), P(e, 0, Z(e) - T)], { fill: dark(roof, .68), stroke: INK, sw: .7 }); if (q.face && eave > .06) s.poly([P(e, -over, Z(e) - T), P(a, -over, Z(a) - T), P(a, depth, Z(a) - T), P(e, depth, Z(e) - T)], { fill: dark(roof, .68), stroke: INK, sw: .7 }); }
  for (const q of slopes) if (q.above) { const { e, Z } = q; s.poly([P(e, -over, Z(e)), P(e, depth, Z(e)), P(m, depth, top + T), P(m, -over, top + T)], { fill: roof, stroke: INK, sw: 1.2 }); const c = Math.round((m + eave) / gap); for (let i = 1; i < c; i++) { const a = e + (m - e) * i / c; s.line([P(a, -over, Z(a)), P(a, depth, Z(a))], { sw: .6, op: .45 }); } }
  for (const q of slopes) if (q.face) s.poly([P(q.e, -over, q.Z(q.e)), P(q.e, depth, q.Z(q.e)), P(q.e, depth, q.Z(q.e) - T - .06), P(q.e, -over, q.Z(q.e) - T - .06)], { fill: dark(roof, .5), stroke: INK, sw: .8 });
  for (const { e, Z } of slopes) s.poly([P(m, -over, top + T), P(e, -over, Z(e)), P(e, -over, Z(e) - .3), P(m, -over, top + T - .36)], { fill: dark(roof, .45), stroke: INK, sw: 1.1 });
  return { axis: u[0] ? 'x' : 'y', at: u[0] ? x + u[0] * m : y + u[1] * m, z: top + T, k };
}

/** A tree in leaf: three masses, each darker below, on a trunk. */
export function tree(s, [x, y], h, night, r, { color = '#7f8a52', wide = .34, fog = 0, veil = hue('#e9dfb8', '#5468a8') } = {}) {
  s.stand([x, y, 0], () => {
  const k = s.scale([x, y, 0]), [px, py] = s.project([x, y, 0]), H = h * k, c = q => NOW.gloom ? veiled(q, s.camera.f / k) : NOW.key === 'night' ? mix(mix(q, '#33457f', .45), '#5468a8', fog) : mix(q, veil, fog); s.poly2([[px - H * .03, py], [px + H * .03, py], [px + H * .016, py - H * .55], [px - H * .016, py - H * .55]], { fill: c('#5b4634'), stroke: c(INK), sw: .8 });
  const mass = (cx, cy, rx, ry, tone) => { const n = 22, pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = i % 2 ? 1.05 + r() * .07 : .9 + r() * .06; pts.push([cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]); } const f = pts.flatMap((p, i) => { const b = pts[(i + 1) % n], m = [(p[0] + b[0]) / 2 + (p[0] - cx) * .06, (p[1] + b[1]) / 2 + (p[1] - cy) * .06]; return [p, m]; }); s.poly2(f, { fill: c(tone), stroke: c('#2c2a18'), sw: Math.min(1.1, .5 + H / 500), join: 'round' }); if (H > 60) { let d = ''; for (let i = 0; i < H / 7; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * .85, X = cx + Math.cos(a) * rx * q, Y = cy + Math.sin(a) * ry * q, t = 2 + H * .012; d += `M${X.toFixed(1)} ${Y.toFixed(1)}q${(t / 2).toFixed(1)} ${(-t * .7).toFixed(1)} ${t.toFixed(1)} 0`; } s.path(d, { stroke: c('#2c2a18'), sw: .8, op: .55, cap: 'round' }); } };
  mass(px - H * wide * .5, py - H * .5, H * wide * .72, H * .2, dark(color, .28)); mass(px + H * wide * .5, py - H * .54, H * wide * .7, H * .21, dark(color, .18)); mass(px, py - H * .74, H * wide * .8, H * .25, color);
  });
}
/** Trees of a scene, the farthest first. Each is [x, y, height]. */
export const grove = (s, list, night, r, look = () => ({})) => { for (const [x, y, h] of [...list].sort((a, b) => s.view([b[0], b[1], 0])[1] - s.view([a[0], a[1], 0])[1])) tree(s, [x, y], h, night, r, look(x, y)); };
/** The air of the country: clearer than in London, with a few clouds; stars at night. */
export function sky(s, night, r, horizon) {
  s.raw(`<rect width="1600" height="720" fill="${s.down(...heavens([0, horizon * .6, horizon], ['#8fb0c0', '#dcdcc6', '#f8ebc6'], ['#0e1a52', '#2a4196', '#7f92cf']))}"/>`); if (night && !NOW.clouds) { for (let i = 0; i < 110; i++) s.path(`M${Math.round(r.range(0, 1600))} ${Math.round(r.range(0, horizon * 560))}h.01`, { stroke: '#e6ecff', sw: r.range(1, 2.5).toFixed(1), cap: 'round', op: r.range(.3, .9).toFixed(2) }); return; }
  if (!NOW.gloom) for (let i = 0; i < 7; i++) { const x = r.range(-60, 1500), y = r.range(30, horizon * 480), w = r.range(130, 320); let d = `M${x.toFixed(0)} ${y.toFixed(0)}`; const n = 5; for (let j = 0; j < n; j++) d += `q${(w / n / 2).toFixed(0)} ${(-r.range(10, 30)).toFixed(0)} ${(w / n).toFixed(0)} ${r.range(-3, 3).toFixed(0)}`; s.path(d + `q-${(w / 2).toFixed(0)} 14 -${w.toFixed(0)} 0Z`, { fill: NOW.clouds?.[0] ?? '#fbf2d8', op: .75 }); s.path(`M${(x + w * .1).toFixed(0)} ${(y + 6).toFixed(0)}h${(w * .6).toFixed(0)}M${(x + w * .3).toFixed(0)} ${(y + 11).toFixed(0)}h${(w * .5).toFixed(0)}`, { stroke: NOW.clouds?.[1] ?? '#7d8d88', sw: 1, op: .5 }); }
}
export const halo = (s, { at, k }) => { s.pool(at, k * 1.3, k * 1.3, '#ffdf9a', .6); s.pool(at, k * .34, k * .34, '#fffbe2', .95); };
/** A gas globe that hangs from a roof by a rod. */
export function hanging(s, at, top, night, lamps) { const [x, y] = s.project(at), k = s.scale(at); s.stand(at, () => s.line([at, [at[0], at[1], top]], { sw: Math.max(1.6, k * .035) }).poly2(ring(x, y + .1 * k, .17 * k, .17 * k, 20), { fill: night ? '#fff0b8' : '#e8e4d0', stroke: INK, sw: 1 }).poly2([[x - .12 * k, y - .03 * k], [x + .12 * k, y - .03 * k], [x + .05 * k, y - .12 * k], [x - .05 * k, y - .12 * k]], { fill: IRON, stroke: INK, sw: .8 })); lamps.push({ at: [x, y + .1 * k], k: k * .8, foot: [x, y + k * 2.6] }); }
/** A churn of milk for the early train. */
export const churn = (s, at) => { s.turned([[.2, 0], [.21, .04], [.19, .1], [.17, .46], [.1, .58], [.1, .64], [.14, .66], [.14, .71]], at, '#a9adb0', { shine: .5 }); const [x, y] = s.project([at[0], at[1], at[2] + .5]), k = s.scale(at); s.line2([[x - .2 * k, y - .02 * k], [x - .24 * k, y + .08 * k], [x - .19 * k, y + .14 * k]], { sw: 2 }); };

// ------------------------------------------------------------------ the front
const X0 = -14.4, X1 = 2.5, STEP = .45, EDGE = -3.7, DECK = 4.5, BAY = (X1 - X0) / 5, WING = { x: 9, c: (X1 + 9) / 2, eaves: 4.5, top: 7.1, k: 2.6 / ((9 - X1) / 2) };
export function station(light) {
  const night = light === 'night', s = new Scene({ camera: { at: [4, -13, 1.62], yaw: -28, f: 720, hy: 486, cx: 800 }, seed: 53 }), r = s.random, lamps = [];
  // Every part before the one that can hide it: from the far end to the wing beside the eye.
  sky(s, night, r, .68); forecourt(s, night, r); country(s, night, r); house(s, night, r); tower(s, [-17.9, -1.2], r, night); s.box([-26, -4.9, 0], [26 + X0, 1.7, .14], '#b9a06c', { hatch: false }); porch(s, night); hall(s, night, r);
  // The covered pavement: its floor and steps, then what stands on it, then the roof.
  s.box([X0, EDGE - .5, 0], [X1 - X0, .5 - EDGE, STEP], '#cdbd95', { hatch: false }); for (const [i, h] of [[1, .3], [2, .15]]) s.box([X0, EDGE - .5 - i * .34, 0], [X1 - X0, .34, h], '#cdbd95', { hatch: false });
  { const f = s.floor(STEP + .002), l = []; for (let x = X0; x < X1; x += .9) l.push([[x, EDGE - .5], [x, 0]]); for (const y of [-3, -2, -1]) l.push([[X0, y], [X1, y]]); f.lines(l, { sw: .8, op: .5 }); }
  bench(s, -5.9); roof(s, night, lamps); wing(s, night, r); s.box([X1, -4.9, 0], [7, 3.4, .14], '#b9a06c', { hatch: false }); lamp(s, [-9.1, -7.5], night, 0, '#e9dfb8', lamps);
  churn(s, [1.7, -4.8 - .7, 0]); churn(s, [2.15, -5.3 - .6, 0]); churn(s, [2.5, -5.5 + .1, 0]); trunk(s, [-6.9, -6.3, 0], [1.15, .65, .5], '#6a3f28'); trunk(s, [-6.75, -6.25, .5], [.75, .5, .32], '#4c5a48');
  standing(s, 'street', { holmes: [-1.1, -7.6], watson: [-2.75, -7.15], lestrade: [1.05, -7.05], straker: [2.05, -7.75, true], basil: [3.25, -7.2, true], tricia: [-3.9, -7.6], german: [.05, -6.6] });
  // The sun of the evening goes down behind the trees on the left; the one of the dawn is behind us, on the right.
  if (NOW.key === 'dawn') s.light('#adb1c8', () => { s.pool([1500, 260], 1100, 560, '#ffdccb', 1); s.pool([200, 440], 900, 240, '#ffd6c6', .7); s.pool([900, 660], 1100, 240, '#dccdd0', .8); });
  else if (NOW.key === 'afternoon') s.light('#bfaea6', () => { s.pool([420, 260], 1100, 500, '#ffeab8', 1); s.pool([900, 640], 1000, 240, '#f0d49e', .85); s.pool([1340, 260], 360, 340, '#ffe2a8', .7); });
  else if (night) {
    const dusk = NOW.key === 'evening'; s.light(dusk ? '#93819b' : '#4d5fa8', () => { if (dusk) { s.pool([-40, 440], 1150, 560, '#ffc890', 1); s.pool([800, 440], 1300, 180, '#ffc890', .4); s.pool([800, 680], 1100, 220, '#c79a92', .7); } for (const l of lamps) { s.pool(l.at, l.k * 4.6, l.k * 4, '#ffd28a', Math.min(1, .6 + l.k / 160)); s.pool(l.foot, l.k * 3.4, l.k * 1, '#ffcf8a', .75); } s.pool([700, 560], 620, 170, '#ffcf80', .75); s.pool([1330, 380], 230, 200, '#ffcf80', .8); s.pool([190, 330], 130, 110, '#ffcf80', .6); }); for (const l of lamps) halo(s, l);
  } else s.light('#b9b0b2', () => { s.pool([640, 240], 1000, 460, '#fff2cc', 1); s.pool([900, 640], 1000, 240, '#f4e0b0', .85); s.pool([1340, 260], 360, 340, '#ffedc0', .7); });
  return s.svg('Leatherhead station, from the forecourt');
}

function country(s, night, r) {
  const c = hue('#a9b592', '#4a5fae'), f = [[0, 452], [120, 440], [260, 452], [420, 446], [600, 470], [600, 520], [0, 520]]; s.poly2(f, { fill: c, stroke: dark(c, .2), sw: .8 });
  grove(s, [[-66, 9, 11], [-58, 5, 9], [-52, 2.6, 9.5], [-47, 0, 8], [-41, -1, 7], [-45, 12, 9]], night, r, x => ({ fog: Math.min(.6, -x / 95) }));
}
function forecourt(s, night, r) {
  const f = s.floor(), g = '#bfa878'; f.rect(-70, -14, 100, 40, { fill: g }); const st = [], pebbles = []; for (let i = 0; i < 900; i++) { const y = -12.6 + r() ** 1.7 * 12, x = r.range(-22, 12), w = r.range(.03, .09); (i % 2 ? st : pebbles).push([[x, y], [x + w, y], [x + w * .8, y + w]]); } f.polys(st, { fill: '#7f6a48', op: .7 }).polys(pebbles, { fill: '#ece0bc', op: .9 });
  // The way the carts turn before the steps.
  for (const k of [0, .3, 1.5, 1.8]) f.line(trace(`M-40 ${-6.6 - k * .3} C-20 ${-6.8 - k * .6} -8 ${-7.2 - k} 0 ${-8.6 - k} C4 ${-9.4 - k} 6 ${-11 - k} 7 -13`, 16), { stroke: '#8d7852', sw: 3, op: .6 });
}

function house(s, night, r) {
  const x0 = -24.4, x1 = -17.9, y = -2.4, wall = [[x0, 0], [x1, 0], [x1, 5.9], [(x0 + x1) / 2, 8.7], [x0, 5.9]], p = s.plane([0, y, 0]), c = (x0 + x1) / 2;
  const ridge = gabled(s, { at: [x0, y], u: [1, 0, 0], n: [0, 1, 0], w: x1 - x0, depth: 7, eaves: 5.9, top: 8.7, front: () => courses(p, wall, r, { gap: .15, tints: 170 }), side: q => courses(q, box2(0, 0, 7, 5.9), r, { gap: .2, tints: 30 }) }); stack(s, [c - .4, 1.2, 0], [.8, 1.3, 10.3], 3, BRICK, ridge);
  p.rect(x0, 0, x1 - x0, .5, { fill: SOOT, stroke: INK, sw: .8 }).rect(x0, 3.35, x1 - x0, .22, { fill: STONE, stroke: INK, sw: .8 }).rect(x0, 3.57, x1 - x0, .12, { fill: BUFF, stroke: INK, sw: .6 });
  for (const m of [-1, 1]) { voussoirs(p, c + m * .85, .62, 2.05, .28, { n: 9, line: .6 }); sash(p, c + m * .85, .62, .95, 2.05, night, { lit: true }); } p.rect(c - .13, .95, .26, 1.1, { fill: STONE, stroke: INK, sw: .7 }); voussoirs(p, c, .72, 5.35, .3, { n: 11, line: .6 }); sash(p, c, .72, 4.1, 5.35, night, { lit: false });
  { const q = p.shift(0, 0, .3); q.rect(c - 1, 4, 2, .08, { fill: STONE, stroke: INK, sw: .7 }); const l = []; for (let a = -.9; a < .95; a += .15) l.push([[c + a, 4.08], [c + a, 4.5]]); q.lines(l, { sw: 1.4 }).line([[c - .95, 4.5], [c + .95, 4.5]], { sw: 2 }); }
  cresting(s, [c, y - .2, 8.8], [0, 1, 0]);
}
/** Curled iron on a ridge. */
function cresting(s, at, u, n = 1) { const p = s.plane(at, u); for (let i = 0; i < n; i++) p.lines([[[i, 0], [i, .9]], trace(`M${i} .1 C${i + .5} .1 ${i + .5} .6 ${i + .2} .5`, 7), trace(`M${i} .1 C${i - .5} .1 ${i - .5} .6 ${i - .2} .5`, 7)], { sw: 1.8 }); }

/** The porch at the foot of the tower: a floor of stone, two stout columns, and on them a beam
 *  and a small roof of two slopes that runs back to the wall. */
function porch(s, night) {
  const x0 = -17.7, x1 = -14.9, y = -2.9, back = -1.2, m = (x0 + x1) / 2, under = 2.5, w = x1 - x0, p = s.plane([0, back, 0]).shift(0, 0, .02);
  s.box([m - 1, y - .55, 0], [2, .35, .15], STONE, { hatch: false }); s.box([x0 - .1, y - .2, 0], [w + .2, back - y + .2, .3], STONE, { hatch: false });
  p.poly(arched(m, .66, .3, 1.7), { fill: STONE, stroke: INK }).poly(arched(m, .55, .3, 1.7), { fill: night ? '#e8a85a' : '#6f7a78', stroke: INK }).rect(m - .55, .3, 1.1, 1.4, { fill: '#5c3a24', stroke: INK }).panel(m - .46, .42, .4, 1.15, '#5c3a24').panel(m + .06, .42, .4, 1.15, '#5c3a24');
  for (const x of [x0 + .06, x1 - .4]) s.box([x, back - .12, .3], [.34, .12, under - .3], STONE, { hatch: false });
  s.poly([[x0, y, under], [x1, y, under], [x1, back, under], [x0, back, under]], { fill: dark(STONE, .5), stroke: INK });
  for (const x of [x0 + .34, x1 - .34]) s.turned([[.3, 0], [.3, .22], [.22, .3], [.23, .5], [.19, 1.6], [.23, 1.66], [.19, 1.72], [.29, 2.02], [.31, 2.2]], [x, y + .34, .3], STONE, { shine: .3 });
  gabled(s, { at: [x0, y], u: [1, 0, 0], n: [0, 1, 0], w, depth: back - y, eaves: 3, top: 3.95, base: under, over: .14, eave: .16, gap: .2, wall: STONE, front: q => q.lines([[[x0, 2.62], [x1, 2.62]], [[x0, 2.92], [x1, 2.92]]].map(l => l.map(([a, z]) => [a - x0, z])), { sw: .8 }).poly(ring(w / 2, 3.33, .22, .22, 20), { fill: BUFF, stroke: INK, sw: .9 }).poly(ring(w / 2, 3.33, .12, .12, 16), { fill: dark(STONE, .3), stroke: INK, sw: .7 }), side: q => q.line([[0, 2.62], [back - y, 2.62]], { sw: .8 }) });
}

/** The booking hall: five arches, the last of them open on the trains. */
function hall(s, night, r) {
  // The long roof runs on to the right until it meets the roof of the wing, in a valley.
  const y0 = -.3, ridge = { axis: 'y', at: 4.6, z: 7.2, k: 2.3 / 4.9 }, z0 = ridge.z - (ridge.at - y0) * ridge.k, valley = z => WING.c - (WING.top + .1 - z) / WING.k; s.poly([[-14.7, y0, z0], [valley(z0), y0, z0], [valley(ridge.z), ridge.at, ridge.z], [-14.7, ridge.at, ridge.z]], { fill: TILE, stroke: INK });
  for (let i = 1; i < 14; i++) { const t = i / 14, y = y0 + (ridge.at - y0) * t, h = z0 + (ridge.z - z0) * t; s.line([[-14.7, y, h], [valley(h), y, h]], { sw: .6, op: .45 }); }
  for (const x of [-12.6, -3.4, 3.1]) stack(s, [x, 4.25, 0], [1.3, .7, 8.6], 2, BRICK, ridge);
  const p = s.plane([0, 0, 0]), wall = box2(X0, 0, X1 - X0, 4.95), z = STEP; p.poly(wall, { fill: BRICK, stroke: INK }); courses(p, wall, r, { tints: 220 }); p.rect(X0, z, X1 - X0, .55, { fill: SOOT, stroke: INK, sw: .8 });
  for (let i = 0; i < 5; i++) {
    const c = X0 + BAY * (i + .5), w = 1.02, h = z + 2.35; voussoirs(p, c, w, h, .4, { n: 15 }); p.lines([arc(c, h, w + .5, w + .5, 0, 180, 20)], { stroke: STONE, sw: 3 });
    if (i !== 4) { p.poly(arched(c, w, z + .55, h), { fill: dark(BRICK, .3), stroke: INK }); sash(p, c, .86, z + .75, h, night); p.shift(0, 0, .12).rect(c - 1, z + .62, 2, .13, { fill: STONE, stroke: INK, sw: .8 }); continue; }
    const way = arched(c, w, z, h); p.poly(way, { fill: night ? '#d99a4e' : '#6d5538', stroke: INK, sw: 1.3 }); s.clip2(way.map(q => p.screen(...q)), () => { // Through the hall, the far door and the light of the platform.
      s.poly([[c - 3, 0, z], [c + 3, 0, z], [c + 3, 5, z], [c - 3, 5, z]], { fill: '#a98d5f', stroke: INK }); const b = s.plane([0, 5, 0]); b.rect(c - 6, z, 8, 4, { fill: night ? '#c98a48' : '#8a6c45' }); b.poly(arched(c - 1.9, 1, z, h - .3), { fill: night ? '#ffe2a0' : '#fbf0cd', stroke: INK }).rect(c - 2.9, z, 2, .5, { fill: '#b9ab8c', stroke: INK, sw: .7 }).lines([[[c - 1.9, z + 1.4], [c - 1.9, h + .7]], [[c - 2.9, z + 1.4], [c - .9, z + 1.4]]], { sw: 2.4, stroke: DOOR }); });
    // The two leaves, folded back against the jambs.
    for (const m of [-1, 1]) s.poly([[c + m * w, 0, z], [c + m * (w - .28), .85, z], [c + m * (w - .28), .85, h], [c + m * w, 0, h]], { fill: DOOR, stroke: INK });
  }
  // Carved stone where the arches rest.
  for (let i = 0; i <= 5; i++) { const a = X0 + BAY * i, w = BAY / 2 - 1.02, x0 = Math.max(X0, a - w), x1 = Math.min(X1, a + w), q = p.shift(0, 0, .08); q.rect(x0, z + 2.05, x1 - x0, .34, { fill: '#dcc78e', stroke: INK }); const l = []; for (let x = x0 + .1; x < x1 - .1; x += .2) l.push(trace(`M${x} ${z + 2.08} C${x - .08} ${z + 2.2} ${x} ${z + 2.32} ${x + .1} ${z + 2.32}`, 5)); q.lines(l, { sw: .9 }); }
}
function bench(s, x) { const p = s.plane([x, -.65, STEP]); for (const a of [.1, 1.8]) s.line([[x + a, -.65, STEP], [x + a, -.65, STEP + .45]], { sw: 3.4 }).line([[x + a, -.2, STEP], [x + a, -.2, STEP + .95]], { sw: 3.4 }); s.plane([x, -.2, STEP]).rect(0, .55, 1.9, .14, { fill: '#a87642', stroke: INK, sw: .8 }).rect(0, .78, 1.9, .14, { fill: '#a87642', stroke: INK, sw: .8 }); s.poly([[x, -.65, STEP + .45], [x + 1.9, -.65, STEP + .45], [x + 1.9, -.2, STEP + .45], [x, -.2, STEP + .45]], { fill: '#b9834c', stroke: INK }); p.rect(0, .4, 1.9, .07, { fill: '#7c5230', stroke: INK, sw: .7 }); }

/** The flat roof of iron and glass over the pavement, on five columns, with its fringe. */
function roof(s, night, lamps) {
  const x0 = X0 + .3, x1 = X1 - .2, under = DECK - .12; s.poly([[x0, EDGE, under], [x1, EDGE, under], [x1, 0, under], [x0, 0, under]], { fill: night ? '#c7a468' : '#e6e6cc', stroke: INK });
  for (let x = x0; x <= x1 + .01; x += (x1 - x0) / 25) s.line([[x, EDGE, under], [x, 0, under]], { sw: 1.4, op: .7 }); for (const y of [-2.5, -1.25]) s.line([[x0, y, under], [x1, y, under]], { sw: 3 }).line([[x0, y, under], [x1, y, under]], { sw: 1.8, stroke: CREAM });
  const xs = [-12.5, -8.9, -5.3, -1.7, 1.9]; for (const x of xs) s.box([x - .05, EDGE + .3, under - .1], [.1, -EDGE - .3, .1], CREAM, { hatch: false, line: .7 });
  for (const x of [-11.2, -5.4, -1.1]) hanging(s, [x, -1.9, 3.35], DECK - .2, night, lamps);
  for (const x of xs) column(s, [x, EDGE + .35, STEP], under - .08, { sides: x > 1 ? [-1] : [-1, 1] });
  // The station clock, under the fringe.
  { const c = [-3.5, EDGE - .05, 3.32], p = s.plane([c[0], c[1], c[2]]); s.line([[c[0], c[1], 3.7], [c[0], c[1], 4]], { sw: 5 }); p.poly(ring(0, 0, .42, .42, 30), { fill: IRON, stroke: INK, sw: 1.3 }).poly(ring(0, 0, .35, .35, 30), { fill: night ? '#fff0c0' : '#f8f1de', stroke: INK }).lines(Array.from({ length: 12 }, (_, i) => { const t = i * Math.PI / 6; return [[Math.cos(t) * .28, Math.sin(t) * .28], [Math.cos(t) * .32, Math.sin(t) * .32]]; }), { sw: 1.6 }).hands(0, 0, .33, 9, 5); }
  valance(s.plane([0, EDGE, 0]), x0, x1, 3.98, .62); s.plane([0, EDGE - .06, 0]).rect(-.95, 4.08, 2.9, .42, { fill: SIGN, stroke: INK, sw: 1.2 }).text('TO THE TRAINS', .5, 4.19, .28, { fill: CREAM, ...mid }); valance(s.plane([x1, EDGE, 0], [0, 1, 0]), 0, -EDGE, 3.98, .62, { color: dark(CREAM, .16) });
}

/** The wing on the right: two windows under one great arch. */
function wing(s, night, r) {
  const x0 = X1, x1 = WING.x, y = -1.5, c = WING.c, h = 2.75, p = s.plane([0, y, 0]);
  gabled(s, { at: [x0, y], u: [1, 0, 0], n: [0, 1, 0], w: x1 - x0, depth: 7.5, eaves: WING.eaves, top: WING.top, front: () => courses(p, [[x0, 0], [x1, 0], [x1, WING.eaves], [c, WING.top], [x0, WING.eaves]], r, { gap: .15, tints: 170 }) }); p.rect(x0, 0, x1 - x0, .6, { fill: SOOT, stroke: INK }).rect(x0, .6, x1 - x0, .13, { fill: STONE, stroke: INK, sw: .8 });
  const big = [...arc(c, h + .15, 2.5, 2.9, 0, 180, 30)]; p.poly([...arc(c, h + .15, 2.86, 3.26, 0, 180, 30), ...[...big].reverse()], { fill: '#8c3a22', stroke: INK, sw: 1 }); { const l = []; for (let i = 0; i <= 30; i++) { const t = i * Math.PI / 30; l.push([[c + Math.cos(t) * 2.5, h + .15 + Math.sin(t) * 2.9], [c + Math.cos(t) * 2.86, h + .15 + Math.sin(t) * 3.26]]); } p.lines(l, { sw: .8 }); } p.lines([arc(c, h + .15, 2.68, 3.08, 0, 180, 30)], { stroke: BUFF, sw: 3 });
  // Herringbone between the arches.
  s.clip2([...arc(c, h + 1.55, 1.75, 1.2, 0, 180, 20)].map(q => p.screen(...q)), () => { p.poly(box2(c - 2, h + 1.4, 4, 1.6), { fill: BUFF }); const l = []; for (let x = -2.2; x < 2.2; x += .24) for (const m of [0, .24, .48, .72, .96]) l.push([[c + x, h + 1.5 + m], [c + x + .12, h + 1.62 + m]], [[c + x + .12, h + 1.62 + m], [c + x + .24, h + 1.5 + m]]); p.lines(l, { stroke: '#7a2f1e', sw: 3 }); }); p.lines([arc(c, h + 1.55, 1.75, 1.2, 0, 180, 20), [[c - 1.75, h + 1.55], [c + 1.75, h + 1.55]]], { sw: 1.1 });
  for (const m of [-1, 1]) { voussoirs(p, c + m * 1.18, .85, h, .36, { n: 11 }); sash(p, c + m * 1.18, .85, 1.05, h, night, { bars: 1 }); p.rect(m < 0 ? x0 : c + 2.05, h - .3, 6.5 / 2 - 2.05, .3, { fill: STONE, stroke: INK, sw: .9 }); }
  s.turned([[.2, 0], [.2, .1], [.13, .16], [.12, 1.35], [.17, 1.42], [.13, 1.48], [.24, 1.74]], [c, y - .12, 1], STONE, { shine: .3 }); p.shift(0, 0, .25).rect(c - 2.2, .93, 4.4, .13, { fill: STONE, stroke: INK });
  const b = p.shift(0, 0, .06); b.rect(c - 1.75, .12 + 6.15 - 5.95, 3.5, .52, { fill: SIGN, stroke: INK, sw: 1.3 }).rect(c - 1.69, .38, 3.38, .4, { stroke: CREAM, sw: 1.1 }).text('LEATHERHEAD', c, .47, .34, { fill: CREAM, ...mid });
}
