// The cottage of Mrs Jones: old oak and limewash, low rooms, leaded windows. One of its bookcases
// turns on a hinge and hides a little room without windows; there are blood-stained clothes in it.
import { BLUE, CHINA, IRON, LINEN, OAK, PICTURES, PINE, WALNUT, basket, bed, bench, bookcase, books, bucket, candle, chair, chest, couch, dresser, flowers, frame, hanging, hearth, jar, jug, lamp, longcase, mantelClock, pedestal, pegs, plates, range, scuttle, sewing, shelfOf, sideboard, sink, table, tea, trunk_, washstand, wing } from './furniture.mjs';
import { DRESS, LOOKS, TOWARDS, breast, hangings, stand, minus } from './interior.mjs';
import { INK, arc, box2, dark, dice, pale, ring, trace } from './kit.mjs';
import { build } from './pile.mjs';
import { Figure } from './figure.mjs';
import { sheeted, triciaArm, triciaBack, triciaFallen } from './tricia.mjs';

const hang = (v, side, c, z, w, h, what, o) => v.hang(side, c, (p, t) => frame(p, t(c) - w / 2, z, w, h, PICTURES[what], o)), BEAM = '#5a3a24';

/** Posts and plates of the frame of the house, that show on the walls inside. */
function timbers(p, w, v) {
  const free = x => ![...w.doors, ...w.windows].some(o => Math.abs(o.c - x) < o.w / 2 + .24), c = dark(BEAM, v.tone(w)), l = []; for (let x = .1, n = Math.max(1, Math.round(w.len / 1.25)), i = 0; i <= n; i++) { const a = x + i * (w.len - .2) / n; if (free(a)) l.push(a); }
  for (const a of l) p.poly([[a - .08, 0], [a + .075, 0], [a + .085, w.H], [a - .07, w.H]], { fill: c, stroke: INK, sw: 1 }).lines([[[a - .03, .1], [a - .02, w.H - .1]], [[a + .03, .3], [a + .035, w.H - .4]]], { sw: .7, op: .5 }); p.rect(0, w.H - .16, w.len, .16, { fill: c, stroke: INK, sw: 1 }).lines([[[0, w.H - .1], [w.len, w.H - .1]]], { sw: .6, op: .5 });
}
/** The beams under the ceiling, across x or across y. */
function beams(v, along, list, size = .15, to = Infinity) { for (const [x0, y0, x1, y1] of v.room.rects.map(([a, b, c, d]) => [a, b, Math.min(c, to), d])) for (const c of list) { if (along === 'x' ? c < y0 || c > y1 : c < x0 || c > x1) continue; for (const f of v.breasts.reduce((l, b) => l.flatMap(q => minus(q, b)), [along === 'x' ? [x0, c - .08, x1, c + .08] : [c - .08, y0, c + .08, y1]])) v.pile.add(f, [v.high - size, v.high], () => v.s.box([f[0], f[1], v.high - size], [f[2] - f[0], f[3] - f[1], size], BEAM, { hatch: false, faces: { bottom: (p, a, b) => p.lines(a > b ? [[[0, b * .4], [a, b * .45]], [[0, b * .7], [a, b * .66]]] : [[[a * .4, 0], [a * .45, b]], [[a * .7, 0], [a * .66, b]]], { sw: .7, op: .5 }) } }), 'beam'); } }
/** Boards and ledges, with a latch. */
const plank = (wood = '#6d4a2e') => (p, a, w, h, v, open) => { const f = .1; p.rect(a - f, 0, w + 2 * f, h + f, { fill: BEAM, stroke: INK, sw: 1.1 }); if (open) { open(); p.lines([[[a, 0], [a, h], [a + w, h], [a + w, 0]]], { sw: 1.2 }); return; } const n = 5; for (let i = 0; i < n; i++) p.rect(a + i * w / n, 0, w / n, h, { fill: i % 2 ? pale(wood, .07) : wood, stroke: INK, sw: .9 }); p.hatch(box2(a, 0, w, h), { angle: 90, gap: .05, op: .22 }); for (const z of [.28, h - .4]) p.poly([[a, z - .02], [a + w * .6, z - .012], [a + w * .66, z + .015], [a + w * .6, z + .04], [a, z + .05]], { fill: IRON, stroke: INK, sw: .8 }); p.rect(a + w * .83, h * .48, .025, .1, { fill: IRON, stroke: INK, sw: .7 }).rect(a + w * .74, h * .53, w * .24, .022, { fill: IRON, stroke: INK, sw: .7 }); };

