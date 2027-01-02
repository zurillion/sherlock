// Camden Street, the front garden of Basil Phipps and the yard behind his house. The terraces are those
// of Nos 107-117, the chapel at the corner of Pratt Street is that of the Inwoods; the low house with a
// garden between two of the terraces is ours, because the game gives it one floor and two yards.
// Everything stands where area/camden.mjs puts it; the frame has x along the street, y towards the house.
import { BLOCKS, CHURCH, GROUNDS, HOUSES, LAMPS, PLOT, RAILS, SCREENS, STREET, TREES, TURN, WALLS, YARD, view } from '../area/camden.mjs';
import { uncovered } from './country.mjs';
import { OUTSIDE } from './interior.mjs';
import './masonry.mjs';
import { arc, CREAM, INK, IRON, PAVE, WOODS, ashlar, box2, bricks, dark, dice, doorway, leaf, paint, pale, pane, ring, slates, terrace, tiers, Town, townScene } from './town.mjs';
import { gateway } from './facades.mjs';
import { hue, turned } from './light.mjs';

const H = HOUSES.camden, HOME = '#e6dcc0', PLINTH = '#c9bb98';

/** A sash that the game can open: the lower half goes up behind the upper one, and the room shows. */
function opening(p, c, b, w, h, v, id, gate) {
  const a = c - w / 2, q = p.shift(0, b), all = (P, o = {}) => pane(P, c, 0, w, h, v, { trim: CREAM, curtain: '#c86a4a', ...o }); pane(q, c, 0, w, h, v, { trim: CREAM, curtain: null, bars: false });
  gateway(H, q, a, w, h, v, { id, gate, shut: () => all(q), ajar: beyond => { beyond(); const half = h / 2, f = .055; for (const t of [0, .05]) q.shift(0, 0, .01 + t).rect(a, half + t * .6, w, half - t * .6, { fill: v.c(hue('#8d9b96', '#2c3a6c')), op: .5 }).polys([box2(a, half + t * .6, w, f), box2(a, h - f, w, f), box2(a, half, f, half), box2(a + w - f, half, f, half), box2(c - .018, half, .036, half), box2(a, half * 1.5 - .016, w, .032)], { fill: v.c(CREAM), stroke: v.ink, sw: .7 }); q.polys([box2(a - .02, 0, .05, h), box2(a + w - .03, 0, .05, h)], { fill: v.c(CREAM), stroke: v.ink, sw: .7 }); } });
}
/** The walls that shut the passages beside the house: planks as in the yard, a lock, and on the inside two bolts. They are blocks
 *  of the house itself, so that each hides of the other what it should. */
