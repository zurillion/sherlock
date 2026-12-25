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
  stand(s);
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

/** Hall stand against the east wall: a tall back with mirror and pegs, a table with a
 *  drawer in the middle, and a bay for sticks at each end. In a bay the sticks stand in
 *  an iron pan on the base and lean on a brass rail between the corner post and the back. */
function stand(s) {
  const y0 = 2.22, y1 = 3.3, X = W1 - .06, F = 1.07, BASE = .07, RAIL = .66, A = y0 + .33, B = y1 - .33, c = WOOD;
  // The back, crest included, is one board with a real thickness.
  const d = y1 - y0, outline = [[y0, 0], [y0, 1.98], ...trace(`M${y0} 1.98 C${y0 + .14} 1.99 ${y0 + .2} 2.03 ${y0 + .26} 2.1 C${y0 + .36} 2.2 ${y1 - .36} 2.2 ${y1 - .26} 2.1 C${y1 - .2} 2.03 ${y1 - .14} 1.99 ${y1} 1.98`, 7).slice(1), [y1, 0]];
  s.loft([X, W1].map(x => outline.map(([y, z]) => [x, y, z])), c, { line: 1.3, capShade: .02, gap: 9 });
  const p = s.plane([X, y1, 0], [0, -1, 0]); p.hatch(box2(.02, .8, d - .04, 1.14), { angle: 90, gap: .03, op: .3 });
  p.panel(d / 2 - .29, .98, .58, .92, '#a5702a', { bevel: .05, sunk: true }); p.rect(d / 2 - .24, 1.03, .48, .82, { fill: s.down([0, '#cfc4a4'], [1, '#8b8078']), stroke: INK }).hatch(box2(d / 2 - .24, 1.03, .48, .82), { angle: 60, gap: .07, op: .35 });
  for (const a of [.13, d - .13]) for (const z of [1.22, 1.6]) {
    const path = [p.at(a, z), p.at(a, z - .02, .05), p.at(a, z + .035, .1)]; p.poly(ring(a, z, .028, .028, 12), { fill: BRASS, stroke: INK, sw: .8 });
    s.line(path, { sw: 6 }).line(path, { sw: 3.6, stroke: BRASS }); s.poly2(ring(...s.project(path[2]), 5.5, 5.5), { fill: BRASS, stroke: INK });
  }
  s.box([F - .03, y0 - .02, 0], [X - F + .03, d + .04, BASE], c);

  const post = y => s.turned([[.024, 0], [.024, .05], [.015, .08], [.021, .2], [.015, .5], [.024, .54], [.024, .63], [.012, .645], [.022, .665], [.018, .69], [0, .7]], [F + .02, y, BASE], c, { line: .9 });
  const tube = pts => s.line(pts, { sw: 7 }).line(pts, { sw: 4.6, stroke: BRASS }).line(pts, { sw: 1.2, stroke: '#f6dc98', op: .8 });
  const bay = (from, to, end, sticks) => {
    const pan = box2(F + .05, from + .035, X - F - .08, to - from - .07), rim = BASE + .05, iron = '#3d3f42', at = z => pan.map(q => [...q, z]);
    s.poly(at(rim), { fill: '#17181a', stroke: INK }); s.poly([at(rim)[2], at(rim)[3], at(BASE)[3], at(BASE)[2]], { fill: '#2a2c2e', stroke: INK, sw: .8 });
    if (end === to) post(end);
    for (const q of [...sticks].sort((a, b) => b.foot[1] - a.foot[1])) stick(s, [q.foot[0], q.foot[1], BASE + .01], [q.head[0], q.head[1], q.high], q);
    s.poly([at(rim)[0], at(rim)[1], at(BASE)[1], at(BASE)[0]], { fill: iron, stroke: INK }).poly([at(rim)[3], at(rim)[0], at(BASE)[0], at(BASE)[3]], { fill: pale(iron, .12), stroke: INK });
    s.line([...at(rim), at(rim)[0]], { stroke: pale(iron, .35), sw: 1.6 });
    tube([[F + .02, to, RAIL], [F + .02, from, RAIL]]); if (end === from) { tube([[F + .02, end, RAIL], [X, end, RAIL]]); post(end); }
  };
  bay(B, y1 - .02, y1 - .02, [{ foot: [1.22, y1 - .12], head: [1.18, y1 - .08], high: .9, color: '#5a3218', crook: -1 }, { foot: [1.2, y1 - .22], head: [1.25, y1 - .26], high: .97, color: '#241a18', furled: '#23242c', crook: -1 }]);

  // Table and drawer: two turned legs in front, the back behind.
  for (const y of [B - .03, A + .03]) s.turned([[.026, 0], [.026, .06], [.016, .09], [.026, .22], [.017, .42], [.026, .47], [.026, .54]], [F + .035, y, BASE], c, { line: .9 });
  s.box([F + .01, A, .6], [X - F - .01, B - A, .13], c, { faces: { left: (f, w, h) => { f.panel(.04, .025, w - .08, h - .05, c, { bevel: .012 }); f.poly(ring(w / 2, h / 2, .018, .018, 10), { fill: BRASS, stroke: INK, sw: .8 }); } } });
  s.box([F - .03, A - .03, .73], [X - F + .03, B - A + .06, .03], pale(c, .08));
  const sheet = (x, y, w, h, fill) => s.poly([[x, y, .763], [x + w, y + .01, .763], [x + w, y + h, .763], [x, y + h - .01, .763]], { fill, stroke: INK, sw: .8 }); sheet(F + .02, A + .03, .1, .07, '#f3ead0'); sheet(F + .05, A + .06, .1, .07, '#fff6dc');
  bowler(s, [F + .15, A + .27, .762]);

  bay(y0 + .02, A, y0 + .02, [
    { foot: [1.27, y0 + .23], head: [1.3, y0 + .26], high: .93, color: '#7a5226', crook: -1 }, { foot: [1.2, y0 + .21], head: [1.215, y0 + .2], high: .9, color: '#3a2416', furled: '#22242e', crook: -1 },
    { foot: [1.15, y0 + .12], head: [1.11, y0 + .09], high: .88, color: '#8a5a2a', crook: -1 }, { foot: [1.25, y0 + .1], head: [1.285, y0 + .07], high: .86, color: '#241a18', knob: true }]);
}

