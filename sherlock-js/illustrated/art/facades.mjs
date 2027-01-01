// The houses of Leatherhead from outside, built from the plan of area/leatherhead.mjs: Major Brown's
// Gothic villa, the stucco house that Basil rents, the old cottage of Mrs Jones, and the plain
// houses of the town. Behind a front door left open there is the hall, as it is drawn inside.
import { HOUSES, ground } from '../area/leatherhead.mjs';
import { LOOKS, Interior } from './interior.mjs';
import { INK, arc, box2, dark, dice, mix, pale, ring } from './kit.mjs';
import { NOW, at, hue } from './light.mjs';
import { Masonry, block, chimney, cutBy, within } from './masonry.mjs';

const STONE = '#dccfa8', OAK = '#5b3520', IRON = '#2a2830', LAMPLIGHT = '#ffcd76';
/** The rooms that have a light at night, by what the game says of them. */
export const LIT = new Set([56, 64, 65, 69, 70, 96, 100]);

// ------------------------------------------------------------------ what a face is made of
const clear = (v, m, least) => { let g = m; while (g * v.k < least) g *= 2; return g; };
const base = (p, q, fill) => p.poly(q, { fill, stroke: fill, sw: .7 });
const span = q => [Math.min(...q.map(a => a[0])), Math.min(...q.map(a => a[1])), Math.max(...q.map(a => a[0])), Math.max(...q.map(a => a[1]))];
const inside = (l, q) => { for (let i = 0, s = Math.sign(q.reduce((a, p, i) => { const r = q[(i + 1) % q.length]; return a + p[0] * r[1] - r[0] * p[1]; }, 0)); i < q.length && l; i++) { const a = q[i], b = q[(i + 1) % q.length]; l = cutBy(l, [-(b[1] - a[1]) * s, (b[0] - a[0]) * s, ((b[1] - a[1]) * a[0] - (b[0] - a[0]) * a[1]) * s])[0]; } return l; };
/** Flat pieces on a face, each cut to what is left of it. */
const strips = (p, q, list, style) => { const l = list.map(b => typeof b[0] === 'number' ? within(q, b) : inside(b, q)).filter(Boolean); if (l.length) p.polys(l, style); };
/** Rows of bricks, tiles or slates, with a few darker and paler ones. */
function rows(p, q, v, c, { gap, wide, rag = .5, least = 4.6, op = .3, tint = [.12, .1], many = 1.1 }) {
  const g = clear(v, gap, least), [x0, y0, x1, y1] = span(q), w = wide * g / gap; if (v.k < 7) return;
  const n = Math.min(110, Math.round((x1 - x0) * (y1 - y0) * many * Math.min(1, v.k / 40) + 2)), a = [[], []]; for (let i = 0; i < n; i++) { const y = Math.floor((y0 + v.r() * (y1 - y0)) / g) * g, x = Math.floor((x0 + v.r() * (x1 - x0)) / w) * w + (Math.round(y / g) % 2 ? w * rag : 0), b = within(q, [x, y, x + w, y + g]); if (b) a[i % 3 ? 0 : 1].push(b); }
  p.polys(a[0], { fill: v.c(dark(c, tint[0])) }).polys(a[1], { fill: v.c(pale(c, tint[1])) }); p.hatch(q, { angle: 0, gap: g, jitter: 0, sw: +Math.min(.8, .3 + v.k / 90).toFixed(2), op, stroke: v.ink });
  if (g === gap && v.k > 42) { const l = []; for (const b of a.flat()) { const [x, y, X, Y] = span(b); l.push([[x, y], [x, Y]], [[X, y], [X, Y]]); } p.lines(l, { sw: .5, op: .45, stroke: v.ink }); }
}
export const brick = (c, { bands = [], stone = [], plinth, gable } = {}) => (p, q, v) => {
  base(p, q, v.c(c)); rows(p, q, v, c, { gap: .075, wide: .225 }); if (bands.length) strips(p, q, bands.map(z => [-99, z, 99, z + .15]), { fill: v.c('#3f2a30') });
  if (gable && v.k > 9) { const [x0, y0, x1, y1] = span(v.full), m = (x0 + x1) / 2, l = [], n = .42; if (y1 > gable) { for (let i = -9; i <= 9; i++) for (let z = gable + .45; z < y1; z += n) if (Math.round((z - gable) / n) % 2 === Math.abs(i) % 2) l.push([[m + i * n - .1, z], [m + i * n, z - .16], [m + i * n + .1, z], [m + i * n, z + .16]]); strips(p, q, l, { fill: v.c('#3f2a30') }); } }
  for (const [z, h] of stone) strips(p, q, [[-99, z, 99, z + h]], { fill: v.c(STONE), stroke: v.ink, sw: .7 }); if (plinth) strips(p, q, [[-99, -9, 99, plinth]], { fill: v.c(dark(c, .42)), stroke: v.ink, sw: .7 });
};
export const plaster = (c, { plinth, stain = '#8a7c5c' } = {}) => (p, q, v) => { base(p, q, v.c(c)); const [x0, y0, x1, y1] = span(q), l = []; if (v.k > 12) { for (let i = 0; i < (x1 - x0) * (y1 - y0) * .7; i++) { const x = v.r.range(x0, x1), y = v.r.range(y0, y1), k = v.r.range(.08, .3), b = inside([[x, y], [x + k, y + .012], [x + k, y + .03]], q); if (b) l.push(b); } p.polys(l, { fill: v.c(mix(c, stain, .6)) }); } if (plinth) strips(p, q, [[-99, -9, 99, plinth]], { fill: v.c(mix(c, '#6b6152', .55)), stroke: v.ink, sw: .7 }); };
export const tiles = (c, { gap = .1, wide = .17, ridge = '#5a3a30' } = {}) => (p, q, v) => { base(p, q, v.c(c)); rows(p, q, v, c, { gap, wide, least: 4.2, op: .42, tint: [.2, .13], many: 1.6 }); const [, , , y1] = span(v.full); if (ridge) strips(p, q, [[-999, y1 - .17, 999, y1]], { fill: v.c(ridge), stroke: v.ink, sw: .7 }); };
export const paint = c => (p, q, v) => base(p, q, v.c(c));
const boards = (c, gap = .15, a = 90) => (p, q, v) => { base(p, q, v.c(c)); if (v.k * gap > 3) p.hatch(q, { angle: a, gap, jitter: 0, sw: .7, op: .6, stroke: v.ink }); };
/** Oak posts, rails and braces with brick or lime between them. `z`: the heights of the rails. */
const framed = (fill, z, { step = .82, posts = true, brace = [] } = {}) => (p, q, v) => {
  fill(p, q, v); const [x0, , x1, y1] = span(v.full), l = [], n = Math.max(2, Math.round((x1 - x0) / step)); for (const h of z) l.push([-99, h, 99, h + .17]); if (posts) for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0 - .16) * i / n; l.push([x, -9, x + .16, y1]); }
  for (const [a, b, c, d] of brace) { const L = Math.hypot(c - a, d - b), nx = -(d - b) / L * .075, ny = (c - a) / L * .075; l.push([[a + nx, b + ny], [a - nx, b - ny], [c - nx, d - ny], [c + nx, d + ny]]); } strips(p, q, l, { fill: v.c('#3a2a24'), stroke: v.ink, sw: .7 });
};

