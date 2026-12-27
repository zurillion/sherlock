// The plan of leatherhead.mjs made solid: a list of flat faces and of drawn edges, in metres.
// Every face says what it belongs to (`who`) and in which layer it is, so that roofs and upper
// floors can be lifted off. No picture is stored: change the plan, and the model follows.
import { BRIDGE, CHIP, PLANKS, deck, opening } from './bridge.mjs';
import { BEDS, THINGS, flowers, plants } from './garden.mjs';
import { AROUND, HEDGE, HOUSES, PATHS, PAVEMENTS, PLATFORMS, POOL, RAILS, ROADS, SPOTS, WALLS, WATER, flows, foot, ground, place, places, trail } from './leatherhead.mjs';

const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), blend = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round((v + (q[i] - v) * t) * 255).toString(16).padStart(2, '0')).join(''); };
const WOOD = '#6b4a30', OAK = '#5a3a22', GLASS = '#5f7480', CUT = '#3b2b26', STONE = '#d2b98a', IRON = '#2f3038', BRICK = '#9c553c';
function dice(seed) { let x = seed; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

/** A builder with a place to stand: `put` turns the plan of a house into the big one. */
export class Body {
  constructor(out, { layer, who, put = p => p, z = 0 }) { Object.assign(this, { out, layer, who, put, z }); }
  on(layer) { return new Body(this.out, { ...this, layer }); }
  at([x, y, z]) { const [a, b] = this.put([x, y]); return [a, b, z + this.z]; }
  face(p, c, o = {}) { this.out.faces.push({ p: p.map(q => this.at(q)), c, layer: this.layer, who: this.who, ...o }); return this; }
  line(...p) { for (let i = 0; i + 1 < p.length; i++) this.out.lines.push({ p: [this.at(p[i]), this.at(p[i + 1])], layer: this.layer }); return this; }
  loop(...p) { return this.line(...p, p[0]); }
  /** c: one colour, or one for each side: w, e, s, n, top, under. */
  box([x0, y0, z0], [x1, y1, z1], c, { edge = true, ...o } = {}) {
    const k = typeof c === 'string' ? { w: c, e: c, s: c, n: c, top: c } : c, v = (x, y, z) => [x ? x1 : x0, y ? y1 : y0, z ? z1 : z0];
    for (const [s, q] of [['w', [v(0, 1, 0), v(0, 0, 0), v(0, 0, 1), v(0, 1, 1)]], ['e', [v(1, 0, 0), v(1, 1, 0), v(1, 1, 1), v(1, 0, 1)]], ['s', [v(0, 0, 0), v(1, 0, 0), v(1, 0, 1), v(0, 0, 1)]], ['n', [v(1, 1, 0), v(0, 1, 0), v(0, 1, 1), v(1, 1, 1)]], ['top', [v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)]], ['under', [v(0, 1, 0), v(1, 1, 0), v(1, 0, 0), v(0, 0, 0)]]]) if (k[s]) this.face(q, k[s], o);
    if (edge) { this.loop(v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)).loop(v(0, 0, 0), v(1, 0, 0), v(1, 1, 0), v(0, 1, 0)); for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) this.line(v(a, b, 0), v(a, b, 1)); } return this;
  }
  /** A wall along x or y, with its doors and windows. `cm`, `cp`: colours of the side towards the
   *  smaller and the larger coordinate; `out`: which of the two is in the open air (-1, 1 or 0). */
  wall(axis, at, a, b, z0, z1, { t = .14, cm, cp, holes = [], out = 0, ext = [0, 0], frame = '#efe6cc', timber, pointed, cut = CUT } = {}) {
    const P = (u, off, z) => axis === 'y' ? [at + off, u, z] : [u, at + off, z], h = t / 2, A = a - ext[0], B = b + ext[1], list = [...holes].sort((p, q) => p.u - q.u);
    const piece = (u0, u1, lo, hi, top) => { if (u1 - u0 < .01 || hi - lo < .01) return; this.face([P(u0, -h, lo), P(u1, -h, lo), P(u1, -h, hi), P(u0, -h, hi)], cm).face([P(u0, h, lo), P(u1, h, lo), P(u1, h, hi), P(u0, h, hi)], cp); if (top) this.face([P(u0, -h, hi), P(u1, -h, hi), P(u1, h, hi), P(u0, h, hi)], cut); };
    let u = A; for (const o of list) { const l = o.u - o.w / 2, r = o.u + o.w / 2; piece(u, l, z0, z1, true); piece(l, r, z0, o.sill, false); piece(l, r, o.top, z1, true); u = r; } piece(u, B, z0, z1, true);
    for (const e of [A, B]) this.face([P(e, -h, z0), P(e, h, z0), P(e, h, z1), P(e, -h, z1)], out ? out < 0 ? cm : cp : cut);
    for (const s of [-h, h]) { this.line(P(A, s, z0), P(B, s, z0)).line(P(A, s, z1), P(B, s, z1)); for (const [e, x] of [[A, ext[0]], [B, ext[1]]]) if (x) this.line(P(e, s, z0), P(e, s, z1)); }
    if (timber && out) { const s = out * (h + .012), bar = (p, q, r2, w) => this.face([p, q, r2, w], CUT), solid = x => list.find(o => Math.abs(x - o.u) < o.w / 2 + .05); for (const z of [z0 + .02, z1 - .2]) bar(P(A, s, z), P(B, s, z), P(B, s, z + .18), P(A, s, z + .18)); const n = Math.max(2, Math.round((B - A) / .62)); for (let i = 0; i <= n; i++) { const x = A + .07 + (B - A - .14) * i / n, o = solid(x), run = o ? [[z0, o.sill - .08], [o.top + .08, z1]] : [[z0, z1]]; for (const [lo, hi] of run) if (hi - lo > .1) bar(P(x - .07, s, lo), P(x + .07, s, lo), P(x + .07, s, hi), P(x - .07, s, hi)); } }
    for (const o of list) {
      const l = o.u - o.w / 2, r = o.u + o.w / 2; for (const e of [l, r]) this.face([P(e, -h, o.sill), P(e, h, o.sill), P(e, h, o.top), P(e, -h, o.top)], frame); this.face([P(l, -h, o.top), P(r, -h, o.top), P(r, h, o.top), P(l, h, o.top)], frame); if (o.sill > z0) this.face([P(l, -h, o.sill), P(r, -h, o.sill), P(r, h, o.sill), P(l, h, o.sill)], frame);
      for (const s of [-h, h]) this.loop(P(l, s, o.sill), P(r, s, o.sill), P(r, s, o.top), P(l, s, o.top));
      if (o.door) { if (!o.open) { const d = .035, c = o.c ?? (out ? OAK : WOOD); for (const s of [-d, d]) { this.face([P(l, s, o.sill), P(r, s, o.sill), P(r, s, o.top), P(l, s, o.top)], c); for (const [q0, q1] of [[.08, .46], [.54, .94]]) for (const [w0, w1] of [[.1, .45], [.55, .9]]) { const k = (e, z) => P(l + (r - l) * e, s * 1.3, o.sill + (o.top - o.sill) * z); this.loop(k(w0, q0), k(w1, q0), k(w1, q1), k(w0, q1)); } } } }
      else {
        // Glass is seen from outside only: from the room the eye goes through it.
        const g = [P(l, 0, o.sill), P(r, 0, o.sill), P(r, 0, o.top), P(l, 0, o.top)], flip = (axis === 'y') === (out > 0); if (out) this.face(flip ? g : [...g].reverse(), GLASS, { kind: o.lit ? 'lit' : 'glass', oneway: true });
        const m = Math.max(1, Math.round(o.w / .75)), bar = (u0, u1, lo, hi) => this.face([P(u0, 0, lo), P(u1, 0, lo), P(u1, 0, hi), P(u0, 0, hi)], frame); for (let i = 1; i < m; i++) { const x = l + o.w * i / m; bar(x - .03, x + .03, o.sill, o.top); } bar(l, r, (o.sill + o.top) / 2 - .03, (o.sill + o.top) / 2 + .03); bar(l, l + .06, o.sill, o.top); bar(r - .06, r, o.sill, o.top); if (out) { const s = out * (h + .1); this.box(axis === 'y' ? [at + Math.min(0, s), l - .1, o.sill - .12] : [l - .1, at + Math.min(0, s), o.sill - .12], axis === 'y' ? [at + Math.max(0, s), r + .1, o.sill] : [r + .1, at + Math.max(0, s), o.sill], frame, { edge: false }); }
      }
      // The pointed hood of the Gothic windows.
      if (pointed && out && (o.w < 2.3)) { const s = out * (h + .03), k = o.w * .62, side = m => { const q = []; for (let i = 0; i <= 5; i++) { const v = i / 5; q.push([o.u + m * o.w / 2 * Math.cos(v * Math.PI / 2) ** .8, o.top + k * Math.sin(v * Math.PI / 2)]); } return q; }, arch = [...side(1), ...side(-1).reverse().slice(1)]; this.face(arch.map(([x, z]) => P(x, s, z)), o.door ? GLASS : blend(frame, '#8a5a3c', .35), { kind: o.door ? 'lit' : undefined }); this.line(...arch.map(([x, z]) => P(x, s, z))); }
    }
    return this;
  }

  /** Every shape of roof of the plan; `wall` is the colour of what closes its ends. `within` says
   *  if a point is inside a room: where a roof leans on another part of the house it has no eaves. */
  roof({ rect: [x0, y0, x1, y1], low, top, axis, lean, hip, flat }, c, wall, { over = .35, timber, porch, within = () => false } = {}) {
    const e = .17, T = .28, w = x1 - x0, d = y1 - y0, soffit = blend(c, '#000000', .35), rim = blend(c, '#000000', .25), up = ([x, y, z]) => [x, y, z + T];
    // Lead behind a parapet, with its coping.
    if (flat) return this.box([x0 - e, y0 - e, low - .1], [x1 + e, y1 + e, low + flat], { w: wall, e: wall, s: wall, n: wall, top: c }).box([x0 - e - .08, y0 - e - .08, low + flat], [x1 + e + .08, y1 + e + .08, low + flat + .12], '#d8ccaa', { edge: false });
    // A piece of slope with its underside; `out` is the edge in the air, from p[0] to p[1].
    const piece = (p, out) => { this.face(p.map(up), c).face([...p].reverse(), soffit); if (out) this.face([p[0], p[1], up(p[1]), up(p[0])], rim).line(up(p[0]), up(p[1])).line(p[0], p[1]); };
    // The eaves, in short lengths; f(s, t): s along the edge from 0 to 1, t from the wall (0) to the edge (1).
    const eaves = (f, n) => { for (let i = 0; i < n; i++) { const m = f((i + .5) / n, 1); if (!within(...m)) piece([f(i / n, 1), f((i + 1) / n, 1), f((i + 1) / n, 0), f(i / n, 0)], true); } };
    if (axis === 'tip' || hip) {
      const k = hip ? (top - low) / (d / 2) : 0, z = low - k * over, m = (y0 + y1) / 2, a = hip ? [x0 + d / 2, m, top] : [(x0 + x1) / 2, m, top], b = hip ? [x1 - d / 2, m, top] : a, q = [[x0 - over, y0 - over, z], [x1 + over, y0 - over, z], [x1 + over, y1 + over, z], [x0 - over, y1 + over, z]], r = [[x0 - e, y0 - e, z], [x1 + e, y0 - e, z], [x1 + e, y1 + e, z], [x0 - e, y1 + e, z]];
      for (const p of hip ? [[q[0], q[1], b, a], [q[1], q[2], b], [q[2], q[3], a, b], [q[3], q[0], a]] : [[q[0], q[1], a], [q[1], q[2], a], [q[2], q[3], a], [q[3], q[0], a]]) this.face(p, c).loop(...p); q.forEach((p, i) => this.face([p, q[(i + 1) % 4], r[(i + 1) % 4], r[i]], soffit)); return this;
    }
    if (lean) {
      const X = lean === 'N' || lean === 'S', run = X ? d : w, len = X ? w : d, k = (top - low) / run, L = { N: (s, t) => [x0 + s * w, y1 - t], S: (s, t) => [x0 + s * w, y0 + t], W: (s, t) => [x0 + t, y0 + s * d], E: (s, t) => [x1 - t, y0 + s * d] }[lean], o = .15 / len, at = (s, t, z = low + k * t) => [...L(s, t), z];
      piece([at(-o, 0), at(1 + o, 0), at(1 + o, run), at(-o, run)]); this.line(up(at(-o, 0)), up(at(-o, run)), up(at(1 + o, run)), up(at(1 + o, 0))); eaves((s, t) => at(-o + (1 + 2 * o) * s, -over * t), Math.ceil(len / .8)); for (const s of [-e / len, 1 + e / len]) if (!within(...at(s, run / 2))) this.face([at(s, 0), at(s, run, low), at(s, run)], wall); return this;
    }
    const X = axis === 'x', half = (X ? d : w) / 2, k = (top - low) / half, m = X ? (y0 + y1) / 2 : (x0 + x1) / 2, [a, b] = X ? [x0, x1] : [y0, y1], back = porch ? 0 : over, at = (u, off) => X ? [u, m + off, top - k * Math.abs(off)] : [m + off, u, top - k * Math.abs(off)];
    for (const s of [-1, 1]) { piece([at(a, s * half), at(b, s * half), at(b, 0), at(a, 0)]); eaves((q, t) => at(a - back * .9 + (b - a + over * .9 + back * .9) * q, s * (half + over * t)), Math.ceil((b - a) / .8)); eaves((q, t) => at(b + over * t, s * half * q), Math.ceil(half / .8)); if (back) eaves((q, t) => at(a - over * t, s * half * q), Math.ceil(half / .8)); } this.line(up(at(a, 0)), up(at(b, 0)));
    for (const [u, s] of [[a - e, -1], [b + e, 1]].slice(porch ? 1 : 0)) { this.face([at(u, -half), at(u, half), at(u, 0)], wall);
      if (timber) for (let i = -5; i <= 5; i++) { const off = i * .62, g = half + e; if (Math.abs(off) > g - .25) continue; const v = u + s * .012, h = o => top - k * Math.abs(o) - .02, n = (o, z) => X ? [v, m + o, z] : [m + o, v, z]; this.face([n(off - .07, low), n(off + .07, low), n(off + .07, h(off + .07)), n(off - .07, h(off - .07))], CUT); if (!i) for (const z of [low, low + (top - low) * .42]) { const r2 = half * (1 - (z - low) / (top - low)); this.face([n(-r2, z), n(r2, z), n(r2 - .1, z + .18), n(-r2 + .1, z + .18)], CUT); } } }
    return this;
  }
  /** The part of a stack inside the house: plaster where it stands in a room, and there a fireplace. */
  breast([x, y, w, d], z0, z1, brick, floor) {
    const room = (a, b) => floor.rooms.find(r => r.id && r.rects.some(([p, q, r2, s]) => a > p && a < r2 && b > q && b < s)), o = .25, side = { w: [[x - o, y + d * .12], [x - o, y + d * .88]], e: [[x + w + o, y + d * .12], [x + w + o, y + d * .88]], s: [[x + w * .12, y - o], [x + w * .88, y - o]], n: [[x + w * .12, y + d + o], [x + w * .88, y + d + o]] }, c = { top: CUT }, m = [x + w / 2, y + d / 2], warm = new Set(), two = [];
    for (const k of ['s', 'n', 'w', 'e']) { const [p, q] = side[k].map(v => room(...v)); c[k] = p || q ? blend((p ?? q).paint, '#f3ead2', .5) : brick; const X = k === 's' || k === 'n', len = X ? w : d; if (p && q && p !== q) two.push([k, X, q]); if (!p || p !== q || len < .8 || warm.has(p)) continue; warm.add(p); const at = { w: x - .02, e: x + w + .02, s: y - .02, n: y + d + .02 }[k], P = (u, z, e = 0) => X ? [m[0] + u, at + (k === 'n' ? e : -e), z0 + z] : [at + (k === 'e' ? e : -e), m[1] + u, z0 + z], h = len * .32; this.face([P(-h, 0), P(h, 0), P(h, .85), P(-h, .85)], '#1c1412').loop(P(-h, 0), P(h, 0), P(h, .85), P(-h, .85)); this.face([P(-len / 2, 1.1), P(len / 2, 1.1), P(len / 2, 1.22, .02), P(-len / 2, 1.22, .02)], '#efe6cc').face([P(-len / 2, 1.22), P(len / 2, 1.22), P(len / 2, 1.22, .16), P(-len / 2, 1.22, .16)], '#efe6cc'); }
    this.box([x, y, z0], [x + w, y + d, z1], c);
    // A side that goes through the wall between two rooms has the colour of each.
    for (const [k, X, q] of two) { const from = Math.max(X ? x : y, Math.min(...q.rects.map(r => r[X ? 0 : 1]))), to = X ? x + w : y + d, at = { w: x - .004, e: x + w + .004, s: y - .004, n: y + d + .004 }[k], P = (u, z) => X ? [u, at, z] : [at, u, z]; if (to - from > .02) this.face([P(from, z0), P(to, z0), P(to, z1), P(from, z1)], blend(q.paint, '#f3ead2', .5)); }
    return this;
  }
  stack([x, y, w, d, top], z0, z1, brick = BRICK) { const last = z1 >= top; this.box([x, y, z0], [x + w, y + d, Math.min(z1, top)], { w: brick, e: brick, s: brick, n: brick, top: CUT }); if (last) { this.box([x - .1, y - .1, top - .3], [x + w + .1, y + d + .1, top], blend(brick, '#e8c9a0', .25)); const n = Math.max(1, Math.round(Math.max(w, d) / .55)); for (let i = 0; i < n; i++) { const u = (i + .5) / n, cx = x + (w >= d ? u * w : w / 2), cy = y + (w >= d ? d / 2 : u * d); this.box([cx - .13, cy - .13, top], [cx + .13, cy + .13, top + .5], '#c98a5a'); } } return this; }
}

