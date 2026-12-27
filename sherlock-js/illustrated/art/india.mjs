// What a major brings home from India: arms on the wall, brass and black metal on the shelves, a tiger on
// the floor. Each thing is after one that a museum keeps; the sources are in ACCURATEZZA-STORICA.md.
import { BRASS, IRON, rod } from './furniture.mjs';
import { INK, arc, box2, dark, pale, ring, trace } from './kit.mjs';

export const TEAK = '#8a5530', BRONZE = '#6f6a3f', BIDRI = '#2b2a31', SILVER = '#c9ced0', STEEL = '#aeb6ba';
const turn = (x, z, a) => { const c = Math.cos(a / 57.2958), s = Math.sin(a / 57.2958); return l => l.map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]); };

/** A dhal: a round shield of hide, lacquered, with four bosses and a crescent. */
export function dhal(p, x, z, r) {
  const q = p.shift(0, 0, .05); q.poly(ring(x + .015, z - .02, r * 1.03, r * 1.03, 36), { fill: '#241a16', op: .45 }).poly(ring(x, z, r, r, 36), { fill: '#3a2320', stroke: INK, sw: 1.3 }).poly(ring(x, z, r * .92, r * .92, 34), { stroke: BRASS, sw: 2.2 }).poly(ring(x, z, r * .8, r * .8, 32), { stroke: '#8a4a34', sw: 1.2 });
  q.polys(Array.from({ length: 16 }, (_, i) => ring(x + Math.cos(i * Math.PI / 8) * r * .86, z + Math.sin(i * Math.PI / 8) * r * .86, r * .028, r * .028, 6)), { fill: BRASS });
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) q.shift(0, 0, .02).poly(ring(x + a * r * .32, z + b * r * .32, r * .13, r * .13, 16), { fill: BRASS, stroke: INK, sw: 1 }).poly(ring(x + a * r * .32 - r * .03, z + b * r * .32 + r * .03, r * .045, r * .045, 10), { fill: '#fbe9b4' });
  q.shift(0, 0, .02).poly([...arc(x, z + r * .02, r * .15, r * .15, 200, 340, 10), ...arc(x, z + r * .07, r * .13, r * .11, 340, 200, 10)], { fill: BRASS, stroke: INK, sw: .8 }).lines([arc(x, z, r * .62, r * .62, 105, 165, 10)], { stroke: '#e8c9a8', sw: 2.4, op: .55 });
}
/** A talwar: a curved sabre with a disc on its hilt. `a`: the way it points, in degrees; `flip` turns its edge. */
export function talwar(p, x, z, a, { l = .9, flip = 1, sheath } = {}) {
  const T = turn(x, z, a), q = p.shift(0, 0, .03), Y = l_ => l_.map(([u, v]) => [u, v * flip]), curve = (k, o) => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [t * l, .16 * l * t * t + o * k(t)]; }), w = t => .021 * (t > .9 ? (1 - t) * 10 : 1);
  q.poly(T(Y([...curve(w, 1), ...curve(w, -1).reverse()])), { fill: sheath ?? STEEL, stroke: INK, sw: 1.1 }); if (!sheath) q.lines([T(Y(curve(w, .25)))], { stroke: '#f2f5f2', sw: 1, op: .8 }); else q.polys([T(Y([[l * .3, .16 * l * .09 - .024], [l * .36, .16 * l * .13 - .024], [l * .36, .16 * l * .13 + .024], [l * .3, .16 * l * .09 + .024]]))], { fill: BRASS, stroke: INK, sw: .7 });
  q.poly(T(Y([[-.012, -.06], [.012, -.06], [.014, .06], [-.014, .06]])), { fill: BRASS, stroke: INK, sw: .9 }).poly(T(Y([[-.012, -.014], [-.05, -.024], [-.09, -.013], [-.09, .013], [-.05, .024], [-.012, .014]])), { fill: BRASS, stroke: INK, sw: .9 }).poly(T(Y([[-.105, -.045], [-.09, -.045], [-.09, .045], [-.105, .045]])), { fill: BRASS, stroke: INK, sw: .9 }).lines([T(Y([[-.012, -.055], [-.05, -.075], [-.095, -.045]]))], { sw: 3 }).lines([T(Y([[-.012, -.055], [-.05, -.075], [-.095, -.045]]))], { sw: 1.5, stroke: BRASS });
}
/** A katar: a dagger to punch with, held by a bar across. */
export function katar(p, x, z, a, l = .34) {
  const T = turn(x, z, a), q = p.shift(0, 0, .03); q.poly(T([[0, -.045], [l * .62, -.012], [l * .66, 0], [l * .62, .012], [0, .045]]), { fill: STEEL, stroke: INK, sw: 1 }).lines([T([[.01, 0], [l * .6, 0]])], { sw: .8 }).polys([T([[0, -.045], [-l * .36, -.04], [-l * .36, -.028], [0, -.03]]), T([[0, .045], [-l * .36, .04], [-l * .36, .028], [0, .03]]), T([[-l * .12, -.034], [-l * .09, -.034], [-l * .09, .034], [-l * .12, .034]]), T([[-l * .2, -.034], [-l * .17, -.034], [-l * .17, .034], [-l * .2, .034]])], { fill: BRASS, stroke: INK, sw: .8 });
}
/** Horns of a blackbuck on a wooden shield: they turn like a screw. */
export function horns(p, x, z, k = 1) {
  const q = p.shift(0, 0, .02); q.poly([[-.075, .06], [0, .08], [.075, .06], [.07, -.04], [0, -.12], [-.07, -.04]].map(([a, b]) => [x + a * k, z + b * k]), { fill: TEAK, stroke: INK, sw: 1.1 }).poly(ring(x, z + .015 * k, .04 * k, .035 * k, 12), { fill: '#d8c9a0', stroke: INK, sw: .8 });
  for (const m of [-1, 1]) { const at = t => [x + m * (.018 + .2 * t + .018 * Math.sin(t * 16)) * k, z + (.04 + .5 * t) * k], w = t => .02 * (1 - t * .85) * k, l = Array.from({ length: 25 }, (_, i) => i / 24); p.shift(0, 0, .06).poly([...l.map(t => [at(t)[0] - w(t), at(t)[1]]), ...l.map(t => [at(t)[0] + w(t), at(t)[1]]).reverse()], { fill: '#3a302b', stroke: INK, sw: .8 }).lines(l.filter((_, i) => i % 2 && i < 22).map(t => [[at(t)[0] - w(t), at(t)[1] - .006], [at(t)[0] + w(t), at(t)[1] + .008]]), { stroke: '#8d7f6c', sw: .9 }); }
}
/** The lord of the dance, in his ring of flames: a small bronze. `q` is a piece of furniture, [x, y, z] where it stands. */
export function dancer(q, [x, y, z], k = 1) {
  q.box([x - .075 * k, y - .04 * k, z], [.15 * k, .08 * k, .03 * k], BRONZE); q.add([x - .15 * k, y - .012, x + .15 * k, y + .012], [z + .03 * k, z + .42 * k], s => {
    const f = s.plane([x, y - .006, z + .03 * k]), K = l => l.map(([a, b]) => [a * k, b * k]), c = BRONZE, hi = pale(c, .22), limb = (l, w = 5) => f.lines([K(l)], { sw: w * k + 1.6 }).lines([K(l)], { sw: w * k, stroke: hi });
    const m = s.scale([x, y, z]) / 100, thick = v => Math.max(1.2, v * m);
    f.lines([K(arc(0, .2, .155, .175, -72, 252, 34))], { sw: thick(3.4) + 1.6 }).lines([K(arc(0, .2, .155, .175, -72, 252, 34))], { sw: thick(3.4), stroke: c }); f.polys(Array.from({ length: 19 }, (_, i) => { const a = (-60 + i * 300 / 18) / 57.3, X = Math.cos(a), Z = Math.sin(a); return K([[X * .15 - Z * .012, .2 + Z * .17 + X * .012], [X * .19, .2 + Z * .215], [X * .15 + Z * .012, .2 + Z * .17 - X * .012]]); }), { fill: hi, stroke: INK, sw: .6 });
    f.poly(K([[-.07, .0], [.06, 0], [.07, .025], [.02, .04], [-.05, .035]]), { fill: dark(c, .2), stroke: INK, sw: .7 }); const L = (l, w) => limb(l, thick(w)); L([[.0, .15], [.012, .09], [-.012, .035]], 3.6); L([[.0, .15], [-.06, .14], [-.075, .085]], 3.2); L([[0, .255], [.07, .255], [.1, .3]], 2.4); L([[0, .255], [-.07, .26], [-.1, .305]], 2.4); L([[0, .25], [.05, .215], [.075, .235]], 2.4); L([[0, .25], [-.02, .205], [-.075, .175]], 2.4);
    f.poly(K([[-.028, .26], [.028, .26], [.018, .2], [.026, .15], [-.024, .15], [-.018, .2]]), { fill: hi, stroke: INK, sw: .8 }).poly(K(ring(0, .29, .02, .024, 12)), { fill: hi, stroke: INK, sw: .8 }).poly(K([[-.02, .305], [.02, .305], [.008, .345], [-.008, .345]]), { fill: hi, stroke: INK, sw: .7 }).lines([K([[-.02, .3], [-.07, .325]]), K([[.02, .3], [.07, .325]])], { sw: 1.2 });
  });
}
/** A hookah: a black bell inlaid with silver, its stem, the bowl for the coals, and the snake of the pipe. */
export function hookah(v, [x, y, z = 0], { k = 1, to = [.32, -.1] } = {}) {
  return v.put('hookah', [x, y, z], 0, ring(0, 0, .16 * k, .16 * k, 14), .82 * k, q => {
    q.turned([[.12, 0], [.145, .02], [.15, .07], [.12, .14], [.06, .19], [.04, .22], [.055, .235]].map(p => p.map(t => t * k)), [0, 0, 0], BIDRI, { shine: .6 }); q.add([-.15 * k, -.151 * k, .15 * k, -.15 * k], [.02, .16 * k], s => { const [a, b] = s.project([0, 0, .075 * k]), m = s.scale([0, 0, .075 * k]) * k; s.path(Array.from({ length: 9 }, (_, i) => { const t = (-68 + i * 17) / 57.3, X = a + Math.sin(t) * .147 * m, Y = b + (Math.cos(t) * .147 * m * .12); return `M${X.toFixed(1)} ${(Y - .035 * m).toFixed(1)}l${(.012 * m).toFixed(1)} ${(.03 * m).toFixed(1)}l${(-.012 * m).toFixed(1)} ${(.03 * m).toFixed(1)}l${(-.012 * m).toFixed(1)} ${(-.03 * m).toFixed(1)}z`; }).join(''), { fill: SILVER }); });
    q.turned([[.016, .235], [.022, .3], [.014, .33], [.026, .38], [.014, .42], [.02, .5], [.012, .56], [.02, .6], [.05, .61], [.052, .62], [.02, .625]].map(p => p.map(t => t * k)), [0, 0, 0], BRASS); q.turned([[.02, .625], [.045, .66], [.055, .7], [.058, .72]].map(p => p.map(t => t * k)), [0, 0, 0], '#8a4a34', { cap: '#3a2a24' });
    q.add([.05, -.14, .16 * k, .0], [0, .4 * k], s => { const c = trace(`M.02 .36 C.2 .46 .26 .3 .2 .16 C.15 .04 .05 .1 .12 .02`, 9).map(([u, w]) => [u * k * 1.0, -.06 - u * .4 * k, w * k]); s.line(c, { sw: 6 }).line(c, { sw: 3.8, stroke: '#8f2c35' }); void to; });
  });
}
/** A tray of Benares brass, with rings of leaves beaten into it, on legs that fold. */
export function tray(v, [x, y], { r = .34, h = .48, on } = {}) {
  return v.put('brass table', [x, y], 0, ring(0, 0, r, r, 18), h, (q, o) => {
    for (const a of [20, 80, 140, 200, 260, 320]) { const c = Math.cos(a / 57.3), s = Math.sin(a / 57.3), d = Math.cos((a + 52) / 57.3), e = Math.sin((a + 52) / 57.3); rod(q, [c * r * .8, s * r * .8, 0], [d * r * .78, e * r * .78, h - .03], .016, '#4a2e20'); }
    q.turned([[r * .97, h - .03], [r, h - .015], [r, h]], [0, 0, 0], BRASS, { cap: pale(BRASS, .12) }); q.add(ring(0, 0, r * .95, r * .95, 14), [h, h + .001], s => { const f = s.floor(h + .001); for (const k of [.9, .66, .34]) f.poly(ring(0, 0, r * k, r * k, 30), { stroke: '#8a5a1c', sw: 1 }); f.polys(Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI / 7, R = r * .78, u = Math.cos(a), w = Math.sin(a); return [[u * (R - .035), w * (R - .035)], [u * R - w * .03, w * R + u * .03], [u * (R + .035), w * (R + .035)], [u * R + w * .03, w * R - u * .03]]; }), { fill: '#a8701f', stroke: '#6b4414', sw: .5 }); }); on?.(q, o, h);
  });
}
/** A sun helmet of cork, with its cloth twisted round it. */
export const helmet = (q, [x, y, z], k = 1) => { q.turned([[.155, 0], [.17, .006], [.16, .02], [.115, .04], [.11, .075], [.09, .12], [.05, .15], [.014, .16], [.016, .175], [.004, .185]].map(p => p.map(t => t * k)), [x, y, z], '#efe8d2', { shine: .5 }); q.turned([[.117, .042], [.122, .055], [.114, .072]].map(p => p.map(t => t * k)), [x, y, z], '#c9b483'); };
/** A Bombay box: ivory, ebony and tin in little stars. */
export function bombay(q, [x, y, z], { w = .36, d = .24, h = .13 } = {}) {
  const star = (f, a, b) => { const e = .018, n = Math.max(3, Math.round((a - 2 * e) / .05)); f.rect(e, e, a - 2 * e, b - 2 * e, { fill: '#e9dfc4', stroke: INK, sw: .7 }); const s = (a - 2 * e) / n, m = Math.max(1, Math.floor((b - 2 * e) / s)), l = [], k = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const X = e + (i + .5) * s, Y = b / 2 + (j - (m - 1) / 2) * s, r = s * .4; (((i + j) % 2) ? l : k).push([[X - r, Y], [X, Y - r], [X + r, Y], [X, Y + r]]); } f.polys(l, { fill: '#3f5a4a' }).polys(k, { fill: '#7c2f35' }); };
  q.box([x - w / 2, y - d / 2, z], [w, d, h], '#5a3422', { faces: { front: star, left: star, right: star, top: star } });
}
/** An officer's chest of teak in two halves, that a mule can carry: brass at every corner, handles sunk in the wood. */
export function campaign(v, at, turn_, { w = 1, d = .46, h = 1.02 } = {}) {
  return v.put('campaign chest', at, turn_, [-w / 2, -d, w / 2, 0], h, q => {
    const face = two => (f, a, b) => { const corner = (x, z, m, n) => f.poly([[x, z], [x + m * .07, z], [x + m * .07, z + n * .02], [x + m * .02, z + n * .02], [x + m * .02, z + n * .07], [x, z + n * .07]], { fill: BRASS, stroke: INK, sw: .7 }), pull = (x, z) => f.rect(x - .055, z - .03, .11, .06, { fill: BRASS, stroke: INK, sw: .8 }).rect(x - .035, z - .016, .07, .03, { fill: '#6b4414', stroke: INK, sw: .6 }).lines([[[x - .032, z + .006], [x + .032, z + .006]]], { stroke: '#f3d98a', sw: 1.6 });
      const row = (z, k, n) => { for (let i = 0; i < n; i++) { f.panel(.02 + i * (a - .04) / n + .005, z, (a - .04) / n - .01, k, TEAK, { bevel: .008, line: .8 }); const c = .02 + (i + .5) * (a - .04) / n; for (const o of n > 1 ? [0] : [-a * .27, a * .27]) pull(c + o, z + k / 2); f.poly(ring(c, z + k * .8, .008, .008, 6), { fill: BRASS, stroke: INK, sw: .5 }); } }; const k = (b - .05) / 2; row(.02, k, 1); row(.03 + k, k, two ? 2 : 1); for (const [x, m] of [[0, 1], [a, -1]]) { corner(x, 0, m, 1); corner(x, b, m, -1); } };
    const side = (f, a, b) => { f.rect(a / 2 - .07, b * .55, .14, .06, { fill: BRASS, stroke: INK, sw: .8 }).lines([arc(a / 2, b * .55 + .02, .05, .05, 180, 360, 8)], { sw: 2.4 }).lines([arc(a / 2, b * .55 + .02, .05, .05, 180, 360, 8)], { stroke: '#f3d98a', sw: 1.2 }); }, k = (h - .1) / 2;
    for (const x of [-w / 2 + .06, w / 2 - .06]) for (const y of [-d + .06, -.06]) q.turned([[.02, 0], [.036, .03], [.028, .06], [.04, .1]], [x, y, 0], dark(TEAK, .2)); q.box([-w / 2, -d, .1], [w, d, k], TEAK, { faces: { front: face(false), left: side, right: side } }); q.box([-w / 2, -d, .1 + k], [w, d, k], TEAK, { faces: { front: face(true), left: side, right: side } });
  });
}
/** The skin of a tiger flat on the floor, its head towards `a` degrees: `f` is the plane of the floor. */
export function tiger(f, x, y, a, k = 1) {
  const T = l => turn(x, y, a)(l.map(p => p.map(t => t * k))), half = trace('M.86 0 C.88 .07 .84 .12 .74 .15 C.7 .2 .62 .17 .58 .19 C.62 .32 .74 .44 .82 .5 C.86 .56 .78 .62 .7 .58 C.56 .52 .46 .4 .38 .3 C.2 .25 -.1 .25 -.34 .29 C-.42 .4 -.56 .52 -.72 .56 C-.8 .58 -.84 .5 -.76 .45 C-.66 .38 -.6 .26 -.6 .16 C-.62 .08 -.66 .04 -.7 .03 L-1.32 .055 C-1.38 .05 -1.38 0 -1.38 0', 9), out = [...half, ...half.slice(1, -1).reverse().map(([u, v]) => [u, -v])], rim = [...half.map(([u, v]) => [u, v * .84]), ...half.slice(1, -1).reverse().map(([u, v]) => [u, -v * .84])];
  f.poly(T(out.map(([u, v]) => [u * 1.05, v * 1.1])), { fill: '#7c2f35', stroke: INK, sw: 1.1 }).poly(T(out), { fill: '#f0dfb8', stroke: INK, sw: 1.2 }).poly(T(rim), { fill: '#d98a36' });
  const S = []; for (let u = -.52; u < .56; u += .115) for (const m of [-1, 1]) { const w = u > .45 || u < -.42 ? .15 : .23; S.push([[u, m * .035], [u + .035, m * w * .5], [u + .015, m * w], [u - .012, m * w * .5]]); S.push([[u + .055, m * w * .55], [u + .085, m * w * .8], [u + .06, m * w * 1.06], [u + .045, m * w * .8]]); }
  for (const m of [-1, 1]) { for (const [u, v] of [[.52, .3], [.6, .38], [.68, .46], [-.46, .36], [-.56, .43], [-.66, .47]]) S.push([[u - .05, m * (v - .05)], [u + .005, m * (v + .005)], [u + .05, m * (v + .06)], [u + .0, m * (v + .025)]]); } for (let u = -.74; u > -1.34; u -= .1) S.push([[u, -.04], [u - .035, -.04], [u - .035, .04], [u, .04]]); f.polys(S.map(T), { fill: '#33211c' });
  // The head, with its jaws open on red wax.
  f.poly(T([[.6, .15], [.66, .21], [.71, .17], [.8, .16], [.9, .13], [.98, .085], [1.01, 0], [.98, -.085], [.9, -.13], [.8, -.16], [.71, -.17], [.66, -.21], [.6, -.15]]), { fill: '#e09a44', stroke: INK, sw: 1.3 }).polys([[[.87, .085], [.98, .07], [1.0, 0], [.98, -.07], [.87, -.085], [.84, 0]]].map(T), { fill: '#f3e6c6', stroke: INK, sw: .8 }).poly(T([[.94, .05], [.99, .03], [.99, -.03], [.94, -.05]]), { fill: '#a8322c', stroke: INK, sw: .8 }).polys([[[.905, .018], [.94, 0], [.905, -.018]]].map(T), { fill: '#33211c' }).polys([[[.79, .075], [.83, .1], [.85, .065], [.82, .05]], [[.79, -.075], [.83, -.1], [.85, -.065], [.82, -.05]]].map(T), { fill: '#f6e27a', stroke: INK, sw: 1 }).polys([[.665, .2], [.665, -.2]].map(([u, v]) => T([[u - .02, v * .8], [u + .01, v * 1.02], [u + .03, v * .84]])), { fill: '#33211c' }).polys([[[.68, .02], [.76, .03], [.76, .012]], [[.68, -.02], [.76, -.03], [.76, -.012]], [[.7, .07], [.76, .1], [.77, .085]], [[.7, -.07], [.76, -.1], [.77, -.085]]].map(T), { fill: '#33211c' });
}
/** Stitches of floss silk on red cotton: diamonds in gold, orange and white. */
export function phulkari(f, [x0, y0, x1, y1], { ground = '#8f2c2a', step = .16 } = {}) {
  f.rect(x0, y0, x1 - x0, y1 - y0, { fill: ground, stroke: INK, sw: 1 }); const L = [[], [], []]; for (let x = x0 + step / 2, i = 0; x < x1; x += step, i++) for (let y = y0 + step / 2, j = 0; y < y1; y += step, j++) { const r = step * .42; L[(i + 2 * j) % 3].push([[x - r, y], [x, y - r], [x + r, y], [x, y + r]]); } L.forEach((l, i) => f.polys(l, { fill: ['#e6b030', '#d8702c', '#f0e4c8'][i], stroke: '#5a1a1c', sw: .5 })); f.polys(L.flat().map(q => { const c = [(q[0][0] + q[2][0]) / 2, q[0][1]], r = step * .16; return box2(c[0] - r / 2, c[1] - r / 2, r, r); }), { fill: ground });
}
export { BRASS, IRON };
