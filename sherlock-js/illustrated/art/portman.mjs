// The flat of Tricia Fender, on the ground floor of an old house in Portman Street. The colours are
// those that a book of 1896 advises for a small house (see locations/portman-street.md): a hall in
// grey-blue and yellow, a drawing-room in soft blue, a bedroom in ivory and yellow, a turquoise
// kitchen. No gas: lamps and candles. Walls, doors and windows come from area/portman.mjs.
import { HOUSES, YARD } from '../area/portman.mjs';
import { heavy, ornate } from './brown.mjs';
import { BLUE, CHINA, COPPER, IRON, LINEN, MAHOGANY, PICTURES, PINE, WALNUT, bed, books, candle, chair, couch, dresser, flowers, frame, hearth, ink, jar, lamp, mantelClock, mirror, openTrunk, pad, pedestal, pegs, plant, range, rug, scuttle, sewing, sheets, stool, table, tea, toilet, typewriter, wardrobe, wing } from './furniture.mjs';
import { DRESS, LOOKS, OUTSIDE, breast, drapes, stand } from './interior.mjs';
import { INK, box2, dark, dice, mix, pale, ring, trace } from './kit.mjs';
import { NOW, air, hue, skyGlass } from './light.mjs';
import { Pile } from './pile.mjs';
import { safe } from './safe.mjs';

const hang = (v, side, c, z, w, h, what, o) => v.hang(side, c, (p, t) => frame(p, t(c) - w / 2, z, w, h, PICTURES[what], o)), GOLD = '#d9a441', CLARET = '#8c2b44', IVORY = '#efe6cc';

// ------------------------------------------------------------------ looks
const OLD = { plaster: '#f3ead2', cornice: .24, dentils: true, wood: IVORY, trim: IVORY, skirting: .2, ceiling: '#eee4c8', sash: '#f3ead2', ground: '#8f6a42', board: .2 };
Object.assign(LOOKS, {
  portman: { ...OLD, paper: '#c9c2aa' },
  46: { ...OLD, paper: '#a7b8c4', ink: '#94a7b6', motif: 'leaf', size: .25, dado: { h: 1.05, kind: 'panel', color: '#7f94a4', wood: '#6b8092', step: .62 }, ground: '#8d6a45', day: '#d2cac4', curtain: { color: '#dba93c', trim: '#8a5a24', valance: false, pole: GOLD }, doors: { 55: { draw: heavy({ n: 6, wood: '#5b3520' }) }, 103: { wood: '#24505a' } } },
  47: { ...OLD, paper: '#a3bfce', ink: '#8dadbf', motif: 'leaf', size: .34, dado: { h: .95, kind: 'board', color: IVORY, wood: '#dccfae' }, frieze: { h: .32, color: '#f0e6cc', motif: 'posy', ink: '#d28a98' }, curtain: { color: '#5d86a8', trim: '#e6d3a0', pole: GOLD }, doors: { 50: { wood: '#e3d8bc', panels: [[.1, .08, .8, .4], [.1, .56, .8, .36]], split: true }, 51: { draw: ornate }, 55: { draw: heavy({ n: 6, wood: '#5b3520' }) } } },
  48: { ...OLD, dentils: false, cornice: 0, paper: '#c3a07c', ink: '#a98662', motif: 'wash', dado: { h: 1.3, kind: 'tile', color: '#4fa9a6', wood: '#7a4a30' }, wood: '#7a4a30', trim: '#7a4a30', ceiling: '#f0ebdc', ground: '#a07a4c', over: stencil, doors: { 50: { wood: '#7a4a30', panels: [[.1, .08, .8, .4], [.1, .56, .8, .36]], split: true } } },
  49: { ...OLD, paper: '#f1e7c6', ink: '#e2c56c', motif: 'posy', size: .27, dado: { h: .85, kind: 'board', color: '#ecd27c', wood: '#d9b656' }, ground: '#9a7448', curtain: { color: '#f6f0de', trim: '#dfb94e', pole: GOLD }, doors: { 51: { draw: ornate } } },
});
/** The brown band between the blue below and the brown above, on the walls of the kitchen. */
function stencil(p, w) { const z = 1.36, h = .14, l = []; p.rect(0, z, w.len, h, { fill: '#6b3c26', stroke: INK, sw: .8 }); for (let x = .1; x < w.len - .05; x += .17) l.push(trace(`M${x - .05} ${z + .03} C${x - .05} ${z + .11} ${x + .05} ${z + .11} ${x + .05} ${z + .03} C${x + .02} ${z + .07} ${x - .02} ${z + .07} ${x - .05} ${z + .03} Z`, 5)); p.polys(l, { fill: '#e0b884', stroke: INK, sw: .4 }); }
/** Curtains on the two sides of a doorway. */
const doorway = (v, side, gate) => { const w = v.wall(side), d = w.doors.find(q => q.gate === gate); drapes(v, w, { c: d.c, w: d.w + .3, sill: 0, h: d.h + .18, tied: true }); };

