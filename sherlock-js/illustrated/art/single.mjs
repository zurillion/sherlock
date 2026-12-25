// The Great Northern's "Single" by Patrick Stirling, Doncaster 1870, after No. 1 in
// the museum at York. Measures and sources: locations/kings-cross.md.
import { INK, arc, dark, ring, trace } from './kit.mjs';
import { BLACK, BRASS, STEEL, Stock, soft, steps } from './stock.mjs';

const GREEN = '#6a9a3c', EDGE = '#26401f', WHITE = '#f1ecd2', BROWN = '#5a2d24', RED = '#c2362a', H = 2.16;
const DRIVER = { v: -5.69, r: 1.232 }, CRANK = { r: .356, at: 212 };
const mirror = half => [...half, ...[...half].reverse().map(([a, h]) => [-a, h])];
/** The running plate: level, up over the crank, and level again. */
const plate = v => { const d = Math.abs(v - DRIVER.v); return 1.3 + .6 * (d < .3 ? 1 : d > 1.3 ? 0 : (1 + Math.cos((d - .3) * Math.PI)) / 2); };

export function single(s, place, night) {
  const F = new Stock(s, place), px = (v, m, l) => F.px(v, m, l);
  const lining = (a, v0, v1, h0, h1, r = .07) => F.flanks(a, [soft(v0, v1, h0, h1, r)], { stroke: EDGE, sw: px((v0 + v1) / 2, .07, 1.5) }).flanks(a, [soft(v0 + Math.sign(v1 - v0) * .05, v1 - Math.sign(v1 - v0) * .05, h0 + .05, h1 - .05, r)], { stroke: WHITE, sw: px(v0, .013, .8) });

  // Wheels and frames, on both sides.
  for (const v of [-1.35, -3.33]) F.pair(v, .597, { color: GREEN, spokes: 12, line: EDGE });
  F.pair(DRIVER.v, DRIVER.r, { color: GREEN, spokes: 22, line: EDGE, crank: CRANK }); F.pair(-8.33, .622, { color: GREEN, spokes: 12, line: EDGE });
  F.part([-.6, .6, -9.4, -.55, .7, 1.24], () => F.box(-.6, .6, -9.4, -.55, .72, 1.24, dark(BROWN, .35), { gap: .1 }));
  F.part([-.48, .48, -8, -6.5, .3, .7], () => F.box(-.48, .48, -8, -6.5, .3, .7, BLACK)); // The ashpan.
  F.part([-1.28, -.7, -9.5, -3, 1.2, 1.3], () => F.box(-1.28, -.7, -9.5, -3, 1.2, 1.3, BROWN));
  F.part([-1.37, -.68, -3, -1.96, .85, 1.56], () => F.drum(-3, -1.96, -1.02, 1.2, .34, BLACK));

  // The boiler: no dome; the firebox comes down square between the wheels.
  F.part([-.66, .66, -6.7, -2.9, H - .66, H + .66], () => {
    F.drum(-6.7, -2.9, 0, H, .66, GREEN, { steps: 44, gap: .05 }).gleam(-6.7, -2.95, 0, H, .66, 52, .1, .5).gleam(-6.7, -2.95, 0, H, .66, 40, .025, .55);
    for (const v of [-6.62, -5.5, -4.4, -3.4, -2.97]) F.band(v, H, .66, INK, WHITE);
  });
  F.part([-.675, .675, -8.05, -6.7, 1.3, H + .675], () => {
    F.along(-8.05, -6.7, mirror([[.66, 1.3], ...arc(0, H, .675, .675, 0, 90, 14)]), GREEN, { gap: .06 }).gleam(-8.05, -6.75, 0, H, .675, 52, .1, .5);
    for (const v of [-7.95, -6.78]) F.band(v, H, .675, INK, WHITE);
  });
  F.part([-.3, .3, -7.62, -7.02, H + .5, H + 1.5], () => F.stand(-7.32, H, .69, [.3, [.245, .8], [.2, .9]], trace('M.26 .72C.2 .86 .13 1.05 .115 1.3L.115 1.36C.13 1.42 .17 1.44 .18 1.46L.18 1.5'), BRASS, { shine: .6 }));

  // The smokebox: its sides sweep out and close over the cylinders.
  const sweep = [[-.3, .88], [.6, .88], [1.02, .845], ...arc(1.02, 1.2, .355, .355, -90, 42, 12), ...trace('M1.284 1.437C1.02 1.56 .8 1.76 .77 2.1', 9).slice(1), ...arc(0, H, .77, .77, 4, 112, 15)];
  F.part([-.3, 1.38, -2.92, -1.98, .84, H + .77], () => {
    F.along(-2.92, -1.98, sweep, BLACK, { gap: .07, crease: .75 }); for (const [a, h, op, m] of [[.5, 2.745, .4, .035], [.88, 1.795, .3, .03], [1.275, 1.45, .45, .02]]) F.streak(a, -2.84, -2.06, h, m, op);
    F.rivets(steps(-2.88, -2.02, 9).flatMap(v => [[1.375, v, 1.2]]), .014);
  });
  F.part([-.77, .77, -1.98, -1.78, 1.3, H + .77], () => smokebox(F));
  F.part([-.36, .36, -2.8, -2.06, H + .6, H + 2], () => F.stand(-2.43, H, .77, [.36, [.27, .9], [.22, 1.06], [.2, 1.14]], trace('M.27 .85C.21 1 .2 1.1 .195 1.2L.185 1.62C.185 1.7 .2 1.73 .25 1.74C.285 1.75 .29 1.8 .29 1.84C.29 1.87 .28 1.89 .27 1.9', 6), BLACK, { shine: .32 }));

  // Cylinder, slide bars, crosshead and rod: one line from the piston to the crank.
  const c = CRANK.at * Math.PI / 180, pin = [DRIVER.v + Math.cos(c) * CRANK.r, DRIVER.r + Math.sin(c) * CRANK.r], cross = [-3.95, 1.16];
  F.part([.77, 1.36, -1.98, -1.85, .86, 1.54], () => {
    F.drum(-1.98, -1.85, 1.02, 1.2, .335, '#8d8b93', { gap: .2 }).fronts(-1.849, [ring(1.02, 1.2, .27, .27, 28), ring(1.02, 1.2, .1, .1, 16)], { sw: .8 }).front(-1.848, arc(1.02, 1.2, .24, .24, 95, 190, 10).concat(arc(1.02, 1.2, .14, .14, 190, 95, 10)), { fill: '#fff', op: .3, stroke: 'none' }).rivets(ring(1.02, 1.2, .302, .302, 14).map(([a, h]) => [a, -1.848, h]), .02, '#c9c7cd');
  });
  F.part([.9, 1.14, -4.35, -2.92, 1, 1.24], () => { F.box(.95, 1.1, -3.02, -2.92, 1.05, 1.24, BLACK); for (const h of [1.04, 1.24]) F.box(.95, 1.09, -4.3, -2.95, h - .035, h + .0, STEEL, { gap: .3 }); F.box(.93, 1.11, -4.35, -4.24, .98, 1.24, BROWN).box(.94, 1.12, cross[0] - .14, cross[0] + .14, 1.05, 1.2, '#cfa24a', { gap: .3 }).bar([[1.02, -3.1, 1.13], [1.02, cross[0], 1.13]], .06); });
  F.part([.98, 1.12, pin[0] - .2, cross[0], pin[1] - .2, 1.22], () => {
    const l = Math.hypot(cross[0] - pin[0], cross[1] - pin[1]), u = [(cross[0] - pin[0]) / l, (cross[1] - pin[1]) / l], n = [-u[1], u[0]], q = (d, w) => [pin[0] + u[0] * d + n[0] * w, pin[1] + u[1] * d + n[1] * w];
    F.across(1, 1.05, [q(.05, -.085), q(l - .05, -.05), q(l - .05, .05), q(.05, .085)], STEEL, { gap: .5 }).flankLines(1.052, [[q(.2, .02), q(l - .15, .012)]], { stroke: '#fff', sw: px(-4.8, .02, 1), op: .8 });
    F.across(.98, 1.1, [q(-.17, -.12), q(.15, -.12), q(.15, .12), q(-.17, .12)], '#cfcdd4', { gap: .5 }).flank(1.101, ring(...pin, .07, .07, 16), { fill: '#8d8b93' }).flanks(1.101, [[q(.15, -.12), q(.15, .12), q(.09, .12), q(.09, -.12)]], { fill: BRASS });
  });

  // The curved plate that hangs under the cylinder, and the steps.
  F.part([.86, .92, -2.86, -1.82, .36, .86], () => F.across(.87, .91, [...arc(-2.34, .86, .5, .47, 180, 360, 18), ...arc(-2.34, .86, .34, .3, 360, 180, 18)], GREEN).flankLines(.912, [arc(-2.34, .86, .45, .42, 182, 358, 18), arc(-2.34, .86, .38, .345, 182, 358, 18)], { stroke: WHITE, sw: px(-2.3, .012, .8) }));
  F.part([1.0, 1.26, -9.4, -8.95, .4, 1.2], () => { F.across(1.2, 1.23, [[-9.35, 1.2], [-9.0, 1.2], [-9.05, .42], [-9.3, .42]], BROWN).box(1.02, 1.26, -9.38, -8.97, .42, .45, BROWN).box(1.02, 1.26, -9.38, -8.97, .8, .83, BROWN); });

  // The splasher is one piece with the wheel case: brass rim, eleven slots.
  const { v: W, r: R } = DRIVER;
  F.part([.7, 1, W - 1.42, W + 1.42, 1.3, R + 1.42], () => {
    F.across(.7, 1, [...arc(W, R, 1.42, 1.42, 3, 177, 40)], GREEN, { gap: .08, capShade: .02, line: .01 });
    F.flank(1.002, [...arc(W, R, 1.42, 1.42, 3, 177, 40), ...arc(W, R, 1.355, 1.355, 177, 3, 40)], { fill: BRASS, sw: .9 }).flankLines(1.003, [arc(W, R, 1.325, 1.325, 3, 177, 40)], { stroke: WHITE, sw: px(W, .013, .8) });
    const slot = t => { const c = Math.cos(t), z = Math.sin(t), q = ([d, w]) => [W + c * d - z * w, R + z * d + c * w]; return [...arc(1.19, 0, .07, .07, 90, -90, 8), ...arc(.9, 0, .045, .052, 270, 90, 8)].map(q); }, list = steps(18, 162, 10).map(d => slot(d * Math.PI / 180));
    F.flanks(1.003, list, { fill: '#17120f', sw: 1 }).flanks(1.004, list, { stroke: WHITE, sw: px(W, .01, .6), op: .85 });
  });
  const panel = (v0, v1, h1) => F.part([.6, .97, v0, v1, 1.3, h1], () => { F.box(.6, .97, v0, v1, 1.3, h1, GREEN); lining(.972, v0 + .05, v1 - .05, 1.36, h1 - .06, .05); });
  panel(W + 1.02, W + 1.72, 2.36); panel(-8.05, W - 1.42, 2.0);
  F.part([.6, 1.28, W + 1.72, -3, 1.24, 1.3], () => F.box(.6, 1.28, W + 1.72, -3, 1.24, 1.3, BROWN));
  // The running plate goes over everything that turns.
  for (const [v0, v1, n, top] of [[-9.5, -8.05, 2, 1.3], [-8.05, W + 1.72, 60, 1.92]]) F.part([.96, 1.28, v0, v1, 1.2, top], () => { const l = steps(v0, v1, n); F.across(1.0, 1.28, [...l.map(v => [v, plate(v)]), ...[...l].reverse().map(v => [v, plate(v) - .1])], BROWN, { gap: .4, crease: .2, capShade: .02 }).flankLines(1.283, [l.map(v => [v, plate(v) - .02])], { stroke: '#a8806a', sw: px(W, .014, .8) }).flankLines(1.283, [l.map(v => [v, plate(v) - .08])], { stroke: '#c8603c', sw: px(W, .01, .7) }); });

  // The cab: sides and roof bent from one sheet.
  const cab = mirror([[1.12, 1.3], [1.12, 2.92], ...arc(.66, 2.92, .46, .5, 0, 90, 10)]);
  F.part([-1.13, 1.13, -9.45, -8.05, 1.3, 3.43], () => {
    F.along(-9.45, -8.05, cab, GREEN, { gap: .07, crease: .3, capShade: .05 }).front(-8.045, cab, { fill: 'none', stroke: EDGE, sw: px(-8, .06, 1.6) });
    for (const m of [-.8, .8]) F.front(-8.04, ring(m, 2.86, .185, .185, 24), { fill: BRASS }).front(-8.035, ring(m, 2.86, .145, .145, 24), { fill: night ? '#ffcf7a' : '#c9d3c8' });
    F.flank(1.122, [[-9.45, 3.02], [-9.45, 2.05], ...trace('M-9.45 2.05C-9.4 2.35 -9.12 2.35 -9.1 2.7C-9.09 2.9 -9.12 2.96 -9.14 3.02')], { fill: '#1a1416' }); lining(1.123, -8.98, -8.13, 1.4, 2.9, .06); F.letters(1.125, 'Nº 1', -8.56, 1.72, .27, { fill: '#e8c35a', stroke: '#7a2018', 'stroke-width': .035, 'paint-order': 'stroke' }).bar([[1.16, -9.38, 1.45], [1.16, -9.38, 2.0]], .03, BRASS);
  });

  // Footplate, beam and everything that hangs on it.
  F.part([-1.22, 1.22, -1.78, -.52, 1.24, 1.3], () => F.box(-1.22, 1.22, -1.78, -.52, 1.24, 1.3, '#2c2a30', { gap: .1 }));
  for (const m of [-1, 1]) {
    const [a, b] = m > 0 ? [1.13, 1.18] : [-1.18, -1.13]; F.part([a, b, -1.84, -.55, .84, 1.24], () => F.across(a, b, trace('M-.55 1.24L-.55 .86C-.72 .9 -.8 1.12 -1.05 1.15L-1.84 1.15L-1.84 1.24', 8), BROWN));
    const [c, d] = m > 0 ? [.6, .65] : [-.65, -.6]; F.part([c, d, -1.78, -.92, 1.3, 1.98], () => { const l = trace('M-1.78 1.3L-1.78 1.98C-1.5 1.98 -1.42 1.78 -1.36 1.62C-1.3 1.42 -1.1 1.4 -.92 1.34L-.92 1.3', 8); F.across(c, d, l, '#4a2a24').flank(d + .001, ring(-1.6, 1.62, .06, .06, 14), { fill: '#120d0e' }).flankLines(d + .002, [l.slice(1, -1)], { stroke: STEEL, sw: px(-1.4, .025, 1.2) }); });
    F.part([m * .75 - .06, m * .75 + .06, -.72, -.55, .1, .84], () => F.across(m * .75 - .055, m * .75 + .055, trace('M-.66 .84C-.66 .5 -.56 .34 -.6 .1L-.65 .1C-.62 .34 -.72 .5 -.72 .84'), '#5a565c'));
  }
  F.part([-1.2, 1.2, -.55, -.47, .84, 1.27], () => {
    F.box(-1.2, 1.2, -.55, -.47, .84, 1.27, RED, { gap: .5 }).fronts(-.469, [[[-1.17, .87], [1.17, .87], [1.17, 1.24], [-1.17, 1.24]]], { stroke: INK, sw: px(0, .03, 2) }).fronts(-.468, [[[-1.145, .895], [1.145, .895], [1.145, 1.215], [-1.145, 1.215]]], { stroke: WHITE, sw: px(0, .012, 1) });
    for (const [t, a] of [['Nº', -.5], ['1', .19]]) F.title(t, -.467, a, .97, .22, { fill: '#efcb62', stroke: '#4a120d', 'stroke-width': .06, 'paint-order': 'stroke' }); F.rivets([-1.08, -.62, -.12, .12, .62, 1.08].flatMap(a => [.92, 1.19].map(h => [a, -.467, h])), .016, '#e2584a');
  });
  F.buffers(0, 1.05, -.47, '#3a2826').coupling(-.47, 1.05);
  F.part([-.2, .02, -.47, -.32, .7, 1.8], () => { const l = trace('M-.1 .72L-.1 1.62C-.1 1.78 .02 1.8 .1 1.72C.24 1.56 .2 1.42 .06 1.34', 6).map(([a, h]) => [a - .06, -.4, h]); F.line(l, { sw: px(0, .075) + 1.6 }).line(l, { sw: px(0, .075), stroke: '#38343a' }).line(l.slice(4), { sw: px(0, .075), stroke: '#15120f', dash: `1.4 ${Math.max(2, px(0, .03)).toFixed(1)}`, cap: 'butt', op: .8 }); });
  for (const [v0, v1, posts] of [[-8, -3.4, [-7.4, -5.9, -4.4]], [-3.4, -2.05, [-2.9]]]) F.part([.58, .7, v0, v1, 2.5, 2.62], () => { for (const v of posts) F.bar([[.58, v, 2.52], [.66, v, 2.56]], .035); F.bar([[.66, v0, 2.56], [.66, v1, 2.56]], .035, STEEL, 'butt'); });
  F.part([-.7, .7, -1.78, -1.7, 2.5, 2.9], () => F.bar([...trace('M.7 2.5C.62 2.68 .42 2.8 0 2.8C-.42 2.8 -.62 2.68 -.7 2.5', 9).map(([a, h]) => [a, -1.72, h])], .035));
  tender(F, lining); const lamps = [-.87, .87].map(a => F.lamp(a, -.68, 1.32, night)); F.paint();
  return { knots: F.knots, lamps, chimney: s.project(F.at(0, -2.43, H + 1.9)), cock: s.project(F.at(1.1, -1.8, .7)), k: s.scale(F.at(0, 0, 2)), end: -15.29 };
}