// ------------------------------------------------------------------ windows and doors
/** Half of a pointed arch and the other half: points from the right springing to the left one. */
export const lancet = (c, h, z, rise, n = 7) => { const R = (h * h + rise * rise) / (2 * h), at = m => Array.from({ length: n + 1 }, (_, i) => { const y = rise * i / n; return [c + m * (h - R + Math.sqrt(Math.max(0, R * R - y * y))), z + y]; }); return [...at(1), ...at(-1).reverse().slice(1)]; };
function glazing(p, a, b, w, h, v, { lit, frame = '#efe6cb', panes = [1, 1], curtain = '#e9dfc2', lattice, dim, wood }) {
  const f = Math.min(.07, w * .09), day = '#56645f', c = q => v.c(q), glow = lit && v.night, S = v.house.s; p.rect(a, b, w, h, { fill: c(frame), stroke: v.ink, sw: .9 }); const x = a + f, y = b + f, W = w - 2 * f, H = h - 2 * f;
  p.rect(x, y, W, H, { fill: glow ? dim ? '#b8803c' : LAMPLIGHT : NOW.key === 'night' ? c('#2a3a6e') : v.house.s.gradient('linear', [[0, c(hue('#8fa3a0', '#5a6ab0'))], [.5, c(hue(day, '#2a3a6e'))], [1, c(hue('#39433f', '#1b2450'))]], { x1: .2, y1: 0, x2: .6, y2: 1 }), stroke: v.ink, sw: .6 });
  if (v.k > 9 && curtain) { if (glow) p.lines(Array.from({ length: 7 }, (_, i) => [[x + W * (i + .7) / 7.4, y], [x + W * (i + .7) / 7.4, y + H]]), { stroke: '#a0661f', sw: .9, op: .6 }); else for (const m of [0, 1]) { const X = t => m ? x + W - t : x + t; p.poly([[X(0), y], [X(W * .1), y], [X(W * .16), y + H * .45], [X(W * .3), y + H], [X(0), y + H]], { fill: c(hue(curtain, '#4a5686')), stroke: v.ink, sw: .5 }); } }
  // The sky in the glass, and the low sun that sets it on fire.
  const fire = v.sun > .3 && { dawn: ['#ffc9a8', .6], evening: ['#ffa354', .75] }[NOW.key]; if (NOW.key !== 'night' && (!glow || !v.night)) p.poly([[x + W * .08, y + H * .5], [x + W * .55, y + H], [x + W * .8, y + H], [x + W * .08, y + H * .2]], { fill: fire ? fire[0] : '#f3f0dc', op: fire ? fire[1] : .26 });
  if (lattice) { const l = [], g = clear(v, .13, 6), n = Math.ceil((W * 1.5 + H) / g); for (let i = 0; i <= n; i++) for (const m of [1, -1]) { const s = i * g, q = [[0, s], [s / 1.5, 0]]; let [[x0, y0], [x1, y1]] = q; if (y0 > H) { x0 = (s - H) / 1.5; y0 = H; } if (x1 > W) { y1 = s - W * 1.5; x1 = W; } if (y1 > H || x0 > W) continue; l.push([[m > 0 ? x + x0 : x + W - x0, y + y0], [m > 0 ? x + x1 : x + W - x1, y + y1]]); } p.lines(l, { sw: .9, op: .85, stroke: v.ink }); }
  const [m, n] = panes, l = []; for (let i = 1; i < m; i++) l.push([x + W * i / m - .02, y, x + W * i / m + .02, y + H]); for (let i = 1; i < n; i++) l.push([x, y + H * i / n - .018, x + W, y + H * i / n + .018]); if (!lattice || m > 1) p.polys(l.map(([x0, y0, x1, y1]) => box2(x0, y0, x1 - x0, y1 - y0)), { fill: c(wood ?? frame), stroke: v.ink, sw: .5 });
  // The light of this window, and five points of it: what is painted from here on may hide them.
  if (glow) S.glows?.push({ at: p.screen(a + w / 2, b + h / 2), k: v.k, w, h, dim, from: S.out.length, points: [[.5, .5], [.2, .2], [.8, .2], [.2, .8], [.8, .8]].map(([q, t]) => p.screen(a + w * q, b + h * t)) });
}
/** A sash under a pointed arch of stones and bricks, or, where the eaves are too near, under a lintel. */
function gothicWindow(p, c, b, w, h, room, v, { lit, dim, up }) {
  const a = c - w / 2, z = b + h, S = v.c(STONE), e = .13, rise = Math.max(w / 2 * 1.12, .5), T = .24; p.shift(0, 0, .09).rect(a - .2, b - .16, w + .4, .16, { fill: v.c(pale(STONE, .1)), stroke: v.ink, sw: .9 });
  if (rise + T < room) { const o = lancet(c, w / 2 + e + T, z, rise + T + e), i = lancet(c, w / 2 + e, z, rise + e), n = o.length - 1; p.poly([[a - e, b], ...[...i].reverse(), [a + w + e, b]], { fill: S, stroke: v.ink, sw: .9 });
    for (let k = 0; k < n; k++) p.poly([o[k], o[k + 1], i[k + 1], i[k]], { fill: v.c(k % 2 ? '#7c3426' : STONE), stroke: v.ink, sw: .5 }); const t = lancet(c, w / 2 - .02, z + .1, rise - .1); p.poly(t, { fill: v.c('#8f4a34'), stroke: v.ink, sw: .8 }); const m = Math.min(.24, rise * .26); if (v.k > 8) p.poly(ring(c, z + rise * .38, m, m, 14), { fill: S, stroke: v.ink, sw: .7 }).polys([0, 1, 2].map(k => { const q = (k * 120 + 90) / 57.3; return ring(c + Math.cos(q) * m * .42, z + rise * .38 + Math.sin(q) * m * .42, m * .34, m * .34, 9); }), { fill: v.c('#3f2a30') });
  } else p.rect(a - e - .1, b, w + 2 * e + .2, h + .3, { fill: S, stroke: v.ink, sw: .9 }).lines([[[a - e, z + .04], [a + w + e, z + .04]]], { sw: .7, stroke: v.ink });
  glazing(p, a, b, w, h, v, { lit, dim, panes: [w > 1.3 ? 3 : w > .9 ? 2 : 1, up ? 2 : 3], curtain: '#d9c9a0' });
}
/** A sash in a flat frame of stucco, with a small cornice. Near the eaves it is lower, so that the cornice stays under them: `spare` is what is free above it. */
function sashWindow(p, c, b, w, room, v, { lit, spare = 99 }) { const h = Math.min(room, room + spare - .23), a = c - w / 2, f = .13, C = v.c('#fbf4e0'); p.rect(a - f, b, w + 2 * f, h + f, { fill: C, stroke: v.ink, sw: .9 }); p.shift(0, 0, .08).rect(a - f - .06, b + h + f, w + 2 * f + .12, .1, { fill: C, stroke: v.ink, sw: .9 }).rect(a - f - .04, b - .12, w + 2 * f + .08, .12, { fill: v.c('#e9dfc4'), stroke: v.ink, sw: .9 }); glazing(p, a, b, w, h, v, { lit, dim: true, panes: [w > 1.4 ? 4 : 2, 4], curtain: '#e9e2cc' }); }
/** Small leaded panes between oak posts. */
function casement(p, c, b, w, h, v, { lit }) { const a = c - w / 2, f = .1, O = v.c('#4a3426'), n = Math.max(1, Math.round(w / .55)); p.rect(a - f, b - f, w + 2 * f, h + 2 * f, { fill: O, stroke: v.ink, sw: 1 }); p.shift(0, 0, .07).rect(a - f - .05, b - f - .06, w + 2 * f + .1, .08, { fill: v.c('#5f4632'), stroke: v.ink, sw: .8 }); glazing(p, a, b, w, h, v, { lit, dim: true, lattice: v.k > 14, panes: [n, 1], frame: '#4a3426', curtain: '#b0563c', wood: '#4a3426' }); }