// ------------------------------------------------------------------ what stands in the rooms
Object.assign(DRESS, {
  46: v => {
    doorway(v, 'S', 55); v.rug(f => rug(f, [1.0, -4.4, 2.15, -.9], { ground: '#2f4a6a', border: '#8a3a2c', motif: 'palmette', size: .3 }));
    v.hang('E', -2.5, (p, t) => { const c = t(-2.5); mirror(p, c - .28, 1.35, .56, .78, { color: GOLD }); });
    v.put('hall table', [2.79, -2.5], -90, [-.5, -.34, .5, 0], .82, q => { for (const x of [-1, 1]) q.turned([[.03, 0], [.018, .04], [.03, .3], [.02, .5], [.034, .62]], [x * .43, -.29, 0], WALNUT); q.box([-.5, -.34, .62], [1, .34, .13], WALNUT, { faces: { front: (f, a, b) => { f.panel(.06, .02, a / 2 - .08, b - .04, WALNUT, { bevel: .012 }).panel(a / 2 + .02, .02, a / 2 - .08, b - .04, WALNUT, { bevel: .012 }); } } }); q.box([-.52, -.36, .75], [1.04, .36, .03], pale(WALNUT, .1)); });
    v.put('card bowl', [2.6, -2.36, .78], -90, ring(0, 0, .16, .16, 12), .2, q => { q.turned([[.05, 0], [.055, .012], [.03, .03], [.12, .07], [.15, .085]], [0, 0, 0], BLUE, { cap: '#dfe8ea', shine: .5 }); q.add([-.1, -.08, .1, .08], [.086, .11], s => { const f = s.floor(.09); for (const [a, b, g] of [[-.05, -.02, 14], [.03, .02, -20], [0, -.03, 4]]) { const c = Math.cos(g / 57.3), k = Math.sin(g / 57.3); f.poly([[-.05, -.03], [.05, -.03], [.05, .03], [-.05, .03]].map(([x, y]) => [a + x * c - y * k, b + x * k + y * c]), { fill: '#f8f2e0', stroke: INK, sw: .9 }); } }); });
    v.put('hall lamp', [2.6, -2.82, .78], 0, ring(0, 0, .16, .16, 12), .56, (q, o) => lamp(o, [0, 0, 0], q, { shade: '#e6c98a', k: .9 }));
    plant(v, [2.44, -4.32], { kind: 'palm', h: 1.35, stand: .55, pot: '#35568c' }); chair(v, [.32, -4.3], 90, { kind: 'gothic', color: WALNUT, seat: '#8a3a2c' });
    v.put('umbrella stand', [2.58, -1.35], 0, ring(0, 0, .14, .14, 12), .92, q => { q.turned([[.12, 0], [.13, .02], [.115, .1], [.13, .52], [.135, .55]], [0, 0, 0], CHINA, { cap: '#1c1513', shine: .5 }); q.add([-.13, -.13, .13, .13], [.551, .95], s => { for (const [x, y, dx, c, top] of [[-.04, .02, -.05, CLARET, .3], [.04, -.02, .05, '#efe3c4', .34]]) { const a = [x, y, .55], b = [x + dx, y, .55 + top]; s.line([a, b], { sw: 11 }).line([a, b], { sw: 8.4, stroke: c }); const d = [x + dx * 1.35, y, .55 + top + .11]; s.line([b, d], { sw: 5 }).line([b, d], { sw: 3, stroke: '#c98a55' }); } }); });
    hang(v, 'E', -3.65, 1.5, .42, .54, 'ship', { color: WALNUT, cord: .16 }); hang(v, 'W', -4.35, 1.5, .5, .4, 'hills', { color: WALNUT, cord: .16 }); v.hang('W', -2.75, (p, t) => pegs(p, t(-2.75) - .5, 1.72, 1, [['shawl', CLARET], ['hat', '#efe3c4'], ['coat', '#7f6a52']], WALNUT));
  },
  47: v => {
    breast(v, [5.2, -7.95, 6, -6.45], 'W', { over: (p, w) => { mirror(p, w / 2 - .36, 1.4, .72, .72, { color: GOLD, round: true }); for (const m of [-1, 1]) { const x = w / 2 + m * .53, l = trace(`M${x} 1.62 C${x} 1.52 ${x + m * .1} 1.52 ${x + m * .1} 1.62`, 6); p.rect(x - .035, 1.58, .07, .3, { fill: GOLD, stroke: INK, sw: .9 }); const f = p.shift(0, 0, .08); f.line(l, { sw: 4.4 }).line(l, { sw: 2.6, stroke: GOLD }).poly([[x + m * .1 - .04, 1.62], [x + m * .1 + .04, 1.62], [x + m * .1 + .025, 1.655], [x + m * .1 - .025, 1.655]], { fill: GOLD, stroke: INK, sw: .8 }).rect(x + m * .1 - .013, 1.655, .026, .13, { fill: '#f6eed6', stroke: INK, sw: .8 }); if (v.night) { f.poly(ring(x + m * .1, 1.815, .012, .028, 10), { fill: '#ffe9a8', stroke: '#f0a63a', sw: .9 }); v.glow('candle', f.at(x + m * .1, 1.82), 2.2); } } } });
    hearth(v, [5.2, -7.2], -90, { w: 1.22, h: 1.14, style: 'wood', color: IVORY, tile: '#3f7f93', on: (q, z) => { mantelClock(q, [0, -.12, z], '#2c2320', .2); for (const x of [-.42, .42]) flowers(q, [x, -.12, z], v.r, { pot: '#d28a98', h: .14 }); } });
    safe(v, 'E', -8.3, { gate: 86, picture: 'hills', inside: papers });
    v.rug(f => { f.rect(.02, -10.98, 5.56, 5.96, { fill: '#c2a56c' }); const l = []; for (let x = .3; x < 5.5; x += .3) l.push([[x, -10.98], [x, -5.02]]); f.lines(l, { sw: 1, op: .35, stroke: '#7a5a2c' }); const m = []; for (let y = -10.9; y < -5.1; y += .12) m.push([[.02, y], [5.58, y]]); f.lines(m, { sw: .7, op: .28, stroke: '#7a5a2c' }); rug(f, [1.55, -9.35, 4.25, -6.65], { ground: '#35568c', border: '#7c3a3f', motif: 'posy', size: .4 }); });
    v.put('writing lamp', [4.02, -10.58, .75], 0, ring(0, 0, .16, .16, 12), .56, (q, o) => lamp(o, [0, 0, 0], q, { shade: '#4a7a52', k: .85 })); table(v, [4.5, -10.45], 0, { w: 1.3, d: .68, color: MAHOGANY, legs: 'drawer' }); typewriter(v, [4.5, -10.42, .75], 180); v.put('papers', [4.96, -10.42, .75], 0, [-.2, -.24, .2, .24], .22, q => { sheets(q, [.02, .02, 0], 8, 3); ink(q, [.02, -.2, 0], v.r); });
    chair(v, [4.3, -9.68], 24, { seat: '#5d86a8' }); wing(v, [4.2, -5.95], -52, '#c9b48a'); sewing(v, [3.88, -7.02]); plant(v, [5.22, -5.4], { kind: 'palm', h: 1.5, stand: .5, pot: '#35568c' }); scuttle(v, [4.98, -8.18]);
    couch(v, [2.62, -10.55], 180, { w: 1.55, color: '#dccdaa', trim: '#5d86a8', buttons: false, more: q => { for (const [x, c] of [[-.34, CLARET], [.34, '#5d86a8']]) pad(q, [x - .19, x + .19], [.02, .17], .47, .3, c, { swell: .1 }); } });
    pedestal(v, [.44, -9.7], { r: .3, color: MAHOGANY }); v.put('on the little table', [.44, -9.7, .72], 0, ring(0, 0, .26, .26, 10), .58, (q, o) => { lamp(o, [-.02, .03, 0], q, { shade: '#d28a98' }); books(q, [.06, -.17, 0], [CLARET, '#26334f'], .16, .11); });
    hang(v, 'S', 2.72, 1.42, .52, .66, 'lady', { cord: .26 }); hang(v, 'E', -5.75, 1.5, .5, .4, 'roses', { cord: .2 });
  },
  48: v => {
    breast(v, [0, -13.35, .4, -12.05], 'E', { plain: '#c3a07c', over: (p, w) => frame(p, w / 2 - .33, 1.83, .66, .42, PICTURES.sampler, { color: WALNUT, cord: .14 }) }); range(v, [.4, -12.7], 90, { w: 1.12, d: .45 }); dresser(v, [2.72, -11.02], 0, { w: 1.4, d: .42, h: 2.1, color: '#a9764a' });
    v.rug(f => { f.rect(1.35, -14.2, 1.3, 2.6, { fill: '#d8c79a', stroke: INK, sw: 1 }); const l = []; for (let y = -14.2, i = 0; y < -11.7; y += .26, i++) for (let x = 1.35 + (i % 2) * .26; x < 2.6; x += .52) l.push(box2(x, y, .26, Math.min(.26, -11.6 - y))); f.polys(l, { fill: '#4f8f8c', stroke: INK, sw: .5 }); });
    table(v, [3.22, -12.55], 90, { w: 1.05, d: .66, color: PINE }); chair(v, [2.6, -12.2], 70, { kind: 'windsor', color: PINE });
    v.put('on the table', [3.22, -12.55, .75], 90, [-.5, -.3, .5, .3], .4, (q, o) => { tea(q, [.22, .02, 0], { cups: 1, tray: true, color: '#c9d6d2' }); q.turned([[.06, 0], [.12, .06], [.125, .07]], [-.2, .06, 0], '#e6c24a', { cap: '#efe3c0' }); candle(o, [-.38, -.12, 0], q, { reach: 3.4 }); });
    v.hang('W', -11.5, (p, t) => pegs(p, t(-11.5) - .36, 1.72, .72, [['pan', COPPER], ['small', IRON], ['ladle', '#a9adb0'], ['cloth', LINEN]]));
  },
  49: v => {
    breast(v, [5.2, -7.95, 6, -6.45], 'E', { over: (p, w) => mirror(p, w / 2 - .27, 1.26, .54, .74, { color: '#f3ead2' }) }); hearth(v, [6, -7.2], 90, { w: 1.04, h: 1.06, style: 'wood', color: IVORY, tile: '#dfb94e', lit: v.night, on: (q, z) => { candle(v, [-.34, -.12, z], q, { reach: 3 }); candle(v, [.34, -.12, z], q, { reach: 3 }); jar(q, [0, -.12, z], '#7f9fb0', .9); } });
    v.rug(f => rug(f, [6.35, -10.2, 8.4, -6], { ground: '#8fae9c', border: '#d9b656', motif: 'leaf', size: .3, ink: '#f3ead2' }));
    bed(v, [9.36, -8.75], -90, { w: 1.2, l: 1.9, kind: 'brass', tall: 1.35, foot: .9, quilt: '#efe3bd', sheet: '#fbf5e4', frill: '#f6f0de', sleeper: q => { pad(q, [-.42, .1], [-1.5, -1], .66, .09, CLARET, { soft: .3 }); pad(q, [.12, .5], [-1.35, -.95], .66, .13, '#fbf5e4', { soft: .3 }); pad(q, [.14, .48], [-1.33, -.97], .8, .08, '#cfdbe4', { soft: .3 }); } });
    openTrunk(v, [6.62, -9.0], 160, { color: '#5b4632', pack: (q, z) => { const c = [[-.43, -.02, CLARET], [.0, .43, '#f6f0de']]; for (const [a, b, k] of c) { pad(q, [a, b], [-.47, -.05], z - .08, .12, k, { soft: .3 }); pad(q, [a + .03, b - .04], [-.44, -.09], z + .06, .07, k === CLARET ? '#d6c3a0' : '#7f9fb0', { soft: .3 }); } } });
    toilet(v, [6.05, -10.97], 180, { w: .88, d: .46, cloth: '#f6f0de' }); stool(v, [6.3, -10.05], 14, { w: .42, d: .34, seat: '#dfb94e', color: IVORY });
    wardrobe(v, [8.96, -10.97], 180, { w: .8, d: .5, h: 1.95, color: IVORY, glass: false }); v.put('hat box', [8.96, -10.7, 1.95], 0, ring(0, 0, .22, .22, 14), .34, q => { q.turned([[.2, 0], [.2, .25]], [0, 0, 0], '#cfdbe4'); q.turned([[.215, .2], [.215, .3]], [0, 0, 0], '#7f9fb0', { cap: '#a9c0cc' }); });
    hang(v, 'W', -8.6, 1.4, .5, .62, 'roses', { color: '#f3ead2', cord: .24 });
  },
});
/** The note for Mrs Brown on the shelf of the safe, and under it the folder of the military plans, with nothing in it. */
function papers(s, at) {
  s.group({ 'data-object': 88 }, () => { const f = [[.07, .012, -.1], [.45, .012, -.13], [.45, .235, -.2], [.07, .235, -.17]].map(p => at(...p)), q = (a, b) => at(.07 + .38 * a, .012 + .223 * b, -.1 - .03 * a - .07 * b + .004); s.poly(f, { fill: '#c9a56a', stroke: INK, sw: 1.1 }); s.poly([q(.62, 1), q(.94, 1), q(.9, 1.1), q(.66, 1.1)], { fill: '#c9a56a', stroke: INK, sw: .9 }); s.poly([q(.16, .3), q(.84, .3), q(.84, .78), q(.16, .78)], { fill: '#f6efdb', stroke: INK, sw: .9 }); s.line([q(.24, .62), q(.76, .62)], { stroke: '#a5282e', sw: 2.6 }).line([q(.3, .45), q(.7, .45)], { sw: 1.3 }); });
  s.group({ 'data-object': 87 }, () => { const q = (a, b) => at(.14 + .2 * a, .268 + .15 * b, -.06 - .05 * b), l = [q(0, 0), q(1, 0), q(1, 1), q(0, 1)]; s.poly(l, { fill: '#fbf6e6', stroke: INK, sw: 1.1 }).line([q(0, .5), q(1, .52)], { sw: .7, op: .6 }); for (const b of [.82, .66, .38, .24]) s.line([q(.12, b), q(b === .24 ? .55 : .88, b)], { sw: 1, stroke: '#26334f' }); });
}

