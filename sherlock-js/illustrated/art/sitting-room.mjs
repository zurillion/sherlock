// Room 8. Seen from the closet door, looking south: right is west.
import { INK, Scene, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';
import { BRASS, HALL, PALMETTE, ROOM, WOOD, armchair, beyond, boards, books, ceiling, cornice, gas, papers, picture } from './house-221b.mjs';

const W = 2.9, D = 5.2, H = 3.3, WINDOWS = [-2.36, 1.16], WW = 1.2, SILL = .72, WH = 2.12, SUN = [.36, -.95, -.74];

export function sittingRoom(light) {
  const s = new Scene({ camera: { at: [0, 0, 1.55], f: 700, hy: 326 }, seed: 8 }), night = light === 'night', r = s.random;
  const back = s.plane([0, D, 0]), left = s.plane([-W, 0, 0], [0, 1, 0]), right = s.plane([W, D, 0], [0, -1, 0]);
  const glow = [];

  // Shell.
  ceiling(s, -W, W, 1, D, H); boards(s, -W, W, 1, D, '#6d3d24'); carpet(s, r);
  const walls = [[back, -W, 2 * W], [left, 1.2, D - 1.2], [right, 0, D - 1.2]];
  for (const [i, [p, a, w]] of walls.entries()) {
    p.rect(a, .9, w, H - .9, { fill: i ? dark(ROOM.paper, .16) : ROOM.paper, stroke: INK, sw: 1 });
    p.paper(box2(a, .95, w, H - 1.2), PALMETTE, { size: .34, fill: ROOM.ink, stroke: dark(ROOM.ink, .4), sw: .5 });
    if (i) p.hatch(box2(a, .95, w, H - 1.2), { angle: 90, gap: .05, op: .3 });
    p.dado(a, w, .95, ROOM.dado, WOOD); cornice(p, a, w, H);
  }

  // Windows, with the houses across the street behind them.
  for (const x of WINDOWS) {
    s.clip2(box2(x, SILL, WW, WH).map(p => back.screen(...p)), () => across(s, night));
    sash(back, x, night);
  }
  bullets(back, r); rack(s, back);
  for (const x of WINDOWS) curtains(s, back, x);

  // West wall: papers, then Holmes' door.
  charts(right, r);
  s.group({ 'data-gate': 21, 'data-state': 'closed' }, () => right.door(1.62, 0, .84, 2.12, WOOD, { knob: 'left' }));
  s.group({ 'data-gate': 21, 'data-state': 'open', display: 'none' }, () => right.door(1.62, 0, .84, 2.12, WOOD, { open: p => beyond(p, 1.62, .84, 2.12, { depth: 4, look: HALL, more: rail }) }));

  // East wall: chimney breast.
  const fire = fireplace(s, r, night); if (night) glow.push(gas(s, s.plane([-2.55, 0, 0], [0, 1, 0]), 3.16, 1.86, .24, true)); else gas(s, s.plane([-2.55, 0, 0], [0, 1, 0]), 3.16, 1.86, .24);
  corner(s, r);
  sofa(s, r);
  stool(s, r);
  bookcase(s, r);
  if (!night) sunlight(s, back);
  chemistry(s, r);

  // Pedestal table: the lamp stands on it while it is in the room.
  const T = [-.02, 3.86]; s.poly(ring(T[0], T[1], .36, .3).map(p => [...p, .002]), { fill: '#100a0c', op: .4 });
  for (const a of [200, 320, 85]) s.line([[T[0], T[1], .16], [T[0] + .24 * Math.cos(a / 57.3), T[1] + .24 * Math.sin(a / 57.3), .02]], { sw: 7, stroke: INK }).line([[T[0], T[1], .16], [T[0] + .24 * Math.cos(a / 57.3), T[1] + .24 * Math.sin(a / 57.3), .02]], { sw: 4.5, stroke: WOOD });
  s.turned([[.05, 0], [.03, .06], [.055, .16], [.03, .3], [.04, .46], [.09, .52]], [T[0], T[1], .13], WOOD);
  s.poly([...arc(T[0], T[1], .36, .36, 0, 360, 30)].map(p => [...p, .66]), { fill: dark(WOOD, .4), stroke: INK }).poly([...arc(T[0], T[1], .36, .36, 0, 360, 30)].map(p => [...p, .69]), { fill: pale(WOOD, .1), stroke: INK });
  s.floor(.69).hatch(ring(...T, .33), { angle: 12, gap: .045, op: .35 });

  s.group({ 'data-object': 23 }, () => armchair(s, [-1.42, 3.98], 34, '#6d1f2b'));
  s.group({ 'data-object': 24 }, () => armchair(s, [1.12, 3.5], -44, '#3f5a3a', { wings: true }));
  const lamp = [T[0], T[1], .69];
  s.group({ 'data-object': 22 }, () => oilLamp(s, lamp, night));

  // Light.
  if (night) {
    s.light('#3a4576', () => {
      s.pool(fire, 640, 420, '#ff9a4a', 1); s.pool(glow[0], 760, 520, '#ffd58a', 1); s.pool([glow[0][0], glow[0][1] + 40], 1500, 700, '#c98f5a', .55);
      s.group({ 'data-object': 22 }, () => s.pool(s.project([T[0], T[1], 1.05]), 520, 360, '#ffd890', .95));
    });
    s.pool(fire, 190, 130, '#ff7a2a', .55); s.pool(glow[0], 90, 90, '#ffe7a8', .9);
    s.group({ 'data-object': 22 }, () => s.pool(s.project([T[0], T[1], 1.08]), 110, 100, '#ffe09a', .75));
  } else {
    const beams = [];
    for (const x of WINDOWS) { const w = box2(x + .24, SILL + .1, WW - .48, WH - .2); beams.push([...[3, 2].map(i => back.screen(...w[i])), ...[2, 1, 0].map(i => s.project(landing_(back.at(...w[i])))), back.screen(...w[0])]); }
    s.light('#b7a3ab', () => {
      s.pool([350, 300], 700, 520, '#ffe6b8', .7); s.pool([1230, 300], 760, 560, '#ffe6b8', .7); s.pool([820, 640], 1000, 380, '#ffe0b0', .55); s.pool(fire, 260, 170, '#ff9a4a', .5);
    });
    for (const b of beams) s.poly2(b, { fill: s.down([0, '#fff0c0', .4], [.5, '#ffe3a0', .17], [1, '#ffe3a0', .02]), filter: s.soft(9), style: 'mix-blend-mode:screen' });
    const dust = []; for (let i = 0; i < 90; i++) dust.push(`M${Math.round(r.range(420, 1500))} ${Math.round(r.range(180, 620))}h.01`);
    s.path(dust.join(''), { stroke: '#fff6d8', sw: 2.2, cap: 'round', op: .5 }); s.pool(fire, 90, 60, '#ff8a3a', .5);
  }
  return s.svg('Your room, 221B Baker Street');
}

/** Where a sunbeam leaving a point of the window ends: on the floor or on the west wall. */
function landing_(p) { const t = Math.min(p[2] / -SUN[2], (W - p[0]) / SUN[0]); return p.map((v, i) => v + SUN[i] * t); }
/** The panes drawn by the sun, under the furniture that stands in front of them. */
function sunlight(s, back) {
  const list = [], onDoor = [], cells = 5;
  for (const x of WINDOWS) for (let c = 0; c < 3; c++) for (let q = 0; q < 4; q++) for (let i = 0; i < cells; i++) for (let j = 0; j < cells; j++)
    { const piece = box2(x + .05 + c * .385 + i * .33 / cells, SILL + .07 + q * .52 + j * .44 / cells, .335 / cells, .445 / cells).map(p => landing_(back.at(...p))); (piece.some(q => q[0] > W - .01 && q[2] < 2.12 && q[1] > D - 2.46 && q[1] < D - 1.62) ? onDoor : list).push(piece); }
  const draw = part => { const d = part.map(l => Scene.d(l.map(p => s.project(p)), true)).join('');
  s.path(d, { fill: '#ffdf9a', op: .5, style: 'mix-blend-mode:screen', filter: s.soft(1.2) }).path(d, { fill: '#fff3cf', op: .5, style: 'mix-blend-mode:overlay', filter: s.soft(1.2) }); };
  draw(list); s.group({ 'data-gate': 21, 'data-state': 'closed' }, () => draw(onDoor));
}

function bookcase(s, r) {
  const X = -2.58, y0 = 1.7, y1 = 2.84, h = 2.5, p = s.plane([X, 0, 0], [0, 1, 0]);
  s.box([-W, y0, 0], [W + X, y1 - y0, h], WOOD); p.rect(y0 + .06, .1, y1 - y0 - .12, h - .22, { fill: '#1c0e0a', stroke: INK });
  for (const z of [.12, .56, .98, 1.36, 1.74, 2.08]) { books(p, y0 + .08, z, y1 - y0 - .16, .34, r); p.rect(y0 + .04, z - .04, y1 - y0 - .08, .04, { fill: pale(WOOD, .12), stroke: INK, sw: .9 }); }
  p.rect(y0 - .02, h - .1, y1 - y0 + .05, .12, { fill: pale(WOOD, .1), stroke: INK, sw: 1.1 });
}

function across(s, night) {
  const p = s.plane([0, 17, -4]), sky = night ? s.down([0, '#16245c'], [1, '#4a5fae']) : s.down([0, '#d9d2b4'], [.6, '#f4e2ae'], [1, '#f7e9c4']);
  s.raw(`<rect width="${s.width}" height="${s.height}" fill="${sky}"/>`);
  const wall = night ? '#26336a' : '#cdb487', ink = night ? '#111a44' : '#8d7650', pane = night ? '#1a2554' : '#a8946c';
  for (let i = -5; i < 6; i++) {
    const x = i * 3.4, h = 10.2 + (i * 7 % 3) * .5; p.rect(x, 0, 3.4, h, { fill: mix(wall, ink, (i & 1) * .12), stroke: ink, sw: 1 });
    p.lines([[[x, h - .5], [x + 3.4, h - .5]], [[x, h - .3], [x + 3.4, h - .3]]], { stroke: ink });
    p.rect(x + .4, h, 1.1, 1.3, { fill: wall, stroke: ink }); for (const k of [.5, .8, 1.1]) p.rect(x + k, h + 1.3, .2, .4, { fill: ink });
    for (const fz of [2.6, 5.4, 7.7]) for (const fx of [.55, 2]) { const lit = night && (i * 5 + fz * 3 + fx) % 7 < 1.2; p.rect(x + fx, fz, .95, fz < 4 ? 2 : 1.6, { fill: lit ? '#f2b95a' : pane, stroke: ink }); p.lines([[[x + fx + .47, fz], [x + fx + .47, fz + 1.7]], [[x + fx, fz + .85], [x + fx + .95, fz + .85]]], { stroke: ink }); }
  }
  s.raw(`<rect width="${s.width}" height="${s.height}" fill="${s.down([0, night ? '#4a5fae' : '#fdf0cc', .1], [.45, night ? '#6f86d0' : '#fdf0cc', night ? .35 : .5], [1, night ? '#8fa2e0' : '#fff6de', .7])}"/>`);
}

function sash(p, x, night) {
  const c = night ? '#cbbf9e' : '#efe2bf', f = .09, bar = .022;
  for (const [a, b, w, h] of [[x - f, SILL - .02, f, WH + f], [x + WW, SILL - .02, f, WH + f], [x - f, SILL + WH, WW + 2 * f, f], [x - f * 1.6, SILL - .09, WW + 3.2 * f, .08]]) p.rect(a, b, w, h, { fill: c, stroke: INK, sw: 1.1 });
  p.rect(x, SILL + WH / 2 - .03, WW, .06, { fill: c, stroke: INK, sw: 1 });
  for (const k of [1, 2]) p.rect(x + WW * k / 3 - bar / 2, SILL, bar, WH, { fill: c, stroke: INK, sw: .7 });
  for (const k of [.25, .75]) p.rect(x, SILL + WH * k - bar / 2, WW, bar, { fill: c, stroke: INK, sw: .7 });
  p.rect(x, SILL, WW, .05, { fill: c, stroke: INK, sw: .8 });
  p.lines([[[x + .02, SILL], [x + .02, SILL + WH]], [[x + WW - .02, SILL], [x + WW - .02, SILL + WH]]], { op: .6 });
}

function curtains(s, p, x) {
  const c = '#33513a', top = SILL + WH + .2, q = p.shift(0, 0, .12);
  // Net, half drawn.
  p.shift(0, 0, .04).poly(box2(x, SILL, WW, WH * .5), { fill: '#fff7dd', op: .22 }).hatch(box2(x, SILL, WW, WH * .5), { angle: 90, gap: .035, op: .25, stroke: '#fff7dd' });
  for (const m of [0, 1]) {
    const X = v => m ? x + WW + .22 - v : x - .22 + v;
    const edge = trace(`M.42 ${top} C.46 2.2 .36 1.7 .1 1.42 L.12 1.36 C.3 1.05 .34 .6 .33 .06`, 8), shape = [[0, top], ...edge, [0, .06]].map(([a, b]) => [X(a), b]);
    q.poly(shape, { fill: c, stroke: INK, sw: 1.4 });
    for (let i = 1; i < 6; i++) {
      const k = i / 6, fold = edge.map(([a, b]) => [X(a * k), b]);
      q.line(fold, { sw: 1.1, op: .8 }); q.line(fold.map(([a, b]) => [a + (m ? .012 : -.012), b]), { sw: 2.2, stroke: pale(c, .3), op: .35 });
    }
    q.hatch(shape, { angle: 90, gap: .03, op: .35, jitter: .6 });
    q.poly(box2(m ? X(.13) : X(-.01), 1.36, .14, .045), { fill: BRASS, stroke: INK, sw: 1 }); q.line([[X(.1), 1.36], [X(.13), 1.12]], { stroke: BRASS, sw: 3 }); q.poly(ring(X(.13), 1.08, .025, .05, 8), { fill: BRASS, stroke: INK, sw: .7 });
  }
  const y = top + .02; q.line([[x - .27, y], [x + WW + .27, y]], { sw: 8 }).line([[x - .27, y], [x + WW + .27, y]], { sw: 5, stroke: BRASS });
  for (const a of [x - .27, x + WW + .27]) q.poly(ring(a, y, .04), { fill: BRASS, stroke: INK, sw: 1 });
  const val = [[x - .24, y]]; for (let i = 0; i <= 6; i++) val.push(...(i < 6 ? arc(x - .24 + (i + .5) * (WW + .48) / 6, y - .17, (WW + .48) / 12, .13, 180, 360, 6) : [])); val.push([x + WW + .24, y]);
  q.shift(0, 0, .03).poly(val, { fill: dark(c, .12), stroke: INK, sw: 1.2 }).hatch(val, { angle: 90, gap: .035, op: .45 });
  const fr = []; for (let i = 0; i < 48; i++) { const a = x - .23 + i * (WW + .46) / 47, k = ((a - x + .24) / ((WW + .48) / 6)) % 1; const e = y - .17 - .13 * Math.sin(k * Math.PI); fr.push([[a, e], [a, e - .045]]); }
  q.shift(0, 0, .03).lines(fr, { stroke: BRASS, sw: 1.6, op: .9 });
}

function bullets(p, r) {
  const seg = (a, b, n) => Array.from({ length: n }, (_, i) => [a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)]);
  const V = [...seg([-.86, 2.36], [-.66, 1.84], 6), ...seg([-.6, 1.95], [-.47, 2.36], 5)], R = [...seg([-.22, 1.84], [-.22, 2.36], 6), ...arc(-.2, 2.23, .22, .13, 80, -80, 5), ...seg([-.06, 2.02], [.08, 1.84], 3)];
  for (const [x, y] of [...V, [-.35, 1.85], ...R, [.2, 1.85]]) {
    const a = x + r.range(-.012, .012), b = y + r.range(-.012, .012), chip = ring(a, b, .03, .03, 9).map(([u, v]) => [u + r.range(-.012, .012), v + r.range(-.012, .012)]);
    p.poly(chip, { fill: '#e6d3a8', stroke: INK, sw: .7 }); p.poly(ring(a, b, .012, .012, 8), { fill: INK });
    p.lines(Array.from({ length: 3 }, () => { const t = r() * 6.3, k = r.range(.04, .065); return [[a + Math.cos(t) * .025, b + Math.sin(t) * .025], [a + Math.cos(t) * k, b + Math.sin(t) * k]]; }), { sw: .7, op: .8 });
  }
}