/** Walls between the rooms of a floor, found from the rooms: the edges where the neighbour changes. */
function floorWalls(rooms, above) {
  const rects = rooms.flatMap(r => r.rects), up = (above ?? []).flatMap(r => r.rects), cuts = i => [...new Set([...rects, ...up].flatMap(q => [q[i], q[i + 2]]))].sort((a, b) => a - b), xs = cuts(0), ys = cuts(1);
  const find = (list, x, y) => list.findIndex(r => r.rects.some(([a, b, c, d]) => x > a && x < c && y > b && y < d)), mid = (l, i) => (l[i] + l[i + 1]) / 2, room = (i, j) => i < 0 || j < 0 || i >= xs.length - 1 || j >= ys.length - 1 ? -1 : find(rooms, mid(xs, i), mid(ys, j)), under = (i, j) => i >= 0 && j >= 0 && i < xs.length - 1 && j < ys.length - 1 && find(above ?? [], mid(xs, i), mid(ys, j)) >= 0;
  const walls = [], cells = []; for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) if (room(i, j) >= 0) cells.push({ rect: [xs[i], ys[j], xs[i + 1], ys[j + 1]], room: rooms[room(i, j)], under: under(i, j) });
  const scan = (axis, fixed, along, cell) => fixed.forEach((at, i) => { let run = null; for (let j = 0; j < along.length - 1; j++) { const [p, q] = [cell(i - 1, j), cell(i, j)], m = room(...p), n = room(...q), full = under(...p) || under(...q); if (m === n) { run = null; continue; } if (run && run.m === m && run.n === n && run.full === full) run.b = along[j + 1]; else walls.push(run = { axis, at, a: along[j], b: along[j + 1], m, n, full }); } });
  scan('y', xs, ys, (i, j) => [i, j]); scan('x', ys, xs, (j, i) => [i, j]); return { walls, cells };
}

