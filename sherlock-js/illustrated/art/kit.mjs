// Drawing tools for the illustrated scenes: a camera, flat surfaces placed in
// metres, engraved hatching, and one light map laid over the whole picture.

export const INK = '#17100d';

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => {
  const p = hex(a), q = hex(b);
  return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const dark = (c, t) => mix(c, '#0c0808', t);
export const pale = (c, t) => mix(c, '#fff4dc', t);

// Fog: what is drawn at a distance fades into it, each surface by how far every point of it is. light.mjs says when there is any.
let AIR = null; const CLEAR = new Map(), plain = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
/** Draws in the fog, or out of it with null. `into` is its colour, `of(d)` how much of it there is up to so many metres. */
export function inFog(air, draw) { const old = AIR; AIR = air; try { return draw(); } finally { AIR = old; } }
// A night that lights the picture in its own way: gloom.mjs.
let NIGHT = null;
/** Every picture begins here (light.mjs), with nothing remembered of the one before: it must not matter which one that was. */
export function byNight(night, draw) { const old = NIGHT; NIGHT = night; CLEAR.clear(); try { return draw(); } finally { NIGHT = old; } }
/** A colour so many metres away. What is already in the fog is not put in it twice: its own colour is remembered. */
export function veiled(c, d) { if (!AIR || !plain(c)) return c; const own = CLEAR.get(c) ?? c, q = mix(own, AIR.into, AIR.of(d)); CLEAR.set(q, own); return q; }
/** The distances where the colours of a long surface are told one by one. */
const MARKS = [0, 2, 3, 4.2, 5.6, 7.4, 9.6, 12.5, 16.5, 22, 30, 45, 90];

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const n1 = v => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r; };

/** Small repeatable generator: the same scene always gives the same file. */
export function dice(seed) {
  let x = (seed * 0x9E3779B1 ^ 0x5348524C) >>> 0 || 1;
  const next = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  return Object.assign(next, { range: (a, b) => a + next() * (b - a), pick: list => list[Math.floor(next() * list.length)] });
}

/** Points along an SVG-like path (M L C Q Z, absolute), for curves on surfaces. */
export function trace(d, steps = 7) {
  const t = d.match(/[MLCQZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/g), out = []; let i = 0, cmd = 'M', p = [0, 0];
  const num = () => Number(t[i++]), pt = () => [num(), num()];
  while (i < t.length) {
    if (/[A-Z]/.test(t[i])) cmd = t[i++];
    if (cmd === 'Z') continue;
    if (cmd === 'M' || cmd === 'L') { p = pt(); out.push(p); continue; }
    const c = cmd === 'C' ? [p, pt(), pt(), pt()] : [p, pt(), pt()];
    for (let k = 1; k <= steps; k++) {
      let q = c; const u = k / steps;
      while (q.length > 1) q = q.slice(1).map((b, j) => [q[j][0] + (b[0] - q[j][0]) * u, q[j][1] + (b[1] - q[j][1]) * u]);
      out.push(q[0]);
    }
    p = c.at(-1);
  }
  return out;
}
export const arc = (cx, cy, rx, ry, from, to, steps = 14) => Array.from({ length: steps + 1 }, (_, i) => {
  const a = (from + (to - from) * i / steps) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
});
export const ring = (cx, cy, rx, ry = rx, steps = 20) => arc(cx, cy, rx, ry, 0, 360, steps).slice(0, -1);
export const box2 = (a, b, w, h) => [[a, b], [a + w, b], [a + w, b + h], [a, b + h]];

/** Segments of parallel lines inside a polygon (even-odd). */
export function hatching(poly, angle, gap, offset = 0) {
  const r = angle * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), q = poly.map(([x, y]) => [x * c + y * s, y * c - x * s]);
  const ys = q.map(p => p[1]), out = [];
  for (let y = Math.ceil((Math.min(...ys) - offset) / gap) * gap + offset; y < Math.max(...ys); y += gap) {
    const xs = [];
    q.forEach((a, i) => { const b = q[(i + 1) % q.length]; if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); });
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) out.push([[xs[i] * c - y * s, y * c + xs[i] * s], [xs[i + 1] * c - y * s, y * c + xs[i + 1] * s]]);
  }
  return out;
}

