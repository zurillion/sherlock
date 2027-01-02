// Room 104, the police station of Leatherhead. Nobody has left a description of it: this is
// the front office of a county station of the time. The street door is on the left, near the eye.
import { standing } from './cast.mjs';
import { INK, Scene, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';
import { NOW, air, at as hours, hue, indoors } from './light.mjs';
import { mid } from './leatherhead.mjs';
import { blueLamp } from './leatherhead-street.mjs';

const W0 = -3.5, W1 = 3.9, BACK = 6.6, TOP = 3.3, CREAM = '#e2d3a4', GREEN = '#3f5a48', OAK = '#8a5a34', SLATE = '#a39a86', SLATE_ = '#6b6252', BRASS = '#d9a441', NAVY = '#26304e';

export function policeStation(light) {
  return indoors(() => { const gloom = Boolean(NOW.gloom), night = light === 'night' && !gloom, s = new Scene({ camera: { at: [0, 0, 1.58], f: 720, hy: 338, cx: 790 }, seed: 104 }), r = s.random, v = { s, r, night }; s.house = true;
  s.raw(`<rect width="1600" height="720" fill="#120d0c"/>`); shell(v); street(v); back(v); beams(s); right(v); counter(v);
  standing(s, 'street', { holmes: [-.45, 4.2], watson: [-1.7, 4.55], lestrade: [.45, 5.1, true], straker: [1.52, 3.95, true], eleven: [-2.9, 4.7], twelve: [1.36, 5.45, true], tricia: [-2.6, 3.5] });
  const dusk = NOW.key === 'evening';
  if (gloom) s.light(null, () => s.pool(v.glass, 330, 260, '#39415f', .6));
  else if (night) { s.light(dusk ? '#63536f' : '#2b3570', () => { if (dusk) { s.pool(v.glass, 720, 560, '#ffae7c', .9); s.pool(v.glass, 270, 320, '#ffe2cc', 1); s.pool([640, 640], 760, 180, '#c08a80', .6); } s.pool([1000, 436], 330, 200, '#ff9a4a', .85); s.pool([1010, 570], 420, 110, '#e07f3a', .6); if (!dusk) { s.pool(v.glass, 330, 260, '#7f9cf0', .7); s.pool([420, 640], 420, 120, '#6f8ce6', .6); } }); s.pool([1000, 436], 60, 34, '#ff8a3a', .7); s.pool(v.blue, 46, 60, '#7ea8ff', .8); }
  else { const { all, pane, room, floor, far } = hours({ dawn: { all: '#7c7c98', pane: '#ffe2d6', room: '#d8c8cc', floor: '#d6c4c8', far: '#c8bcc8' }, morning: { all: '#8f8480', pane: '#fff2cf', room: '#f7e6bd', floor: '#f3dfb0', far: '#e9d5a6' }, afternoon: { all: '#968574', pane: '#ffeab8', room: '#f8dfa8', floor: '#f4d69a', far: '#ecce94' } });
    s.light(all, () => { s.pool(v.glass, 640, 520, pane, 1); s.pool([700, 320], 720, 380, room, .8); s.pool([640, 640], 700, 160, floor, .8); s.pool([1000, 436], 170, 110, '#ffb35a', .7); s.pool([1320, 260], 320, 260, far, .5); }); }
  return s.svg('The police station at Leatherhead'); });
}

const paint = (p, a, w) => { p.rect(a, 0, w, TOP, { fill: CREAM, stroke: INK, sw: 1.2 }).rect(a, 0, w, 1.32, { fill: GREEN, stroke: INK }).rect(a, 1.32, w, .06, { fill: '#1d2a22', stroke: INK, sw: .7 }).rect(a, 0, w, .2, { fill: dark(GREEN, .4), stroke: INK, sw: .8 }); const l = []; for (let x = a + .16; x < a + w; x += .16) l.push([[x, .2], [x, 1.32]]); p.lines(l, { sw: .8, op: .55 }); };
function shell({ s, r }) {
  const f = s.floor(); f.rect(W0, .4, W1 - W0, BACK - .4, { fill: SLATE, stroke: INK }); const l = []; for (let y = BACK, n = 0; y > .8; y -= .72, n++) { l.push([[W0, y], [W1, y]]); for (let x = W0 + (n % 2) * .5; x < W1; x += 1.02) l.push([[x, y], [x, y - .72]]); } f.lines(l, { sw: 1, op: .6 }); const st = []; for (let i = 0; i < 16; i++) { const x = W0 + Math.floor(r() * 7) * 1.02, y = BACK - Math.floor(r() * 5) * .72; st.push(box2(x + .02, y - .7, .98, .68)); } f.polys(st, { fill: SLATE_, op: .22 });
  s.poly([[W0, .4, TOP], [W1, .4, TOP], [W1, BACK, TOP], [W0, BACK, TOP]], { fill: '#cdbf98', stroke: INK });
  paint(s.plane([0, BACK, 0]), W0, W1 - W0); paint(s.plane([W0, 0, 0], [0, 1, 0]), .4, BACK - .4); paint(s.plane([W1, 0, 0], [0, -1, 0]), -BACK, BACK - .4);
}
/** The beams of the ceiling: they hide what is high on the wall behind them. */
function beams(s) { for (let y = BACK - .9; y > .5; y -= 1.5) s.box([W0, y - .16, TOP - .22], [W1 - W0, .2, .22], '#6b4a34', { hatch: false }); }
/** The left wall: the door on the street, and the window with the blue lamp outside. */
function street(v) {
  const { s, night } = v, p = s.plane([W0, 0, 0], [0, 1, 0]), a = 3.4, w = 1.45, b = 1.1, h = 1.7; p.door(5.3, 0, .98, 2.16, '#1f3560', { frame: .1, split: false, knob: 'left', panels: [[.14, .06, .72, .3], [.14, .42, .72, .24], [.14, .72, .72, .22]] });
  p.rect(a - .1, b - .1, w + .2, h + .2, { fill: '#5e3f2a', stroke: INK, sw: 1.1 }); const hole = box2(a, b, w, h); s.clip2(hole.map(q => p.screen(...q)), () => {
    s.poly2([[0, 0], [600, 0], [600, 700], [0, 700]], { fill: NOW.sky ? s.down(...air()) : hue('#dfe0c4', '#131d52') }); const x = -9, q = s.plane([x, 0, 0], [0, 1, 0]); q.poly([[4, 0], [40, 0], [40, 4.6], [4, 4.6]], { fill: hue('#e8dcba', '#33406f'), stroke: INK }).poly([[4, 4.6], [40, 4.6], [40, 6.4], [4, 6.4]], { fill: hue('#a5563c', '#2b2c50'), stroke: INK }); for (let y = 9; y < 36; y += 3) q.rect(y, 1.2, 1.3, 1.5, { fill: night ? '#ffcd76' : '#7c8582', stroke: INK });
    v.blue = blueLamp(s, [W0, 5.79, 2.55], [-1, 0, 0], night);
    { const bars = s.plane([W0 - .15, 0, 0], [0, 1, 0]), l = []; for (let y = a - .3; y < a + w + .3; y += .16) l.push([[y, b - .1], [y, b + h + .1]]); bars.lines(l, { sw: 3 }); } });
  const l = [[[a, b + h / 2], [a + w, b + h / 2]]]; for (const k of [1 / 3, 2 / 3]) l.push([[a + w * k, b], [a + w * k, b + h]]); p.lines(l, { sw: 5 }).lines(l, { sw: 3, stroke: '#efe4c4' }); p.poly(hole, { stroke: INK, sw: 1.2 }); s.box([W0, a - .14, b - .18], [.14, w + .28, .08], '#5e3f2a', { hatch: false }); v.glass = p.screen(a + w / 2, b + h / 2);
}

function back(v) {
  const { s, r, night } = v, p = s.plane([0, BACK, 0]);
  // Helmets and capes on their pegs, the lanterns under them.
  p.shift(0, 0, .05).rect(-3.32, 1.98, 1.24, .1, { fill: OAK, stroke: INK }); for (const [i, a] of [-3.05, -2.35].entries()) {
    p.poly(trace(`M${a - .24} 1.95 C${a - .3} 1.4 ${a - .34} 1 ${a - .32} .78 L${a + .32} .78 C${a + .34} 1.02 ${a + .28} 1.44 ${a + .22} 1.95 Z`, 8), { fill: NAVY, stroke: INK, sw: 1.1 }).lines([trace(`M${a - .1} 1.9 C${a - .16} 1.5 ${a - .14} 1.1 ${a - .16} .8`, 7), trace(`M${a + .08} 1.9 C${a + .14} 1.5 ${a + .1} 1.1 ${a + .14} .8`, 7)], { sw: 1, op: .8 }).poly(ring(a, 1.86, .035, .035, 10), { fill: BRASS, stroke: INK, sw: .7 }); if (i > 1) break; helmet(p.shift(0, 0, .12), a, 2.06);
  }
  cell(p); map(p); fire(v, p);
  // Bills on the wall behind the counter.
  bill(p, 2.45, 1.72, .56, .82, ['REWARD', '£50'], 0); bill(p, 3.1, 1.62, .54, .78, ['WANTED', ''], 1); p.rect(2.42, 2.66, 1.28, .28, { fill: '#1f2f4a', stroke: INK }).text('SURREY CONSTABULARY', 3.06, 2.77, .083, { fill: '#efe6cb', ...mid }); void r; void night;
}
/** The helmet of the county police: a comb, a plate with a crown. */
function helmet(p, a, b) { p.poly(trace(`M${a - .2} ${b} C${a - .19} ${b + .22} ${a - .1} ${b + .34} ${a} ${b + .35} C${a + .1} ${b + .34} ${a + .19} ${b + .22} ${a + .2} ${b} Z`, 8), { fill: NAVY, stroke: INK, sw: 1.2 }).poly(trace(`M${a - .26} ${b - .03} Q${a} ${b + .08} ${a + .26} ${b - .03} L${a + .2} ${b + .03} Q${a} ${b + .13} ${a - .2} ${b + .03} Z`, 7), { fill: dark(NAVY, .4), stroke: INK, sw: .9 }).poly(trace(`M${a - .03} ${b + .36} Q${a} ${b + .44} ${a + .03} ${b + .36} Z`, 5), { fill: '#c9c7c2', stroke: INK, sw: .8 }); const st = []; for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8, q = i % 2 ? .05 : .08; st.push([a + Math.cos(t) * q, b + .18 + Math.sin(t) * q]); } p.poly(st, { fill: '#c9c7c2', stroke: INK, sw: .8 }); p.line([[a - .14, b + .2], [a - .1, b + .28]], { stroke: '#7b88b4', sw: 1.6 }); }
/** The door of the cell: oak with nails and straps, a wicket; the keys on their hook. */
function cell(p) {
  const a = -1.72, w = 1.02, h = 2.12, c = '#6b4a2e'; p.rect(a - .16, 0, w + .32, h + .18, { fill: '#b9a98a', stroke: INK, sw: 1.2 }); for (let i = 0; i < 7; i++) p.rect(a - .16, i * .33, .16, .33, { fill: i % 2 ? '#c9bb9a' : '#b0a080', stroke: INK, sw: .8 }).rect(a + w, i * .33, .16, .33, { fill: i % 2 ? '#a8987a' : '#bdae8c', stroke: INK, sw: .8 }); p.rect(a, 0, w, h, { fill: c, stroke: INK, sw: 1.4 }); const l = []; for (let i = 1; i < 6; i++) l.push([[a + w * i / 6, 0], [a + w * i / 6, h]]); p.lines(l, { sw: 1.1 }); const nails = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) nails.push(ring(a + w * (i + .5) / 6, .18 + j * .22, .014, .014, 6)); p.polys(nails, { fill: '#1c1614' });
  for (const z of [.42, 1.72]) p.poly([[a, z], [a + w * .84, z + .02], [a + w * .9, z + .05], [a + w * .84, z + .08], [a, z + .1]], { fill: '#3b3a42', stroke: INK, sw: .9 }); p.rect(a + .3, 1.38, .42, .26, { fill: '#3b3a42', stroke: INK }).rect(a + .35, 1.42, .32, .18, { fill: '#0c090a', stroke: INK, sw: .8 }); for (let i = 1; i < 4; i++) p.line([[a + .35 + i * .08, 1.42], [a + .35 + i * .08, 1.6]], { sw: 2.4 }); p.shift(0, 0, .04).rect(a + .72, .98, .24, .2, { fill: '#3b3a42', stroke: INK }).line([[a + .5, 1.12], [a + 1.08, 1.12]], { sw: 6 }).line([[a + .5, 1.12], [a + 1.08, 1.12]], { sw: 3.6, stroke: '#77747e' }).poly(ring(a + .84, 1.04, .022, .03, 8), { fill: INK });
  const k = -.38; p.poly(ring(k, 1.82, .03, .03, 10), { fill: BRASS, stroke: INK, sw: .7 }).lines([ring(k, 1.7, .1, .11, 20).concat([[k + .1, 1.7]])], { sw: 3 }); for (const [d, q] of [[-.07, -.05], [0, 0], [.07, .05]]) p.lines([[[k + d, 1.6], [k + d + q, 1.36]], [[k + d + q, 1.38], [k + d + q + .05, 1.38]], [[k + d + q, 1.42], [k + d + q + .04, 1.42]]], { sw: 2.4, stroke: '#4a4750' });
}
/** Surrey, with the Thames on top and a red pin where we are. */
function map(p) {
  const a = -.1, b = 1.5, w = 1.18, h = .98; p.rect(a - .05, b - .05, w + .1, h + .1, { fill: OAK, stroke: INK, sw: 1.1 }).rect(a, b, w, h, { fill: '#efe3bd', stroke: INK, sw: .8 }); const X = q => a + q * w, Y = q => b + q * h, at = l => l.map(([x, y]) => [X(x), Y(y)]);
  p.poly(at([[.12, .62], [.2, .74], [.28, .7], [.34, .8], [.44, .76], [.52, .84], [.6, .78], [.7, .86], [.82, .82], [.86, .6], [.9, .4], [.88, .2], [.7, .22], [.5, .16], [.3, .2], [.12, .14], [.1, .34], [.16, .46]]), { fill: '#d8c58a', stroke: '#8c2434', sw: 1.6 }).line(at([[.12, .62], [.2, .74], [.28, .7], [.34, .8], [.44, .76], [.52, .84], [.6, .78], [.7, .86], [.82, .82]]), { sw: 3, stroke: '#4a78a0' }); p.line(at([[.52, .82], [.55, .66], [.52, .52], [.56, .4], [.5, .3], [.4, .24]]), { sw: 1.8, stroke: '#4a78a0' }); p.lines([at([[.8, .8], [.62, .6], [.53, .52], [.3, .44], [.14, .4]]), at([[.53, .52], [.55, .34], [.52, .18]]), at([[.3, .44], [.34, .2]]), at([[.86, .5], [.7, .42], [.55, .36]])], { sw: 1.1, stroke: '#6b4a34' }).poly(ring(X(.53), Y(.52), .024, .024, 12), { fill: '#c23a2c', stroke: INK, sw: .7 }).text('SURREY', X(.5), Y(.9), .09, { ...mid, 'letter-spacing': '.2' }).text('LEATHERHEAD', X(.56), Y(.555), .034, {}).text('GUILDFORD', X(.13), Y(.34), .034, {});
}
/** The stove of iron, its pipe, and the clock over it. */
function fire({ s, night }, p) {
  const c = 1.75, y = BACK - .5; p.rect(c - .55, 0, 1.1, 1.7, { fill: '#9c5a40', stroke: INK }); const l = []; for (let z = .09; z < 1.7; z += .09) l.push([[c - .55, z], [c + .55, z]]); p.lines(l, { sw: .6, op: .45 });
  s.box([c - .6, y - .35, 0], [1.2, .85, .06], SLATE_, { hatch: false }); s.box([c - .34, y - .1, .16], [.68, .46, .86], '#2e2c33', { faces: { front: q => { q.rect(.1, .1, .48, .3, { fill: '#19161a', stroke: INK }).rect(.1, .46, .48, .32, { fill: NOW.gloom ? '#3a3438' : '#e2702e', stroke: INK }); for (let i = 0; i < 6; i++) q.poly([[.12 + i * .075, .47], [.2 + i * .075, .47], [.155 + i * .075, .6 + (i % 2) * .08]], { fill: NOW.gloom ? '#5d565a' : '#ffc25a' }); for (let i = 1; i < 7; i++) q.line([[.1 + i * .07, .46], [.1 + i * .07, .78]], { sw: 3 }); } } }); for (const x of [-.28, .28]) s.line([[c + x, y - .06, .06], [c + x, y - .06, .17]], { sw: 5 }); s.box([c - .4, y - .15, 1.02], [.8, .54, .05], '#3b3942', { hatch: false }); s.turned([[.08, 1.07], [.08, TOP]], [c, y + .14, 0], '#38363e', { shine: .3 });
  // The kettle, always on.
  s.turned([[.12, 0], [.14, .05], [.12, .14], [.05, .19], [.05, .21]], [c - .2, y + .02, 1.07], '#a9723c', { shine: .5 }); const k = s.plane([c - .2, y, 1.07]); k.lines([[[-.12, .06], [-.2, .15]], arc(0, .15, .1, .12, 0, 180, 10)], { sw: 2.6 });
  const o = [.49, 2.86], q = p.shift(0, 0, .06); q.poly(ring(o[0], o[1], .25, .25, 32), { fill: '#6d3f26', stroke: INK, sw: 1.3 }).poly(ring(o[0], o[1], .2, .2, 32), { fill: '#f8f1de', stroke: INK }).lines(Array.from({ length: 12 }, (_, i) => { const t = i * Math.PI / 6; return [[o[0] + Math.cos(t) * .155, o[1] + Math.sin(t) * .155], [o[0] + Math.cos(t) * .18, o[1] + Math.sin(t) * .18]]; }), { sw: 1.4 }).hands(o[0], o[1], .19, 9, 5); void night;
}
function bill(p, a, b, w, h, [head, sum], face) { p.rect(a, b, w, h, { fill: '#e9dcb4', stroke: INK }).text(head, a + w / 2, b + h - .13, .105, { ...mid }); if (sum) p.text(sum, a + w / 2, b + h - .36, .2, { ...mid }); if (face) p.poly(ring(a + w / 2, b + .42, .1, .12, 16), { fill: '#cbb68a', stroke: INK, sw: .8 }).poly([[a + w / 2 - .11, b + .5], [a + w / 2 + .11, b + .5], [a + w / 2 + .08, b + .57], [a + w / 2 - .08, b + .57]], { fill: INK }).line([[a + w / 2 - .06, b + .37], [a + w / 2 + .06, b + .37]], { sw: 2.4 }); const l = []; for (let z = b + .06; z < b + (face ? .26 : .38); z += .05) l.push([[a + .07, z], [a + w - .07 - (z * 37 % .1), z]]); p.lines(l, { sw: 1.1, op: .75 }); }

