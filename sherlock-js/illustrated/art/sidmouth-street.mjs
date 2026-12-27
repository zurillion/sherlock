// Sidmouth Street, seen from the roadway towards Regent Square: two rows of brick houses of the first
// years of the century, with their railings and their arched doors, and at the end the two towers of the
// Scotch church. Everything stands where area/sidmouth.mjs puts it; the frame has x along the street
// (to the north-east) and y towards the boarding-house. Sources in ACCURATEZZA-STORICA.md.
import { BLOCKS, CHURCH, GROUNDS, HOUSES, LAMPS, RAILS, STEPS, STREET, TREES, TURN, view } from '../area/sidmouth.mjs';
import { OUTSIDE } from './interior.mjs';
import './masonry.mjs';
import { arc, IRON, PAVE, PORTLAND, WOODS, ashlar, bricks, dark, doorway, paint, pane, slates, sunIn, terrace, tiers, Town, townScene } from './town.mjs';

const SUN = sunIn(TURN), H = HOUSES.sidmouth, STEP = '#cdc0a0', ROWS = [[4.6, 2.1], [8.15, 1.65], [11.05, 1.3]];

/** The flagstones that carry each front door over the area. */
function bridge(T, x, side, z = .45, w = .72) {
  const y = side === 'S' ? 0 : STREET.front, m = side === 'S' ? -1 : 1, B = (a, b, h, f = 0) => { const y0 = Math.min(y + m * a, y + m * b), y1 = Math.max(y + m * a, y + m * b); T.add([x - w, y0, x + w, y1], [f, h], s => { const c = T.tint([x, y, 0]); s.box([x - w, y0, f], [2 * w, y1 - y0, h - f], c(STEP), { hatch: false }); }, 'steps'); };
  B(.02, 1.04, z, .09); B(1.06, 1.33, PAVE + (z - PAVE) * .66, PAVE - .02); B(1.35, 1.62, PAVE + (z - PAVE) * .33, PAVE);
}
/** The boarding-house: a house like the others, a little better kept below than above. */
export function lodgings(T, { gates = [] } = {}) {
  const [x0, y0, x1, y1] = H.roofs[0].rect, wall = tiers([[0, paint(dark('#cdbb94', .12))], [Infinity, bricks('#a98457')]]);
  T.house({ name: 'lodgings', rect: [x0, y0, x1, y1], z: H.z, base: -H.z, low: H.roofs[0].low, roof: { flat: H.roofs[0].flat }, wall: bricks('#94704f'), sides: { S: wall }, cope: PORTLAND, stacks: H.chimneys, brick: '#94704f', reach: { S: .35 }, gates, H,
    more: m => { const q = paint(PORTLAND), u = paint(dark(PORTLAND, .4)); m.box([x0, y0 - .12, 3.36], [x1, y0 + .02, 3.52], q, q, u); m.box([x0, y0 - .3, 12.1], [x1, y0 + .02, 12.34], q, q, u); },
    fronts: {
      S: (p, v) => {
        // The arch of the door goes over its fanlight, as at Nos 4 to 14; the brass plate and the bell are ours.
        doorway(H, p, 1.15, 0, 1.05, 2.25, v, { gate: 48, id: 41, style: 'fan', trim: PORTLAND, wood: '#6b4424', plain: true, lit: true }); if (v.k > 14) p.shift(0, 0, .03).rect(1.98, 1.32, .26, .18, { fill: v.c('#d9a441'), stroke: v.ink, sw: .8 }).lines([[[2.02, 1.44], [2.2, 1.44]], [[2.02, 1.38], [2.16, 1.38]]], { sw: .7, stroke: v.ink });
        for (const [i, c] of [3.55, 5.8].entries()) { pane(p, c, .65, 1.15, 2.05, v, { trim: 'brick', lit: true, curtain: '#5d6b3f', blind: v.night ? 0 : .18 }); if (!i && v.k > 14) p.shift(0, 0, .012).rect(c - .27, 1.28, .54, .3, { fill: v.c('#f6efda'), stroke: v.ink, sw: .8 }).text('ROOMS', c, 1.38, .115, { 'text-anchor': 'middle', fill: v.c('#26334f'), 'font-weight': 700 }); }
        for (const [z, h, f] of [[4, 2.1, 1], [7.55, 1.65, 2], [10.45, 1.3, 3]]) for (const [i, c] of [1.15, 3.55, 5.8].entries()) pane(p, c, z, f === 1 ? 1.15 : 1.1, h, v, { trim: 'brick', lit: f === 1 && i > 0 || f === 2 && i === 0, curtain: f === 1 && i ? '#8a5a2c' : ['#e6dcc0', '#a9b7a4', '#c9b48a'][(i + f) % 3], blind: f === 1 ? 0 : [.3, 0, .5][(i + f) % 3], rows: h > 1.5 ? 4 : 2 });
        // Low guards of iron on the sills of the first floor.
        if (v.k > 8) for (const c of [1.15, 3.55, 5.8]) { const q = p.shift(0, 0, .28), l = []; for (let u = c - .68; u <= c + .69; u += .17) l.push([[u, 3.96], [u, 4.42]]); q.lines([...l, [[c - .7, 4.42], [c + .7, 4.42]], [[c - .7, 3.98], [c + .7, 3.98]]], { stroke: v.c(IRON), sw: Math.max(1, v.k * .02) }); for (let i = 0; i < 4; i++) q.lines([arc(c - .51 + i * .34, 4.2, .1, .12, 0, 360, 10)], { stroke: v.c(IRON), sw: Math.max(.8, v.k * .014) }); }
      },
      N: (p, v) => { for (const [z, h] of [[.8, 1.8], [4.2, 1.7], [7.55, 1.65], [10.45, 1.3]]) for (const c of [-1.15, -4.6]) pane(p, c, z, 1.1, h, v, { trim: 'brick', curtain: '#c9b48a' }); } } });
}
/** What lies before it: the steps over the area, and the railings. From inside one sees these too. */
function approach(T) {
  const [x0, , x1] = H.roofs[0].rect; bridge(T, (STEPS[0] + STEPS[2]) / 2, 'S', H.z, (STEPS[2] - STEPS[0]) / 2); const [a, b] = STEPS.filter((_, i) => i % 2 === 0); for (const [u, w] of [[x0 + .02, a], [b, x1 - .02]]) T.rails([u, STREET.area], [w, STREET.area], 1.15, { name: 'railings' }); for (const x of [a, b]) T.rails([x, STREET.area], [x, -.1], 1.15, { name: 'railings' });
}
/** The church, a long way off: a gable between two towers, each with its long windows and four pinnacles. */
function church(T) {
  const { towers, half: r, high, top, nave: [a, b, c, d], roof: [low, ridge] } = CHURCH, stone = ashlar('#cbbd9a', { course: .6, wide: 1.4 }), S = '#ddd0ae'; if (T.deep([c, 0, 0]) < 1) return;
  T.house({ name: 'church', rect: [a, b, c - .2, d], low, roof: { axis: 'x', top: ridge, over: .1 }, wall: stone, tiles: slates('#6a6b74'), edge: S, reach: .1, fronts: { E: (p, v) => { const m = (b + d) / 2; pane(p, m, 6.4, 3.2, 5.2, v, { trim: S, head: 'round', cols: 4, rows: 6, curtain: null, lit: true, dim: true }); p.poly([[m - 1.3, 0], [m + 1.3, 0], [m + 1.3, 3.4], ...arc(m, 3.4, 1.3, 1.5, 0, 180, 10), [m - 1.3, 3.4]], { fill: v.c('#4a3a2e'), stroke: v.ink, sw: .8 }); } } });
  for (const [x, y] of towers) {
    T.house({ name: 'tower', rect: [x - r, y - r, x + r, y + r], low: high, roof: { flat: .5 }, wall: stone, cope: S, reach: .6, fronts: Object.fromEntries('SNEW'.split('').map(k => [k, (p, v) => { const m = { S: x, N: -x, E: y, W: -y }[k]; for (const z of [4.6, 9, 16.4]) p.shift(0, 0, .2).rect(m - r, z, 2 * r, .4, { fill: v.c(S), stroke: v.ink, sw: .6 }); for (const u of [-1.2, 1.2]) for (const [z, h] of [[10.2, 4.4], [17.6, 4.6]]) pane(p, m + u, z, 1.1, h, v, { trim: null, head: 'round', curtain: null, bars: false, sill: false }); for (const u of [-r + .35, r - .35]) p.shift(0, 0, .25).rect(m + u - .35, 0, .7, high, { fill: v.c(dark(S, .06)), stroke: v.ink, sw: .6 }); }])) });
    // The upper stage and its pinnacles.
    T.house({ name: 'tower top', rect: [x - r + .5, y - r + .5, x + r - .5, y + r - .5], z: high + .6, low: 6.4, roof: { flat: .8 }, wall: stone, cope: S, reach: .3, fronts: Object.fromEntries('SNEW'.split('').map(k => [k, (p, v) => { const m = { S: x, N: -x, E: y, W: -y }[k]; for (const u of [-1.05, 1.05]) pane(p, m + u, .9, 1.1, 3.9, v, { trim: null, head: 'round', curtain: null, bars: false, sill: false }); }])) });
    for (const i of [-1, 1]) for (const j of [-1, 1]) { const u = x + i * (r - .9), w = y + j * (r - .9); T.add([u - .5, w - .5, u + .5, w + .5], [high + 7.9, top], s => { const q = T.tint([u, w, 0]); s.turned([[.45, high + 7.9], [.42, top - 3.4], [.6, top - 3.2], [0, top]], [u, w, 0], q(S), { hatch: false, line: .6 }); }, 'pinnacle'); }
  }
}
/** Everything that stands here. `bare`: as it is seen from inside the house, without it or anybody. */
function all(T, { bare = false, id } = {}) {
  T.sky(); const lay = g => { if (g.kind === 'pit') T.ground('earth', g.rect, { z: g.z, color: g.color, bands: 4 }); else if (g.kerbs) T.pavement(g.rect, { kerbs: g.kerbs, z: g.z }); else T.ground(g.kind, g.rect, { z: g.z, run: g.run, color: g.color }); };
  GROUNDS.filter(g => !g.z).forEach(lay); T.gutter([-60, STREET.kerb - .5, 44, STREET.kerb]).gutter([-60, STREET.far, 44, STREET.far + .5]); if (bare) T.s.poly([[-60, STREET.area, 0], [44, STREET.area, 0], [44, STREET.area, PAVE], [-60, STREET.area, PAVE]], { fill: T.tint([0, STREET.area, 0])('#6b6053') }); GROUNDS.filter(g => g.z).forEach(lay);
  for (const [i, b] of BLOCKS.entries()) { terrace(T, { ...b, rows: ROWS, plain: true, trim: PORTLAND, wood: WOODS[(i * 5) % 6], step: 0, railing: STREET.wall - STREET.front + (b.side === 'S' ? .05 : 0), reach: { [b.side]: .35 }, lit: 6, number: b.side === 'S' && b.rect[0] === -7 ? '12' : undefined }); const x = b.rect[0] + (b.rect[2] - b.rect[0]) * ((b.side === 'S' ? b.door : 2 - b.door) + .5) / b.bays; bridge(T, x, b.side, .45, .8); }
  church(T); { const r = RAILS[3]; T.rails(r.a, r.b, r.h, { z: .1 }); } for (const [x, y] of LAMPS) T.lamp([x, y]); for (const [x, y, h] of TREES) T.tree([x, y], h); T.pillarBox([-9.4, -3.75]);
  if (!bare) lodgings(T, { gates: id === 40 ? [48] : [] }); approach(T);
}
OUTSIDE.of.sidmouth = (s, { night }) => { const keep = s.glows; s.frame([0, 0, 0], TURN, () => { const T = new Town(s, { night, sun: SUN, seed: 6 }); all(T, { bare: true }); T.paint(); }); s.glows = keep; };

/** On the pavement, before the railings. */
export const STAND = { 40: { holmes: [5.1, -3.3], watson: [3.9, -3.6, false], lestrade: [6.5, -2.6], tricia: [5.95, -3.8, true], major: [2.5, -2.9, false] } };
export const sidmouthStreet = townScene(40, 'Sidmouth Street', view(40), { sun: SUN, gates: [48], haze: 120 }, T => { all(T, { id: 40 }); T.cabs({ front: { at: [-3.6, -6.3], heading: 0 }, back: { at: [-10.8, -6.3], heading: 0 } }); T.people(STAND[40], { z: PAVE }); }, { warm: [560, 380], wet: .8 });
