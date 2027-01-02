// The rooms built from a plan, those of Leatherhead and of Portman Street (area/plans.mjs): walls, doors, windows and
// chimney breasts are where the model has them. What a room looks like is in LOOKS and what stands
// in it in DRESS, by its number: the modules of the three houses fill them. Through an open door
// one sees the next room, through a window the country, from the same eye.
import { HOUSES, eye } from '../area/plans.mjs';
import { person, shots } from './cast.mjs';
import { flight } from './furniture.mjs';
import { INK, PALMETTE, Scene, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';
import { NOW, SUN, at as hours, hue, indoors, outdoors, turned } from './light.mjs';
import { OVER, Pile, build } from './pile.mjs';
import { away, spots, watch } from './spots.mjs';

export const LOOKS = {}, DRESS = {}, PEOPLE = {}, OUTSIDE = { draw: null, of: {} }; // What is out of the windows: the country, or what a house has of its own.
/** Where they stand in a room, in the plan of its house: Holmes, whoever he is today, Watson, Lestrade, Straker
 *  and, where the game brings them, others: { who, at, dress }. */
export const stand = (id, holmes, watson, lestrade, straker, ...others) => { PEOPLE[id] = [...[0, 1, 100].map(who => ({ who, at: holmes })), { who: 3, at: watson }, { who: 2, at: lestrade }, ...(straker ? [{ who: 4, at: straker }] : []), ...others.flatMap(q => q.who === 13 ? [q, { ...q, who: 95 }] : [q])]; };
/** Who falls and who has fired in the rooms where a game can end with a shot (cast.mjs). */
export const ENDS = {};
/** What everybody looks at in a room, instead of at each other: what lies there. */
export const TOWARDS = {};
/** The stairs that the game knows, by room: they have no name in the drawing. */
const STAIRS = { 41: 20, 43: 20, 56: 20, 61: 20, 96: 20, 100: 20, 64: 44, 69: 44 };

// ------------------------------------------------------------------ the plan
export function whereIs(id) {
  for (const [house, h] of Object.entries(HOUSES)) for (const [n, f] of h.floors.entries()) for (const room of f.rooms) if (room.id === id || room.well && id === `${house}-well`) return { house, H: h, n, f, room };
  throw Error(`room ${id} is in no house`);
}
/** The walls of a room as seen from inside it, clockwise: each with the way it faces. */
export function wallsOf(room) {
  const { rects } = room, cuts = i => [...new Set(rects.flatMap(q => [q[i], q[i + 2]]))].sort((a, b) => a - b), xs = cuts(0), ys = cuts(1), mid = (l, i) => (l[i] + l[i + 1]) / 2;
  const on = (i, j) => i >= 0 && j >= 0 && i < xs.length - 1 && j < ys.length - 1 && rects.some(([a, b, c, d]) => mid(xs, i) > a && mid(xs, i) < c && mid(ys, j) > b && mid(ys, j) < d), out = [];
  const run = (n, m, cell, edge) => { for (let i = 0; i < n; i++) { let last = null; for (let j = 0; j < m; j++) { const e = cell(i, j) ? edge(i, j) : null; if (e && last && last.at === e.at) last.hi = e.hi; else if (e) out.push(e); last = e ? last && last.at === e.at ? last : e : null; } } };
  const X = xs.length - 1, Y = ys.length - 1;
  run(Y, X, (j, i) => on(i, j) && !on(i, j + 1), (j, i) => ({ side: 'N', at: ys[j + 1], lo: xs[i], hi: xs[i + 1] })); run(Y, X, (j, i) => on(i, j) && !on(i, j - 1), (j, i) => ({ side: 'S', at: ys[j], lo: xs[i], hi: xs[i + 1] }));
  run(X, Y, (i, j) => on(i, j) && !on(i + 1, j), (i, j) => ({ side: 'E', at: xs[i + 1], lo: ys[j], hi: ys[j + 1] })); run(X, Y, (i, j) => on(i, j) && !on(i - 1, j), (i, j) => ({ side: 'W', at: xs[i], lo: ys[j], hi: ys[j + 1] }));
  return out.map(w => { const { side, at, lo, hi } = w, flat = side === 'N' || side === 'S', from = side === 'N' || side === 'W' ? lo : hi, to = from === lo ? hi : lo, p = c => flat ? [c, at] : [at, c]; return { ...w, flat, from, len: hi - lo, a: p(from), b: p(to), t: c => Math.abs(c - from), n: { N: [0, -1], S: [0, 1], E: [-1, 0], W: [1, 0] }[side] }; });
}
/** The camera of the world seen in the plan of a house, over one of its floors; and back. */
const localCamera = (house, base, c) => { const { at: [x, y], turn } = HOUSES[house], a = turn * Math.PI / 180, dx = c.at[0] - x, dy = c.at[1] - y; return { ...c, at: [dx * Math.cos(a) + dy * Math.sin(a), dy * Math.cos(a) - dx * Math.sin(a), c.at[2] - base], yaw: c.yaw + turn }; };
export const worldCamera = (house, base, c) => { const { at: [x, y], turn } = HOUSES[house], a = turn * Math.PI / 180, [p, q, z] = c.at; return { ...c, at: [x + p * Math.cos(a) - q * Math.sin(a), y + p * Math.sin(a) + q * Math.cos(a), z + base], yaw: c.yaw - turn }; };

// ------------------------------------------------------------------ papers
const LEAF = [trace('M.5 .08 C.34 .2 .3 .5 .5 .9 C.7 .5 .66 .2 .5 .08Z', 5), trace('M.44 .2 C.26 .2 .12 .34 .1 .56 C.26 .52 .38 .42 .44 .2Z', 5), trace('M.56 .2 C.74 .2 .88 .34 .9 .56 C.74 .52 .62 .42 .56 .2Z', 5)];
const ROSE = [ring(.5, .56, .17, .17, 9), ring(.32, .44, .09, .07, 7), ring(.68, .44, .09, .07, 7), trace('M.5 .4 C.46 .28 .5 .16 .44 .04 L.5 .04 C.56 .16 .53 .28 .54 .4Z', 4), trace('M.5 .22 C.4 .28 .3 .22 .26 .12 C.38 .08 .46 .12 .5 .22Z', 4)];
/** An open flower with its two leaves. */
const POSY = [...Array.from({ length: 5 }, (_, i) => { const a = (90 + i * 72) * Math.PI / 180; return ring(.5 + Math.cos(a) * .15, .64 + Math.sin(a) * .15, .105, .105, 9); }), trace('M.5 .52 C.45 .36 .52 .2 .46 .04 L.51 .04 C.57 .2 .52 .36 .54 .52Z', 4), trace('M.5 .24 C.42 .38 .28 .4 .18 .34 C.24 .2 .38 .16 .5 .24Z', 4), trace('M.52 .18 C.6 .32 .74 .32 .84 .26 C.78 .12 .62 .08 .52 .18Z', 4), ring(.5, .64, .075, .075, 9)];
const URN = [trace('M.5 .06 C.3 .1 .34 .24 .44 .3 C.2 .38 .2 .66 .5 .94 C.8 .66 .8 .38 .56 .3 C.66 .24 .7 .1 .5 .06Z', 5), trace('M.18 .2 C.04 .3 .04 .5 .18 .62 C.12 .48 .14 .34 .18 .2Z', 4), trace('M.82 .2 C.96 .3 .96 .5 .82 .62 C.88 .48 .86 .34 .82 .2Z', 4)];
const PEACOCK = [trace('M.5 .02 C.2 .2 .16 .62 .5 .96 C.84 .62 .8 .2 .5 .02Z', 6)], STAR = [Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, q = i % 2 ? .1 : .3; return [.5 + Math.cos(a) * q, .5 + Math.sin(a) * q]; })];
export const MOTIFS = { palmette: PALMETTE, leaf: LEAF, rose: ROSE, posy: POSY, urn: URN, peacock: PEACOCK, star: STAR };