/** A door of the game: shut and open are two layers, and through the open one there is the hall. */
function gateway(H, p, a, w, h, v, { id, gate, shut, ajar }) {
  const { s, night, main } = v.house; if (!main?.includes(gate)) { shut(); return; } s.group({ 'data-gate': gate, 'data-state': 'closed' }, shut);
  s.group({ 'data-gate': gate, 'data-state': 'open', display: 'none' }, () => ajar(() => { const hole = s.cut(box2(a, 0, w, h).map(q => p.at(...q)), true); if (hole.length > 2) s.clip2(hole, () => new Interior(s, id, { night, main: false, from: { gate } }).paint()); }));
}

// ------------------------------------------------------------------ the three houses
/** How far below the floor of a house the ground is. */
const FOOT = -.12, DIR = { S: [0, -1], N: [0, 1], E: [1, 0], W: [-1, 0] };
/** Which wall of which block a point of the plan is on, how far along it, and how much room there is over a height. */
function wallAt(blocks, x, y, z) {
  for (const b of blocks) for (const d of 'NSEW') { const [x0, y0, x1, y1] = b.rect, on = d === 'N' ? y === y1 : d === 'S' ? y === y0 : d === 'E' ? x === x1 : x === x0, along = d === 'N' || d === 'S' ? x > x0 && x < x1 : y > y0 && y < y1; if (!on || !along || z < b.z0 || z > b.peak) continue;
    const eave = b.axis === 'x' && (d === 'S' || d === 'N') || b.axis === 'y' && (d === 'E' || d === 'W') || b.lean === d || b.hip; return { key: d + b.tag, t: d === 'N' ? -x : d === 'S' ? x : d === 'E' ? y : -y, room: top => eave ? b.low - .32 - top : 99 }; }
  throw Error(`no wall at ${x} ${y} ${z}`);
}
const blocksOf = H => [...H.roofs.filter(r => !r.porch).map((r, i) => { const up = H.raised?.find(q => q.rect.join() === r.rect.join()); return { ...r, tag: `${i}`, z0: -.12, peak: r.top, up }; })];