const LIME = { paper: '#ebe0c2', motif: 'wash', cornice: 0, skirting: .1, wood: BEAM, trim: BEAM, ceiling: '#e6dabb', sash: '#6d4a2e', lattice: true, over: timbers, ground: '#7a5030', board: .24, curtain: { color: '#b0563c', kind: 'short', pole: '#6d4a2e' } }, doors = Object.fromEntries([19, 49, 50, 68, 69, 70].map(id => [id, { draw: plank(id === 19 ? '#5a3a24' : '#7a5030') }]));
Object.assign(LOOKS, {
  jones: { ...LIME, doors }, 'jones-well': { ...LIME, doors, curtain: null },
  96: { ...LIME, doors, floor: 'flags', ground: '#a89c84', ground2: '#7d735e', stairs: { color: '#7a5030', baluster: '#8a5a34', step: '#96683e' } },
  97: { ...LIME, doors, paper: '#e6d2a4', curtain: { color: '#8f2f34', trim: '#d9b56a', kind: 'long', pole: '#6d4a2e', valance: false } }, 98: { ...LIME, doors, paper: '#cfdad4', floor: 'bricks', ground: '#a4583e', ground2: '#6e3426' }, 99: { ...LIME, doors, paper: '#d9a878', curtain: { color: '#4d5c34', kind: 'short', pole: '#6d4a2e' } },
  94: { ...LIME, paper: '#a98a66', dado: { h: 1, color: '#5a3a24', step: .5 }, skirting: .14, curtain: { color: '#6d2c34', trim: '#c9a24a', pole: '#6d4a2e', valance: false }, doors: { ...doors, 66: { frame: 0, draw: (p, a, w, h, v, open) => { if (open) { p.rect(a - .04, 0, w + .08, h + .04, { fill: BEAM, stroke: INK, sw: 1.1 }); open(); } } } } },
  95: { ...LIME, paper: '#6f6472', ink: '#5d5462', sides: { E: { ...LIME, paper: '#9c2f2a' } }, over: null, ceiling: '#5d5462', ground: '#5a4438', curtain: null, day: '#4a4460', dusk: '#26284a', dim: true, doors: { 66: { frame: .08, wood: BEAM, draw: (p, a, w, h, v, open) => { p.rect(a - .08, 0, w + .16, h + .08, { fill: BEAM, stroke: INK, sw: 1.1 }); if (open) { open(); return; } p.rect(a, 0, w, h, { fill: '#3b2a20', stroke: INK }); for (let i = 1; i < 5; i++) p.line([[a + i * w / 5, 0], [a + i * w / 5, h]], { sw: 1 }); for (const z of [.35, .9, 1.45]) p.rect(a, z, w, .07, { fill: '#4a3426', stroke: INK, sw: .8 }); } } } },
  100: { ...LIME, doors, paper: '#e6dcb8', curtain: { color: '#b0563c', kind: 'short', pole: '#6d4a2e' } }, 101: { ...LIME, doors, paper: '#ecd9d0', ink: '#c98a94', motif: 'rose', size: .26, over: (p, w, v) => timbers(p, w, v), curtain: { color: '#e9d2c4', trim: '#b0566a', kind: 'short', pole: '#6d4a2e' } },
});

