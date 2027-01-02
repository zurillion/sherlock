// Room 7, "hall": the first-floor landing, from its south end. East is right.
import { standing } from './cast.mjs';
import { INK, Scene, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';
import { NOW, air, at as hours } from './light.mjs';
import { beside, watch } from './spots.mjs';
import { BRASS, HALL, PALMETTE, ROOM, WOOD, baluster, beyond, boards, ceiling, cornice, gas, newel, picture } from './house-221b.mjs';

const E = 2.75, N = 5.1, H = 3.1, RAIL = .12, WEST = -1.25;

export function landing(light) {
  const s = watch(new Scene({ camera: { at: [.75, -.75, 1.55], yaw: 13, f: 760, hy: 306, cx: 800 }, seed: 7 })), night = light === 'night', r = s.random;
  const north = s.plane([0, N, 0]), east = s.plane([E, N, 0], [0, -1, 0]), west = s.plane([WEST, 0, 0], [0, 1, 0]), S = -.4;
  boards(s, WEST, E, S, N, '#6d3d24', .16); ceiling(s, WEST, E, S, N, H);
  for (const [i, [p, a, w]] of [[north, WEST, E - WEST], [west, S, N - S], [east, 0, N - S]].entries()) {
    p.rect(a, .9, w, H - .9, { fill: i ? dark(HALL.paper, .1) : HALL.paper, stroke: INK, sw: 1.1 }).paper(box2(a, .97, w, H - 1.25), PALMETTE, { size: .3, fill: HALL.ink, op: .75 }); if (i) p.hatch(box2(a, .95, w, H - 1.2), { angle: 90, gap: .055, op: .25 });
    p.dado(a, w, .97, HALL.dado, WOOD, { panel: .5 }); cornice(p, a, w, H);
  }
  // The stair window.
  const wx = .15, ww = 1.05, wz = 1.05, wh = 1.25, open = [[wx, wz], [wx + ww, wz], ...arc(wx + ww / 2, wz + wh, ww / 2, ww / 2, 0, 180, 18)], glass = ['#b8323a', '#2f5fa8', '#d99a2b', '#3f8a5c'];
  north.poly(open.map(([a, b]) => [wx + ww / 2 + (a - wx - ww / 2) * 1.16, b < wz + .01 ? b - .05 : b + .07]), { fill: WOOD, stroke: INK, sw: 1.4 });
  north.poly(open, { fill: s.down(...air([[0, '#f3e2b4'], [1, '#fff4d6']], [[0, '#1c2c6e'], [1, '#5068b4']], [0, .6, 1])), stroke: INK, sw: 1.2 });
  if (NOW.key === 'night') north.poly(ring(wx + .72, wz + 1.25, .1), { fill: '#f1ecd2' }); else north.hatch(open, { angle: 90, gap: .12, op: .1 });
  const b = .13; for (let i = 0; i < 9; i++) for (const a of [wx, wx + ww - b]) north.rect(a, wz + i * wh / 9, b, wh / 9, { fill: glass[(i + (a > wx ? 2 : 0)) % 4], stroke: INK, sw: 1.6, fo: .92 });
  for (let i = 0; i < 4; i++) north.rect(wx + b + i * (ww - 2 * b) / 4, wz, (ww - 2 * b) / 4, b, { fill: glass[(i + 2) % 4], stroke: INK, sw: 1.6, fo: .92 });
  for (let i = 0; i < 9; i++) north.poly([...arc(wx + ww / 2, wz + wh, ww / 2, ww / 2, i * 20, i * 20 + 20, 4), ...arc(wx + ww / 2, wz + wh, ww / 2 - b, ww / 2 - b, i * 20 + 20, i * 20, 4)], { fill: glass[(i + 1) % 4], stroke: INK, sw: 1.6, fo: .92 });
  north.lines([[[wx + ww / 2, wz + b], [wx + ww / 2, wz + wh + ww / 2 - b]], [[wx + b, wz + wh], [wx + ww - b, wz + wh]], [[wx + b, wz + .7], [wx + ww - b, wz + .7]]], { sw: 3 }); north.poly(ring(wx + ww / 2, wz + wh, .1, .1, 16), { fill: glass[0], stroke: INK, sw: 1.6 });
  north.shift(0, 0, .1).rect(wx - .14, wz - .12, ww + .28, .07, { fill: pale(WOOD, .15), stroke: INK, sw: 1.2 });
  // Pictures on the east wall, beyond the door; distances run from the north corner.
  picture(east, .5, 1.45, .5, .66, (p, w, h) => { p.poly(trace(`M0 ${h * .25} C${w * .3} ${h * .5} ${w * .6} ${h * .2} ${w} ${h * .4} L${w} 0 L0 0 Z`), { fill: '#6f7f5a', stroke: INK, sw: .8 }).hatch(box2(0, h * .5, w, h * .5), { angle: 0, gap: .04, op: .5 }); p.poly([[w * .52, h * .28], [w * .52, h * .52], [w * .58, h * .72], [w * .64, h * .52], [w * .64, h * .28]], { fill: '#5a5148', stroke: INK, sw: .8 }).poly([[w * .64, h * .26], [w * .64, h * .42], [w * .9, h * .42], [w * .9, h * .26]], { fill: '#7a6f60', stroke: INK, sw: .8 }); });
  picture(east, 1.28, 1.55, .36, .46, (p, w, h) => { p.poly(trace(`M${w * .1} 0 C${w * .12} ${h * .34} ${w * .3} ${h * .36} ${w * .4} ${h * .4} L${w * .6} ${h * .4} C${w * .7} ${h * .36} ${w * .88} ${h * .34} ${w * .9} 0 Z`), { fill: '#26202a', stroke: INK, sw: .8 }).poly([[w * .4, h * .41], [w * .5, h * .24], [w * .6, h * .41]], { fill: '#efe6d0', stroke: INK, sw: .7 }).rect(w * .42, h * .38, w * .16, h * .12, { fill: '#cfa886' }).poly(ring(w / 2, h * .6, w * .17, h * .17, 20), { fill: '#d9b896', stroke: INK, sw: .8 }).poly(trace(`M${w * .32} ${h * .62} C${w * .3} ${h * .84} ${w * .7} ${h * .84} ${w * .68} ${h * .62} C${w * .62} ${h * .74} ${w * .4} ${h * .74} ${w * .32} ${h * .62} Z`), { fill: '#5a4a40', stroke: INK, sw: .7 }); });

  // Holmes' door.
  const door = 2.42, dw = .92, dh = 2.15;
  s.group({ 'data-gate': 21, 'data-state': 'closed' }, () => east.door(door, 0, dw, dh, WOOD, { knob: 'right' }));
  s.group({ 'data-gate': 21, 'data-state': 'open', display: 'none' }, () => east.door(door, 0, dw, dh, WOOD, { open: p => beyond(p, door, dw, dh, { depth: 5.8, look: ROOM, more: () => closetWall(s) }) }));
  s.poly(box2(E - .5, N - door - dw, .45, dw).map(p => [...p, .01]), { fill: '#7d5a2c', stroke: INK }); s.floor(.012).hatch(box2(E - .48, N - door - dw + .02, .41, dw - .04), { angle: 45, gap: .035, op: .5 });
  const lamp = gas(s, east, 3.78, 1.9, .26, night);
  // Half-moon table with the aspidistra.
  const T = [E, N - 1.42, .8], half = (rx, ry, z) => arc(E, T[1], rx, ry, 90, 270, 22).map(p => [...p, z]); s.poly(half(.36, .42, .002), { fill: '#100a0c', op: .4 });
  for (const a of [104, 152, 208, 256]) { const q = a / 57.3; s.turned([[.012, 0], [.02, .06], [.016, .1], [.02, .5], [.03, .62], [.03, .66]], [E + .34 * Math.cos(q), T[1] + .4 * Math.sin(q), 0], WOOD, { hatch: false }); }
  s.loft([half(.36, .42, .64), half(.36, .42, .765)], WOOD, { gap: .06 }); s.loft([half(.4, .46, .765), half(.4, .46, .8)], pale(WOOD, .05), { gap: 9 });
  const pot = [E - .19, T[1] + .05, .8]; s.turned([[.07, 0], [.1, .06], [.12, .15], [.1, .19], [.12, .21]], pot, '#2f6a72', { shine: .5, cap: '#1d130d' }); const [px, py] = s.project([pot[0], pot[1], 1]), k = s.scale(pot);
  for (let i = 0; i < 17; i++) { const a = (-78 + i * 9.7 + r.range(-4, 4)) / 57.3, l = r.range(.32, .52) * k, x = px + Math.sin(a) * l, y = py - Math.cos(a) * l * .95 + Math.abs(a) * .1 * k, m = [px + Math.sin(a) * l * .35, py - l * .62], n = 13; s.poly2(trace(`M${px - 2} ${py} Q${m[0] - n} ${m[1]} ${x} ${y} Q${m[0] + n} ${m[1] + 6} ${px + 2} ${py} Z`), { fill: r.pick(['#3b6b3f', '#2f5a36', '#4d7f49']), stroke: INK, sw: 1 }).line2(trace(`M${px} ${py} Q${m[0]} ${m[1] + 3} ${x} ${y}`), { sw: .7, op: .7 }); }
  s.poly(ring(E - .22, T[1] - .24, .1, .13, 16).map(p => [...p, .815]), { fill: '#c9c9c4', stroke: INK }); s.poly([[E - .26, T[1] - .3, .82], [E - .15, T[1] - .27, .82], [E - .17, T[1] - .18, .82], [E - .28, T[1] - .21, .82]], { fill: '#f3ead0', stroke: INK, sw: .8 });
  picture(east, 4.2, 1.42, .52, .62, (p, w, h) => { // A hemisphere: meridians, parallels and the two Americas.
    const R = w * .4, at = (a, b) => [w / 2 + R * a, h / 2 + R * b]; p.poly(ring(w / 2, h / 2, R * 1.05, R * 1.05, 40), { fill: '#b98632', stroke: INK }).poly(ring(w / 2, h / 2, R, R, 40), { fill: '#cfd6c8', stroke: INK });
    p.lines([-.66, -.33, .33, .66].map(k => arc(w / 2, h / 2, R * Math.abs(k), R, k < 0 ? 90 : -90, k < 0 ? 270 : 90, 18)).concat([[at(0, 1), at(0, -1)]], [-.7, -.36, 0, .36, .7].map(k => [at(-Math.sqrt(1 - k * k), k), at(Math.sqrt(1 - k * k), k)])), { sw: .8, op: .55 });
    for (const land of ['M-.6 .62 C-.4 .84 .1 .86 .3 .7 C.2 .56 .02 .5 -.02 .32 C-.1 .3 -.2 .3 -.12 .16 L-.02 .08 C-.2 .1 -.3 .22 -.36 .34 C-.5 .44 -.5 .54 -.6 .62 Z', 'M0 .1 C.16 .16 .42 0 .46 -.1 C.4 -.26 .3 -.34 .2 -.46 C.16 -.6 .12 -.72 .06 -.76 C.02 -.6 .04 -.4 -.04 -.24 C-.12 -.1 -.06 .04 0 .1 Z']) p.poly(trace(land, 8).map(q => at(...q)), { fill: '#a89a62', stroke: INK }); });
  clock(s, night);
  // Runner.
  const f = s.floor(.006); f.rect(.85, S, 1.0, N - S - .5, { fill: '#22365e', stroke: INK }).rect(.91, S, .88, N - S - .56, { fill: '#c79a4a' }).rect(.94, S, .82, N - S - .59, { fill: '#8c2a2a', stroke: INK, sw: .7 }).paper(box2(1, S, .7, N - S - .65), [trace('M.5 .1 L.8 .5 L.5 .9 L.2 .5 Z'), trace('M.5 .3 L.65 .5 L.5 .7 L.35 .5 Z')], { size: .23, fill: 'none', stroke: '#c79a4a', sw: 1.2, half: false }).paper(box2(1, S, .7, N - S - .65), [trace('M.5 .1 L.8 .5 L.5 .9 L.2 .5 Z')], { size: .23, half: false, stroke: '#c79a4a', sw: 1.3 }).hatch(box2(.85, S, 1, N - S - .5), { angle: 0, gap: .05, op: .22 });
  if (NOW.key === 'morning' || NOW.key === 'afternoon') coloured(s, wx, ww, wz, wh, glass);
  stairwell(s, r);
  beside(s, 21, [2.15, 2.3], 1, [0, 2.15]); beside(s, 20, [.8, 2.6], -1, [0, 1.05]);
  standing(s, 'indoors', { holmes: [1.05, 2.45], watson: [1.95, 2.75, true], lestrade: [.46, 2.95], tricia: [.48, 3] });

  if (night) {
    const dusk = NOW.key === 'evening', w = north.screen(wx + ww / 2, wz + .8); s.light(dusk ? '#75627e' : '#39406e', () => { if (dusk) { s.pool(w, 620, 520, '#ffae7c', .9); s.pool(w, 270, 360, '#ffe2cc', 1, { hold: .28 }); } s.pool(lamp, 720, 560, '#ffd58a', 1); s.pool([lamp[0], lamp[1] + 120], 1300, 760, '#c98f5a', .55); if (!dusk) s.pool(w, 330, 330, '#7f97e0', .5); });
    s.pool(lamp, 100, 100, '#ffe7a8', .9);
  } else {
    const w = north.screen(wx + ww / 2, wz + .9), { all, pane, side, floor, glare } = hours({ dawn: { all: '#8d8ba8', pane: '#ffe0d2', side: '#ccb8c0', floor: '#d8c4c8', glare: '#ffdccc' }, morning: { all: '#a4949c', pane: '#fff0cc', side: '#f0cfa0', floor: '#ffe2b0', glare: '#fff2cc' }, afternoon: { all: '#ac9890', pane: '#ffe8b4', side: '#f0c88c', floor: '#ffd898', glare: '#ffe8b0' } });
    s.light(all, () => { s.pool(w, 800, 620, pane, .8); s.pool([1150, 420], 760, 560, side, .5); s.pool([700, 640], 700, 240, floor, .5); });
    s.pool(w, 260, 260, glare, .4);
  }
  return s.svg('Hall on the first floor, 221B Baker Street');
}

/** Through Holmes' door: the north wall of the sitting room, with the plain door of the closet. */
function closetWall(s) {
  const p = s.plane([E, 5.42, 0]); p.rect(0, .9, 5.8, 2.4, { fill: ROOM.paper, stroke: INK }).paper(box2(0, .97, 5.8, 2.2), PALMETTE, { size: .34, fill: ROOM.ink }).dado(0, 5.8, .97, ROOM.dado, WOOD, { panel: .5 }).door(2.2, 0, .9, 2.05, WOOD);
}

/** Coloured light thrown on the boards by the stair window. */
function coloured(s, wx, ww, wz, wh, glass) {
  const land = (a, z) => { const t = z / .8; return [a + (NOW.key === 'afternoon' ? -.1 : .12) * t, N - .72 * t, .008]; }, q = [], tint = (a, z, w, h, c) => q.push([box2(a, z, w, h).map(p => land(...p)), c]);
  for (let i = 0; i < 9; i++) for (const [a, o] of [[wx, 0], [wx + ww - .13, 2]]) tint(a, wz + i * wh / 9, .13, wh / 9, glass[(i + o) % 4]); for (let i = 0; i < 4; i++) tint(wx + .13 + i * (ww - .26) / 4, wz, (ww - .26) / 4, .13, glass[(i + 2) % 4]);
  s.group({ style: 'mix-blend-mode:screen', filter: s.soft(2.5) }, () => { for (const [a, z, w, h] of [[wx + .15, wz + .15, ww / 2 - .17, .53], [wx + ww / 2 + .02, wz + .15, ww / 2 - .17, .53], [wx + .15, wz + .72, ww / 2 - .17, .5], [wx + ww / 2 + .02, wz + .72, ww / 2 - .17, .5]]) s.poly(box2(a, z, w, h).map(p => land(...p)), { fill: '#ffe6ae', op: .55 }); for (const [p, c] of q) s.poly(p, { fill: c, op: .75 }); });
}

function clock(s, night) {
  const x = -.98, w = .28, y = N - w, d = .46, c = '#5b2c1a'; s.box([x, y, 0], [d, w, .5], c); s.box([x + .05, y + .04, .5], [d - .1, w - .04, 1.05], c); s.box([x, y, 1.55], [d, w, .5], c);
  const p = s.plane([x, y, 0]); // From below, the moulding hides the foot of the hood.
  s.loft([y + .1, y + .01].map(b => [[x, b, 2.11], [x + d, b, 2.11], [x + d / 2 + .03, b, 2.3], [x + d / 2 - .03, b, 2.3]]), c, { line: 1.2, gap: 9 }); s.box([x - .03, y - .03, 2.05], [d + .06, w + .03, .06], pale(c, .1));
  p.poly(ring(d / 2, 1.8, .19, .19, 28), { fill: BRASS, stroke: INK, sw: 1.2 }).poly(ring(d / 2, 1.8, .165, .165, 28), { fill: '#f0e4c2', stroke: INK, sw: .8 }); const t = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; t.push([[d / 2 + Math.cos(a) * .13, 1.8 + Math.sin(a) * .13], [d / 2 + Math.cos(a) * .155, 1.8 + Math.sin(a) * .155]]); } p.lines(t, { sw: 1.8 }); p.hands(d / 2, 1.8, .165, ...hours({ dawn: [6, 20], morning: [8, 5], afternoon: [3, 25], evening: [7, 15], night: [11, 10] }));
  const q = p.shift(0, 0, -.04); q.poly(trace(`M.1 .62 L.36 .62 L.36 1.36 C.34 1.48 .12 1.48 .1 1.36 Z`, 14), { fill: '#1a0e0b', stroke: BRASS, sw: 1.8 }).lines([[[d / 2, 1.42], [d / 2 + .02, .86]], [[.17, 1.4], [.17, 1.05]], [[.29, 1.4], [.29, .98]]], { stroke: BRASS, sw: 1.6 }).poly(ring(d / 2 + .02, .82, .055), { fill: BRASS, stroke: INK }); for (const [a, z] of [[.17, .95], [.29, .88]]) q.rect(a - .022, z, .044, .12, { fill: BRASS, stroke: INK, sw: .8 }); p.panel(.08, .1, d - .16, .3, c);
}

