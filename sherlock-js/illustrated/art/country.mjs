// The open air of Leatherhead, whole, from any point: the land, and on it houses, walls, trees,
// bridges and people, each in its true place, painted from the farthest to the nearest. The
// twenty-three places outside are this, seen from their own eye; so is what is behind a window.
import { AROUND, HEDGE, HOUSES, WALLS, WATER, eye, ground, place } from '../area/leatherhead.mjs';
import { BRIDGE, CHIP, PLANKS, deck, opening } from '../area/bridge.mjs';
import { THINGS, flowers, plants } from '../area/garden.mjs';
import { POSTS, THINGS as PROPS, slots } from '../area/cast.mjs';
import { spots, watch } from './spots.mjs';
import { BLOW, blow, fallen, person, reviving, spotOf } from './cast.mjs';
import { brick, facade, paint, townHouse } from './facades.mjs';
import { MAKE } from './garden-things.mjs';
import { SUN, land, lightInSky, onPath, veilOf } from './ground.mjs';
import { OUTSIDE } from './interior.mjs';
import { INK, Scene, box2, dark, dice, pale, ring, trace } from './kit.mjs';
import { NOW, at as hours } from './light.mjs';
import { Masonry } from './masonry.mjs';
import { Pile, build, rests } from './pile.mjs';
import { flower, foliage, plant } from './plants.mjs';
import { surface } from './sight.mjs';