/** A house of a plan: this one's, or another's with its own way to put it on the ground. */
export function house(out, key, H = HOUSES[key], put = place(key)) {
  const body = i => new Body(out, { layer: `${key}/${i}`, who: H.name, put, z: H.z }), inner = c => blend(c, '#f3ead2', .5);
  H.floors.forEach((f, i) => {
    const b = body(i), next = H.floors[i + 1], high = next ? next.z - f.z : f.h, { walls, cells } = floorWalls(f.rooms, next?.rooms), ends = new Set(walls.filter(w => w.m < 0 || w.n < 0).flatMap(w => [`${w.axis}${w.at}/${w.a}+`, `${w.axis}${w.at}/${w.b}-`]));
    for (const w of walls) {
      // Round a well with `rail` there is no wall: the balustrade is among the solids of the area.
      if (w.m >= 0 && w.n >= 0 && (f.rooms[w.m].rail || f.rooms[w.n].rail)) continue;
      const outer = w.m < 0 ? -1 : w.n < 0 ? 1 : 0, low = [w.m, w.n].filter(q => q >= 0).map(q => f.rooms[q].h ?? f.h), top = w.full || !next && !low.some(h => h !== f.h) ? high - (outer ? 0 : .04) : Math.max(...low) + .2, skin = H.timber && i ? H.trim : H.wall, side = q => q < 0 ? skin : inner(f.rooms[q].paint);
      const mine = (list, door) => (list ?? []).filter(o => w.axis === 'y' ? o.x === w.at && o.y > w.a && o.y < w.b : o.y === w.at && o.x > w.a && o.x < w.b).map(o => ({ ...o, u: w.axis === 'y' ? o.y : o.x, w: o.w ?? .9, sill: f.z + (o.sill ?? 0), top: f.z + (o.top ?? (key === 'brown' ? 2.3 : 2)), door, lit: o.lit ?? !!(outer && !H.dim && (i + Math.round(o.x * 3 + o.y)) % 3), c: o.c ?? (o.gate === 66 ? '#7a3f2c' : undefined) }));
      const t = outer ? .34 : H.thick ?? .14, e = t / 2 - .006; b.wall(w.axis, w.at, w.a, w.b, f.z, f.z + top, { t, cm: side(w.m), cp: side(w.n), out: outer, holes: [...mine(f.doors, true), ...mine(f.windows, false)], ext: outer ? [ends.has(`${w.axis}${w.at}/${w.a}-`) ? 0 : e, ends.has(`${w.axis}${w.at}/${w.b}+`) ? 0 : e] : [0, 0], frame: H.trim, timber: H.timber && i, pointed: H.pointed });
    }
    for (const { rect: [x0, y0, x1, y1], room, under } of cells) {
      const h = f.z + (room.h ?? f.h), lid = [[x0, y0], [x0, y1], [x1, y1], [x1, y0]], paint = blend(room.paint, '#5a3a22', .28);
      if (!room.well) b.face(lid.map(p => [...p, f.z]), paint, { who: room.id ? `@${room.id}` : H.name }); if (i && !room.well) b.face(lid.map(p => [...p, H.floors[i - 1].z + H.floors[i - 1].h - .02]).reverse(), '#e9e0c8');
      if (!under) body(i + 1).face(lid.map(p => [...p, h - .02]).reverse(), '#e9e0c8');
    }
    if (!i) for (const { rect: [x0, y0, x1, y1], room } of cells) if (!room.pit) b.box([x0 - .2, y0 - .2, -1.1], [x1 + .2, y1 + .2, -.02], blend(H.wall, '#2a2024', .45), { edge: false });
  });
  const within = (x, y, z) => H.floors.some(f => z > f.z - .3 && f.rooms.some(r => z < f.z + (r.h ?? f.h) + .3 && r.rects.some(([a, b, c, d]) => x > a - .1 && x < c + .1 && y > b - .1 && y < d + .1))), top = body(H.floors.length), wall = H.timber ? H.trim : H.wall;
  for (const r of H.raised ?? []) { const [x0, y0, x1, y1] = r.rect, e = .164; for (const [axis, at, a, b, s] of [['y', x0, y0, y1, -1], ['y', x1, y0, y1, 1], ['x', y0, x0, x1, -1], ['x', y1, x0, x1, 1]]) top.wall(axis, at, a, b, r.from, r.to, { t: .34, cm: H.wall, cp: H.wall, out: s, ext: [e, e], frame: H.trim, pointed: H.pointed, holes: r.windows.filter(o => axis === 'y' ? o.x === at : o.y === at).map(o => ({ ...o, u: axis === 'y' ? o.y : o.x, sill: r.from + o.sill, top: r.from + o.top })) }); }
  for (const r of H.roofs) {
    const low = r.low < (H.floors[1]?.z ?? 0) + .6, b = low ? body(1) : top; b.roof(r, H.roof, low && !H.timber ? H.wall : low ? H.trim : wall, { timber: H.timber, porch: r.porch, within });
    const [x0, y0, x1, y1] = r.rect; if (r.walls) { const g = body(0); g.box([x0, y0, -1.1], [x1, y1, r.low - .05], { w: H.wall, e: H.wall, s: H.wall, n: H.wall, top: CUT }); g.box([x0 - .04, (y0 + y1) / 2 - .5, 0], [x0, (y0 + y1) / 2 + .5, 2], OAK); }
    if (r.porch) { const g = body(0); for (const x of [x0 + .1, x1 - .35]) g.box([x, y1 - .3, -.4], [x + .25, y1 - .05, r.low], H.trim); g.box([x0, y0, -.6], [x1, y1, -.03], STONE); }
  }
  for (const c of H.chimneys) { const cut = H.floors.map(f => f.z); cut.forEach((z, i) => z >= (c[5] ?? 0) && body(i).breast(c, z, cut[i + 1] ?? z + H.floors[i].h, blend(BRICK, H.wall, .3), H.floors[i])); const z = H.floors.at(-1); top.stack(c, z.z + z.h, 99, blend(BRICK, H.wall, .3)); }
  for (const s of H.stairs) { const n = Math.round((s.z1 - s.z0) / .185), X = s.from[1] === s.to[1], b = body(0); for (let i = 0; i < n; i++) { const p = k => (X ? s.from[0] : s.from[1]) + (X ? s.to[0] - s.from[0] : s.to[1] - s.from[1]) * k / n, u = [p(i), p(i + 1)].sort((a, c) => a - c), z = s.z0 + (s.z1 - s.z0) * (i + 1) / n, c = X ? s.from[1] : s.from[0], h = s.w / 2; b.box(X ? [u[0], c - h, Math.max(0, z - .45)] : [c - h, u[0], Math.max(0, z - .45)], X ? [u[1], c + h, z] : [c + h, u[1], z], { w: '#8a6440', e: '#8a6440', s: '#8a6440', n: '#8a6440', top: '#b0523c', under: '#6b4a30' }); } }
}