/** The door of the smokebox, with its two straps, and the plate round it. */
function smokebox(F) {
  const body = mirror([[.62, 1.3], [.66, 1.6], [.755, 2.02], ...arc(0, H, .77, .77, 0, 90, 14)]), h = H - .06;
  F.along(-1.98, -1.78, body, BLACK, { gap: .07, crease: .5, capShade: -.04 }).fronts(-1.779, [body.map(([a, z]) => [a * .955, H + (z - H) * .955])], { stroke: '#5c5962', sw: .9 });
  F.rivets([...arc(0, H, .745, .745, 8, 172, 22).map(([a, z]) => [a, -1.778, z]), ...steps(1.42, 1.95, 4).flatMap(z => [-1, 1].map(m => [m * (.6 + (z - 1.3) * .19), -1.778, z]))], .014);
  F.solid([[-1.78, .56], [-1.74, .56], [-1.715, .5], [-1.7, .3], [-1.695, .08]].map(([v, r]) => ring(0, h, r, r, 36).map(([a, z]) => [a, v, z])), '#2c2a31', { gap: .3, crease: .55 });
  F.front(-1.692, [...arc(0, h, .47, .47, 60, 125, 12), ...arc(0, h, .34, .4, 125, 60, 12)], { fill: '#d6dbe6', op: .3, stroke: 'none' }).front(-1.692, [...arc(0, h, .5, .5, 200, 330, 16), ...arc(0, h + .06, .47, .4, 330, 200, 16)], { fill: '#0b090c', op: .45, stroke: 'none' });
  for (const z of [.2, -.2]) F.along(-1.71, -1.665, [[-.6, h + z - .032], [.42, h + z - .026], [.42, h + z + .026], [-.6, h + z + .032]], '#d3d1d8', { gap: .4 }); F.bar([[-.6, -1.68, h - .3], [-.6, -1.68, h + .3]], .05);
  F.solid([[-1.7, .07], [-1.64, .06]].map(([v, r]) => ring(0, h, r, r, 14).map(([a, z]) => [a, v, z])), STEEL, { gap: .4 }).bar([[-.03, -1.62, h - .2], [.03, -1.62, h + .2]], .04);
}

