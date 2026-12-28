// What passes, or stands, behind the windows of a train. Each view is drawn on the plane
// of the window, p: x along the train, z up; the eye is level with z = 1.25.
import { INK, Scene, arc, box2, dark, mix, pale, ring } from './kit.mjs';
import { NOW, air, hue } from './light.mjs';

const A = -.86, B = .86, W = B - A;
const sky = (s, p, stops) => { const [x, y0] = p.screen(A, 2), [x1, y1] = p.screen(B, .96); s.raw(`<rect x="${x.toFixed(1)}" y="${y0.toFixed(1)}" width="${(x1 - x).toFixed(1)}" height="${(y1 - y0).toFixed(1)}" fill="${s.down(...stops)}"/>`); };
/** A line of hills: a sum of waves, closed below. */
const ridge = (z, h, phase, step = .03) => { const l = []; for (let x = A; x <= B + step; x += step) l.push([x, z + h * (.6 * Math.sin(x * 3.1 + phase) + .3 * Math.sin(x * 7.3 + phase * 2) + .1 * Math.sin(x * 17 + phase))]); return [...l, [B, .9], [A, .9]]; };
/** A round tree, or a clump of them, with its dark side on the right. */
function tree(p, r, x, z, h, color, night) {
  p.rect(x - h * .035, z, h * .07, h * .4, { fill: '#4a3424', stroke: INK, sw: .6 });
  const blobs = [[0, .62, .3], [-.2, .5, .22], [.2, .5, .22], [-.1, .8, .2], [.12, .78, .2]]; p.polys(blobs.map(([a, b, q]) => ring(x + a * h, z + b * h, q * h, q * h * .9, 14)), { fill: color, stroke: INK, sw: 1.6 }); p.polys(blobs.map(([a, b, q]) => ring(x + a * h, z + b * h, q * h, q * h * .9, 14)), { fill: color });
  p.polys(blobs.slice(1, 4).map(([a, b, q]) => ring(x + a * h + q * h * .25, z + b * h - q * h * .3, q * h * .6, q * h * .5, 12)), { fill: dark(color, .3), op: .7 });
  const l = []; for (let i = 0; i < 9; i++) { const a = r.range(-.3, .3) * h, b = r.range(.4, .9) * h; l.push(arc(x + a, z + b, h * .05, h * .04, 200, 340, 4)); } p.lines(l, { sw: .6, op: NOW.key === 'night' ? .4 : .65 });
}
const wisp = (s, p, list, color, op) => { const f = s.soft(5); s.group({ filter: f, op }, () => { for (const [x, z, a, b] of list) p.poly(ring(x, z, a, b, 18), { fill: color }); }); };