/** A strip of ground along a line: a path, a road, the water. */
function ribbon(b, line, w, z, c, o = {}) {
  let last = null; line.forEach((p, i) => { const q = line[Math.min(i + 1, line.length - 1)], r = line[Math.max(i - 1, 0)], dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], row = [-1, -.33, .33, 1].map(k => { const x = p[0] + n[0] * w / 2 * k, y = p[1] + n[1] * w / 2 * k; return [x, y, z(x, y)]; }); if (last) for (let k = 0; k < 3; k++) b.face([last[k], row[k], row[k + 1], last[k + 1]], c, o); last = row; });
}

function land(out) {
  const b = new Body(out, { layer: 'land', who: 'terreno' }), cuts = (a, b2, fine, step) => { const l = []; for (let v = a; v <= b2 + .01; v += v >= fine[0] - .01 && v < fine[1] ? .5 : step) l.push(+v.toFixed(2)); return l; }, xs = cuts(-112, 90, [-78, 20], 2), ys = cuts(-104, 104, [-94, -2], 2), r = dice(77);
  const z = xs.map(x => ys.map(y => ground(x, y))), slope = (i, j) => { const a = Math.max(i - 1, 0), c = Math.min(i + 1, xs.length - 1), e = Math.max(j - 1, 0), g = Math.min(j + 1, ys.length - 1), u = (z[a][j] - z[c][j]) / (xs[c] - xs[a]), v = (z[i][e] - z[i][g]) / (ys[g] - ys[e]), l = Math.hypot(u, v, 1); return [u / l, v / l, 1 / l]; }, grass = (x, y) => { const edge = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a))), lawn = edge(x, -84, -66) * edge(x, 0, -8) * edge(y, 0, -4) * edge(y, -74, -58), k = Math.sin(x * .31) * Math.cos(y * .27) * .5 + .5; return blend(blend('#8a9c5a', '#7f9a4e', lawn), blend('#98a35f', '#6f8c46', lawn), k * .8 + r() * .2); };
  for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < ys.length; j++) { const q4 = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], n = q4.map(q => slope(...q)), p = q4.map(([a, c]) => [xs[a], ys[c], z[a][c]]), c = grass(xs[i], ys[j]); b.out.faces.push({ p: [p[0], p[1], p[2]], c, layer: 'land', who: 'terreno', kind: 'land', n: [n[0], n[1], n[2]] }, { p: [p[0], p[2], p[3]], c, layer: 'land', who: 'terreno', kind: 'land', n: [n[0], n[2], n[3]] }); }
  const water = new Body(out, { layer: 'land', who: 'ruscello' }), W = { kind: 'water' }; for (const s of flows) ribbon(water, s.line, s.w + (s.river ? 2 : 1.4), () => WATER, '#4d86a4', W);
  water.face(Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12; return [POOL.at[0] + Math.cos(a) * (POOL.r[0] + .5), POOL.at[1] + Math.sin(a) * (POOL.r[1] + .5), WATER + .01]; }), '#4d86a4', W);
  const road = new Body(out, { layer: 'land', who: 'strada' }), long = l => l.slice(1).flatMap((q, i) => { const p = l[i], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2)); return Array.from({ length: n + (i === l.length - 2 ? 1 : 0) }, (_, k) => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }), over = h => (x, y) => ground(x, y) + h;
  ROADS.forEach((q, i) => ribbon(road, long(q.line), q.w, over(.03 + i * .006), '#bca57a')); for (const [x0, y0, x1, y1] of PAVEMENTS) { const X = x1 - x0 > y1 - y0; ribbon(road, long(X ? [[x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2]] : [[(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]]), X ? y1 - y0 : x1 - x0, over(.12), '#b98a64'); }
  const yard = new Body(out, { layer: 'land', who: 'cortile lastricato' }); ribbon(yard, long([[4.2, -47.4], [20.1, -47.4]]), 4.6, over(.05), '#a9694c'); ribbon(yard, long([[17.3, -45.1], [17.3, -33.8]]), 5.6, over(.05), '#a9694c');
  for (const p of PATHS) if (!p.bridge) ribbon(new Body(out, { layer: 'land', who: 'sentiero' }), trail(p), p.w ?? 1.8, over(.07), '#d3b77e'); for (const id of Object.keys(SPOTS)) if (+id >= 63 && +id <= 91) { const [x, y] = SPOTS[id]; b.face(Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, u = x + Math.cos(a) * 1.7, v = y + Math.sin(a) * 1.7; return [u, v, ground(u, v) + .085]; }), '#d3b77e', { n: Array(16).fill([0, 0, 1]) }); }
  const rail = new Body(out, { layer: 'town', who: 'binari' }); rail.box([-92, 78.6, -.1], [88, 84.4, .06], '#8d8478', { edge: false }); for (const y of RAILS) rail.box([-92, y - .05, .06], [88, y + .05, .2], '#4c4a52', { edge: false }); for (const [x0, y0, x1, y1] of PLATFORMS) rail.box([x0, y0, -.1], [x1, y1, 1], '#b59a78');
  const town = new Body(out, { layer: 'town', who: 'ponte sul Mole' }); town.box([-108, .8, -1.1], [-87, 11.6, -.62], STONE); for (const y of [.5, 11.3]) town.box([-108, y, -1.1], [-87, y + .35, .35], STONE); for (let x = -102; x < -89; x += 2.6) town.box([x, .6, -3.4], [x + .7, 11.5, -1.1], STONE);
}