/** The right wall: the ledgers and the box files on two shelves, each a body with its spine, its side and its paper. */
function right({ s, r }) {
  for (const z of [2.12, 1.62]) {
    const from = 4.58, to = 6.24, files = []; for (let y = from; y < to - .12;) { const k = r.range(.075, .125); files.push([y, k, r.range(.3, .4), r.range(.2, .25), r.pick(['#5e2a22', '#33473c', '#7a5a34', '#2e3a5a'])]); y += k + .006; }
    for (const [y, k, h, deep, color] of files.reverse()) s.box([W1 - .02 - deep, y, z], [deep, k, h], color, { hatch: false, line: .8, faces: { left: (p, a) => { p.rect(a * .14, h * .56, a * .72, .07, { fill: '#e2d3a4', stroke: INK, sw: .5 }); for (const q of [.1, h - .06]) p.line([[0, q], [a, q]], { stroke: BRASS, sw: 1.1 }); }, front: (p, a) => p.rect(.03, .012, a - .03, h - .024, { fill: '#d8c89c', stroke: INK, sw: .5 }).lines([.25, .5, .75].map(t => [[.03 + (a - .03) * t, .012], [.03 + (a - .03) * t, h - .012]]), { sw: .5, op: .5 }) } });
    for (const y of [6.3, 4.4]) s.poly([[W1, y, z - .05], [W1 - .24, y, z - .05], [W1 - .2, y, z - .09], [W1 - .05, y, z - .24], [W1, y, z - .3]], { fill: '#3b3a42', stroke: INK });
    s.box([W1 - .3, 4.3, z - .05], [.3, 2.1, .05], OAK, { hatch: false });
  }
}
/** The counter of the sergeant: the open ledger, ink and pen, a bull's-eye lantern, a bell. */
function counter({ s, night }) {
  const x0 = 2.05, x1 = 2.7, y0 = 3.05, y1 = 5.5, H = 1.08; s.box([x0 + .06, y0 + .05, 0], [x1 - x0 - .12, y1 - y0 - .05, H], OAK, { faces: { left: (p, a, h) => { for (let i = 0; i < 4; i++) p.panel(.08 + i * (a - .1) / 4, .16, (a - .1) / 4 - .08, h - .3, OAK); }, front: (p, a, h) => p.panel(.07, .16, a - .14, h - .3, OAK) } }); s.box([x0, y0, H], [x1 - x0, y1 - y0, .06], '#a06c40', { hatch: false });
  const t = H + .062, f = s.floor(t); // The book of occurrences, open.
  s.box([x0 + .1, 3.75, t], [.46, .7, .035], '#5e2a22', { hatch: false }); for (const [a, b] of [[3.77, 4.09], [4.11, 4.43]]) { s.floor(t + .05).rect(x0 + .12, a, .42, b - a, { fill: '#f3ead0', stroke: INK, sw: .8 }); const l = []; for (let x = x0 + .17; x < x0 + .52; x += .05) l.push([[x, a + .04], [x, b - .05]]); s.floor(t + .052).lines(l, { sw: .8, op: .6 }); } void f;
  s.turned([[.05, 0], [.055, .02], [.05, .07], [.025, .08]], [x0 + .5, 3.5, t], '#2b3a6a', { shine: .5 }); s.line([[x0 + .5, 3.5, t + .06], [x0 + .62, 3.42, t + .32]], { sw: 2.6, stroke: '#efe6cb' });
  { const at = [x0 + .24, 3.36, t], k = s.scale(at), [x, y] = s.project([at[0], at[1], t + .12]); s.turned([[.085, 0], [.085, .2], [.1, .21], [.05, .27], [.06, .3], [.03, .33]], at, '#2e2c33', { shine: .35 }); s.poly2(ring(x, y, .065 * k, .065 * k, 22), { fill: BRASS, stroke: INK }).poly2(ring(x, y, .048 * k, .048 * k, 20), { fill: hue('#cfd6cc', '#3a4a78'), stroke: INK, sw: .8 }).line2([[x - .02 * k, y + .015 * k], [x + .015 * k, y - .025 * k]], { stroke: '#fff', sw: 2 }); }
  s.turned([[.07, 0], [.066, .025], [.03, .055], [.012, .06], [.014, .08]], [x0 + .3, 4.85, t], BRASS, { shine: .6 });
  // Handcuffs, left on the wood.
  { const g = s.floor(t + .004); for (const y of [5.14, 5.3]) g.lines([ring(x0 + .3, y, .06, .055, 16).concat([[x0 + .36, y]])], { sw: 3 }).lines([ring(x0 + .3, y, .06, .055, 16).concat([[x0 + .36, y]])], { sw: 1.4, stroke: '#a9adb0' }); }
}