export function country(s, p, night) {
  const r = s.random, tone = c => hue(c, mix(c, '#1b2450', .68));
  sky(s, p, air([[0, '#8fb3b8'], [.55, '#e4dcb4'], [.75, '#f6e3b0']], [[0, '#141d52'], [.7, '#33468f'], [1, '#5a6cb0']]));
  if (NOW.key === 'night') { p.poly(ring(.6, 1.6, .035, .035, 20), { fill: '#f6efcc', stroke: INK, sw: .7 }); for (let i = 0; i < 26; i++) p.poly(ring(r.range(A, B), r.range(1.45, 1.98), .0025, .0025, 6), { fill: '#e8ecff' }); }
  else for (const [x, z, k] of [[-.62, 1.56, 1], [.1, 1.62, .8], [.6, 1.52, 1.1]]) { p.polys([[0, 0, .1, .02], [-.05, .015, .05, .022], [.04, .018, .055, .026]].map(([a, b, q, t]) => ring(x + a * k, z + b * k, q * k, t * k, 16)), { fill: NOW.clouds?.[0] ?? '#fbf2d6' }); p.lines([[[x - .1 * k, z - .012], [x + .1 * k, z - .012]], [[x - .06 * k, z - .02], [x + .05 * k, z - .02]]], { sw: .6, op: .35 }); }
  // The downs, then the fields between their hedges.
  p.poly(ridge(1.37, .05, 1.1), { fill: tone('#8fa39a'), stroke: INK, sw: .7 }).poly(ridge(1.32, .035, 3.4), { fill: tone('#8d9f62'), stroke: INK, sw: .9 }); p.hatch(ridge(1.32, .035, 3.4), { angle: 20, gap: .02, op: .25 });
  // A village: the church and two roofs among the trees.
  const wall = tone('#cdbb92'), roof = tone('#9a4f32'), slate = tone('#6a6f72');
  p.rect(.415, 1.3, .035, .13, { fill: wall, stroke: INK, sw: .8 }).poly([[.41, 1.43], [.455, 1.43], [.4325, 1.55]], { fill: slate, stroke: INK, sw: .8 }).poly([[.45, 1.3], [.55, 1.3], [.55, 1.36], [.45, 1.36]], { fill: wall, stroke: INK, sw: .8 }).poly([[.445, 1.36], [.555, 1.36], [.53, 1.405], [.47, 1.405]], { fill: roof, stroke: INK, sw: .8 });
  p.rect(-.6, 1.27, .13, .06, { fill: wall, stroke: INK, sw: .8 }).poly([[-.615, 1.33], [-.455, 1.33], [-.48, 1.385], [-.59, 1.385]], { fill: roof, stroke: INK, sw: .8 }).rect(-.5, 1.37, .02, .045, { fill: roof, stroke: INK, sw: .7 }); for (const x of [-.58, -.54, -.5]) p.rect(x, 1.29, .015, .02, { fill: night ? '#ffcc74' : '#3a3430', stroke: INK, sw: .5 });
  const field = (z0, z1, tilt, c) => p.poly([[A, z0], [B, z0 + tilt], [B, z1 + tilt], [A, z1]], { fill: tone(c), stroke: INK, sw: .7 });
  field(1.18, 1.29, -.015, '#a9ad5e'); p.poly([[-.2, 1.19], [B, 1.17], [B, 1.262], [-.08, 1.288]], { fill: tone('#d8b45a'), stroke: INK, sw: .7 }); const rows = []; for (let i = 0; i < 26; i++) rows.push([[-.06 + i * .036, 1.284 - i * .001], [-.24 + i * .05, 1.18]]); p.lines(rows, { sw: .5, op: .5 });
  field(1.06, 1.18, .01, '#7f9a4c'); p.hatch(box2(A, 1.06, W, .12), { angle: 8, gap: .016, op: .35 });
  // Sheep, a hedge, and the trees along it.
  for (let i = 0; i < 9; i++) { const x = r.range(-.7, .75), z = r.range(1.1, 1.16); p.poly(ring(x, z, .013, .008, 10), { fill: tone('#f3ead0'), stroke: INK, sw: .6 }).poly(ring(x + .014, z + .002, .005, .004, 8), { fill: '#2a201c' }); }
  const hedge = []; for (let x = A; x < B; x += .035) hedge.push(ring(x, 1.185 + r.range(-.004, .004), .025, .017, 10)); p.polys(hedge, { fill: tone('#56713c'), stroke: INK, sw: 1.3 }).polys(hedge, { fill: tone('#56713c') });
  for (const [x, z, h] of [[-.74, 1.17, .22], [-.34, 1.18, .15], [.27, 1.18, .2], [.72, 1.17, .26], [.62, 1.2, .14]]) tree(p, r, x, z, h, tone('#64803f'), night);
  // Near the rails everything runs: a bank, a blurred fence, a telegraph pole and its wires.
  p.rect(A, .9, W, .165, { fill: tone('#6d7a3c') }); const f = s.soft(1.6), streak = [];
  s.group({ filter: f }, () => { for (let i = 0; i < 40; i++) { const x = r.range(A, B), z = r.range(.96, 1.06), w = r.range(.08, .3); streak.push([[x, z], [x + w, z]]); } p.lines(streak, { stroke: tone('#c6c07a'), sw: 2, op: .5 }); p.rect(-.13, .9, .024, 1.2, { fill: tone('#4a3626'), op: .85 }).rect(-.2, 1.86, .165, .02, { fill: tone('#4a3626'), op: .85 }).rect(-.2, 1.78, .165, .02, { fill: tone('#4a3626'), op: .85 }); });
  for (const z of [1.84, 1.77, 1.62, 1.56]) p.line(Array.from({ length: 25 }, (_, i) => { const x = A + W * i / 24; return [x, z - .16 * (1 - ((x + .12) / 1.1) ** 2) * (Math.abs(x + .12) / 1.1) * 1.4]; }), { sw: .8, op: .75 });
  wisp(s, p, [[-.7, 1.92, .22, .05], [-.42, 1.87, .24, .055], [-.1, 1.9, .22, .05], [.2, 1.94, .24, .05], [-.62, 1.66, .16, .02]], hue('#fffaf0', '#8f9cd0'), night ? .4 : .75);
}

