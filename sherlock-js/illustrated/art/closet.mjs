// Room 9. Seen from its door, looking north. The dressing room of an actor.
import { standing } from './cast.mjs';
import { INK, Scene, WAVE, arc, box2, dark, pale, ring, trace } from './kit.mjs';
import { NOW, at as hours } from './light.mjs';
import { beside, watch } from './spots.mjs';
import { BRASS, PALMETTE, ROOM, WOOD, boards, stick } from './house-221b.mjs';

const W = 1.5, D = 2.35, LOW = 2.3, HIGH = 2.95, PAPER = '#8a5630', WAVES = '#5a3118', N = -.2;

export function closet(light) {
  const s = watch(new Scene({ camera: { at: [0, -.72, 1.42], f: 735, hy: 318 }, seed: 9 })), night = light === 'night', r = s.random;
  const back = s.plane([0, D, 0]), left = s.plane([-W, 0, 0], [0, 1, 0]), right = s.plane([W, D, 0], [0, -1, 0]), top = y => LOW + (D - y) * (HIGH - LOW) / D;
  // Shell: sloping boarded ceiling, waves on the walls as in the 1984 advertisement.
  boards(s, -W, W, N, D, '#7a5230', .15);
  const roof = [[-W, D, LOW], [W, D, LOW], [W, N, top(N)], [-W, N, top(N)]]; s.poly(roof, { fill: '#b99a6c', stroke: INK });
  for (let x = -W; x < W; x += .19) s.line([[x, D, LOW], [x, N, top(N)]], { sw: 1, op: .8 }); for (const y of [2.2, 1.9, 1.6]) s.line([[-W, y, top(y)], [W, y, top(y)]], { op: .15 });
  for (const [i, [p, poly]] of [[back, [[-W, 0], [W, 0], [W, LOW], [-W, LOW]]], [left, [[N, 0], [D, 0], [D, LOW], [N, top(N)]]], [right, [[0, 0], [D - N, 0], [D - N, top(N)], [0, LOW]]]].entries()) {
    p.poly(poly, { fill: i ? dark(PAPER, .15) : PAPER, stroke: INK, sw: 1.2 }); p.paper(poly, WAVE, { size: .09, half: false, stroke: WAVES, sw: 2, op: .85 });
    if (i) p.hatch(poly, { angle: 90, gap: .04, op: .3 }); const w = i ? D - N : 2 * W, a = i === 1 ? N : i ? 0 : -W; p.rect(a, 0, w, .16, { fill: WOOD, stroke: INK }).lines([[[a, .12], [a + w, .12]]]);
  }
  hats(s, back, r);
  // Pegs.
  back.rect(-W, 1.6, 2 * W, .12, { fill: WOOD, stroke: INK, sw: 1.2 }).lines([[[-W, 1.63], [W, 1.63]], [[-W, 1.69], [W, 1.69]]], { op: .6 });
  const pegs = [-1.12, -.74, -.27, .27, .82]; for (const x of pegs) back.poly(ring(x, 1.66, .034, .034, 14), { fill: dark(BRASS, .2), stroke: INK });
  mackintosh(back.shift(-1.12, 0, .1)); scarf(back.shift(-.74, 0, .1)); coat(back.shift(.82, 0, .1));
  s.group({ 'data-object': 14 }, () => tunic(back.shift(-.27, 0, .13)));
  s.group({ 'data-object': 101 }, () => ulster(back.shift(.27, 0, .13)));
  // The knobs of the pegs come out through the loops of what hangs from them.
  for (const x of [pegs[0], pegs[1], pegs[4]]) { const k = back.shift(x, 1.655, .16), stem = [back.screen(x, 1.66), k.screen(0, 0)]; s.line2(stem, { sw: 11 }).line2(stem, { sw: 8, stroke: dark(BRASS, .1) }); k.poly(ring(0, 0, .021, .021, 14), { fill: BRASS, stroke: INK }).poly(ring(-.006, .007, .007, .007, 8), { fill: pale(BRASS, .6) }); }
  const boots = shelves(s, r), candles = dressing(s, r, night); beside(s, 14, [.3, 2], -1, [.55, 1.75]); beside(s, 101, [-.3, 2], 1, [.4, 1.8]); trunk(s); sticks(s, r);

  threshold(s);
  standing(s, 'home', { holmes: [-.66, 1.18], watson: [.74, 1.2, true], lestrade: [.06, 1.72, true], tricia: [.05, 1.75] });
  if (night) {
    const dusk = NOW.key === 'evening'; s.light(dusk ? '#665672' : '#2c3260', () => { if (dusk) s.pool([800, 460], 900, 620, '#b98478', .6); for (const c of candles) s.pool(c, 760, 560, '#ffcf86', .8); s.pool([800, 700], 800, 330, '#c98a4c', .5); });
    for (const c of candles) s.pool(c, 80, 80, '#ffdc90', .85);
  } else {
    const soft = s.soft(16), door = box2(-.6, 0, 1.2, 1.95).map(p => back.screen(...p)), floor = [[-.62, D], [.62, D], [.56, .3], [-.56, .3]].map(([x, y]) => s.project([x, y, 0]));
    const { all, way, boards, air } = hours({ dawn: { all: '#8f8dac', way: '#f6dcd2', boards: '#f0d6ce', air: '#dcc6c8' }, morning: { all: '#a89aa6', way: '#fff0d2', boards: '#ffefcf', air: '#ffe2b4' }, afternoon: { all: '#ae9c98', way: '#ffe8bc', boards: '#ffe6b4', air: '#ffd8a0' } });
    s.light(all, () => { s.poly2(door, { fill: way, op: .95, filter: soft, style: 'mix-blend-mode:screen' }); s.poly2(floor, { fill: boards, op: .9, filter: soft, style: 'mix-blend-mode:screen' }); s.pool([800, 420], 900, 620, air, .6); });
  }
  return s.svg('Small closet, 221B Baker Street');
}

