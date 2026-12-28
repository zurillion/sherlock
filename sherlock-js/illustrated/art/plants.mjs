// Trees, bushes and flowers, flat to the eye like the wings of a stage, each on its own spot. All
// of them are made of leafy lumps: the shade below, the colour, and the side where the light is.
import { INK, box2, dark, mix, pale, ring } from './kit.mjs';
import { SUN } from './light.mjs';

const BARK = '#5f4a36', LEAF = '#3a3f1e';
/** An outline of small round lobes. */
function lobes(cx, cy, rx, ry, r, n = 11, deep = .13, steps = 3) {
  const p = Array.from({ length: n }, (_, i) => { const a = (i + (r() - .5) * .5) / n * Math.PI * 2, q = .9 + r() * .16; return [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]; });
  return p.flatMap((a, i) => { const b = p[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = [m[0] + (m[0] - cx) * deep * 2, m[1] + (m[1] - cy) * deep * 2]; return Array.from({ length: steps }, (_, k) => { const t = k / steps, s = 1 - t; return [s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]; }); });
}
/** What every plant draws with: `u` across and `v` up, in metres from its foot. */
class Growth {
  constructor(s, at, { veil = c => c, night = false, sun = SUN, r }) {
    this.s = s; this.k = s.scale(at); [this.x, this.y] = s.project(at); const d = s.view(at)[1]; this.c = q => veil(q, d); this.r = r; this.night = night; this.side = Math.max(-1, Math.min(1, (sun[0] * s.cos - sun[1] * s.sin) * 1.25)); this.sw = +Math.max(.45, Math.min(1.2, this.k / 40)).toFixed(2);
  }
  p([u, v]) { return [this.x + u * this.k, this.y - v * this.k]; }
  poly(l, c, line = true) { this.s.poly2(l.map(q => this.p(q)), { fill: this.c(c), ...(line ? { stroke: this.c(LEAF), sw: this.sw, join: 'round' } : {}) }); return this; }
  line(l, c, w, op) { this.s.line2(l.map(q => this.p(q)), { stroke: this.c(c), sw: +(w * this.k).toFixed(2), op }); return this; }
  /** Many thin strokes in one. */
  strokes(list, c, sw = 1, op = .6) { let d = ''; for (const l of list) { const q = l.map(a => this.p(a)); d += `M${q.map(a => `${a[0].toFixed(1)} ${a[1].toFixed(1)}`).join('L')}`; } this.s.path(d, { stroke: this.c(c), sw, op, cap: 'round' }); return this; }
  dots(list, c) { let d = ''; const { k } = this; for (const [u, v, e] of list) { const [x, y] = this.p([u, v]), q = Math.max(.7, e * k); d += `M${(x - q).toFixed(1)} ${y.toFixed(1)}a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(2 * q).toFixed(1)} 0a${q.toFixed(1)} ${q.toFixed(1)} 0 1 0 ${(-2 * q).toFixed(1)} 0`; } this.s.path(d, { fill: this.c(c) }); return this; }
  /** One lump of leaves, with the light on its sunny side. */
  lump(cx, cy, rx, ry, color, { n, light = .16, ticks = 1, line = true, leaf = .1 } = {}) {
    const { r, k } = this, size = rx * k, N = n ?? (size < 9 ? 7 : size < 30 ? 9 : 13), T = size < 12 ? 2 : 3; this.poly(lobes(cx, cy, rx, ry, r, N, .13, T), color, line && size > 3); if (size < 11) return this;
    this.poly(lobes(cx + this.side * rx * .26, cy + ry * .26, rx * .62, ry * .56, r, Math.max(7, N - 3), .15, T), pale(color, light), false);
    if (ticks && size > 16) { const l = [], m = Math.min(70, Math.round(size * .55 * ticks)); for (let i = 0; i < m; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * .86, u = cx + Math.cos(a) * rx * q, v = cy + Math.sin(a) * ry * q, e = leaf * (.7 + r() * .6); l.push([[u - e, v - e * .3], [u, v + e * .35], [u + e, v - e * .3]]); } this.strokes(l, LEAF, Math.max(.6, Math.min(1.1, k / 55)), .5); } return this;
  }
  trunk(l, w0, w1, color = BARK) {
    const n = l.length - 1, side = m => l.map(([u, v], i) => [u + m * (w0 + (w1 - w0) * i / n) / 2 + (i ? 0 : m * w0 * .22), v]), q = [...side(-1), ...side(1).reverse()]; this.poly(q, color); if (w0 * this.k > 5) { const L = []; for (const t of [.2, .45, .7]) L.push(l.map(([u, v], i) => [u + (t - .5) * (w0 + (w1 - w0) * i / n) * (this.side > 0 ? -1 : 1), v])); this.strokes(L, INK, .8, .45); this.poly(side(this.side > 0 ? 1 : -1).flatMap(([u, v], i, a) => i ? [] : [a[0], a[n]]).concat([[l[n][0], l[n][1]], [l[0][0] + this.side * w0 * .18, l[0][1]]]), pale(color, .14), false); } return this;
  }
}

const KINDS = {
  tree(g, { h, r: R, t }) {
    const c = mix('#6f7f42', '#94984a', t), H = h * g.k, { r } = g; if (H < 16) { g.lump(0, h * .56, R, h * .42, dark(c, .1), { ticks: 0 }); return; }
    if (H > 90) g.trunk([[0, h * .26], [R * .4, h * .52]], h * .028, h * .014).trunk([[0, h * .28], [-R * .42, h * .55]], h * .026, h * .013); g.trunk([[0, -.1], [.04 * h * (t - .5), h * .32], [0, h * .5]], h * .05, h * .03);
    const m = H < 60 ? 3 : H < 260 ? 6 : 9, l = [[-R * .46, h * .44, R * .56, h * .15, .3], [R * .46, h * .46, R * .56, h * .16, .24], [0, h * .5, R * .64, h * .17, .26], [-R * .5, h * .62, R * .5, h * .16, .12], [R * .5, h * .64, R * .5, h * .16, .1], [0, h * .8, R * .6, h * .18, 0], [-R * .24, h * .68, R * .46, h * .14, .02], [R * .26, h * .7, R * .46, h * .14, 0], [R * .04, h * .58, R * .44, h * .13, .08]], order = m === 3 ? [2, 0, 5] : m === 6 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6, 7, 8];
    for (const i of order) { const [u, v, a, b, q] = l[i]; g.lump(u + (r() - .5) * R * .12, v + (r() - .5) * h * .03, a * (m === 3 ? 1.35 : 1), b * (m === 3 ? 1.3 : 1), dark(c, q)); }
  },
  beech(g, { h, r: R }) {
    const c = '#8a4038'; g.trunk([[0, h * .2], [R * .4, h * .42]], h * .035, h * .018, '#7d7468').trunk([[0, h * .22], [-R * .42, h * .44]], h * .034, h * .018, '#7d7468').trunk([[0, -.1], [0, h * .24], [.1, h * .42]], h * .062, h * .045, '#7d7468');
    for (const [u, v, a, b, q] of [[-.52, .32, .5, .12, .34], [.5, .33, .52, .12, .28], [0, .38, .6, .13, .3], [-.6, .48, .46, .13, .18], [.6, .5, .46, .13, .12], [0, .54, .6, .14, .14], [-.4, .66, .5, .13, .08], [.42, .68, .48, .13, .02], [0, .82, .52, .15, 0], [-.05, .69, .42, .11, .02], [.2, .52, .36, .1, .06]]) g.lump(u * R, v * h, a * R, b * h, dark(c, q), { light: .2 });
  },
  fir(g, { h, r: R, t }) {
    const c = mix('#41563a', '#566a40', t), n = h * g.k < 30 ? 3 : h * g.k < 110 ? 5 : 8, { r } = g; g.trunk([[0, -.1], [0, h * .3]], h * .035, h * .03); for (let i = 0; i < n; i++) { const a = .1 + .8 * i / n, w = R * (1 - a) * 1.12 + .08, b = a + 1.7 * (1 - a) / (n - i * .35), top = Math.min(1, b), m = Math.max(3, Math.round(5 * (1 - a) + 3)), low = [], q = c => c * h; for (let j = 0; j <= m * 2; j++) { const x = -1 + j / m; low.push([x * w * (j % 2 ? .97 : 1), q(a) + (j % 2 ? -.035 : .012) * h * (1 - a * .6) + Math.abs(x) * -.02 * h + r() * .01 * h]); } g.poly([...low, [w * .16, q(top) * .98], [0, q(Math.min(1, top + .02))], [-w * .16, q(top) * .98]], dark(c, .3 - .26 * i / n)); if (g.k * w > 12) { const l = []; for (let j = 0; j < 16; j++) { const x = (r() * 2 - 1) * w * .8, y = q(a) + r() * (top - a) * h * .5 * (1 - Math.abs(x / w)); l.push([[x, y + .12], [x + Math.sign(x) * .08, y]]); } g.strokes(l, LEAF, .8, .55).poly([low[g.side > 0 ? m * 2 - 1 : 1], [g.side * w * .3, q(a) + .02 * h], [0, q(top) * .97]], pale(c, .12), false); } }
  },
  bush(g, { h, r: R, t }) { const c = mix('#61763a', '#8b9348', t); g.lump(-R * .4, h * .36, R * .6, h * .4, dark(c, .26)).lump(R * .42, h * .38, R * .58, h * .42, dark(c, .18)).lump(0, h * .56, R * .66, h * .46, c); },
  rhododendron(g, { h, r: R }) {
    const c = '#4d6a3c'; for (const [u, v, a, b, q] of [[-.62, .3, .42, .32, .3], [.62, .32, .42, .34, .24], [0, .34, .6, .36, .28], [-.36, .62, .44, .32, .08], [.4, .64, .42, .32, .04], [0, .78, .4, .26, 0]]) g.lump(u * R, v * h, a * R, b * h, dark(c, q), { leaf: .13, ticks: 1.3 });
    const l = [], { r } = g; for (let i = 0; i < 26; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * .8, u = Math.cos(a) * q * R, v = h * .54 + Math.sin(a) * q * h * .44; for (let j = 0; j < 5; j++) { const e = j / 5 * 6.28; l.push([[u, v], [u + Math.cos(e) * .13, v + Math.sin(e) * .09]]); } } if (g.k > 22) g.strokes(l, '#1f2c18', 1.2, .6);
  },
  /** The monkey puzzle: a straight trunk and whorls of ropes that droop and turn up at the end. */
  araucaria(g, { h, r: R }) {
    const c = '#4b6a45', { r } = g, rope = (l, w) => { g.line(l, '#1d2616', w * 1.35); g.line(l, c, w); if (w * g.k > 5) g.line(l.map(([u, v]) => [u + g.side * w * .16, v + w * .2]), pale(c, .2), w * .34); }; g.trunk([[0, -.1], [0, h * .95]], h * .042, h * .02, '#6d6152');
    if (R * g.k > 40) { const l = []; for (let z = .1; z < h * .9; z += .16) l.push([[-.1, z], [.1, z + .02]]); g.strokes(l, INK, .8, .5); }
    const n = 9; for (let i = 0; i < n; i++) { const t = i / (n - 1), z = h * (.24 + .7 * t), w = R * (1.02 - .82 * t ** 1.6), m = 7 - Math.round(t * 2); for (const j of Array.from({ length: m }, (_, j) => j).sort((a, b) => Math.abs(b - (m - 1) / 2) - Math.abs(a - (m - 1) / 2))) { const x = (j / (m - 1) * 2 - 1) * w * (.96 + r() * .1), sag = .34 * (1 - t) + .06, up = .34 + .2 * t, L = Array.from({ length: 9 }, (_, k) => { const q = k / 8; return [x * q, z - sag * Math.sin(q * Math.PI * .8) * R * .5 + up * q ** 3 * R * .42]; }); rope(L, .15 - .05 * t); if (Math.abs(x) > w * .4 && g.k > 14) for (const m2 of [.45, .7]) { const a = L[Math.round(m2 * 8)]; rope([a, [a[0] + Math.sign(x) * .24, a[1] - .05], [a[0] + Math.sign(x) * .42, a[1] + .14]], .1 - .03 * t); } } }
    rope([[0, h * .9], [0, h]], .13);
  },
  /** The cedar of Lebanon: flat shelves of dark blue green on a trunk that parts in two. */
  cedar(g, { h, r: R }) {
    const c = '#46614f', { r } = g; g.trunk([[.1, h * .16], [R * .2, h * .48], [R * .3, h * .76]], h * .042, h * .014, '#6b5a4c').trunk([[0, -.1], [0, h * .26], [-R * .08, h * .6], [-R * .06, h * .9]], h * .07, h * .016, '#6b5a4c');
    const shelf = (u, v, w, d, q) => { const n = Math.max(6, Math.round(w * g.k / 13)), up = [], low = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, e = Math.sqrt(Math.max(0, 1 - t * t)); up.push([u + t * w, v + d * e * (.8 + r() * .5)]); low.push([u + t * w, v - d * .3 * e - (i % 2 ? .07 : 0)]); } g.line([[u * .2, v - h * .07], [u * .7, v - d * .2]], '#6b5a4c', .1).poly([...up, ...low.reverse()], dark(c, q)); g.poly(up.map(([a, b], i) => [a * .96 + u * .04, b - .02 * i % 1]).concat([...up].reverse().map(([a, b]) => [a, v + (b - v) * .45])), pale(c, .1 - q * .3), false); const l = []; for (let i = 0; i < Math.min(60, w * g.k / 5); i++) { const t = r() * 1.8 - .9, y = v + d * Math.sqrt(1 - t * t) * r() * .8; l.push([[u + t * w, y], [u + t * w + .05, y + .1]]); } if (g.k > 12) g.strokes(l, '#1c2a20', .8, .6); };
    for (const [u, v, w, d, q] of [[-.55, .3, .5, .035, .3], [.6, .34, .5, .035, .26], [-.02, .41, .62, .04, .3], [-.62, .49, .46, .04, .14], [.62, .53, .44, .04, .1], [.02, .6, .66, .045, .16], [-.42, .7, .5, .045, .06], [.48, .73, .42, .045, .02], [0, .82, .5, .05, .04], [-.06, .93, .34, .05, 0]]) shelf(u * R, v * h, w * R, d * h, q);
  },
  /** The giant sequoia, twenty years old: a tall narrow cone, bare and red at the foot. */
  sequoia(g, { h, r: R }) {
    const c = '#54703f', n = 13; g.trunk([[0, -.1], [0, h * .16], [0, h * .5]], h * .075, h * .03, '#8d4f35'); for (let i = 0; i < n; i++) { const t = i / n, w = R * (1 - t) ** .8 * (.92 + g.r() * .16), z = h * (.12 + .84 * t); for (const m of [-1, 1]) g.lump(m * w * .42, z + g.r() * .1 * h / n, w * .62, h * .058 * (1.15 - t * .4), dark(c, .3 - .22 * t), { light: .1, ticks: .7 }); g.lump(0, z + h * .02, w * .5, h * .05, dark(c, .16 - .14 * t), { light: .16, ticks: .7 }); } g.lump(0, h * .965, R * .1, h * .04, c, { ticks: 0 });
  },
  /** The weeping willow: a dome, and curtains of thin leaves that come down to the water. */
  weeping(g, { h, r: R }) {
    const c = '#8b9a4c', { r } = g; g.trunk([[-.1, h * .28], [R * .42, h * .66]], h * .04, h * .02, '#6b5a44').trunk([[-.1, h * .3], [-R * .5, h * .68]], h * .036, h * .018, '#6b5a44').trunk([[0, -.1], [-.12, h * .3], [.05, h * .58]], h * .085, h * .045, '#6b5a44'); g.lump(0, h * .74, R * .84, h * .22, dark(c, .28), { light: .06 });
    const drape = (x, w, top, low, q) => { const n = 7, T = u => h * top - ((x + u) / R) ** 2 * h * .2, a = [], b = []; for (let i = 0; i <= n; i++) { const u = (i / n - .5) * w; a.push([x + u, T(u)]); b.push([x + u * 1.04 + x * .04, h * low + (i % 2 ? .22 : 0) + r() * .16]); } const l = []; for (let i = 0; i < w * 16; i++) { const t = r(), u = (t - .5) * w * .94, v = T(u) - r() * .8, e = h * low + .1 + r() * h * .22; l.push([[x + u, v], [x + u * 1.02 + x * .02, (v + e) / 2], [x + u * 1.03 + x * .035, e]]); } g.poly([...a, ...b.reverse()], dark(c, q)); if (g.k > 9) g.strokes(l, LEAF, .8, .5); };
    for (const [x, w, top, low, q] of [[-.86, .4, .86, .14, .26], [.86, .4, .86, .16, .2], [-.56, .5, .94, .1, .16], [.58, .5, .94, .12, .1], [-.24, .44, 1, .3, .06], [.26, .5, 1, .26, 0], [0, .3, 1.01, .42, .02]]) drape(x * R, w * R, top, low, q);
  },
  /** Yew clipped to a cone. */
  yew(g, { h, r: R }) {
    const c = '#3f5636', { r } = g, n = 12, side = m => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [m * R * (1 - t) ** .86 * (1 + (r() - .5) * .05) + m * .03, .12 + t * (h - .12)]; }), a = side(-1), b = side(1); g.trunk([[0, -.1], [0, .3]], .2, .2).poly([[-R * .8, .02], ...a, ...b.reverse(), [R * .8, .02]], c); g.poly([[g.side * R * .1, .1], ...a.map(([, v], i) => [g.side * R * (1 - i / n) ** .86 * .92, v]), [0, h * .96]], pale(c, .15), false); const l = []; for (let i = 0; i < 130; i++) { const t = r() ** 1.5, u = (r() * 2 - 1) * R * .94 * (1 - t) ** .86; l.push([[u, .14 + t * (h - .2)], [u + .04, .2 + t * (h - .2)]]); } if (g.k > 12) g.strokes(l, '#16210f', .9, .6);
  },
  /** A willow cut back to its head every few winters. */
  pollard(g, { h, r: R }) {
    const c = '#8f9e58', { r } = g, z = h * .46; g.trunk([[0, -.1], [.06, z * .5], [0, z]], .62, .7, '#6d5c48').lump(0, z + .05, .56, .28, '#5d4d3c', { light: .06, ticks: 0 }); const l = [], tips = []; for (let i = 0; i < 26; i++) { const a = (i + r()) / 26 * 2.7 - 1.35, L = (h - z) * (.8 + r() * .3), u = Math.sin(a) * L * R / (h - z) * .95, v = z + Math.cos(a) * L * .96; l.push([[Math.sin(a) * .3, z + .16], [u * .6, z + (v - z) * .66], [u, v]]); tips.push([u, v]); } for (const q of l) g.line(q, '#6f6a3e', .045); for (const [i, [u, v]] of tips.entries()) if (i % 2) g.lump(u * .66, z + (v - z) * .7, .3, .52, dark(c, .24), { light: .08 }); for (const [i, [u, v]] of tips.entries()) if (!(i % 2)) g.lump(u * .9, z + (v - z) * .88, .24, .46, dark(c, r() * .14), { light: .14 });
  },
  apple(g, { h, r: R }) {
    const c = '#7b8c46', { r } = g; g.trunk([[.04, h * .26], [R * .5, h * .55]], .15, .08).trunk([[.04, h * .28], [-R * .5, h * .58]], .14, .08).trunk([[0, -.1], [.12, h * .2], [.02, h * .44]], .3, .2); for (const [u, v, a, b, q] of [[-.5, .5, .5, .16, .26], [.5, .52, .5, .16, .2], [0, .56, .6, .17, .2], [-.34, .72, .5, .16, .06], [.4, .74, .46, .16, .02], [0, .84, .46, .14, 0]]) g.lump(u * R, v * h, a * R, b * h, dark(c, q)); g.dots(Array.from({ length: 30 }, () => { const a = r() * 6.28, q = Math.sqrt(r()) * .88; return [Math.cos(a) * q * R * .92, h * .66 + Math.sin(a) * q * h * .27, .055]; }), '#c23b2c');
  },
};
/** One plant, on its spot: `at` with its height above the sea. */
export function plant(s, P, at, o) { s.stand(at, () => KINDS[P.kind](new Growth(s, at, o), P)); }