function rack(s, wall) {
  const p = wall.shift(.44, 1.36, .05), w = .46;
  p.poly(trace(`M0 0 L${w} 0 L${w} .3 C${w * .8} .3 ${w * .75} .4 ${w / 2} .42 C${w * .25} .4 ${w * .2} .3 0 .3 Z`), { fill: WOOD, stroke: INK, sw: 1.2 }).hatch(box2(0, 0, w, .3), { angle: 0, gap: .03, op: .4 });
  p.rect(-.02, .2, w + .04, .03, { fill: pale(WOOD, .2), stroke: INK, sw: .8 }).rect(-.02, .02, w + .04, .035, { fill: pale(WOOD, .2), stroke: INK, sw: .8 });
  for (let i = 0; i < 6; i++) {
    const x = .045 + i * .074, c = ['#2b1710', '#7a3d18', '#d8c08a', '#1b1210', '#8c4a20', '#3a2014'][i], q = p.shift(x, 0, .03);
    q.line([[0, .27], [.004, .15], [.012, .09]], { sw: 4 }).line([[0, .27], [.004, .15], [.012, .09]], { sw: 2.2, stroke: i === 2 ? c : '#5a3a22' });
    q.poly(trace('M-.008 .1 C-.01 .03 .03 .02 .04 .05 L.045 .115 L.012 .115 Z', 4), { fill: c, stroke: INK, sw: .9 });
  }
}