/** The bridge of the original picture: a hump, three pointed arches, two parapets. */
function bridges(out) {
  const { x0, x1, y, base, half: hw } = BRIDGE, xw = SPOTS[89][0], xe = SPOTS[88][0], b = new Body(out, { layer: 'land', who: 'ponte di arenaria' }), open = opening;
  const n = 96, at = i => x0 + (x1 - x0) * i / n; for (let i = 0; i < n; i++) { const [a, c] = [at(i), at(i + 1)], [p, q] = [open(a), open(c)], lo = p !== null && q !== null ? [p, q] : [WATER - .8, WATER - .8]; for (const s of [-hw, hw]) { b.face([[a, y + s, lo[0]], [c, y + s, lo[1]], [c, y + s, deck(c) + .95], [a, y + s, deck(a) + .95]], STONE, { grade: true }); b.face([[a, y + s * .82, deck(a)], [c, y + s * .82, deck(c)], [c, y + s * .82, deck(c) + .95], [a, y + s * .82, deck(a) + .95]], '#e2cda0'); b.face([[a, y + s, deck(a) + .95], [c, y + s, deck(c) + .95], [c, y + s * .82, deck(c) + .95], [a, y + s * .82, deck(a) + .95]], '#eadbb4'); b.line([a, y + s, deck(a) + .95], [c, y + s, deck(c) + .95]); if (p !== null && q !== null) b.line([a, y + s * 1.004, p], [c, y + s * 1.004, q]); }
    b.face([[a, y - hw, deck(a)], [c, y - hw, deck(c)], [c, y + hw, deck(c)], [a, y + hw, deck(a)]], '#d3b77e'); if (p !== null && q !== null) b.face([[a, y - hw, p], [c, y - hw, q], [c, y + hw, q], [a, y + hw, p]], '#a08a62'); else if (p !== null || q !== null) { const x = p !== null ? c : a; b.face([[x, y - hw, WATER - .8], [x, y + hw, WATER - .8], [x, y + hw, p ?? q], [x, y - hw, p ?? q]], '#a08a62'); } }
  { const { x, w, h } = CHIP, v = y + hw * .815, top = u => deck(u) + .95; b.face([[x - w / 2, v, top(x - w / 2)], [x + w / 2, v, top(x + w / 2)], [x + w * .1, v, top(x) - h], [x - w * .3, v, top(x) - h]], '#fffaf0', { edge: false }); }
  for (const x of [x0, x1]) for (const s of [-1, 1]) b.box([x - .3, y + s * 1.55 - .3, base - .8], [x + .3, y + s * 1.55 + .3, deck(x) + 1.25], '#dcc496'); ribbon(new Body(out, { layer: 'land', who: 'sentiero' }), [[xw, y], [x0 + .4, y]], 2.6, (u, v) => ground(u, v) + .08, '#d3b77e'); ribbon(new Body(out, { layer: 'land', who: 'sentiero' }), [[x1 - .4, y], [xe, y]], 2.6, (u, v) => ground(u, v) + .08, '#d3b77e');
  // The footbridge: two beams, planks, a rail on each side.
  const f = new Body(out, { layer: 'land', who: 'passerella' }), { x, a, c, z } = PLANKS; for (const s of [-.75, .6]) f.box([x + s, a, z - .28], [x + s + .15, c, z - .06], '#5a4026'); for (let v = a; v < c - .1; v += .28) f.box([x - .85, v, z - .06], [x + .85, v + .25, z], '#a98352', { edge: false });
  for (const s of [-.85, .77]) { for (const v of [a, a + 2.1, a + 4.2, a + 6.3, c - .1]) f.box([x + s, v, z - .3], [x + s + .09, v + .1, z + 1.05], '#6d4d2e'); for (const h of [.55, 1]) f.box([x + s, a, z + h], [x + s + .08, c, z + h + .08], '#6d4d2e'); } for (const [p, q] of [[SPOTS[90][1], a + .2], [c - .2, SPOTS[91][1]]]) ribbon(new Body(out, { layer: 'land', who: 'sentiero' }), [[x, p], [x, q]], 1.8, (u, v) => ground(u, v) + .08, '#d3b77e');
}