/** Papers, dado, frieze and cornice over a stretch of wall. `tone`: how dark this side is. */
export function hangings(p, a, w, H, look, tone = 0, r = () => .5) {
  const c = q => tone ? dark(q, tone) : q, { paper, ink, motif, size = .42, dado, frieze, cornice = .2, skirting = .18, wood = '#5e3a26' } = look, low = dado?.h ?? 0, high = H - (cornice ? cornice : 0) - (frieze?.h ?? 0), body = box2(a, low, w, high - low);
  p.rect(a, 0, w, H, { fill: c(paper), stroke: INK, sw: 1 });
  if (motif === 'stripe') { const l = []; for (let x = a + size / 2; x < a + w; x += size) l.push(box2(x, low, Math.min(size / 2, a + w - x), high - low)); p.polys(l, { fill: c(ink) }); p.lines(l.map(q => [q[0], q[3]]), { sw: .5, op: .4 }); }
  else if (motif === 'tile') { const l = []; for (let z = low; z < high; z += size) l.push([[a, z], [a + w, z]]); for (let x = a; x < a + w; x += size) l.push([[x, low], [x, high]]); p.lines(l, { sw: .7, op: .45, stroke: ink ?? INK }); }
  else if (motif === 'wash') { const l = []; for (let i = 0; i < w * 5; i++) { const x = a + r() * w, z = low + r() * (high - low), k = .08 + r() * .24; if (x + k < a + w) l.push([[x, z], [x + k, z + (r() - .5) * .03]]); } p.lines(l, { sw: .7, op: .3 }); }
  else if (motif) p.paper(body, MOTIFS[motif], { size, half: motif !== 'peacock' || true, fill: c(ink), stroke: dark(c(ink), .35), sw: .5 });
  if (tone > .07) p.hatch(body, { angle: 90, gap: .06, op: .22 });
  if (dado) { const { h, kind = 'panel', color } = dado, k = c(color), wd = c(dado.wood ?? wood);
    if (kind === 'panel') p.dado(a, w, h, k, wd, { panel: dado.step ?? .6, skirting }); else {
      p.rect(a, 0, w, h, { fill: k, stroke: INK, sw: .8 }); const l = [];
      if (kind === 'board') for (let x = a + .11; x < a + w; x += .11) l.push([[x, skirting], [x, h - .05]]); if (kind === 'tile') { for (let z = skirting; z < h; z += .15) l.push([[a, z], [a + w, z]]); for (let x = a; x < a + w; x += .15) l.push([[x, skirting], [x, h]]); } p.lines(l, { sw: .7, op: .5 });
      if (kind === 'relief') p.paper(box2(a, skirting, w, h - skirting - .05), URN, { size: .3, fill: dark(k, .16), stroke: dark(k, .4), sw: .5 });
      p.rect(a, 0, w, skirting, { fill: wd, stroke: INK, sw: .9 }).lines([[[a, skirting * .75], [a + w, skirting * .75]]], { op: .6 }).rect(a, h - .05, w, .07, { fill: pale(wd, .14), stroke: INK, sw: .9 }); } }
  else if (skirting) p.rect(a, 0, w, skirting, { fill: c(wood), stroke: INK, sw: .9 }).lines([[[a, skirting * .75], [a + w, skirting * .75]]], { op: .6 });
  if (frieze) { p.rect(a, high, w, frieze.h, { fill: c(frieze.color), stroke: INK, sw: .8 }); if (frieze.motif) p.paper(box2(a, high + .02, w, frieze.h - .03), MOTIFS[frieze.motif], { size: frieze.h * .9, half: false, fill: c(frieze.ink), stroke: dark(c(frieze.ink), .3), sw: .4 }); p.rect(a, high - .045, w, .05, { fill: c(pale(wood, .1)), stroke: INK, sw: .8 }); }
  if (cornice) { const k = c(look.plaster ?? '#efdfba'); p.rect(a, H - cornice, w, cornice, { fill: k, stroke: INK, sw: 1 }).lines([.25, .5, .75].map(q => [[a, H - cornice * q], [a + w, H - cornice * q]]), { op: .55 }); if (look.dentils) { const l = []; for (let x = a; x < a + w - .05; x += .11) l.push(box2(x, H - cornice * .8, .06, cornice * .3)); p.polys(l, { fill: dark(k, .3), stroke: INK, sw: .5 }); } }
}