function tender(F, lining) {
  const a = 1.16, v0 = -10, v1 = -14.86, px = F.px.bind(F), wheels = [-10.95, -12.45, -13.95];
  for (const v of wheels) F.pair(v, .622, { color: GREEN, spokes: 12, line: EDGE });
  F.part([-1.1, .66, v1, v0, .75, 1.3], () => F.box(-1.1, .6, v1, v0, .8, 1.3, '#1f1a1c', { gap: .12 }));
  // The frame is outside the wheels, cut away between one axle box and the next.
  F.part([1.02, 1.3, v1, v0, .5, 1.38], () => {
    F.box(1.06, 1.1, v1, v0, .74, 1.3, BROWN, { gap: .12 }); const gaps = [-10.35, -11.7, -13.2, -14.5].map((v, i) => { const w = i % 3 ? .42 : .22; return [...arc(v, .84, w, .34, 0, 180, 14)]; });
    F.flanks(1.101, gaps, { fill: '#0f0b0c', sw: 1 }).flanks(1.102, gaps, { stroke: '#c8603c', sw: px(-12, .012, .7) }); F.rivets(steps(v1 + .1, v0 - .1, 28).map(v => [1.102, v, 1.25]), .014, '#8a5546');
    for (const v of wheels) { // Axle box in its guides, and the spring over it.
      F.box(1.1, 1.13, v - .22, v + .22, .46, .86, BROWN).box(1.12, 1.27, v - .11, v + .11, .5, .76, '#6a4038', { gap: .1 }); for (let k = 0; k < 5; k++) { const w = .44 - k * .075, z = 1.1 - k * .038; F.across(1.14, 1.22, [...arc(v, z - .1, w, .1, 180, 0, 10), ...arc(v, z - .128, w, .1, 0, 180, 10)], '#55525a', { gap: .6, line: .8 }); } F.box(1.13, 1.24, v - .05, v + .05, .76, 1.13, '#6a4038'); for (const m of [-.44, .44]) F.bar([[1.18, v + m, 1.0], [1.18, v + m, 1.24]], .04, '#6a676e');
    }
  });
  F.part([-1.25, 1.25, v1, v0, 1.3, 1.38], () => F.box(-1.25, 1.25, v1, v0, 1.3, 1.38, BROWN, { gap: .3 }));
  F.part([-1.22, 1.22, v1, v0, 1.38, 2.52], () => {
    F.along(v1, v0, [[-a, 1.38], [a, 1.38], [a, 2.36], [a + .06, 2.45], [a + .06, 2.5], [-a - .06, 2.5], [-a - .06, 2.45], [-a, 2.36]], GREEN, { gap: .07, crease: .7 }); lining(a + .003, v1 + .12, v0 - .12, 1.48, 2.3, .1);
    ['G', 'N', 'R'].forEach((t, i) => F.letters(a + .005, t, (v0 + v1) / 2 + (i - 1) * 1.1 * (F.side > 0 ? 1 : -1), 1.8, .28, { fill: '#e8c35a', stroke: '#7a2018', 'stroke-width': .035, 'paint-order': 'stroke' })); F.bar([[a + .05, v0 - .06, 1.45], [a + .05, v0 - .06, 2.25]], .03, BRASS);
  });
  F.part([-1.05, 1.05, v1 + .4, v0 - .15, 2.52, 2.95], () => { // Coal, over the rim.
    const r = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1), top = steps(v0 - .15, v1 + .5, 22).map((v, i) => [v, 2.62 + .24 * Math.sin(i / 22 * Math.PI) + r(i) * .07]); F.flank(.4, [[v0 - .15, 2.5], ...top, [v1 + .5, 2.5]], { fill: '#1a181d', sw: 1.1 });
    F.flankLines(.41, top.slice(1, -1).map(([v, h], i) => [[v, h - .02], [v - .08, h - .1 - r(i + 40) * .06]]), { stroke: '#8c8a97', sw: 1.1, op: .8 });
  });
  F.part([-1.0, 1.0, -9.99, -9.5, 1.1, 1.28], () => F.box(-1.0, 1.0, -9.99, -9.5, 1.1, 1.28, '#2a2528'));
  F.part([-1.2, 1.2, v1 - .08, v1, .84, 1.3], () => F.box(-1.2, 1.2, v1 - .08, v1, .84, 1.3, RED));
  for (const m of [-.87, .87]) F.part([m - .22, m + .22, -15.29, v1 - .08, .83, 1.27], () => F.drum(-15.22, v1 - .08, m, 1.05, .12, '#3a2826', { steps: 14 }).drum(-15.29, -15.22, m, 1.05, .21, STEEL, { steps: 18 }));
}