export class Scene {
  /** camera: {at:[x,y,z], yaw (degrees, 0 looks along +y), f, cx, hy} */
  constructor({ width = 1600, height = 720, camera, seed = 1, cull = false }) {
    // cull: what falls outside the picture, or outside the opening it is seen through, is not written.
    Object.assign(this, { width, height, out: [], defs: [], ids: 0, random: dice(seed), pane: cull ? [-12, -12, width + 12, height + 12] : null });
    this.look(camera);
  }
  look(camera) {
    this.camera = { yaw: 0, cx: this.width / 2, ...camera };
    const a = this.camera.yaw * Math.PI / 180; this.cos = Math.cos(a); this.sin = Math.sin(a);
  }
  /** Draws in the measures of a thing that stands at a point, turned by `turn` degrees
   *  anticlockwise: it is the eye that moves round it. */
  frame([x, y, z = 0], turn, draw) {
    const c = this.camera, a = turn * Math.PI / 180, dx = c.at[0] - x, dy = c.at[1] - y;
    this.look({ ...c, at: [dx * Math.cos(a) + dy * Math.sin(a), dy * Math.cos(a) - dx * Math.sin(a), c.at[2] - z], yaw: c.yaw + turn, ...(c.lid === undefined ? {} : { lid: c.lid - z }) });
    try { return draw(); } finally { this.look(c); }
  }
  /** Draws only what is lower than z: stairs, under the ceiling that they go through. */
  under(z, draw) { const c = this.camera; this.look({ ...c, lid: z }); try { return draw(); } finally { this.look(c); } }
  /** If an outline on the screen is worth writing. */
  shows(points) {
    if (!this.pane) return true; const [x0, y0, x1, y1] = this.pane; let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const [x, y] of points) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } return c >= x0 && a <= x1 && d >= y0 && b <= y1;
  }
  view(p) {
    const [x, y, z] = sub(p, this.camera.at);
    return [x * this.cos - y * this.sin, x * this.sin + y * this.cos, z];
  }
  flat([x, d, z]) { const { f, cx, hy } = this.camera; return [cx + f * x / d, hy - f * z / d]; }
  project(p) { const v = this.view(p); return this.flat([v[0], Math.max(v[1], .05), v[2]]); }
  scale(p) { return this.camera.f / Math.max(this.view(p)[1], .05); }
  /** What `under` leaves of an outline. */
  lower(points, closed) {
    const { lid } = this.camera; if (lid === undefined) return points;
    return points.flatMap((a, i) => { const b = points[i + 1] ?? (closed ? points[0] : null), low = a[2] <= lid, l = low ? [a] : []; if (b && low !== (b[2] <= lid)) { const t = (lid - a[2]) / (b[2] - a[2]); l.push(a.map((q, k) => q + (b[k] - q) * t)); } return l; });
  }
  /** World points to screen, cut at the plane just in front of the eye. */
  cut(points, closed) {
    const near = .12, v = this.lower(points, closed).map(p => this.view(p)), out = [];
    const cross_ = (a, b) => { const t = (near - a[1]) / (b[1] - a[1]); return a.map((q, i) => q + (b[i] - q) * t); };
    v.forEach((a, i) => {
      if (a[1] >= near) out.push(a);
      const b = v[i + 1] ?? (closed ? v[0] : null);
      if (b && (a[1] >= near) !== (b[1] >= near)) out.push(cross_(a, b));
    });
    return out.map(p => this.flat(p));
  }

  raw(text) { this.out.push(text); return this; }
  id(prefix = 'i') { return prefix + (++this.ids); }
  static attrs(s = {}) {
    const names = { sw: 'stroke-width', op: 'opacity', cap: 'stroke-linecap', join: 'stroke-linejoin', dash: 'stroke-dasharray', fo: 'fill-opacity', so: 'stroke-opacity' };
    return Object.entries(s).filter(([, v]) => v !== undefined).map(([k, v]) => ` ${names[k] ?? k}="${v}"`).join('');
  }
  static d(points, closed) {
    if (points.length < 2) return '';
    return 'M' + points.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L') + (closed ? 'Z' : '');
  }
  /** A style as the fog leaves it: of one tone when all the points are about as far, or else shaded from the near end to the far one. `n` is where their surface faces. */
  faded(points, style, n) {
    if (!AIR || !style) return style; const v = points.map(p => this.view(p)), ds = v.map(p => p[1]).filter(d => d > .12); if (!ds.length) return style;
    const lo = Math.min(...ds), hi = Math.max(...ds), long = AIR.of(hi) - AIR.of(lo) > .05 && this.slope(v, n), all = c => long ? this.shaded(c, long) : this.dimmed(c, (lo + hi) / 2);
    return { ...style, ...(style.fill && { fill: all(style.fill) }), ...(style.stroke && { stroke: all(style.stroke) }) };
  }
  /** One tone for a colour, or for the colours of a gradient, at a distance. */
  dimmed(c, d) { const g = this.made?.get(c); return g ? this.once(`${c} ${AIR.of(d).toFixed(2)}`, g.kind, g.stops.map(([o, q, a]) => [o, veiled(q, d), a]), g.attrs) : veiled(c, d); }
  /** How one over the distance changes along the picture, on the surface of these points: it goes straight, whatever the surface. */
  slope(v, n) {
    if (n) n = [n[0] * this.cos - n[1] * this.sin, n[0] * this.sin + n[1] * this.cos, n[2]]; else { n = [0, 0, 0]; v.forEach((a, i) => { const b = v[(i + 1) % v.length]; n = add(n, [(a[1] - b[1]) * (a[2] + b[2]), (a[2] - b[2]) * (a[0] + b[0]), (a[0] - b[0]) * (a[1] + b[1])]); }); }
    const l = Math.hypot(...n), { f, cx, hy } = this.camera; if (l < 1e-9) return null; n = n.map(q => q / l); const k = dot(n, v[0]); if (Math.abs(k) < .02 || v.some(p => Math.abs(dot(n, p) - k) > .1)) return null;
    const gx = n[0] / k / f, gy = -n[2] / k / f, g = Math.hypot(gx, gy); return g < 1e-7 ? null : { x: gx / g, y: gy / g, at: d => (1 / d - (n[1] - n[0] * cx / f + n[2] * hy / f) / k) / g };
  }
  shaded(c, { x, y, at }) {
    if (!plain(c)) return this.dimmed(c, 8); const own = CLEAR.get(c) ?? c, a = at(MARKS[1]), b = at(MARKS.at(-1)), ends = [x * a, y * a, x * b, y * b].map(n1);
    return this.once(`${own} ${ends}`, 'linear', MARKS.slice(1).map(d => [+((at(d) - a) / (b - a)).toFixed(4), veiled(own, d)]), { gradientUnits: 'userSpaceOnUse', x1: ends[0], y1: ends[1], x2: ends[2], y2: ends[3] });
  }
  /** A gradient of the fog, written once: its name does not move the names of the others, or the hours would have nothing in common. */
  once(key, kind, stops, attrs) { this.fogs ??= new Map(); if (!this.fogs.has(key)) this.fogs.set(key, this.gradient(kind, stops, attrs, `f${this.fogs.size + 1}`)); return this.fogs.get(key); }
  path(d, style) { if (d) this.out.push(`<path d="${d}"${Scene.attrs({ fill: 'none', ...style })}/>`); return this; }
  poly2(points, style) { return !this.shows(points) ? this : this.path(Scene.d(points, true), this.there(style)); }
  line2(points, style) { return !this.shows(points) ? this : this.path(Scene.d(points), this.there({ stroke: INK, sw: 1, cap: 'round', join: 'round', ...style })); }
  poly(points, style, n) { const l = this.cut(points, true); return !this.shows(l) ? this : this.path(Scene.d(l, true), { join: 'round', ...this.faded(points, style, n) }); }
  line(points, style) { const l = this.cut(points, false); return !this.shows(l) ? this : this.path(Scene.d(l), this.faded(points, { stroke: INK, sw: 1, cap: 'round', join: 'round', ...style })); }
  /** The style of what is drawn flat on the screen: as far as the thing it belongs to, if that is known. */
  there(style) { const d = this.far; return !AIR || d === undefined || !style ? style : { ...style, ...(style.fill && { fill: this.dimmed(style.fill, d) }), ...(style.stroke && { stroke: this.dimmed(style.stroke, d) }) }; }
  /** Draws what is as far as a point. */
  away(at, draw) { const old = this.far; this.far = this.view(at)[1]; try { return draw(); } finally { this.far = old; } }
  group(attrs, draw) { this.raw(`<g${Scene.attrs(attrs)}>`); draw(); return this.raw('</g>'); }
  /** What is drawn flat on the screen, but stands at a place: `check.mjs` then knows how far it is. */
  stand(at, draw) { this.away(at, draw); return this; }
  /** Draws inside an outline. `check.mjs` takes it for an opening on what is beyond, unless a third argument says that it only trims what is drawn. */
  clip2(points, draw) {
    const id = this.id('c'); this.defs.push(`<clipPath id="${id}"><path d="${Scene.d(points, true)}"/></clipPath>`);
    const old = this.pane; if (old) { const x = points.map(p => p[0]), y = points.map(p => p[1]); this.pane = [Math.max(old[0], Math.min(...x) - 2), Math.max(old[1], Math.min(...y) - 2), Math.min(old[2], Math.max(...x) + 2), Math.min(old[3], Math.max(...y) + 2)]; }
    try { return this.group({ 'clip-path': `url(#${id})` }, draw); } finally { this.pane = old; }
  }
  gradient(kind, stops, attrs = {}, id = this.id('g')) {
    (this.made ??= new Map()).set(`url(#${id})`, { kind, stops, attrs });
    this.defs.push(`<${kind}Gradient id="${id}"${Scene.attrs(attrs)}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</${kind}Gradient>`);
    return `url(#${id})`;
  }
  down(...stops) { return this.gradient('linear', stops, { x1: 0, y1: 0, x2: 0, y2: 1 }); }
  across(...stops) { return this.gradient('linear', stops, { x1: 0, y1: 0, x2: 1, y2: 0 }); }

  /** A flat surface: origin, and the two directions its drawings are measured along. */
  plane(origin, u = [1, 0, 0], v = [0, 0, 1]) { return new Plane(this, origin, unit(u), unit(v)); }
  floor(z = 0) { return this.plane([0, 0, z], [1, 0, 0], [0, 1, 0]); }

  /** Upright box, seen from any side. shade: [front/back, sides, top] mixes. */
  box([x, y, z], [w, d, h], color, { yaw = 0, hatch = true, line = 1, faces } = {}) {
    const a = yaw * Math.PI / 180, U = [Math.cos(a), Math.sin(a), 0], V = [-Math.sin(a), Math.cos(a), 0], o = [x, y, z];
    const eye = this.camera.at, all = [
      ['front', o, U, [0, 0, 1], w, h, .06], ['back', add(add(o, U, w), V, d), U.map(q => -q), [0, 0, 1], w, h, .3],
      ['left', add(o, V, d), V.map(q => -q), [0, 0, 1], d, h, .26], ['right', add(o, U, w), V, [0, 0, 1], d, h, .26],
      ['top', add(o, [0, 0, 1], h), U, V, w, d, -.14], ['bottom', add(o, V, d), U, V.map(q => -q), w, d, .55]];
    for (const [name, p, u, v, a1, b1, s] of all) {
      if (dot(cross(u, v), sub(eye, p)) <= 0) continue;
      const face = this.plane(p, u, v), c = s < 0 ? pale(color, -s) : dark(color, s);
      face.rect(0, 0, a1, b1, { fill: c, stroke: INK, sw: line });
      if (hatch && s > .2) face.hatch(box2(0, 0, a1, b1), { angle: 90, gap: .022, op: .35 });
      faces?.[name]?.(face, a1, b1);
    }
    return this;
  }
  /** A profile pushed sideways: arms, seats, scrolls. profile in (depth, height). */
  extrude(profile, [x, y, z], width, color, { yaw = 0, light = [-.4, -.5, .8], side = 0, line = 1, gap = .02, cap } = {}) {
    const a = yaw * Math.PI / 180, U = [Math.cos(a), Math.sin(a), 0], V = [-Math.sin(a), Math.cos(a), 0], L = unit(light), eye = this.camera.at;
    const at = (p, w) => [x + V[0] * p[0] + U[0] * w, y + V[1] * p[0] + U[1] * w, z + p[1]];
    const area = profile.reduce((s, p, i) => { const q = profile[(i + 1) % profile.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), turn = Math.sign(area) || 1;
    const seen = [], strips = profile.map((p, i) => {
      const q = profile[(i + 1) % profile.length], n = unit([V[0] * (q[1] - p[1]) * turn, V[1] * (q[1] - p[1]) * turn, -(q[0] - p[0]) * turn]);
      const mid = at([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], width / 2); seen.push({ n, on: dot(n, sub(eye, mid)) > 0 });
      return { pts: [at(p, 0), at(q, 0), at(q, width), at(p, width)], n, mid };
    }).filter((s, i) => seen[i].on).sort((p, q) => this.view(q.mid)[1] - this.view(p.mid)[1]);
    for (const s of strips) {
      const k = Math.max(0, dot(s.n, L)), c = k > .55 ? pale(color, (k - .55) * .5) : dark(color, (.55 - k) * .85);
      this.poly(s.pts, { fill: c, stroke: c, sw: .8 });
      if (k < .5) {
        const len = Math.hypot(...sub(s.pts[1], s.pts[0])), count = Math.max(1, Math.round(len / gap * (1 - k)));
        let d = ''; for (let i = 0; i < count; i++) { const t = (i + .5) / count; d += Scene.d(this.cut([0, 1].map(e => add(s.pts[e ? 3 : 0], sub(s.pts[e ? 2 : 1], s.pts[e ? 3 : 0]), t)), false)); }
        this.path(d, { stroke: veiled(INK, this.view(s.mid)[1]), sw: .7, op: .4 });
      }
    }
    for (const w of [0, width]) {
      const n = U.map(q => w ? q : -q); if (dot(n, sub(eye, at(profile[0], w))) <= 0) continue;
      this.poly(profile.map(p => at(p, w)), { fill: dark(color, .22 + side), stroke: INK, sw: line });
      const face = this.plane([x + U[0] * w, y + U[1] * w, z], V, [0, 0, 1]); face.hatch(profile, { angle: 40, gap: gap * 1.2, op: .3 }); cap?.(face);
    }
    // Outline: where the surface turns away or folds, and both ends.
    let edge = ''; profile.forEach((p, i) => {
      const a = seen[(i + seen.length - 1) % seen.length], b = seen[i], q = profile[(i + 1) % profile.length];
      if (a.on !== b.on || (a.on && dot(a.n, b.n) < .55)) edge += Scene.d(this.cut([at(p, 0), at(p, width)], false));
      if (b.on) for (const w of [0, width]) edge += Scene.d(this.cut([at(p, w), at(q, w)], false));
    });
    this.path(edge, { stroke: veiled(INK, this.view([x, y, z])[1]), sw: line, cap: 'round' });
    return this;
  }
  /** A solid through a row of closed outlines with the same number of points (world
   *  metres). Faces, folds and ends come from the shape itself, so parts that rest on
   *  each other look so. caps: drawn on the first and on the last end, when seen. open: no ends, for a sleeve on another solid. */
  loft(rings, color, { light = [-.4, -.5, .8], line = 1, gap = .02, crease = .6, caps = [], capShade = .12, open = false } = {}) {
    const L = unit(light), eye = this.camera.at, m = rings[0].length, faces = [];
    const mean = list => list.reduce((a, b) => add(a, b), [0, 0, 0]).map(v => v / list.length);
    const tri = (a, b, c) => dot(a, cross(b, c)), fan = (r, sign) => r.reduce((v, p, i) => v + (i > 1 ? sign * tri(r[0], r[i - 1], p) : 0), 0);
    let volume = -fan(rings[0], 1) + fan(rings.at(-1), 1);
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < m; j++) {
      const k = (j + 1) % m, pts = [rings[i][j], rings[i][k], rings[i + 1][k], rings[i + 1][j]];
      volume += tri(pts[0], pts[1], pts[2]) + tri(pts[0], pts[2], pts[3]);
      faces.push({ i, j, pts, n: unit(cross(sub(pts[2], pts[0]), sub(pts[3], pts[1]))), mid: mean(pts) });
    }
    const turn = Math.sign(volume) || 1, ends = [rings[0], rings.at(-1)].map((r, e) => {
      let n = [0, 0, 0]; r.forEach((p, i) => { n = add(n, cross(p, r[(i + 1) % m])); }); n = unit(n).map(v => v * (e ? turn : -turn)); return { pts: r, n, mid: mean(r), on: !open && dot(n, sub(eye, mean(r))) > 0 };
    });
    for (const f of faces) { f.n = f.n.map(v => v * turn); f.on = dot(f.n, sub(eye, f.mid)) > 0; f.far = this.view(f.mid)[1]; f.edges = []; }
    const get = (i, j) => i < 0 ? ends[0] : i > rings.length - 2 ? ends[1] : faces[i * m + (j + m) % m];
    const tone = n => { const k = Math.max(0, dot(n, L)); return [k, k > .55 ? pale(color, (k - .55) * .5) : dark(color, (.55 - k) * .85)]; };
    // An edge is drawn where the solid turns away or folds, with the nearer of its two faces.
    const edge = (a, b, p, q) => {
      if (!a.on && !b.on || a.on && b.on && dot(a.n, b.n) > crease) return;
      const f = !a.edges ? b : !b.edges ? a : !a.on ? b : !b.on ? a : a.far < b.far ? a : b; (f.on || !f.edges ? f : f === a ? b : a).edges?.push([p, q]);
    };
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < m; j++) edge(get(i, j - 1), get(i, j), rings[i][j], rings[i + 1][j]);
    for (let i = 0; i < rings.length; i++) for (let j = 0; j < m; j++) edge(get(i - 1, j), get(i, j), rings[i][j], rings[i][(j + 1) % m]);
    for (const f of faces.filter(f => f.on).sort((a, b) => b.far - a.far)) {
      const [k, c] = tone(f.n); this.poly(f.pts, { fill: c, stroke: c, sw: .8 });
      if (k < .5) {
        const [a, b, e, g] = f.pts, count = Math.round(Math.hypot(...sub(b, a)) / gap * (1 - k)); let d = '';
        for (let q = 0; q < count; q++) { const t = (q + .5) / count; d += Scene.d(this.cut([add(a, sub(b, a), t), add(g, sub(e, g), t)], false)); }
        this.path(d, { stroke: veiled(INK, f.far), sw: .7, op: .35 });
      }
      this.path(f.edges.map(e => Scene.d(this.cut(e, false))).join(''), { stroke: veiled(INK, f.far), sw: line, cap: 'round' });
    }
    ends.forEach((e, i) => { if (!e.on) return; this.poly(e.pts, { fill: dark(tone(e.n)[1], capShade), stroke: INK, sw: line }); caps[i]?.(); });
    return this;
  }
  /** Turned work: a silhouette facing the eye. profile in (radius, height), bottom up. */
  turned(profile, at, color, more) { this.away(at, () => this.lathe(profile, at, color, more)); return this; }
  lathe(profile, at, color, { line = 1, shine = .25, hatch = true, tilt = 0, fill, cap } = {}) {
    const k = this.scale(at), [cx, cy] = this.project(at), t = tilt * Math.PI / 180, v = this.view(at), far = Math.hypot(v[0], v[1]), [e, g] = [v[1] / far, v[0] / far];
    // A point of the solid: x across the line of sight, d along it. Its outline is where the sight only grazes it.
    const spot = (x, d, h) => { const p = this.flat([v[0] + x * e + d * g, v[1] - x * g + d * e, v[2] + h]), a = p[0] - cx, b = p[1] - cy; return [cx + a * Math.cos(t) - b * Math.sin(t), cy + a * Math.sin(t) + b * Math.cos(t)]; };
    const put = (r, h) => spot(r, 0, h);
    // Both ends are round: half of each ring closes the outline, the end that faces the eye is a disc.
    const high = this.camera.at[2], round = r => r * k > 2 && k > 25;
    const half = ([r, h], front) => arc(0, 0, r, r, 0, front ? -180 : 180, 10).map(([x, d]) => spot(x, d, h));
    const lo = profile[0], hi = profile.at(-1), under = at[2] + lo[1] > high, over = at[2] + hi[1] < high;
    const pts = [...profile.map(([r, h]) => put(r, h)), ...(round(hi[0]) ? half(hi, !over).slice(1, -1) : []), ...[...profile].reverse().map(([r, h]) => put(-r, h)), ...(round(lo[0]) ? half(lo, !under).reverse().slice(1, -1) : [])];
    this.poly2(pts, { fill: fill ?? this.across([0, dark(color, .5)], [.3, pale(color, shine)], [.62, color], [1, dark(color, .55)]), stroke: INK, sw: line, join: 'round' });
    if (hatch && k > 40) {
      let d = ''; for (const s of [.55, .7, .84]) d += Scene.d(profile.map(([r, h]) => put(r * s, h)));
      this.path(d, this.there({ stroke: INK, sw: .6, op: .45 }));
    }
    const disc = (end, color) => this.poly2([...half(end, true), ...half(end, false).reverse().slice(1, -1)], { fill: color, stroke: INK, sw: line * .9 });
    if (over && round(hi[0])) disc(hi, cap ?? fill ?? pale(color, .14)); if (under && round(lo[0])) disc(lo, dark(color, .5));
    return this;
  }

  /** The light map: a dark room with pools of light, multiplied over the drawing. */
  light(ambient, draw, { box: b } = {}) {
    if (NIGHT) return NIGHT.light(this, draw);
    const [x, y, w, h] = b ?? [0, 0, this.width, this.height];
    this.raw(`<g style="mix-blend-mode:multiply"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${ambient}"/>`);
    draw?.(); return this.raw('</g>');
  }
  pool(...pool) {
    if (NIGHT) pool = NIGHT.pool(this, pool); if (!pool) return this; const [[x, y], rx, ry, color, strength = 1, { hold = .15, mode = 'screen' } = {}] = pool;
    const f = this.gradient('radial', [[0, color, strength], [hold, color, strength * .92], [.55, color, strength * .38], [1, color, 0]]);
    return this.raw(`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${f}" style="mix-blend-mode:${mode}"/>`);
  }
  soft(sd) { const id = this.id('b'); this.defs.push(`<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${sd}"/></filter>`); return `url(#${id})`; }

  svg(title, attrs = {}) {
    for (const { i, text } of (this.marks ?? []).sort((a, b) => b.i - a.i)) this.out.splice(i, 0, text); this.marks = [];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.width} ${this.height}" role="img" aria-label="${title}"${Scene.attrs(attrs)}>\n<defs>${this.defs.join('\n')}</defs>\n${this.out.join('\n')}\n</svg>\n`;
  }
}