// ------------------------------------------------------------------ a room
export class Interior {
  constructor(s, id, { night = false, main = true, from = null } = {}) {
    const w = whereIs(id); Object.assign(this, { s, id, night, main, from, ...w, r: s.random, glows: [], panes: [], rays: [], shadows: [], hung: [], rugs: [], breasts: [], pile: new Pile(s, `room ${id}`) });
    this.look = LOOKS[id] ?? LOOKS[w.house]; this.high = w.room.h ?? w.f.h; this.walls = wallsOf(w.room); this.base = w.H.z + w.f.z; this.key = w.room.well ? 'well' : w.room.id;
    const top = w.house === 'brown' ? 2.3 : 2; for (const q of this.walls) { q.plane = s.plane([...q.a, 0], [q.b[0] - q.a[0], q.b[1] - q.a[1], 0]); q.H = this.high;
      const mine = l => (l ?? []).filter(o => q.flat ? Math.abs(o.y - q.at) < 1e-6 && o.x > q.lo && o.x < q.hi : Math.abs(o.x - q.at) < 1e-6 && o.y > q.lo && o.y < q.hi).map(o => ({ ...o, c: q.t(q.flat ? o.x : o.y) }));
      q.doors = mine(w.f.doors).filter(o => o.ids.includes(this.key)).map(o => ({ ...o, w: o.w ?? .9, h: o.top ?? top })); q.windows = mine(w.f.windows).map(o => ({ ...o, h: o.top - o.sill })); }
  }
  wall(side, near) { const l = this.walls.filter(w => w.side === side); return near === undefined || l.length === 1 ? l[0] : l.find(w => near >= w.lo && near <= w.hi) ?? l[0]; }
  /** Draws flat things on a wall, over its paper: `draw(plane, t)`, where t gives the distance along the wall of a point of the plan. */
  hang(side, near, draw) { this.hung.push([this.wall(side, near), draw]); return this; }
  /** Something flat on the floor, under everything. */
  rug(draw) { this.rugs.push(draw); return this; }
  /** A thing that stands in the room. The outline is measured from its own origin; its front looks to -y when turn is 0. `object` is what the
   * game can take away, `thing` what it knows and leaves there. */
  put(name, [x, y, z = 0], turn, outline, h, make, { object, thing, shade = z < .02 ? .38 : 0, spread = .04 } = {}) {
    const a = turn * Math.PI / 180, c = Math.cos(a), q = Math.sin(a), out = ([u, v]) => [x + u * c - v * q, y + u * q + v * c], f = typeof outline[0] === 'number' ? box2(outline[0], outline[1], outline[2] - outline[0], outline[3] - outline[1]) : outline, zs = Array.isArray(h) ? h : [0, h], own = draw => object ? this.s.group({ 'data-object': object }, draw) : thing ? this.s.group({ 'data-thing': thing }, draw) : draw();
    if (shade) { const m = f.reduce((s, p) => [s[0] + p[0] / f.length, s[1] + p[1] / f.length], [0, 0]); this.shadows.push(() => own(() => this.s.poly(f.map(p => { const l = Math.hypot(p[0] - m[0], p[1] - m[1]) || 1, k = 1 + spread / l; return [...out([m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k]), .004]; }), { fill: '#100a0c', op: shade }))); }
    this.pile.add(f.map(out), zs.map(v => v + z), () => { own(() => build(this.s, [x, y, z], turn, name, p => make(p, this))); this.halos(); }, name); return this;
  }
  /** A light: remembered where it falls on the screen, in the measures of the moment. */
  glow(kind, p, reach) { if (NOW.gloom) return this; const [x, y] = this.s.camera.at, deep = kind === 'fire' || kind === 'embers'; this.glows.push({ kind, at: this.s.project(p), k: this.s.scale(p), reach, fresh: !deep || p[1] - y > .45 * Math.abs(p[0] - x) }); return this; } // A fire shines at who can look into its grate.
  /** What shines around a flame: painted with the thing itself, so that who stands in front hides it. */
  halos() { const { s, night } = this; for (const g of this.glows) if (g.fresh) { g.fresh = false; const hot = g.kind === 'fire' || g.kind === 'embers'; if (g.kind === 'moon' || !night && g.kind !== 'fire' && g.kind !== 'oil') continue; const q = g.k * (night ? { lamp: .34, hanging: .4, candle: .16, oil: .24, fire: .42, embers: .25 }[g.kind] : g.kind === 'oil' ? .24 : .4); s.pool(g.at, q, q * .85, hot ? '#ff7a2a' : '#ffe7a8', night ? g.kind === 'candle' ? .8 : .6 : .5); } }