function brown(m, H, v) {
  const wall = brick(H.wall, { bands: [2.35, 7.05, 9.3, 11.6], stone: [[3.95, .16]], plinth: .5, gable: 7.9 }), roof = tiles(H.roof, { gap: .12, wide: .2, ridge: '#9c553c' }), soffit = paint('#4a3a34'), edge = paint('#d8caa2'), board = { look: boards('#e4d8b4', .5, 0), deep: .34 }, all = blocksOf(H);
  for (const b of all) block(m, b, FOOT, { wall, roof, soffit, edge, board: b.lean ? null : board, over: .34, tag: b.tag });
  for (const c of H.chimneys) chimney(m, c, FOOT, { brick: brick('#8f4a34', { bands: [c[4] - 1.4, c[4] - 2], stone: [[c[4] - 2.8, .12]] }), cap: paint(STONE), pot: paint('#c98a5a') });
  // Iron points on the gables of the two towers.
  for (const [x, y, z] of [[3.15, .34, 13.7], [3.15, -8.3, 13.7], [-2.1, -3.46, 15.9], [-2.1, -8.3, 15.9]]) m.box([x - .035, y - .035, z - .1], [x + .035, y + .035, z + .95], paint(IRON)).box([x - .16, y - .035, z + .42], [x + .16, y + .035, z + .49], paint(IRON));
  // The porch: two piers, a pointed arch between them, a small roof of its own.
  const P = H.roofs.find(r => r.porch), [x0, y0, x1, y1] = P.rect, stone = plaster(STONE), front = paint(STONE), c = (x0 + x1) / 2, t = .3, h = (x1 - x0) / 2 - .34, spring = 1.75, rise = 1.15, arch = lancet(c, h, spring, rise, 6);
  m.box([x0 - .1, y0, FOOT - .02], [x1 + .1, y1 + .3, -.08], stone, paint('#cbbd96')); for (const X of [x0, x1 - .34]) m.box([X, y1 - t, -.08], [X + .34, y1, spring], stone, front, null);
  const half = arch.slice(0, 7), peak = spring + rise, slab = (q, d) => m.carried('y', q, y1 - t, y1, q.map(() => front), [front, d]); for (const g of [1, -1]) for (let i = 0; i < 6; i++) { const [a, b] = [half[i], half[i + 1]].map(([x, z]) => [c + g * (x - c), z]), X = c + g * (x1 - x0) / 2, q = [[a[0], a[1]], [X, a[1]], [X, b[1]], [b[0], b[1]]]; slab(g > 0 ? q : [...q].reverse(), front); } slab([[x0, peak], [x1, peak], [x1, P.low + .001], [x0, P.low + .001]], front); slab([[x0, P.low], [x1, P.low], [c, P.top]], front);
  for (const X of [x0, x1 - .2]) m.box([X, y0, P.low - .5], [X + .2, y1 - t, P.low], stone, null, soffit); block(m, { ...P, open: true }, 0, { roof, soffit, edge, board: { look: board.look, deep: .2 }, over: .25 });
  if (v.k > 1) windows(m, H, all, (p, o, w, q) => gothicWindow(p, w.t, o.b, o.w, o.h, w.room(o.b + o.h), q, { lit: o.lit, dim: !o.attic, up: o.floor > 0 }));
  const D = H.floors[0].doors.find(d => d.gate === 45), W = wallAt(all, D.x, D.y, .1), a = W.t - D.w / 2, draw = LOOKS[64].doors[45].draw, look = LOOKS[64];
  m.detail(W.key, [a, 0, a + D.w, D.top], (p, q) => { const own = { look, main: true, s: m.s, night: m.night, key: 64 }; gateway(H, p, a, D.w, D.top, q, { id: 64, gate: 45, shut: () => { draw(p, a, D.w, D.top, own); if (m.night) p.poly(lancet(W.t, .5, 2.02, .55), { fill: LAMPLIGHT, stroke: INK, sw: 1, op: .9 }); }, ajar: through => draw(p, a, D.w, D.top, own, through) }); });
  // The way into the coal hole and the scullery, on the west side.
  m.detail(`W${H.roofs.findIndex(r => r.walls)}`, [5.8, 0, 6.8, 2], (p, q) => { p.rect(5.62, FOOT, 1.31, 2.2, { fill: q.c(STONE), stroke: q.ink, sw: .9 }).rect(5.75, FOOT, 1.05, 2.07, { fill: q.c('#4a5a48'), stroke: q.ink, sw: .9 }).lines([5.96, 6.17, 6.38, 6.59].map(x => [[x, FOOT], [x, 1.95]]), { sw: .7, stroke: q.ink }).rect(5.78, .3, .66, .06, { fill: q.c(IRON) }).rect(5.78, 1.5, .66, .06, { fill: q.c(IRON) }).rect(6.66, .92, .06, .12, { fill: q.c(IRON) }); });
}
/** All the windows of a house, each on its wall: `draw(plane, window, wall, v)`. */
function windows(m, H, blocks, draw) {
  const put = (o, x, y, z, lit, extra) => { const b = z + o.sill, h = o.top - o.sill, W = wallAt(blocks, x, y, b); m.detail(W.key, [W.t - o.w / 2, b, W.t + o.w / 2, b + h], (p, q) => draw(p, { ...o, b, h, lit, ...extra }, W, q)); };
  H.floors.forEach((f, floor) => { for (const o of f.windows) { const id = f.rooms.find(r => r.id && r.rects.some(([a, b, c, d]) => (o.x === a || o.x === c) && o.y > b && o.y < d || (o.y === b || o.y === d) && o.x > a && o.x < c))?.id; put(o, o.x, o.y, f.z, LIT.has(id), { floor }); } });
  for (const r of H.raised ?? []) for (const o of r.windows) put(o, o.x, o.y, r.from, Boolean(o.lit), { floor: 2, attic: true });
}