function charts(p, r) {
  const sheet = (a, b, w, h, color, draw, tilt = 0) => {
    const pts = box2(0, 0, w, h).map(([x, y]) => [a + x * Math.cos(tilt) - y * Math.sin(tilt), b + y * Math.cos(tilt) + x * Math.sin(tilt)]);
    p.poly(pts, { fill: color, stroke: INK, sw: 1 }); draw(p.shift(a, b, .004), w, h); for (const q of [pts[2], pts[3]]) p.poly(ring(q[0] - .015 * (q === pts[2] ? 1 : -1), q[1] - .015, .009, .009, 6), { fill: '#8c2f26', stroke: INK, sw: .5 });
  };
  // London, with the river.
  sheet(.16, 1.86, .56, .62, '#dccb9a', (q, w, h) => { q.line(trace('M0 .2 C.12 .28 .2 .12 .3 .2 C.4 .28 .44 .1 .56 .16'), { sw: 4, stroke: '#4d6f8a' }); q.hatch(box2(.02, .3, w - .04, h - .34), { angle: 20, gap: .035, op: .5 }); q.hatch(box2(.02, .3, w - .04, h - .34), { angle: 100, gap: .05, op: .5 }); q.lines([[[.05, .05], [.5, .1]], [[.1, .02], [.2, .2]]]); q.poly(ring(.24, .42, .02), { fill: '#a3262b' }); });
  // Anatomical plate.
  sheet(.78, 1.5, .4, .92, '#e8dbb6', q => { q.poly(ring(.2, .8, .05, .06), { stroke: INK, sw: 1 }); q.lines([[[.2, .74], [.2, .42]], ...[.68, .63, .58, .53].map(y => arc(.2, y, .085, .03, 200, 340, 6)), [[.2, .7], [.07, .6], [.05, .42]], [[.2, .7], [.33, .6], [.35, .42]], [[.2, .42], [.13, .24], [.12, .05]], [[.2, .42], [.27, .24], [.28, .05]], arc(.2, .42, .07, .04, 180, 360, 6)], { sw: 1.3 }); q.lines([.7, .5, .3, .15].map(y => [[.3, y], [.38, y]]), { op: .7 }); });
  // Curves and formulae.
  sheet(.2, 1.24, .5, .52, '#e9dfc2', q => { q.lines([[[.05, .46], [.05, .06], [.46, .06]], trace('M.05 .1 C.2 .12 .2 .42 .3 .4 C.36 .38 .36 .16 .46 .14'), trace('M.05 .2 C.2 .3 .3 .1 .46 .3')], { sw: 1.2 }); q.hatch(box2(.05, .06, .41, .4), { angle: 0, gap: .05, op: .25 }); }, .03);
  sheet(1.02, 1.12, .44, .32, '#d8c79c', q => { for (let i = 0; i < 6; i++) q.line([[.04, .27 - i * .045], [r.range(.24, .4), .27 - i * .045]], { sw: 1.2, op: .8 }); }, -.05);
  sheet(.74, 1.02, .24, .4, '#cfb98a', q => { q.poly(ring(.12, .22, .07, .09, 14), { stroke: INK, sw: .9 }); q.lines([.02, .04, .055].map(k => ring(.12, .22, k, k * 1.3, 10)), { sw: .8 }); });
  sheet(1.22, 1.52, .26, .36, '#e4d3a6', q => q.lines([[[.05, .3], [.13, .2], [.21, .3], [.13, .36 - .02], [.05, .3]], [[.13, .2], [.13, .06]], [[.08, .12], [.18, .12]]], { sw: 1.1 }));
  sheet(1.2, 1.94, .3, .48, '#ddcda0', q => { q.hatch(box2(.03, .04, .24, .16), { angle: 0, gap: .025, op: .6 }); q.poly(trace('M.06 .4 L.24 .4 L.2 .25 L.1 .25 Z'), { stroke: INK, sw: 1 }); });
}

