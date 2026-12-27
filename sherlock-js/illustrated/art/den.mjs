// The opium den: one low room with two tiers of berths made of planks, as in the print after Dollman, the
// lamps with their glass, the pipes of bamboo, walls black with smoke, a ceiling that shows its laths and
// a window mended with brown paper. Nobody lies there: the game names no one. Walls, door and window come
// from area/slater.mjs; the writing from writing.mjs. Sources in ACCURATEZZA-STORICA.md.
import { BLUE, BRASS, CHINA, OAK, frame, jar, kettle, pad, rod, sack, stool, table } from './furniture.mjs';
import { DRESS, LOOKS, stand } from './interior.mjs';
import { boots } from './sidmouth.mjs';
import { INK, box2, dark, dice, pale, ring } from './kit.mjs';
import { paper } from './writing.mjs';
import './slater-street.mjs';

const PLANK = '#7a5636', BAMBOO = '#b98a4a', FLAME = '#ffe9a0', JADE = '#7a9a7e';
/** The door from inside: planks, two ledges, a bar, and no paint. */
const planks = (p, a, w, h, v, beyond) => { if (beyond) { p.rect(a, 0, w, h, { fill: '#140e0c', stroke: INK, sw: 1 }); beyond(); return; } p.rect(a, 0, w, h, { fill: '#6a4a30', stroke: INK, sw: 1.2 }).lines([1, 2, 3, 4].map(i => [[a + w * i / 5, 0], [a + w * i / 5, h]]), { sw: 1 }).rect(a + .04, .3, w - .08, .15, { fill: '#5a3c26', stroke: INK, sw: .9 }).rect(a + .04, 1.5, w - .08, .15, { fill: '#5a3c26', stroke: INK, sw: .9 }); p.shift(0, 0, .05).rect(a - .1, 1.0, w + .2, .1, { fill: '#8a6238', stroke: INK, sw: 1 }).rect(a + w * .1, .97, .06, .16, { fill: '#3a3a42', stroke: INK, sw: .8 }).rect(a + w * .84, .97, .06, .16, { fill: '#3a3a42', stroke: INK, sw: .8 }); };

LOOKS[13] = { paper: '#7a5f3e', ink: '#6a5236', motif: 'wash', dado: { h: .95, kind: 'board', color: '#54402e', wood: '#3f2e22' }, skirting: .1, cornice: 0, plaster: '#7a6a4e', ceiling: '#6e5c42', sash: '#8a7a58', wood: '#4a3424', trim: '#3f2e22', frame: .09, ground: '#5f4430', board: .2, dim: true, day: '#8a7a78', dusk: '#3a3350', doors: { 29: { draw: planks, frame: .09 } },
  smoke: [[520, 190, 520, 60, .34], [980, 150, 480, 46, .3], [360, 330, 330, 40, .22], [820, 260, 380, 30, .2]], haze: '#c9b48e' };

// ------------------------------------------------------------------ what one smokes with
/** The lamp: a brass saucer, a drop of oil, and a bell of glass with a hole on top. It burns by day too. */
const oil = (q, o, [x, y, z], reach = 1.6) => { q.turned([[.045, 0], [.05, .012], [.032, .03], [.03, .045]], [x, y, z], BRASS); q.turned([[.042, .045], [.044, .07], [.03, .115], [.016, .13]], [x, y, z], '#e8e2c0', { fill: FLAME, line: .8, shine: .5 }); q.add([x - .001, y - .001, x + .001, y + .001], [z + .13, z + .13], () => o.glow('oil', [x, y, z + .09], reach)); };
/** The pipe: a stem of bamboo with ivory at its ends, and the bowl two thirds of the way along. Two feet and more. */
const pipe = (q, [x, y, z], turn, l = .62) => { const a = turn / 57.3, P = t => [x + Math.cos(a) * l * t, y + Math.sin(a) * l * t, z + .016]; rod(q, P(-.5), P(.5), .015, BAMBOO); rod(q, P(-.53), P(-.5), .017, '#efe6cc'); rod(q, P(.5), P(.53), .017, '#efe6cc'); q.turned([[.014, 0], [.02, .012], [.036, .026], [.034, .042], [.008, .05]], [...P(.2).slice(0, 2), z + .028], '#8a4a34', { shine: .5 }); };
/** What goes on a tray: lamp, a box of the stuff, the needle in its stand. */
const layout = (q, o, z, { reach, side = 1 } = {}) => { q.box([-.24, -.16, z], [.48, .32, .022], '#5a2f24', { faces: { top: (f, a, b) => f.rect(.02, .02, a - .04, b - .04, { stroke: '#c98a3a', sw: 1 }) } }); oil(q, o, [.02 * side, .03, z + .022], reach); q.turned([[.03, 0], [.032, .03], [.028, .034]], [-.14 * side, .06, z + .022], JADE, { cap: '#2a1c16' }); q.turned([[.02, 0], [.022, .04], [.012, .044]], [.15 * side, .07, z + .022], CHINA); rod(q, [.15 * side, .07, z + .06], [.17 * side, .075, z + .16], .004, '#6a6a72'); pipe(q, [0, -.1, z + .022], 6 * side, .56); };

