// The plan of leatherhead.mjs made solid: a list of flat faces and of drawn edges, in metres.
// Every face says what it belongs to (`who`) and in which layer it is, so that roofs and upper
// floors can be lifted off. No picture is stored: change the plan, and the model follows.
import { AROUND, CLEARING, EYES, HEDGE, HOUSES, PATHS, PAVEMENTS, PLATFORMS, POOL, RAILS, ROADS, SPOTS, WALLS, WATER, distance, flows, foot, ground, place, places, trail } from './leatherhead.mjs';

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
  roof({ rect: [x0, y0, x1, y1], low, top, axis, lean, hip }, c, wall, { over = .35, timber, porch, within = () => false } = {}) {
    const e = .17, T = .28, w = x1 - x0, d = y1 - y0, soffit = blend(c, '#000000', .35), rim = blend(c, '#000000', .25), up = ([x, y, z]) => [x, y, z + T];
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
    const room = (a, b) => floor.rooms.find(r => r.id && r.rects.some(([p, q, r2, s]) => a > p && a < r2 && b > q && b < s)), o = .25, side = { w: [[x - o, y + d * .12], [x - o, y + d * .88]], e: [[x + w + o, y + d * .12], [x + w + o, y + d * .88]], s: [[x + w * .12, y - o], [x + w * .88, y - o]], n: [[x + w * .12, y + d + o], [x + w * .88, y + d + o]] }, c = { top: CUT }, m = [x + w / 2, y + d / 2], warm = new Set();
    for (const k of ['s', 'n', 'w', 'e']) { const [p, q] = side[k].map(v => room(...v)); c[k] = p || q ? blend((p ?? q).paint, '#f3ead2', .5) : brick; const X = k === 's' || k === 'n', len = X ? w : d; if (!p || p !== q || len < .8 || warm.has(p)) continue; warm.add(p); const at = { w: x - .02, e: x + w + .02, s: y - .02, n: y + d + .02 }[k], P = (u, z, e = 0) => X ? [m[0] + u, at + (k === 'n' ? e : -e), z0 + z] : [at + (k === 'e' ? e : -e), m[1] + u, z0 + z], h = len * .32; this.face([P(-h, 0), P(h, 0), P(h, .85), P(-h, .85)], '#1c1412').loop(P(-h, 0), P(h, 0), P(h, .85), P(-h, .85)); this.face([P(-len / 2, 1.1), P(len / 2, 1.1), P(len / 2, 1.22, .02), P(-len / 2, 1.22, .02)], '#efe6cc').face([P(-len / 2, 1.22), P(len / 2, 1.22), P(len / 2, 1.22, .16), P(-len / 2, 1.22, .16)], '#efe6cc'); }
    return this.box([x, y, z0], [x + w, y + d, z1], c);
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

function house(out, key) {
  const H = HOUSES[key], body = i => new Body(out, { layer: `${key}/${i}`, who: H.name, put: place(key), z: H.z }), inner = c => blend(c, '#f3ead2', .5);
  H.floors.forEach((f, i) => {
    const b = body(i), next = H.floors[i + 1], high = next ? next.z - f.z : f.h, { walls, cells } = floorWalls(f.rooms, next?.rooms), ends = new Set(walls.filter(w => w.m < 0 || w.n < 0).flatMap(w => [`${w.axis}${w.at}/${w.a}+`, `${w.axis}${w.at}/${w.b}-`]));
    for (const w of walls) {
      const outer = w.m < 0 ? -1 : w.n < 0 ? 1 : 0, low = [w.m, w.n].filter(q => q >= 0).map(q => f.rooms[q].h ?? f.h), top = w.full || !next && !low.some(h => h !== f.h) ? high - (outer ? 0 : .04) : Math.max(...low) + .2, skin = H.timber && i ? H.trim : H.wall, side = q => q < 0 ? skin : inner(f.rooms[q].paint);
      const mine = (list, door) => (list ?? []).filter(o => w.axis === 'y' ? o.x === w.at && o.y > w.a && o.y < w.b : o.y === w.at && o.x > w.a && o.x < w.b).map(o => ({ ...o, u: w.axis === 'y' ? o.y : o.x, w: o.w ?? .9, sill: f.z + (o.sill ?? 0), top: f.z + (o.top ?? (key === 'brown' ? 2.3 : 2)), door, lit: o.lit ?? !!(outer && !H.dim && (i + Math.round(o.x * 3 + o.y)) % 3), c: o.gate === 66 ? '#7a3f2c' : undefined }));
      const t = outer ? .34 : .14, e = t / 2 - .006; b.wall(w.axis, w.at, w.a, w.b, f.z, f.z + top, { t, cm: side(w.m), cp: side(w.n), out: outer, holes: [...mine(f.doors, true), ...mine(f.windows, false)], ext: outer ? [ends.has(`${w.axis}${w.at}/${w.a}-`) ? 0 : e, ends.has(`${w.axis}${w.at}/${w.b}+`) ? 0 : e] : [0, 0], frame: H.trim, timber: H.timber && i, pointed: H.pointed });
    }
    for (const { rect: [x0, y0, x1, y1], room, under } of cells) {
      const h = f.z + (room.h ?? f.h), lid = [[x0, y0], [x0, y1], [x1, y1], [x1, y0]], paint = blend(room.paint, '#5a3a22', .28);
      if (!room.well) b.face(lid.map(p => [...p, f.z]), paint, { who: room.id ? `@${room.id}` : H.name }); if (i && !room.well) b.face(lid.map(p => [...p, H.floors[i - 1].z + H.floors[i - 1].h - .02]).reverse(), '#e9e0c8');
      if (!under) body(i + 1).face(lid.map(p => [...p, h - .02]).reverse(), '#e9e0c8');
    }
    if (!i) for (const { rect: [x0, y0, x1, y1] } of cells) b.box([x0 - .2, y0 - .2, -1.1], [x1 + .2, y1 + .2, -.02], blend(H.wall, '#2a2024', .45), { edge: false });
  });
  const within = (x, y, z) => H.floors.some(f => z > f.z - .3 && f.rooms.some(r => z < f.z + (r.h ?? f.h) + .3 && r.rects.some(([a, b, c, d]) => x > a - .1 && x < c + .1 && y > b - .1 && y < d + .1))), top = body(H.floors.length), wall = H.timber ? H.trim : H.wall;
  for (const r of H.raised ?? []) { const [x0, y0, x1, y1] = r.rect, e = .164; for (const [axis, at, a, b, s] of [['y', x0, y0, y1, -1], ['y', x1, y0, y1, 1], ['x', y0, x0, x1, -1], ['x', y1, x0, x1, 1]]) top.wall(axis, at, a, b, r.from, r.to, { t: .34, cm: H.wall, cp: H.wall, out: s, ext: [e, e], frame: H.trim, pointed: H.pointed, holes: r.windows.filter(o => axis === 'y' ? o.x === at : o.y === at).map(o => ({ ...o, u: axis === 'y' ? o.y : o.x, sill: r.from + o.sill, top: r.from + o.top })) }); }
  for (const r of H.roofs) {
    const low = r.low < (H.floors[1]?.z ?? 0) + .6, b = low ? body(1) : top; b.roof(r, H.roof, low && !H.timber ? H.wall : low ? H.trim : wall, { timber: H.timber, porch: r.porch, within });
    const [x0, y0, x1, y1] = r.rect; if (r.walls) { const g = body(0); g.box([x0, y0, -1.1], [x1, y1, r.low - .05], { w: H.wall, e: H.wall, s: H.wall, n: H.wall, top: CUT }); g.box([x0 - .04, (y0 + y1) / 2 - .5, 0], [x0, (y0 + y1) / 2 + .5, 2], OAK); }
    if (r.porch) { const g = body(0); for (const x of [x0 + .1, x1 - .35]) g.box([x, y1 - .3, -.4], [x + .25, y1 - .05, r.low], H.trim); g.box([x0, y0, -.6], [x1, y1, -.03], STONE); }
  }
  for (const c of H.chimneys) { const cut = H.floors.map(f => f.z); cut.forEach((z, i) => body(i).breast(c, z, cut[i + 1] ?? z + H.floors[i].h, blend(BRICK, H.wall, .3), H.floors[i])); const z = H.floors.at(-1); top.stack(c, z.z + z.h, 99, blend(BRICK, H.wall, .3)); }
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
  for (const p of PATHS) if (!p.bridge) ribbon(new Body(out, { layer: 'land', who: 'sentiero' }), trail(p), p.w ?? 1.8, over(.07), '#d3b77e'); for (const id of Object.keys(SPOTS)) if (+id >= 63 && +id <= 91) { const [x, y] = SPOTS[id]; b.face(Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, u = x + Math.cos(a) * 1.7, v = y + Math.sin(a) * 1.7; return [u, v, ground(u, v) + .085]; }), '#d3b77e', { n: Array(16).fill([0, 0, 1]) }); }
  const rail = new Body(out, { layer: 'town', who: 'binari' }); rail.box([-92, 78.6, -.1], [88, 84.4, .06], '#8d8478', { edge: false }); for (const y of RAILS) rail.box([-92, y - .05, .06], [88, y + .05, .2], '#4c4a52', { edge: false }); for (const [x0, y0, x1, y1] of PLATFORMS) rail.box([x0, y0, -.1], [x1, y1, 1], '#b59a78');
  const town = new Body(out, { layer: 'town', who: 'ponte sul Mole' }); town.box([-108, .8, -1.1], [-87, 11.6, -.62], STONE); for (const y of [.5, 11.3]) town.box([-108, y, -1.1], [-87, y + .35, .35], STONE); for (let x = -102; x < -89; x += 2.6) town.box([x, .6, -3.4], [x + .7, 11.5, -1.1], STONE);
}