function fences(out) {
  for (const w of WALLS) {
    const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L], put = ([s, t]) => [w.a[0] + u[0] * s - u[1] * t, w.a[1] + u[1] * s + u[0] * t], b = new Body(out, { layer: 'fence', who: w.id ? { 62: 'cinta e cancello dei Brown', 92: 'cinta e cancello dei Jones', 60: 'cortile di Basil' }[w.id] : 'muri', put }), z = s => ground(...put([s, 0])), runs = w.gate ? [[0, w.gate[0] - w.gate[1] / 2], [w.gate[0] + w.gate[1] / 2, L]] : [[0, L]];
    for (const [p, q] of runs) { const n = Math.max(1, Math.ceil((q - p) / 4)); for (let i = 0; i < n; i++) { const [s, t] = [p + (q - p) * i / n, p + (q - p) * (i + 1) / n], g = z((s + t) / 2); b.box([s, -.16, g - .5], [t, .16, g + w.h], '#a86a4c', { edge: false }).box([s, -.24, g + w.h], [t, .24, g + w.h + .12], '#d2b98a', { edge: false }); if (w.rails) { for (let x = s + .1; x < t; x += .2) b.box([x - .015, -.015, g + w.h + .1], [x + .015, .015, g + w.h + w.rails], IRON, { edge: false }); b.box([s, -.03, g + w.h + w.rails - .2], [t, .03, g + w.h + w.rails - .15], IRON, { edge: false }); } } }
    if (w.gate) for (const s of [-1, 1]) { const c = w.gate[0] + s * (w.gate[1] / 2 + .28), g = z(c); b.box([c - .3, -.3, g - .5], [c + .3, .3, g + w.h + (w.rails ?? 0) + .55], '#b8805e').box([c - .38, -.38, g + w.h + (w.rails ?? 0) + .55], [c + .38, .38, g + w.h + (w.rails ?? 0) + .72], '#d2b98a'); if (w.door) { if (s < 0) b.box([c + .3, -.05, g], [c + .3 + w.gate[1], .05, g + 1.9], OAK); } else { const h = Math.min(w.h + (w.rails ?? .5), 1.8), x = c - s * .3; for (let i = 0; i < 6; i++) b.box([x - .02, -.3 - i * .24, g + .1], [x + .02, -.34 - i * .24, g + h], IRON, { edge: false }); for (const k of [.2, h - .1]) b.box([x - .02, -1.55, g + k], [x + .02, -.3, g + k + .06], IRON, { edge: false }); } }
  }
  const [x0, y0, x1, y1] = HEDGE.rect, b = new Body(out, { layer: 'fence', who: 'siepe folta' }), r = dice(5); for (let y = y0; y < y1; y += .75) { if (y + .75 > HEDGE.gap[0] && y < HEDGE.gap[1]) continue; const g = ground((x0 + x1) / 2, y), j = () => (r() - .5) * .3; b.box([x0 + j(), y, g - .4], [x1 + j(), y + .75, g + HEDGE.h + j()], blend('#4d6b32', '#5f7f3c', r()), { edge: false }); }
}

function around(out) {
  for (const q of AROUND) { const b = new Body(out, { layer: 'town', who: q.name ?? 'case del paese' }), [x0, y0, x1, y1] = q.rect; b.box([x0, y0, -.2], [x1, y1, q.low], q.wall); b.roof(q, q.roof, q.wall); for (const c of q.stacks ?? []) b.stack(c, 0, 99); const n = Math.max(1, Math.round((x1 - x0) / 2.7)); if (q.axis !== 'tip') for (const [y, s] of [[y0, -1], [y1, 1]]) for (let i = 0; i < n; i++) for (let z = 1; z + 1.6 < q.low; z += 2.8) { const c = x0 + (x1 - x0) * (i + .5) / n, v = y + s * .02; b.face([[c - .5, v, z], [c + .5, v, z], [c + .5, v, z + 1.5], [c - .5, v, z + 1.5]], GLASS, { kind: (i * 7 + Math.round(z * 3) + Math.round(Math.abs(x0))) % 3 ? 'glass' : 'lit' }).loop([c - .5, v, z], [c + .5, v, z], [c + .5, v, z + 1.5], [c - .5, v, z + 1.5]); } }
}

/** A round lump of leaves, in few faces; and a cone. */
const ball = (b, x, y, z, rx, rz, c, n = 7) => { const rows = [[-.9, .4], [-.35, .95], [.35, .9], [.85, .45]], p = rows.map(([h, k], i) => Array.from({ length: n }, (_, a) => { const t = (a + i % 2 / 2) * 2 * Math.PI / n; return [x + Math.cos(t) * rx * k, y + Math.sin(t) * rx * k, z + h * rz]; })); for (let i = 0; i < 3; i++) for (let a = 0; a < n; a++) { const d = (a + 1) % n; b.face([p[i][a], p[i][d], p[i + 1][d], p[i + 1][a]], blend(c, '#22301c', (2 - i) * .16)); } b.face(p[3], blend(c, '#e8e2a0', .12)); };
const cone = (b, x, y, z, w, h, c, n = 7) => { const p = Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return [x + Math.cos(a) * w, y + Math.sin(a) * w, z]; }); p.forEach((q, i) => b.face([q, p[(i + 1) % n], [x, y, z + h]], blend(c, '#22301c', .1 * (i % 2)))); };
/** A round body from the ground up: [radius, height], … */
const round = (b, x, y, z, rows, c, n = 8) => { const p = rows.map(([k, h]) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return [x + Math.cos(a) * k, y + Math.sin(a) * k, z + h]; })); for (let i = 0; i + 1 < p.length; i++) for (let k = 0; k < n; k++) b.face([p[i][k], p[i][(k + 1) % n], p[i + 1][(k + 1) % n], p[i + 1][k]], c); b.face(p.at(-1), c); };

/** What the pictures draw of each kind of tree, in few faces: b, its foot, its measures. */
export const TREES = {
  tree(b, [x, y, z], { h, r, t }) { const c = blend('#6d8a3e', '#8f9a44', t); b.box([x - .18, y - .18, z - .3], [x + .18, y + .18, z + h * .5], '#5f4632', { edge: false }); ball(b, x, y, z + h * .67, r * .95, h * .33, c); ball(b, x + r * .45, y + r * .25, z + h * .55, r * .58, h * .19, blend(c, '#4f6b34', .3)); },
  bush(b, [x, y, z], { h, r, t }) { ball(b, x, y, z + h * .44, r, h * .56, blend('#5f7f3c', '#7f9148', t)); },
  rhododendron(b, [x, y, z], { h, r }) { ball(b, x, y, z + h * .44, r, h * .56, '#3f5f38'); },
  fir(b, [x, y, z], { h, r, t }) { const c = blend('#3f5a38', '#4c6b3e', t); b.box([x - .14, y - .14, z - .3], [x + .14, y + .14, z + h * .18], '#5a4030', { edge: false }); for (const [a, w] of [[.12, 1], [.37, .76], [.62, .48]]) cone(b, x, y, z + h * a, r * w, h * .38, c); },
  sequoia(b, [x, y, z], { h, r }) { b.box([x - .4, y - .4, z - .3], [x + .4, y + .4, z + h * .12], '#7a4a34', { edge: false }); for (const [a, w] of [[.05, 1], [.3, .8], [.55, .56], [.75, .34]]) cone(b, x, y, z + h * a, r * w, h * .32, '#46603c'); },
  yew(b, [x, y, z], { h, r }) { cone(b, x, y, z, r, h, '#33502f', 9); },
  araucaria(b, [x, y, z], { h, r }) { b.box([x - .13, y - .13, z - .3], [x + .13, y + .13, z + h * .95], '#5a4a3a', { edge: false }); for (let i = 0; i < 6; i++) { const k = i / 6; cone(b, x, y, z + h * (.14 + .8 * k), r * (1 - k * .8), h * .09, '#3a5a3c', 8); } },
  cedar(b, [x, y, z], { h, r }) { b.box([x - .35, y - .35, z - .3], [x + .35, y + .35, z + h * .85], '#6d5a4a', { edge: false }); for (const [u, v, a, w] of [[-.4, .2, .34, .62], [.45, -.1, .4, .58], [-.1, -.4, .52, .56], [.2, .35, .64, .5], [-.2, 0, .78, .42], [0, 0, .93, .3]]) ball(b, x + u * r, y + v * r, z + h * a, r * w, h * .035, '#41604c'); },
  beech(b, [x, y, z], { h, r }) { b.box([x - .3, y - .3, z - .3], [x + .3, y + .3, z + h * .45], '#8a8174', { edge: false }); ball(b, x, y, z + h * .46, r, h * .2, '#7a3834'); ball(b, x, y, z + h * .74, r * .74, h * .25, '#8f4640'); },
  weeping(b, [x, y, z], { h, r }) { b.box([x - .2, y - .2, z - .3], [x + .2, y + .2, z + h * .7], '#5f4e3a', { edge: false }); round(b, x, y, z, [[r, h * .2], [r * .96, h * .62], [r * .66, h * .88], [r * .2, h * .99]], '#8a9a4a', 11); },
  pollard(b, [x, y, z], { h, r }) { round(b, x, y, z, [[.42, -.3], [.36, h * .4], [.5, h * .5]], '#6b5a48', 7); ball(b, x, y, z + h * .74, r * .9, h * .28, '#8fa05a'); },
  apple(b, [x, y, z], { h, r }) { b.box([x - .13, y - .13, z - .3], [x + .13, y + .13, z + h * .45], '#6b5340', { edge: false }); ball(b, x, y, z + h * .67, r, h * .33, '#6d8a3e'); for (let i = 0; i < 9; i++) { const a = i * 2.4, k = r * .86; b.box([x + Math.cos(a) * k - .07, y + Math.sin(a) * k - .07, z + h * (.52 + .03 * i)], [x + Math.cos(a) * k + .07, y + Math.sin(a) * k + .07, z + h * (.52 + .03 * i) + .14], '#c0392b', { edge: false }); } },
};
/** The same trees that the pictures show (garden.mjs): the wood has one name, those that were chosen each their own. */
function trees(out) { for (const p of plants()) TREES[p.kind](new Body(out, { layer: 'tree', who: p.name ?? 'alberi' }), [...p.at, ground(...p.at)], p); }