// ------------------------------------------------------------------ the berths
/** Two tiers of planks on square posts, against a wall: each place with its mat, its bolster and its lamp. */
function berths(v, at, turn, { l = 4.3, d = 1, h = 2.28 } = {}) {
  return v.put('berths', at, turn, [-l / 2, -d, l / 2, 0], h, (q, o) => {
    const e = l / 2, post = '#5f4028', n = 2, w = l / n; for (let i = 0; i <= n; i++) { const x = Math.min(e - .09, Math.max(-e, -e + i * w - .045)); q.box([x, -d, 0], [.09, .08, h], post); q.box([x, -.09, 0], [.09, .08, h], dark(post, .2)); }
    for (const [t, z] of [.42, 1.34].entries()) for (let i = 0; i < n; i++) {
      const x0 = -e + i * w + (i ? .05 : .09), x1 = -e + (i + 1) * w - (i === n - 1 ? .09 : .05), W = x1 - x0; q.box([x0, -d + .02, z - .07], [W, .06, .13], PLANK, { faces: { front: (f, a, b) => f.lines([[[.02, b * .5], [a - .02, b * .45]]], { sw: .7, op: .6 }) } }); q.add([x0, -d + .08, x1, -.09], [z - .04, z], s => { s.box([x0, -d + .08, z - .04], [W, d - .17, .04], dark(PLANK, .05), { hatch: false }); });
      // A mat of rushes, and on it what the last one has left.
      q.add([x0 + .04, -d + .1, x1 - .04, -.12], [z, z + .012], s => { const f = s.floor(z + .01), b = box2(x0 + .04, -d + .1, W - .08, d - .22); f.poly(b, { fill: ['#b59a5e', '#a88c54', '#bda468', '#9c8450'][t * 2 + i], stroke: INK, sw: .9 }).hatch(b, { angle: 90, gap: .05, op: .45 }).lines([[[x0 + .04, -d + .16], [x1 - .04, -d + .16]], [[x0 + .04, -.18], [x1 - .04, -.18]]], { stroke: '#7a3a2c', sw: 2.2, op: .8 }); });
      const head = i ? x1 - .34 : x0 + .08; pad(q, [head, head + .26], [-d + .2, -.2], z + .012, .11, ['#6d4a3a', '#4a5a5a', '#7a6a4a', '#5a3a44'][t * 2 + i], { soft: .4 }); if (t && !i || !t && i) pad(q, i ? [x0 + .12, x1 - 1.0] : [x0 + .95, x1 - .1], [-d + .16, -.16], z + .012, .16, i ? '#5a4a48' : '#4f5a44', { soft: .35, swell: .5 });
      if (!(t && i)) { const X = i ? x1 - .72 : x0 + .66, Y = -.56; q.box([X - .2, Y - .17, z + .012], [.4, .3, .02], '#5a2f24'); oil(q, o, [X - .06 * (i ? 1 : -1), Y + .02, z + .032], t ? 1.3 : 1.9); pipe(q, [X + .02, Y - .1, z + .032], i ? 172 : 8, .5); }
    }
    q.box([-e, -d, h - .1], [l, .08, .1], post);
    // A curtain, dirty and half drawn, before one of the upper places.
    q.add([.1, -d - .05, 1.0, -d - .01], [1.36, h - .1], s => { const f = s.plane([0, -d - .03, 0]), c = '#6a4a3e', n = 7, x = i => .1 + .86 * i / n; f.poly([...Array.from({ length: n + 1 }, (_, i) => [x(i), 1.4 + (i % 2) * .03]), [.96, h - .12], [.1, h - .12]], { fill: c, stroke: INK, sw: 1.1 }).lines(Array.from({ length: n - 1 }, (_, i) => [[x(i + 1), h - .13], [x(i + 1) + .02, 1.75], [x(i + 1), 1.42]]), { sw: 1, op: .7 }).lines([[[0, h - .13], [2.05, h - .13]]], { sw: 2 }); });
  }, { shade: .5 });
}
/** Laths where the plaster has come down, and what still hangs from them. */
const broken = (v, at, r, seed) => { const g = dice(seed), n = 13, o = Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, k = r * (.7 + g() * .4); return [Math.cos(a) * k * 1.35, Math.sin(a) * k]; }); v.put('broken ceiling', [...at, v.high - .006], 0, [-r * 1.6, -r * 1.2, r * 1.6, r * 1.2], .004, q => q.add([-r * 1.6, -r * 1.2, r * 1.6, r * 1.2], [0, .004], s => { const p = s.plane([0, 0, 0], [1, 0, 0], [0, 1, 0]), hole = o.map(q => p.screen(...q)); p.poly(o, { fill: '#1f1613', stroke: INK, sw: 1.4 }); s.clip2(hole, () => p.polys(Array.from({ length: Math.ceil(r * 2.4 / .055) }, (_, i) => box2(-r * 1.6, -r * 1.2 + i * .055, r * 3.2, .034)), { fill: '#8a6a44', stroke: INK, sw: .6 })); p.poly(o.map(([x, y]) => [x * 1.05, y * 1.05]), { stroke: '#a08c66', sw: 2 }); }), { shade: 0 }); };
/** Coals in an iron basket on three legs, and a kettle over them. */
const brazier = (v, at) => v.put('brazier', at, 0, ring(0, 0, .25, .25, 14), .82, (q, o) => { for (const a of [30, 150, 270]) { const c = Math.cos(a / 57.3), s = Math.sin(a / 57.3); rod(q, [c * .22, s * .22, 0], [c * .15, s * .15, .32], .014, '#3a3a42'); } q.turned([[.13, .28], [.2, .34], [.24, .5]], [0, 0, 0], '#3a3a42', { cap: '#d8622a' }); q.add([-.2, -.2, .2, .2], [.5, .53], s => { const r = dice(5); for (let i = 0; i < 13; i++) { const a = r() * 6.3, d = r() * .17; s.floor(.51).poly(ring(Math.cos(a) * d, Math.sin(a) * d, .04, .034, 7), { fill: i % 3 ? '#ff9a3a' : '#5a3a34', stroke: '#3a1a14', sw: .7 }); } o.glow('embers', [0, 0, .52], 1.6); }); q.add([-.2, -.012, .2, .012], [.53, .545], s => s.line([[-.2, 0, .54], [.2, 0, .54]], { sw: 2.4 }).line([[0, -.2, .54], [0, .2, .54]], { sw: 2.4 })); kettle(q, [0, 0, .55], '#4a4a52'); });
/** A lantern of oiled paper round a candle. */
const lantern = (v, [x, y, z]) => v.put('paper lantern', [x, y, z], 0, ring(0, 0, .19, .19, 14), [-.22, v.high - z], (q, o) => { q.turned([[.08, -.2], [.085, -.18], [.15, -.12], [.185, 0], [.15, .12], [.085, .18], [.08, .2]], [0, 0, 0], '#c85a2c', { fill: '#ef8f3c', shine: .4 }); q.add([-.186, -.187, .186, -.186], [-.18, .18], s => { const k = s.scale([0, 0, 0]), [a, b] = s.project([0, 0, 0]), l = []; for (const z of [-.14, -.07, 0, .07, .14]) { const r = z === 0 ? .185 : Math.abs(z) < .1 ? .17 : .135; l.push(Array.from({ length: 11 }, (_, i) => { const t = (-90 + i * 18) / 57.3, p = s.project([0, 0, z]); return [a + Math.sin(t) * r * k, p[1] + Math.cos(t) * r * k * .1]; })); } for (const m of l) s.line2(m, { sw: .9, op: .6 }); void b; }); q.turned([[.05, .2], [.05, .215]], [0, 0, 0], '#3a2a20'); rod(q, [0, 0, .21], [0, 0, v.high - z], .005, '#3a2a20'); q.add([-.001, -.001, .001, .001], [-.22, -.22], () => o.glow('oil', [0, 0, 0], 2.6)); }, { shade: 0 });
/** A bill of a line of ships to the East. */
const ship = (p, w, h) => { p.rect(0, 0, w, h, { fill: '#d9cda4' }).rect(w * .06, h * .36, w * .88, h * .42, { fill: '#8fa8a8', stroke: INK, sw: .7 }).rect(w * .06, h * .36, w * .88, h * .13, { fill: '#4f6f78' }).poly([[w * .18, h * .52], [w * .84, h * .53], [w * .76, h * .45], [w * .25, h * .45]], { fill: '#2c2832', stroke: INK, sw: .8 }).rect(w * .44, h * .53, w * .09, h * .13, { fill: '#b8402a', stroke: INK, sw: .7 }).lines([[[w * .32, h * .52], [w * .32, h * .73]], [[w * .66, h * .52], [w * .66, h * .73]], [[w * .32, h * .73], [w * .2, h * .53]], [[w * .66, h * .73], [w * .8, h * .54]]], { sw: 1 }).rect(w * .1, h * .83, w * .8, h * .09, { fill: '#3a3038' }).lines([.27, .2, .13].map(z => [[w * .14, h * z], [w * .86, h * z]]), { sw: 1.2, op: .75 }); };