export class Plane {
  constructor(scene, origin, u, v) { Object.assign(this, { scene, origin, u, v }); }
  at(a, b, out = 0) { const n = cross(this.u, this.v); return this.origin.map((o, i) => o + this.u[i] * a + this.v[i] * b + n[i] * out); }
  screen(a, b) { return this.scene.project(this.at(a, b)); }
  /** The same surface moved along itself, or towards the eye by `out`. */
  shift(a, b, out = 0) { return new Plane(this.scene, this.at(a, b, out), this.u, this.v); }
  poly(points, style) { this.scene.poly(points.map(p => this.at(...p)), style, AIR && cross(this.u, this.v)); return this; }
  line(points, style) { this.scene.line(points.map(p => this.at(...p)), style); return this; }
  rect(a, b, w, h, style) { return this.poly(box2(a, b, w, h), style); }
  /** Many strokes as one path. */
  lines(list, style) { this.scene.path(this.seen(list, false), this.faded(list, { stroke: INK, sw: .8, cap: 'round', ...style })); return this; }
  polys(list, style) { this.scene.path(this.seen(list, true), this.faded(list, style)); return this; }
  faded(list, style) { return AIR && list.length ? this.scene.faded(list.flatMap(l => l.map(p => this.at(...p))), style, cross(this.u, this.v)) : style; }
  seen(list, closed) { const s = this.scene; return list.map(l => { const q = s.cut(l.map(p => this.at(...p)), closed); return s.shows(q) ? Scene.d(q, closed) : ''; }).join(''); }
  hatch(poly, { angle = 45, gap = .04, jitter = .15, ...style } = {}) {
    const r = this.scene.random, list = hatching(poly, angle, gap).map(([p, q]) => {
      const a = r() * jitter * .4, b = 1 - r() * jitter; return [[p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a], [p[0] + (q[0] - p[0]) * b, p[1] + (q[1] - p[1]) * b]];
    });
    return this.lines(list, { sw: .7, op: .5, ...style });
  }
  text(string, a, b, size, style) {
    // An affine fit of the surface around the text: enough for short lettering.
    const o = this.screen(a, b), x = this.screen(a + size, b), y = this.screen(a, b - size), m = [x[0] - o[0], x[1] - o[1], y[0] - o[0], y[1] - o[1], o[0], o[1]].map(v => Math.round(v * 1000) / 1000);
    this.scene.raw(`<text transform="matrix(${m.join(' ')})" font-size="1" font-family="Georgia,'Times New Roman',serif"${Scene.attrs(this.faded([[[a, b]]], { fill: INK, ...style }))}>${string}</text>`); return this;
  }