  // -- the shell
  floors() {
    const { s, look, room, r } = this, f = s.floor(), kind = look.floor ?? 'boards', c = look.ground ?? '#7a4a2c';
    for (const [x0, y0, x1, y1] of room.rects) { f.rect(x0, y0, x1 - x0, y1 - y0, { fill: c, stroke: INK, sw: .8 }); const lines = [], tints = [];
      if (kind === 'boards') { const w = look.board ?? .17, X = look.across; const [u0, u1, v0, v1] = X ? [y0, y1, x0, x1] : [x0, x1, y0, y1], put = (a, b, w, h) => X ? box2(b, a, h, w) : box2(a, b, w, h); for (let u = u0, i = 0; u < u1 - .01; u += w, i++) { const k = Math.min(w, u1 - u); f.poly(put(u, v0, k, v1 - v0), { fill: mix(c, i % 2 ? '#2a130c' : '#c98a55', r() * .2), stroke: INK, sw: .8 }); const j = v0 + r() * (v1 - v0); lines.push(X ? [[j, u], [j, u + k]] : [[u, j], [u + k, j]]); } }
      if (kind === 'flags') { const h = .62; for (let y = y1, n = 0; y > y0; y -= h, n++) { lines.push([[x0, y], [x1, y]]); for (let x = x0 + (n % 2 ? .3 : .75); x < x1; x += .9) { lines.push([[x, y], [x, Math.max(y0, y - h)]]); if (r() < .3 && y - h > y0) tints.push(box2(x, y - h, Math.min(.9, x1 - x), h)); } } }
      if (kind === 'bricks') { const h = .11; for (let y = y0, n = 0; y < y1; y += h, n++) { lines.push([[x0, y], [x1, y]]); for (let x = x0 + (n % 2) * .115; x < x1; x += .23) { lines.push([[x, y], [x, Math.min(y1, y + h)]]); if (r() < .16) tints.push(box2(x, y, Math.min(.23, x1 - x), Math.min(h, y1 - y))); } } }
      if (kind === 'tiles') { const h = look.tile ?? .3, two = [], small = []; for (let y = y0, n = 0; y < y1 - .01; y += h, n++) for (let x = x0, m = 0; x < x1 - .01; x += h, m++) { const w = Math.min(h, x1 - x), d = Math.min(h, y1 - y); if ((n + m) % 2) two.push(box2(x, y, w, d)); if (w === h && d === h) small.push([[x, y - h * .16], [x + h * .16, y], [x, y + h * .16], [x - h * .16, y]].map(([p, q]) => [Math.max(x0, p), Math.max(y0, q)])); } f.polys(two, { fill: look.ground2 ?? '#c9a25a', stroke: INK, sw: .5 }); f.polys(small, { fill: look.ground3 ?? '#26334f', stroke: INK, sw: .4 }); }
      if (kind === 'carpet') { f.rect(x0 + .02, y0 + .02, x1 - x0 - .04, y1 - y0 - .04, { fill: c }); f.paper(box2(x0, y0, x1 - x0, y1 - y0), MOTIFS[look.weave ?? 'star'], { size: look.weft ?? .36, fill: look.ground2 ?? dark(c, .3), sw: .4 }); }
      if (tints.length) f.polys(tints, { fill: look.ground2 ?? '#3a2a20', op: .25 }); if (lines.length) f.lines(lines, { sw: .8, op: .7 }); }
  }
  ceilings() {
    const { s, look, room } = this, c = look.ceiling ?? '#e9dcb8', z = this.high; if (this.from === 'above') return; const hole = !room.well && this.n === 0 && this.H.stairs[0]?.ids[0] === this.id && this.H.floors[1].rooms.find(q => q.well);
    for (const q of room.rects) for (const [x0, y0, x1, y1] of hole ? minus(q, hole.rects[0]) : [q]) { s.poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], { fill: c, stroke: c, sw: .8 }); s.plane([0, 0, z], [1, 0, 0], [0, 1, 0]).hatch(box2(x0, y0, x1 - x0, y1 - y0), { angle: 0, gap: .12, op: .16 }); }
    if (hole) this.stairhead(hole.rects[0], z, this.H.floors[1].z);
  }
  /** The hole over a staircase, from under it: the thickness of the floor, then the walls of the floor above. */
  stairhead([x0, y0, x1, y1], z, h) {
    const { s, night } = this, hole = s.cut([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], true); if (hole.length < 3) return;
    s.clip2(hole, () => { s.frame([0, 0, h], 0, () => { const v = new Interior(s, `${this.house}-well`, { night, main: false, from: 'below' }); v.paint(); this.glows.push(...v.glows.filter(g => within(g.at, hole)).map(g => ({ ...g, far: true }))); /* The others are over the ceiling. */ this.panes.push(...v.panes); }); this.slab([x0, y0, x1, y1], z, h); s.line([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]], { sw: 2.4 }); const mine = this.pile; this.pile = new Pile(s, 'stairs'); this.stairs(true); this.pile.paint(); this.pile = mine; });
  }
  slab([x0, y0, x1, y1], z, h) { const { s, look } = this, [x, y] = s.camera.at, side = (a, b, on) => { if (on) s.poly([[...a, z], [...b, z], [...b, h], [...a, h]], { fill: dark(look.trim ?? look.wood ?? '#6b4a30', .1), stroke: INK, sw: 1 }).line([[...a, (z + h) / 2], [...b, (z + h) / 2]], { sw: .8, op: .5 }); }; side([x0, y0], [x1, y0], y > y0); side([x0, y1], [x1, y1], y < y1); side([x0, y0], [x0, y1], x > x0); side([x1, y0], [x1, y1], x < x1); }
  /** The same hole from above: the hall at the bottom, the walls, and the stairs that come up. */
  shaft() {
    const { s, night, H } = this, h = this.f.z, lower = H.floors[0]; if (this.from === 'below') return;
    s.frame([0, 0, -h], 0, () => { const v = new Interior(s, H.stairs[0].ids[0], { night, main: false, from: 'above' }); v.steps = false; v.paint(); this.glows.push(...v.glows.map(g => ({ ...g, far: true }))); }); this.slab(this.room.rects[0], (lower.rooms.find(q => q.id === H.stairs[0].ids[0]).h ?? lower.h) - h, 0);
    this.ceilings(); for (const w of this.walls) if (this.faces(w)) this.paintWall(w);
    s.frame([0, 0, -h], 0, () => { const v = new Interior(s, H.stairs[0].ids[0], { night, main: false, from: 'above' }); v.stairs(); v.pile.paint(); });
  }
  /** The stairs: under the ceiling, or `whole` as they show through the hole. */
  stairs(whole) { const f = this.H.stairs[0]; if (this.n !== 0 || f?.ids[0] !== this.id) return; flight(this, f, LOOKS[this.id]?.stairs ?? {}); if (!whole && this.from !== 'above') { const p = this.pile.parts.at(-1), { draw } = p; p.draw = s => s.under(this.high, () => draw(s)); } }
  tone(w) { const c = this.s.camera, a = c.yaw * Math.PI / 180, k = Math.abs(w.n[0] * Math.sin(a) + w.n[1] * Math.cos(a)); return .02 + .15 * (1 - k); }
  paintWall(w) {
    const { s, look } = this, p = w.plane, tone = this.tone(w); w.look = look.sides?.[w.side] ?? look; hangings(p, 0, w.len, w.H, w.look, tone, this.r); look.over?.(p, w, this);
    for (const [q, draw] of this.hung) if (q === w) draw(p.shift(0, 0, .02), w.t, w); this.lowSun(p, w);
    for (const o of w.windows) this.window(p, w, o); for (const d of w.doors) this.door(p, w, d);
  }
  /** What is beyond an opening, seen from the same eye. */
  through(p, a, b, w, h, d, t = this.H.thick ?? .16) {
    const { s, night } = this, hole = this.opening(p, a, b, w, h); if (!hole) return; s.clip2(hole, () => {
      const other = d?.ids.find(q => q !== this.key); if (other === undefined || other !== 'well' && !this.f.rooms.some(q => q.id === other)) this.outside(); else if (this.room.well && this.from !== 'below') { const v = new Interior(s, other, { night, main: false, from: d }); v.across = p; v.paint(); /* The landing on the other side of the stairs. */ } else if (this.main || other === 'well' || this.from === 'below') { const v = new Interior(s, other === 'well' ? `${this.house}-well` : other, { night, main: false, from: d }); v.paint(); if (d.open) this.glows.push(...v.glows.map(g => ({ ...g, far: true }))); } else s.poly2([[-9e3, -9e3], [9e3, -9e3], [9e3, 9e3], [-9e3, 9e3]], { fill: '#1a1210' });
      // The thickness of the wall.
      const c = this.look.trim ?? this.look.wood ?? '#6b4a30', q = (u, z, o) => p.at(u, z, -o); s.poly([q(a, b, 0), q(a, b + h, 0), q(a, b + h, t), q(a, b, t)], { fill: dark(c, .3), stroke: INK, sw: .9 }).poly([q(a + w, b, 0), q(a + w, b + h, 0), q(a + w, b + h, t), q(a + w, b, t)], { fill: dark(c, .14), stroke: INK, sw: .9 }).poly([q(a, b + h, 0), q(a + w, b + h, 0), q(a + w, b + h, t), q(a, b + h, t)], { fill: dark(c, .42), stroke: INK, sw: .9 }); if (b < .01) s.poly([q(a, .003, 0), q(a + w, .003, 0), q(a + w, .003, t), q(a, .003, t)], { fill: dark(c, .2), stroke: INK, sw: .9 });
    });
  }
  /** An opening of a wall on the screen, or nothing when it is behind the eye or out of the picture. */
  opening(p, a, b, w, h) { const l = this.s.cut(box2(a, b, w, h).map(q => p.at(...q)), true); return l.length > 2 && this.s.shows(l) ? l : null; }
  /** What is out of the house, as far as the picture goes. A street gives back its lit windows. */
  outside() {
    const { s } = this, c = s.camera; s.poly2([[-60, -60], [s.width + 60, -60], [s.width + 60, s.height + 60], [-60, s.height + 60]], { fill: hue('#dcdcc6', '#1b2a66') });
    const draw = OUTSIDE.of[this.house] ?? OUTSIDE.draw; if (draw) { s.look(worldCamera(this.house, this.base, c)); try { return outdoors(() => draw(s, { night: this.night || Boolean(NOW.gloom), house: this.house })); } finally { s.look(c); } }
  }
  door(p, w, d) {
    const { s, look } = this, a = d.c - d.w / 2, own = look.doors?.[d.gate] ?? {}, wood = own.wood ?? look.wood ?? '#6b3f28', frame = own.frame ?? look.frame ?? .11, opt = { frame, knob: own.knob ?? 'right', ...(own.panels ? { panels: own.panels, split: own.split ?? false } : {}) };
    if (d.open) { const c = look.trim ?? wood; p.rect(a - frame, 0, w.len < a + d.w + frame ? w.len - a + frame : d.w + 2 * frame, d.h + frame, { fill: c, stroke: INK, sw: 1.1 }); this.through(p, a, 0, d.w, d.h, d); p.lines([[[a - frame * .5, 0], [a - frame * .5, d.h + frame * .5], [a + d.w + frame * .5, d.h + frame * .5], [a + d.w + frame * .5, 0]]], { op: .6 }); return; }
    const shut = () => own.draw ? own.draw(p, a, d.w, d.h, this) : p.door(a, 0, d.w, d.h, wood, opt), ajar = () => { if (own.draw) own.draw(p, a, d.w, d.h, this, () => this.through(p, a, 0, d.w, d.h, d)); else p.door(a, 0, d.w, d.h, wood, { ...opt, open: () => this.through(p, a, 0, d.w, d.h, d) }); };
    if (!this.main) { if (d === this.from || d.gate === this.from?.gate) p.rect(a, 0, d.w, d.h, { fill: '#140e0c' }); else shut(); return; }
    if (d.gate === undefined) { shut(); return; } s.group({ 'data-gate': d.gate, 'data-state': 'closed' }, shut); s.group({ 'data-gate': d.gate, 'data-state': 'open', display: 'none' }, ajar);
  }
  window(p, w, o) {
    const { s, look, night } = this, a = o.c - o.w / 2, b = o.sill, T = .24, c = NOW.key === 'night' ? dark(look.sash ?? '#efe6cb', .1) : look.sash ?? '#efe6cb', trim = look.trim ?? look.wood ?? '#6b4a30', f = .1; if (s.camera.at && !this.faces(w)) return;
    p.rect(a - f, b - .02, o.w + 2 * f, o.h + f + .02, { fill: trim, stroke: INK, sw: 1.1 }).lines([[[a - f * .5, b], [a - f * .5, b + o.h + f * .5], [a + o.w + f * .5, b + o.h + f * .5], [a + o.w + f * .5, b]]], { op: .5 });
    const hole = this.opening(p, a, b, o.w, o.h); if (!hole) return; s.clip2(hole, () => { const shining = this.outside();
      // The lamps of the room do not light what is out there: behind open curtains it is as dark as the night, but for the windows across the street.
      if (named(o) && NOW.key === 'night' && !NOW.gloom) { s.poly2(hole, { fill: '#5566a6', style: 'mix-blend-mode:multiply' }); for (const g of shining ?? []) s.pool(g.at, g.k * g.w * 1.5, g.k * g.h * 1.25, '#ffc870', 1, { hold: .1 }); }
      const g = p.shift(0, 0, -T), m = Math.max(1, Math.round(o.w / .75)), bars = look.lattice ? [] : null, q = (u, z, k) => p.at(u, z, -k); const sheen = (z0, z1) => { if (NOW.key !== 'night') g.polys(Array.from({ length: m }, (_, i) => { const x = a + o.w * i / m, k = o.w / m, z = u => b + o.h * (z0 + (z1 - z0) * u); return [[x + k * .15, z(.2)], [x + k * .45, z(.2)], [x + k * .85, z(.85)], [x + k * .55, z(.85)]]; }), { fill: '#fffdf0', op: .22 }); }; if (o.gate === undefined) sheen(0, 1);
      if (bars) { const l = [], u = .16; for (let k = -Math.ceil(o.h / u); k < Math.ceil(o.w / u); k++) for (const g2 of [1, -1]) { const pts = [[0, 0], [o.h * .62, o.h]].map(([x, z]) => [g2 > 0 ? a + k * u + x : a + o.w - k * u - x, b + z]); l.push(pts); } g.lines(l, { sw: 1.3, stroke: '#3a3630' }); }
      const wide = .055, stile = (x0, x1, z0, z1) => g.poly(box2(x0, z0, x1 - x0, z1 - z0), { fill: c, stroke: INK, sw: .9 }); for (let i = 1; i < m; i++) stile(a + o.w * i / m - wide, a + o.w * i / m + wide, b, b + o.h);
      // Shut, or with the lower sashes pushed up behind the upper ones.
      const glass = up => { const low = b + (up ? o.h * .46 : 0); if (o.gate !== undefined) sheen(up ? .46 : 0, 1); if (!look.lattice || o.h > 1.3) stile(a, a + o.w, b + o.h / 2 - (up ? .1 : .03), b + o.h / 2 + .03); if (up) stile(a, a + o.w, low, low + .07);
      if (!look.lattice) for (let i = 0; i < m; i++) { const x = a + o.w * i / m + (i ? wide : wide), k = o.w / m - 2 * wide; if (o.w / m > .62) stile(x + k / 2 - .012, x + k / 2 + .012, low, b + o.h); } }; if (o.gate === undefined) glass(false); else for (const state of ['closed', 'open']) s.group({ 'data-gate': o.gate, 'data-state': state, ...(state === 'open' ? { display: 'none' } : {}) }, () => glass(state === 'open'));
      for (const [x0, x1] of [[a, a + wide], [a + o.w - wide, a + o.w]]) stile(x0, x1, b, b + o.h); stile(a, a + o.w, b, b + .07); stile(a, a + o.w, b + o.h - .06, b + o.h);
      s.poly([q(a, b, 0), q(a, b + o.h, 0), q(a, b + o.h, T), q(a, b, T)], { fill: dark(trim, .2), stroke: INK, sw: .9 }).poly([q(a + o.w, b, 0), q(a + o.w, b + o.h, 0), q(a + o.w, b + o.h, T), q(a + o.w, b, T)], { fill: dark(trim, .1), stroke: INK, sw: .9 }).poly([q(a, b + o.h, 0), q(a + o.w, b + o.h, 0), q(a + o.w, b + o.h, T), q(a, b + o.h, T)], { fill: dark(trim, .35), stroke: INK, sw: .9 }).poly([q(a, b, 0), q(a + o.w, b, 0), q(a + o.w, b, T), q(a, b, T)], { fill: pale(trim, .16), stroke: INK, sw: .9 });
    });
    // The mouse finds the whole of a window that has a name, with its frame, and not only the sashes: this is not seen.
    if (o.gate !== undefined) { const l = s.cut([[a - f, b - .02], [a + o.w + f, b - .02], [a + o.w + f, b + o.h + f], [a - f, b + o.h + f]].map(q => p.at(...q)), true); if (l.length > 2) s.group({ 'data-thing': o.gate }, () => s.raw(`<path d="M${l.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="#000" fill-opacity="0"/>`)); }
    const e = [w.plane.at(a + o.w / 2, b + o.h / 2), w, o]; this.panes.push({ at: p.screen(a + o.w / 2, b + o.h / 2), k: s.scale(e[0]), w: o.w, h: o.h, sunny: this.sunny(w), covered: Boolean(this.look.curtain) && !named(o) });
  }
  faces(w) { const [x, y] = this.s.camera.at; return (x - w.a[0]) * w.n[0] + (y - w.a[1]) * w.n[1] > 0; }
  /** The sun in the plan of this house, and whether it comes in through a wall. */
  sun() { return turned(this.H.turn); }
  sunny(w) { const [x, y] = this.sun(); return -(x * w.n[0] + y * w.n[1]) > .12; }
  /** The panes that the sun draws on the floor, cut at the walls. */
  sunlight() {
    if (this.night || NOW.gloom || this.look.dim || SUN[2] < .3 && OUTSIDE.of[this.house]) return; const { s } = this, S = this.sun(), list = [], fall = q => [q[0] - S[0] * q[2] / S[2], q[1] - S[1] * q[2] / S[2]];
    for (const w of this.walls) if (this.sunny(w)) for (const o of w.windows) { const a = o.c - o.w / 2, m = Math.max(1, Math.round(o.w / .75)), n = 2, in_ = this.curtained(o) ? .18 : .05; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const x0 = a + o.w * i / m + (i ? .06 : in_), x1 = a + o.w * (i + 1) / m - (i === m - 1 ? in_ : .06), z0 = o.sill + o.h * j / n + .06, z1 = o.sill + o.h * (j + 1) / n - .05; let q = box2(x0, z0, x1 - x0, z1 - z0).map(p => fall(w.plane.at(p[0], p[1], -.24))); for (const t of this.room.rects) { const k = clip(q, t); if (k.length > 2) list.push(k); } } }
    const d = list.map(l => Scene.d(s.cut(l.map(p => [...p, .003]), true), true)).join(''); if (d) s.path(d, { fill: '#ffdf9a', op: .55, style: 'mix-blend-mode:screen', filter: s.soft(1.3) }).path(d, { fill: '#fff3cf', op: .5, style: 'mix-blend-mode:overlay', filter: s.soft(1.3) });
  }
  /** The sun at the horizon, at dawn and in the evening: through a window that looks at it, it reaches the wall across the room, and what stands there is before
   * it. Only where the country is open; in the streets the houses in front keep it out. */
  lowSun(p, w) {
    if (!this.main || SUN[2] > .3 || this.look.dim || OUTSIDE.of[this.house]) return; const S = this.sun(), down = S[0] * w.n[0] + S[1] * w.n[1]; if (down < .05) return; const { s } = this, list = [], inside = (x, y) => this.room.rects.some(q => x > q[0] - .02 && x < q[2] + .02 && y > q[1] - .02 && y < q[3] + .02) && !this.breasts.some(q => x > q[0] && x < q[2] && y > q[1] && y < q[3]);
    const fall = ([x, y, z]) => { const t = ((x - w.a[0]) * w.n[0] + (y - w.a[1]) * w.n[1]) / down, a = [x - S[0] * t, y - S[1] * t]; return { from: [x, y], to: a, u: ((a[0] - w.a[0]) * (w.b[0] - w.a[0]) + (a[1] - w.a[1]) * (w.b[1] - w.a[1])) / w.len, z: z - S[2] * t }; };
    for (const v of this.walls) if (v !== w && this.sunny(v)) for (const o of v.windows) { const a = o.c - o.w / 2, m = Math.max(1, Math.round(o.w / .75)), in_ = this.curtained(o) ? .2 : .05; for (let i = 0; i < m; i++) for (let j = 0; j < 2; j++) {
      const x0 = a + o.w * i / m + (i ? .06 : in_), x1 = a + o.w * (i + 1) / m - (i === m - 1 ? in_ : .06), q = box2(x0, o.sill + o.h * j / 2 + .06, x1 - x0, o.h / 2 - .11).map(c => fall(v.plane.at(c[0], c[1], -.24))), clear = q.every(({ from, to }) => [.15, .3, .5, .7, .85, .97].every(t => inside(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t)));
      if (clear) { const l = clip(q.map(c => [c.u, c.z]), [0, .02, w.len, w.H]); if (l.length > 2) list.push(l); } } }
    if (!list.length) return; const [c, op] = hours({ dawn: ['#ffc0a0', .5], evening: ['#ff9a4c', .62] }); p.polys(list, { fill: c, op, style: 'mix-blend-mode:screen', filter: s.soft(1.6) }); this.rays.push(...list.map(l => l.map(q => p.screen(...q))));
  }
  curtained(o) { return this.look.curtain && o.sill !== undefined && !this.look.curtain.not?.(o); }

  /** A room beyond an opening says which it is: its things are there or not by what the game says of that room. */
  paint() { if (this.main) return this.all(); this.s.group({ 'data-in': this.id }, () => this.all()); return this; }
  all() {
    const { s, room } = this; if (this.look.sheltered !== true) DRESS[this.key === 'well' ? `${this.house}-well` : this.id]?.(this);
    if (this.look.curtain) for (const w of this.walls) for (const o of w.windows) if (this.curtained(o)) drapes(this, w, o);
    if (room.well && this.from !== 'below') { this.shaft(); return this; }
    if (this.steps !== false && !room.well) this.stairs(); if (!room.well) { this.floors(); for (const g of this.rugs) g(s.floor(.002)); if (this.main) this.sunlight(); for (const g of this.shadows) g(); } this.ceilings();
    // The walls come first: what is built against them, or into them, goes over.
    const past = l => { if (!this.across) return true; const o = this.across.at(0, 0), n = this.across.at(0, 0, 1).map((v, i) => v - o[i]); return l.every(([x, y]) => (x - o[0]) * n[0] + (y - o[1]) * n[1] < .01); }, dressed = this.pile.parts.filter(q => past(q.foot)); this.pile.parts = []; for (const w of this.walls) if (this.faces(w) && past([w.a, w.b])) this.pile.add([w.a, w.b], [0, w.H], () => this.paintWall(w), `wall ${w.side}${w.at}`); this.pile.parts.push(...dressed);
    if (this.main && PEOPLE[this.id]) { const all = PEOPLE[this.id], across = q => { const [x, y] = s.view([...q.at, 0]); return x / y; }, middle = TOWARDS[this.id] ? across({ at: TOWARDS[this.id] }) : (across(all[0]) + across(all[3])) / 2; for (const q of all) this.pile.add(ring(...q.at, .24, .24, 8), [0, 1.9], () => person(s, q.dress ?? 'street', q.who, [...q.at, across(q) > middle], 0), 'person'); } // They look at each other, or at what lies there.
    if (this.main && ENDS[this.id]) for (const [foot, z, draw] of shots(s, ENDS[this.id])) this.pile.add(foot, z, draw, OVER);
    this.pile.paint(); if (this.main && s.named && PEOPLE[this.id]) this.beside(); return this;
  }
  /** Where Holmes goes to look at the things of this room: on its floor, off its walls. */
  beside() {
    const { rects } = this.room, inside = (x, y) => rects.some(q => x > q[0] - .01 && x < q[2] + .01 && y > q[1] - .01 && y < q[3] + .01), all = PEOPLE[this.id];
    spots(this.s, this.pile, { floor: (x, y) => inside(x, y) && this.walls.every(w => away([w.a, w.b], [x, y]) > .24) ? 0 : null, rooms: inside, start: all[0].at, people: all.slice(3).map(q => q.at), more: STAIRS[this.id] ? [{ id: STAIRS[this.id], ...this.down() ?? { part: 'stairs' } }] : [] });
  }
  /** From above the stairs are what one sees through the opening over them: the nearest one that is before us, and what is built there. He bends to look down. */
  down() {
    const { s } = this, all = this.f.doors.filter(d => d.ids.includes(this.id) && d.ids.includes('well')).flatMap(d => this.walls.filter(w => away([w.a, w.b], [d.x, d.y]) < .05).map(w => { const l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), u = [(w.b[0] - w.a[0]) / l, (w.b[1] - w.a[1]) / l], at = q => [d.x + u[0] * q * d.w / 2, d.y + u[1] * q * d.w / 2]; return { points: [-1, 1].flatMap(q => [[...at(q), .5], [...at(q), 1.1]]), depth: s.view([d.x, d.y, 0])[1], parts: [`wall ${w.side}${w.at}`, 'balusters'] }; }));
    return all.filter(q => q.depth > .3).sort((a, b) => a.depth - b.depth)[0] ?? null;
  }
  /** The light over everything: the sun and the sky through the windows, or lamps, candles and fires. */
  light() {
    const { s, night, look } = this, W = s.width; if (look.smoke) s.group({ filter: s.soft(24), op: night ? .3 : .42 }, () => { for (const [x, y, rx, ry, o] of look.smoke) s.raw(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${look.haze ?? '#cfc3a4'}" opacity="${o}"/>`); });
    const dusk = NOW.key === 'evening';
    if (NOW.gloom) s.light(null, () => { for (const q of this.panes) s.pool(q.at, q.k * (q.w * .8 + .6), q.k * (q.h * .8 + .5), '#39415f', q.covered ? .35 : .6); });
    else if (night) {
      const REACH = { oil: 2.6, lamp: 3.4, hanging: 4, candle: 2.2, fire: 2.8, moon: 1.5, embers: 1.6 }, TINT = { oil: '#ffc070', lamp: '#ffd890', hanging: '#ffdc9a', candle: '#ffcf8a', fire: '#ff9a4a', moon: '#7f9cf0', embers: '#ff7a3a' };
      // Two lights in one picture: with the lamps lit, and as the game has it when it says that it is dark.
      s.group({ 'data-dark': 'yes', display: 'none' }, () => s.light(dusk ? '#48395c' : '#1d2346', () => { if (dusk) this.sunset(.8); else for (const q of this.panes) s.pool(q.at, q.k * (q.w * .8 + .6), q.k * (q.h * .8 + .5), q.covered ? '#4a5a96' : '#6f86cc', .5); for (const g of this.glows) if (g.kind === 'fire' && !g.far) s.pool(g.at, g.k * .9, g.k * .6, '#a5502a', .7); }));
      s.group({ 'data-dark': 'no' }, () => s.light(dusk ? mix(look.dusk ?? '#36406f', '#a5838f', .6) : look.dusk ?? '#36406f', () => { if (dusk) this.sunset(1); for (const g of this.glows) { const q = (g.reach ?? REACH[g.kind]) * g.k * (g.far ? .7 : 1); s.pool(g.at, Math.min(1500, q), Math.min(1000, q * .72), TINT[g.kind], g.kind === 'moon' ? .5 : 1); if (g.kind !== 'moon') s.pool([g.at[0], g.at[1] + q * .1], Math.min(1900, q * 1.9), Math.min(1100, q * 1.1), '#b97f55', .5); } if (!dusk) for (const q of this.panes) if (!q.covered) s.pool(q.at, q.k * q.w * 1.3, q.k * q.h, '#6f8ce6', .55); }));
    } else { const day = look.day ?? '#b4a4a4', { all, sun, sky, floor, high } = hours({ dawn: { all: mix(day, '#7c84b0', .5), sun: '#ffdccb', sky: '#dcd6e2', floor: '#d6c4ca', high: '#cbc0d0' }, morning: { all: day, sun: '#fff0cc', sky: '#f2e8d2', floor: '#ffe6c0', high: '#f6e2be' }, afternoon: { all: mix(day, '#d89a64', .2), sun: '#ffe6ac', sky: '#f2dfba', floor: '#ffdca8', high: '#f6dba8' } });
      s.light(all, () => { for (const l of this.rays) s.poly2(l, { fill: '#ffe2d2', op: .8, filter: s.soft(5) }); for (const q of this.panes) s.pool(q.at, Math.min(1300, q.k * (q.w + 2.6)), Math.min(900, q.k * (q.h + 1.4)), q.sunny ? sun : sky, q.sunny ? 1 : .8); s.pool([W / 2, 640], 1100, 420, floor, .62); s.pool([W / 2, 250], 1000, 420, high, .5); for (const g of this.glows) if (['fire', 'embers', 'oil'].includes(g.kind)) s.pool(g.at, g.k * (g.kind === 'oil' ? g.reach ?? 1.5 : 1.3), g.k * (g.kind === 'oil' ? (g.reach ?? 1.5) * .7 : .9), '#ffb35a', .7); }); }
    return this;
  }
  /** What the evening still gives through the windows: more, and redder, where they look at the sun. */
  sunset(op) {
    const { s } = this; for (const q of this.panes) { s.pool(q.at, Math.min(1000, q.k * (q.w + 1.9)), Math.min(760, q.k * (q.h + 1.1)), q.sunny ? '#ffae74' : '#c68f98', op * (q.sunny ? .9 : .7)); s.pool(q.at, q.k * q.w * 1.35, q.k * q.h * 1.3, '#ffe2cc', op, { hold: .28 }); }
    for (const l of this.rays) s.poly2(l, { fill: '#ffc48e', op: .9 * op, filter: s.soft(5) });
  }
}

/** The brickwork of a chimney that stands out in the room, papered like the wall; `over` draws above the mantelpiece. */
export function breast(v, [x0, y0, x1, y1], face, { over, plain } = {}) {
  v.breasts.push([x0, y0, x1, y1]);
  const { rects } = v.room, X = rects.flatMap(q => [q[0], q[2]]), Y = rects.flatMap(q => [q[1], q[3]]), foot = [Math.max(x0, Math.min(...X)), Math.max(y0, Math.min(...Y)), Math.min(x1, Math.max(...X)), Math.min(y1, Math.max(...Y))];
  v.pile.add(foot, [0, v.high], () => { const { s, look, high } = v, [x, y] = s.camera.at;
    for (const [name, a, b, on, n] of [['S', [x0, y0], [x1, y0], y < y0, [0, -1]], ['E', [x1, y0], [x1, y1], x > x1, [1, 0]], ['N', [x1, y1], [x0, y1], y > y1, [0, 1]], ['W', [x0, y1], [x0, y0], x < x0, [-1, 0]]]) if (on) {
      // Of each side, only what stands inside the room.
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = t => [a[0] + (b[0] - a[0]) * t / L + n[0] * .01, a[1] + (b[1] - a[1]) * t / L + n[1] * .01], on = Array.from({ length: 101 }, (_, i) => i * L / 100).filter(t => { const [p, q] = at(t); return rects.some(([c, d, e, f]) => p >= c - .001 && p <= e + .001 && q >= d - .001 && q <= f + .001); }); if (on.length < 2) continue;
      const w = on.at(-1) - on[0], o = [a[0] + (b[0] - a[0]) * on[0] / L, a[1] + (b[1] - a[1]) * on[0] / L], p = s.plane([...o, 0], [b[0] - a[0], b[1] - a[1], 0]); hangings(p, 0, w, high, plain ? { ...look, paper: plain, motif: 'wash', dado: null, skirting: 0 } : look, v.tone({ n }), v.r); if (name === face) over?.(p.shift(0, 0, .02), w); } }, 'breast');
}

/** A rectangle less another one, in at most four pieces. */
export function minus([x0, y0, x1, y1], [a, b, c, d]) { const X0 = Math.max(x0, a), X1 = Math.min(x1, c), Y0 = Math.max(y0, b), Y1 = Math.min(y1, d); if (X0 >= X1 || Y0 >= Y1) return [[x0, y0, x1, y1]]; return [[x0, y0, x1, Y0], [x0, Y1, x1, y1], [x0, Y0, X0, Y1], [X1, Y0, x1, Y1]].filter(q => q[2] - q[0] > .01 && q[3] - q[1] > .01); }
/** Whether a point is inside a convex outline. */
const within = ([x, y], q) => { const side = q.map((a, i) => { const b = q[(i + 1) % q.length]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); }); return side.every(v => v >= 0) || side.every(v => v <= 0); };
/** A convex outline cut to a rectangle. */
export function clip(q, [x0, y0, x1, y1]) { for (const [i, v, m] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) { const out = []; q.forEach((a, k) => { const b = q[(k + 1) % q.length], p = (a[i] - v) * m, t = (b[i] - v) * m; if (p >= 0) out.push(a); if (p * t < 0) { const u = p / (p - t); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } }); q = out; } return q; }

/** How much of the wall a window has to itself: up to the corners, or to a chimney breast. */
function free(v, w, o) { let a = 0, b = w.len; for (const [x0, y0, x1, y1] of v.breasts) { if (w.flat ? w.at < y0 - .3 || w.at > y1 + .3 : w.at < x0 - .3 || w.at > x1 + .3) continue; const [p, q] = (w.flat ? [x0, x1] : [y0, y1]).map(w.t).sort((m, n) => m - n), out = (w.flat ? x0 : y0) > w.hi || (w.flat ? x1 : y1) < w.lo; if (out) continue; if (q <= o.c) a = Math.max(a, q); if (p >= o.c) b = Math.min(b, p); } return [a, b]; }
/** A window that the game knows by name: one examines it, or goes through it, at every hour. So its curtains are never drawn. */
const named = o => o.gate !== undefined;
/** Curtains on a pole, tied back by day and until the evening, and drawn at night; or short ones on a wire. Those of a doorway stay `tied`, and those of a window that has a name. */
export function drapes(v, w, o) {
  const { s } = v, night = NOW.key === 'night', { color, trim = '#d9a441', kind = 'long', pole = '#d9a441', valance = true, drop = .06 } = v.look.curtain, D = .2, over = kind === 'long' ? .26 : .1, [a0, a1] = free(v, w, o), x0 = Math.max(a0 + .08, o.c - o.w / 2 - over), x1 = Math.min(a1 - .08, o.c + o.w / 2 + over), top = Math.min(o.sill + o.h + .2, w.H - (v.look.cornice ?? .2) - .03 - (v.look.over ? .22 : 0)), foot = kind === 'long' ? .04 : o.sill - drop, at = (t, k) => { const p = w.plane.at(t, 0, k); return [p[0], p[1]]; };
  v.pile.add([at(x0 - .06, .02), at(x1 + .06, .02), at(x1 + .06, D), at(x0 - .06, D)], [foot, top + .08], () => {
    const q = w.plane.shift(0, 0, .13), wide = x1 - x0, cloth = (shape, folds, tone = 0) => { const c = dark(color, tone + v.tone(w)); q.poly(shape, { fill: c, stroke: INK, sw: 1.3 }); q.lines(folds, { sw: 1, op: .75 }).lines(folds.map(l => l.map(([a, b]) => [a + .014, b])), { sw: 2, stroke: pale(c, .3), op: .3 }); };
    if (night && !o.tied && !named(o) || kind === 'shut') { const n = Math.round(wide / .13), hem = Array.from({ length: n + 1 }, (_, i) => [x0 + wide * i / n, foot + (i % 2) * .025]), folds = Array.from({ length: n - 1 }, (_, i) => { const a = x0 + wide * (i + 1) / n, k = Math.sin(i * 2.4) * .02; return [[a, top], [a + k, (top + foot) / 2], [a + k * .4, foot + .02]]; }); cloth([[x0, top], ...hem, [x1, top]], folds); q.line([[(x0 + x1) / 2, top], [(x0 + x1) / 2 + .01, foot]], { sw: 1.8 }); }
    else for (const m of [0, 1]) {
      const X = t => m ? x1 - t : x0 + t, k = Math.min(.42, wide * .27), tie = foot + (top - foot) * .4, edge = kind === 'long' ? trace(`M${k} ${top} C${k * 1.05} ${tie + .9} ${k * .85} ${tie + .3} ${k * .26} ${tie} L${k * .3} ${tie - .06} C${k * .72} ${tie - .35} ${k * .8} .6 ${k * .78} ${foot}`, 7) : [[k * .75, top], [k * .7, foot]], shape = [[0, top], ...edge, [0, foot]].map(([a, b]) => [X(a), b]);
      cloth(shape, [1, 2, 3, 4].map(i => edge.map(([a, b]) => [X(a * i / 5), b]))); if (kind === 'long') q.poly([[-.03, tie + .05], [k * .3, tie + .03], [k * .3, tie - .05], [-.03, tie - .02]].map(([a, b]) => [X(a), b]), { fill: trim, stroke: INK, sw: .9 }).poly(ring(X(-.02), tie + .02, .028, .028, 10), { fill: trim, stroke: INK, sw: .8 });
    }
    if (kind === 'long') { q.line([[x0 - .05, top + .03], [x1 + .05, top + .03]], { sw: 7 }).line([[x0 - .05, top + .03], [x1 + .05, top + .03]], { sw: 4.4, stroke: pole }); for (const a of [x0 - .05, x1 + .05]) q.poly(ring(a, top + .03, .038, .038, 12), { fill: pole, stroke: INK, sw: .9 });
      if (valance) { const n = Math.max(3, Math.round(wide / .3)), k = wide / n, l = [[x0 - .02, top + .02]]; for (let i = 0; i < n; i++) l.push(...arc(x0 + (i + .5) * k, top - .16, k / 2, .1, 180, 360, 6)); l.push([x1 + .02, top + .02]); const c = dark(color, .14 + v.tone(w)); q.shift(0, 0, .03).poly(l, { fill: c, stroke: INK, sw: 1.1 }).hatch(l, { angle: 90, gap: .04, op: .4 }).lines([l.slice(1, -1)], { stroke: trim, sw: 2.4 }); } }
    else q.line([[x0, top + .01], [x1, top + .01]], { sw: 2.6 }).line([[x0, top + .01], [x1, top + .01]], { sw: 1.4, stroke: pole });
  }, 'curtain');
}

/** The eye of a room, in the plan of its house. */
export const cameraOf = id => { const w = whereIs(id); return localCamera(w.house, w.H.z + w.f.z, eye(id)); };
/** The whole picture of a room. */
export function roomScene(id, title) {
  // In the other night no lamp of the house is lit: it is drawn with the lamps of the day.
  return light => indoors(() => { const night = light === 'night' && !NOW.gloom, s = new Scene({ camera: cameraOf(id), seed: id, cull: true }); s.house = true; watch(s); s.raw('<rect width="1600" height="720" fill="#120d0c"/>'); new Interior(s, id, { night }).paint().light(); return s.svg(title); });
}