/** What stands in the gardens and in the yard, in its own measures: x along it, y to its front. */
const GREEN = '#58743a', PINK = '#d4546c', plain = { edge: false }, FURNITURE = {
  arch(b) { for (const x of [-1.2, 1.2]) b.box([x - .16, -.32, 0], [x + .16, .32, 2.1], GREEN, plain); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * Math.PI, x = Math.cos(a) * 1.2, z = 1.98 + Math.sin(a) * .62; b.box([x - .28, -.32, z - .16], [x + .28, .32, z + .16], i % 3 ? GREEN : PINK, plain); } for (const x of [-1.2, 1.2]) for (const z of [.5, 1.1, 1.7]) b.box([x - .18, -.2, z], [x + .18, .1, z + .16], PINK, plain); },
  seat(b) { const c = '#2f4a3a'; b.box([-.85, -.26, .4], [.85, .26, .45], '#8a6844').box([-.85, -.3, .45], [.85, -.25, .95], c); for (const x of [-.85, .79]) b.box([x, -.28, 0], [x + .06, .28, .68], c, plain); },
  sundial(b) { b.box([-.42, -.42, -.2], [.42, .42, .14], STONE); round(b, 0, 0, 0, [[.26, .14], [.14, .4], [.18, .62], [.12, .92], [.28, 1.05], [.28, 1.12]], '#d6c9a4'); b.face([[0, -.13, 1.13], [0, .13, 1.13], [0, .13, 1.3]], '#8a6a30'); },
  hut(b) { const R = 1.4, P = Array.from({ length: 6 }, (_, i) => { const a = (i * 60 + 60) / 57.2958; return [Math.cos(a) * R, Math.sin(a) * R]; }); b.face(P.map(p => [...p, .06]), '#8f7a56'); for (let i = 1; i < 6; i++) { const p = P[i], q = P[(i + 1) % 6], h = i === 1 || i === 5 ? .95 : 2; b.face([[...p, 0], [...q, 0], [...q, h], [...p, h]], '#7d5f40').loop([...p, 0], [...q, 0], [...q, h], [...p, h]); } for (const [x, y] of P) b.box([x - .07, y - .07, 0], [x + .07, y + .07, 2.02], '#74583c'); const e = P.map(([x, y]) => [x * 1.3, y * 1.3, 2.02]); e.forEach((p, i) => b.face([p, e[(i + 1) % 6], [0, 0, 3.55]], '#b79a58').line(p, [0, 0, 3.55]).line(p, e[(i + 1) % 6])); },
  barrow(b) { b.box([-.3, -.4, .32], [.3, .4, .6], '#7f8f6a').box([-.04, .5, 0], [.04, .92, .42], '#6d4d2e').box([-.27, -.85, .27], [-.22, .8, .32], '#6d4d2e', plain).box([.22, -.85, .27], [.27, .8, .32], '#6d4d2e', plain); },
  pots(b) { for (const [x, y, k] of [[-.5, .2, 1], [.05, -.2, .92], [.55, .25, 1.05]]) round(b, x, y, 0, [[.21, 0], [.17, .4], [.12, .52], [.04, .69]].map(([a, h]) => [a * k, h * k]), '#b9653f', 7); },
  leaves(b) { ball(b, 0, 0, .22, 1, .34, '#a07c3e', 9); b.box([.76, -.1, 0], [.8, -.06, 1.45], '#7a5c3c', plain); },
  urn(b) { b.box([-.36, -.36, -.3], [.36, .36, .12], '#d6c9a4').box([-.29, -.29, .12], [.29, .29, .65], '#dccfae'); round(b, 0, 0, 0, [[.17, .65], [.09, .78], [.27, .92], [.35, 1.22]], '#d6c9a4'); ball(b, 0, 0, 1.36, .32, .24, GREEN); for (let i = 0; i < 6; i++) b.box([Math.cos(i * 1.05) * .24 - .05, Math.sin(i * 1.05) * .24 - .05, 1.42], [Math.cos(i * 1.05) * .24 + .05, Math.sin(i * 1.05) * .24 + .05, 1.54], PINK, plain); },
  pump(b) { const c = '#35584a'; round(b, 0, -.25, 0, [[.12, 0], [.08, .14], [.08, .9], [.12, 1.2], [.02, 1.44]], c, 7); b.box([-.03, -.2, .86], [.03, .08, .94], c, plain).box([.1, -.28, .5], [.14, -.22, 1.2], c, plain); for (const [x0, y0, x1, y1] of [[-.45, 0, .45, .06], [-.45, .44, .45, .5], [-.45, .06, -.39, .44], [.39, .06, .45, .44]]) b.box([x0, y0, -.05], [x1, y1, .45], '#a89c84'); b.face([[-.39, .06, .3], [.39, .06, .3], [.39, .44, .3], [-.39, .44, .3]], '#6f9290'); },
  butt(b) { b.box([-.3, -.3, -.05], [.3, .3, .12], '#a5745a'); round(b, 0, 0, 0, [[.27, .12], [.34, .56], [.28, 1]], '#6f5234'); },
  privy(b) { b.box([-.62, -.62, -.1], [.62, .62, 2.2], '#8a6d4c'); b.face([[-.72, -.72, 2.05], [.72, -.72, 2.05], [.72, .74, 2.4], [-.72, .74, 2.4]], '#6b4a3a').loop([-.72, -.72, 2.05], [.72, -.72, 2.05], [.72, .74, 2.4], [-.72, .74, 2.4]); b.face([[-.4, .63, 0], [.4, .63, 0], [.4, .63, 1.9], [-.4, .63, 1.9]], '#6f7f6a').loop([-.4, .64, 0], [.4, .64, 0], [.4, .64, 1.9], [-.4, .64, 1.9]); },
  coal(b) { b.box([-.62, -.8, 0], [.62, -.74, .5], '#6d5238').box([-.62, .74, 0], [.62, .8, .34], '#6d5238'); ball(b, 0, 0, .18, .66, .34, '#2a282c', 9); },
  linen(b) { for (const x of [-2.2, 2.2]) b.box([x - .04, -.04, -.1], [x + .04, .04, 2.05], '#6d4d2e'); b.line([-2.2, 0, 1.92], [0, 0, 1.76], [2.2, 0, 1.92]); for (const [x, w, h, c] of [[-1.9, .62, .4, '#d8a8a0'], [-.9, .5, .55, '#efe6d2'], [.2, .6, .8, '#b9c8d6'], [1.1, .9, 1.1, '#efe6d2']]) b.face([[x, 0, 1.78], [x + w, 0, 1.78], [x + w, 0, 1.78 - h], [x, 0, 1.78 - h]], c).loop([x, 0, 1.78], [x + w, 0, 1.78], [x + w, 0, 1.78 - h], [x, 0, 1.78 - h]); },
  bath(b) { const o = (y, a, c) => Array.from({ length: 14 }, (_, i) => [Math.cos(i * Math.PI / 7) * a, y, 1.12 + Math.sin(i * Math.PI / 7) * c]), p = o(-.1, .35, .6), q = o(.14, .27, .48); p.forEach((v, i) => b.face([v, p[(i + 1) % 14], q[(i + 1) % 14], q[i]], '#8a9494')); b.face(q, '#9aa3a3').loop(...q).loop(...p); },
  hives(b) { b.box([-.85, -.25, .34], [.85, .25, .4], '#7a5c3c'); for (const x of [-.7, .62]) b.box([x, -.2, -.1], [x + .08, .2, .34], '#6b4e32', plain); for (const x of [-.42, .42]) round(b, x, 0, .4, [[.27, 0], [.25, .2], [.16, .4], [.03, .5]], '#d0a850'); },
  bench(b) { b.box([-.7, -.18, .4], [.7, .18, .46], '#8a6a46'); for (const x of [-.58, .5]) b.box([x, -.15, -.05], [x + .09, .15, .4], '#75583a', plain); },
};
FURNITURE.urnW = FURNITURE.urnE = FURNITURE.urn;
/** Flowers and rushes: each a few leaves and a spot of colour. */
const BLOOM = {
  rose(b, x, y, z, t) { b.box([x - .02, y - .02, z], [x + .02, y + .02, z + 1.1], '#6b5340', plain); ball(b, x, y, z + 1.25, .3, .26, GREEN, 6); for (let i = 0; i < 4; i++) b.box([x + Math.cos(i * 1.57 + t * 6) * .24 - .05, y + Math.sin(i * 1.57 + t * 6) * .24 - .05, z + 1.22 + .05 * i], [x + Math.cos(i * 1.57 + t * 6) * .24 + .05, y + Math.sin(i * 1.57 + t * 6) * .24 + .05, z + 1.32 + .05 * i], t < .6 ? PINK : '#efe2c8', plain); },
  hollyhock(b, x, y, z, t) { ball(b, x, y, z + .14, .24, .16, GREEN, 6); b.box([x - .04, y - .04, z + .2], [x + .04, y + .04, z + .95], t < .5 ? '#b0486a' : '#c65a72', plain); }, lavender(b, x, y, z) { ball(b, x, y, z + .18, .32, .22, '#8fa08a', 6); b.box([x - .2, y - .2, z + .36], [x + .2, y + .2, z + .5], '#7a6aa8', plain); },
  border(b, x, y, z, t) { ball(b, x, y, z + .16, .3, .2, GREEN, 6); b.box([x - .16, y - .16, z + .32], [x + .16, y + .16, z + .44], ['#c8542f', '#e0a838', '#7a6ab0'][Math.floor(t * 3)], plain); },
  rush(b, x, y, z, t) { for (let i = 0; i < 4; i++) { const a = i * 1.6 + t * 6, u = x + Math.cos(a) * .16, v = y + Math.sin(a) * .16, h = .8 + .5 * ((t * 7 + i * .37) % 1); b.face([[u - .04, v, z - .1], [u + .04, v, z - .1], [u + Math.cos(a) * .12, v + Math.sin(a) * .12, z + h]], i % 2 ? '#6b7f3a' : '#54692f'); } },
};
function garden(out) {
  for (const [key, T] of Object.entries(THINGS)) { const a = T.turn * Math.PI / 180, z = ground(...T.at); FURNITURE[key](new Body(out, { layer: 'garden', who: T.name, z, put: ([x, y]) => [T.at[0] + x * Math.cos(a) - y * Math.sin(a), T.at[1] + x * Math.sin(a) + y * Math.cos(a)] })); }
  const soil = new Body(out, { layer: 'land', who: 'aiuola' }); for (const q of BEDS) if (q.r) soil.face(Array.from({ length: 18 }, (_, i) => { const u = q.at[0] + Math.cos(i * Math.PI / 9) * q.r, v = q.at[1] + Math.sin(i * Math.PI / 9) * q.r; return [u, v, ground(u, v) + .06]; }), '#5a452e', { n: Array(18).fill([0, 0, 1]) }); else ribbon(soil, [q.a, q.b], q.w + .3, (u, v) => ground(u, v) + .06, '#5a452e');
  const b = new Body(out, { layer: 'garden', who: 'fiori e canne' }); for (const f of flowers()) BLOOM[f.kind](b, ...f.at, ground(...f.at), f.t);
}