function screens(m) {
  const g = PLOT.z - H.z; SCREENS.forEach(({ rect: [a, b, c, d], h, door: [x, w, top] }, i) => {
    m.box([a, b, g], [c, d, g + h], bricks('#a0664a'), null, null, ['S', 'E', 'N', 'W'].map(k => `side ${i} ${k}`)).box([a, b - .05, g + h], [c, d + .05, g + h + .09], paint('#c9bd9f'), paint('#c9bd9f'), paint('#7d755f'));
    for (const inside of [false, true]) m.detail(`side ${i} ${inside ? 'N' : 'S'}`, [inside ? -c : a, g, inside ? -a : c, g + h], (P, v) => {
      const p = P.shift(0, g), o = (inside ? -x : x) - w / 2, n = 9, k = (w + .2) / n; p.polys(Array.from({ length: n }, (_, i) => box2(o - .1 + k * i, top, k, .2)), { fill: v.c('#b86a44'), stroke: v.ink, sw: .7 }).rect(o - .06, 0, w + .12, top, { fill: v.c('#3c5247'), stroke: v.ink, sw: 1 }); leaf(p.shift(0, 0, .01), o, .03, w, top - .05, v, { wood: '#4d6b5a', plain: true }); if (v.k < 14) return;
      const q = p.shift(0, 0, .03), iron = { fill: v.c(IRON), stroke: v.ink, sw: .6 }; if (inside) for (const z of [.36, top - .4]) q.rect(o + w - .32, z, .3, .045, iron).rect(o + w - .22, z - .03, .05, .105, iron); else q.rect(o + w - .2, .86, .14, .2, iron).poly(ring(o + w - .13, .95, .018, .028, 8), { fill: v.c('#c9a24a') });
    });
  });
}
/** The house: one floor over a plinth, stucco lined out as stone, slates, and the kitchen lower behind. */
export function home(T, { gates = [] } = {}) {
  const skin = tiers([[0, paint(PLINTH)], [Infinity, ashlar(HOME, { course: .4, wide: .95 })]]), side = tiers([[0, paint(dark(PLINTH, .06))], [Infinity, bricks('#a98a66')]]), roof = H.roofs[0];
  T.house({ name: 'home', rect: roof.rect, z: H.z, base: PLOT.z - H.z, low: roof.low, roof: { hip: roof.hip, top: roof.top, over: .35 }, wall: side, sides: { S: skin }, tiles: slates('#5f616c'), edge: '#efe4c8', stacks: H.chimneys.slice(0, 3), brick: '#8f5c42', reach: { S: 1.25, E: 1.2, W: 1.2 }, gates, H,
    more: m => { const c = paint('#cfc4a6'), t = paint('#ded4b8'); m.box([.25, -.6, PLOT.z - H.z], [2.15, .02, -.02], c, t).box([.3, -.95, PLOT.z - H.z], [2.1, -.58, -.2], c, t).box([.35, -1.25, PLOT.z - H.z], [2.05, -.93, -.36], c, t); m.box([.12, -.5, 2.66], [2.28, .02, 2.8], paint(CREAM), paint('#8d8f96'), paint(dark(CREAM, .4))); screens(m); },
    fronts: {
      S: (p, v) => { doorway(H, p, 1.2, 0, 1, 2.2, v, { gate: 91, id: 33, style: 'flat', wood: '#26334f', trim: CREAM, lit: true }); if (v.k > 9) { const q = p.shift(0, 0, .06); for (const x of [.34, 1.86]) q.rect(x, 0, .2, 2.66, { fill: v.c('#efe6cb'), stroke: v.ink, sw: .8 }); }
        pane(p, -2.4, .55, 1.5, 2.1, v, { trim: CREAM, curtain: '#e9e0c6', lit: true, hood: CREAM }); opening(p, 4.8, .55, 1.5, 2.1, v, 35, 79); p.shift(0, 0, .1).rect(3.77, 2.79, 2.06, .13, { fill: v.c(CREAM), stroke: v.ink, sw: .8 }); },
      N: (p, v) => { pane(p, -5.6, .75, 1.4, 1.85, v, { trim: 'brick', curtain: '#35568c', lit: true }); pane(p, 3.7, 1.3, .7, .9, v, { trim: 'brick', rows: 2, curtain: null }); } } });
  const K = H.roofs[1], wall = bricks('#a98a66');
  T.house({ name: 'kitchen', rect: K.rect, z: H.z, base: PLOT.z - H.z, low: K.low, roof: { lean: K.lean, top: K.top, over: .28 }, wall, tiles: slates('#5f616c'), edge: '#efe4c8', stacks: [[...H.chimneys[3], PLOT.z - H.z]], brick: '#8f5c42', reach: { N: .9, S: 0, E: .05, W: .05 }, gates, H,
    more: m => { const c = paint('#b9ae92'), t = paint('#cdc2a6'); m.box([.6, 11.78, PLOT.z - H.z], [1.8, 12.2, -.02], c, t).box([.6, 12.18, PLOT.z - H.z], [1.8, 12.55, -.24], c, t); },
    fronts: { N: (p, v) => { doorway(H, p, -1.2, 0, .9, 2.05, v, { gate: 74, id: 36, style: 'none', plain: true, wood: '#4d6b5a', trim: CREAM }); pane(p, .7, .95, 1.2, 1.2, v, { trim: 'brick', curtain: '#dfe6e2', lit: true, rows: 2 }); if (v.k > 14) { const q = p.shift(0, 0, .06); q.rect(2.2, .55, .1, 1.95, { fill: v.c('#4a4b52'), stroke: v.ink, sw: .8 }).rect(2.16, .5, .18, .08, { fill: v.c('#4a4b52'), stroke: v.ink, sw: .8 }).rect(2.2, -.62, .1, 1.1, { fill: v.c('#4a4b52'), stroke: v.ink, sw: .8 }); } } } });
}
/** The chapel: a box of yellow brick, a half circle of columns before its door, and a round tower with columns on it. */
function chapel(T) {
  const { body: B, high, porch: [px, py, R, h], tower: [tx, ty, r, top] } = CHURCH, S = '#ded3b4'; if (T.deep([px, py, 0]) < 1 && T.deep([B[0], B[1], 0]) < 1) return;
  T.house({ name: 'chapel', rect: B, low: high, roof: { axis: 'y', top: high + 3.2, over: .5 }, wall: bricks('#bfa273'), tiles: slates('#6a6b74'), edge: S, fronts: { S: (p, v) => { p.rect(B[0], high - 1.1, B[2] - B[0], .5, { fill: v.c(S), stroke: v.ink, sw: .7 }); for (const x of [B[0] + 2.4, B[2] - 2.4]) pane(p, x, 3, 1.5, 4.4, v, { trim: S, head: 'round', curtain: null, rows: 6 }); }, E: (p, v) => { for (let y = B[1] + 4; y < B[3] - 2; y += 4.6) pane(p, y, 3, 1.5, 4.4, v, { trim: S, head: 'round', curtain: null, rows: 6, lit: true, dim: true }); } } });
  T.add(ring(tx, ty, r + .3, r + .3, 16), [high + 3, top], s => { const c = T.tint([tx, ty, 0]), at = [tx, ty, 0], ringOf = (z0, z1, q, n) => { s.turned([[q * .74, z0], [q * .74, z1]], at, c('#a89a78'), { shine: .3 }); const e = s.camera.at, a0 = Math.atan2(e[1] - ty, e[0] - tx); for (let i = -Math.floor(n / 4); i <= n / 4; i++) { const a = a0 + i * 2 * Math.PI / n; s.turned([[.19, z0], [.16, z1 - .2], [.26, z1]], [tx + Math.cos(a) * q * .92, ty + Math.sin(a) * q * .92, 0], c('#efe6cc'), { hatch: false, line: .6 }); } };
    s.turned([[r + .25, high + 3], [r + .25, high + 3.4], [r + .4, high + 3.5], [r + .4, high + 3.8]], at, c('#c9b183'), { cap: c(S), shine: .3 }); ringOf(high + 3.8, high + 8.4, r, 12); s.turned([[r + .1, high + 8.4], [r + .25, high + 8.6], [r + .25, high + 9.1], [r * .8, high + 9.4]], at, c(S), { shine: .3 }); ringOf(high + 9.4, high + 12.4, r * .72, 8); s.turned([[r * .74, high + 12.4], [r * .84, high + 12.7], [r * .84, high + 13], [r * .5, high + 13.9], [.3, high + 14.4], [.3, top - 1.2], [0, top]], at, c(S), { shine: .3 }); }, 'chapel tower');
  T.add(box2(px - R, py - R, 2 * R, R - .1), [0, h + 1.6], s => { const c = T.tint([px, py - R, 0]), at = [px, py, 0], n = 6; for (const [q, z0, z1] of [[R + .9, PAVE, .36], [R + .5, .36, .6]]) steps(s, at, q, z0, z1, c('#cabf9f')); const deep = p => s.view([...p, 1])[1], posts = Array.from({ length: n }, (_, i) => Math.PI + (i + .5) * Math.PI / n).map(a => [px + Math.cos(a) * (R - .4), py + Math.sin(a) * (R - .4)]).sort((a, b) => deep(b) - deep(a)), post = p => s.turned([[.52, .6], [.42, .9], [.36, h - 1.5], [.55, h - 1.2], [.55, h - 1]], [...p, 0], c('#efe6cc'), { hatch: false, line: .7 }), behind = p => deep(p) > deep([px, py]) - 1;
    posts.filter(behind).forEach(post); s.turned([[R * .5, .6], [R * .5, h - 1]], at, c('#6f6656')); posts.filter(p => !behind(p)).forEach(post); s.turned([[R, h - 1], [R, h - .2], [R + .3, h], [R + .3, h + .25], [.4, h + 1.5]], at, c(S), { cap: c('#8d8f96') }); }, 'chapel porch');
}
/** A round step, face by face, so that whatever stands on it is behind its front edge and before its back one. */
function steps(s, [x, y], r, z0, z1, color, n = 28) {
  const sun = turned(TURN), e = s.camera.at, p = i => [x + Math.cos(i / n * 2 * Math.PI) * r, y + Math.sin(i / n * 2 * Math.PI) * r]; for (let i = 0; i < n; i++) { const [a, b] = [p(i), p(i + 1)], m = (i + .5) / n * 2 * Math.PI; if (Math.cos(m) * (e[0] - a[0]) + Math.sin(m) * (e[1] - a[1]) <= 0) continue; const q = dark(color, .12 + .16 * Math.max(0, -(Math.cos(m) * sun[0] + Math.sin(m) * sun[1]))); s.poly([[...a, z0], [...b, z0], [...b, z1], [...a, z1]], { fill: q, stroke: q, sw: .8 }).line([[...a, z0], [...b, z0]], { sw: .8 }); }
  s.poly(Array.from({ length: n }, (_, i) => [...p(i), z1]), { fill: color, stroke: INK, sw: .8 });
}
/** What is in the yard: the earth closet, the ash bin, the line, the tubs. */
function yard(T, { main }) {
  const [x0, y0, x1, y1, h] = YARD.privy, z = PLOT.z;
  T.house({ name: 'privy', rect: [x0, y0, x1, y1], z, base: 0, low: h - .4, roof: { lean: 'E', top: h, over: .12 }, wall: bricks('#9a634a'), tiles: slates('#6a6b74'), edge: '#8a7a5e', reach: .1, fronts: { E: (p, v) => { const c = (y0 + y1) / 2; p.rect(c - .42, 0, .84, 1.85, { fill: v.c('#4d6b5a'), stroke: v.ink, sw: 1 }).lines([1, 2, 3, 4].map(i => [[c - .42 + i * .168, 0], [c - .42 + i * .168, 1.85]]), { sw: .7, stroke: v.ink }).poly(ring(c, 1.58, .07, .07, 12), { fill: '#17131a', stroke: v.ink, sw: .6 }).rect(c + .28, .9, .05, .14, { fill: v.c(IRON), stroke: v.ink, sw: .6 }); } } });
  { const [a, b, c, d, k] = YARD.bin; T.house({ name: 'ash bin', rect: [a, b, c, d], z, base: 0, low: k, roof: { flat: 0 }, cope: null, wall: bricks('#9a634a'), top: '#6d5a44', reach: .02, fronts: { E: (p, v) => p.rect(b + .3, .02, .5, .34, { fill: v.c('#2a211e'), stroke: v.ink, sw: .9 }).rect(b + .3, .02, .5, .24, { fill: v.c('#6b5238'), stroke: v.ink, sw: .8 }) } }); }
  if (main) heap(T);
  // The line: from a hook in the wall of the kitchen to a post, propped in the middle.
  const A = [-2.66, 11.5, 2.55], B = [-3.9, 16.1, 2.45], at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t - .34 * Math.sin(Math.PI * t)]; T.add(ring(B[0], B[1], .08, .08, 8), [z, 2.7], s => { const c = T.tint(B); s.turned([[.06, z], [.05, 2.6]], [B[0], B[1], 0], c('#7a6044')).box([B[0] - .3, B[1] - .03, 2.42], [.6, .06, .07], c('#7a6044')); }, 'post');
  T.add([A.slice(0, 2), B.slice(0, 2)], [z, 2.7], s => { const c = T.tint(at(.5)), d = [B[0] - A[0], B[1] - A[1]], L = Math.hypot(...d), u = d.map(q => q / L), cloth = (t, w, h, color, draw) => { const p = at(t), P = s.plane([p[0], p[1], p[2]], [...u, 0]); P.poly([[0, 0], [w * .5, -.03], [w, .0], [w + .02, -h], [w * .66, -h + .05], [w * .33, -h - .03], [-.02, -h + .02]], { fill: c(color), stroke: INK, sw: 1 }).lines([[[w * .3, -.05], [w * .34, -h]], [[w * .64, -.05], [w * .6, -h + .04]]], { sw: .7, op: .45 }).lines([[[.05, .06], [.05, -.05]], [[w - .05, .06], [w - .05, -.05]]], { sw: 2.4, stroke: c('#a5815a') }); draw?.(P, w, h); };
    s.line(Array.from({ length: 13 }, (_, i) => at(i / 12)), { sw: 1.6, stroke: c('#5d5040') }); const m = at(.52); s.line([[m[0] + .2, m[1] + .25, z], m], { sw: 4.6 }).line([[m[0] + .2, m[1] + .25, z], m], { sw: 2.8, stroke: c('#9a7a52') }); cloth(.1, 1.15, 1.25, '#f1ead6'); cloth(.36, .5, .62, '#b8d0cc'); cloth(.56, .62, .85, '#e6dcc6', (P, w, h) => P.poly([[0, 0], [-.28, -.35], [-.18, -.46], [.02, -.28]], { fill: c('#e6dcc6'), stroke: INK, sw: 1 }).poly([[w, 0], [w + .28, -.35], [w + .18, -.46], [w - .02, -.28]], { fill: c('#e6dcc6'), stroke: INK, sw: 1 })); cloth(.78, .55, .5, '#a85a90'); }, 'washing');
  // A tin bath on its nail beside the kitchen window, and a broom.
  T.add([-2.5, 11.82, -1.75, 11.95], [.9, 2.3], s => { const p = s.plane([-1.85, 11.86, .9], [-1, 0, 0]), c = T.tint([-2, 11.9, 0]), o = [...arc(.3, .3, .3, .3, 180, 360, 12), ...arc(.3, .95, .3, .32, 0, 180, 12)]; p.poly(o, { fill: c('#a7adb0'), stroke: INK, sw: 1.2 }).poly(o.map(([a, b]) => [.3 + (a - .3) * .8, .62 + (b - .62) * .86]), { fill: c('#7d8488'), stroke: INK, sw: .8 }).lines([[[.16, .3], [.16, 1]], [[.44, .3], [.44, 1]]], { sw: .7, op: .5 }); }, 'tin bath');
  T.add(ring(...YARD.tub, .36, .36, 14), [z, z + .6], s => { const c = T.tint([...YARD.tub, 0]); s.turned([[.3, 0], [.36, .42], [.38, .44]], [...YARD.tub, z], c('#a07f58'), { cap: c('#7e97a0'), hatch: true }).turned([[.35, .3], [.365, .36]], [...YARD.tub, z], c('#5f666a')); }, 'tub');
}
/** The heap of rubbish that the game lets one search, and the torn note on it. */
function heap(T) {
  const [cx, cy] = YARD.pile, z = PLOT.z; T.add(ring(cx, cy, .88, .7, 16), [z, z + 1.1], s => {
    s.group({ 'data-object': 80 }, () => { const r = dice(80), sun = turned(TURN); s.poly(ring(cx - .12, cy, 1, .75, 26).map(p => [...p, z + .003]), { fill: '#241a2c', op: .3 });
      const mound = (R, h, c, a, b) => { const e = s.camera.at, n = 11, P = (t, k) => { const q = t * 2 * Math.PI / n, w = R * k * (.88 + .2 * Math.sin(t * 2.3 + a)); return [cx + a + Math.cos(q) * w, cy + b + Math.sin(q) * w * .8, z + h * (1 - k * k) + .03 * Math.sin(t * 3.1) * k]; }, F = []; for (let t = 0; t < n; t++) for (const [k0, k1] of [[1, .62], [.62, .25], [.25, 0]]) F.push([P(t, k0), P(t + 1, k0), P(t + 1, k1), P(t, k1)]); F.sort((p, q) => Math.hypot(q[0][0] - e[0], q[0][1] - e[1]) - Math.hypot(p[0][0] - e[0], p[0][1] - e[1])); for (const f of F) { const u = [f[1][0] - f[0][0], f[1][1] - f[0][1], f[1][2] - f[0][2]], v = [f[3][0] - f[0][0], f[3][1] - f[0][1], f[3][2] - f[0][2]], N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...N) || 1, lit = (N[0] * sun[0] + N[1] * sun[1] + N[2] * sun[2]) / l; if (N[0] * (e[0] - f[0][0]) + N[1] * (e[1] - f[0][1]) + N[2] * (e[2] - f[0][2]) <= 0) continue; const C = lit > .5 ? pale(c, .16) : lit > .2 ? c : dark(c, .28); s.poly(f, { fill: C, stroke: C, sw: 1 }); const d = [[], []]; for (let i = 0; i < 9; i++) { const a = r(), b = r(), m = f[0].map((p, j) => p + (f[1][j] - p) * a + (f[3][j] - p) * b); d[i % 2].push(ring(m[0], m[1], .02 + r() * .025, .02, 6).map(p => [...p, m[2] + .004])); } for (const [i, q] of d.entries()) for (const o of q) s.poly(o, { fill: i ? pale(C, .35) : dark(C, .4), stroke: INK, sw: .4 }); } };
      mound(.95, .66, '#6f6353', 0, 0); const top = (x, y) => z + .66 * Math.max(0, 1 - ((x * x + y * y / .64) / .88)); const bits = [[-.62, .1, '#8f9f5c'], [.6, .3, '#c9b48a'], [-.5, .42, '#7c3a5a'], [.05, -.35, '#a7adb0'], [-.4, .15, '#c9b48a'], [.34, .22, '#5f7f4a'], [.12, .42, '#b8452e'], [-.18, .4, '#e6dcc0'], [.45, -.02, '#3f6a66'], [-.02, .12, '#a5815a'], [.2, .05, '#d9a441'], [-.3, -.1, '#8a4a34']]; for (const [x, y, c] of bits) { const a = r.range(0, 6), h = top(x, y) + .02; s.poly([0, 1, 2, 3].map(i => { const q = a + i * 1.57; return [cx + x + Math.cos(q) * .13, cy + y + Math.sin(q) * .1, h + (i > 1 ? .07 : 0)]; }), { fill: c, stroke: INK, sw: .9 }); }
      s.turned([[.055, 0], [.06, .16], [.025, .22], [.03, .28]], [cx + .28, cy + .34, top(.28, .34)], '#3f5c44'); s.turned([[.09, 0], [.1, .17]], [cx - .42, cy + .3, top(-.42, .3)], '#a7adb0', { cap: '#4a4038' }); const e = [[cx - .3, cy + .05, top(-.3, .05) + .06], [cx + .06, cy - .1, top(.06, -.1) + .4]]; s.line(e, { sw: 5 }).line(e, { sw: 3, stroke: '#7a5636' }); });
    s.group({ 'data-object': 81 }, () => { const f = s.plane([cx + .02, cy + .34, top81()], [-.92, .2, .12], [.1, .32, 1]); for (const [d, u] of [[-.13, -.01], [.02, .03]]) { f.poly([[d, u], [d + .11, u + .01], [d + .11, u + .17], [d + .07, u + .15], [d + .03, u + .19], [d, u + .16]], { fill: '#fbf4dc', stroke: INK, sw: 1.1 }).lines([.04, .075, .11].map(b => [[d + .02, u + b], [d + .09, u + b]]), { sw: 1, stroke: '#26334f' }); } });
  }, 'rubbish');
  function top81() { return PLOT.z + .66 * Math.max(0, 1 - (.34 * .34 / .64) / .88) + .02; }
}
/** Bushes and flowers along the railings and under the windows. */
function garden(T) { const beds = [[-4.35, -.6, .9], [-3.6, -.5, .8], [3.2, -.5, .7], [6.5, -.55, .9], [-5.6, -2.8, .7], [7.7, -2.7, .6]]; for (const [x, y, w] of beds) shrub(T, x, y, w * .5, PLOT.z); }
function shrub(T, x, y, r, z, flowers = true) { T.add(ring(x, y, r, r * .7, 10), [z, z + r * 1.9], s => { const c = T.tint([x, y, z]), d = dice(Math.round(x * 31 + y * 17)), l = (n, k, w) => Array.from({ length: n }, () => { const a = d.range(0, 6.28), q = Math.sqrt(d()) * k, [u, v] = s.project([x, y, z + r * .85]), m = s.scale([x, y, z]); return ring(u + Math.cos(a) * q * r * m, v + Math.sin(a) * q * r * .85 * m, w * m, w * .7 * m, 6); }); const P = (list, st) => s.path(list.filter(o => s.shows(o)).map(o => 'M' + o.map(p => p.map(t => +t.toFixed(1)).join(' ')).join('L') + 'Z').join(''), st); s.poly(ring(x - .1, y, r * 1.1, r * .7, 18).map(p => [...p, z + .003]), { fill: '#241a2c', op: .3 }); if (T.deep([x, y, z]) < .6) return; P([ring(...s.project([x, y, z + r * .8]), r * s.scale([x, y, z]), r * .88 * s.scale([x, y, z]), 18)], { fill: c('#4a5c34'), stroke: INK, sw: 1 }); P(l(46, 1, .07), { fill: c('#6d8246'), stroke: INK, sw: .5 }); P(l(26, .8, .06), { fill: c('#8f9f5c') }); if (flowers) P(l(9, .85, .045), { fill: c(d() < .5 ? '#c8402e' : '#e9c56a'), stroke: INK, sw: .5 }); }, 'shrub'); }