/** The engine pushes the train from one platform to the other, past the goods yard. */
export function siding(s, p, night) {
  const tone = c => hue(c, mix(c, '#1b2450', .62)), r = s.random;
  sky(s, p, air([[0, '#9db7b4'], [.7, '#efdfb2']], [[0, '#141d52'], [1, '#46589f']])); p.poly(ridge(1.33, .03, 2), { fill: tone('#93a487'), stroke: INK, sw: .7 }); for (const [x, h] of [[-.8, .18], [-.66, .14], [.78, .2]]) tree(p, r, x, 1.27, h, tone('#64803f'), night);
  // The goods shed and its water tower.
  p.rect(.02, 1.2, .5, .2, { fill: tone('#a5673f'), stroke: INK, sw: .9 }).poly([[-.01, 1.4], [.55, 1.4], [.5, 1.52], [.04, 1.52]], { fill: tone('#6a6f72'), stroke: INK, sw: .9 }); const br = []; for (let z = 1.22; z < 1.4; z += .02) br.push([[.02, z], [.52, z]]); p.lines(br, { sw: .4, op: .5 }); p.poly([[.2, 1.2], [.34, 1.2], [.34, 1.33], ...arc(.27, 1.33, .07, .03, 0, 180, 8)], { fill: '#2a2020', stroke: INK, sw: .8 });
  p.rect(-.47, 1.2, .02, .34, { fill: tone('#3a3436'), stroke: INK, sw: .6 }).rect(-.33, 1.2, .02, .34, { fill: tone('#3a3436'), stroke: INK, sw: .6 }).lines([[[-.46, 1.24], [-.32, 1.5]], [[-.32, 1.24], [-.46, 1.5]]], { sw: 1.4 }).rect(-.51, 1.54, .24, .15, { fill: tone('#7a3a30'), stroke: INK, sw: 1 }); p.lines([1.575, 1.61, 1.645].map(z => [[-.51, z], [-.27, z]]), { sw: .6, op: .6 });
  p.rect(A, .9, W, .32, { fill: tone('#8d7f66') }); p.hatch(box2(A, .98, W, .22), { angle: 4, gap: .02, op: .4 });
  for (const z of [1.17, 1.15, 1.03]) p.line([[A, z], [B, z]], { sw: 2.6 }).line([[A, z], [B, z]], { stroke: tone('#cfd2cc'), sw: 1.1 });
  // Three wagons on the next road, close by.
  for (const [x, c, sheet] of [[-.84, '#7d6a4e', false], [-.3, '#5f6d70', true], [.24, '#7d6a4e', false]]) {
    p.rect(x, 1.13, .5, .2, { fill: tone(c), stroke: INK, sw: 1.2 }); p.lines([1.17, 1.21, 1.25, 1.29].map(z => [[x, z], [x + .5, z]]), { sw: .8, op: .7 }).lines([.02, .17, .33, .48].map(a => [[x + a, 1.13], [x + a, 1.33]]), { sw: 2.2 }); if (sheet) p.poly([[x - .01, 1.31], [x + .1, 1.41], [x + .27, 1.43], [x + .42, 1.4], [x + .51, 1.31]], { fill: tone('#3f4540'), stroke: INK, sw: 1.1 }).lines([[[x + .1, 1.41], [x + .12, 1.31]], [[x + .27, 1.43], [x + .26, 1.31]], [[x + .42, 1.4], [x + .4, 1.31]]], { sw: .7, stroke: '#8a8f86' }); else p.poly([[x + .02, 1.33], [x + .1, 1.37], [x + .2, 1.35], [x + .32, 1.385], [x + .42, 1.35], [x + .48, 1.33]], { fill: '#241f20', stroke: INK, sw: .8 });
    p.rect(x - .02, 1.105, .54, .028, { fill: '#2c2524', stroke: INK, sw: .8 }); for (const a of [.11, .39]) p.poly(ring(x + a, 1.075, .05, .05, 18), { fill: '#3a3332', stroke: INK, sw: 1.2 }).poly(ring(x + a, 1.075, .036, .036, 16), { fill: tone('#8d7f66'), stroke: INK, sw: .7 }).lines([0, 45, 90, 135].map(q => { const [u, v] = [Math.cos(q * Math.PI / 180) * .036, Math.sin(q * Math.PI / 180) * .036]; return [[x + a - u, 1.075 - v], [x + a + u, 1.075 + v]]; }), { sw: 1.4 });
  }
  // A signal at danger.
  p.rect(.66, .98, .018, .66, { fill: tone('#e6dcc4'), stroke: INK, sw: .8 }).poly([[.67, 1.6], [.5, 1.6], [.5, 1.54], [.67, 1.54]], { fill: tone('#b03626'), stroke: INK, sw: .9 }).rect(.525, 1.54, .018, .06, { fill: tone('#efe6cc') }).poly([[.655, 1.64], [.683, 1.64], [.669, 1.69]], { fill: tone('#b03626'), stroke: INK, sw: .7 }); p.poly(ring(.69, 1.57, .014, .014, 12), { fill: '#e0402c', stroke: INK, sw: .7 }); if (night) s.pool(p.screen(.69, 1.57), 26, 26, '#ff5a3a', .9);
}