const ragRug = (f, x, y, rx, ry, seed = 1) => { const r = dice(seed), c = ['#a5402e', '#26334f', '#c9a24a', '#5b7a4a', '#8a5a7a', '#d8c8a0']; for (let i = 0; i < 8; i++) f.poly(ring(x, y, rx * (1 - i / 8.4), ry * (1 - i / 8.4), 34), { fill: c[Math.floor(r() * 6)], stroke: INK, sw: .7 }); };
Object.assign(DRESS, {
  96: v => {
    beams(v, 'x', [-1.3, -3, -4.7], .15, 3.66); bench(v, [.04, -1.75], 90, { w: 1.35 }); longcase(v, [3.38, -.03], 0, { h: 2, color: WALNUT }); v.rug(f => ragRug(f, 2.3, -2.1, .95, .6, 3)); v.hang('N', 1.85, (p, t) => pegs(p, t(1.85) - .2, 1.6, .4, [['shawl', '#7a3f5a'], ['hat', '#dcc07a']])); hang(v, 'W', -4.75, 1.45, .4, .5, 'sampler', { color: OAK, cord: .1 });
    v.put('window table', [1, -.23], 0, [-.4, -.36, .4, 0], 1.1, (q, o) => { for (const x of [-.34, .34]) for (const y of [-.3, -.05]) q.box([x - .02, y - .02, 0], [.04, .04, .7], OAK); q.box([-.4, -.36, .7], [.8, .36, .03], OAK); flowers(q, [-.12, -.18, .73], o.r, { pot: '#c9a26a' }); candle(o, [.22, -.2, .73], q, { reach: 3.6 }); });
  },
  97: v => {
    beams(v, 'y', [-1.1, -2.5, -3.9]); const k = [[-1, -6], [0, -5], [0, -6]]; v.breasts.push([-1, -6, 0, -5]); v.pile.add(k, [0, v.high], () => { const p = v.s.plane([-1, -6, 0], [1, 1, 0]).shift(0, 0, 0), f = v.s.plane([0, -5, 0], [-1, -1, 0]); void p; hangings(f, 0, Math.SQRT2, v.high, { ...LOOKS[97], over: null, curtain: null }, .06, v.r); f.shift(0, 0, .02).rect(0, 1.3, Math.SQRT2, .16, { fill: BEAM, stroke: INK, sw: 1.1 }); plates(f.shift(0, 0, .04), [[.3, 1.72, .12], [.7, 1.76, .14], [1.1, 1.72, .12]]); }, 'corner');
    hearth(v, [-.5, -5.5], -135, { w: 1.2, h: 1.2, style: 'brick', brass: false, on: (q, z) => { mantelClock(q, [0, -.12, z], WALNUT, .2); for (const x of [-.42, .42]) jug(q, [x, -.12, z], BLUE, .55); } }); v.rug(f => ragRug(f, -1.75, -4.1, .95, .75, 5));
    chair(v, [-1.05, -4.25], -75, { kind: 'windsor', color: OAK }); wing(v, [-2.35, -5.1], 122, '#5f6b3c'); sewing(v, [-1.3, -3.7]); basket(v, [-.25, -4.62], { r: .19 }); bench(v, [-4, -5.97], 180, { w: 1.5 }); hang(v, 'E', -2.45, 1.45, .55, .62, 'sampler', { color: OAK });
    pedestal(v, [-3.16, -4.5], { r: .3, color: OAK }); v.put('on the little table', [-3.16, -4.5, .72], 0, ring(0, 0, .26, .26, 10), .55, (q, o) => { lamp(o, [.02, .06, 0], q, { shade: '#e6dcb8', k: .85 }); books(q, [-.06, -.14, 0], ['#5a1f1c'], .15, .1); });
  },
  94: v => {
    breast(v, [-.6, -6.5, .7, -5.5], 'S', { over: (p, w) => { p.rect(0, 1.28, w, .16, { fill: BEAM, stroke: INK, sw: 1.1 }); frame(p, w / 2 - .4, 1.55, .8, .5, PICTURES.hills, { cord: .1 }); } }); beams(v, 'y', [-3.1, -1.7, -.2, 1.3, 2.7]); hearth(v, [.05, -6.5], 0, { w: 1.24, h: 1.16, style: 'brick', on: (q, z) => { for (const x of [-.4, .4]) candle(v, [x, -.12, z], q, { reach: 1.6 }); } });
    turning(v); bookcase(v, [-3.97, -6.95], 90, { w: 1.5, d: .32, h: 2.15, base: .6, color: '#5a3a24', shelves: 4 }); bookcase(v, [-3.97, -10], 90, { w: 1.5, d: .32, h: 2.15, base: .6, color: '#5a3a24', shelves: 4 });
    couch(v, [-.45, -9.8], 145, { w: 2, color: '#5b6f78', trim: '#c9b48a', object: 71, more: q => stained(q) }); table(v, [-1.9, -8.6], 90, { w: 1.4, d: .8, color: OAK }); chair(v, [-1.2, -8.75], 78, { kind: 'windsor', color: OAK }); v.rug(f => ragRug(f, -.4, -8.9, 1.9, 1, 8));
    v.put('on the table', [-1.9, -8.6, .75], 0, [-.36, -.62, .36, .62], .55, (q, o) => { lamp(o, [-.1, .2, 0], q, { shade: '#4a7a52' }); books(q, [.05, -.3, 0], ['#26334f', '#5a1f1c', '#6d4a1e']); });
  },
  95: v => {
    v.put('shelves', [-6, -10.97], 180, [-1.1, -.34, 1.1, 0], 2, (q, o) => q.add([-1.1, -.34, 1.1, 0], [0, 2], s => { const back = s.plane([-1.1, -.005, 0]); back.rect(0, 0, 2.2, 2, { fill: '#33262a', stroke: INK }); for (const z of [.35, .85, 1.35, 1.95]) { s.box([-1.1, -.34, z], [2.2, .34, .035], '#5a4438', { hatch: false }); if (z > 1.5) continue; const f = s.plane([-1.1, -.2, z + .035]); if (z < .5) { for (const x of [.25, 1.15]) s.box([-1.1 + x, -.3, z + .035], [.55, .26, .28], '#6d5a44', { hatch: false }); } else shelfOf(f, .1, 0, 1.4, .34, o.r, { full: .6, tones: ['#4a2a2c', '#2f3a3a', '#5a4630'] }); } for (const x of [-1.1, -.02, 1.06]) s.box([x, -.34, 0], [.04, .04, 2], '#5a4438', { hatch: false }); }));
    clothes(v, [-5.6, -10.2]); trunk_(v, [-7.15, -8.4], 90, { w: .9, color: '#4a3426' }); v.put('stub', [-7.0, -9.6], 0, ring(0, 0, .16, .16, 10), .5, (q, o) => { q.box([-.15, -.15, 0], [.3, .3, .4], '#5a4438'); candle(o, [0, 0, .4], q, { h: .06, tall: .07, stick: PEW, reach: 3.2 }); });
  },
  98: v => {
    breast(v, [4.9, -6.4, 5.8, -5.6], 'N', { plain: '#cfdad4', over: (p, w) => p.rect(0, 1.75, w, .14, { fill: BEAM, stroke: INK, sw: 1 }) }); beams(v, 'x', [-1.4, -2.9, -4.4]); range(v, [5.35, -5.6], 180, { w: .9, d: .45 });
    dresser(v, [4.83, -2.7], 90, { w: 1.45, h: 2, color: PINE }); sink(v, [8.57, -4], -90, { w: .9 }); table(v, [6.55, -3.1], 90, { w: 1.2, d: .8, color: PINE, legs: 'drawer' }); chair(v, [7.2, -3.1], 96, { kind: 'ladder', color: PINE }); bucket(v, [8.25, -5]); scuttle(v, [6.02, -5.2]);
    v.put('on the table', [6.55, -3.1, .75], 0, [-.36, -.55, .36, .55], .5, (q, o) => { q.box([-.25, -.42, 0], [.42, .3, .025], pale(PINE, .15)); q.turned([[.09, 0], [.1, .04], [.06, .08], [.004, .09]], [-.05, -.27, .025], '#c98a4a'); jug(q, [.12, .02, 0], '#c9a26a', .8); lamp(o, [-.08, .36, 0], q, { shade: null, k: .85 }); });
    v.put('herbs', [6.7, -4.4, 1.55], 0, [-.8, .085, .8, .3], .84, q => q.add([-.8, .085, .8, .3], [0, .84], s => { const f = s.plane([.72, .1, .84], [-1, 0, 0]); for (const [x, k] of [[-.65, 0], [-.35, 1], [-.02, 0], [.3, 2], [.6, 1]]) { const g = f.shift(x + .68, 0); g.poly(ring(0, 0, .012, .012, 8), { fill: IRON, stroke: INK, sw: .7 }).line([[0, 0], [0, -.1]], { sw: 1.4 }); if (k === 2) for (let i = 0; i < 7; i++) g.poly(ring(i % 2 ? .035 : -.035, -.14 - i * .05, .042, .042, 12), { fill: '#c98a3a', stroke: INK, sw: .9 }); else g.poly([[-.02, -.1], [.02, -.1], [.1, -.42], [.03, -.37], [0, -.46], [-.04, -.37], [-.1, -.43]], { fill: k ? '#8a7aa0' : '#6f8a4c', stroke: INK, sw: .9 }).lines([[[0, -.1], [.06, -.38]], [[0, -.1], [-.06, -.38]]], { sw: .7, op: .7 }); } })); v.hang('S', 7.95, (p, t) => pegs(p, t(7.95) - .3, 1.55, .6, [['apron', LINEN], ['cloth', LINEN]]));
  },
  99: v => {
    breast(v, [4.9, -6.4, 5.8, -5.6], 'S', { over: (p, w) => { p.rect(0, 1.24, w, .15, { fill: BEAM, stroke: INK, sw: 1 }); plates(p, [[w / 2, 1.68, .16]]); } }); beams(v, 'y', [4.2, 5.7, 7.2]); hearth(v, [5.35, -6.4], 0, { w: .9, h: 1.12, style: 'brick', on: (q, z) => { for (const x of [-.3, .3]) q.turned([[.035, 0], [.045, .02], [.03, .08], [.04, .14]], [x, -.12, z], PEW); } });
    table(v, [5.7, -8.75], 0, { w: 1.6, d: .95, color: OAK }); for (const x of [5.35, 6.1]) { chair(v, [x, -7.98], 0, { kind: 'ladder', color: OAK }); chair(v, [x, -9.5], 180, { kind: 'ladder', color: OAK }); } hanging(v, [5.7, -8.75], { z: 1.6, shade: '#e6dcb8', from: v.high - .15 }); v.put('on the table', [5.7, -8.75, .75], 0, [-.6, -.35, .6, .35], .5, (q, o) => { flowers(q, [-.05, .02, 0], o.r, { pot: '#c9a26a' }); tea(q, [.38, -.02, 0], { cups: 1, tray: false }); });
    sideboard(v, [3.63, -8.7], 90, { w: 1.7, d: .48, h: .95, color: OAK, mirror: false }); v.put('on the sideboard', [3.65, -8.7, .95], 90, [-.7, -.4, .7, -.1], .4, q => { jug(q, [-.5, -.24, 0], CHINA); q.turned([[.08, 0], [.17, .1], [.175, .11]], [0, -.25, 0], BLUE, { cap: '#dfe8ea' }); for (const x of [.42, .58]) jar(q, [x, -.24, 0], PEW, .9); }); v.hang('W', -8.7, (p, t) => plates(p, [[t(-9.3), 1.65, .14], [t(-8.7), 1.72, .17], [t(-8.1), 1.65, .14]])); hang(v, 'N', 7.75, 1.4, .42, .52, 'roses', { color: OAK, cord: .1 });
  },
  100: v => {
    beams(v, 'y', [4.15, 5.4], .12); v.rug(f => ragRug(f, 4.5, -.56, .8, .3, 11)); hang(v, 'S', 5.36, 1.2, .5, .4, 'hills', { color: OAK, cord: .08 });
    v.put('bracket', [4.82, -1.66, 1.32], 90, [-.12, -.18, .12, 0], .35, (q, o) => { q.box([-.12, -.17, 0], [.24, .17, .025], OAK); q.box([-.02, -.1, -.12], [.04, .1, .12], OAK); candle(o, [0, -.09, .025], q, { h: .1, reach: 3 }); });
  },
  101: v => {
    beams(v, 'x', [-1.6, -3.2, -4.8], .12); bed(v, [.05, -3.45], 90, { w: 1.3, l: 2, kind: 'brass', tall: 1.2, foot: .85, quilt: '#8a3a4a', patch: ['#a5402e', '#26334f', '#d8b26a', '#efe4c8', '#5b8a5a', '#8a5a7a'] }); v.rug(f => ragRug(f, 1.7, -1.75, .75, .5, 2)); washstand(v, [.44, -.03], 0, { w: .74, d: .45, color: PINE, tiles: '#e9d2c4' }); chest(v, [3.37, -2.25], -90, { w: 1, d: .45, color: OAK }); chair(v, [2.05, -.5], 12, { kind: 'ladder', color: PINE });
    v.put('on the chest', [3.35, -2.25, .95], -90, [-.45, -.4, .45, -.05], .5, (q, o) => { candle(o, [-.28, -.22, 0], q, { reach: 3.4 }); flowers(q, [.22, -.2, 0], o.r, { pot: '#a5c0c8', h: .15 }); }); hang(v, 'W', -3.45, 1.45, .5, .42, 'hills', { color: OAK, cord: .1 }); v.put('night table', [.06, -4.45], 90, [-.18, -.36, .18, 0], .62, (q, o) => { for (const x of [-.14, .14]) for (const y of [-.32, -.04]) q.box([x - .015, y - .015, 0], [.03, .03, .58], PINE); q.box([-.18, -.36, .58], [.36, .36, .025], PINE); books(q, [0, -.18, .605], ['#26222c'], .13, .1); void o; });
  },
});
const PEW = '#a9adb0';
// Holmes, Watson, Lestrade, Straker.
// Nobody stands before the sofa, where the body lies and all look, nor before the door by the fire.
TOWARDS[94] = [-.6, -9.7]; stand(94, [-.3, -8.35], [-1.3, -6.95], [-1.65, -10.3], [-2.9, -9.3], { who: 7, at: [-3.2, -9.98], dress: 'shaken' }, { who: 11, at: [-2.5, -7.3] }, { who: 13, at: [-3.2, -9.98] }); stand(95, [-6.24, -9.5], [-4.65, -9.75], [-6.4, -8.6], [-4.5, -8.9], { who: 13, at: [-4.38, -8.3] }); stand(96, [2.3, -2.7], [1.4, -2], [3.1, -3.1], [2.7, -1.2], { who: 7, at: [3.05, -4.05] }, { who: 11, at: [.8, -1.6] }, { who: 13, at: [3.05, -4.05] }); stand(97, [-1.9, -3.4], [-.6, -3.3], [-3.5, -4.9], [-2.9, -3.6], { who: 7, at: [-.95, -2.45] }, { who: 11, at: [-4.2, -5.2] }, { who: 13, at: [-.95, -2.45] }); stand(98, [7.6, -4.7], [5.7, -3.75], [6.6, -4.9], [5.73, -2.8], { who: 13, at: [5.82, -1.86] }); stand(99, [7.2, -6.7], [6.6, -7.2], [7.9, -6.6], [6.9, -8.9], { who: 13, at: [4.62, -9.02] }); stand(100, [5.1, -2.35], [5.66, -3.1], [5.12, -3.9], [5.7, -4.5], { who: 13, at: [5.1, -4.9] }); stand(101, [2.05, -2.2], [1.1, -1.4], [2.8, -3.3], [.6, -2], { who: 13, at: [1.72, -1.05] });

