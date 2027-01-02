// Room 8. Seen from the closet door, looking south: right is west.
import { sitters, standing } from './cast.mjs';
import { INK, Scene, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';
import { NOW, at as hours, hue } from './light.mjs';
import { beside, watch } from './spots.mjs';
import { BRASS, HALL, PALMETTE, ROOM, WOOD, armchair, beyond, boards, books, ceiling, cornice, gas, papers, picture, sofa } from './house-221b.mjs';

const W = 2.9, D = 5.2, H = 3.3, WINDOWS = [-2.36, 1.16], WW = 1.2, SILL = .72, WH = 2.12;
/** The way the sun comes in: we look south, and the east is on our left. In the afternoon it has gone round to the other side. */
const beam = () => hours({ morning: [.36, -.95, -.74], afternoon: [-.15, -.96, -.68] });

export function sittingRoom(light) {
  const s = watch(new Scene({ camera: { at: [0, 0, 1.55], f: 700, hy: 326 }, seed: 8 })), night = light === 'night', r = s.random;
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
  if (NOW.key === 'afternoon') sunlight(s, back); // It comes as far as the hearth, and what stands there is before it.
  corner(s, r);
  const fire = fireplace(s, r, night, () => { if (NOW.key === 'afternoon') sunlight(s, back, .03); }); if (night) glow.push(gas(s, s.plane([-2.55, 0, 0], [0, 1, 0]), 3.16, 1.86, .24, true)); else gas(s, s.plane([-2.55, 0, 0], [0, 1, 0]), 3.16, 1.86, .24);
  couch(s);
  stool(s, r);
  bookcase(s, r);
  if (NOW.key === 'morning') sunlight(s, back);
  chemistry(s, r);

  // Pedestal table: the lamp stands on it while it is in the room.
  const T = [-.02, 3.86]; s.poly(ring(T[0], T[1], .36, .3).map(p => [...p, .002]), { fill: '#100a0c', op: .4 });
  const foot = a => { const c = Math.cos(a / 57.3), q = Math.sin(a / 57.3), shape = trace('M.02 .3 C.13 .28 .15 .1 .27 .045 C.29 .03 .29 .01 .27 0 L.21 0 C.17 .06 .12 .17 .02 .2 Z', 6); s.loft([-.017, .017].map(w => shape.map(([d, z]) => [T[0] + c * d - q * w, T[1] + q * d + c * w, z])), WOOD); };
  foot(85); s.turned([[.03, 0], [.05, .03], [.05, .14], [.03, .18], [.055, .26], [.03, .38], [.04, .48], [.09, .5]], [T[0], T[1], .16], WOOD); foot(200); foot(320);
  s.loft([.655, .69].map(z => ring(T[0], T[1], .36, .36, 36).map(p => [...p, z])), WOOD, { gap: 9 }); s.floor(.691).hatch(ring(...T, .33), { angle: 12, gap: .045, op: .35 });

  for (const [id, at, yaw, color] of [[23, [-1.42, 3.98], 34, '#6d1f2b'], [24, [1.12, 3.5], -44, '#3f5a3a']]) {
    let over; s.group({ 'data-object': id }, () => { over = armchair(s, at, yaw, color, { sitter: (part, frame) => sitters(s, id, at, yaw < 0, part, frame) }); }); over();
  }
  const lamp = [T[0], T[1], .69];
  s.group({ 'data-object': 22 }, () => oilLamp(s, lamp, night));

  // Where he goes to look at each thing: he stands before them all, on the carpet.
  beside(s, 21, [2.3, 3.1], 1, [0, 2.12]); beside(s, 22, [-.6, 3.62], 1, [.69, 1.2]); beside(s, 22, [.62, 3.3], -1, [.69, 1.2], .5); beside(s, 23, [-.52, 3.4], -1, [0, 1.1]); beside(s, 24, [.32, 3.05], 1, [0, 1.1]); beside(s, 24, [1.98, 3.1], -1, [0, 1.1], .3);
  standing(s, 'home', { holmes: [-.62, 3.2], watson: [.42, 3.15, true], lestrade: [1.44, 2.95, true], tricia: [1.95, 2.9, true] });

  // Light.
  if (NOW.key === 'evening') {
    // The last of the day is still at the windows, and the lamps are already lit.
    const panes = WINDOWS.map(x => back.screen(x + WW / 2, SILL + WH / 2));
    s.light('#6a587c', () => {
      for (const p of panes) { s.pool(p, 320, 420, '#ffd2a2', 1, { hold: .28 }); s.pool([p[0], p[1] + 210], 520, 330, '#c98a72', .5); }
      s.pool(fire, 620, 410, '#ff9a4a', 1); s.pool(glow[0], 740, 500, '#ffd58a', 1); s.pool([glow[0][0], glow[0][1] + 40], 1500, 700, '#c98f5a', .5);
      s.group({ 'data-object': 22 }, () => s.pool(s.project([T[0], T[1], 1.05]), 500, 350, '#ffd890', .9));
    });
    for (const p of panes) s.pool([p[0], p[1] + 20], 190, 250, '#ff9a5c', .2); s.pool(fire, 190, 130, '#ff7a2a', .55); s.pool(glow[0], 90, 90, '#ffe7a8', .85);
    s.group({ 'data-object': 22 }, () => s.pool(s.project([T[0], T[1], 1.08]), 110, 100, '#ffe09a', .7));
  } else if (NOW.key === 'dawn') {
    // The first rays go along the street, and only a little of them comes in: a pale light round the windows, and the fire.
    const panes = WINDOWS.map(x => back.screen(x + WW / 2, SILL + WH / 2));
    s.light('#75769c', () => {
      for (const p of panes) { s.pool(p, 330, 330, '#ffe2d6', 1); s.pool([p[0] + 40, p[1] + 260], 620, 380, '#dbb9bd', .75); } s.pool([800, 60], 1000, 260, '#b7a4b6', .5); s.pool(fire, 420, 280, '#ff9a4a', .85);
    });
    for (const p of panes) { const [x, y] = p, w = 108, h = 150; s.poly2([[x - w, y - h], [x + w, y - h], [x + w + 190, y + 330], [x - w + 40, y + 330]], { fill: s.down([.1, '#ffdccd', .34], [.5, '#ffd0c0', .13], [.9, '#ffd0c0', 0]), filter: s.soft(18), style: 'mix-blend-mode:screen' }); }
    s.pool(fire, 150, 100, '#ff7a2a', .5);
  } else if (night) {
    s.light('#3a4576', () => {
      s.pool(fire, 640, 420, '#ff9a4a', 1); s.pool(glow[0], 760, 520, '#ffd58a', 1); s.pool([glow[0][0], glow[0][1] + 40], 1500, 700, '#c98f5a', .55);
      s.group({ 'data-object': 22 }, () => s.pool(s.project([T[0], T[1], 1.05]), 520, 360, '#ffd890', .95));
    });
    s.pool(fire, 190, 130, '#ff7a2a', .55); s.pool(glow[0], 90, 90, '#ffe7a8', .9);
    s.group({ 'data-object': 22 }, () => s.pool(s.project([T[0], T[1], 1.08]), 110, 100, '#ffe09a', .75));
  } else {
    const beams = [];
    for (const x of WINDOWS) { const w = box2(x + .24, SILL + .1, WW - .48, WH - .2); beams.push([...[3, 2].map(i => back.screen(...w[i])), ...[2, 1, 0].map(i => s.project(landing_(back.at(...w[i])))), back.screen(...w[0])]); }
    s.light(hours({ morning: '#b7a3ab', afternoon: '#b39a94' }), () => {
      s.pool([350, 300], 700, 520, '#ffe6b8', .7); s.pool([1230, 300], 760, 560, '#ffe6b8', .7); s.pool([820, 640], 1000, 380, '#ffe0b0', .55); s.pool(fire, 260, 170, '#ff9a4a', .5);
    });
    for (const b of beams) s.poly2(b, { fill: s.down([0, '#fff0c0', .4], [.5, '#ffe3a0', .17], [1, '#ffe3a0', .02]), filter: s.soft(9), style: 'mix-blend-mode:screen' });
    const dust = []; for (let i = 0; i < 90; i++) dust.push(`M${Math.round(r.range(420, 1500))} ${Math.round(r.range(180, 620))}h.01`);
    s.path(dust.join(''), { stroke: '#fff6d8', sw: 2.2, cap: 'round', op: .5 }); s.pool(fire, 90, 60, '#ff8a3a', .5);
  }
  return s.svg('Your room, 221B Baker Street');
}

/** Where a sunbeam leaving a point of the window ends: on the floor or on the west wall. */
function landing_(p, floor = 0) { const B = beam(), t = Math.min((p[2] - floor) / -B[2], B[0] > 0 ? (W - p[0]) / B[0] : Infinity); return p.map((v, i) => v + B[i] * t); }
/** The panes drawn by the sun, under the furniture that stands in front of them. */
function sunlight(s, back, hearth = 0) {
  const list = [], onDoor = [], cells = 5, gone = beam()[0] < 0 && (([x, y]) => hearth ? x > -2.05 || x < -2.45 || y < 3.1 || y > 4.55 : x < -2.05 && y > 3.1 && y < 4.55 || x < (y > 2.95 ? -2.45 : -2.56)); // The hearth is a step higher than the floor; behind it is the wall.
  for (const x of WINDOWS) for (let c = 0; c < 3; c++) for (let q = 0; q < 4; q++) for (let i = 0; i < cells; i++) for (let j = 0; j < cells; j++)
    { const piece = box2(x + .05 + c * .385 + i * .33 / cells, SILL + .07 + q * .52 + j * .44 / cells, .335 / cells, .445 / cells).map(p => landing_(back.at(...p), hearth)); if (gone && piece.some(gone)) continue; (piece.some(q => q[0] > W - .01 && q[2] < 2.12 && q[1] > D - 2.46 && q[1] < D - 1.62) ? onDoor : list).push(piece); }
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
  const p = s.plane([0, 17, -4]), sky = s.down(...hours({ dawn: [[0, '#b9b9d2'], [.6, '#f2cfc4'], [1, '#fbe3d0']], morning: [[0, '#d9d2b4'], [.6, '#f4e2ae'], [1, '#f7e9c4']], afternoon: [[0, '#a9c2c6'], [.6, '#efe2b6'], [1, '#fbeac0']], evening: [[0, '#8a7ba8'], [.5, '#e79a7c'], [1, '#ffc98a']], night: [[0, '#16245c'], [1, '#4a5fae']] }));
  s.raw(`<rect width="${s.width}" height="${s.height}" fill="${sky}"/>`);
  const wall = hue('#cdb487', '#26336a'), ink = hue('#8d7650', '#111a44'), pane = hue('#a8946c', '#1a2554');
  for (let i = -5; i < 6; i++) {
    const x = i * 3.4, h = 10.2 + (i * 7 % 3) * .5; p.rect(x, 0, 3.4, h, { fill: mix(wall, ink, (i & 1) * .12), stroke: ink, sw: 1 });
    p.lines([[[x, h - .5], [x + 3.4, h - .5]], [[x, h - .3], [x + 3.4, h - .3]]], { stroke: ink });
    p.rect(x + .4, h, 1.1, 1.3, { fill: wall, stroke: ink }); for (const k of [.5, .8, 1.1]) p.rect(x + k, h + 1.3, .2, .4, { fill: ink });
    for (const fz of [2.6, 5.4, 7.7]) for (const fx of [.55, 2]) { const lit = night && (i * 5 + fz * 3 + fx) % 7 < 1.2; p.rect(x + fx, fz, .95, fz < 4 ? 2 : 1.6, { fill: lit ? '#f2b95a' : pane, stroke: ink }); p.lines([[[x + fx + .47, fz], [x + fx + .47, fz + 1.7]], [[x + fx, fz + .85], [x + fx + .95, fz + .85]]], { stroke: ink }); }
  }
  s.raw(`<rect width="${s.width}" height="${s.height}" fill="${s.down(...hours({ dawn: [[0, '#f6dcd6', .15], [.45, '#f6dcd6', .5], [1, '#fdeee6', .75]], evening: [[0, '#ffa066', .2], [.45, '#ff9c60', .5], [1, '#ffc486', .65]], morning: [[0, '#fdf0cc', .1], [.45, '#fdf0cc', .5], [1, '#fff6de', .7]], night: [[0, '#4a5fae', .1], [.45, '#6f86d0', .35], [1, '#8fa2e0', .7]] }))}"/>`);
}

function sash(p, x, night) {
  const c = hue('#efe2bf', '#cbbf9e'), f = .09, bar = .022;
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
    // The tie: a band around the gathered cloth, held by a rosette on the wall, its tassel hanging from it.
    q.poly(trace('M-.03 1.45 C.02 1.39 .08 1.37 .135 1.39 L.135 1.345 C.08 1.32 .01 1.34 -.03 1.41 Z', 8).map(([a, b]) => [X(a), b]), { fill: BRASS, stroke: INK, sw: 1 }); q.poly(ring(X(-.03), 1.43, .03, .03, 14), { fill: BRASS, stroke: INK, sw: 1 }).poly(ring(X(-.03), 1.43, .013, .013, 10), { stroke: INK, sw: .8 });
    q.line([[X(.05), 1.335], [X(.055), 1.17]], { sw: 4 }).line([[X(.05), 1.335], [X(.055), 1.17]], { stroke: BRASS, sw: 2.4 }).poly([[X(.04), 1.17], [X(.07), 1.17], [X(.08), 1.05], [X(.03), 1.05]], { fill: BRASS, stroke: INK, sw: .8 });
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
  sheet(.16, 1.86, .56, .62, '#dccb9a', (q, w, h) => { q.line(trace('M.005 .2 C.12 .28 .2 .12 .3 .2 C.4 .28 .44 .1 .553 .16'), { sw: 4, stroke: '#4d6f8a', cap: 'butt' }); q.hatch(box2(.02, .3, w - .04, h - .34), { angle: 20, gap: .035, op: .5 }); q.hatch(box2(.02, .3, w - .04, h - .34), { angle: 100, gap: .05, op: .5 }); q.lines([[[.05, .05], [.5, .1]], [[.1, .02], [.2, .2]]]); q.poly(ring(.24, .42, .02), { fill: '#a3262b' }); });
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

function fireplace(s, r, night, onHearth) {
  const X = -2.55, y0 = 2.95, y1 = 4.72, p = s.plane([X, 0, 0], [0, 1, 0]), end = s.plane([-W, y0, 0]);
  // Breast.
  end.rect(0, .9, .35, H - 1.12, { fill: dark(ROOM.paper, .1), stroke: INK }); end.paper(box2(0, 1.02, .35, H - 1.3), PALMETTE, { size: .34, half: false, fill: ROOM.ink, stroke: dark(ROOM.ink, .4), sw: .5 }).hatch(box2(0, .95, .35, H - 1.2), { angle: 90, gap: .035, op: .4 }); end.rect(0, 0, .35, .95, { fill: ROOM.dado, stroke: INK });
  p.rect(y0, .9, y1 - y0, H - .9, { fill: dark(ROOM.paper, .08), stroke: INK, sw: 1.1 }); p.paper(box2(y0, .95, y1 - y0, H - 1.2), PALMETTE, { size: .34, fill: ROOM.ink, stroke: dark(ROOM.ink, .4), sw: .5 }); p.hatch(box2(y0, .95, y1 - y0, H - 1.2), { angle: 90, gap: .06, op: .25 });
  cornice(p, y0, y1 - y0, H); cornice(end, 0, .35, H);
  // Hearth stone, surround, fire.
  s.floor(.03).rect(X, 3.1, .5, 1.45, { fill: '#6c6a66', stroke: INK, sw: 1.2 }).hatch(box2(X, 3.1, .5, 1.45), { angle: 90, gap: .06, op: .4 });
  onHearth();
  // The surround stands a hand's breadth in front of the breast; its end can be seen.
  const T = X + .09, m = s.plane([T, 0, 0], [0, 1, 0]); s.plane([X, 3.08, 0]).rect(0, 0, .09, 1.2, { fill: dark(WOOD, .3), stroke: INK, sw: 1.1 }).hatch(box2(0, 0, .09, 1.2), { angle: 90, gap: .02, op: .4 });
  m.rect(3.08, 0, 1.5, 1.2, { fill: WOOD, stroke: INK, sw: 1.2 }); m.panel(3.14, .1, .24, .84, WOOD); m.panel(4.28, .1, .24, .84, WOOD); m.panel(3.44, .98, .78, .16, WOOD);
  m.rect(3.42, .03, .82, .9, { fill: '#3f5d58', stroke: INK }); // tiles
  m.lines([.2, .4, .6, .8].flatMap(z => [[[3.42, z], [3.56, z]], [[4.1, z], [4.24, z]]]), { op: .9 }); for (const z of [.1, .3, .5, .7]) for (const a of [3.49, 4.17]) m.poly(ring(a, z, .035, .05, 6), { fill: '#d8c58d', stroke: INK, sw: .5 });
  const hole = trace('M3.56 .03 L3.56 .6 C3.6 .82 4.06 .82 4.1 .6 L4.1 .03 Z', 14); m.poly(hole, { fill: '#0d0708', stroke: INK, sw: 1.5 });
  // The fire burns in an iron basket on four feet: flames behind, coals heaped inside, bars in front.
  const F = T + .03, bars = s.plane([F, 0, 0], [0, 1, 0]), bed = s.plane([T - .03, 0, 0], [0, 1, 0]), heap = s.plane([T - .05, 0, 0], [0, 1, 0]), [g0, g1] = [3.63, 4.03], mid = (g0 + g1) / 2, crest = a => .345 - ((a - mid) / .2) ** 2 * .07;
  s.clip2(hole.map(q => m.screen(...q)), () => {
    s.poly([[X - .1, g1, .12], [F, g1, .12], [F, g1, .29], [X - .1, g1, .29]], { fill: '#2a1712', stroke: INK });
    for (let i = 0; i < 6; i++) { const a = mid + (i - 2.5) * .052, h = r.range(.16, .32) - Math.abs(i - 2.5) * .03, z = crest(a) - .05; heap.poly(trace(`M${a - .035} ${z} Q${a - .055} ${z + h * .45} ${a + .01} ${z + h + .05} Q${a + .06} ${z + h * .4} ${a + .035} ${z} Z`, 9), { fill: r.pick(['#ffb43a', '#ff8a2a', '#ffd76a']), op: .85 }); }
    const top = Array.from({ length: 13 }, (_, i) => g0 + .01 + i * (g1 - g0 - .02) / 12); bed.poly([...top.map(a => [a, crest(a)]), [g1 - .01, .12], [g0 + .01, .12]], { fill: '#5a1a10', stroke: '#2a0d08', sw: 1 });
    for (let z = .3, n = 0; z > .12; z -= .045, n++) for (let a = g0 + .04 + (n % 2) * .028; a < g1 - .02; a += .056) if (z < crest(a) - .01) { const k = r.range(.026, .034); bed.poly(ring(a + r.range(-.006, .006), z, k, k * .85, 7), { fill: r.pick(n < 2 ? ['#ff8b2c', '#ffc04a', '#f0642a'] : ['#d9481c', '#a32a14', '#ff8b2c', '#5a1a10']), stroke: '#2a0d08', sw: .8 }); }
    s.poly([[X - .1, g0, .12], [F, g0, .12], [F, g0, .29], [X - .1, g0, .29]], { fill: '#1a0f0c', stroke: INK });
  });
  bars.lines([.12, .175, .23, .285].map(z => [[g0, z], [g1, z]]), { sw: 3 }); for (const y of [g1, g0]) { bars.line([[y, .03], [y, .32]], { sw: 4.4 }); s.poly2(ring(...bars.screen(y, .335), 4, 4, 14), { fill: BRASS, stroke: INK, sw: .8 }); }
  // Fender: a brass kerb on three sides of the hearth.
  s.box([X + .09, 4.52, .03], [.41, .03, .13], BRASS, { hatch: false }); s.box([X + .47, 3.1, .03], [.03, 1.45, .13], BRASS, { hatch: false, faces: { right: (f, w, h) => f.hatch(box2(0, .02, w, h - .04), { angle: 90, gap: .05, op: .8, jitter: 0 }) } }); s.box([X + .09, 3.1, .03], [.41, .03, .13], BRASS, { hatch: false });
  // Mirror over the shelf.
  p.panel(3.42, 1.5, 1.06, 1.12, '#b98632', { bevel: .1, sunk: true }); p.poly(trace('M3.52 1.6 L4.38 1.6 L4.38 2.42 C4.2 2.58 3.7 2.58 3.52 2.42 Z'), { fill: s.across([0, hue('#b7a88c', '#5a4a3c')], [.5, hue('#dccfae', '#8a6a44')], [1, hue('#a08e74', '#4a3a34')]), stroke: INK, sw: 1 });
  p.hatch(box2(3.54, 1.62, .82, .8), { angle: 62, gap: .07, op: .28 }); p.poly(trace('M3.79 2.62 C3.81 2.8 4.09 2.8 4.11 2.62 Z'), { fill: '#b98632', stroke: INK });
  // Shelf and what lies on it.
  s.box([X, 3.0, 1.2], [.27, 1.66, .06], pale(WOOD, .05)); const top = 1.26, on = (y, z = top, d = .12) => [X + d, y, z];
  s.turned([[.05, 0], [.05, .02], [.015, .04], [.02, .12], [.012, .2], [.028, .22]], on(4.5), BRASS); s.turned([[.012, 0], [.012, .13]], on(4.5, top + .22), '#f0e6cc');
  s.box([X + .03, 3.69, top], [.16, .28, .035], '#241510'); s.loft([X + .05, X + .16].map(x => trace(`M3.72 ${top + .035} L3.72 ${top + .2} C3.74 ${top + .35} 3.92 ${top + .35} 3.94 ${top + .2} L3.94 ${top + .035} Z`, 10).map(([a, z]) => [x, a, z])), '#2c1812', { gap: 9 });
  s.poly(ring(3.83, top + .19, .075).map(([a, z]) => [X + .162, a, z]), { fill: '#f0e4c2', stroke: BRASS, sw: 1.6 }); s.plane([X + .165, 0, 0], [0, 1, 0]).hands(3.83, top + .19, .075, night ? 11 : 8, night ? 10 : 5);
  s.turned([[.04, 0], [.045, .1], [.035, .13], [.045, .15]], on(4.22), '#5b7f86', { shine: .5 }); s.turned([[.035, 0], [.04, .16], [.012, .2], [.012, .25]], on(3.45), '#4c3a1c');
  s.turned([[.05, 0], [.05, .02], [.015, .04], [.02, .12], [.012, .2], [.028, .22]], on(3.12), BRASS); s.turned([[.012, 0], [.012, .1]], on(3.12, top + .22), '#f0e6cc');
  // Letters under the jack-knife, slipper on its nail.
  const e = s.plane([X + .273, 0, 0], [0, 1, 0]); for (const [a, t] of [[3.74, .02], [3.77, -.03], [3.76, .01]]) e.poly([[a, 1.09], [a + .16, 1.09 + t], [a + .16, 1.245 + t], [a, 1.245]], { fill: '#eadfbd', stroke: INK, sw: .8 });
  // The knife goes through them into the edge of the shelf.
  const blade = [[X + .27, 3.845, 1.232], [X + .33, 3.86, 1.275]], haft = [blade[1], [X + .42, 3.882, 1.34]]; s.line(blade, { sw: 5 }).line(blade, { sw: 2.8, stroke: '#c9c9c4' }).line(haft, { sw: 8 }).line(haft, { sw: 5.4, stroke: '#4a2415' });
  const sl = m.shift(3.26, .74, .02); sl.poly(ring(0, .3, .01, .01, 8), { fill: INK }).line([[-.03, .2], [0, .3], [.03, .2]], { sw: 1 }); sl.poly(trace('M-.05 .2 L.05 .2 C.06 .06 .08 -.02 .12 -.08 C.1 -.14 .02 -.14 -.03 -.06 C-.06 .04 -.06 .12 -.05 .2 Z', 8), { fill: '#b7862f', stroke: INK, sw: 1.1 }); sl.lines([trace('M-.04 .14 C0 .1 .02 .1 .05 .14'), trace('M-.04 .02 C0 -.02 .03 -.02 .06 .02')], { stroke: '#7a1f2a', sw: 1.6 });
  // Coal scuttle, with the cigars.
  const c = [-1.8, 2.86, 0]; s.turned([[.11, 0], [.09, .04], [.15, .12], [.17, .3]], c, '#8a5a26', { shine: .45 }); s.poly(arc(c[0], c[1], .17, .17, 0, 360, 18).map(q => [...q, .3]), { fill: '#1a1210', stroke: INK }); // The cigars stand in the coal: the near lip hides their feet.
  const lip = arc(c[0], c[1], .17, .17, 180, 360, 14).map(q => s.project([...q, .3])), [from, to] = [lip[0], lip.at(-1)]; s.clip2([...lip, [to[0] + 30, 0], [from[0] - 30, 0]], () => { for (const k of [-.07, 0, .06]) { const cigar = [[c[0] + k * .5, c[1] - .02, .08], [c[0] + k * 1.7, c[1] + .02, .42]]; s.line(cigar, { sw: 5 }).line(cigar, { sw: 3, stroke: '#7a4a22' }); } });
  s.line(arc(0, 0, .17, .24, 0, 180, 10).map(([a, z]) => [c[0] + a, c[1], .3 + z]), { sw: 2.2 });
  return s.project([X + .1, 3.83, .3]);
}

function corner(s, r) {
  const base = [-2.62, 4.93, 0], up = [.02, .19, .98], out = trace('M0 0 C-.03 .18 .02 .32 .045 .42 L.07 .82 C.08 .86 .16 .86 .17 .82 L.195 .42 C.22 .32 .27 .18 .24 0 C.21 -.03 .03 -.03 0 0 Z', 6), lean = (d, k = 1) => out.map(([a, z]) => [base[0] + .12 + (a - .12) * k, base[1] + up[1] * z + d, .03 + up[2] * z]);
  s.loft([lean(0, .96), lean(.015), lean(.1)], '#33201a', { crease: .4 });
  const lid = s.plane([base[0], base[1] - .003, .03], [1, 0, 0], up); for (const z of [.2, .52]) lid.rect(.2, z, .035, .045, { fill: BRASS, stroke: INK, sw: .6 }); lid.line(trace('M.1 .33 C.09 .37 .15 .37 .14 .33'), { sw: 4 }).line(trace('M.1 .33 C.09 .37 .15 .37 .14 .33'), { sw: 2.2, stroke: '#7a4a2a' });
  papers(s, [-2.3, 4.72, 0], [.34, .28, .2], r); papers(s, [-2.28, 4.74, .2], [.3, .24, .13], r); papers(s, [-1.92, 4.8, 0], [.32, .26, .24], r);
}

function couch(s) {
  sofa(s, [-.39, 4.42], '#8a6d35');
  // A cushion, and the newspapers of the week.
  const k = s.plane([-.99, 4.82, .5], [1, 0, .15], [-.1, .25, 1]); k.poly(trace('M0 0 C.12 .03 .24 .03 .36 0 C.34 .1 .34 .2 .36 .3 C.24 .27 .12 .27 0 .3 C.02 .2 .02 .1 0 0 Z'), { fill: '#7a1f2a', stroke: INK, sw: 1.1 }).paper(box2(.03, .03, .3, .24), [ring(.5, .5, .25, .25, 6)], { size: .075, stroke: '#d8b26a', sw: .8, op: .9 });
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
  // From the back to the front: the far legs, what stands under the table, the near legs.
  const legs = b => { for (const a of [x + .04, x + w - .06]) s.box([a - .03, b - .03, 0], [.06, .06, z - .04], c, { line: .9 }); };
  legs(y + d - .06);
  papers(s, [x + .12, y + .3, 0], [.36, .4, .3], r); s.turned([[.1, 0], [.11, .02], [.11, .3], [.035, .36], [.035, .42]], [x + .64, y + .3, 0], '#3c5a3c', { shine: .5 });
  legs(y + .04);
  s.box([x + .03, y + .03, z - .14], [w - .06, d - .06, .12], c); s.box([x - .03, y - .03, z - .03], [w + .06, d + .06, .035], c);
  const t = s.floor(z + .006); t.lines([.2, .4, .6].map(k => [[x + w * k, y - .03], [x + w * k, y + d + .03]]), { op: .6 });
  for (let i = 0; i < 9; i++) { const a = x + r.range(.1, w - .1), b = y + r.range(.05, .6), k = r.range(.03, .09); t.poly(ring(a, b, k, k, 11).map(([u, v]) => [u + r.range(-.02, .02), v + r.range(-.02, .02)]), { fill: r.pick(['#3a2418', '#6d4320', '#54603a', '#2a1a18']), op: .75 }); }
  const on = (a, b) => [x + a, y + b, z + .005];
  for (const [a, b, h, col] of [[.16, .84, .3, '#2f5a4a'], [.3, .86, .24, '#8a2f2a'], [.42, .84, .33, '#c7962e'], [.55, .86, .22, '#27426f'], [.68, .84, .28, '#5b3a6a'], [.78, .8, .2, '#7a7f5a']]) s.turned([[.045, 0], [.05, .02], [.05, h * .62], [.018, h * .76], [.018, h * .92], [.026, h]], on(a, b), col, { shine: .55 });
  // Retort on its stand over a burner.
  const q = s.plane([x, y + .5, z]); s.box([x + .47, y + .46, z + .005], [.14, .1, .02], '#2a201c', { line: .9 }); const rod = [[.55, .02], [.55, .5]]; q.line(rod, { sw: 5 }).line(rod, { sw: 2.6, stroke: '#9a9a96' }); q.line([[.55, .225], [.46, .225]], { sw: 4 }).poly(ring(.39, .225, .075, .014, 18), { stroke: INK, sw: 3 }); // its bulb sits in the ring, its neck in the clamp
  q.poly(trace('M.36 .24 C.27 .28 .28 .42 .4 .42 C.44 .42 .47 .4 .52 .36 L.76 .24 L.75 .21 L.5 .31 C.47 .25 .42 .22 .36 .24 Z', 6), { fill: '#c9dccf', stroke: INK, sw: 1.2, fo: .8 }).poly(trace('M.31 .3 C.35 .31 .42 .29 .47 .31 C.46 .25 .4 .23 .36 .24 C.33 .25 .31 .27 .31 .3 Z', 5), { fill: '#7fae3a', stroke: INK, sw: .7 }).line(trace('M.36 .39 C.33 .38 .32 .35 .32 .32'), { stroke: '#ffffff', sw: 2, op: .8 }); q.rect(.528, .27, .03, .105, { fill: BRASS, stroke: INK, sw: 1 }).rect(.545, .3, .03, .03, { fill: '#2a201c', stroke: INK, sw: .8 });
  s.turned([[.045, 0], [.045, .015], [.012, .03], [.012, .13]], on(.38, .48), BRASS); q.poly(trace('M.365 .13 Q.35 .18 .38 .22 Q.41 .18 .395 .13 Z'), { fill: '#7fb2e8', stroke: '#2f5fa8', sw: .7 });
  // Test tubes in a wooden rack: a foot, two ends and a bar with holes.
  const R = [x + .03, y + .1, z + .005], glassy = ['#b9d2c8', '#8a2f2a', '#c7962e', '#b9d2c8', '#4f7f9a'], tubes = (a, h) => { const q = s.plane([R[0], R[1] + .04, R[2]]); for (let i = 0; i < 5; i++) q.rect(.045 + i * .055, a, .026, h, { fill: glassy[i], stroke: INK, sw: .8 }); };
  s.box(R, [.32, .08, .02], WOOD, { line: .9 }); for (const a of [.298, 0]) s.box([R[0] + a, R[1] + .015, R[2] + .02], [.022, .05, .1], WOOD, { line: .8, hatch: false }); tubes(.025, .1); s.box([R[0], R[1] + .01, R[2] + .11], [.32, .06, .018], WOOD, { line: .9 }); tubes(.13, .07);
  // Microscope from the side: foot, pillar, stage with its mirror below, limb and tube.
  const u = s.plane([x + .54, y + .2, z + .005]), brass = { fill: BRASS, stroke: INK, sw: 1 }, black = { fill: '#1d1512', stroke: INK, sw: 1 };
  s.box([x + .54, y + .15, z + .005], [.21, .1, .02], '#2a201c', { line: .9 }); u.rect(.155, .02, .025, .1, brass); u.poly(ring(.085, .065, .024, .03, 12), { fill: '#c9d6d8', stroke: INK, sw: 1 }).line([[.108, .065], [.156, .065]], { sw: 2 });
  const limb = trace('M.168 .115 C.225 .16 .22 .27 .15 .285 L.1 .285', 8); u.line(limb, { sw: 9 }).line(limb, { sw: 6, stroke: BRASS }); u.rect(.02, .115, .165, .016, black); u.rect(.076, .15, .018, .03, brass).rect(.066, .178, .038, .17, brass).rect(.06, .345, .05, .02, black).rect(.062, .235, .046, .012, black); u.poly(ring(.2, .215, .016, .016, 10), brass);
}

function oilLamp(s, at, lit) {
  s.turned([[.075, 0], [.08, .015], [.03, .04], [.022, .1], [.05, .14], [.075, .19], [.06, .24], [.025, .26], [.04, .275]], at, BRASS, { shine: .5 });
  s.turned(trace('M.03 .275 C.05 .31 .05 .34 .03 .38 L.024 .56', 5), at, '#e8efe6', { fill: lit ? '#fff2c4' : '#dfe8df', hatch: false });
  s.turned(trace('M.15 .33 C.15 .42 .1 .47 .055 .5', 5), at, '#3f7a55', { shine: .45, fill: lit ? s.down([0, '#5fa06a'], [1, '#e9f0a0']) : undefined });
}
