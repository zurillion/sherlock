// Room 1, inside a hansom cab: from the dashboard, looking back at the seat.
// x runs across the cab, y from the eye to the back of the seat, z up from the road.
import { riders } from './cast.mjs';
import { Figure } from './figure.mjs';
import { LIVERY } from './hansom.mjs';
import { stoutHead, thinHead } from './heads.mjs';
import { INK, Scene, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';
import { NOW, at as hours, hue } from './light.mjs';

const W = .66, BACK = 1.15, ROOF = 2.1, EYE = 1.5, FLOOR = .8, LEATHER = '#8a2f2f', WOOD = '#6d3f26', BRASS = '#c79a3f';
const BEAM = [[1240, 150], [1600, 20], [1180, 720], [600, 720], [440, 520], [520, 300]];
/** What runs past along the street, in the morning and by night. */
const STREAKS = [['#6f7a78', '#262c5a'], ['#d9c79c', '#55639f'], ['#7a5636', '#1b2048'], ['#efe2bf', '#55639f']];
const LAMPS = [[301, 214], [1203, 262]];
const TRAP = [-.21, .78, .42, .3];
const CAMERA = { at: [0, 0, EYE], f: 520, hy: 440, cx: 800 };
/** The hole of a window in the side of the cab: from the eye to the back, and up from the road. */
const HOLE = { y: [.4, .93], z: [1.4, 1.98] };
/** Its two windows, below the blind, for who points at them to get out. */
export const windows = [-1, 1].map(m => { const { y: [a, b], z: [c, d] } = HOLE, x = m * W; return { kind: 'window', camera: CAMERA, world: [[[x, a, c], [x, b, c], [x, b, d - .075], [x, a, d - .075]]] }; });

export function cab(light) {
  const s = new Scene({ camera: CAMERA, seed: 11 }), night = light === 'night', r = s.random;
  s.raw(`<rect width="1600" height="720" fill="#1a1012"/>`);
  for (const m of [-1, 1]) side(s, m, night, r);
  back(s); roof(s, night);
  riders(s, { holmes: [-.31, .88, 1.52], watson: [.32, .86, 1.5], lestrade: [.01, .97, 1.44], basil: [.01, .97, 1.44], major: [.01, .97, 1.42], tricia: [.01, .97, 1.5], german: [.01, .97, 1.5] });
  doors(s);

  // Light.
  const dusk = NOW.key === 'evening';
  if (night) s.light(dusk ? '#75648a' : '#46549c', () => {
    if (dusk) { s.pool([60, 260], 760, 520, '#ffb888', .9); s.pool([1540, 250], 620, 460, '#c896a0', .8); }
    for (const x of [60, 1540]) s.pool([x, 300], 620, 480, '#e8b878', .8); s.pool([800, 90], 300, 220, '#ffd08a', .85); s.pool([620, 380], 260, 230, '#e0a468', .6); s.pool([985, 390], 260, 230, '#e0a468', .6);
    s.group({ 'data-ride': 'still' }, () => { for (const p of LAMPS) s.pool(p, 260, 240, '#ffe0a0', 1); });
  });
  else {
    // Sunshine through the window beside Watson, across both faces; after noon it comes from the side of Holmes, and at dawn it does not reach the street.
    const soft = s.soft(9), { all, right, left, above, beam, sun } = hours({ dawn: { all: '#9193b2', right: '#ffdccf', left: '#d2c6d2', above: '#f0dcd8' }, morning: { all: '#a2939c', right: '#fff0cc', left: '#e9dcc4', above: '#fff2d6', beam: BEAM, sun: '#ffe7ae' }, afternoon: { all: '#ab958e', right: '#ecd2a4', left: '#ffe6ae', above: '#ffeabc', beam: BEAM.map(([x, y]) => [1600 - x, y]), sun: '#ffd894' } });
    s.light(all, () => {
      s.pool([1540, 250], 760, 520, right, .95); s.pool([60, 260], 560, 440, left, .8); s.pool([800, 90], 320, 230, above, .85);
      if (beam) s.group({ filter: soft, style: 'mix-blend-mode:screen' }, () => s.poly2(beam, { fill: sun, op: .75 }));
    });
    if (beam) s.group({ filter: soft, style: 'mix-blend-mode:screen', op: .1 }, () => s.poly2(beam, { fill: '#ffe2a0' }));
  }
  if (night) s.group({ 'data-ride': 'still' }, () => { for (const p of LAMPS) { s.pool(p, 120, 120, '#ffdf9a', .6); s.pool(p, 34, 38, '#fffbe2', .95); } });
  return s.svg('Inside a hansom cab');
}

/** Buttoned leather: diamonds, each one full in the middle and sunk at its corners. */
export function quilt(s, p, a, b, w, h, cell, color) {
  p.rect(a, b, w, h, { fill: color, stroke: INK, sw: 1.2 }); const H = cell * 1.25;
  s.clip2(box2(a, b, w, h).map(q => p.screen(...q)), () => {
    const low = [], high = [], fold = [], knob = [];
    for (let i = -1, y = b; y < b + h + H; y += H / 2, i++) for (let x = a + (i % 2 ? cell / 2 : 0); x < a + w + cell; x += cell) {
      const N = [x, y + H / 2], E = [x + cell / 2, y], S = [x, y - H / 2], O = [x - cell / 2, y], c = [x - cell * .06, y + H * .07];
      low.push([E, S, O, [x, y - H * .16]]); high.push([[x - cell * .3, y + H * .05], [x - cell * .04, y + H * .32], [x + cell * .04, y + H * .22], [x - cell * .2, y]]);
      fold.push([N, [x + cell * .27, y + H * .27], E], [E, [x + cell * .23, y - H * .27], S]); knob.push(N);
      fold.push([[x + cell * .02, y - H * .42], [c[0] + cell * .08, y - H * .2]]);
    }
    p.polys(low, { fill: '#1a0508', op: .3 }).polys(high, { fill: '#ffd9b0', op: .2 }).lines(fold, { sw: 1.1, op: .8 });
    for (const k of knob) p.poly(ring(...k, .011, .011, 10), { fill: dark(color, .35), stroke: INK, sw: .9 });
  });
}

function back(s) {
  const p = s.plane([0, BACK, 0]); p.rect(-W, FLOOR, 2 * W, ROOF - FLOOR, { fill: '#5d2022', stroke: INK });
  quilt(s, p, -W, FLOOR, 2 * W, ROOF - .12 - FLOOR, .165, LEATHER);
  p.rect(-W, ROOF - .12, 2 * W, .12, { fill: WOOD, stroke: INK, sw: 1.1 }).lines([[[-W, ROOF - .03], [W, ROOF - .03]], [[-W, ROOF - .095], [W, ROOF - .095]]], { sw: .7 }).hatch(box2(-W, ROOF - .05, 2 * W, .05), { angle: 90, gap: .018, op: .4 });
  // The corners, where the walls meet, are always the darkest part.
  for (const m of [-1, 1]) for (let i = 0; i < 3; i++) p.poly([[m * W, FLOOR], [m * W, ROOF], [m * (W - .05 - i * .05), ROOF], [m * (W - .05 - i * .05), FLOOR]], { fill: '#12060a', op: .16 });
}

/** A side of the cab, m = -1 on the left and 1 on the right: the wall is cut round its window. */
function side(s, m, night, r) {
  const A = .2, { y: w, z } = HOLE, at = (y, h, o = 0) => [m * (W - o), y, h], q = list => list.map(([y, h, o]) => at(y, h, o));
  const hole = [[w[0], z[0]], [w[1], z[0]], [w[1], z[1] - .05], [w[1] - .05, z[1]], [w[0], z[1]]];
  s.clip2(s.cut(q(hole), true), () => {
    for (const ride of ['still', 'moving']) s.group({ 'data-ride': ride, ...(ride === 'moving' && { display: 'none' }) }, () => outside(s, m, night, r, ride === 'moving'));
    s.poly(q([[.5, z[0]], [.62, z[0]], [.86, z[1]], [.74, z[1]]]), { fill: '#fff8e0', op: NOW.key === 'night' ? .06 : .16 });
  });
  // Leather below, wood round the glass; the wall goes on past the eye.
  const plane = m < 0 ? s.plane([-W, 0, 0], [0, 1, 0]) : s.plane([W, 0, 0], [0, 1, 0]);
  quilt(s, plane, A, FLOOR, BACK - A, z[0] - .04 - FLOOR, .165, dark(LEATHER, .16)); const wood = dark(WOOD, .12);
  for (const list of [[[A, z[1]], [BACK, z[1]], [BACK, ROOF], [A, ROOF]], [[w[1], z[0] - .04], [BACK, z[0] - .04], [BACK, z[1]], [w[1], z[1]]]]) s.poly(q(list), { fill: list[0][0] === A ? wood : dark(LEATHER, .22), stroke: INK });
  plane.hatch([[w[1] + .03, z[0]], [BACK, z[0]], [BACK, z[1]], [w[1] + .03, z[1]]], { angle: 90, gap: .012, op: .4 }); plane.hatch(box2(A, ROOF - .05, BACK - A, .05), { angle: 0, gap: .01, op: .4 });
  // The frame has a thickness: the sill catches the light.
  s.poly(q([[A, z[0] - .04], [w[1] + .03, z[0] - .04], [w[1] + .03, z[0]], [A, z[0]]]), { fill: pale(WOOD, .12), stroke: INK, sw: 1.1 }).poly(q([[A, z[0], 0], [w[1], z[0], 0], [w[1], z[0], .025], [A, z[0], .025]]), { fill: pale(WOOD, .25), stroke: INK });
  s.poly(q([[w[1], z[0]], [w[1] + .03, z[0]], [w[1] + .03, z[1] + .03], [w[1], z[1] - .03]]), { fill: WOOD, stroke: INK, sw: 1.1 }).poly(q([[A, z[1] - .015], [w[1] + .03, z[1] - .015], [w[1] + .03, z[1] + .03], [A, z[1] + .03]]), { fill: pale(WOOD, .06), stroke: INK, sw: 1.1 });
  // The spring blind, rolled up, with its tassel.
  s.poly(q([[A, z[1] - .015, .01], [w[1] - .02, z[1] - .015, .01], [w[1] - .02, z[1] - .075, .01], [A, z[1] - .075, .01]]), { fill: '#3f5a46', stroke: INK, sw: 1.1 }); plane.lines([.03, .045, .06].map(d => [[A, z[1] - d], [w[1] - .02, z[1] - d]]), { sw: .7, op: .7 });
  s.line(q([[.68, z[1] - .075, .01], [.68, z[1] - .17, .01]]), { sw: 1.6 }); s.poly(q([[.672, z[1] - .16, .01], [.688, z[1] - .16, .01], [.7, z[1] - .22, .01], [.66, z[1] - .22, .01]]), { fill: BRASS, stroke: INK });
  // A strap of braid to hold on to when the cab turns.
  const strap = trace('M1.0 1.84 C.975 1.7 .985 1.56 1.04 1.5 C1.095 1.56 1.1 1.7 1.075 1.84', 9).map(([y, h]) => at(y, h, .03)); s.line(strap, { sw: 15 }).line(strap, { sw: 12.4, stroke: '#a8833c' }).line(strap, { sw: 1.4, op: .6, dash: '3 5' }); for (const y of [1, 1.075]) s.poly(ring(y, 1.845, .018, .02, 10).map(([a, b]) => at(a, b, .03)), { fill: BRASS, stroke: INK });
}

/** London through the glass: a terrace that could be in any of the streets where a cab stops. */
function outside(s, m, night, r, moving) {
  const X = 3.6, fog = hue('#ead9ab', '#33468f'), wall = hue('#b08d5c', '#3a3f6c'), trim = hue('#e2d5b4', '#6a78b0'), at = (y, z, o = 0) => [m * (X - o), y, z], q = l => l.map(p => at(...p)), rect = (y, z, w, h, style) => s.poly(q([[y, z], [y + w, z], [y + w, z + h], [y, z + h]]), style);
  s.raw(`<rect width="1600" height="720" fill="${hue('#f3e4b8', '#1c2a6c')}"/>`);
  if (moving) {
    // Everything drawn out along the way we are going.
    rect(0, 0, 14, 7, { fill: wall }); const f = s.soft(2.2);
    s.group({ filter: f }, () => {
      rect(0, 0, 14, 1.15, { fill: hue('#8a7a62', '#22284f') }); rect(0, 2.75, 14, .16, { fill: trim, op: .8 });
      for (let i = 0; i < 46; i++) { const z = r.range(.9, 5.4), y = r.range(.6, 8), w = r.range(.8, 3.4), on = night && r() < .3; rect(y, z, w, r.range(.03, on ? .2 : .26), { fill: on ? '#ffcc74' : hue(...r.pick(night ? STREAKS.slice(0, 3) : STREAKS)), op: r.range(.35, .8).toFixed(2) }); }
      for (const [y, k] of [[2.5, 1], [4.4, .8]]) if (night) rect(y, 2.35, 1.5 * k, .13, { fill: '#fff1b8' }); else rect(y, .8, .5, 2, { fill: '#29473a', op: .35 });
    });
    const l = []; for (let i = 0; i < 40; i++) { const z = r.range(.9, 5), y = r.range(.5, 7), w = r.range(.6, 2.6); l.push(s.cut(q([[y, z], [y + w, z]]), false)); } s.path(l.map(p => Scene.d(p)).join(''), { stroke: hue('#fff3d2', '#9fb0ea'), sw: 1.2, op: .5, cap: 'round' });
  } else {
    rect(0, 0, 14, 7, { fill: wall }); const p = m < 0 ? s.plane([-X, 0, 0], [0, 1, 0]) : s.plane([X, 0, 0], [0, 1, 0]), l = []; for (let z = 2.9; z < 6; z += .16) l.push([[0, z], [14, z]]); p.lines(l, { sw: .6, op: .4 });
    rect(0, 0, 14, 2.75, { fill: mix(wall, trim, .65), stroke: INK, sw: .8 }).poly(q([[0, 2.75], [14, 2.75], [14, 2.92], [0, 2.92]]), { fill: trim, stroke: INK, sw: .9 });
    for (let i = 0, y = m < 0 ? 1.1 : 1.7; y < 13; y += 1.75, i++) {
      const door = i % 3 === 1, on = night && (i + (m > 0 ? 1 : 0)) % 2 === 0, glass = on ? '#ffc866' : hue('#707c7c', '#1d2450');
      if (door) { s.poly(q([[y, .3], [y + .95, .3], [y + .95, 2.1], ...arc(y + .475, 2.1, .475, .4, 0, 180, 8), [y, 2.1]]), { fill: trim, stroke: INK, sw: .9 }).poly(q([[y + .1, .3], [y + .85, .3], [y + .85, 2.02], [y + .1, 2.02]]), { fill: m < 0 ? '#24352f' : '#4a1f22', stroke: INK, sw: .9 }).poly(q(arc(y + .475, 2.1, .36, .28, 0, 180, 8)), { fill: glass, stroke: INK, sw: .8 }); }
      for (const [z, h] of door ? [[3.3, 1.7]] : [[.95, 1.4], [3.3, 1.7]]) { rect(y - .07, z - .07, 1.04, h + .14, { fill: trim, stroke: INK, sw: .8 }); rect(y, z, .9, h, { fill: glass, stroke: INK, sw: .7 }); p.lines([[[y + .45, z], [y + .45, z + h]], [[y, z + h / 2], [y + .9, z + h / 2]]], { stroke: trim, sw: 2 }); }
    }
    // Railings, and a street lamp on the pavement.
    const bars = []; for (let y = .4; y < 13; y += .14) bars.push(q([[y, .1, .5], [y, 1.25, .5]]).map(v => s.project(v))); s.path(bars.map(b => Scene.d(b)).join(''), { stroke: '#1c1a1b', sw: 1.8 }).line(q([[.4, 1.12, .5], [13, 1.12, .5]]), { stroke: '#1c1a1b', sw: 3 });
    const L = [m * (X - 1.2), m < 0 ? 2.5 : 3.1, 0]; s.turned([[.07, 0], [.055, 1], [.045, 2.2], [.08, 2.25], [.04, 2.3], [.1, 2.36], [.17, 2.72], [.2, 2.74], [.07, 2.94], [.05, 3.02], [0, 3.08]], L, '#29473a', { shine: .2 }); const g = s.project([L[0], L[1], 2.54]), k = s.scale(L);
    s.poly2([[-.085, -.13], [.085, -.13], [.14, .16], [-.14, .16]].map(([a, b]) => [g[0] + a * k, g[1] - b * k]), { fill: night ? '#fff0b4' : '#d9dccb', stroke: '#29473a', sw: 2 }); if (night) { s.pool(g, k * .9, k * .9, '#ffd98a', .8); s.pool(g, k * .25, k * .25, '#fffbe2', 1); }
  }
  s.raw(`<rect width="1600" height="720" fill="${fog}" opacity="${night ? .22 : .3}"/>`);
}

function roof(s, night) {
  const c = s.plane([0, 0, ROOF], [1, 0, 0], [0, 1, 0]), [a, b, w, h] = TRAP, cloth = '#b9a681';
  c.rect(-W, .2, 2 * W, BACK - .2, { fill: cloth, stroke: INK }); c.hatch(box2(-W, .2, 2 * W, BACK - .2), { angle: 0, gap: .03, op: .28 }); c.lines([-.44, .44].map(x => [[x, .2], [x, BACK]]), { sw: 1, op: .6 });
  // The trap: a wooden frame with a thickness, and the driver looking down through it.
  c.rect(a - .045, b - .035, w + .09, h + .07, { fill: pale(WOOD, .1), stroke: INK, sw: 1.3 }); c.rect(a, b, w, h, { fill: hue('#f0dfae', '#16215a'), stroke: INK, sw: 1.2 });
  const hole = box2(a, b, w, h).map(p => c.screen(...p)), [x, y] = s.project([.0, b + h, ROOF]);
  s.clip2(hole, () => {
    for (const id of [30, 33]) { const f = new Figure(`t${id}`), stout = id === 30, coat = stout ? '#6b4a34' : '#5a6250';
      f.shape([[-52, -6], [-26, 3], [-9, 5], [9, 5], [26, 3], [52, -6], [52, -30], [-52, -30]], coat); f.shape([[-11, 6], [-12, 0], [0, -3], [12, 0], [11, 6], [0, 3]], stout ? '#8c2434' : '#c39a3d'); (stout ? stoutHead : thinHead)(f);
      s.group({ 'data-cab': id, 'data-slot': 'inside', 'data-driver': LIVERY[id].driver, display: 'none' }, () => s.raw(`<g transform="translate(${(x - 6).toFixed(1)} ${(y - 7).toFixed(1)}) rotate(7) scale(4)">${f.svg()}</g>`)); }
    s.poly([[a, b + h, ROOF], [a + w, b + h, ROOF], [a + w, b + h, ROOF + .035], [a, b + h, ROOF + .035]], { fill: WOOD, stroke: INK });
  });
  c.rect(a, b, w, h, { stroke: INK, sw: 1.6 });
}

/** The two half doors, closed over the knees: they slope away from the seat. */
function doors(s) {
  const y = .68, z = 1.26, low = [.34, .84], T = (x, t, o = 0) => [x, y + (low[0] - y) * t, z + (low[1] - z) * t + o];
  s.poly([T(-.02, -.05), T(.02, -.05), T(.02, 1), T(-.02, 1)], { fill: '#100a0c' });
  for (const [a, b] of [[-W, -.006], [.006, W]]) {
    s.poly([T(a, 0), T(b, 0), T(b, 1), T(a, 1)], { fill: '#241f27', stroke: INK, sw: 1.3 }); s.poly([T(a + .05, .16), T(b - .05, .16), T(b - .05, 1), T(a + .05, 1)], { fill: '#35303a', stroke: INK, sw: 1 });
    for (const t of [.22, .3]) s.line([T(a + .08, t), T(b - .08, t)], { stroke: '#8c8896', sw: 1.2, op: .5 });
    // The padded rail on top, round and shiny.
    s.loft([a, b].map(x => ring(0, 0, .026, .026, 12).map(([u, v]) => [x, y + u, z + v])), '#5a2a26', { gap: .012 });
  }
  s.poly([T(-.035, .06), T(.035, .06), T(.035, .22), T(-.035, .22)], { fill: BRASS, stroke: INK, sw: 1.1 }); s.poly(ring(0, 0, .013, .013, 12).map(([u, v]) => { const p = T(u, .14); return [p[0], p[1] - .004, p[2] + v]; }), { fill: pale(BRASS, .4), stroke: INK });
}