// ------------------------------------------------------------------ pieces of this house
/** The bookcase on a hinge: shut, it stands in line with the others; open, it has swung into the library. */
function turning(v) {
  const one = turn => { const make = q => { const w = 1.24, d = .3, h = 2.12, c = '#5a3a24', r = dice(66); q.box([-w / 2, -d, 0], [w, d, h], c, { faces: { front: (f, a, b) => { f.rect(.05, .1, a - .1, b - .16, { fill: '#1c0f0b', stroke: INK }); const n = 5, k = (b - .16) / n; for (let i = 0; i < n; i++) { shelfOf(f, .06, .12 + i * k, a - .12, k - .05, r); f.rect(.04, .1 + i * k, a - .08, .028, { fill: pale(c, .14), stroke: INK, sw: .8 }); } } } }); q.box([-w / 2 - .02, -d - .02, h], [w + .04, d + .02, .04], pale(c, .1)); }; const a = (90 + turn) / 57.2958, hinge = [-3.98, -9.03]; build(v.s, [hinge[0] + Math.cos(a) * .62, hinge[1] + Math.sin(a) * .62, 0], 90 + turn, 'hinged bookcase', make); };
  v.pile.add([[-3.99, -9.1], [-3.62, -9.35], [-2.75, -8.7], [-3.6, -7.75], [-3.99, -7.75]], [0, 2.2], () => { v.s.group({ 'data-gate': 66, 'data-state': 'closed' }, () => one(0)); v.s.group({ 'data-gate': 66, 'data-state': 'open', display: 'none' }, () => one(-62)); }, 'hinged bookcase');
}
/** On the sofa of the library: the stain on its back and, until she is taken away, a woman under a sheet. */
function stained(q) {
  q.add([-.8, -.4, .8, .19], [.47, .9], s => {
    const blot = (f, x, y, k, seed) => { const r = dice(seed); f.poly(Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, d = k * r.range(.7, 1.25); return [x + Math.cos(a) * d * 1.3, y + Math.sin(a) * d]; }), { fill: '#6d1a1c', stroke: '#3a0d10', sw: .8, op: .9 }); }; blot(s.plane([0, .185, .5]), .52, .14, .1, 4); blot(s.floor(.485), .5, -.1, .13, 9);
    s.group({ 'data-object': 72 }, () => { // On her face, her head on the arm of the sofa and turned to its back; the near arm has fallen over the edge. The sheet comes up to her waist.
      const sheet = '#e6e2d6', Y = -.12, cut = (lift = 0, low = .47) => ([x, w, h]) => [[x, Y - w - .03 - lift, low], ...arc(Y, 0, w + lift, h + lift, 180, 0, 8).map(([y, z]) => [x, y, .5 + z]), [x, Y + w + .03 + lift, low]];
      const part = (p, draw, turn = 0) => { const [x, y] = s.project(p), k = s.scale(p) / 100, f = new Figure(s.id('t')); draw(f, q => { const [a, b] = s.project(q); return [(a - x) / k, (y - b) / k]; }); s.raw(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn}) scale(${k.toFixed(4)})">${f.svg()}</g>`); };
      // They dressed her as Mrs Jones, and her hair is the hair of Mrs Jones.
      const back = [[-.06, .15, .14], [.06, .145, .15], [.18, .165, .17], [.3, .19, .185], [.4, .195, .19], [.47, .165, .175], [.53, .1, .15], [.57, .06, .13]]; s.loft(back.map(cut()), '#7c7390', { crease: .8 });
      part([.3, Y, .69], (f, at) => triciaBack(f, at, back, Y));
      part([.34, -.47, .25], (f, at) => triciaArm(f, [[.42, -.2, .665, 5.6], [.425, -.32, .62, 6.6], [.41, -.42, .54, 5.4], [.38, -.46, .43, 4.2], [.34, -.47, .28, 3.4]].map(([x, y, z, w]) => [...at([x, y, z]), w]))); part([.64, Y, .6], triciaFallen, 6);
      // The sheet, with the legs and the feet under it, and its edge turned down over her waist.
      const rows = [[-.88, .05, .05], [-.85, .1, .15], [-.79, .11, .17], [-.72, .11, .135], [-.55, .115, .12], [-.35, .14, .15], [-.18, .162, .178], [-.06, .163, .18], [.04, .156, .168], [.1, .153, .162]]; s.loft(rows.map(cut(.014)), sheet, { gap: .05, crease: .8 });
      part([-.3, Y, .66], (f, at) => sheeted(f, at, rows, Y));
    });
  });
}
/** The clothes that Tricia Fender wore, thrown on the floor of the hidden room: a red dress with a
 *  white collar, one sleeve folded under, a petticoat, and the stains. */