/** The balustrade of the stairs, across the landing. */
function rail(far) {
  const p = far.shift(0, 0, 1.4), l = []; for (let a = -4; a < 8; a += .15) l.push([[a, 0], [a, .88]]); p.lines(l, { sw: 6 }).lines(l, { sw: 3.6, stroke: WOOD }).rect(-4, .88, 12, .07, { fill: pale(WOOD, .1), stroke: INK });
}

function fireplace(s, r, night) {
  const X = -2.55, y0 = 2.95, y1 = 4.72, p = s.plane([X, 0, 0], [0, 1, 0]), end = s.plane([-W, y0, 0]);
  // Breast.
  end.rect(0, .9, .35, H - 1.12, { fill: dark(ROOM.paper, .1), stroke: INK }); end.paper(box2(0, 1.02, .35, H - 1.3), PALMETTE, { size: .34, half: false, fill: ROOM.ink, stroke: dark(ROOM.ink, .4), sw: .5 }).hatch(box2(0, .95, .35, H - 1.2), { angle: 90, gap: .035, op: .4 }); end.rect(0, 0, .35, .95, { fill: ROOM.dado, stroke: INK });
  p.rect(y0, .9, y1 - y0, H - .9, { fill: dark(ROOM.paper, .08), stroke: INK, sw: 1.1 }); p.paper(box2(y0, .95, y1 - y0, H - 1.2), PALMETTE, { size: .34, fill: ROOM.ink, stroke: dark(ROOM.ink, .4), sw: .5 }); p.hatch(box2(y0, .95, y1 - y0, H - 1.2), { angle: 90, gap: .06, op: .25 });
  cornice(p, y0, y1 - y0, H); cornice(end, 0, .35, H);
  // Hearth stone, surround, fire.
  s.floor(.03).rect(X, 3.1, .5, 1.45, { fill: '#6c6a66', stroke: INK, sw: 1.2 }).hatch(box2(X, 3.1, .5, 1.45), { angle: 90, gap: .06, op: .4 });
  p.rect(3.08, 0, 1.5, 1.2, { fill: WOOD, stroke: INK, sw: 1.2 });
  p.panel(3.14, .1, .24, .84, WOOD); p.panel(4.28, .1, .24, .84, WOOD); p.panel(3.44, .98, .78, .16, WOOD);
  p.rect(3.42, .03, .82, .9, { fill: '#3f5d58', stroke: INK }); // tiles
  p.lines([.2, .4, .6, .8].flatMap(z => [[[3.42, z], [3.56, z]], [[4.1, z], [4.24, z]]]), { op: .9 }); for (const z of [.1, .3, .5, .7]) for (const a of [3.49, 4.17]) p.poly(ring(a, z, .035, .05, 6), { fill: '#d8c58d', stroke: INK, sw: .5 });
  const hole = trace('M3.56 .03 L3.56 .6 C3.6 .82 4.06 .82 4.1 .6 L4.1 .03 Z', 6); p.poly(hole, { fill: '#0d0708', stroke: INK, sw: 1.5 });
  const coals = []; for (let i = 0; i < 26; i++) { const a = r.range(3.6, 4.06), z = r.range(.16, .32) - Math.abs(a - 3.83) * .15; coals.push([a, z, r.range(.025, .045)]); }
  for (const [a, z, k] of coals) p.poly(ring(a, z, k, k, 6), { fill: r.pick(['#ff8b2c', '#d9481c', '#ffc04a', '#5a1a10', '#a32a14']), stroke: '#2a0d08', sw: .8 });
  for (let i = 0; i < 6; i++) { const a = 3.66 + i * .065, h = r.range(.14, .3); p.poly(trace(`M${a - .035} .28 Q${a - .05} ${.3 + h * .5} ${a + .01} ${.3 + h} Q${a + .055} ${.3 + h * .4} ${a + .035} .28 Z`), { fill: r.pick(['#ffb43a', '#ff8a2a', '#ffd76a']), op: .85 }); }
  const g = s.plane([X + .1, 0, 0], [0, 1, 0]); g.lines([.12, .19, .26].map(z => [[3.58, z], [4.08, z]]), { sw: 3 }).lines(Array.from({ length: 8 }, (_, i) => [[3.6 + i * .066, .06], [3.6 + i * .066, .28]]), { sw: 1.8 });
  // Fender.
  s.plane([X + .5, 0, 0], [0, 1, 0]).rect(3.1, .03, 1.45, .13, { fill: BRASS, stroke: INK, sw: 1.1 }).hatch(box2(3.1, .03, 1.45, .13), { angle: 90, gap: .05, op: .8 }); s.plane([X, 3.1, 0]).rect(0, .03, .5, .13, { fill: dark(BRASS, .3), stroke: INK });
  // Mirror over the shelf.
  p.panel(3.42, 1.5, 1.06, 1.12, '#b98632', { bevel: .1, sunk: true }); p.poly(trace('M3.52 1.6 L4.38 1.6 L4.38 2.42 C4.2 2.58 3.7 2.58 3.52 2.42 Z'), { fill: s.across([0, night ? '#5a4a3c' : '#b7a88c'], [.5, night ? '#8a6a44' : '#dccfae'], [1, night ? '#4a3a34' : '#a08e74']), stroke: INK, sw: 1 });
  p.hatch(box2(3.54, 1.62, .82, .8), { angle: 62, gap: .07, op: .28 }); p.poly(trace('M3.79 2.62 C3.81 2.8 4.09 2.8 4.11 2.62 Z'), { fill: '#b98632', stroke: INK });
  // Shelf and what lies on it.
  s.box([X, 3.0, 1.2], [.27, 1.66, .06], pale(WOOD, .05)); const top = 1.26, on = (y, z = top, d = .12) => [X + d, y, z];
  s.turned([[.05, 0], [.05, .02], [.015, .04], [.02, .12], [.012, .2], [.028, .22]], on(4.5), BRASS); s.turned([[.012, 0], [.012, .13]], on(4.5, top + .22), '#f0e6cc');
  s.box([X + .04, 3.7, top], [.13, .26, .05], '#241510'); s.poly(trace(`M3.72 ${top + .05} L3.72 ${top + .2} C3.74 ${top + .36} 3.92 ${top + .36} 3.94 ${top + .2} L3.94 ${top + .05} Z`).map(([a, z]) => [X + .17, a, z]), { fill: '#2c1812', stroke: INK, sw: 1.1 });
  s.poly(ring(3.83, top + .2, .075).map(([a, z]) => [X + .175, a, z]), { fill: '#f0e4c2', stroke: BRASS, sw: 1.6 }); s.plane([X + .18, 0, 0], [0, 1, 0]).hands(3.83, top + .2, .075, night ? 11 : 8, night ? 10 : 5);
  s.turned([[.04, 0], [.045, .1], [.035, .13], [.045, .15]], on(4.22), '#5b7f86', { shine: .5 }); s.turned([[.035, 0], [.04, .16], [.012, .2], [.012, .25]], on(3.45), '#4c3a1c');
  s.turned([[.05, 0], [.05, .02], [.015, .04], [.02, .12], [.012, .2], [.028, .22]], on(3.12), BRASS); s.turned([[.012, 0], [.012, .1]], on(3.12, top + .22), '#f0e6cc');
  // Letters under the jack-knife, slipper on its nail.
  const e = s.plane([X + .275, 0, 0], [0, 1, 0]); for (const [a, t] of [[3.74, .02], [3.77, -.03], [3.76, .01]]) e.poly([[a, 1.05], [a + .16, 1.05 + t], [a + .16, 1.2 + t], [a, 1.2]], { fill: '#eadfbd', stroke: INK, sw: .8 }); e.line([[3.84, 1.17], [3.87, 1.29]], { sw: 5 }).line([[3.84, 1.17], [3.87, 1.29]], { sw: 2.6, stroke: '#c9c9c4' }); e.line([[3.865, 1.27], [3.885, 1.35]], { sw: 5.5, stroke: '#4a2415' });
  const sl = p.shift(3.24, .74, .03); sl.line([[.0, .2], [0, .3]], { sw: 1 }); sl.poly(trace('M-.05 .2 L.05 .2 C.06 .06 .08 -.02 .12 -.08 C.1 -.14 .02 -.14 -.03 -.06 C-.06 .04 -.06 .12 -.05 .2 Z', 5), { fill: '#b7862f', stroke: INK, sw: 1.1 }); sl.lines([trace('M-.04 .14 C0 .1 .02 .1 .05 .14'), trace('M-.04 .02 C0 -.02 .03 -.02 .06 .02')], { stroke: '#7a1f2a', sw: 1.6 });
  // Coal scuttle, with the cigars.
  const c = [-1.86, 3.12, 0]; s.turned([[.11, 0], [.09, .04], [.15, .12], [.17, .3]], c, '#8a5a26', { shine: .45 }); s.poly(arc(c[0], c[1], .17, .17, 0, 360, 18).map(q => [...q, .3]), { fill: '#1a1210', stroke: INK }); for (const k of [-.07, 0, .06]) s.line([[c[0] + k, c[1], .27], [c[0] + k * 1.7, c[1] + .02, .42]], { sw: 5 }).line([[c[0] + k, c[1], .27], [c[0] + k * 1.7, c[1] + .02, .42]], { sw: 3, stroke: '#7a4a22' }); s.line(arc(0, 0, .17, .24, 0, 180, 10).map(([a, z]) => [c[0] + a, c[1], .3 + z]), { sw: 2.2 });
  return s.project([X + .1, 3.83, .3]);
}