function basil(m, H) {
  const wall = plaster(H.wall, { plinth: .4 }), roof = tiles(H.roof, { gap: .12, wide: .22, ridge: '#54525c' }), soffit = paint('#cfc3a4'), edge = paint('#fbf4e0'), all = blocksOf(H);
  for (const b of all) block(m, b, FOOT, { wall, roof, soffit, edge, over: b.hip ? .45 : .25, verge: .2, tag: b.tag });
  for (const c of H.chimneys) chimney(m, c, FOOT, { brick: brick('#a86a4c', { stone: [[c[4] - 1, .1]] }), cap: paint('#e0d2ae'), pot: paint('#c98a5a') });
  windows(m, H, all, (p, o, w, q) => sashWindow(p, w.t, o.b, o.w, o.h, q, { lit: o.lit, spare: w.room(o.b + o.h) }));
  // Down the corners of the front run the pipes of the gutter; a string course marks the floor.
  const D = H.floors[0].doors.find(d => d.gate === 19), W = wallAt(all, D.x, D.y, .1), a = W.t - D.w / 2, green = '#2f5a4a'; m.box([-.62, D.y - .8, FOOT], [-.02, D.y + .8, -.02], plaster('#c9bda0'), paint('#d8ccac'));
  m.detail(W.key, [a, 0, a + D.w, D.top], (p, q) => { const C = q.c('#fbf4e0'), k = p.shift(0, 0, .03); p.rect(a - .3, -.02, D.w + .6, D.top + .72, { fill: C, stroke: q.ink, sw: 1 }).lines([[a - .19, 0], [a - .1, 0], [a + D.w + .1, 0], [a + D.w + .19, 0]].map(([x]) => [[x, 0], [x, D.top + .5]]), { sw: .6, op: .6 }); p.shift(0, 0, .22).rect(a - .42, D.top + .7, D.w + .84, .14, { fill: C, stroke: q.ink, sw: 1 }); p.rect(a, D.top + .08, D.w, .4, { fill: m.night ? LAMPLIGHT : q.c('#66736c'), stroke: q.ink, sw: .8 }).lines([1, 2, 3].map(i => [[a + D.w * i / 4, D.top + .08], [a + D.w * i / 4, D.top + .48]]), { stroke: C, sw: 2.4 });
    gateway(H, p, a, D.w, D.top, q, { id: 56, gate: 19, shut: () => { k.rect(a, 0, D.w, D.top, { fill: q.c(green), stroke: q.ink, sw: 1.1 }); for (const [y, h] of [[.08, .4], [.56, .36]]) k.panel(a + D.w * .1, D.top * y, D.w * .8, D.top * h, q.c(green)); k.poly(ring(a + D.w * .92, D.top * .47, .04), { fill: '#d9a441', stroke: q.ink, sw: .8 }).rect(a + D.w * .36, D.top * .505, D.w * .28, .055, { fill: '#c08a30', stroke: q.ink, sw: .7 }); }, ajar: through => through() }); });
  const B = H.floors[0].doors.find(d => d.gate === 74), K = wallAt(all, B.x, B.y, .1), w = .9, h = 2, b = K.t - w / 2; m.box([B.x - .6, B.y - .5, FOOT], [B.x + .6, B.y - .02, -.02], plaster('#c9bda0'), paint('#d8ccac'));
  m.detail(K.key, [b, 0, b + w, h], (p, q) => { const C = '#8a9c8e'; p.rect(b - .1, -.02, w + .2, h + .12, { fill: q.c('#efe6cb'), stroke: q.ink, sw: 1 }); gateway(H, p, b, w, h, q, { id: 59, gate: 74, shut: () => { p.rect(b, 0, w, h, { fill: q.c(C), stroke: q.ink, sw: 1 }).lines([1, 2, 3, 4, 5].map(i => [[b + w * i / 6, 0], [b + w * i / 6, h]]), { sw: .7, stroke: q.ink }).polys([box2(b + .03, .3, w - .06, .14), box2(b + .03, 1.5, w - .06, .14)], { fill: q.c(dark(C, .12)), stroke: q.ink, sw: .7 }).rect(b + .08, h * .49, .05, .12, { fill: q.c(IRON), stroke: q.ink, sw: .6 }); }, ajar: through => through() }); });
}