// Holmes, Watson, Lestrade, and nobody for Straker, who never comes to London; and Tricia Fender at home, without hat and jacket: the ring shows.
stand(46, [1.86, -3.05], [.5, -3.4], [1.57, -4.29], null, { who: 13, at: [2.12, -2.2], dress: 'home' });
stand(47, [2.32, -8.72], [.72, -9.1], [3.75, -8.06], null, { who: 13, at: [1.95, -9.6], dress: 'home' });
stand(48, [1.7, -11.7], [.45, -11.42], [2.2, -12.68], null, { who: 13, at: [.98, -11.75], dress: 'home' });
stand(49, [6.1, -6.2], [6.86, -7.75], [7.42, -7.84], null, { who: 13, at: [6.9, -7], dress: 'home' });

// ------------------------------------------------------------------ the yard
const BRICK = '#c09a6c', SLATE = '#6b6f7c';
/** What a colour of the yard becomes by night. */
const dusk = c => hue(c, mix(dark(c, .45), '#1f2c6a', .6));
/** Rows of bricks, and a few of them darker. */
const bricks = (r, tone = BRICK) => (f, a, b) => { const l = [], t = []; for (let z = .15, n = 0; z < b; z += .15, n++) { l.push([[0, z], [a, z]]); if (a < 14) for (let x = (n % 2) * .11; x < a; x += .225) if (r() < .06) t.push(box2(x, z, Math.min(.225, a - x), Math.min(.15, b - z))); } f.lines(l, { sw: .7, op: .4 }).polys(t, { fill: dark(tone, .3), op: .5 }); };
function pane(f, a, z, w, h, { night, lit, cloth }) { const white = dusk('#efe6cc', night); f.rect(a - .1, z - .14, w + .2, .14, { fill: white, stroke: INK, sw: .9 }).rect(a - .06, z, w + .12, h + .06, { fill: white, stroke: INK, sw: .9 }).rect(a, z, w, h, { fill: lit ? '#ffcb6b' : hue('#5f6d70', '#2b3a78'), stroke: INK, sw: .8 }); if (!lit && NOW.key !== 'night') f.poly([[a, z + h * .35], [a + w, z + h * .7], [a + w, z + h], [a, z + h]], { fill: skyGlass('#d8dccc'), op: .5 }); if (cloth) for (const m of [0, 1]) { const x = m ? a + w : a, k = m ? -1 : 1; f.poly([[x, z], [x + k * w * .16, z], [x + k * w * .1, z + h * .4], [x + k * w * .36, z + h], [x, z + h]], { fill: dusk(cloth, night), stroke: INK, sw: .8 }); } f.lines([[[a + w / 2, z], [a + w / 2, z + h]], [[a, z + h / 2], [a + w, z + h / 2]]], { stroke: white, sw: 3 }); }
/** A tree: the trunk, and the crown in lumps of three greens. */
const tree = (s, q, [x, y, z], h, w, seed, night) => q.add([x - w, y - w, x + w, y + w], [z, z + h], () => { const d = dice(seed), k = s.scale([x, y, z + h * .7]), top = s.project([x, y, z + h * .7]), foot = s.project([x, y, z]), t = [['#55793f', '#1c2a55'], ['#77994a', '#253567'], ['#a3b85c', '#2f4378']].map(q => hue(...q)); s.line2([foot, top], { sw: .3 * k }).line2([foot, top], { sw: .3 * k - 2.4, stroke: hue('#6d5238', '#1c2348') }); for (const [m, n] of [[1, 26], [.82, 20], [.55, 14]]) for (let i = 0; i < n; i++) { const a = d.range(0, Math.PI * 2), r = Math.sqrt(d()) * m, X = top[0] + (Math.cos(a) * r * w - (1 - m) * w * .5) * k, Y = top[1] - (Math.sin(a) * r * h * .3 + (1 - m) * h * .2) * k; s.poly2(ring(X, Y, w * .25 * k, w * .2 * k, 9), { fill: t[m === 1 ? 0 : m > .6 ? 1 : 2], stroke: dark(t[0], .35), sw: .8 }); } });
const MINE = HOUSES.portman, [K0, L0, K1, L1] = MINE.floors[0].rooms.find(r => r.id === 48).rects[0];
/** What is seen from the back windows: the yard and its walls, the kitchen, the mews and the backs of the next houses. */
OUTSIDE.of.portman = (s, { night }) => {
  const [x0, y0, x1, y1] = YARD.rect, Z = YARD.z, H = YARD.wall, r = dice(4849), eye = s.camera.at, [my, by, mh] = YARD.mews, q = new Pile(s, 'yard'), high = 14.2, t = c => dusk(c, night), sky = s.down(...air([[0, '#a9c8d6'], [1, '#f8eac4']], [[0, '#101c58'], [1, '#4a62b8']], [0, .55, 1])), inside = eye[0] < K1 && eye[1] < L1;
  s.poly2([[-60, -60], [s.width + 60, -60], [s.width + 60, s.height + 60], [-60, s.height + 60]], { fill: sky });
  // Roofs further off, flat against the sky.
  const far = s.plane([-60, -62, 0]), c = hue('#c3c0ae', '#33468e'); for (let i = 0; i < 20; i++) { const a = i * 7, h = 9 + (i * 5 % 4) * .9; far.rect(a, 0, 7, h, { fill: c, stroke: dark(c, .2), sw: .8 }).rect(a + 1, h, 1.4, 1.5, { fill: c, stroke: dark(c, .2), sw: .8 }).rect(a + 4.6, h, 1.4, 1.2, { fill: c, stroke: dark(c, .2), sw: .8 }); }
  // The stables: brick below, slates above, a window for the groom and a hatch for the hay.
  const mews = (a, w, tone) => { q.box([a, by, Z], [w, my - by, mh], t(tone), { hatch: false, faces: { back: (f, n, b) => { bricks(r, t(tone))(f, n, b); for (let x = 1.2, i = 0; x < n - 3.4; x += 4.6, i++) { pane(f, x, 2.75, .95, 1, { night, lit: i % 3 === 1 }); f.rect(x + 2.2, 2.5, 1, 1.35, { fill: t('#4d6b5a'), stroke: INK, sw: 1 }).line([[x + 2.2, 3.2], [x + 3.2, 3.2]], { sw: 1 }); } } } }); q.loft([a - .2, a + w + .2].map(x => [[x, my + .25, Z + mh - .05], [x, (my + by) / 2, Z + mh + 1.7], [x, my + .02, Z + mh - .05]]), t(SLATE), { gap: 9 }); for (let x = a + 1.6; x < a + w; x += 6.4) q.box([x, (my + by) / 2 - .3, Z + mh + 1.1], [1, .6, 1.5], t(BRICK), { hatch: false }); };
  mews(-16, 20.4, '#b08c66'); mews(8.6, 17, '#bb9870'); tree(s, q, [6.5, -28.5, 0], 9.5, 2.5, 12, night); tree(s, q, [12.6, -20.5, 0], 7, 2, 31, night);
  // From the kitchen one sees the back of the house; from the house, the kitchen.
  if (inside) q.box([x0, y1, Z], [x1 - x0, 11, high], t(BRICK), { hatch: false, faces: { front: (f, a, b) => { bricks(r, t(BRICK))(f, a, b); for (const l of MINE.floors) for (const o of l.windows) if (o.y === y1) pane(f, o.x - o.w / 2, MINE.z + l.z + o.sill - Z, o.w, o.top - o.sill, { night, lit: night && l.z > 4 && o.x < 5, cloth: l.z ? '#e9dfc4' : o.x < K1 + 2 ? LOOKS[47].curtain.color : LOOKS[49].curtain.color }); } } });
  else q.box([K0, L0, Z], [K1 - K0 + .15, L1 - L0, 3.15], t(BRICK), { hatch: false, faces: { right: (f, a, b) => { bricks(r, t(BRICK))(f, a, b); const o = MINE.floors[0].windows.find(w => w.x === K1); pane(f, o.y - o.w / 2 - L0, MINE.z + o.sill - Z, o.w, o.top - o.sill, { night }); } } }).loft([K1 + .15, K1 + .3].map(x => [[x, L0 - .2, Z + 3.1], [x, L1 + .02, Z + 4.05], [x, L1 + .02, Z + 3.15]]), t(SLATE), { gap: 9 });
  q.box([x1 + .3, y1, Z], [12, 11, high], t('#b89468'), { hatch: false, faces: { front: (f, a, b) => { bricks(r, t('#b89468'))(f, a, b); for (const z of [1.1, 4.8, 8.6]) for (const x of [1.2, 4.4, 7.6]) pane(f, x, z, 1.2, 2.1, { night, lit: night && x < 4 && z > 4 && z < 6 }); } } });
  // Paving by the house, and grass beyond it with a bed along the wall.
  const stones = s.floor(Z), G = -17.5, l = []; stones.rect(-16, y0 - .45, 42, y1 - y0 + .5, { fill: t('#8f9a58') }).rect(x0, G, x1 - x0, y1 - G, { fill: t('#c0b294'), stroke: INK, sw: 1 }).rect(x1 - .75, y0, .75, G - y0, { fill: t('#7a5a3a'), stroke: INK, sw: .8 }).rect(x0, y0, x1 - x0 - .75, .7, { fill: t('#7a5a3a'), stroke: INK, sw: .8 }); for (let y = y1; y > G; y -= .65) l.push([[x0, y], [x1, y]]); for (let x = x0 + .4, i = 0; x < x1; x += .8, i++) l.push([[x, G], [x, y1]]); stones.lines(l, { sw: .8, op: .45 });
  const coping = (f, a) => f.lines(Array.from({ length: Math.ceil(a / .45) }, (_, i) => [[i * .45, 0], [i * .45, .3]]), { sw: .8, op: .6 }); for (const [x, y, w, d] of [[-16, y0 - .3, 42, .3], [x1, y0 + .05, .3, y1 - y0 - .05]]) { q.box([x, y, Z], [w, d, H], t('#b08a62'), { hatch: false, faces: { back: bricks(r, t(BRICK)), left: bricks(r, t(BRICK)), front: bricks(r, t(BRICK)), right: bricks(r, t(BRICK)) } }); q.box([x - .04, y - .04, Z + H], [w + .08, d + .08, .09], t('#d8ccaa'), { hatch: false, faces: { top: coping } }); }
  // Ivy on the wall, bushes in the bed, a butt for the rain, two pots of geraniums and the cat of the mews.
  q.add([4.6, y0 + .01, 7.4, y0 + .12], [Z + .6, Z + H + .25], () => { const f = s.plane([4.6, y0 + .05, Z]), d = dice(6), l = []; for (let i = 0; i < 150; i++) { const a = d.range(0, 2.8), z = H + .2 - d() * (1.7 - Math.abs(a - 1.4) * .8), k = d.range(.07, .12); l.push(ring(a, z, k, k * .85, 6)); } l.forEach((p, i) => f.poly(p, { fill: t(mix('#3f6a3a', '#8faa4a', (i * 7 % 10) / 10)), stroke: INK, sw: .6 })); });
  const bush = (x, y, w, h, tones, seed) => q.add([x - w, y - w, x + w, y + w], [Z, Z + h], () => { const [a, b] = s.project([x, y, Z]), k = s.scale([x, y, Z]), d = dice(seed); for (let i = 0; i < 26; i++) s.poly2(ring(a + d.range(-w, w) * k * .8, b - (.12 + d() * (h - .2)) * k, .13 * k, .11 * k, 7), { fill: t(tones[i % tones.length]), stroke: INK, sw: .7 }); });
  for (let y = -24, i = 0; y < G; y += 1.3, i++) bush(x1 - .5, y, .45, .7 + (i % 3) * .25, i % 2 ? ['#5b8a45', '#7fa04c', '#e8a0b0'] : ['#4f7a42', '#7f9f4a', '#f0d48a'], i + 3);
  q.turned([[.3, 0], [.34, .4], [.31, .85]], [K1 + .7, y1 - .45, Z], t('#6d4a2e'), { cap: t('#7f98a0'), hatch: true }); for (const [x, y] of [[8.9, -13.2], [8.95, -12.4]]) { q.turned([[.13, 0], [.18, .26], [.19, .3]], [x, y, Z], t('#b5623c'), { cap: t('#3a2a20') }); bush(x, y, .2, .75, ['#5b8a45', '#5b8a45', '#d1493c'], x * 100 | 0); }
  q.add([5.35, y0 - .22, 5.95, y0 - .08], [Z + H + .09, Z + H + .5], () => { const f = s.plane([5.35, y0 - .15, Z + H + .09]), n = hue('#2a2430', '#141a3a'); f.poly(trace('M.02 0 C-.02 .16 .1 .22 .26 .2 C.34 .2 .36 .22 .38 .28 L.38 .38 L.43 .33 L.5 .33 L.55 .38 L.55 .25 C.55 .18 .5 .16 .48 .1 L.48 0 Z', 6), { fill: n, stroke: INK, sw: 1 }).line(trace('M.04 .04 C-.12 0 -.16 -.14 -.1 -.26', 6), { sw: 4, stroke: n }); });
  q.paint();
};