function corner(s, r) {
  papers(s, [-2.62, 4.78, 0], [.36, .3, .2], r); papers(s, [-2.58, 4.8, .2], [.32, .28, .16], r); papers(s, [-2.1, 4.86, 0], [.32, .26, .3], r);
  const p = s.plane([-2.5, 4.98, .2], [.98, 0, .18], [-.18, 0, .98]); p.poly(trace('M0 0 C-.04 .2 .02 .34 .04 .44 L.07 .86 L.17 .86 L.19 .44 C.22 .34 .28 .2 .24 0 C.2 -.06 .04 -.06 0 0 Z'), { fill: '#241613', stroke: INK, sw: 1.3 }).hatch(box2(.02, 0, .18, .8), { angle: 90, gap: .03, op: .4, stroke: '#a37a52' }); for (const z of [.2, .5]) p.rect(.2, z, .03, .05, { fill: BRASS, stroke: INK, sw: .6 });
}

function sofa(s, r) {
  const c = '#8a6d35', x0 = -1.2, x1 = .42, y = 4.42, back = s.plane([0, 5.0, 0]);
  s.poly(box2(x0 - .05, y - .08, x1 - x0 + .1, .7).map(p => [...p, .002]), { fill: '#0f090b', op: .45 });
  for (const x of [x0 + .1, (x0 + x1) / 2, x1 - .1]) s.turned([[.02, 0], [.016, .03], [.035, .08], [.03, .14]], [x, y, 0], WOOD, { hatch: false });
  const m = (x0 + x1) / 2, shape = trace(`M${x0 + .04} .3 L${x0 + .04} .8 C${x0 + .1} .98 ${x0 + .4} .86 ${m - .3} 1 C${m - .1} 1.1 ${m + .1} 1.1 ${m + .3} 1 C${x1 - .4} .86 ${x1 - .1} .98 ${x1 - .04} .8 L${x1 - .04} .3 Z`, 8);
  back.poly(shape, { fill: WOOD, stroke: INK, sw: 1.4 }); const inner = shape.map(([a, b]) => [m + (a - m) * .955, b > .5 ? b - .045 : b]); back.poly(inner, { fill: c, stroke: INK, sw: 1 }).hatch(inner, { angle: 60, gap: .035, op: .35 });
  for (let q = 0; q < 3; q++) for (let i = 0; i < 9 - q % 2; i++) { const a = x0 + .2 + (i + (q % 2) / 2) * .155, b = .55 + q * .14; if (b > .8 && (i < 2 || i > 6)) continue; back.poly(ring(a, b, .012, .012, 6), { fill: '#d8b26a', stroke: INK, sw: .7 }); back.lines([[[a, b], [a + .07, b + .12]], [[a, b], [a - .07, b + .12]]], { sw: .8, op: .55 }); }
  s.extrude(trace('M0 .14 L.6 .14 L.6 .4 L0 .4 Z'), [x0 + .1, y, 0], x1 - x0 - .2, c, { light: [0, -.55, .8] }); s.box([x0 + .06, y - .01, .13], [x1 - x0 - .12, .02, .06], WOOD);
  for (let i = 0; i < 3; i++) s.extrude(trace('M.02 .38 L.56 .38 L.56 .5 C.4 .54 .2 .54 .06 .51 C-.03 .49 -.03 .4 .02 .38 Z', 5), [x0 + .13 + i * .455, y, 0], .45, c, { light: [0, -.5, .85] });
  for (const x of [x0 + .16, x1 + .02]) s.extrude(trace('M0 .14 L.16 .14 L.16 .52 C.22 .6 .2 .74 .08 .74 C-.04 .74 -.06 .6 0 .52 Z', 6), [x, y - .02, 0], .58, c, { yaw: 90, light: [0, -.4, .9], cap: f => f.lines([ring(.08, .64, .06, .06, 12), ring(.08, .64, .03, .03, 10)], { sw: 1 }) });
  // A cushion, and the newspapers of the week.
  const k = s.plane([-.98, 4.8, .5], [1, 0, .15], [-.1, .25, 1]); k.poly(trace('M0 0 C.12 .03 .24 .03 .36 0 C.34 .1 .34 .2 .36 .3 C.24 .27 .12 .27 0 .3 C.02 .2 .02 .1 0 0 Z'), { fill: '#7a1f2a', stroke: INK, sw: 1.1 }).paper(box2(.03, .03, .3, .24), [ring(.5, .5, .25, .25, 6)], { size: .075, stroke: '#d8b26a', sw: .8, op: .9 });
  for (let i = 0; i < 3; i++) s.poly([[.02 + i * .05, 4.55], [.3 + i * .03, 4.5 + i * .04], [.33, 4.78], [.05, 4.82]].map(q => [...q, .53 + i * .008]), { fill: '#e2d6b4', stroke: INK, sw: .8 });
}