function clothes(v, [x, y]) {
  v.put('clothes', [x, y], 12, [-.75, -.5, .75, .5], .12, q => q.add([-.75, -.5, .75, .5], [0, .12], s => {
    const r = dice(67), lie = (shape, z, c, folds = []) => { const under = s.floor(z - .035), f = s.floor(z); under.poly(shape, { fill: dark(c, .45), stroke: INK, sw: 1.2 }); f.poly(shape, { fill: c, stroke: INK, sw: 1.2 }); for (const [a, b, m, n] of folds) { const u = [(a + m) / 2 + r.range(-.03, .03), (b + n) / 2 + r.range(-.03, .03)], w = .022; f.poly([[a, b], [u[0] - w, u[1] - w], [m, n], [u[0] + w, u[1] + w]], { fill: dark(c, .28), op: .85 }).line([[a, b], [u[0] - w, u[1] - w], [m, n]], { sw: 1 }); } };
    const curve = (d, n = 7) => trace(d, n), stain = (a, b, k, z, seed) => { const d = dice(seed); s.floor(z).poly(Array.from({ length: 14 }, (_, i) => { const t = i * Math.PI / 7, m = k * d.range(.65, 1.25); return [a + Math.cos(t) * m * 1.3, b + Math.sin(t) * m]; }), { fill: '#4a1013', stroke: '#2a080a', sw: .8 }); };
    lie(curve('M-.68 .02 C-.62 .3 -.3 .42 -.02 .36 C.2 .4 .42 .44 .5 .28 C.6 .1 .3 .02 .1 .05 C-.2 -.1 -.6 -.2 -.68 .02 Z'), .04, '#ded4bc', [[-.55, .1, -.3, .3], [-.2, .12, -.05, .32], [.15, .14, .3, .33]]);
    lie(curve('M-.62 -.3 C-.5 -.44 -.28 -.36 -.14 -.42 C.04 -.46 .1 -.34 .14 -.22 C.2 -.14 .22 -.06 .16 .02 C.1 .16 -.1 .12 -.2 .2 C-.36 .28 -.52 .14 -.6 .02 C-.7 -.06 -.7 -.2 -.62 -.3 Z'), .075, '#a5332e', [[-.56, -.2, .02, -.18], [-.5, 0, 0, -.06], [-.3, .16, .04, .02], [-.4, -.34, .02, -.3]]);
    lie(curve('M.12 -.24 C.24 -.28 .34 -.26 .46 -.28 C.52 -.2 .5 -.02 .44 .06 C.34 .02 .24 .04 .14 .02 C.18 -.08 .18 -.16 .12 -.24 Z'), .1, '#a5332e', [[.18, -.18, .4, -.2], [.2, -.04, .4, -.02]]); lie(curve('M.42 .04 C.5 .12 .6 .2 .68 .3 L.6 .37 C.5 .28 .38 .2 .3 .06 Z'), .1, '#a5332e', [[.4, .12, .58, .28]]); lie(curve('M.36 -.26 C.42 -.36 .54 -.42 .66 -.4 L.67 -.3 C.58 -.3 .52 -.24 .47 -.2 Z'), .1, '#a5332e');
    const f = s.floor(.112); f.poly(curve('M.44 -.27 C.53 -.24 .54 0 .46 .05 L.5 .08 C.62 .02 .62 -.24 .5 -.31 Z'), { fill: '#eee6d2', stroke: INK, sw: 1 }).polys([[.24, -.1], [.32, -.105], [.4, -.11]].map(([a, b]) => ring(a, b, .014, .014, 8)), { fill: '#d9b56a', stroke: INK, sw: .6 }); f.poly(box2(.61, .3, .08, .07), { fill: '#eee6d2', stroke: INK, sw: .8 }); stain(.3, -.2, .055, .115, 3); stain(-.12, -.3, .075, .09, 5); stain(-.42, .22, .05, .055, 7);
  }), { object: 67 }); }