function jones(m, H) {
  const low = framed(brick(H.wall), [-.02, 1.1, 2.45], { step: 1.2 }), lime = plaster('#ece0c0'), roof = tiles(H.roof, { gap: .1, wide: .17, ridge: '#7a4a36' }), soffit = paint('#3f2d26'), edge = paint('#5a4030'), board = { look: boards('#5a4030', .5, 0), deep: .3 }, all = blocksOf(H);
  for (const [i, b] of all.entries()) {
    const high = b.low > 4; if (!high && b.lean) { block(m, b, FOOT, { wall: low, roof, soffit, edge, tag: b.tag }); continue; } const upper = framed(lime, high ? [2.68, 4.92, 7.1] : [2.6, 4.1], { step: .72, brace: high ? [[-7.9, 3, -6.6, 4.8], [-.7, 3, -2, 4.8], [-6.4, 5.2, -4.5, 8.8], [-2.2, 5.2, -4.1, 8.8]] : [] });
    block(m, b, FOOT, { wall: (p, q, v) => { const line = high ? 2.7 : 2.6, [a, c] = [cutBy(q, [0, -1, line])[0], cutBy(q, [0, 1, -line])[0]]; if (a) low(p, a, v); if (c) upper(p, c, v); }, roof, soffit, edge, board, tag: b.tag });
  }
  // The big stack is as old as the house: set-offs at the foot, a moulded top.
  for (const c of H.chimneys) chimney(m, c, FOOT, { brick: brick('#a24f34', { stone: [] }), cap: brick('#8c4028'), pot: paint('#c0764a') });
  const P = H.roofs.find(r => r.porch), [x0, y0, x1, y1] = P.rect; block(m, { ...P, open: true }, 0, { roof, soffit, edge, board: { ...board, deep: .22 }, over: .22 }); m.carried('y', [[x0, P.low], [x1, P.low], [(x0 + x1) / 2, P.top]], y1 - .1, y1, [soffit, null, null], [soffit, framed(lime, [P.low, P.low + .62], { step: .5 })]);
  for (const x of [x0, x1 - .14]) { m.box([x, y1 - .14, FOOT], [x + .14, y1, P.low], paint('#4a3426'), null); m.box([x, y0, P.low - .14], [x + .14, y1 - .14, P.low], paint('#4a3426'), null, soffit); }
  windows(m, H, all, (p, o, w, q) => casement(p, w.t, o.b, o.w, o.h, q, { lit: o.lit }));
  const D = H.floors[0].doors.find(d => d.gate === 19), W = wallAt(all, D.x, D.y, .1), a = W.t - D.w / 2, draw = LOOKS[96].doors[19].draw; m.box([D.x - .75, .02, FOOT], [D.x + .75, .7, -.05], plaster('#b8ab90'), paint('#c9bd9f'));
  m.detail(W.key, [a, 0, a + D.w, D.top], (p, q) => gateway(H, p, a, D.w, D.top, q, { id: 96, gate: 19, shut: () => draw(p, a, D.w, D.top, m), ajar: through => draw(p, a, D.w, D.top, m, through) }));
}