/** In every place of the game a disc on the ground, and a pawn as tall as a person: the pawn is never
 *  drawn, and serves to know which places are in sight from another one. */
export const TONE = id => id === 60 || id >= 56 && id <= 61 ? '#b0419a' : id === 62 || id >= 63 && id <= 75 ? '#c8452f' : id >= 76 && id <= 91 ? '#2f7d4a' : id >= 92 && id <= 101 ? '#2f62b4' : '#b57a1e';
export function pawns(out, feet = Object.values(places()).map(p => foot(p.id)), tone = TONE) {
  for (const p of feet) {
    const { id } = p, b = new Body(out, { layer: p.house ? `${p.house}/${p.floor}/pawn` : 'pawn', who: `#${id}` }), [x, y] = p.at, c = tone(id), ring = (k, h, n) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return [x + Math.cos(a) * k, y + Math.sin(a) * k, p.z + h]; });
    const rows = [[0, .27], [.12, .27], [.2, .17], [1.2, .11], [1.32, .19], [1.42, .1], [1.62, .19], [1.75, .01]].map(([h, k]) => ring(k, .06 + h, 9)); for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < 9; k++) b.face([rows[i][k], rows[i][(k + 1) % 9], rows[i + 1][(k + 1) % 9], rows[i + 1][k]], c);
    const d = b.on(p.house ? `${p.house}/${p.floor}/spot` : 'spot'), high = p.house ? .03 : .16, top = ring(.4, high, 20), low = ring(.4, high - .3, 20); d.face(top, c); if (!p.house) for (let k = 0; k < 20; k++) d.face([low[k], low[(k + 1) % 20], top[(k + 1) % 20], top[k]], c);
  }
}

export function solids() {
  const out = { faces: [], lines: [] }; land(out); bridges(out); fences(out); around(out); for (const key in HOUSES) house(out, key); trees(out); garden(out); pawns(out); return out;
}