  /** Clock hands, laid on the dial so that a page can turn them: rotate(degrees) on data-hand. */
  hands(a, b, r, hour, minute) {
    const o = this.screen(a, b), x = this.screen(a + r, b), y = this.screen(a, b - r), m = [x[0] - o[0], x[1] - o[1], y[0] - o[0], y[1] - o[1], ...o].map(v => Math.round(v * 100) / 100);
    const ink = veiled(INK, this.scene.view(this.at(a, b))[1]), hand = (name, turn, len, w) => `<g data-hand="${name}" transform="rotate(${turn})"><path d="M0 .16L0 ${-len}" stroke="${ink}" stroke-width="${w}" stroke-linecap="round"/></g>`;
    this.scene.raw(`<g data-clock="" transform="matrix(${m.join(' ')})">${hand('hour', (hour % 12) * 30 + minute / 2, .5, .13)}${hand('minute', minute * 6, .78, .09)}<circle r=".09" fill="${ink}"/></g>`); return this;
  }
  /** Raised panel: light above and left, hatched shadow below and right. */
  panel(a, b, w, h, color, { bevel = .035, sunk = false, line = .9 } = {}) {
    const i = box2(a + bevel, b + bevel, w - 2 * bevel, h - 2 * bevel), o = box2(a, b, w, h), light = pale(color, .2), shade = dark(color, .45);
    const [low, high] = sunk ? [light, shade] : [shade, light];
    this.poly([o[0], o[1], i[1], i[0]], { fill: low }); this.poly([o[1], o[2], i[2], i[1]], { fill: low });
    this.poly([o[2], o[3], i[3], i[2]], { fill: high }); this.poly([o[3], o[0], i[0], i[3]], { fill: high });
    this.poly(i, { fill: color, stroke: INK, sw: line * .7 }); this.poly(o, { stroke: INK, sw: line });
    this.hatch([[a + w - bevel, b + bevel], [a + w - bevel, b + h - bevel], [a + w * .72, b + bevel]], { angle: 90, gap: .018, op: .3 });
    return this;
  }
  /** Interior door with its frame. Hinged on the left unless told otherwise. */
  door(a, b, w, h, wood, { frame = .11, panels = [[.1, .1, .8, .34], [.1, .52, .8, .4]], split = true, knob = 'right', number, open = null } = {}) {
    const s = this.scene;
    this.rect(a - frame, b, frame, h + frame, { fill: dark(wood, .1), stroke: INK, sw: 1 }).rect(a + w, b, frame, h + frame, { fill: dark(wood, .25), stroke: INK, sw: 1 })
      .rect(a - frame * 1.25, b + h, w + frame * 2.5, frame * 1.15, { fill: pale(wood, .08), stroke: INK, sw: 1.1 }).rect(a - frame * 1.5, b + h + frame * 1.15, w + frame * 3, frame * .35, { fill: pale(wood, .18), stroke: INK, sw: 1 });
    this.lines([-.7, -.35].map(k => [[a + frame * k, b], [a + frame * k, b + h - frame * k]]).concat([.35, .7].map(k => [[a + w + frame * k, b], [a + w + frame * k, b + h + frame * k]])), { op: .5 });
    if (open) { this.rect(a, b, w, h, { fill: '#0b0808' }); open(this); return this; }
    this.rect(a, b, w, h, { fill: wood, stroke: INK, sw: 1.2 });
    const grain = []; for (let i = 0; i < 26; i++) { const x = a + s.random() * w, y = b + s.random() * h; grain.push([[x, y], [x + .004, Math.min(b + h, y + .2 + s.random() * .4)]]); }
    this.lines(grain, { sw: .5, op: .35 });
    for (const [x, y, pw, ph] of panels) {
      if (split) for (const k of [0, 1]) this.panel(a + w * (x + k * (pw / 2 + .02)), b + h * y, w * (pw / 2 - .02), h * ph, wood);
      else this.panel(a + w * x, b + h * y, w * pw, h * ph, wood);
    }
    const kx = knob === 'right' ? a + w * .925 : a + w * .075;
    s.poly(ring(0, 0, .032).map(([x, y]) => this.at(kx + x, b + h * .47 + y, .04)), { fill: '#d9a441', stroke: INK, sw: 1 });
    this.rect(kx - .012, b + h * .39, .024, .06, { fill: '#c08a30', stroke: INK, sw: .7 });
    return this;
  }
  /** Wainscot of raised panels, with skirting and rail. */
  dado(a, w, h, color, wood, { panel = .55, skirting = .16 } = {}) {
    this.rect(a, 0, w, h, { fill: color, stroke: INK, sw: .8 });
    const n = Math.max(1, Math.round(w / panel)), step = w / n;
    for (let i = 0; i < n; i++) {
      this.panel(a + i * step + .05, skirting + .06, step - .1, h - skirting - .16, color, { bevel: .025, line: .7 });
      const cx = a + (i + .5) * step, cy = skirting + (h - skirting) / 2 - .03, r = Math.min(step, h - skirting) * .24;
      this.lines([ring(cx, cy, r, r, 8).concat([[cx + r, cy]]), [[cx - r * .8, cy], [cx + r * .8, cy]], [[cx, cy - r * .8], [cx, cy + r * .8]]], { op: .3, sw: .6 });
    }
    this.rect(a, 0, w, skirting, { fill: wood, stroke: INK, sw: 1 }).lines([[[a, skirting * .75], [a + w, skirting * .75]]], { op: .7 });
    this.rect(a, h - .06, w, .07, { fill: pale(wood, .12), stroke: INK, sw: 1 }).lines([[[a, h - .035], [a + w, h - .035]]], { op: .7 });
    return this;
  }
  /** Repeat a small motif, given in unit coordinates, over an area. */
  paper(poly, motif, { size = .42, half = true, ...style } = {}) {
    const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), list = [], inside = ([x, y]) => { let c = false; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) c = !c; }); return c; };
    let row = 0;
    for (let y = Math.min(...ys); y < Math.max(...ys) + size; y += size * (half ? .75 : 1), row++) for (let x = Math.min(...xs) - size + (half && row % 2 ? size / 2 : 0); x < Math.max(...xs) + size; x += size)
      for (const shape of motif) { const pts = shape.map(([p, q]) => [x + p * size, y + q * size]); if (pts.every(inside)) list.push(pts); }
    return style.fill ? this.polys(list, style) : this.lines(list, style);
  }
}

/** Wallpaper motifs in a unit square. */
export const PALMETTE = [
  trace('M.5 .1 C.38 .3 .4 .5 .5 .72 C.6 .5 .62 .3 .5 .1Z', 5), trace('M.46 .2 C.3 .22 .22 .36 .25 .55 C.34 .5 .42 .4 .46 .2Z', 5), trace('M.54 .2 C.7 .22 .78 .36 .75 .55 C.66 .5 .58 .4 .54 .2Z', 5),
  trace('M.44 .14 C.3 .06 .16 .1 .12 .26 C.24 .28 .36 .24 .44 .14Z', 5), trace('M.56 .14 C.7 .06 .84 .1 .88 .26 C.76 .28 .64 .24 .56 .14Z', 5), ring(.5, .84, .05, .05, 8)];
export const WAVE = [trace('M0 .5 C.17 .9 .33 .9 .5 .5 C.67 .1 .83 .1 1 .5', 6)];