const BUILD = { brown, basil, jones };
/** One of the three houses, wherever the eye is. `main`: the doors that belong to this picture, by their numbers. */
export function facade(s, key, { night, veil, sun, main = [], over } = {}) {
  const H = HOUSES[key], t = H.turn * Math.PI / 180, S = [sun[0] * Math.cos(t) + sun[1] * Math.sin(t), sun[1] * Math.cos(t) - sun[0] * Math.sin(t), sun[2]];
  s.frame([...H.at, H.z], H.turn, () => { const old = s.random; s.random = dice(key.length * 7); try { const m = new Masonry(s, { name: H.name, sun: S, night, veil }); m.main = main; BUILD[key](m, H, { k: 99 }); over?.(m, H); m.paint(); } finally { s.random = old; } });
}
/** A plain house of the town, with rows of sashes. */
export function townHouse(s, q, i, { night, veil, sun }) {
  const m = new Masonry(s, { name: q.name ?? 'town', sun, night, veil }), [x0, y0, x1, y1] = q.rect, r = dice(i + 3), light = parseInt(q.wall.slice(1, 3), 16) > 0xc4, wall = light ? plaster(q.wall, { plinth: .5 }) : brick(q.wall), old = s.random; s.random = dice(i + 40); m.r = s.random;
  const base = Math.min(...[x0, x1].flatMap(x => [y0, y1].map(y => ground(x, y)))) - .03; block(m, q, base, { wall, roof: tiles(q.roof), soffit: paint('#4a3a34'), edge: paint(light ? '#efe6cc' : '#6b4a3a'), over: .3 }); for (const c of q.stacks ?? []) chimney(m, c, base, { brick: brick('#9c553c'), cap: paint('#c9b48a'), pot: paint('#c98a5a') });
  for (const [d, a, b] of [['S', x0, x1], ['N', -x1, -x0], ['E', y0, y1], ['W', -y1, -y0]]) { const n = Math.max(1, Math.round((b - a) / 2.9)); for (let z = .9; z + 1.7 < q.low; z += 2.75) for (let j = 0; j < n; j++) { const c = a + (b - a) * (j + .5) / n, lit = r() < .22; if (r() < .12) continue; m.detail(d, [c - .5, z, c + .5, z + 1.5], (p, v) => { if (v.k < 3) { p.rect(c - .5, z, 1, 1.5, { fill: lit && night ? LAMPLIGHT : v.c('#59605c') }); return; } sashWindow(p, c, z, 1, 1.5, v, { lit }); }); } }
  m.paint(); s.random = old;
}
export { DIR, IRON, LAMPLIGHT, STONE, arc, clear, gateway, inside, rows, span, strips };