/** A platform of any station: a paling, a lamp and the trees beyond. */
export function station(s, p, night) {
  const r = s.random, tone = c => hue(c, mix(c, '#1b2450', .6)); sky(s, p, air([[0, '#a6bdb6'], [.7, '#f3e3b6']], [[0, '#141d52'], [1, '#46589f']])); p.poly(ridge(1.36, .03, 4), { fill: tone('#93a487'), stroke: INK, sw: .7 });
  for (const [x, z, h] of [[-.76, 1.24, .36], [-.42, 1.24, .28], [.02, 1.24, .3], [.44, 1.24, .4], [.8, 1.24, .3]]) tree(p, r, x, z, h, tone('#5d7a3c'), night);
  const pale_ = []; for (let x = A; x < B; x += .034) pale_.push([[x, 1.1], [x + .022, 1.1], [x + .022, 1.35], [x + .011, 1.372], [x, 1.35]]); p.rect(A, 1.29, W, .02, { fill: tone('#cfc3a2'), stroke: INK, sw: .7 }).rect(A, 1.16, W, .02, { fill: tone('#cfc3a2'), stroke: INK, sw: .7 }).polys(pale_, { fill: tone('#efe6cc'), stroke: INK, sw: .8 });
  p.rect(A, .9, W, .205, { fill: tone('#b5a78a'), stroke: INK, sw: 1 }); p.lines([1.07, 1.03, .99].map(z => [[A, z], [B, z]]), { sw: .8, op: .6 }).lines(Array.from({ length: 14 }, (_, i) => { const x = A + i * .13; return [[x * .9, 1.104], [x * 1.2, .97]]; }), { sw: .8, op: .6 });
  // Two enamel signs without a name, a bench, and a gas lamp.
  p.rect(-.79, 1.19, .3, .13, { fill: tone('#2f4d7a'), stroke: INK, sw: 1.1 }).rect(-.775, 1.205, .27, .1, { stroke: '#efe6cc', sw: 1.2 }).text('GAZE’S TOURS', -.64, 1.24, .036, { fill: '#efe6cc', 'text-anchor': 'middle', textLength: 6.4, lengthAdjust: 'spacingAndGlyphs' });
  p.rect(.42, 1.1, .02, .09, { fill: '#3a2c24', stroke: INK, sw: .6 }).rect(.7, 1.1, .02, .09, { fill: '#3a2c24', stroke: INK, sw: .6 }).rect(.4, 1.18, .34, .02, { fill: tone('#8a5a34'), stroke: INK, sw: .9 }); for (const z of [1.225, 1.26]) p.rect(.4, z, .34, .022, { fill: tone('#8a5a34'), stroke: INK, sw: .9 });
  p.rect(-.104, 1.02, .02, .62, { fill: tone('#29473a'), stroke: INK, sw: .9 }).rect(-.12, 1.0, .052, .1, { fill: tone('#29473a'), stroke: INK, sw: .9 }).poly([[-.13, 1.64], [-.058, 1.64], [-.034, 1.78], [-.154, 1.78]], { fill: night ? '#fff0b4' : '#e3e6d6', stroke: '#29473a', sw: 2.2 }).poly([[-.165, 1.78], [-.023, 1.78], [-.08, 1.85], [-.108, 1.85]], { fill: tone('#29473a'), stroke: INK, sw: .9 });
  if (night) { const c = p.screen(-.094, 1.71); s.pool(c, 130, 130, '#ffd98a', .8); s.pool(c, 34, 34, '#fffbe2', 1); }
}

