// Room 6, "entrance hallway": from the front door, looking north.
import { INK, Scene, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';
import { BRASS, HALL, PALMETTE, WOOD, baluster, ceiling, cornice, gas, newel, picture } from './house-221b.mjs';

const W0 = -1.5, W1 = 1.4, N = 6.6, H = 3.15, STAIR = -.38, OPEN = 3.3, Y0 = 2.35, RUN = .265, RISE = .185;

export function hallway(light) {
  const s = new Scene({ camera: { at: [.12, -.9, 1.5], f: 800, hy: 322, cx: 800 }, seed: 6 }), night = light === 'night', r = s.random, S = -.2;
  const north = s.plane([0, N, 0]), west = s.plane([W0, 0, 0], [0, 1, 0]), east = s.plane([W1, N, 0], [0, -1, 0]);
  tiles(s, S); ceiling(s, W0, W1, S, N, H); upstairs(s, night);
  for (const [i, [p, a, w]] of [[north, W0, W1 - W0], [west, S, N - S], [east, 0, N - S]].entries()) {
    p.rect(a, .9, w, H - .9, { fill: i ? dark(HALL.paper, .1) : HALL.paper, stroke: INK, sw: 1.1 }).paper(box2(a, .97, w, H - 1.25), PALMETTE, { size: .3, fill: HALL.ink, op: .75 }); if (i) p.hatch(box2(a, .95, w, H - 1.2), { angle: 90, gap: .055, op: .25 });
    p.dado(a, w, .97, HALL.dado, WOOD, { panel: .5 }); if (i === 1) cornice(p, a, OPEN - a, H); else cornice(p, i ? a : STAIR + .1, i ? w : W1 - STAIR - .1, H);
  }
  // Mrs Hudson's kitchen door: shut, with an etched pane.
  north.door(.1, 0, .86, 2.1, WOOD, { panels: [[.12, .08, .76, .3]] }); north.rect(.21, .98, .64, .96, { fill: night ? '#4a3a34' : '#b9b08c', stroke: INK, sw: 1.2 }).hatch(box2(.21, .98, .64, .96), { angle: 45, gap: .05, op: .3 }).poly(ring(.53, 1.46, .16, .26, 20), { stroke: INK, sw: 1, fill: night ? '#7a5a3a' : '#d8cfa8' });
  // East wall, from the far end towards the eye.
  east.door(1.35, 0, .9, 2.12, WOOD, { knob: 'left' }); const lamp = gas(s, east, 2.75, 1.86, .28, night);
  picture(east, 4.72, 1.5, .34, .42, (p, w, h) => { p.hatch(box2(0, h * .4, w, h * .6), { angle: 0, gap: .035, op: .5 }).poly(trace(`M0 ${h * .35} C${w * .3} ${h * .3} ${w * .5} ${h * .42} ${w} ${h * .34} L${w} 0 L0 0 Z`), { fill: '#7f8f8a', stroke: INK, sw: .8 }); p.poly(trace(`M${w * .3} ${h * .36} L${w * .7} ${h * .36} L${w * .62} ${h * .28} L${w * .36} ${h * .28} Z`), { fill: '#3a2a20', stroke: INK }).lines([[[w * .5, h * .36], [w * .5, h * .8]], [[w * .4, h * .36], [w * .4, h * .7]]], { sw: 1.4 }).poly([[w * .5, h * .78], [w * .5, h * .42], [w * .68, h * .45]], { fill: '#efe3c0', stroke: INK, sw: .8 }).poly([[w * .4, h * .68], [w * .4, h * .42], [w * .28, h * .44]], { fill: '#efe3c0', stroke: INK, sw: .8 }); });
  stand(s, r);
  if (!night) fan(s);
  staircase(s, r);

  if (night) {
    s.light('#363d6c', () => { s.pool(lamp, 700, 560, '#ffd58a', 1); s.pool([lamp[0] - 100, lamp[1] + 160], 1200, 760, '#c98f5a', .55); s.pool([800, 780], 900, 240, '#5a6cb4', .5); });
    s.pool(lamp, 95, 95, '#ffe7a8', .9);
  } else {
    s.light('#a5949a', () => { s.pool([790, 620], 1000, 460, '#fff0cc', .85); s.pool([800, 300], 1100, 520, '#ecd0a4', .55); });
  }
  return s.svg('Entrance hallway, 221B Baker Street');
}

/** The opening of the stair in the ceiling, with the landing's wall above. */
function upstairs(s, night) {
  const hole = box2(W0, OPEN, STAIR + .1 - W0, N - OPEN).map(([x, y]) => s.project([x, y, H])), top = 5.4;
  s.clip2(hole, () => {
    s.poly2(hole, { fill: '#2a1512' }); const p = s.plane([W0, 0, 0], [0, 1, 0]), q = s.plane([0, N, 0]);
    for (const [f, a, w] of [[q, W0, 2], [p, OPEN - 1, N - OPEN + 1]]) f.rect(a, H - .2, w, top - H, { fill: dark(HALL.paper, .2), stroke: INK }).paper(box2(a, H - .1, w, top - H - .1), PALMETTE, { size: .3, fill: HALL.ink, op: .75 }).hatch(box2(a, H - .2, w, top - H), { angle: 90, gap: .05, op: .4 });
    s.poly([[W0, OPEN, top], [1, OPEN, top], [1, N, top], [W0, N, top]], { fill: '#b59d78', stroke: INK });
  });
  s.poly2(hole, { stroke: INK, sw: 2 }); s.plane([0, OPEN, 0]).rect(W0, H - .16, STAIR + .1 - W0, .16, { fill: '#cdb88f', stroke: INK }); s.plane([STAIR + .1, N, 0], [0, -1, 0]).rect(0, H, N - OPEN, .25, { fill: dark(WOOD, .3), stroke: INK });
}

function tiles(s, S) {
  const f = s.floor(), x = W0, w = W1 - W0, k = .29, green = '#5d8a55', cream = '#dccb9a', black = '#2a201d'; f.rect(x, S, w, N - S, { fill: cream, stroke: INK });
  const oct = [], dots = [], stars = []; let row = 0; for (let y = S; y < N; y += k, row++) for (let i = 0, a = x + .2; a < W1 - .2 - k * .5; a += k, i++) { const c = [a + k / 2, y + k / 2], q = k / 2, e = k * .3; if ((i + row) % 2) oct.push([[c[0] - e / 1.4, c[1] - q], [c[0] + e / 1.4, c[1] - q], [c[0] + q, c[1] - e / 1.4], [c[0] + q, c[1] + e / 1.4], [c[0] + e / 1.4, c[1] + q], [c[0] - e / 1.4, c[1] + q], [c[0] - q, c[1] + e / 1.4], [c[0] - q, c[1] - e / 1.4]]); else stars.push([[c[0], c[1] - q * .6], [c[0] + q * .6, c[1]], [c[0], c[1] + q * .6], [c[0] - q * .6, c[1]]]); dots.push([[a, y - .055], [a + .055, y], [a, y + .055], [a - .055, y]]); }
  const inside = list => list.filter(l => l.every(p => p[1] >= S && p[1] <= N)); f.polys(inside(oct), { fill: green, stroke: INK, sw: .9 }).polys(inside(stars), { fill: '#a8402c', stroke: INK, sw: .8 }).polys(inside(dots), { fill: black, stroke: INK, sw: .6 });
  const e = []; for (const a of [x, W1 - .2]) { f.rect(a, S, .2, N - S, { fill: black, stroke: INK }); for (let y = S; y < N; y += .2) e.push([[a + .1, y], [a + .19, y + .1], [a + .1, y + .2], [a + .01, y + .1]]); } f.polys(e, { fill: cream, stroke: INK, sw: .7 }); f.hatch(box2(x, S, w, N - S), { angle: 0, gap: .11, op: .14 });
}

function staircase(s, r) {
  const steps = 15, side = s.plane([STAIR, 0, 0], [0, 1, 0]), at = i => [Y0 + i * RUN, i * RISE];
  // Wall string and the treads, far to near.
  for (let i = steps; i >= 0; i--) {
    const [y, z] = at(i); s.poly([[W0, y, z], [STAIR, y, z], [STAIR, y, z + RISE], [W0, y, z + RISE]], { fill: dark(WOOD, .12), stroke: INK });
    s.poly([[W0, y - .03, z + RISE], [STAIR + .04, y - .03, z + RISE], [STAIR + .04, y + RUN, z + RISE], [W0, y + RUN, z + RISE]], { fill: pale(WOOD, .14), stroke: INK }); s.poly([[W0, y - .03, z + RISE - .035], [STAIR + .04, y - .03, z + RISE - .035], [STAIR + .04, y - .03, z + RISE], [W0, y - .03, z + RISE]], { fill: WOOD, stroke: INK, sw: .8 });
    const a = W0 + .22, b = STAIR - .2, red = '#8c2a2a'; s.poly([[a, y - .006, z], [b, y - .006, z], [b, y - .035, z + RISE], [a, y - .035, z + RISE]], { fill: dark(red, .12), stroke: INK, sw: .8 }).poly([[a, y - .035, z + RISE + .004], [b, y - .035, z + RISE + .004], [b, y + RUN, z + RISE + .004], [a, y + RUN, z + RISE + .004]], { fill: pale(red, .06), stroke: INK, sw: .8 });
    for (const x of [a + .05, b - .05]) s.line([[x, y - .007, z], [x, y - .036, z + RISE]], { stroke: '#c79a4a', sw: 2 }); const p = s.plane([a, y - .02, z]); p.poly(ring((b - a) / 2, RISE / 2, .05, .05, 8), { fill: '#c79a4a', stroke: INK, sw: .7 }); s.line([[a - .06, y - .012, z + .012], [b + .06, y - .012, z + .012]], { sw: 5 }).line([[a - .06, y - .012, z + .012], [b + .06, y - .012, z + .012]], { stroke: BRASS, sw: 3 });
  }
  // Side of the flight: string, panels and the cupboard underneath.
  const end = Y0 + steps * RUN, top = steps * RISE, under = [[Y0 + .1, 0], [N, 0], [N, H], [end, top + RISE], [Y0 + .1, RISE * .6]]; side.poly(under, { fill: HALL.dado, stroke: INK, sw: 1.2 });
  const line = y => (y - Y0) / RUN * RISE; for (let y = Y0 + 1.0, i = 0; y < N - .5; y += .62, i++) { const h = Math.min(line(y) - .1, H - .5); if (i === 2) { side.rect(y - .02, .02, .6, 1.42, { fill: WOOD, stroke: INK, sw: 1.3 }).panel(y + .06, .14, .44, 1.18, WOOD); side.poly(ring(y + .03, .8, .025), { fill: BRASS, stroke: INK }); } else side.poly([[y, .16], [y + .52, .16], [y + .52, h + .38], [y, h]], { fill: pale(HALL.dado, .06), stroke: INK }).hatch([[y, .16], [y + .52, .16], [y + .52, h + .38], [y, h]], { angle: 90, gap: .04, op: .35 }); }
  side.rect(Y0 + .1, 0, N - Y0 - .1, .14, { fill: WOOD, stroke: INK });
  const string = []; for (let i = 0; i <= steps; i++) { const [y, z] = at(i); string.push([y, z], [y, z + RISE]); } side.shift(0, 0, .012).poly([...string, [end + RUN, top + RISE], [end + RUN, top - .05], [Y0 + .2, -.02]], { fill: WOOD, stroke: INK, sw: 1.3 });
  for (let i = 0; i < steps; i++) { const [y, z] = at(i); side.shift(0, 0, .02).line(trace(`M${y + .05} ${z + .03} C${y + .12} ${z + .15} ${y + .2} ${z + .15} ${y + .2} ${z + .08}`), { stroke: '#c79a4a', sw: 1.4 }); }
  // Balusters, far to near; rail; newel.
  for (let i = steps; i >= 0; i--) { const [y, z] = at(i); for (const k of [.72, .22]) if (i || k > .5) baluster(s, [STAIR + .01, y + RUN * k, z + RISE], .8 + (k > .5 ? .045 : -.045)); }
  const lo = [Y0 - .02, 1.0], hi = [end + RUN, 1.0 + top + RISE * 1.1], X = STAIR + .05; s.poly([[X, lo[0], lo[1]], [X, hi[0], hi[1]], [X, hi[0], hi[1] + .07], [X, lo[0], lo[1] + .07]], { fill: WOOD, stroke: INK, sw: 1.2 }).poly([[X - .1, lo[0], lo[1] + .07], [X - .1, hi[0], hi[1] + .07], [X, hi[0], hi[1] + .07], [X, lo[0], lo[1] + .07]], { fill: pale(WOOD, .2), stroke: INK });
  newel(s, [STAIR + .02, Y0 - .06, 0], 1.28, WOOD, .19);
}

function stand(s, r) {
  const x = W1 - .3, y = 2.15, d = 1.0, p = s.plane([x + .22, y + d, 0], [0, -1, 0]), c = WOOD; s.box([x + .22, y, 0], [.08, d, 2.15], c); s.box([x, y + .03, .72], [.24, d - .06, .06], pale(c, .08)); s.box([x + .02, y + .3, .58], [.2, .4, .14], c);
  for (const b of [y + .06, y + d - .1]) s.box([x + .01, b, 0], [.05, .05, .72], c); p.poly(trace(`M0 2.15 C.2 2.18 .3 2.34 ${d / 2} 2.36 C.7 2.34 .8 2.18 ${d} 2.15 Z`), { fill: c, stroke: INK, sw: 1.3 }).panel(.22, .95, .56, .86, '#a5702a', { bevel: .05, sunk: true }); p.rect(.27, 1, .46, .76, { fill: s.down([0, '#cfc4a4'], [1, '#8b8078']), stroke: INK }).hatch(box2(.27, 1, .46, .76), { angle: 60, gap: .07, op: .35 });
  for (const [a, z] of [[.1, 1.75], [.9, 1.75], [.1, 1.3], [.9, 1.3]]) { const e = p.at(a, z, .1), b = p.at(a, z); s.line([b, e], { sw: 6 }).line([b, e], { sw: 3.5, stroke: BRASS }); s.poly2(ring(...s.project(e), 7, 7), { fill: BRASS, stroke: INK }); }
  const [hx, hy] = s.project(p.at(.9, 1.75, .16)), k = s.scale(p.at(.9, 1.75)); s.poly2(trace(`M${hx - .17 * k} ${hy + .02 * k} C${hx - .1 * k} ${hy + .05 * k} ${hx + .1 * k} ${hy + .05 * k} ${hx + .17 * k} ${hy + .02 * k} C${hx + .13 * k} ${hy - .02 * k} ${hx + .11 * k} ${hy - .02 * k} ${hx + .1 * k} ${hy - .03 * k} C${hx + .1 * k} ${hy - .17 * k} ${hx - .1 * k} ${hy - .17 * k} ${hx - .1 * k} ${hy - .03 * k} C${hx - .11 * k} ${hy - .02 * k} ${hx - .13 * k} ${hy - .02 * k} ${hx - .17 * k} ${hy + .02 * k} Z`), { fill: '#241a18', stroke: INK, sw: 1.3 }).line2(trace(`M${hx - .1 * k} ${hy - .035 * k} C${hx - .05 * k} ${hy - .01 * k} ${hx + .05 * k} ${hy - .01 * k} ${hx + .1 * k} ${hy - .035 * k}`), { sw: 5, stroke: '#5a4a40' });
  s.poly([[x + .05, y + .25, .785], [x + .18, y + .25, .785], [x + .18, y + .45, .785], [x + .05, y + .45, .785]], { fill: '#f3ead0', stroke: INK }).poly([[x + .03, y + .55, .785], [x + .2, y + .55, .785], [x + .2, y + .8, .785], [x + .03, y + .8, .785]], { fill: '#c9c9c4', stroke: INK });
  for (const [q, col, h, t] of [[.22, '#1c1a24', .85, -4], [.3, '#5a3218', .9, 2], [.76, '#7a5226', .86, 5], [.84, '#241a18', .8, -3]]) { const b = [x + .1, y + q, .1], [bx, by] = s.project(b), m = s.scale(b), a = t / 57.3, ex = bx + Math.sin(a) * h * m, ey = by - Math.cos(a) * h * m; for (const [w, cc] of [[8, INK], [5, col]]) s.path(`M${Math.round(bx)} ${Math.round(by)}L${Math.round(ex)} ${Math.round(ey)}${q > .5 || q < .25 ? 'c0 -22 26 -22 26 2' : ''}`, { stroke: cc, sw: w, cap: 'round' }); }
  for (const z of [.34, .66]) s.box([x, y + .08, z], [.02, d - .16, .025], BRASS, { hatch: false }); s.box([x + .02, y + .1, .02], [.2, d - .2, .05], '#4a4a4a');
}

/** Sun through the fanlight, spread over the tiles. */
function fan(s) {
  const land = ([a, z]) => [.42 + a * 1.15, 2.45 + (z - 2.28) * 2.1, .014], list = []; for (let i = 0; i < 7; i++) { const a = i * 180 / 7 + 2, b = (i + 1) * 180 / 7 - 2; list.push([...arc(0, 2.28, .5, .5, a, b, 6), ...arc(0, 2.28, .19, .19, b, a, 4)]); } list.push(arc(0, 2.28, .15, .15, 0, 180, 10));
  const d = list.map(l => Scene.d(l.map(p => s.project(land(p))), true)).join(''); s.path(d, { fill: '#ffe3a4', op: .6, style: 'mix-blend-mode:screen', filter: s.soft(1.5) }).path(d, { fill: '#fff6d8', op: .5, style: 'mix-blend-mode:overlay', filter: s.soft(1.5) });
}