/** The plank door hangs on the side of the lane, flush with the piers. */
const HANG = .27, STONE = '#d8c598', IRON = '#23252b', GREEN = '#4b6334', turnOf = (a, [x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

class Country {
  /** gates: the doors of this picture that can be shut and open; bare: no people and nothing that comes and goes. */
  constructor(s, { night = false, gates = [], bare = false, home }) { Object.assign(this, { s, night, gates, bare, home }); s.glows = []; this.veil = veilOf(night); this.sight = land(s, { night }); this.first = s.out.length; this.pile = new Pile(s, 'country'); this.big = []; this.o = r => ({ veil: this.veil, night, r }); }
  /** Something that stands on the ground: where the ground hides its foot, it is cut there. To the sides
   *  there is room for what stands out of its foot, such as eaves and copings: nothing is cut there. */
  put(foot, z, paint, name, near, reach = 0, core) {
    const draw = s => { for (const l of this.before(part)) { const inner = todo; todo = () => s.clip2(l, inner, true); } todo(); }; let todo = () => paint(this.s);
    this.pile.add(foot, z, s => { const f = foot[0].foot ? foot : [{ foot: typeof foot[0] === 'number' ? box2(foot[0], foot[1], foot[2] - foot[0], foot[3] - foot[1]) : foot, z }], solid = f.flatMap(q => q.foot.map((a, i) => { const b = q.foot[(i + 1) % q.foot.length]; return [[...a, q.z[0]], [...b, q.z[0]], [...b, q.z[1]], [...a, q.z[1]]]; })), pts = solid.flat().map(p => s.view(p)), d = near ?? Math.max(.3, Math.min(...pts.map(p => p[1]))), q = solid.flatMap(p => s.cut(p, true)), x = q.map(p => p[0]), y = q.map(p => p[1]), m = Math.max(reach, .6) * s.camera.f / d + 4, l = this.sight.above([Math.min(...x) - m, Math.min(...y), Math.max(...x) + m, Math.max(...y)], d); if (!q.length) return; if (l) s.clip2(l, () => draw(s), true); else draw(s); }, name); const part = this.pile.parts.at(-1); if (core) part.core = new Pile(this.s).add(core, z, null).parts[0]; return this;
  }
  /** The blocks of a house that stand before something which is itself before the rest of that house: all but them, as outlines. */
  before(part) {
    const { s } = this, eye = s.camera.at, p = part.core ?? part; return this.big.filter(H => H !== part && !rests(part, H, eye) && !rests(H, part, eye) && !(rests(p, H, eye) || rests(H, p, eye))).flatMap(H => H.all.filter(q => rests(p, q, eye) && !rests(q, p, eye))).map(q => hull(q.hides.flatMap(f => s.cut(f, true)))).filter(l => l.length > 2).map(l => [[-300, -300], [s.width + 300, -300], [s.width + 300, s.height + 300], [-300, s.height + 300], [-300, -300], ...l, l[0]]);
  }
  tint(at) { const d = this.s.view(at)[1]; return c => this.veil(c, d); }

  // ---------------------------------------------------------------- houses
  houses() {
    const { s, night, veil } = this; for (const key in HOUSES) { const put = place(key), H = HOUSES[key], solid = ([x0, y0, x1, y1], top) => ({ foot: box2(x0, y0, x1 - x0, y1 - y0).map(put), z: [H.z - .6, H.z + top] }), up = ([x, y], z) => [...put([x, y]), H.z + z];
      // What each block of the house covers, for the few things that stand behind one of its wings and before another.
      const hides = [...H.roofs.map(({ rect: [x0, y0, x1, y1], low, top, axis, lean, hip }) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, c = box2(x0, y0, x1 - x0, y1 - y0), ridge = lean ? { N: [[x0, y0], [x1, y0]], S: [[x0, y1], [x1, y1]], E: [[x0, y0], [x0, y1]], W: [[x1, y0], [x1, y1]] }[lean] : hip || axis === 'tip' ? [[mx, my]] : axis === 'x' ? [[x0, my], [x1, my]] : [[mx, y0], [mx, y1]]; return [...c.map((p, i) => [up(p, -.2), up(c[(i + 1) % 4], -.2), up(c[(i + 1) % 4], low), up(p, low)]), ...ridge.map(p => [up(c[0], low), up(c[1], low), up(p, top)]), ...ridge.map(p => [up(c[2], low), up(c[3], low), up(p, top)])]; }), ...H.chimneys.map(([x, y, w, d, top]) => { const c = box2(x, y, w, d); return c.map((p, i) => [up(p, -.2), up(c[(i + 1) % 4], -.2), up(c[(i + 1) % 4], top), up(p, top)]); })]; this.put([...H.roofs.map(q => solid(q.rect, q.top + (q.top > 13 ? 1.1 : .3))), ...H.chimneys.map(([x, y, w, d, top]) => solid([x, y, x + w, y + d], top + .6))], null, () => facade(s, key, { night, veil, sun: SUN, main: this.gates, over: OVER[key]?.(this) }), key); const part = this.pile.parts.at(-1); part.all.forEach((q, i) => { q.hides = hides[i]; }); this.big.push(part); }
    AROUND.forEach((q, i) => { const [x0, y0, x1, y1] = q.rect; this.put([x0, y0, x1, y1], [-1, q.top + 2], () => townHouse(s, q, i, { night, veil, sun: SUN }), q.name ?? `house ${i}`); });
    return this;
  }

  // ---------------------------------------------------------------- walls, gates and the hedge
  walls() { WALLS.forEach((w, i) => this.wall(w, i)); return this; }
  wall(w, n) {
    const { s, night, veil } = this, dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L], turn = Math.atan2(dy, dx) * 57.29578, sun = [SUN[0] * u[0] + SUN[1] * u[1], SUN[1] * u[0] - SUN[0] * u[1], SUN[2]], at = ([p, q]) => [w.a[0] + u[0] * p - u[1] * q, w.a[1] + u[1] * p + u[0] * q], z = p => ground(...at([p, 0])), runs = w.gate ? [[0, w.gate[0] - w.gate[1] / 2 - .58], [w.gate[0] + w.gate[1] / 2 + .58, L]] : [[0, L]], frame = draw => s.frame([...w.a, 0], turn, draw), look = brick(n > 2 ? '#a8644a' : '#9a5a42'), cap = paint(STONE), foot = (p, q, e) => [[p, -e], [q, -e], [q, e], [p, e]].map(at);
    for (const [p, q] of runs) {
      const k = Math.max(1, Math.round((q - p) / 5)), g = Array.from({ length: k + 1 }, (_, i) => z(p + (q - p) * i / k)), gs = [Math.min(...g), Math.max(...g)]; this.put(foot(p, q, .16), [gs[0] - .5, gs[1] + w.h + .12], () => frame(() => { const m = new Masonry(s, { name: 'wall', sun, night, veil });
        for (let i = 0; i < k; i++) { const [a, b] = [p + (q - p) * i / k, p + (q - p) * (i + 1) / k], [c, d] = [g[i], g[i + 1]], slab = (e, lo, hi, f) => { const P = (t, y, z) => [t, y, z], c0 = c + lo, c1 = c + hi, d0 = d + lo, d1 = d + hi; m.solid([[[P(a, -e, c0), P(b, -e, d0), P(b, -e, d1), P(a, -e, c1)], f], [[P(b, e, d0), P(a, e, c0), P(a, e, c1), P(b, e, d1)], f], [[P(b, -e, d0), P(b, e, d0), P(b, e, d1), P(b, -e, d1)], i === k - 1 ? f : null], [[P(a, e, c0), P(a, -e, c0), P(a, -e, c1), P(a, e, c1)], i ? null : f], [[P(a, -e, c1), P(b, -e, d1), P(b, e, d1), P(a, e, c1)], f], [[P(a, e, c0), P(b, e, d0), P(b, -e, d0), P(a, -e, c0)], f]]); }; slab(.16, -.04, w.h, look); slab(.23, w.h, w.h + .12, cap); } m.paint(); }), `wall ${n}`, undefined, .1);
      if (w.rails) this.put(foot(p, q, .03), [gs[0] + w.h + .12, gs[1] + w.h + w.rails + .2], () => frame(() => railings(s, p, q, x => { const t = (x - p) / (q - p) * k, i = Math.min(k - 1, Math.floor(t)); return g[i] + (g[i + 1] - g[i]) * (t - i) + w.h + .1; }, w.rails, c => veil(c, s.view([(p + q) / 2, 0, 0])[1] * .3))), `rails ${n}`);
    }
    if (!w.gate) return; const [c, width] = w.gate, high = w.h + (w.rails ?? 0) + .5; for (const m of [-1, 1]) { const x = c + m * (width / 2 + .28), g = z(x); this.put(foot(x - .3, x + .3, .3), [g - .5, g + high + .8], () => frame(() => { const M = new Masonry(s, { name: 'pier', sun, night, veil }); M.box([x - .3, -.3, g - .06], [x + .3, .3, g + high], look, null).box([x - .38, -.38, g + high], [x + .38, .38, g + high + .16], cap); const c = this.tint([x, 0, g]), b = g + high + .16, top = () => { if (!w.rails) return; s.turned([[.13, 0], [.12, .05], [.07, .1]], [x, 0, b], c(STONE), { hatch: false }); this.ball([x, 0, b + .32], .24, c); }, below = s.camera.at[2] < b; if (below) top(); M.paint(); if (!below) top(); }), `pier ${n}`, undefined, .1); }
    if (w.door) { this.door(w, { frame, at, z, c, width }); return; }
    // The leaves of the gate stand open towards the house.
    const h = w.rails ? Math.min(w.h + w.rails, 1.8) : 1.05, half = width / 2 - .06; for (const m of [-1, 1]) { const x = c + m * (width / 2 - .02), g = z(x); this.put(foot(x - .04, x + .04, 0).map((_, i) => at([x + (i === 1 || i === 2 ? .04 : -.04), i < 2 ? -.44 - half : -.44])), [g, g + h + .2], () => frame(() => { const p = s.plane([x, -.3, g], [0, -1, 0]), k = s.scale([x, -1, g + 1]), I = this.tint([x, -1, g])(w.rails ? IRON : '#7d6242'), n = w.rails ? 11 : 8, W = w.rails ? .026 : .075, top = t => h + (w.rails ? .16 * Math.sin(Math.PI * (1 - t) / 2) : 0), l = Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = t * (half - W); return [[a, .06], [a + W, .06], [a + W, top(t)], [a + W / 2, top(t) + .07], [a, top(t)]]; }); p.polys([...l, ...[.16, h * .52, h - .12].map(z => box2(0, z, half, w.rails ? .035 : .08))], { fill: I, stroke: w.rails ? I : INK, sw: k > 40 ? .8 : .3 }); }), `leaf ${n}`); }
  }
  /** A ball is painted round wherever it stands, as painters do: true perspective would draw it out at the sides of the picture. */
  ball(at, r, c) { const { s } = this, k = s.scale(at) * r, [x, y] = s.project(at), side = s.view([at[0] + SUN[0], at[1] + SUN[1], at[2]])[0] > s.view(at)[0] ? 1 : -1, edge = (m, up) => Array.from({ length: 13 }, (_, i) => { const a = up * (i / 6 - 1) * 1.5708; return [x - side * Math.cos(a) * k * m, y + Math.sin(a) * k]; }); s.stand(at, () => s.poly2(ring(x, y, k, k, 30), { fill: c(STONE), stroke: INK, sw: 1.1 }).poly2([...edge(.98, 1), ...edge(.4, -1)], { fill: c(dark(STONE, .2)) })); }
  /** The plank door in the wall of the yard. */
  door(w, { frame, at, z, c, width }) {
    const { s } = this, g = z(c), a = c - width / 2, main = this.gates.includes(w.door), tint = this.tint([...w.a, g]), planks = (p, w0) => { p.rect(0, .04, w0, 1.86, { fill: tint('#6f7f6a'), stroke: INK, sw: 1.1 }).lines([1, 2, 3, 4, 5].map(i => [[w0 * i / 6, .04], [w0 * i / 6, 1.9]]), { sw: .8 }).polys([box2(.03, .34, w0 - .06, .13), box2(.03, 1.5, w0 - .06, .13)], { fill: tint('#5d6c59'), stroke: INK, sw: .8 }).rect(w0 - .16, .95, .05, .14, { fill: IRON, stroke: INK, sw: .6 }); }, lintel = () => s.box([a - .02, HANG - .1, g + 1.92], [width + .04, .14, .13], tint('#5a4632'), { hatch: false }), state = (q, draw) => main ? s.group({ 'data-gate': w.door, 'data-state': q, ...(q === 'open' ? { display: 'none' } : {}) }, draw) : q === 'closed' && draw();
    this.put([[a + .1, HANG - .05], [a + width - .1, HANG - .05], [a + width - .1, HANG + .05], [a + .1, HANG + .05]].map(at), [g, g + 2.05], () => frame(() => { lintel(); state('closed', () => { const near = s.camera.at[1] < HANG; planks(near ? s.plane([a, HANG, g]) : s.plane([a + width, HANG, g], [-1, 0, 0]), width); }); }), 'door 73');
    if (main) { const x = a + .05, y = HANG - .08; this.put([[x, y - width], [x + .04, y - width], [x + .04, y], [x, y]].map(at), [g, g + 1.95], () => frame(() => state('open', () => planks(s.camera.at[0] < x ? s.plane([x, y, g], [0, -1, 0]) : s.plane([x, y - width, g], [0, 1, 0]), width))), 'door 73, open'); }
  }
  hedge() {
    const { s } = this, [x0, y0, x1, y1] = HEDGE.rect, [g0, g1] = HEDGE.gap, r = dice(75), mid = (x0 + x1) / 2, top = y => ground(mid, y) + HEDGE.h + .13 * Math.sin(y * 2.1) + .08 * Math.sin(y * 5.3 + 1), tint = this.tint([mid, (y0 + y1) / 2 + 10, 0]);
    const side = (x, a, b, thin) => { const n = Math.ceil((b - a) / .22), up = Array.from({ length: n + 1 }, (_, i) => { const y = a + (b - a) * i / n; return [y, top(y) + (i % 2 ? .05 : -.03)]; }), east = x === x1, p = s.plane([x, 0, 0], [0, east ? 1 : -1, 0]), P = ([y, z]) => [east ? y : -y, z], low = y => ground(mid, y) - .25, l = [...up.map(P), ...[...up].reverse().map(([y]) => P([y, low(y)]))], lit = east ? .04 : .2, k = s.scale([x, Math.max(a, Math.min(b, s.camera.at[1])), 0]); p.poly(l, { fill: tint(dark(GREEN, lit + (thin ? -.02 : .06))), stroke: INK, sw: 1 });
      if (k > 8) { const count = Math.min(620, Math.round((b - a) * (k > 40 ? 90 : 34) * (thin ? .7 : 1))); foliage(p, r => { const y = a + r() * (b - a); return P([y, low(y) + .28 + r() * (top(y) - low(y) - .38)]); }, count, dark(GREEN, lit), r, { size: Math.max(.09, 3.4 / k), v: tint }); if (k > 22) { const q = []; for (let i = 0; i < (b - a) * 5; i++) { const y = a + r() * (b - a), z = low(y) + .7 + r() * (top(y) - low(y) - 1); for (const [u, v] of [[0, 0], [.05, .02], [.02, .05]]) q.push(ring(...P([y + u, z + v]), .022, .022, 6)); } p.polys(q, { fill: tint(r() < .5 ? '#a8322a' : '#b8392e') }); } } if (thin && k > 14) { const t = []; for (let i = 0; i < 16; i++) { const y = a + r() * (b - a), z = low(y) + .3; t.push([P([y, z]), P([y + (r() - .5) * .4, z + .8 + r() * .8])]); } p.lines(t, { stroke: tint('#6a5236'), sw: Math.max(1, k * .025) }); } };
    const end = (y, face) => { const p = s.plane([face > 0 ? x1 : x0, y, 0], [-face, 0, 0]), w = x1 - x0, z = ground(mid, y) - .25, l = [[0, z], [w, z], ...Array.from({ length: 9 }, (_, i) => [w * (1 - i / 8), top(y) - .1 * Math.abs(i / 4 - 1) ** 2 + (i % 2 ? .05 : 0)])]; p.poly(l, { fill: tint(dark(GREEN, .2)), stroke: INK, sw: 1 }); foliage(p, r => [r() * (w - .1) + .05, z + .3 + r() * (HEDGE.h - .3)], 160, dark(GREEN, .14), r, { size: Math.max(.09, 3.2 / s.scale([mid, y, 1])), v: tint }); };
    const seen = (a, b, ends, thin) => { const e = s.camera.at; for (const [y, f] of ends) if ((e[1] - y) * f > 0) end(y, f); if (e[0] > x1) side(x1, a, b, thin); if (e[0] < x0) side(x0, a, b, thin); }, main = this.gates.includes(75), part = (a, b, draw, name) => this.put([x0 - .05, a, x1 + .05, b], [Math.min(ground(mid, a), ground(mid, b)) - .3, 3], draw, name);
    // The whole of it is the hedge of the game, and not only where one gets through.
    const rest = draw => () => main ? s.group({ 'data-thing': 75 }, draw) : draw(); part(y0, g0, rest(() => seen(y0, g0, [[y0, -1]])), 'hedge south'); part(g1, y1, rest(() => seen(g1, y1, [[y1, 1]])), 'hedge north');
    part(g0, g1, () => { if (!main) { seen(g0, g1, [], true); return; } s.group({ 'data-gate': 75, 'data-state': 'closed' }, () => seen(g0, g1, [], true)); s.group({ 'data-gate': 75, 'data-state': 'open', display: 'none' }, () => { const e = s.camera.at, p = [[g0, 1], [g1, -1]].filter(([y, f]) => (e[1] - y) * f > 0); for (const [y, f] of p) end(y, f); const x = e[0] > x1 ? x1 : x0, q = s.plane([x, 0, 0], [0, 1, 0]), t = []; for (const [y, m] of [[g0, 1], [g1, -1]]) for (let i = 0; i < 9; i++) { const z = ground(mid, y) + .3 + i * .22; t.push([[y, z], [y + m * (.14 + r() * .24), z + .1 + r() * .16]]); } q.lines(t, { stroke: tint('#6a5236'), sw: 2.2 }); foliage(q, r => [r() < .5 ? g0 + r() * .3 : g1 - r() * .3, ground(mid, g0) + .4 + r() * 1.8], 60, GREEN, r, { size: .1, v: tint }); }); }, 'hedge gap'); return this;
  }

  // ---------------------------------------------------------------- the bridges
  bridge() {
    const { s } = this, B = BRIDGE, { x0, x1, y, half, inner, wall } = B, e = s.camera.at, tint = this.tint([(x0 + x1) / 2, y, 0]), n = 44, xs = Array.from({ length: n + 1 }, (_, i) => x0 + (x1 - x0) * i / n), r = dice(57), k = s.scale([(x0 + x1) / 2, y, 0]), W = WATER - .8, cuts = [...new Set([...xs, ...B.arches.flatMap(([c, w]) => [c - w, c + w])])].sort((a, b) => a - b), course = .3;
    const lo = (a, b) => { const m = opening((a + b) / 2); return m === null ? [W, W] : [opening(a) ?? WATER, opening(b) ?? WATER]; }, poly = (p, c, line) => s.poly(p, { fill: tint(c), stroke: line ? INK : tint(c), sw: line ? .9 : .8 });
    this.put([x0 - .32, y - half - .16, x1 + .32, y + half + .16], [W, deck((x0 + x1) / 2) + 1.4], () => {
      // The arches upside down in the water.
      const f = e[1] > y ? y + half : y - half; if (Math.abs(e[1] - y) > half) for (let i = 0; i + 1 < cuts.length; i++) { const [a, b] = [cuts[i], cuts[i + 1]], [p, q] = lo(a, b), m = z => 2 * WATER - z; if (flowing(a, f) && flowing(b, f)) s.poly([[a, f, m(Math.max(WATER, p))], [b, f, m(Math.max(WATER, q))], [b, f, m(deck(b) + wall)], [a, f, m(deck(a) + wall)]], { fill: '#8f8a70', op: .34 }); }
      const segs = cuts.slice(0, -1).map((a, i) => [a, cuts[i + 1]]), far = ([a, b]) => e[0] < a ? a - e[0] : e[0] > b ? e[0] - b : 0, ends = [x0, x1].map(x => ({ x, end: true })), list = [...segs.map(q => ({ q, d: far(q) })), ...ends.map(q => ({ ...q, d: Math.abs(q.x - e[0]) - .3 }))].sort((a, b) => b.d - a.d);
      const side = (sg, a, b) => { // One parapet with its side of the bridge: the face towards the open air, the one over the road, the top.
        const Y = y + sg * half, I = y + sg * inner, [p, q] = lo(a, b), ta = deck(a) + wall, tb = deck(b) + wall, outer = () => { if ((e[1] - Y) * sg <= 0) return; const c = sg < 0 ? STONE : dark(STONE, .13); poly([[a, Y, p], [b, Y, q], [b, Y, tb], [a, Y, ta]], c); const l = [], t = []; for (let z = Math.ceil(Math.max(p, q) / course) * course; z < Math.min(ta, tb); z += course) { l.push([[a, Y, z], [b, Y, z]]); if (r() < .62) { const x = a + r() * (b - a); t.push([[x, Y, z], [x, Y, Math.min(z + course, Math.min(ta, tb))]]); } if (r() < .25 && z + course < Math.min(ta, tb)) poly([[a, Y, z], [b, Y, z], [b, Y, z + course], [a, Y, z + course]], r() < .5 ? dark(c, .09) : pale(c, .16)); } if (k > 9) for (const q of [...l, ...t]) s.line(q, { sw: .7, op: .55 }); if (opening((a + b) / 2) !== null) { const v = .3; s.poly([[a, Y, p], [b, Y, q], [b, Y, q + v], [a, Y, p + v]], { fill: tint(pale(STONE, .3)), stroke: INK, sw: .7 }); s.line([[a, Y, p], [b, Y, q]], { sw: 1.3 }); } s.line([[a, Y, deck(a) - .02], [b, Y, deck(b) - .02]], { sw: 1.1 }); }, within = () => { if ((e[1] - I) * sg >= 0) return; const c = sg > 0 ? pale(STONE, .12) : dark(STONE, .08); poly([[a, I, deck(a)], [b, I, deck(b)], [b, I, tb], [a, I, ta]], c); if (k > 9) for (const h of [.3, .62]) s.line([[a, I, deck(a) + h], [b, I, deck(b) + h]], { sw: .7, op: .5 }); if (r() < .5) s.line([[a, I, deck(a) + (r() < .5 ? 0 : .3)], [a, I, deck(a) + .62]], { sw: .7, op: .5 }); s.line([[a, I, deck(a)], [b, I, deck(b)]], { sw: 1 }); };
        within(); outer(); const high = e[2] - ta > (tb - ta) / (b - a) * (e[0] - a); if (high) poly([[a, Y, ta], [b, Y, tb], [b, I, tb], [a, I, ta]], pale(STONE, .34)); for (const v of [Y, I]) if ((e[1] - v) * (v === Y ? sg : -sg) > 0 || high) s.line([[a, v, ta], [b, v, tb]], { sw: 1.2 }); };
      const under = (a, b) => { const [p, q] = lo(a, b), m = opening((a + b) / 2), slope = (q - p) / (b - a); if (m !== null && e[2] - p < slope * (e[0] - a)) poly([[a, y - half, p], [b, y - half, q], [b, y + half, q], [a, y + half, p]], '#8f7a56'); }, road = (a, b) => { if (e[2] - deck(a) > (deck(b) - deck(a)) / (b - a) * (e[0] - a)) { poly([[a, y - inner, deck(a)], [b, y - inner, deck(b)], [b, y + inner, deck(b)], [a, y + inner, deck(a)]], '#cfb176'); if (k > 9) for (let i = 0; i < 3; i++) { const p = a + r() * (b - a), q = y + (r() * 2 - 1) * (inner - .1), h = deck(p) + .004; s.poly([[p, q, h], [p + .05, q + .03, h], [p + .02, q + .09, h], [p - .04, q + .05, h]], { fill: tint(r() < .5 ? '#a98f59' : '#ecdcae') }); } } };
      const pier = x => { for (const sg of e[1] > y ? [-1, 1] : [1, -1]) { const h = deck(x) + 1.25; const at = [x - .3, y + sg * 1.55 - .3], g = Math.min(...[0, .6].flatMap(a => [0, .6].map(b => surface(at[0] + a, at[1] + b)))) - .05; s.box([...at, g], [.6, .6, h - g], tint(STONE), { hatch: false }); s.box([x - .37, y + sg * 1.55 - .37, h], [.74, .74, .13], tint(pale(STONE, .2)), { hatch: false }); } };
      const face = x => { const g = x === x1 ? 1 : -1, o = x + g * .36; if ((e[0] - x) * g > 0) s.poly([[x, y - half, WATER], [x, y + half, WATER], [x, y + half, deck(x)], [x, y - half, deck(x)]], { fill: tint(dark(STONE, .2)), stroke: INK, sw: .9 }); if (e[2] > deck(x)) poly([[x, y - inner, deck(x)], [o, y - inner, deck(x) - .02], [o, y + inner, deck(x) - .02], [x, y + inner, deck(x)]], '#cfb176'); };
      // Where the gun struck: fresh stone, paler than the rest, bitten out of the edge of the parapet.
      const chip = () => { const { x, w, h } = CHIP, at = (u, v) => [x + u * w, y + inner, deck(x + u * w) + wall - v * h]; s.poly([at(-.5, 0), at(.5, 0), at(.46, .5), at(.3, .85), at(.08, .8), at(-.12, 1), at(-.36, .7)], { fill: tint('#fdf6df'), stroke: INK, sw: .9 }); s.poly([at(-.5, 0), at(.5, 0), at(.42, .2), at(-.42, .2)], { fill: tint(dark(STONE, .38)) }); };
      for (const o of list) { if (o.end) { face(o.x); pier(o.x); continue; } const [a, b] = o.q, sg = e[1] > y ? -1 : 1; under(a, b); side(sg, a, b); road(a, b); side(-sg, a, b); if (e[1] < y + inner && a < CHIP.x && b > CHIP.x) chip(); }
    }, 'bridge'); return this;
  }
  footbridge() {
    const { s } = this, { x, a, c, z, half } = PLANKS, t = this.tint([x, (a + c) / 2, z]), r = dice(58); this.put([x - half - .05, a - .05, x + half + .05, c + .05], [z - .7, z + 1.15], () => { const q = new Pile(s, 'footbridge'), o = { hatch: false }, w = [t('#6d4d2e'), t('#7a5836')]; for (const e of [-.75, .6]) q.box([x + e, a, z - .28], [.15, c - a, .22], t('#5a4026'), o); q.add([x - half, a, x + half, c], [z - .06, z], () => { s.box([x - half, a, z - .06], [2 * half, c - a, .06], t('#a98352'), o); const f = s.floor(z + .001), l = [], g = [[], []]; for (let v = a, i = 0; v < c - .1; v += .28, i++) { l.push([[x - half, v], [x + half, v]]); if (r() < .5) g[i % 2].push(box2(x - half, v, 2 * half, .26)); } if (s.camera.at[2] > z) f.polys(g[0], { fill: t('#97744a') }).polys(g[1], { fill: t('#ba9562') }).lines(l, { sw: 1 }); });
      for (const e of [-half, half - .09]) { const v = [a, a + 2.1, a + 4.2, a + 6.3, c - .1]; v.forEach((y, i) => { q.box([x + e, y, z], [.09, .1, 1.08], w[i % 2], o); if (v[i + 1]) for (const h of [.52, .97]) q.box([x + e + .01, y + .1, z + h], [.07, v[i + 1] - y - .1, .08], w[1], o); }); for (const y of [a, c - .1]) q.box([x + e, y, z - .7], [.09, .1, .42], w[0], o); } q.paint(); }, 'footbridge'); return this;
  }

  // ---------------------------------------------------------------- what grows, what stands about
  green() {
    const { s } = this; plants().forEach((p, i) => { const z = ground(...p.at), at = [...p.at, z], d = s.view(at)[1], ends = w => [-1, 1].map(m => [p.at[0] + m * w * s.cos, p.at[1] - m * w * s.sin]); if (d < .8 || d > 190) return; this.put(ends(p.r * 1.15), [z - .1, z + p.h * 1.04], () => plant(s, p, at, this.o(dice(300 + i))), p.kind, d, p.r * .4, ends(p.r * .15)); });
    const small = (kind, x, y, t, h = 1) => { const z = surface(x, y), at = [x, y, z], d = s.view(at)[1]; if (d < .8 || d > 75) return; this.put([-.6, .6].map(m => [x + m * s.cos, y - m * s.sin]), [z - .1, z + h], () => flower(s, kind, at, t, this.o(dice(Math.round(1e3 + x * 31 + y * 17)))), kind, d, .3, [-.08, .08].map(m => [x + m * s.cos, y - m * s.sin])); }, r = dice(12);
    for (const f of flowers()) small(f.kind, ...f.at, f.t, f.h); return this;
  }
  things() {
    const { s } = this; for (const [key, T] of Object.entries(THINGS)) { const z = ground(...T.at), a = T.turn / 57.29578, [w, d] = T.size.map(v => v / 2 + .06), far = s.view([...T.at, z])[1]; if (far < .5 || far > 90) continue; const r = dice(900 + key.length * 31 + key.charCodeAt(0)), c = this.tint([...T.at, z]), v = { s, r, c, o: { ...this.o(r), veil: x => c(x) } };
      const foot = box2(-w, -d, 2 * w, 2 * d).map(p => turnOf(a, p)).map(([x, y]) => [x + T.at[0], y + T.at[1]]), span = [z - .3, z + T.h + .3];
      this.put(foot, span, () => build(s, [...T.at, z], T.turn, key, q => MAKE[key](q, v)), key, undefined, .4); } return this;
  }

  // ---------------------------------------------------------------- who and what the game puts here
  people(id) {
    const spot = spotOf(this.spots = whereabouts(id, this.s)); for (const who of [0, 1, 100, 3, 2, 4, 6, 7, 8, 11, 12, 13, 95].filter(spot)) { const [x, y, f] = spot(who), z = surface(x, y) + .02; this.put([x - .3, y - .3, x + .3, y + .3], [z, z + 1.95], () => person(this.s, 'street', who, [x, y, f ?? this.s.project([x, y, 0])[0] > 800], z), `person ${who}`); }
    const { room, at, down } = POSTS[11]; if (room !== id) return this;
    // What happens to the policeman of this gate: the blow of the Major, where he stands, and then on the ground, alone and with Straker.
    const wide = ([x, y], a, b) => [[a, -.3], [b, -.3], [b, .3], [a, .3]].map(([u, v]) => [x + u * this.s.cos, y - u * this.s.sin + v]), floor = ([x, y]) => surface(x, y) + .02, z = floor(down), up = floor(at);
    this.put(wide(at, -1.4, .4), [up, up + 2.5], () => blow(this.s, at, up), 'person 7, the blow'); this.put(wide(down, -1.75, 1.25), [z, z + 1.3], () => { fallen(this.s, down, z); reviving(this.s, down, z); }, 'person 11, down'); return this;
  }
  /** Where Holmes goes to look at the things of this place: on the ground, out of the water. At the stream he goes to the bank. */
  beside(id) {
    const { holmes, ...others } = this.spots, water = (x, y) => { if (flowing(x, y)) return 0; for (let r = .1; r < 1.2; r += .1) for (let a = 0; a < 6.28; a += .5) if (flowing(x + Math.cos(a) * r, y + Math.sin(a) * r)) return r; return 9; };
    const more = [...(STREAM.includes(id) ? [{ id: 59, near: water, low: WATER, high: WATER }] : []), ...([88, 89].includes(id) ? [{ id: 57, part: 'bridge' }] : []), ...([90, 91].includes(id) ? [{ id: 58, part: 'footbridge' }] : [])];
    spots(this.s, this.pile, { floor: (x, y) => flowing(x, y) ? null : surface(x, y) + .02, start: holmes.slice(0, 2), people: [others.watson, ...Object.values(others)].map(q => q.slice(0, 2)), open: true, more }); return this;
  }
  /** The dead woman by the bridge, on her side, her back to us, covered to the neck; by her hand the note. */
  body() {
    const { s } = this, T = PROPS[46], [x, y] = T.at, z = ground(x, y), c = this.tint([x, y, z]), th = T.turn / 57.29578, foot = box2(-.3, -1.1, .6, 2.5).map(p => turnOf(th, p)).map(([a, b]) => [a + x, b + y]), under = (p, q) => { const [a, b] = turnOf(th, [p, q]); return ground(a + x, b + y) - z; };
    this.put(foot, [z - .05, z + .5], () => s.frame([x, y, z], T.turn, () => {
      // Drawn on an upright sheet along her, from the crown of the head (a = 0) to the boots, like the people who stand.
      const p = s.plane([-.1, .9, 0], [0, -1, 0]), P = ([a, b]) => [a, b + under(-.1, .9 - a)], put = (d, fill, sw = 1.1) => p.poly(trace(d).map(P), { fill: c(fill), stroke: INK, sw }), fold = (l, o = {}) => p.lines(l.map(d => trace(d).map(P)), { sw: .9, op: .6, ...o }), r = dice(46);
      s.group({ 'data-object': 46 }, () => {
        s.poly(ring(.02, -.02, .4, 1.06, 30).map(([a, b]) => [a, b, under(a, b) + .006]), { fill: '#1c2412', op: .42 });
        put('M.42 .02 C.24 0 .06 0 -.1 .01 C-.13 .03 -.13 .06 -.1 .075 C.06 .1 .22 .16 .4 .2 Z', '#5a3a52'); put('M-.1 .02 C-.15 0 -.2 0 -.24 .01 C-.27 .02 -.27 .035 -.24 .04 L-.2 .05 C-.17 .07 -.13 .07 -.1 .065 Z', '#dcb596', .9); fold(['M-.17 .02 L-.25 .02', 'M-.17 .035 L-.24 .03'], { sw: .6 });
        put('M1.58 .1 L1.7 .13 C1.76 .19 1.82 .2 1.85 .16 C1.88 .1 1.86 .05 1.8 .04 L1.58 .03 Z', '#2a2324'); put('M1.56 .02 L1.7 .01 C1.8 .02 1.88 0 1.93 0 C1.96 .04 1.95 .12 1.91 .14 C1.86 .14 1.82 .1 1.74 .1 L1.56 .1 Z', '#352c2c');
        put('M1.6 .27 C1.68 .2 1.74 .1 1.74 0 L1.66 0 L1.56 .2 Z', '#e8dfc8');
        put('M.78 .3 C.86 .4 .98 .43 1.1 .41 C1.28 .37 1.46 .32 1.63 .27 C1.69 .19 1.71 .1 1.7 0 L.8 0 Z', '#5d3a55'); fold(['M1.02 .34 C1.2 .3 1.4 .22 1.66 .18', 'M1 .22 C1.2 .2 1.42 .13 1.69 .1', 'M.98 .12 C1.2 .1 1.4 .06 1.7 .05', 'M1.2 .37 C1.36 .32 1.5 .28 1.64 .25']); p.poly(trace('M.98 .05 C1.2 .07 1.5 .04 1.7 .04 L1.7 0 L.9 0 Z').map(P), { fill: c('#3f2640'), op: .8 });
        put('M.13 .09 L.27 .05 L.29 .19 L.15 .18 Z', '#dcb596', .8);
        put('M.2 .13 C.22 .3 .33 .43 .5 .45 C.66 .46 .78 .41 .9 .34 C1 .27 1.08 .17 1.13 .05 C1 .03 .7 0 .32 0 C.23 .03 .19 .07 .2 .13 Z', '#8d8a94'); p.poly(trace('M.24 .05 C.5 .1 .9 .1 1.1 .1 L1.13 .05 C1 .03 .7 0 .32 0 Z').map(P), { fill: c('#6b6873') });
        fold(['M.3 .33 C.32 .22 .34 .1 .36 .02', 'M.46 .44 C.46 .3 .48 .14 .5 .02', 'M.64 .45 C.64 .32 .66 .16 .66 .02', 'M.82 .38 C.83 .28 .83 .16 .84 .03', 'M.22 .21 C.42 .27 .76 .27 1.02 .22', 'M.26 .32 C.46 .36 .7 .37 .88 .34'], { stroke: c('#5f4a63'), sw: 1.6, op: .55 }); fold(['M.21 .12 C.34 .2 .44 .3 .5 .44', 'M.72 .43 C.8 .34 .9 .24 1.02 .16'], { op: .5 });
        p.lines(Array.from({ length: 15 }, (_, i) => { const t = i / 14, a = [.9 + .23 * t ** .85, .34 - .29 * t]; return [a, [a[0] + .035 + r() * .012, a[1] - .03 - r() * .02]].map(P); }), { stroke: c('#6b6873'), sw: 1.4 });
        put('M.17 .19 C.12 .25 .03 .26 -.03 .2 C-.08 .14 -.07 .05 -.01 .02 C.06 -.01 .15 .01 .18 .07 C.2 .11 .2 .15 .17 .19 Z', '#5b4030'); put('M.12 .1 C.13 .15 .09 .18 .05 .17 C.01 .16 0 .11 .02 .08 C.05 .05 .1 .05 .12 .1 Z', '#6a4b38', .9); fold(['M.03 .15 C.05 .12 .08 .11 .11 .12', 'M-.04 .17 C-.02 .2 .03 .22 .08 .21', 'M-.05 .1 C-.04 .06 -.01 .04 .02 .04', 'M.14 .17 C.16 .14 .16 .1 .14 .07']); fold(['M-.02 .03 C-.06 .02 -.09 .03 -.13 .02', 'M0 .02 C-.04 0 -.08 .01 -.11 -.005'], { stroke: c('#4a3427'), sw: 1.4, op: .9 });
        for (let i = 0; i < 26; i++) { const a = -.15 + r() * 1.95, h = .05 + r() * .06, l = [P([a, -.03]), P([a + (r() - .5) * .05, h])], stroke = c(r() < .5 ? '#5d7534' : '#8d9a4a'), [u, v] = turnOf(th, [-.1, .9 - a]); if (onPath(u + x, v + y) < 0) p.line(l, { stroke, sw: 1.3 }); }
      });
      s.group({ 'data-object': 47 }, () => { const q = s.plane([-.24, 1.22, 0], [0, -1, 0]), h = under(-.24, 1.22), Q = l => l.map(([a, b]) => [a, b + h]); q.poly(Q([[0, .01], [.03, .075], [.09, .1], [.14, .065], [.17, .02], [.1, 0]]), { fill: c('#f4ecd2'), stroke: INK, sw: 1 }).poly(Q([[.03, .075], [.08, .045], [.14, .065], [.09, .1]]), { fill: c('#fffaf0'), stroke: INK, sw: .7 }).lines([Q([[.08, .045], [.1, 0]]), Q([[.08, .045], [0, .01]])], { sw: .7, op: .8 }); });
    }), 'body', s.view([x, y, z])[1] - .5); return this;
  }

  all() { return this.houses().walls().hedge().bridge().footbridge().green().things(); }
  paint() { this.pile.paint(); return this; }
  /** By day: warm where the sun is. In the evening also the few windows with a lamp behind the curtains; by night those, and the moon. */
  light() {
    const { s, night } = this, sun = lightInSky(s), { hy } = s.camera;
    if (NOW.key !== 'night') {
      const { all, sky, grass, low, band } = hours({ dawn: { all: '#b4b8cc', sky: '#ffe6d6', grass: '#d8d0d6', low: .99, band: ['#ffd6c6', .4] }, morning: { all: '#d9d2ca', sky: '#fff3d0', grass: '#f7e9c2', low: 1 }, afternoon: { all: '#d8c9b8', sky: '#fff0c4', grass: '#f7e2ae', low: 1 }, evening: { all: '#a48ea2', sky: '#ffd0a0', grass: '#cfa596', low: 1, band: ['#ffc48c', .5] } });
      // Low in the sky, the sun out of the picture lights it from its own side.
      const from = sun ? sun[0] : low === 1 ? 800 : SUN[0] * s.cos - SUN[1] * s.sin > 0 ? 1500 : 100, lamps = night ? (uncovered(s, s.glows), s.glows.filter(g => g.seen)) : [], halo = (k, c, d, t) => { for (const g of lamps) { const q = g.k * Math.max(g.w, g.h); s.pool(g.at, q * k, q * k * 1.1, g.dim ? d : c, +(t * g.seen).toFixed(2)); } };
      s.light(all, () => { s.pool([from, hy - 60], 1250, 560, sky, low); s.pool([800, 660], 1150, 260, grass, .85); if (band) s.pool([800, hy - 10], 1500, 150, ...band); halo(1.4, '#ffd890', '#ffb765', .9); }); halo(1.1, '#ffcf80', '#ffcf80', .4);
      return this;
    }
    const moon = sun && { at: sun, from: this.first, points: [sun, ...ring(...sun, 22, 22, 6)] }; uncovered(s, moon ? [moon, ...s.glows] : s.glows); const glows = s.glows.filter(g => g.seen), M = moon?.seen ?? 0;
    s.light('#3c4b94', () => { s.pool([sun ? sun[0] : 800, sun ? Math.max(sun[1], 60) : 40], 1100, 620, '#8295d8', +(.55 + .25 * M).toFixed(2)); s.pool([800, hy + 90], 1200, 190, '#5b6cb4', .55); for (const g of glows) { const q = g.k * Math.max(g.w, g.h); s.pool(g.at, q * 1.5, q * 1.7, g.dim ? '#ffb765' : '#ffd890', g.seen); } });
    for (const g of glows) { const q = g.k * Math.max(g.w, g.h); s.pool(g.at, q * 1.1, q * 1.2, '#ffcf80', +((g.dim ? .3 : .45) * g.seen).toFixed(2)); } if (M) s.pool(sun, 130, 120, '#dfe6ff', +(.5 * M).toFixed(2)); return this;
  }
}
/** Iron bars with a spear on each, along a wall from p to q: as many as one can tell apart. */
function railings(s, p, q, z, h, c) {
  let d = '', last = null; const n = Math.round((q - p) / .15), put = l => { const v = s.cut(l, true); if (v.length > 2 && s.shows(v)) d += Scene.d(v, true); };
  for (let i = 0; i <= n; i++) { const x = p + (q - p) * i / n, g = z(x), o = g + h, v = s.view([x, 0, g]); if (v[1] > .2) { const X = s.flat(v)[0]; if (last !== null && Math.abs(X - last) < 3.8) continue; last = X; } const w = .011; put([[x - w, 0, g], [x + w, 0, g], [x + w, 0, o - .1], [x + .035, 0, o - .04], [x, 0, o + .08], [x - .035, 0, o - .04], [x - w, 0, o - .1]]); }
  for (const [a, b] of [[.06, .03], [h - .24, .035]]) { const m = Math.max(1, Math.round((q - p) / 5)); for (let i = 0; i < m; i++) { const [x, y] = [p + (q - p) * i / m, p + (q - p) * (i + 1) / m]; put([[x, 0, z(x) + a], [y, 0, z(y) + a], [y, 0, z(y) + a + b], [x, 0, z(x) + a + b]]); } }
  s.path(d, { fill: c(IRON), stroke: c(IRON), sw: .5 });
}
/** The outline round some points. */
function hull(pts) { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = l => { const o = []; for (const q of l) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (q[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (q[0] - o.at(-2)[0]) >= 0) o.pop(); o.push(q); } return o.slice(0, -1); }; return p.length < 3 ? [] : [...half(p), ...half([...p].reverse())]; }
/** How much of each light is left in sight by what was painted after it: `seen`, from 0 to 1. */
export function uncovered(s, lights) {
  for (const g of lights) g.left = g.points.filter(([x, y]) => x > -60 && x < s.width + 60 && y > -60 && y < s.height + 60); if (!lights.length) return; const deep = []; let off = 0;
  for (let i = Math.min(...lights.map(g => g.from)); i < s.out.length; i++) {
    const o = s.out[i]; if (o.startsWith('<g') && o.endsWith('</g>')) continue; if (o.startsWith('<g')) { const out = /display="none"|transform=/.test(o); deep.push(out); off += out; } else if (o === '</g>') off -= deep.pop() ?? 0; else if (!off && o.startsWith('<path') && !/fill="none"| opacity="0?\.[0-7]/.test(o)) {
      const list = lights.filter(g => g.from <= i && g.left.length); if (!list.length) continue; const loops = o.slice(9, o.indexOf('"', 9)).split('M').filter(Boolean).map(l => l.match(/-?[\d.]+/g).map(Number));
      for (const g of list) g.left = g.left.filter(([x, y]) => { let inside = false; for (const l of loops) for (let a = 0, b = l.length - 2; a < l.length; b = a, a += 2) if (l[a + 1] > y !== l[b + 1] > y && x < (l[b] - l[a]) * (y - l[a + 1]) / (l[b + 1] - l[a + 1]) + l[a]) inside = !inside; return !inside; });
    }
  }
  for (const g of lights) g.seen = +(g.left.length / g.points.length).toFixed(2);
}
/** Where the game has the stream. */
const STREAM = [79, 87, 88, 89, 90, 91];
const flowing = (x, y) => ground(x, y) < WATER;