/** The doorway we are looking through, and a strip of the sitting room on either side. */
function threshold(s) {
  const p = s.plane([0, -.1, 0]), a = .5; for (const m of [-1, 1]) { const at = (x, w) => m < 0 ? -x - w : x;
    p.rect(at(a + .1, .6), .9, .6, 1.4, { fill: ROOM.paper }).paper(box2(at(a + .1, .6), .95, .6, 1.3), PALMETTE, { size: .3, fill: ROOM.ink }).rect(at(a + .1, .6), 0, .6, .9, { fill: ROOM.dado, stroke: INK }).rect(at(a + .1, .6), .84, .6, .06, { fill: pale(WOOD, .12), stroke: INK });
    s.plane([m * a, m < 0 ? -.1 : .02, 0], [0, -m, 0]).rect(0, 0, .12, 2.4, { fill: dark(WOOD, .35), stroke: INK }); p.rect(at(a, .1), 0, .1, 2.4, { fill: WOOD, stroke: INK, sw: 1.6 }).lines([.025, .055, .08].map(k => [[m * (a + k), 0], [m * (a + k), 2.4]]), { sw: 1.4, op: .7 }); }
}
function hats(s, back, r) {
  const z = 1.895, y = D - .16;
  const box = (x, w, h, c, band, up = 0) => { s.turned([[w, 0], [w, h - .06], [w + .012, h - .06], [w + .012, h]], [x, y, z + up], c, { shine: .3 }); const q = Math.atan2(y - s.camera.at[1], x - s.camera.at[0]) * 180 / Math.PI, wrap = v => arc(x, y, w, w, q + 90, q + 270, 14).map(p => [...p, v]); // the ribbon goes round it
    s.poly([...wrap(z + up + h * .34), ...wrap(z + up + h * .46).reverse()], { fill: band, stroke: INK, sw: .8 }); };
  box(-1.18, .17, .27, '#b8874a', '#5f1d25'); box(1.17, .13, .15, '#a7472f', '#2b1a14', .21); box(1.16, .18, .22, '#7c8a78', '#d7bf86');
  // Bowler, top hat, a wig on its block, a straw boater leaning.
  s.turned([[.14, 0], [.16, .025], [.15, .03], [.105, .03], ...trace('M.105 .03 C.108 .12 .08 .165 0 .165')], [-.72, y, z], '#241a18', { shine: .35 });
  s.turned([[.14, 0], [.145, .015], [.085, .025], [.083, .13], [.095, .24], [.093, .245]], [-.32, y, z], '#1c1718', { shine: .5 });
  s.turned([[.05, 0], [.05, .02], [.03, .04], [.03, .08], [.07, .13], [.075, .2], [.05, .27], [0, .285]], [.1, y, z], '#c79a63'); const [wx, wy] = s.project([.1, y, z]), k = s.scale([.1, y, z]);
  const q = (a, b) => `${Math.round(wx + a * k)} ${Math.round(wy - b * k)}`; s.poly2(trace(`M${q(-.09, .06)} C${q(-.13, .2)} ${q(-.08, .32)} ${q(0, .31)} C${q(.08, .32)} ${q(.13, .2)} ${q(.09, .06)} C${q(.06, .1)} ${q(.07, .2)} ${q(.04, .23)} C${q(0, .2)} ${q(-.04, .24)} ${q(-.055, .22)} C${q(-.07, .16)} ${q(-.06, .1)} ${q(-.09, .06)} Z`), { fill: '#b8481f', stroke: INK, sw: 1.1 });
  s.path([[-.08, .1], [-.06, .24], [0, .27], [.05, .25], [.08, .12]].map(([a, b]) => `M${q(a, b)}l${Math.round(r.range(-5, 5))} -9`).join(''), { stroke: INK, sw: 1, op: .7 });
  s.turned([[.17, 0], [.17, .015], [.1, .02], [.1, .1]], [.52, y, z], '#d8b469', { shine: .4 }); s.turned([[.102, .025], [.102, .055]], [.52, y, z], '#7a1f2a', { hatch: false });
  // The shelf comes last: seen from below, its edge hides the foot of what stands on it.
  for (const x of [-1.05, 0, 1.05]) s.loft([x - .018, x + .018].map(q => trace(`M${D} 1.72 L${D} 1.86 L${D - .24} 1.86 L${D - .24} 1.835 C${D - .12} 1.83 ${D - .04} 1.8 ${D - .035} 1.72 Z`, 8).map(([b, h]) => [q, b, h])), BRASS, { gap: 9 });
  s.box([-W, D - .3, 1.86], [2 * W, .3, .035], WOOD);
}
const folds = (p, list, op = .7) => p.lines(list, { sw: 1.1, op });
function mackintosh(p) {
  const f = trace('M-.02 1.64 C-.12 1.6 -.2 1.52 -.24 1.38 L-.33 .42 C-.2 .36 .16 .36 .3 .43 L.23 1.38 C.2 1.52 .1 1.6 .02 1.64 Z', 6); p.poly(f, { fill: '#a48c5c', stroke: INK, sw: 1.3 }).hatch(f, { angle: 80, gap: .035, op: .35 });
  p.poly(trace('M-.13 1.6 C-.28 1.5 -.32 1.3 -.33 1.08 C-.12 1.02 .14 1.02 .32 1.08 C.3 1.3 .26 1.5 .13 1.6 L0 1.52 Z', 6), { fill: '#b39a68', stroke: INK, sw: 1.2 }); p.poly([[-.1, 1.62], [.1, 1.62], [.06, 1.5], [0, 1.54], [-.06, 1.5]], { fill: '#8f7748', stroke: INK });
  folds(p, [trace('M0 1.52 C.01 1.1 0 .8 .01 .38'), trace('M-.18 1.04 C-.2 .8 -.22 .6 -.24 .4'), trace('M.16 1.04 C.17 .8 .19 .6 .2 .4'), trace('M-.2 1.44 C-.24 1.3 -.24 1.2 -.24 1.05'), trace('M.2 1.44 C.22 1.3 .22 1.2 .23 1.05')]); for (const z of [1.4, 1.25, 1.12, .9]) p.poly(ring(.03, z, .012), { fill: '#3a2416', stroke: INK, sw: .7 });
}
function scarf(p) { const f = trace('M-.03 1.64 L.04 1.64 C.1 1.3 .1 1 .08 .72 L-.0 .72 C.01 1 .0 1.3 -.03 1.5 C-.04 1.3 -.06 1.1 -.06 .92 L-.13 .92 C-.12 1.2 -.1 1.4 -.03 1.64 Z', 6); p.poly(f, { fill: '#7a1f2a', stroke: INK, sw: 1.2 }); p.hatch(f, { angle: 0, gap: .075, jitter: 0, stroke: '#d9b56a', sw: 2.4, op: .9 }); p.lines([0, .02, .04, .06, .08].map(x => [[x, .72], [x, .66]]).concat([-.13, -.11, -.09, -.07].map(x => [[x, .92], [x, .86]])), { stroke: '#7a1f2a', sw: 1.6 }); }
function coat(p) {
  const f = trace('M-.03 1.64 C-.14 1.6 -.22 1.54 -.26 1.4 L-.3 .7 L-.24 .68 L-.26 .4 C-.1 .34 .16 .34 .27 .4 L.25 .68 L.31 .7 L.27 1.4 C.22 1.54 .14 1.6 .03 1.64 Z', 6); p.poly(f, { fill: '#3d2f35', stroke: INK, sw: 1.3 }).hatch(f, { angle: 88, gap: .03, op: .5 });
  p.poly([[-.02, 1.62], [-.14, 1.56], [-.1, 1.2], [0, 1.06], [.1, 1.2], [.14, 1.56], [.02, 1.62], [0, 1.56]], { fill: '#57404a', stroke: INK, sw: 1.1 }); folds(p, [trace('M0 1.06 L.01 .37'), trace('M-.2 1.36 L-.21 .7'), trace('M.2 1.36 L.21 .7')], .9); p.poly(box2(-.19, .8, .13, .1), { stroke: INK, fill: '#57404a', sw: .9 }); for (const z of [.96, .82]) p.poly(ring(.04, z, .013), { fill: BRASS, stroke: INK, sw: .7 });
}
/** The Chinese costume: a blue silk tunic with frogged fastenings, and a round cap. */
function tunic(p) {
  const f = trace('M-.02 1.63 C-.1 1.6 -.16 1.57 -.2 1.5 L-.3 1.02 L-.18 .98 L-.16 1.16 L-.21 .55 C-.08 .51 .08 .51 .21 .55 L.16 1.16 L.18 .98 L.3 1.02 L.2 1.5 C.16 1.57 .1 1.6 .02 1.63 Z', 6); p.poly(f, { fill: '#274b86', stroke: INK, sw: 1.4 }).paper(f, [ring(.5, .5, .3, .3, 10), ring(.5, .5, .12, .12, 6)], { size: .1, stroke: '#5f8ac6', sw: .9, op: .8 }).hatch(f, { angle: 86, gap: .035, op: .35 });
  p.poly(trace('M-.06 1.62 C-.03 1.58 .03 1.58 .06 1.62 L.05 1.54 L-.05 1.54 Z'), { fill: '#d8b04c', stroke: INK }); p.line(trace('M0 1.55 C.06 1.5 .12 1.48 .15 1.42 L.17 .55'), { sw: 4.5, stroke: '#d8b04c' }).line(trace('M0 1.55 C.06 1.5 .12 1.48 .15 1.42 L.17 .55'), { sw: 1 });
  for (const [x, z] of [[.06, 1.5], [.14, 1.3], [.15, 1.08], [.155, .86]]) { p.line([[x - .05, z], [x + .04, z]], { sw: 3, stroke: '#d8b04c' }); p.poly(ring(x, z, .013), { fill: '#a3262b', stroke: INK, sw: .7 }); }
  p.poly([[-.21, .55], [-.08, .52], [.08, .52], [.21, .55], [.2, .61], [.08, .58], [-.08, .58], [-.2, .61]], { fill: '#d8b04c', stroke: INK, sw: .9 }); for (const m of [-1, 1]) p.poly([[m * .3, 1.02], [m * .18, .98], [m * .19, 1.04], [m * .29, 1.08]], { fill: '#d8b04c', stroke: INK, sw: .9 });
  const cap = trace('M-.09 1.66 C-.09 1.78 .09 1.78 .09 1.66 Z', 8); p.shift(0, 0, .05).poly(cap, { fill: '#17151c', stroke: INK, sw: 1.2 }).lines([-.05, 0, .05].map(x => trace(`M${x} 1.665 C${x * .9} 1.7 ${x * .5} 1.74 0 1.75`)), { stroke: '#6c7088', sw: 1 }).poly(ring(0, 1.765, .017), { fill: '#a3262b', stroke: INK, sw: .8 });
}
/** The old man's costume: a patched ulster, a shapeless hat, whiskers and a beard. */
function ulster(p) {
  const f = trace('M-.02 1.63 C-.12 1.6 -.2 1.54 -.23 1.42 L-.29 .82 L-.21 .8 L-.25 .32 L-.17 .35 L-.1 .3 L0 .34 L.1 .3 L.18 .35 L.25 .31 L.22 .8 L.3 .82 L.24 1.42 C.2 1.54 .12 1.6 .02 1.63 Z', 6); p.poly(f, { fill: '#6f6148', stroke: INK, sw: 1.4 }).hatch(f, { angle: 90, gap: .045, op: .4 }).hatch(f, { angle: 0, gap: .045, op: .3 });
  p.poly([[-.02, 1.62], [-.15, 1.55], [-.12, 1.22], [0, 1.12], [.12, 1.22], [.15, 1.55], [.02, 1.62]], { fill: '#83744f', stroke: INK, sw: 1.1 }); folds(p, [trace('M0 1.12 L.01 .34'), trace('M-.18 1.34 L-.2 .8'), trace('M.18 1.34 L.2 .8')], .9);
  for (const [c, fill] of [[[[-.17, .56], [-.05, .58], [-.06, .7], [-.18, .69]], '#8a5a3a'], [[[.1, .9], [.19, .92], [.18, 1.01], [.09, .99]], '#4e5a48']]) p.poly(c, { fill, stroke: INK, sw: 1 }).poly(c, { stroke: '#d9cba6', sw: 2.6, dash: '1.2 4' });
  p.poly([[-.1, 1.56], [.1, 1.56], [.09, 1.4], [0, 1.2], [-.09, 1.4]], { fill: '#7d3b34', stroke: INK, sw: 1 }); for (const z of [1.02, .84, .66]) p.poly(ring(.035, z, .013), { fill: '#2c1c12', stroke: INK, sw: .7 });
  const b = p.shift(0, 0, .05), beard = trace('M-.1 1.6 C-.12 1.5 -.1 1.36 -.04 1.26 L-.02 1.31 L.005 1.2 L.03 1.3 L.05 1.25 C.1 1.36 .12 1.5 .1 1.6 C.07 1.53 .04 1.5 0 1.5 C-.04 1.5 -.07 1.53 -.1 1.6 Z', 5); b.poly(beard, { fill: '#e8dfca', stroke: INK, sw: 1.1 }).lines([-.07, -.04, -.01, .02, .05, .08].map(x => trace(`M${x} 1.51 C${x + .01} 1.44 ${x * .7} 1.38 ${x * .5} 1.31`)), { sw: .9, op: .8 }).poly(trace('M-.07 1.5 C-.05 1.54 -.02 1.53 0 1.51 C.02 1.53 .05 1.54 .07 1.5 C.04 1.47 .02 1.48 0 1.49 C-.02 1.48 -.04 1.47 -.07 1.5 Z', 5), { fill: '#f4ecd9', stroke: INK, sw: .9 });
  b.poly(trace('M-.17 1.63 C-.1 1.6 .1 1.6 .17 1.64 C.12 1.68 .1 1.68 .09 1.7 C.09 1.78 .04 1.8 0 1.77 C-.05 1.81 -.09 1.77 -.09 1.7 C-.1 1.68 -.13 1.67 -.17 1.63 Z', 6), { fill: '#4a3a2a', stroke: INK, sw: 1.2 }).line(trace('M-.09 1.69 C-.03 1.665 .03 1.665 .09 1.69'), { sw: 4, stroke: '#1d1410' });
}
function shelves(s, r) {
  const x = W - .34, y0 = 1.15, y1 = D, p = s.plane([x, y1, 0], [0, -1, 0]), w = y1 - y0, colors = ['#4a2c20', '#6d4122', '#54403a', '#7d5228'], tall = 1.55, levels = [.08, .55, 1.02];
  // On top, above the eye: the cabinet hides their feet. Rolled plans tied in a bundle, and a box.
  const rolls = [[.09, .035], [.165, .035], [.127, .1]].map(([a, h]) => [x + a, tall + h]); for (const [a, h] of rolls) s.loft([2.0, 1.52].map(y => ring(a, h, .036, .036, 16).map(([u, v]) => [u, y, v])), '#d9c79c', { gap: .012, capShade: 0, caps: [null, () => { const f = s.plane([a, 1.519, h]); f.poly(ring(0, 0, .022, .022, 12), { stroke: INK, sw: .8 }).poly(ring(0, 0, .01, .01, 8), { fill: INK }); }] });
  s.line([[x + .052, 1.72, tall + .01], [x + .06, 1.72, tall + .07], [x + .1, 1.72, tall + .135], [x + .155, 1.72, tall + .135], [x + .2, 1.72, tall + .06]], { sw: 2.4, stroke: '#8c2f26' });
  s.box([x + .02, y0 + .05, tall], [.28, .26, .16], '#8b6b3f', { faces: { left: (f, a, b) => f.rect(a * .3, b * .3, a * .4, b * .4, { fill: '#efe3c0', stroke: INK, sw: .7 }) } });
  s.box([x, y0, 0], [.34, w, tall], WOOD);
  const hole = box2(.04, .06, w - .08, 1.44); p.poly(hole, { fill: '#170d09', stroke: INK });
  s.clip2(hole.map(q => p.screen(...q)), () => {
    // Far end, then each shelf running back into the dark, and what stands on it.
    s.poly([[x, y1 - .04, .06], [W, y1 - .04, .06], [W, y1 - .04, 1.5], [x, y1 - .04, 1.5]], { fill: dark(WOOD, .55), stroke: INK });
    for (const [n, z] of levels.entries()) {
      s.poly([[x, y0, z], [W, y0, z], [W, y1, z], [x, y1, z]], { fill: dark(WOOD, .35), stroke: INK }).poly([[x + .2, y0, z + .001], [W, y0, z + .001], [W, y1, z + .001], [x + .2, y1, z + .001]], { fill: '#0c0705', op: .5 });
      if (n < 2) for (let i = 0; i < 4; i++) {
        const q = p.shift(.07 + i * .275, z, -.1), c = colors[(i + n) % 4], h = n ? .25 : .36, shape = trace(`M0 0 L.2 0 C.22 .06 .14 .09 .11 .12 L.115 ${h} L0 ${h} Z`, 7);
        for (const [o, t] of [[-.09, .4], [0, 0]]) { const b = q.shift(.012 * (o ? 1 : 0), 0, o); b.poly(shape, { fill: dark(c, t), stroke: INK, sw: 1.1 }); if (o) continue; b.poly(arc(.0575, h, .0575, .014, 0, 360, 14), { fill: '#120a08', stroke: INK, sw: .8 }).rect(0, 0, .055, .022, { fill: '#1a100c' }).lines([[[0, .024], [.205, .024]], ...[.13, .17, .21].filter(v => v < h - .02).map(v => [[.055, v], [.11, v + .012]])], { stroke: '#d8b07a', sw: 1, op: .85 }); }
      } else for (const [i, [d, h, c]] of [[.26, .2, '#a88653'], [.28, .27, '#7f8f7a'], [.28, .18, '#9a5a3a']].entries()) s.box([x + .05, y1 - .08 - i * .34 - d, z], [.24, d, h], c, { faces: { left: (f, a, b) => f.rect(a * .22, b * .32, a * .56, .08, { fill: '#efe3c0', stroke: INK, sw: .8 }).line([[a * .3, b * .32 + .04], [a * .7, b * .32 + .04]], { sw: 1 }) } });
    }
  });
  for (const z of levels) p.rect(.02, z - .035, w - .04, .035, { fill: pale(WOOD, .15), stroke: INK });
}
function dressing(s, r, lit) {
  const y0 = 1.36, y1 = 2.24, w = .58, z = .74, x = -W;
  for (const y of [y1 - .08, y0 + .035]) s.box([x + w - .08, y, 0], [.045, .045, z - .15], WOOD); // legs, inside the frame of the drawers
  s.box([x, y0, z - .16], [w, y1 - y0, .14], WOOD, { faces: { right: (f, a, b) => { f.panel(.05, .025, a / 2 - .07, b - .05, WOOD, { bevel: .015 }); f.panel(a / 2 + .02, .025, a / 2 - .07, b - .05, WOOD, { bevel: .015 }); for (const k of [.25, .75]) f.poly(ring(a * k, b / 2, .014), { fill: BRASS, stroke: INK, sw: .8 }); } } });
  s.box([x - .02, y0 - .03, z - .02], [w + .04, y1 - y0 + .06, .035], pale(WOOD, .08));
  const m = s.plane([x + .1, 2.2, z + .02], [.78, -.62, 0]), at = z + .02; const turnM = Math.atan2(-.62, .78) * 180 / Math.PI, away = [.62, .78], M = (a, o, h = 0) => { const l = Math.hypot(.78, .62); return [x + .1 + (.78 * a + away[0] * o) / l, 2.2 + (-.62 * a + away[1] * o) / l, at + h]; };
  // Toilet mirror: two posts on crosswise feet, joined by a bar; the oval turns between them.
  for (const a of [.02, .44]) s.box(M(a - .015, -.07), [.03, .14, .025], WOOD, { yaw: turnM, line: .9 }); s.box(M(.03, -.01, .045), [.4, .02, .03], WOOD, { yaw: turnM, line: .9 }); for (const a of [.02, .44]) s.turned([[.014, 0], [.016, .06], [.01, .1], [.012, .42], [.017, .45], [.008, .48], [0, .5]], M(a, 0, .025), WOOD, { hatch: false });
  const oval = ring(.23, .37, .168, .262, 28); for (const [a, b] of [[.02, .06], [.4, .44]]) m.line([[a, .37], [b, .37]], { sw: 5 }).line([[a, .37], [b, .37]], { sw: 3, stroke: BRASS }); m.poly(ring(.23, .37, .19, .285, 28), { fill: '#a5702a', stroke: INK, sw: 1.3 }).poly(oval, { fill: s.down([0, lit ? '#c99a5c' : '#cfc7b4'], [1, lit ? '#6b4630' : '#8b8492']), stroke: INK }).hatch(oval, { angle: 60, gap: .05, op: .35 });
  const tops = []; for (const [a, b] of [[x + .16, 1.5], [x + .5, 2.06]]) { s.turned([[.05, 0], [.055, .01], [.015, .025], [.022, .08], [.012, .13], [.03, .15]], [a, b, at], BRASS); s.turned([[.012, 0], [.011, lit ? .1 : .15]], [a, b, at + .15], '#f3ead2', { hatch: false }); const p = s.project([a, b, at + (lit ? .25 : .3)]), k = s.scale([a, b, at]); if (lit) s.poly2(trace(`M${p[0]} ${p[1] + 2} Q${p[0] - .022 * k} ${p[1] - .02 * k} ${p[0]} ${p[1] - .075 * k} Q${p[0] + .022 * k} ${p[1] - .02 * k} ${p[0]} ${p[1] + 2} Z`), { fill: '#fff2b8', stroke: '#f2a23a', sw: 1.2 }); tops.push([p[0], p[1] - .03 * k]); }
  for (const [a, b, q, h, c] of [[.36, 1.62, .03, .06, '#d8c9b0'], [.44, 1.56, .025, .05, '#a3262b'], [.42, 1.74, .035, .045, '#e6d9c0'], [.3, 1.48, .025, .09, '#4f6f6a'], [.5, 1.7, .02, .04, '#6b4a30']]) s.turned([[q, 0], [q, h * .75], [q * 1.1, h * .75], [q * 1.1, h]], [x + a, b, at], c);
  const t = s.floor(at + .003); t.poly(ring(x + .46, 1.46, .06, .05), { fill: '#7a1f2a', stroke: INK }); t.poly(trace(`M${x + .41} 1.46 C${x + .43} 1.5 ${x + .45} 1.46 ${x + .46} 1.47 C${x + .47} 1.46 ${x + .49} 1.5 ${x + .51} 1.46 C${x + .49} 1.44 ${x + .43} 1.44 ${x + .41} 1.46 Z`, 5), { fill: '#2c1810', stroke: INK, sw: .7 });
  // Stool pushed under.
  s.turned([[.12, 0], [.12, .02], [.05, .05], [.03, .1], [.035, .3], [.06, .38], [.155, .4], [.16, .42], [.16, .46], [.152, .475]], [x + .72, 1.72, 0], '#7a3a22'); return tops;
}
function trunk(s) {
  const c = '#55616a', [x, y, w, d, h] = [-.42, 1.72, .98, .5, .36]; s.poly(box2(x - .04, y - .05, w + .1, d).map(p => [...p, .002]), { fill: '#100a0c', op: .45 });
  s.box([x, y, 0], [w, d, h], c, { faces: { front: (f, a, b) => { f.hatch(box2(0, 0, a, b), { angle: 0, gap: .02, op: .25 }); f.rect(0, b - .08, a, .02, { fill: dark(c, .35), stroke: INK, sw: .8 }); for (const k of [.2, .74]) { f.rect(a * k, 0, .06, b, { fill: '#5f3417', stroke: INK }); f.rect(a * k - .008, b * .55, .076, .06, { stroke: BRASS, sw: 2.4 }); } f.rect(a / 2 - .05, b - .15, .1, .11, { fill: BRASS, stroke: INK }).poly(ring(a / 2, b - .1, .012), { fill: INK }); f.rect(.03, .05, .14, .12, { fill: '#e9ddba', stroke: INK, sw: .8 }).lines([[[.05, .13], [.15, .13]], [[.05, .1], [.13, .1]], [[.05, .07], [.15, .07]]], { sw: 1 }); } } });
  const t = s.floor(h + .002); for (const k of [.2, .74]) t.rect(x + w * k, y, .06, d, { fill: '#6f401f', stroke: INK }); t.hatch(box2(x, y, w, d), { angle: 0, gap: .05, op: .3 });
}
function sticks(s) {
  // They stand on the bottom of the jar and lean on its rim.
  const at = [.84, 1.5, 0], RIM = .125, H = .48, rim = arc(at[0], at[1], RIM, RIM, 0, 360, 28).slice(0, -1).map(p => [...p, H]);
  s.turned([[.1, 0], [.1, .03], [.085, .05], [.095, .3], [.12, .46], [RIM, H]], at, '#3e6a68', { shine: .4, cap: '#0f1d1d' }); s.poly(rim, { fill: '#0f1d1d', stroke: INK });
  const lean = [[-.045, .05, .98, { color: '#5a3218', crook: -1 }, -.1, .06], [.03, .055, .9, { color: '#2a1a14', knob: true }, .05, .07], [.05, -.02, .99, { color: '#7a5226', crook: -1 }, .1, 0], [-.04, -.03, .86, { color: '#22242e', furled: '#23262f', crook: -1 }, -.085, -.04]];
  for (const [fx, fy, high, look, rx, ry] of lean) { const t = high / H; stick(s, [at[0] + fx * .6, at[1] + fy * .6, .05], [at[0] + fx * .6 + (rx - fx * .6) * t * .8, at[1] + fy * .6 + (ry - fy * .6) * t * .8, high], look); }
  // The front of the jar, over the sticks.
  const lip = arc(at[0], at[1], RIM, RIM, 180, 360, 14).map(p => s.project([...p, H])), k = s.scale(at), [cx] = s.project(at), body = [[RIM, H], [.12, .46], [.095, .3], [.085, .05], [.1, .03], [.1, 0]], y = h => s.project([at[0], at[1], h])[1];
  const foot = arc(at[0], at[1], .1, .1, 360, 180, 10).map(p => s.project([...p, 0]));
  s.poly2([...lip, ...body.slice(1, -1).map(([q, h]) => [cx + q * k, y(h)]), ...foot, ...body.slice(1, -1).reverse().map(([q, h]) => [cx - q * k, y(h)])], { fill: s.across([0, dark('#3e6a68', .5)], [.3, pale('#3e6a68', .4)], [.62, '#3e6a68'], [1, dark('#3e6a68', .55)]), stroke: INK });
  const [dx, dy] = s.project([at[0], at[1] - .1, .24]); s.poly2([[dx, dy - .09 * k], [dx + .055 * k, dy], [dx, dy + .09 * k], [dx - .055 * k, dy]], { fill: '#d8c58d', stroke: INK });
}