function stool(s, r) { s.box([.56, 4.66, 0], [.4, .32, .34], WOOD, { faces: { front: (f, w, h) => f.panel(.05, .05, w - .1, h - .1, WOOD) } }); papers(s, [.58, 4.68, .34], [.36, .28, .1], r, false); papers(s, [.6, 4.7, .44], [.32, .26, .12], r); }

function carpet(s, r) {
  const f = s.floor(.006), x = -1.95, y = 2.05, w = 3.55, d = 2.1, red = '#8c2a2a', blue = '#22365e', gold = '#c79a4a';
  const fr = []; for (let i = 0; i < 90; i++) { const a = x + i * w / 89; fr.push([[a, y], [a, y - .07]], [[a, y + d], [a, y + d + .05]]); } f.lines(fr, { stroke: '#d9c594', sw: 1.6 });
  f.rect(x, y, w, d, { fill: blue, stroke: INK, sw: 1.2 }).rect(x + .07, y + .07, w - .14, d - .14, { fill: gold, stroke: INK, sw: .7 }).rect(x + .1, y + .1, w - .2, d - .2, { fill: red, stroke: INK, sw: .7 }).rect(x + .34, y + .34, w - .68, d - .68, { fill: gold, stroke: INK, sw: .7 }).rect(x + .37, y + .37, w - .74, d - .74, { fill: blue, stroke: INK, sw: .7 });
  const star = (cx, cy, k) => [ring(cx, cy, k, k, 8), ring(cx, cy, k * .5, k * .5, 8)], border = [];
  for (let a = x + .22; a < x + w - .1; a += .24) border.push(...star(a, y + .22, .08), ...star(a, y + d - .22, .08)); for (let b = y + .46; b < y + d - .3; b += .24) border.push(...star(x + .22, b, .08), ...star(x + w - .22, b, .08));
  f.polys(border, { fill: blue, stroke: gold, sw: .9, 'fill-rule': 'evenodd' });
  const cx = x + w / 2, cy = y + d / 2; f.paper(box2(x + .42, y + .42, w - .84, d - .84), [trace('M.5 .2 L.7 .5 L.5 .8 L.3 .5 Z'), ring(.5, .5, .09, .09, 6)], { size: .2, fill: red, stroke: gold, sw: .6 });
  const lozenge = k => [[cx - 1.05 * k, cy], [cx - .5 * k, cy + .32 * k], [cx, cy + .6 * k], [cx + .5 * k, cy + .32 * k], [cx + 1.05 * k, cy], [cx + .5 * k, cy - .32 * k], [cx, cy - .6 * k], [cx - .5 * k, cy - .32 * k]];
  f.poly(lozenge(1), { fill: gold, stroke: INK, sw: .8 }).poly(lozenge(.93), { fill: red, stroke: INK, sw: .7 }).poly(lozenge(.55), { fill: blue, stroke: gold, sw: 1.4 }).poly(lozenge(.25), { fill: gold, stroke: INK, sw: .7 });
  const petals = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; petals.push(ring(cx + Math.cos(a) * .72, cy + Math.sin(a) * .4, .05, .035, 7)); } f.polys(petals, { fill: gold, stroke: INK, sw: .6 });
  f.hatch(box2(x, y, w, d), { angle: 0, gap: .05, op: .22, jitter: .3 });
}