/** What climbs on a house. */
const OVER = {
  jones: () => m => { const r = dice(93); m.detail('N0', [-4.4, 1.2, -1, 3.4], (p, v) => { const l = [[-3.9, 0], [-3.7, 1.4], [-3.3, 2.2], [-2.6, 2.62], [-1.9, 2.5], [-1.4, 2.8]]; p.lines([l], { stroke: v.c('#5d4630'), sw: Math.max(1.6, v.k * .05) }); const near = r => { const i = Math.min(l.length - 2, Math.floor(r() * 5)), t = r(), a = r() * 6.28, q = r() * .3; return [l[i][0] + (l[i + 1][0] - l[i][0]) * t + Math.cos(a) * q, l[i][1] + .1 + (l[i + 1][1] - l[i][1]) * t + Math.sin(a) * q]; }; foliage(p, near, 420, '#5d7a3e', r, { size: Math.max(.08, 3 / v.k), v: v.c }); p.polys(Array.from({ length: 34 }, () => ring(...near(r), .06, .055, 8)), { fill: v.c('#d86a7c'), stroke: v.ink, sw: .6 }); }); },
};

/** The gates of the game that one sees, and how people stand, where the free places do not do. */
const GATES = { 51: [19], 52: [73, 75], 60: [73, 74], 63: [45], 81: [75], 93: [19] };
/** Who else passes here, by the programs of the game: Basil between his house, the station and the old mill, the Major between the Joneses' and the lane,
 *  the two policemen when they leave their gates. */