const BRICK = '#8a5a3c';
/** The tunnel of the Metropolitan: soot, steam and one lamp on the wall. The same by day and by night. */
export function tube(s, p) {
  const r = s.random; p.rect(A, .9, W, 1.2, { fill: '#241a1c' }); const l = [], bright = []; for (let z = .97, i = 0; z < 2; z += .026, i++) for (let x = A; x < B;) { const w = r.range(.1, .4); (r() < .16 ? bright : l).push([[x, z], [x + w * .9, z]]); x += w; }
  const f = s.soft(1.2); s.group({ filter: f }, () => { p.lines(l, { stroke: '#5a3f34', sw: 3, op: .6 }).lines(bright, { stroke: '#94684a', sw: 3, op: .55 }); p.rect(-.6, .9, .1, 1.2, { fill: '#0d090b', op: .8 }).rect(.52, .9, .13, 1.2, { fill: '#0d090b', op: .8 }); p.lines([1.42, 1.45, 1.48].map(z => [[A, z], [B, z]]), { stroke: '#0a0708', sw: 2.4 }); });
  const c = p.screen(.24, 1.6); s.pool(c, 190, 120, '#e8a24a', .55); s.group({ filter: s.soft(2) }, () => p.rect(.12, 1.585, .25, .03, { fill: '#ffe9ae' }));
  wisp(s, p, [[-.72, 1.7, .25, .09], [-.4, 1.82, .28, .08], [-.05, 1.76, .22, .07], [.4, 1.86, .3, .07], [-.6, 1.2, .24, .05], [.62, 1.3, .2, .06]], '#c9bfb4', .42);
}
/** A station under the street: the wall across the rails, arcades and posters, gas globes. */
export function underground(s, p, night) {
  const day = night ? 0 : .12; p.rect(A, .9, W, 1.2, { fill: pale(BRICK, day) }); const rows = []; for (let z = .98; z < 2; z += .019) rows.push([[A, z], [B, z]]); p.lines(rows, { sw: .5, op: .45 });
  for (const x of [-.82, -.27, .28]) { const w = .5, b = 1.12; p.poly([[x, b], [x + w, b], [x + w, 1.66], ...arc(x + w / 2, 1.66, w / 2, .17, 0, 180, 16), [x, 1.66]], { fill: dark(BRICK, .32), stroke: INK, sw: 1.1 }); p.poly([[x, b], [x + .03, b], [x + .03, 1.66], ...arc(x + w / 2, 1.66, w / 2 - .03, .145, 180, 90, 10), [x + w / 2, 1.83], ...arc(x + w / 2, 1.66, w / 2, .17, 90, 180, 10)], { fill: '#1a0f1c', op: .35 }); p.lines(arc(x + w / 2, 1.66, w / 2 + .02, .19, 0, 180, 18).map((q, i) => [q, arc(x + w / 2, 1.66, w / 2 + .05, .22, 0, 180, 18)[i]]), { sw: .9 }); }
  // Posters: enamel, in the colours of the platforms.
  const poster = (x, z, w, h, fill, ink, lines) => { p.rect(x, z, w, h, { fill, stroke: INK, sw: 1.2 }).rect(x + .012, z + .012, w - .024, h - .024, { stroke: ink, sw: 1.1 }); lines.forEach(([t, b, size, len]) => p.text(t, x + w / 2, z + b, size, { fill: ink, 'text-anchor': 'middle', textLength: len, lengthAdjust: 'spacingAndGlyphs' })); };
  poster(-.79, 1.28, .32, .26, '#efe6cc', '#8c2434', [['HUDSON’S', .155, .054, 4.8], ['SOAP', .055, .078, 3]]); poster(-.185, 1.24, .37, .4, '#1f4a5a', '#efe6cc', [['EPPS’S', .26, .085, 3.4], ['COCOA', .16, .085, 3.4], ['GRATEFUL · COMFORTING', .07, .023, 12.5]]); poster(.375, 1.28, .3, .26, '#c79a3f', '#241a1c', [['BORWICK’S', .15, .046, 5.4], ['BAKING POWDER', .065, .029, 8.4]]);
  // The platform across, and the shadow of the rails.
  p.rect(A, .9, W, .225, { fill: '#6e5f52', stroke: INK, sw: 1.1 }).rect(A, 1.09, W, .035, { fill: '#cbbd9c', stroke: INK, sw: 1 }).rect(A, .9, W, .09, { fill: '#241c1e' }); p.lines(Array.from({ length: 16 }, (_, i) => [[A + i * .115, 1.09], [A + i * .115, .99]]), { sw: .8, op: .7 });
  for (const x of [-.415, .735]) { p.rect(x - .008, 1.12, .016, .42, { fill: '#29473a', stroke: INK, sw: .7 }).rect(x - .045, 1.535, .09, .012, { fill: '#29473a', stroke: INK, sw: .7 }); p.poly(ring(x, 1.6, .042, .045, 20), { fill: '#fff0b4', stroke: INK, sw: 1 }); const c = p.screen(x, 1.6); s.pool(c, 90, 90, '#ffd98a', .7); s.pool(c, 16, 16, '#fffbe2', 1); }
  p.rect(A, .9, W, 1.2, { fill: '#120c12', op: night ? .2 : .06 });
}