/** A walking stick, or a furled umbrella, from its foot to the bend of its handle. */
function stick(s, foot, head, { color, furled, crook = 0, knob }) {
  const a = s.project(foot), b = s.project(head), k = s.scale(foot), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(a[1] - b[1]) / l, (b[0] - a[0]) / l], on = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const body = profile => [...profile.map(([t, r]) => [on(t), r]), ...[...profile].reverse().map(([t, r]) => [on(t), -r])].map(([p, r]) => [p[0] + n[0] * r * k, p[1] + n[1] * r * k]);
  const R = .0105, r = .045, bend = arc(-r, 0, r, r, 0, 200, 12).map(([x, z]) => s.project([head[0] - crook * x * -1, head[1], head[2] + z]));
  if (crook) s.line2([on(.97), ...bend], { sw: (R * 2 * k + 2.4).toFixed(1) }).line2([on(.97), ...bend], { sw: (R * 2 * k).toFixed(1), stroke: color });
  s.poly2(body([[0, .006], [.05, .008], [1, R]]), { fill: color, stroke: INK, sw: 1.1 }).line2([on(.06), on(.97)].map(p => [p[0] - R * .4 * k, p[1]]), { stroke: pale(color, .4), sw: 1, op: .7 }); s.poly2(body([[0, .006], [.05, .009]]), { fill: '#b9b4a6', stroke: INK, sw: .8 });
  if (furled) {
    s.poly2(body([[.07, .009], [.14, .02], [.5, .029], [.74, .027], [.79, .018], [.8, .011]]), { fill: furled, stroke: INK, sw: 1.2, join: 'round' });
    for (const q of [-.5, 0, .5]) s.line2([[.1, .012], [.5, .029], [.78, .018]].map(([t, w]) => { const p = on(t); return [p[0] + n[0] * w * q * k, p[1] + n[1] * w * q * k]; }), { stroke: pale(furled, .35), sw: .9, op: .8 });
    s.poly2(body([[.64, .03], [.67, .03]]), { fill: dark(furled, .4), stroke: INK, sw: .7 });
  }
  if (knob) s.poly2(ring(...b, .023 * k, .02 * k, 14), { fill: '#c9c9c4', stroke: INK, sw: 1.1 }).poly2(body([[.93, .013], [.97, .013]]), { fill: '#c9c9c4', stroke: INK, sw: .8 });
}

/** A bowler standing on its brim. */
function bowler(s, [x, y, z]) {
  const c = '#241a18', brim = (rx, ry, h) => ring(x, y, rx, ry, 30).map(([a, b]) => [a, b, z + h + .02 * Math.abs(a - x) / rx]);
  s.poly(brim(.115, .15, 0), { fill: dark(c, .4), stroke: INK }).poly(brim(.115, .15, .012), { fill: c, stroke: INK, sw: 1.3 }).line(brim(.107, .142, .014), { stroke: pale(c, .3), sw: 1 });
  s.turned(trace('M.08 0 C.088 .05 .085 .11 .045 .125 C.03 .13 .01 .131 0 .131', 7), [x, y, z + .008], c, { shine: .18, line: 1.3 }); s.turned([[.082, 0], [.084, .026]], [x, y, z + .008], '#55463d', { shine: .1, hatch: false, line: .8 });
}

/** Sun through the fanlight, spread over the tiles. */
function fan(s) {
  const land = ([a, z]) => [.42 + a * 1.15, 2.45 + (z - 2.28) * 2.1, .014], list = []; for (let i = 0; i < 7; i++) { const a = i * 180 / 7 + 2, b = (i + 1) * 180 / 7 - 2; list.push([...arc(0, 2.28, .5, .5, a, b, 6), ...arc(0, 2.28, .19, .19, b, a, 4)]); } list.push(arc(0, 2.28, .15, .15, 0, 180, 10));
  const d = list.map(l => Scene.d(l.map(p => s.project(land(p))), true)).join(''); s.path(d, { fill: '#ffe3a4', op: .6, style: 'mix-blend-mode:screen', filter: s.soft(1.5) }).path(d, { fill: '#fff6d8', op: .5, style: 'mix-blend-mode:overlay', filter: s.soft(1.5) });
}