/** Everything that stands here. `bare`: as it is seen from inside the house, without it, its yard gates or anybody. */
function all(T, { bare = false, id } = {}) {
  T.sky(); const lay = g => { if (g.kerbs) T.pavement(g.rect, { kerbs: g.kerbs, z: g.z }); else T.ground(g.kind, g.rect, { z: g.z, run: g.run, color: g.color }); };
  GROUNDS.filter(g => !g.z).forEach(lay); T.gutter([-40, STREET.kerb - .5, 44, STREET.kerb]).gutter([-96, STREET.far, 44, STREET.far + .5]); GROUNDS.filter(g => g.z).forEach(lay);
  // Paths to the other doors, and the shade under the railings.
  for (const b of BLOCKS) if (b.side === 'S') { const x = b.rect[0] + (b.rect[2] - b.rect[0]) * (b.door + .5) / b.bays; T.ground('grass', [b.rect[0], STREET.fence, b.rect[2], 0], { z: .12, bands: 2 }).ground('flags', [x - .6, STREET.fence, x + .6, 0], { z: .125, run: 'y', bands: 2 }); }
  for (const [i, b] of BLOCKS.entries()) terrace(T, { ...b, side: b.side, wood: WOODS[i % 6], step: .5, seed: b.seed, reach: { [b.side]: .9 } }); chapel(T);
  for (const w of WALLS) T.wall(w.a, w.b, w.h - (w.rails ? .09 : 0), { z: PLOT.z, rails: w.rails, color: '#a0664a' });
  for (const r of RAILS) T.rails(r.a, r.b, r.h, { z: PAVE }); for (const [x, y] of LAMPS) T.lamp([x, y]); for (const [x, y, h] of TREES) T.tree([x, y], h); T.pillarBox([-5.6, -5.5]);
  garden(T); yard(T, { main: id === 39 }); if (!bare) home(T, { gates: { 32: [91], 102: [79], 39: [74] }[id] });
}
OUTSIDE.of.camden = (s, { night }) => { const keep = s.glows; s.frame([0, 0, 0], TURN, () => { const T = new Town(s, { night, turn: TURN, seed: 5 }); all(T, { bare: true }); T.paint(); }); const lit = s.glows; uncovered(s, lit); s.glows = keep; return lit.filter(g => g.seen); };