/** The opening of the stair, its last steps going down, and the balustrade around it. */
function stairwell(s) {
  const y0 = .1, y1 = 3.55, x0 = WEST, x1 = RAIL, run = .27, rise = .185, well = s.cut(box2(x0, y0, x1 - x0, y1 - y0).map(p => [...p, 0]), true);
  s.poly2(well, { fill: '#0c0707', stroke: INK, sw: 1.5 }); s.clip2(well, () => {
  // Far side of the well first, then the steps from the lowest up.
  s.plane([x0, 0, -3], [0, 1, 0]).rect(y0, 0, y1 - y0, 3, { fill: s.down([0, dark(HALL.dado, .1)], [.45, '#120a09']), stroke: INK });
  for (let i = 9; i >= 0; i--) {
    const z = -rise * (i + 1), y = y1 - run * (i + 1), t = i / 10, c = mix(WOOD, '#0c0707', t), red = mix('#8c2a2a', '#0c0707', t);
    s.poly([[x0, y + run, z + rise], [x1, y + run, z + rise], [x1, y + run, z], [x0, y + run, z]], { fill: dark(c, .3), stroke: INK });
    s.poly([[x0, y, z], [x1, y, z], [x1, y + run, z], [x0, y + run, z]], { fill: c, stroke: INK }).poly([[x0 + .25, y, z + .004], [x1 - .25, y, z + .004], [x1 - .25, y + run, z + .004], [x0 + .25, y + run, z + .004]], { fill: red, stroke: INK, sw: .8 }).line([[x0 + .22, y + run - .01, z + .02], [x1 - .22, y + run - .01, z + .02]], { stroke: mix(BRASS, '#0c0707', t), sw: 2.4 });
  }
  }); s.poly2(well, { stroke: INK, sw: 2 });
  // Edge of the floor over the well, balusters and rail.
  const p = s.plane([x1, y0, 0], [0, 1, 0]), len = y1 - y0; s.box([x1 - .05, y0, -.02], [.12, len, .05], WOOD);
  // The newel is the farthest; the rail ends against its block.
  newel(s, [x1 + .01, y1, 0], 1.12); for (let y = y1 - .16; y > y0 + .05; y -= .15) baluster(s, [x1 + .01, y, .03], .86);
  s.box([x1 - .035, y0, .89], [.09, len - .075, .06], pale(WOOD, .06)); s.line([[x1 + .055, y0, .93], [x1 + .055, y1 - .08, .93]], { sw: 1, op: .6 });
}