// ------------------------------------------------------------------ what is lower than a person
export const FLOWERS = {
  /** A rose budded on a tall stem: a round head at the height of the chest. */
  rose(g, { t }) { const { r } = g, h = 1.25 + t * .2, c = ['#c2314a', '#e58a96', '#f1e2b8', '#d9566a'][Math.floor(t * 4) % 4]; g.line([[0, -.02], [0, h - .2]], '#5a4630', .045).line([[.05, -.02], [.05, h - .1]], '#7a5a3a', .02).lump(0, h, .34, .3, '#4f6b38', { leaf: .05 }); g.dots(Array.from({ length: 13 }, () => { const a = r() * 6.28, q = Math.sqrt(r()) * .27; return [Math.cos(a) * q, h + Math.sin(a) * q * .9, .05]; }), c).dots(Array.from({ length: 6 }, () => [(r() - .5) * .4, h + (r() - .5) * .34, .022]), pale(c, .5)); },
  /** A mixed border: something low and grey, something tall and coloured. */
  border(g, { t }) { const { r } = g, k = Math.floor(t * 5) % 5, c = ['#b0417a', '#7d6bb5', '#d9a13a', '#c2503a', '#e6dcc0'][k], h = [.75, .9, .7, .55, 1][k]; g.lump(0, h * .34, .36, h * .36, mix('#5f7a3c', '#8a965a', t), { leaf: .05 }); const l = [], d = []; for (let i = 0; i < 12; i++) { const u = (r() - .5) * .66, v = h * (.6 + r() * .5); l.push([[u * .5, h * .3], [u, v]]); d.push([u, v, .05]); if (k === 1 || k === 4) d.push([u, v - .08, .04], [u, v - .15, .035]); } g.strokes(l, '#4b5c2c', 1, .8).dots(d, c); },
  /** Hollyhocks, kept low: thin spires, open flowers below, smaller and smaller, and green buds at the tip. */
  hollyhock(g, { t }) {
    const { r } = g, h = .95 + t * .25, [c, eye] = [['#a83250', '#5a1426'], ['#d9808f', '#8a2a44'], ['#c65a72', '#6d1a30'], ['#7c2740', '#e0b25a']][Math.floor(t * 4) % 4]; g.lump(0, .15, .24, .16, '#5f7a3c', { leaf: .05 });
    for (const u of [-.13, .02, .15]) {
      const H = h * (.8 + r() * .22), at = v => u * (.35 + .65 * v / H), low = .32, open = H * .84, d = [], e = [], buds = [], leaves = []; g.line([[u * .35, 0], [u, H]], '#5c7038', .014);
      for (let v = low, i = 0; v < open; i++) { const k = (v - low) / (open - low), q = .036 * (1 - k * .55), x = at(v) + (i % 2 ? 1 : -1) * q * .55; d.push([x, v, q]); e.push([x, v, q * .32]); if (i % 3 === 0) leaves.push([[at(v), v - .03], [at(v) + (i % 2 ? -1 : 1) * .07, v - .015]]); v += q * 1.55; }
      for (let v = open; v < H; v += .03) buds.push([at(v) + (r() - .5) * .012, v, .011]); g.strokes(leaves, '#5f7a3c', Math.max(.8, g.k * .02), 1).dots(d, c).dots(buds, '#7d8f4a'); if (g.k > 45) g.dots(e, eye);
    }
  },
  lavender(g) { const { r } = g, l = [], d = []; g.lump(0, .2, .38, .2, '#8c9a72', { leaf: .04 }); for (let i = 0; i < 26; i++) { const u = (r() - .5) * .8, v = .4 + r() * .22 - u * u * .4; l.push([[u * .5, .2], [u, v]]); d.push([u, v, .024], [u, v - .05, .022]); } g.strokes(l, '#74805a', .9, .8).dots(d, '#7a64a8'); },
  /** Rushes, bulrushes and loosestrife along the water. */
  rush(g, { t }) { const { r } = g, l = [], n = g.k > 40 ? 16 : 9; for (let i = 0; i < n; i++) { const u = (r() - .5) * .8, lean = (r() - .5) * .5, h = .7 + r() * .75, w = .022; l.push([[u - w, -.1], [u + lean * .4 - w, h * .6], [u + lean, h], [u + lean * .4 + w, h * .6], [u + w, -.1]]); } l.forEach((q, i) => g.poly(q, mix('#6d7f3e', '#93994f', (i * .37 + t) % 1), g.k > 24)); if (t > .45) for (let i = 0; i < 3; i++) { const u = (r() - .5) * .6, h = 1.2 + r() * .4; g.line([[u, 0], [u + .04, h]], '#6f7a40', .016).line([[u + .037, h - .28], [u + .04, h - .08]], '#5b3823', .055); } else if (t < .2) { const d = []; for (let i = 0; i < 4; i++) { const u = (r() - .5) * .7; for (let v = .7; v < 1.15; v += .07) d.push([u + (r() - .5) * .03, v, .035]); } g.dots(d, '#a44a86'); } },
};
export function flower(s, kind, at, t, o) { s.stand(at, () => FLOWERS[kind](new Growth(s, at, o), { t })); }
/** Leaves over a flat surface, such as a hedge or the wall behind a climber: small marks of three tones, in its own measures. */
export function foliage(p, area, n, c, r, { size = .1, tones = [.3, .1, -.14], v = q => q } = {}) { const all = tones.map(() => []); for (let i = 0; i < n; i++) { const [x, y] = area(r), a = r() * 6.283, e = size * (.6 + r() * .8); all[i % tones.length].push([[x, y], [x + Math.cos(a - .5) * e * .6, y + Math.sin(a - .5) * e * .6], [x + Math.cos(a) * e, y + Math.sin(a) * e], [x + Math.cos(a + .5) * e * .6, y + Math.sin(a + .5) * e * .6]]); } all.forEach((l, i) => p.polys(l, { fill: v(tones[i] < 0 ? pale(c, -tones[i]) : dark(c, tones[i])) })); }
export { Growth, box2, lobes, ring };