/** The bridge of the original picture: a hump, three pointed arches, two parapets. */
function bridges(out) {
  const [[xe, y], [xw]] = [SPOTS[88], SPOTS[89]], x0 = xw + 2.2, x1 = xe - 2, m = -55.2, b = new Body(out, { layer: 'land', who: 'ponte di arenaria' }), base = Math.min(ground(x0, y), ground(x1, y)), hw = 1.7, deck = x => { const t = (x - x0) / (x1 - x0), g = ground(x0, y) + (ground(x1, y) - ground(x0, y)) * t; return g + .06 + 1.55 * Math.sin(Math.PI * t) ** 1.3; };
  const arches = [[m, 1.35, 2.75], [m - 3, 1.05, 2], [m + 3, 1.05, 2]], open = x => { for (const [c, w, h] of arches) { const d = Math.abs(x - c) / w; if (d < 1) return WATER - .2 + h * Math.sqrt(1 - ((d + 1) / 2) ** 2) / Math.sqrt(.75) + .2; } return null; };
  const n = 96, at = i => x0 + (x1 - x0) * i / n; for (let i = 0; i < n; i++) { const [a, c] = [at(i), at(i + 1)], [p, q] = [open(a), open(c)], lo = p !== null && q !== null ? [p, q] : [WATER - .8, WATER - .8]; for (const s of [-hw, hw]) { b.face([[a, y + s, lo[0]], [c, y + s, lo[1]], [c, y + s, deck(c) + .95], [a, y + s, deck(a) + .95]], STONE, { grade: true }); b.face([[a, y + s * .82, deck(a)], [c, y + s * .82, deck(c)], [c, y + s * .82, deck(c) + .95], [a, y + s * .82, deck(a) + .95]], '#e2cda0'); b.face([[a, y + s, deck(a) + .95], [c, y + s, deck(c) + .95], [c, y + s * .82, deck(c) + .95], [a, y + s * .82, deck(a) + .95]], '#eadbb4'); b.line([a, y + s, deck(a) + .95], [c, y + s, deck(c) + .95]); if (p !== null && q !== null) b.line([a, y + s * 1.004, p], [c, y + s * 1.004, q]); }
    b.face([[a, y - hw, deck(a)], [c, y - hw, deck(c)], [c, y + hw, deck(c)], [a, y + hw, deck(a)]], '#d3b77e'); if (p !== null && q !== null) b.face([[a, y - hw, p], [c, y - hw, q], [c, y + hw, q], [a, y + hw, p]], '#a08a62'); else if (p !== null || q !== null) { const x = p !== null ? c : a; b.face([[x, y - hw, WATER - .8], [x, y + hw, WATER - .8], [x, y + hw, p ?? q], [x, y - hw, p ?? q]], '#a08a62'); } }
  for (const x of [x0, x1]) for (const s of [-1, 1]) b.box([x - .3, y + s * 1.55 - .3, base - .8], [x + .3, y + s * 1.55 + .3, deck(x) + 1.25], '#dcc496'); ribbon(new Body(out, { layer: 'land', who: 'sentiero' }), [[xw, y], [x0 + .4, y]], 2.6, (u, v) => ground(u, v) + .08, '#d3b77e'); ribbon(new Body(out, { layer: 'land', who: 'sentiero' }), [[x1 - .4, y], [xe, y]], 2.6, (u, v) => ground(u, v) + .08, '#d3b77e');
  // The footbridge: two beams, planks, a rail on each side.
  const f = new Body(out, { layer: 'land', who: 'passerella' }), x = SPOTS[90][0], a = -81.2, c = -72.8, z = Math.max(ground(x, a), ground(x, c)) + .22; for (const s of [-.75, .6]) f.box([x + s, a, z - .28], [x + s + .15, c, z - .06], '#5a4026'); for (let v = a; v < c - .1; v += .28) f.box([x - .85, v, z - .06], [x + .85, v + .25, z], '#a98352', { edge: false });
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

/** Trees where nothing else is: off the paths, the houses, the water, and out of the way of the eyes. */
function trees(out) {
  const r = dice(1889), b = new Body(out, { layer: 'tree', who: 'alberi' }), paths = PATHS.map(trail), views = Object.entries(EYES).filter(([id, e]) => e.to && !e.in).map(([, e]) => [e.at, e.to]), done = []; views.push([EYES[92].at, [54, -26]], [EYES[92].at, [69, -20]], [EYES[62].at, [-31, -28]], [EYES[62].at, [-53, -28]]);
  const ball = (x, y, z, rx, rz, c) => { const n = 7, rows = [[-.9, .4], [-.35, .95], [.35, .9], [.85, .45]], p = rows.map(([h, k], i) => Array.from({ length: n }, (_, a) => { const t = (a + i % 2 / 2) * 2 * Math.PI / n; return [x + Math.cos(t) * rx * k, y + Math.sin(t) * rx * k, z + h * rz]; })); for (let i = 0; i < 3; i++) for (let a = 0; a < n; a++) { const d = (a + 1) % n; b.face([p[i][a], p[i][d], p[i + 1][d], p[i + 1][a]], blend(c, '#22301c', (2 - i) * .16)); } b.face(p[3], blend(c, '#e8e2a0', .12)); };
  const zones = [[-92, -96, -6, -5, 150, 4.6], [-60, -112, 60, -92, 40, 5], [6, -100, 88, -62, 60, 6], [33, -56, 88, -13, 32, 6.5], [-88, 26, -28, 58, 22, 7], [22, 26, 88, 54, 26, 7], [-88, 92, 88, 102, 24, 6]];
  for (const [x0, y0, x1, y1, n, gap] of zones) for (let k = 0, put = 0; k < n * 14 && put < n; k++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (y < -103 || done.some(q => Math.hypot(q[0] - x, q[1] - y) < gap) || paths.some(p => distance([x, y], p) < 2.4) || flows.some(s => distance([x, y], s.line) < s.w / 2 + 1.6) || Math.hypot((x - POOL.at[0]) / POOL.r[0], (y - POOL.at[1]) / POOL.r[1]) < 1.7) continue;
    if (Object.entries(HOUSES).some(([key, h]) => { const put = place(key), c = put([1, -6]); return Math.hypot(x - c[0], y - c[1]) < (key === 'brown' ? 15.5 : 12); }) || ROADS.some(q => distance([x, y], q.line) < q.w / 2 + 2.5) || x > HEDGE.rect[0] - 1.5 && x < 20 && y > -66 && y < 2 || AROUND.some(q => x > q.rect[0] - 3 && x < q.rect[2] + 3 && y > q.rect[1] - 3 && y < q.rect[3] + 3) || views.some(v => distance([x, y], v) < 3.2) || Object.values(SPOTS).some(s => Math.hypot(s[0] - x, s[1] - y) < 3.4) || (x > -57 && x < -29 && y > -22)) continue;
    done.push([x, y]); put++; const from = [out.faces.length, out.lines.length], z = ground(x, y), kind = r(), s = .8 + r() * .5; if (kind < .24) { const c = blend('#3f5a38', '#4c6b3e', r()); b.box([x - .14, y - .14, z - .3], [x + .14, y + .14, z + 1.2], '#5a4030', { edge: false }); for (const [h, w] of [[1, 2.1], [3, 1.6], [5, 1]]) { const p = Array.from({ length: 7 }, (_, i) => { const a = i * 2 * Math.PI / 7; return [x + Math.cos(a) * w * s, y + Math.sin(a) * w * s, z + h * s]; }); p.forEach((q, i) => b.face([q, p[(i + 1) % 7], [x, y, z + (h + 3) * s]], c)); } }
    else if (kind < .4) ball(x, y, z + .7 * s, 1.1 * s, .9 * s, blend('#5f7f3c', '#7f9148', r())); else { const h = 2.6 * s, c = blend('#6d8a3e', '#8f9a44', r()); b.box([x - .18, y - .18, z - .3], [x + .18, y + .18, z + h + .6], '#5f4632', { edge: false }); ball(x, y, z + h + 1.7 * s, 2.3 * s, 2.1 * s, c); ball(x + 1.1 * s, y + .6 * s, z + h + 1 * s, 1.4 * s, 1.2 * s, blend(c, '#4f6b34', .3)); }
    // None over the dead woman and the gun by the bridge: from above they would be hidden.
    if (Math.hypot(x - CLEARING[0], y - CLEARING[1]) < 7) { out.faces.length = from[0]; out.lines.length = from[1]; }
  }
}

/** In every place of the game a disc on the ground, and a pawn as tall as a person: the pawn is never
 *  drawn, and serves to know which places are in sight from another one. */
export const TONE = id => id === 60 || id >= 56 && id <= 61 ? '#b0419a' : id === 62 || id >= 63 && id <= 75 ? '#c8452f' : id >= 76 && id <= 91 ? '#2f7d4a' : id >= 92 && id <= 101 ? '#2f62b4' : '#b57a1e';
function pawns(out) {
  for (const { id } of Object.values(places())) {
    const p = foot(id), b = new Body(out, { layer: p.house ? `${p.house}/${p.floor}/pawn` : 'pawn', who: `#${id}` }), [x, y] = p.at, c = TONE(id), ring = (k, h, n) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return [x + Math.cos(a) * k, y + Math.sin(a) * k, p.z + h]; });
    const rows = [[0, .27], [.12, .27], [.2, .17], [1.2, .11], [1.32, .19], [1.42, .1], [1.62, .19], [1.75, .01]].map(([h, k]) => ring(k, .06 + h, 9)); for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < 9; k++) b.face([rows[i][k], rows[i][(k + 1) % 9], rows[i + 1][(k + 1) % 9], rows[i + 1][k]], c);
    const d = b.on(p.house ? `${p.house}/${p.floor}/spot` : 'spot'), high = p.house ? .03 : .16, top = ring(.4, high, 20), low = ring(.4, high - .3, 20); d.face(top, c); if (!p.house) for (let k = 0; k < 20; k++) d.face([low[k], low[(k + 1) % 20], top[(k + 1) % 20], top[k]], c);
  }
}

export function solids() {
  const out = { faces: [], lines: [] }; land(out); bridges(out); fences(out); around(out); for (const key in HOUSES) house(out, key); trees(out); pawns(out); return out;
}
