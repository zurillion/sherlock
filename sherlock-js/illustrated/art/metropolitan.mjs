// The Metropolitan Railway's class A, Beyer Peacock 1864-1869, after No. 23 in the
// London Transport Museum. Measures and sources: locations/kings-cross.md.
import { INK, arc, ring, trace } from './kit.mjs';
import { BLACK, BRASS, STEEL, Stock, soft, steps } from './stock.mjs';

const RED = '#8f2a24', FIRE = '#c63a2b', LINE = '#e6bd58', H = 1.96, NUMBER = '23', DRIVE = [-4.93, -7.62], R = .889, CRANK = { r: .254, at: 235 };
const mirror = half => [...half, ...[...half].reverse().map(([a, h]) => [-a, h])];

export function metropolitan(s, place, night) {
  const F = new Stock(s, place), px = (v, m, l) => F.px(v, m, l);
  /** Black band between two yellow lines, as on every panel of these engines. */
  const lining = (a, v0, v1, h0, h1, r = .07) => { const q = d => soft(v0 - d, v1 + d, h0 + d, h1 - d, r); F.flanks(a, [q(.022)], { stroke: '#17120f', sw: px((v0 + v1) / 2, .05, 1.6) }).flanks(a, [q(-.004), q(.05)], { stroke: LINE, sw: px((v0 + v1) / 2, .012, .8) }); };

  for (const v of [-1.3, -2.52]) F.pair(v, .457, { color: RED, spokes: 8, line: LINE });
  DRIVE.forEach(v => F.pair(v, R, { color: RED, spokes: 16, line: LINE, crank: CRANK, weight: 55 }));
  F.part([-.6, .6, -9.25, -.55, .68, 1.16], () => F.box(-.6, .6, -9.25, -.55, .68, 1.16, '#3a1916', { gap: .1 }));
  F.part([-.5, .5, -7.3, -5.9, .3, .68], () => F.box(-.5, .5, -7.3, -5.9, .3, .68, BLACK));
  for (const [p, q] of [[-9.25, -8.52], [-8.52, -1.5]]) F.part([-1.25, -.66, p, q, 1.16, 1.22], () => F.box(-1.25, -.66, p, q, 1.16, 1.22, '#2a262c'));
  F.part([-1.27, -.66, -7.95, -3.75, 1.22, 2.32], () => F.box(-1.27, -.66, -7.95, -3.75, 1.22, 2.32, RED));

  // Boiler, dome, and the screen that is all the shelter the driver has.
  F.part([-.65, .65, -7.35, -2.45, H - .65, H + .65], () => { F.drum(-7.35, -2.45, 0, H, .65, RED, { steps: 44 }).gleam(-7.3, -2.5, 0, H, .65, 52, .09, .35); for (const v of [-6.3, -4.95, -3.65, -2.52]) F.band(v, H, .65, '#17120f', LINE); });
  F.part([-.42, .42, -4.75, -3.9, H + .4, H + 1.4], () => F.stand(-4.32, H, .65, [.39, [.378, .66], [.37, .74]], [[.37, .72], [.37, 1.0], ...arc(0, 1.0, .37, .36, 0, 78, 9)], BRASS, { shine: .6 }));
  const shield = mirror([[1.25, 2.32], [1.2, 2.4], [1.15, 2.55], [1.15, 2.95], ...arc(.87, 2.95, .28, .28, 0, 90, 8)]);
  F.part([-1.25, 1.25, -7.42, -7.36, 2.32, 3.24], () => {
    F.along(-7.42, -7.36, shield, RED, { gap: .2, capShade: .02 }).front(-7.355, shield, { fill: 'none', stroke: LINE, sw: px(-7.4, .035, 1.4) });
    for (const m of [-.7, .7]) F.front(-7.35, ring(m, 2.88, .2, .2, 26), { fill: '#17120f' }).front(-7.349, ring(m, 2.88, .17, .17, 26), { fill: BRASS }).front(-7.347, ring(m, 2.88, .135, .135, 24), { fill: night ? '#ffcf7a' : '#c9d3c8' });
  });
  F.part([.1, .4, -6.95, -6.7, H + .55, H + 1.05], () => s.turned([[.045, .55], [.045, .8], [.085, .83], [.085, .87], [.03, .9], [.03, .98]], F.at(.25, -6.82, H), BRASS, { shine: .5 }));

  // The bunker, across the footplate from the tanks.
  const bunker = mirror([[1.25, 1.22], [1.25, 2.42], [1.05, 2.42], [.98, 2.62], ...arc(.8, 2.62, .18, .2, 0, 90, 5)]);
  F.part([-1.25, 1.25, -9.35, -8.52, 1.22, 2.85], () => { F.along(-9.35, -8.52, bunker, RED, { gap: .08 }); lining(1.252, -9.24, -8.63, 1.34, 2.3); F.bar([[1.28, -8.48, 1.4], [1.28, -8.48, 2.3]], .03); });
  F.part([.9, 1.25, -8.52, -7.95, .5, 1.16], () => { for (const h of [.5, .85]) F.box(.95, 1.25, -8.48, -8.0, h, h + .03, '#4a4148'); for (const v of [-8.48, -8.0]) F.box(.97, 1.0, v - .02, v + .02, .5, 1.16, '#4a4148'); });

  // The tank on our side, with the arms of the company.
  F.part([.66, 1.28, -7.95, -3.75, 1.22, 2.33], () => {
    const plan = [[.66, -3.75], ...arc(1.17, -3.85, .1, .1, 90, 0, 6), ...arc(1.17, -7.85, .1, .1, 0, -90, 6), [.66, -7.95]]; F.solid([1.22, 2.32].map(h => plan.map(([a, v]) => [a, v, h])), RED, { gap: .09, crease: .1 });
    for (const [a, b] of [[-5.05, -3.95], [-6.4, -5.15], [-7.78, -6.5]]) lining(1.272, a, b, 1.34, 2.2);
    for (const v of [-5.1, -6.45]) F.flankLines(1.273, [[[v, 1.24], [v, 2.31]]], { sw: 1, op: .7 }); F.rivets([...steps(-7.85, -3.85, 34).map(v => [1.272, v, 2.28]), ...steps(1.3, 2.24, 9).flatMap(h => [-5.1, -6.45].map(v => [1.274, v, h]))], .013, '#b8564a');
    const c = [-5.775, 1.77]; F.flanks(1.274, [ring(...c, .42, .33, 34), ring(...c, .27, .2, 30)], { fill: 'none', stroke: LINE, sw: px(-5.8, .016, 1) }).letters(1.276, NUMBER, c[0], 1.7, .24, { fill: LINE, style: "font-family:'Times New Roman',Times,serif" });
    // The words go round the oval, one letter at a time.
    for (const [word, from, to] of [['METROPOLITAN', 160, 20], ['RAILWAY', 222, 318]]) [...word].forEach((ch, i) => { const t = (from + (to - from) * i / (word.length - 1)) * Math.PI / 180, z = 1.77 + Math.sin(t) * .265; F.letters(1.276, ch, c[0] - F.side * Math.cos(t) * .345, z - .03, .075, { fill: LINE }); });
    F.solid([[2.32], [2.36]].map(([h]) => ring(1.0, -4.3, .17, .17, 18).map(([a, v]) => [a, v, h])), '#3a383e', { gap: .3 });
  });

  // Motion: slide bars, connecting rod to the first pair, coupling rod to the second.
  const pin = v => { const t = CRANK.at * Math.PI / 180; return [v + Math.cos(t) * CRANK.r, R + Math.sin(t) * CRANK.r]; }, [p, q] = DRIVE.map(pin), cross = [-3.35, 1.1];
  F.part([.9, 1.13, -3.75, -2.6, .9, 1.4], () => { F.box(.93, 1.08, -2.72, -2.6, 1.05, 1.38, BLACK); for (const d of [.2, .02]) F.across(.93, 1.08, [[-3.7, .977 + d], [-2.65, 1.12 + d], [-2.65, 1.155 + d], [-3.7, 1.012 + d]], STEEL, { gap: .4 }); F.box(.92, 1.1, -3.74, -3.64, .92, 1.24, '#3a1916').box(.92, 1.11, cross[0] - .11, cross[0] + .11, 1.05, 1.2, '#cfa24a', { gap: .4 }); });
  const rod = (a, from, to, w, pins = [from, to]) => { const l = Math.hypot(to[0] - from[0], to[1] - from[1]), u = [(to[0] - from[0]) / l, (to[1] - from[1]) / l], m = (d, e) => [from[0] + u[0] * d - u[1] * e, from[1] + u[1] * d + u[0] * e]; F.across(a, a + .05, [m(0, -w), m(l, -w), m(l, w), m(0, w)], STEEL, { gap: .5 }).flankLines(a + .052, [[m(.02, w * .4), m(l - .02, w * .4)]], { stroke: '#fff', sw: px(from[0], .016, 1), op: .8 }); for (const x of pins) F.axle(a - .01, a + .07, ...x, .1, '#cfcdd4', { gap: .3 }).flank(a + .072, ring(...x, .05, .05, 14), { fill: '#8d8b93' }); };
  F.part([.94, 1.02, q[0] - .1, p[0] + .1, p[1] - .1, p[1] + .1], () => rod(.94, q, p, .055)); const half = [-3.75, p[1] + (cross[1] - p[1]) * (-3.75 - p[0]) / (cross[0] - p[0])];
  F.part([1.03, 1.11, p[0] - .1, -3.75, .6, 1.2], () => rod(1.03, p, half, .05, [p])); F.part([1.03, 1.11, -3.75, cross[0] + .1, .95, 1.2], () => rod(1.03, half, cross, .05, [cross]));
  F.part([.66, .92, -3.75, -1.5, 1.16, 1.22], () => F.box(.66, .92, -3.75, -1.5, 1.16, 1.22, '#2a262c'));
  F.part([-1.25, 1.25, -1.5, -.5, 1.16, 1.22], () => F.box(-1.21, 1.21, -1.5, -.5, 1.16, 1.22, '#2a262c'));

  // Smokebox: a flat front with a round head, the door hung from the top.
  const body = mirror([[.72, 1.22], [.72, H], ...arc(0, H, .72, .72, 4, 90, 14)]), plate = mirror([[.77, 1.22], [.77, H], ...arc(0, H, .77, .77, 4, 90, 14)]), h0 = H - .1;
  F.part([-.72, .72, -2.45, -1.6, 1.22, H + .72], () => { F.along(-2.45, -1.6, body, BLACK, { gap: .07 }).streak(.5, -2.4, -1.66, H + .52, .03, .4); F.rivets(steps(1.35, 2.3, 7).map(h => [.722, -2.38, h]), .014); });
  F.part([-.77, .77, -1.6, -1.5, 1.22, H + .77], () => {
    F.along(-1.6, -1.55, plate, BLACK, { gap: .3, capShade: -.03 }); const door = [[-.6, 2.24], ...arc(0, 1.98, .62, .58, 180, 360, 26), [.6, 2.24]];
    F.solid([-1.55, -1.525].map(v => door.map(([a, h]) => [a, v, h])), '#2d2b32', { gap: .4, capShade: 0 }).fronts(-1.524, [ring(0, 1.9, .43, .4, 34)], { stroke: '#0d0b0e', sw: px(-1.5, .02, 1), op: .8 }).front(-1.523, [...arc(0, 1.9, .39, .36, 70, 130, 10), ...arc(0, 1.9, .27, .29, 130, 70, 10)], { fill: '#d6dbe6', op: .22, stroke: 'none' });
    F.rivets([...arc(0, H, .735, .735, 6, 174, 26).map(([a, h]) => [a, -1.548, h]), ...steps(1.32, 1.92, 7).flatMap(h => [-.735, .735].map(a => [a, -1.548, h]))], .015);
    for (const a of [-.42, 0, .42]) F.box(a - .05, a + .05, -1.55, -1.5, 2.2, 2.27, '#3a383e'); F.solid([[-1.53, .06], [-1.48, .05]].map(([v, r]) => ring(0, h0, r, r, 14).map(([a, h]) => [a, v, h])), STEEL, { gap: .4 }).bar([[-.2, -1.47, h0 + .07], [.02, -1.47, h0]], .035).bar([[0, -1.46, h0], [.24, -1.46, h0 - .13]], .035);
  });
  F.part([-.95, .95, -1.5, -1.42, 1.95, 2.35], () => { for (const m of [-.7, .7]) F.box(m - .035, m + .035, -1.5, -1.43, 2.2, 2.38, STEEL, { gap: .4 }); F.bar([[-.7, -1.42, 2.31], [.7, -1.42, 2.31]], .035); for (const m of [-1, 1]) F.bar(trace('M.7 2.31C.86 2.3 .88 2.2 .88 2.05', 6).map(([a, h]) => [a * m, -1.42, h]), .03); });
  F.part([-.42, .42, -2.42, -1.62, H + .5, H + 2.1], () => {
    F.stand(-2.02, H, .72, [.38, [.29, .82], [.24, .92]], trace('M.27 .86C.215 .95 .205 1.05 .2 1.2L.205 1.55C.215 1.75 .33 1.78 .345 1.9C.35 1.95 .34 1.97 .325 1.98', 7), BLACK, { shine: .34 });
    const [cx, cy] = s.project(F.at(0, -2.02, H + 1.32)), k = s.scale(F.at(0, -1.82, 3)); [...NUMBER].forEach((c, i) => s.raw(`<text x="${(cx - k * .01 + (i - .5) * k * .15).toFixed(1)}" y="${cy.toFixed(1)}" font-size="${(k * .27).toFixed(1)}" text-anchor="middle" font-family="'Times New Roman',Times,serif" font-weight="700" fill="${LINE}" stroke="${INK}" stroke-width=".8" paint-order="stroke">${c}</text>`));
  });

  // Cylinders on a slope, and from each the pipe that takes the steam to the tank.
  const tilt = v => 1.4 + (v + 1.55) * .13;
  for (const m of [-1, 1]) {
    const a = m * .98; F.part([m > 0 ? .77 : -1.3, m > 0 ? 1.3 : -.77, -2.6, -1.52, .92, 1.74], () => {
      F.box(m > 0 ? .66 : -.95, m > 0 ? .95 : -.66, -2.5, -1.62, 1.2, 1.66, BLACK).solid([-2.6, -1.58].map(v => ring(a, tilt(v), .3, .3, 30).map(([x, h]) => [x, v, h])), RED, { gap: .06 });
      const visible = v => { const l = arc(a, tilt(v), .303, .303, -75, 85, 20); return l.map(([x, h]) => [x, v, h]); }; if (m > 0) for (const v of [-1.66, -2.5]) F.line(visible(v), { sw: px(v, .05, 2), stroke: '#17120f' }).line(visible(v + .04), { sw: px(v, .014, 1), stroke: LINE }).line(visible(v - .04), { sw: px(v, .014, 1), stroke: LINE });
      F.solid([-1.58, -1.53].map(v => ring(a, tilt(v), .31, .31, 30).map(([x, h]) => [x, v, h])), '#97959d', { gap: .4, capShade: -.04 }); const v = -1.528, h = tilt(v); F.fronts(v, [ring(a, h, .235, .235, 26)], { sw: .9 }).front(v, [...arc(a, h, .22, .22, 95, 185, 10), ...arc(a, h, .12, .12, 185, 95, 10)], { fill: '#fff', op: .35, stroke: 'none' }).rivets(ring(a, h, .272, .272, 14).map(([x, z]) => [x, v, z]), .02, '#d0ced5');
    });
    const u = [Math.min(a - .15, a + .15), Math.max(a - .15, a + .15)], rise = [[-2.12, 1.62], [-2.12, 2.42], ...arc(-2.37, 2.42, .25, .23, 0, 90, 7)], run = [[-2.37, 2.65], [-5.9, 2.58], ...arc(-5.9, 2.38, .22, .2, 90, 180, 6), [-6.12, 2.32]];
    F.part([...u, -6.25, -2.37, 2.32, 2.75], () => F.pipe(a, run, .085, BLACK).gleam(-5.8, -2.4, a, 2.615, .085, 45, .03, .5));
    F.part([...u, -2.37, -1.95, 1.64, 2.75], () => { F.pipe(a, rise, .085, BLACK); s.turned([[.12, 1.64], [.12, 1.69], [.09, 1.71], [.13, 1.83], [.15, 1.9], [.15, 1.97], [.13, 2.04], [.09, 2.14], [.12, 2.16], [.12, 2.21]], F.at(a, -2.12, 0), BLACK, { shine: .34 }); });
  }

  // Beam, buffers, the board that says where the train goes, the lamps.
  F.part([-1.22, 1.22, -.58, -.5, .78, 1.22], () => { F.box(-1.22, 1.22, -.58, -.5, .78, 1.22, FIRE, { gap: .5 }).fronts(-.499, [soft(-1.17, 1.17, .83, 1.17, .02)], { stroke: '#17120f', sw: px(-.5, .02, 1.4) }).fronts(-.498, [soft(-1.15, 1.15, .85, 1.15, .02)], { stroke: LINE, sw: px(-.5, .01, .9) }).rivets([-1.08, -.6, .6, 1.08].flatMap(a => [.9, 1.1].map(h => [a, -.497, h])), .016, '#e2604e'); });
  for (const m of [-.74, .74]) F.part([m - .06, m + .06, -.74, -.58, .1, .8], () => F.across(m - .05, m + .05, [[-.7, .8], [-.62, .8], [-.6, .1], [-.66, .1]], '#4a464c'));
  F.buffers(0, 1.0, -.5, FIRE, '#5e5b62').coupling(-.5, 1.0);
  F.part([-.72, .72, -.86, -.8, 1.22, 1.56], () => { for (const a of [-.5, .5]) F.box(a - .02, a + .02, -.86, -.84, 1.22, 1.5, '#4a464c'); F.box(-.72, .72, -.84, -.8, 1.27, 1.55, '#efe2b4', { gap: 1 }).title('INNER CIRCLE', -.798, 0, 1.34, .165); });
  const lamps = [F.lamp(.98, -.8, 1.24, night), F.lamp(0, -1.52, H + .8, night)]; F.paint();
  return { knots: F.knots, lamps, chimney: s.project(F.at(0, -2.02, H + 1.98)), cock: s.project(F.at(1.1, -1.5, .6)), k: s.scale(F.at(0, 0, 2)), end: -9.75 };
}