function chemistry(s, r) {
  const c = '#b98e55', x = 1.98, y = 4.05, w = .84, d = .92, z = .78;
  s.poly(box2(x - .06, y - .05, w + .1, d + .05).map(p => [...p, .002]), { fill: '#0f090b', op: .4 });
  papers(s, [x + .12, y + .3, 0], [.36, .4, .3], r); s.turned([[.1, 0], [.11, .02], [.11, .3], [.035, .36], [.035, .42]], [x + .64, y + .3, 0], '#3c5a3c', { shine: .5 });
  for (const [a, b] of [[x + .04, y + d - .06], [x + w - .06, y + d - .06], [x + .04, y + .04], [x + w - .06, y + .04]]) s.box([a - .03, b - .03, 0], [.06, .06, z - .04], c, { line: .9 });
  s.box([x + .03, y + .03, z - .14], [w - .06, d - .06, .12], c); s.box([x - .03, y - .03, z - .03], [w + .06, d + .06, .035], c);
  const t = s.floor(z + .006); t.lines([.2, .4, .6].map(k => [[x + w * k, y - .03], [x + w * k, y + d + .03]]), { op: .6 });
  for (let i = 0; i < 9; i++) { const a = x + r.range(.1, w - .1), b = y + r.range(.05, .6), k = r.range(.03, .09); t.poly(ring(a, b, k, k, 11).map(([u, v]) => [u + r.range(-.02, .02), v + r.range(-.02, .02)]), { fill: r.pick(['#3a2418', '#6d4320', '#54603a', '#2a1a18']), op: .75 }); }
  const on = (a, b) => [x + a, y + b, z + .005];
  for (const [a, b, h, col] of [[.16, .84, .3, '#2f5a4a'], [.3, .86, .24, '#8a2f2a'], [.42, .84, .33, '#c7962e'], [.55, .86, .22, '#27426f'], [.68, .84, .28, '#5b3a6a'], [.78, .8, .2, '#7a7f5a']]) s.turned([[.045, 0], [.05, .02], [.05, h * .62], [.018, h * .76], [.018, h * .92], [.026, h]], on(a, b), col, { shine: .55 });
  // Retort on its stand over a burner.
  const q = s.plane([x, y + .5, z]); q.lines([[[.2, 0], [.2, .5]], [[.2, .26], [.36, .26]]], { sw: 3 }); q.rect(.12, 0, .16, .02, { fill: INK });
  q.poly(trace('M.36 .24 C.27 .28 .28 .42 .4 .42 C.44 .42 .47 .4 .52 .36 L.76 .24 L.75 .21 L.5 .31 C.47 .25 .42 .22 .36 .24 Z', 6), { fill: '#c9dccf', stroke: INK, sw: 1.2, fo: .8 }).poly(trace('M.31 .3 C.35 .31 .42 .29 .47 .31 C.46 .25 .4 .23 .36 .24 C.33 .25 .31 .27 .31 .3 Z', 5), { fill: '#7fae3a', stroke: INK, sw: .7 }).line(trace('M.36 .39 C.33 .38 .32 .35 .32 .32'), { stroke: '#ffffff', sw: 2, op: .8 });
  s.turned([[.045, 0], [.045, .015], [.012, .03], [.012, .13]], on(.38, .48), BRASS); q.poly(trace('M.365 .13 Q.35 .18 .38 .22 Q.41 .18 .395 .13 Z'), { fill: '#7fb2e8', stroke: '#2f5fa8', sw: .7 });
  // Tubes and microscope.
  const m = s.plane([x + .02, y + .16, z]); for (let i = 0; i < 5; i++) { m.rect(.05 + i * .055, .03, .026, .17, { fill: ['#b9d2c8', '#8a2f2a', '#c7962e', '#b9d2c8', '#4f7f9a'][i], stroke: INK, sw: .8 }); } m.rect(.02, .1, .31, .03, { fill: WOOD, stroke: INK, sw: .9 }).rect(.02, 0, .31, .03, { fill: WOOD, stroke: INK, sw: .9 });
  const u = s.plane([x + .52, y + .22, z]); u.poly(trace('M0 0 L.22 0 L.2 .03 L.02 .03 Z'), { fill: '#1d1512', stroke: INK }).line(trace('M.17 .02 C.24 .12 .22 .22 .14 .25'), { sw: 7 }).line(trace('M.17 .02 C.24 .12 .22 .22 .14 .25'), { sw: 4, stroke: BRASS }).poly([[.04, .09], [.085, .075], [.18, .34], [.135, .355]], { fill: BRASS, stroke: INK, sw: 1.2 }).rect(.0, .06, .13, .018, { fill: '#1d1512' });
}

function oilLamp(s, at, lit) {
  s.turned([[.075, 0], [.08, .015], [.03, .04], [.022, .1], [.05, .14], [.075, .19], [.06, .24], [.025, .26], [.04, .275]], at, BRASS, { shine: .5 });
  s.turned(trace('M.03 .275 C.05 .31 .05 .34 .03 .38 L.024 .56', 5), at, '#e8efe6', { fill: lit ? '#fff2c4' : '#dfe8df', hatch: false });
  s.turned(trace('M.15 .33 C.15 .42 .1 .47 .055 .5', 5), at, '#3f7a55', { shine: .45, fill: lit ? s.down([0, '#5fa06a'], [1, '#e9f0a0']) : undefined });
}