DRESS[13] = v => {
  v.rug(f => { const m = box2(2.7, 1.5, 2.3, 1.7); f.poly(m, { fill: '#a88f58', stroke: INK, sw: 1 }).hatch(m, { angle: 0, gap: .06, op: .4 }).lines([[[2.78, 1.5], [2.78, 3.2]], [[4.92, 1.5], [4.92, 3.2]]], { stroke: '#7a3a2c', sw: 3, op: .8 }); });
  berths(v, [7, 2.45], -90); brazier(v, [2.5, .62]);
  // A place on the floor: a bolster, a low bench with the tray.
  v.put('low bench', [4.35, 2.35], 0, [-.36, -.22, .36, .22], .5, (q, o) => { for (const x of [-.32, .27]) q.box([x, -.2, 0], [.05, .4, .2], OAK); q.box([-.36, -.22, .2], [.72, .44, .035], pale(OAK, .08)); layout(q, o, .236, { reach: 2 }); }); v.put('bolster', [3.45, 2.75], 72, [-.34, -.12, .34, .12], .17, q => pad(q, [-.33, .33], [-.11, .11], 0, .15, '#7a3a34', { soft: .4 }));
  // Where the keeper weighs and writes: the table under the window.
  table(v, [5.02, .36], 180, { w: 1, d: .5, h: .72, color: '#6a4a30' }); v.put('on the table', [5.02, .36, .72], 180, [-.47, -.22, .47, .22], .34, q => {
    q.turned([[.055, 0], [.06, .012], [.085, .06], [.075, .11], [.03, .13], [.015, .15]], [-.3, .04, 0], BLUE, { shine: .5 }); rod(q, [-.38, .04, .06], [-.44, .04, .11], .011, BLUE); for (const [x, y] of [[-.14, -.08], [-.06, .03]]) q.turned([[.02, 0], [.036, .035], [.038, .04]], [x, y, 0], CHINA, { cap: '#6b4a2c' });
    // The abacus, and a scale for small weights.
    q.box([.04, -.12, 0], [.26, .13, .02], '#4a2a1c', { faces: { top: (f, a, b) => f.polys(Array.from({ length: 9 }, (_, i) => [.25, .42, .72].map(t => ring(a * (i + .5) / 9, b * t, .009, .009, 6))).flat(), { fill: '#c98a3a', stroke: INK, sw: .4 }) } }); q.turned([[.03, 0], [.035, .01], [.006, .02], [.005, .26]], [.36, .08, 0], BRASS); q.add([.24, .07, .47, .09], [.12, .28], s => { s.line([[.25, .08, .24], [.47, .08, .26]], { sw: 2.2, stroke: '#8a5a1c' }); for (const [x, z] of [[.26, .24], [.46, .26]]) s.line([[x - .03, .08, z - .11], [x, .08, z], [x + .03, .08, z - .11]], { sw: .8 }).turned([[.004, -.13], [.034, -.11]], [x, .08, z], BRASS, { hatch: false, line: .7 }); }); jar(q, [.16, .1, 0], '#4a5a4a', .8); });
  v.put('brown paper on the panes', [5.02, .03, 0], 180, [-.4, -.005, .4, .005], [.95, 1.85], q => q.add([-.4, -.004, .4, .004], [.95, 1.85], s => s.plane([0, 0, 0], [1, 0, 0]).polys([[[-.37, 1.02], [-.06, 1.02], [-.04, 1.36], [-.36, 1.38]], [[.05, 1.44], [.36, 1.42], [.37, 1.8], [.1, 1.81]]], { fill: '#b98a52', stroke: INK, sw: 1 }).lines([[[-.3, 1.05], [-.12, 1.34]], [[.12, 1.5], [.33, 1.74]]], { sw: .7, op: .5 })), { shade: 0 });
  stool(v, [4.62, 1.02], 12, { w: .36, d: .32, h: .44, color: '#5a3c26', seat: '#7a5636' }); sack(v, [1.55, .4], { h: .6, color: '#a8946a' });
  // On the walls: wishes for a good year on red paper, a line of ships.
  v.hang('S', 3.9, (p, t) => { paper(p, '出入平安', t(3.9), 2.44, .2, { across: true, color: '#b8402a', k: 130 }); }); v.hang('S', 2.95, (p, t) => { paper(p, '大吉', t(3.12), 1.95, .26, { color: '#c86a2c', k: 130 }); frame(p, t(2.32) - .28, 1.2, .56, .74, ship, { color: '#3a2a20', cord: 0 }); });
  v.hang('S', 1.66, (p, t) => { paper(p, '福', t(1.66), 1.98, .3, { k: 130 }); });
  // The boots of somebody, and a bowler that nobody has come back for.
  boots(v, [5.66, 3.5], -78); v.put('bowler', [5.62, 2.1], 0, ring(0, 0, .16, .13, 14), .15, q => { q.turned([[.15, 0], [.155, .008], [.1, .012]], [0, 0, 0], '#2b2630'); q.turned([[.1, .01], [.102, .06], [.085, .105], [.05, .13], [.01, .138]], [0, 0, 0], '#2b2630', { shine: .5 }); });
  v.put('beam', [4.1, 1.75, v.high - .14], 0, [-2.88, -.08, 1.86, .08], .13, q => q.box([-2.88, -.08, 0], [4.74, .16, .13], '#4a3424'), { shade: 0 }); v.put('beam', [4.1, 3.55, v.high - .14], 0, [-2.88, -.08, 1.86, .08], .13, q => q.box([-2.88, -.08, 0], [4.74, .16, .13], '#4a3424'), { shade: 0 }); broken(v, [4.7, 2.65], .42, 4); lantern(v, [4.35, 1.95, 1.98]);
};
const WHO = (who, ...at) => ({ who, at });
stand(13, [4.15, 1.3], [2.62, 1.95], [5.3, 1.5], null, WHO(7, 5.3, 2.85), WHO(13, 2.15, 1.3));