/** Where they stand: on the pavement before the railings, on the grass before the wall, on the bricks of the yard. */
export const STAND = {
  32: { holmes: [3.7, -4.9], watson: [2.4, -5.1, false], lestrade: [5.3, -4.4], tricia: [4.7, -5.2, true], basil: [.4, -4.6] },
  102: { holmes: [5.3, -1.55], watson: [2.9, -2.6, false], lestrade: [3.05, -1.5], tricia: [5.6, -2.3, false], basil: [2.3, -2.2] },
  39: { holmes: [3.6, 15], watson: [2.5, 16.6, true], lestrade: [.4, 17, true], tricia: [4, 16.4], basil: [.9, 13.4] },
};
/** Holmes on the bricks of the yard, and Basil, who comes out of the kitchen. */
const FALLEN = { 39: { holmes: [4.3, 15.3], basil: [2.4, 15.6, true], dress: 'street' } };
const scene = (id, title, light) => townScene(id, title, view(id), { turn: TURN, gates: { 32: [91], 102: [79], 39: [74] }[id] }, T => { all(T, { id }); if (id === 32) T.cabs({ front: { at: [-3, -7.3], heading: 0 }, back: { at: [-10.4, -7.3], heading: 0 } }); T.people(STAND[id], { z: id === 32 ? PAVE : PLOT.z, over: FALLEN[id] }); }, light);
export const camdenStreet = scene(32, 'Camden Street', { warm: [520, 380] }), frontYard = scene(102, 'Basil’s front yard', { warm: [420, 380], wet: .6, mist: [] }), backYard = scene(39, 'Basil’s back yard', { warm: [760, 420], wet: 0, mist: [] });