const GUESTS = { 51: ['basil', 'major'], 52: ['major'], 76: ['twelve'], 77: ['twelve'], 78: ['twelve'], 88: ['twelve'], 89: ['twelve'], 92: ['basil', 'major'], 93: ['major', 'eleven'] };
/** Where people stand better for the eye than in the places the model gives them: how far across the picture, how far away, and if they look to the left. At the two gates everybody is on the pavement, before the wall, where the policeman of the gate can see them and be seen. */
const STAND = { 51: { basil: [490, 8], major: [985, 6.2], tricia: [985, 5.4] }, 52: { tricia: [560, 6.4] }, 62: { holmes: [770, 6.1, true], watson: [930, 6.9, true], lestrade: [300, 6.4], straker: [150, 7] }, 76: { twelve: [1090, 5.4, true] }, 77: { twelve: [590, 5.7] }, 78: { twelve: [560, 6] }, 81: { holmes: [592, 6.9], lestrade: [470, 6.5] }, 88: { twelve: [800, 6.55, true], holmes: [470, 4.8], watson: [320, 5.5], lestrade: [985, 4.35, true], straker: [150, 5] }, 89: { holmes: [1120, 4.9], watson: [1000, 4.7], lestrade: [1470, 6.4], straker: [860, 4.3], twelve: [660, 4.2] }, 92: { holmes: [830, 5.9, false], watson: [670, 6.6], lestrade: [1400, 6.1], straker: [505, 6], basil: [330, 7], tricia: [1010, 5.1, true] }, 93: { major: [640, 6.6], eleven: [462, 6.4], tricia: [250, 6] } };
/** The gardener, who goes round the garden all day: the same measures. */
const AT_WORK = { 63: [994, 7.4], 76: [200, 4.9], 77: [1455, 4.7], 78: [1435, 4.7], 79: [545, 5], 80: [480, 4.8], 81: [382, 5.8], 82: [478, 4.6], 83: [584, 5.8], 84: [372, 4.6], 85: [531, 5], 86: [485, 4.6], 87: [644, 3.6], 88: [580, 7.6], 89: [1330, 6.9], 90: [659, 5], 91: [226, 4.3] };
/** Where everybody stands in a place outside, by name: [x, y, turned to the left]. */
export function whereabouts(id, s = new Scene({ camera: eye(id) })) {
  // The place on the ground at some width of the picture, so far away.
  const S = slots(id), at = i => S[i].at, { at: [x, y], f, cx } = s.camera, spot = ([px, d, ...left]) => { const u = (px - cx) / f * d; return [x + u * s.cos + d * s.sin, y - u * s.sin + d * s.cos, ...left]; };
  return { holmes: at(0), watson: at(1), lestrade: at(2), straker: at(3), ...Object.fromEntries((GUESTS[id] ?? []).map((who, i) => [who, at(4 + i)])), ...(POSTS[11].room === id && { eleven: POSTS[11].at, major: [POSTS[11].at[0] - BLOW * s.cos, POSTS[11].at[1] + BLOW * s.sin, false] }), ...(POSTS[12].room === id && { twelve: POSTS[12].at }), ...Object.fromEntries(Object.entries({ ...STAND[id], ...(AT_WORK[id] && { gardener: AT_WORK[id] }) }).map(([who, q]) => [who, spot(q)])) };
}
export function outdoors(id, title) {
  return light => { const night = light === 'night', s = new Scene({ camera: eye(id), seed: id, cull: true }), C = new Country(watch(s), { night, gates: GATES[id] }); C.all(); if (id === 88) C.body(); C.people(id).paint().beside(id).light(); return s.svg(title); };
}
/** What one sees through a window: the same country, without its people. */
OUTSIDE.draw = (s, { night, house }) => { const keep = s.glows; new Country(s, { night, bare: true, home: house }).all().paint(); s.glows = keep; };
export { Country };
