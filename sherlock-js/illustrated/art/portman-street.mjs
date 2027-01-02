// Room 45, Portman Street: from the carriageway, with the terrace running away to the right, towards the
// trees of Portman Square. The front is that of the plan (area/portman.mjs), turned round: here the street is
// before the houses, on the side of the eye, so X = -x and Y = -y. The sun of the morning is behind them.
import { HOUSES, STREET, eye } from '../area/portman.mjs';
import { standing } from './cast.mjs';
import { cabs, cabLights } from './hansom.mjs';
import { INK, Scene, arc, box2, dark, dice, mix, pale, ring, trace } from './kit.mjs';
import { NOW, at as hours, heavens, hue, turned } from './light.mjs';
import { around, cabRoom, watch } from './spots.mjs';
import { clouds, lamp, reflections, sash, sunDisc } from './street.mjs';

const KERB = -STREET.kerb, AREA = -STREET.area, IRON = '#1f2024', PAVE = STREET.pave, STONE = '#cbbf9f', BRASS = '#d9a441', FOG = () => hue('#e9dfc2', '#5d74bd');
const PLAN = HOUSES.portman, Z = PLAN.z, WIDE = PLAN.floors[0].rooms.find(r => r.id === 47).rects[0][2] + 3.8;
/** The bands of a front, from the plan: sill and top of the windows of each floor, on the road. */
const ROWS = PLAN.floors.map(f => { const o = f.windows.find(q => q.y === 0 && q.w > 1.15); return [Z + f.z + o.sill, o.top - o.sill, o.w]; });
const STRING = Z + PLAN.floors[1].z - .2, TOP = Z + PLAN.roofs[0].low, PARAPET = 1;

/** Our house, and the others down to the square. `doors` and `bays` are across the front, from the left. */
const OURS = { x: -WIDE, w: WIDE, doors: PLAN.floors[0].doors.filter(d => d.y === 0).map(d => ({ at: WIDE - d.x, gate: d.gate })), bays: [...new Set(PLAN.floors[0].windows.filter(o => o.y === 0).map(o => WIDE - o.x))], body: PLAN.wall, base: PLAN.wall, k: 1 };
const ROW = [OURS]; { const r = dice(45), looks = [['#b08a60', '#e6dcc0'], ['#ddd0ae', '#e9dfc4'], ['#a07652', '#e0d4b4'], ['#e6dfcb', '#efe8d4'], ['#b7935f', '#d9ccab'], ['#94704f', '#ddd0b0']], wood = ['#5a2430', '#26334f', '#2f4a3a', '#17161a']; let x = 0; for (let i = 0; x < 62; i++) { const n = i % 3 === 1 ? 3 : 2, w = n * 2.9 + .4 + r() * .5, step = w / n, bays = Array.from({ length: n }, (_, j) => step * (j + .5)); ROW.push({ x, w, bays, doors: [{ at: bays[i % 2 ? n - 1 : 0], wood: wood[i % 4] }], body: looks[i % 6][0], base: looks[i % 6][1], k: [.96, 1.02, .93, .99][i % 4], brick: looks[i % 6][0][1] < 'd' }); x += w; } }

export function portmanStreet(light) {
  const night = light === 'night', { at: [ex, ey, ez], yaw, ...lens } = eye(45), s = watch(new Scene({ camera: { at: [-ex, -ey, ez], yaw: yaw - 180, ...lens }, seed: 45 })), r = s.random, fog = FOG(), glows = [], lit = [];
  s.raw(`<rect width="1600" height="720" fill="${s.down(...heavens([0, .35, night && !NOW.sky ? .68 : .66], ['#9fbccb', '#d3dccb', '#f8ecc6'], ['#101c58', '#263f9c', '#8196d6']))}"/>`); sunDisc(s, 24, turned(180));
  if (night && !NOW.clouds) for (let i = 0; i < 70; i++) s.path(`M${Math.round(r.range(560, 1600))} ${Math.round(r.range(0, 280))}h.01`, { stroke: '#dfe6ff', sw: r.range(1, 2.4).toFixed(1), cap: 'round', op: r.range(.25, .8).toFixed(2) }); else s.group({ transform: 'translate(700 0)' }, () => clouds(s, r));
  square(s, night, fog); ground(s, r);
  for (const h of [...ROW].reverse()) { front(s, h, night, r, lit); const v = Math.min(.9, Math.max(0, (h.x + 1) * NOW.haze / 74) ** .8); if (v > .02) veil(s, h, fog, v); }
  for (const [i, x] of [40, 27.5, 15.5, 4].entries()) lamp(s, [x, KERB + .42], night, i < 3 ? Math.min(.8, x / 60 + .06) : 0, fog, glows);
  if (night) reflections(s, glows, r, NOW.key === 'night' ? 1.5 : .8); pillarBox(s, [1.3, KERB + .5]);
  const people = { holmes: [-4.85, -3.05], watson: [-5.75, -2.6], lestrade: [-1.6, -3.1, true], tricia: [-3.75, -2.5, true] }, go = { floor: (x, y) => y > AREA - .1 ? null : y > KERB ? PAVE : 0, start: people.holmes, people: [people.watson, people.lestrade, people.tricia].map(q => q.slice(0, 2)) }, slots = { front: { at: [5.4, -6.5], heading: 160 }, back: { at: [11.5, -5.2], heading: 172 } }; around(s, [], go);
  const waiting = cabs(s, slots, night, slot => around(s, [cabRoom(slots[slot].at, slots[slot].heading)], { ...go, avoid: Object.values(slots).map(q => cabRoom(q.at, q.heading)) }));
  standing(s, 'street', people);
  if (NOW.key === 'evening') {
    // The sun goes down over the square, at the end of the street.
    s.light('#8d7c98', () => { s.pool([1500, 430], 1150, 580, '#ffc890', 1); s.pool([760, 660], 1100, 240, '#c79a92', .7); for (const g of glows) { s.pool(g.at, g.k * 3.6, g.k * 3.2, '#ffd595', Math.min(.9, .4 + g.k / 170)); s.pool(g.foot, g.k * 2.6, g.k * .7, '#ffcf8a', .5); } for (const [p, k] of lit) s.pool(p, k * 1.6, k * 1.5, '#ffcf80', .8); cabLights(s, waiting, false); });
    for (const g of glows) { s.pool(g.at, g.k * 1.2, g.k * 1.2, '#ffdf9a', .5); s.pool(g.at, g.k * .38, g.k * .38, '#fffbe2', .9); } cabLights(s, waiting, true);
  } else if (NOW.key === 'dawn') s.light('#a2a8c4', () => { s.pool([1500, 400], 900, 480, '#ffe3d6', .9); s.pool([60, 240], 1000, 560, '#ffd9c4', .75); s.pool([800, 700], 1300, 260, '#d2c5cc', .7); });
  else if (NOW.key === 'afternoon') s.light('#b8aba6', () => { s.pool([1480, 380], 1050, 560, '#ffe9b4', 1); s.pool([800, 700], 1300, 260, '#eccd98', .75); s.pool([380, 200], 700, 420, '#e8d8bc', .5); });
  else if (night) {
    s.light('#4a5cae', () => { for (const g of glows) { s.pool(g.at, g.k * 4.2, g.k * 3.6, '#ffd28a', Math.min(1, .5 + g.k / 160)); s.pool(g.foot, g.k * 3, g.k * .8, '#ffcf8a', .7); } for (const [p, k] of lit) s.pool(p, k * 1.7, k * 1.6, '#ffcf80', .9); s.pool([420, 560], 620, 260, '#c3a57e', .5); cabLights(s, waiting, false); });
    for (const g of glows) { s.pool(g.at, g.k * 1.5, g.k * 1.5, '#ffdf9a', .62); s.pool(g.at, g.k * .4, g.k * .4, '#fffbe2', .95); } cabLights(s, waiting, true);
  } else s.light('#bdbac6', () => { s.pool([1500, 380], 900, 520, '#fff2cc', 1); s.pool([800, 700], 1300, 260, '#f3e7cb', .75); s.pool([380, 200], 700, 420, '#efe9dc', .55); });
  const f = s.soft(26); if (!NOW.gloom) s.group({ filter: f, op: night ? .5 : .55 }, () => { for (const [x, y, rx, ry, o] of [[1450, 470, 300, 40, .85], [1330, 520, 300, 18, .3]]) s.raw(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fog}" opacity="${o}"/>`); });
  return s.svg('Portman Street, before the house of Tricia Fender');
}

/** Portman Square at the end of the street: its trees over the railings, and the houses beyond them. */
function square(s, night, fog) {
  const far = s.plane([118, 40, 0], [0, -1, 0]), c = mix(hue('#b9ad92', '#3b509e'), fog, .5); for (let i = 0; i < 12; i++) { far.rect(i * 9, 0, 9, 14 + (i % 3) * .8, { fill: c, stroke: dark(c, .14), sw: .7 }); for (const z of [1.4, 5, 8.6]) for (const a of [1.5, 5.6]) far.rect(i * 9 + a, z, 1.7, 2.4, { fill: night && (i + z) % 4 < 1 ? '#f0c070' : dark(c, .12) }); }
  const d = dice(9); for (const [x, y, h, w] of [[92, -2, 15, 6], [84, -12, 14, 5.5], [76, 3, 15, 6], [74, -20, 13, 5]]) { const k = s.scale([x, y, 0]), [a, b] = s.project([x, y, 0]), t = [['#7f9a62', '#2b3f86'], ['#9db477', '#3a529c'], ['#bccb8c', '#4b66b0']].map(c => hue(...c)); s.line2([[a, b], [a, b - h * .6 * k]], { sw: .5 * k, stroke: hue('#8a7a5c', '#24326c') }); for (let i = 0; i < 46; i++) { const u = d.range(0, 6.28), m = Math.sqrt(d()); s.poly2(ring(a + Math.cos(u) * m * w * k, b - (h * .68 + Math.sin(u) * m * h * .3) * k, w * .24 * k, w * .2 * k, 9), { fill: mix(t[i < 18 ? 0 : i < 34 ? 1 : 2], fog, .25), stroke: mix(t[0], INK, .3), sw: .6 }); } }
}

function ground(s, r) {
  const f = s.floor(), road = '#8a7f70', p = s.floor(PAVE), slab = '#bdb29a', long = [], cross = [], ys = [KERB + .26, -3.1, -2.5, -1.95, AREA]; f.rect(-30, -24, 150, 24 + KERB, { fill: road });
  // Macadam, with the tracks of the wheels, small stones, and a gutter of setts.
  const ruts = []; for (const y of [-6.2, -7.7, -10.4, -11.9]) for (let x = -12; x < 60; x += 2.2) ruts.push([[x, y + r.range(-.07, .07)], [x + r.range(1.2, 2.6), y + r.range(-.07, .07)]]); f.lines(ruts, { stroke: dark(road, .3), sw: 2.4, op: .38 }); const grit = []; for (let i = 0; i < 420; i++) { const x = -8 + r() ** 1.6 * 34, y = r.range(-14, KERB - .5); grit.push(ring(x, y, r.range(.02, .05), r.range(.015, .035), 6)); } f.polys(grit, { fill: '#c7baa0', stroke: INK, sw: .4, op: .7 });
  f.rect(-30, KERB - .5, 150, .5, { fill: dark(road, .2), stroke: INK, sw: .8 }); const setts = []; for (let x = -12; x < 26; x += .22) setts.push([[x, KERB - .5], [x, KERB]]); f.lines([...setts, [[-30, KERB - .25], [80, KERB - .25]]], { sw: .8, op: .6 });
  s.plane([0, KERB, 0]).rect(-30, 0, 150, PAVE, { fill: '#968b76', stroke: INK }); p.rect(-30, KERB, 150, .26, { fill: '#d6ccb2', stroke: INK }).rect(-30, KERB + .26, 150, -KERB - .26, { fill: slab, stroke: INK });
  ys.forEach((y, k) => { long.push([[-20, y], [80, y]]); if (ys[k + 1]) for (let x = -14 + k * .41; x < 40; x += 1.02) cross.push([[x, y], [x, ys[k + 1]]]); }); for (let x = -14; x < 40; x += 1.3) cross.push([[x, KERB], [x, KERB + .26]]); p.lines([...long, ...cross], { sw: 1, op: .6 }); const stain = []; for (let i = 0; i < 22; i++) stain.push(box2(-8 + r.range(0, 22), ys[Math.floor(r() * 4)] + .02, 1, .5)); p.polys(stain, { fill: '#8a7f68', op: .2 });
  // The iron plates over the coal holes, one before each house.
  for (const h of ROW.slice(0, 5)) { const x = h.x + h.w * (h === OURS ? .62 : .5), y = -2.2; p.poly(ring(x, y, .19, .19, 24), { fill: '#5b5954', stroke: INK, sw: 1 }).poly(ring(x, y, .13, .13, 20), { stroke: '#a39a86', sw: 1 }).lines([0, 45, 90, 135].map(a => { const c = Math.cos(a / 57.3) * .12, d = Math.sin(a / 57.3) * .12; return [[x - c, y - d], [x + c, y + d]]; }), { stroke: '#a39a86', sw: .8 }); }
}

const solid = (s, [x, y, z], [w, d, h], c, near = true) => { s.box([x, y, z], [w, d, h], c, { hatch: false, line: near ? .9 : .6 }); const e = Math.min(0, y + d); s.poly([[x, y, z], [x + w, y, z], [x + w, e, z], [x, e, z]], { fill: dark(c, .32), stroke: INK, sw: near ? .8 : .5 }); };

function front(s, h, night, r, lit) {
  const { x, w, k, body, base, bays, doors } = h, own = h === OURS, near = x < 14, mid = x < 32, p = s.plane([x, 0, 0]), lz = z => PAVE + (z - PAVE) * k, top = lz(TOP), str = lz(STRING), trim = pale(base, .22), n = Math.abs(Math.round(x * 7));
  // Chimneys, over the parapet; the roof does not show from the street.
  for (const [a, b] of [[.15, 1.3], [w - 1.45, 1.3]]) { s.box([x + a, 1.6, top + PARAPET - .2], [b, .8, 1.9], mix('#a8805c', FOG(), Math.min(.8, Math.max(0, x / 70))), { hatch: near }); if (mid) for (let i = 0; i < 4; i++) s.turned([[.1, 0], [.085, .5], [.11, .56]], [x + a + .2 + i * .3, 2, top + PARAPET + 1.7], '#b5623a', { hatch: false, line: .8 }); }
  p.rect(0, PAVE, w, top - PAVE, { fill: body, stroke: INK, sw: 1.2 }).rect(0, top, w, PARAPET, { fill: base, stroke: INK, sw: 1 });
  if (h.brick && mid) { const l = [], t = [], v = []; for (let z = str + .2, i = 0; z < top; z += near ? .15 : .4, i++) { l.push([[0, z], [w, z]]); if (near) for (let a = (i % 2) * .11; a < w - .2; a += .225) { if (x < 8) v.push([[a, z], [a, z + .15]]); if (r() < .05) t.push(box2(a, z, .225, .15)); } } p.lines(l, { sw: near ? .6 : .5, op: .36 }).lines(v, { sw: .5, op: .26 }).polys(t, { fill: dark(body, .35), op: .4 }); }
  // The ground floor in channelled stucco, and a band over it.
  p.rect(0, PAVE, w, str - PAVE, { fill: base, stroke: INK, sw: 1 }); if (mid) { const l = []; for (let z = .56, i = 0; z < str - .1; z += .4, i++) { l.push([[0, z], [w, z]]); if (near) for (let a = (i % 2) * .5; a < w; a += 1) l.push([[a, z], [a, Math.min(str, z + .4)]]); } p.lines(l, { sw: 1.2, op: .42 }); if (near) p.lines(l.map(q => q.map(([a, b]) => [a + .015, b - .02])), { stroke: '#fff6dc', sw: .8, op: .5 }); }
  if (near) { const soot = []; for (let i = 0; i < 46; i++) { const a = r() * w, z = [str, top][i % 2]; soot.push([[a, z - .05], [a, z - r.range(.2, 1)]]); } p.lines(soot, { sw: 1, op: .2 }); }
  // Windows: tall on the first floor, with a cornice on brackets, and lower and lower above.
  const shades = [.22, 0, .4, .3, .12];
  ROWS.forEach(([sill, high, wide], f) => bays.forEach((c, i) => {
    if (!f && doors.some(d => Math.abs(d.at - c) < .8)) return; const W = Math.min(wide, w / bays.length - 1.1), a = c - W / 2, b = lz(sill), H = high * k, on = night && f && (own ? f === 1 && i === 2 : (n + i * 5 + f * 3) % 7 < 2); if (own || !h.brick) p.rect(a - .22, b - .06, W + .44, H + .3, { fill: trim, stroke: INK, sw: .9 }); else p.poly([[a - .1, b + H + .02], [a + W + .1, b + H + .02], [a + W + .2, b + H + .3], [a - .2, b + H + .3]], { fill: '#c07a4c', stroke: INK, sw: .8 });
    // What hangs behind the glass: a half curtain on the ground floor, the drapes with their tie-backs, the pelmet.
    const hung = () => { const cu = ['#efe6cc', '#c9b48a', '#a9b7a4'][(n + f) % 3], op = NOW.key === 'night' && !on ? .45 : .88; if (!f) p.rect(a, b, W, H * .47, { fill: '#f6efdc', stroke: INK, sw: .6, op: NOW.key === 'night' ? .25 : .55 }); for (const m of [0, 1]) { const X = v => a + W * (m ? 1 - v : v), at = l => l.map(([u, v]) => [X(u), b + v * H]); p.poly(at(trace('M0 1 L.47 1 C.46 .78 .34 .54 .13 .44 C.2 .3 .21 .14 .2 0 L0 0 Z', 7)), { fill: cu, stroke: INK, sw: .7, op }).lines([at([[.14, 1], [.1, .46], [.09, 0]]), at([[.3, 1], [.12, .47], [.15, 0]])], { sw: .6, op: .5 }).line(at([[0, .45], [.13, .44]]), { sw: 2, stroke: '#a5702e' }); } p.rect(a, b + H * .9, W, H * .1, { fill: cu, stroke: INK, sw: .6, op }); };
    sash(p, a, b, W, H, { night, lit: on, detail: mid, rows: f === 1 ? 4 : f ? 2 : 4, cols: f === 1 ? 2 : 2, blind: shades[(n + i + f * 2) % 5], inside: near ? hung : null }); if (on) lit.push([p.screen(c, b + H / 2), s.scale(p.at(c, b)) * W]);
    if (f === 1 && mid) { const X = x + a - .3, y = b + H + .26; solid(s, [X - .06, -.32, y], [W + .72, .32, .12], trim, near); for (const u of [0, W + .42]) s.loft([X + u, X + u + .18].map(t => [[0, y], [.26, y], [.24, y - .1], [.1, y - .22], [0, y - .3]].map(([o, z]) => [t, -o, z])), trim, { gap: 9 }); }
  }));
  // The band, and the cornice under the parapet, on its blocks.
  solid(s, [x, -.16, top + PARAPET], [w, .5, .12], trim, near); solid(s, [x, -.46, top], [w, .46, .2], trim, near); solid(s, [x, -.14, str], [w, .14, .2], trim, near); solid(s, [x, -.1, lz(8)], [w, .1, .14], h.brick ? trim : trim, near); if (near) for (let a = .2; a < w; a += .42) s.box([x + a, -.34, top - .2], [.16, .34, .2], trim, { hatch: false, line: .7 });
  const dug = areas(s, h, near, mid); for (const d of doors) entrance(s, p, h, d, night, near, mid, lit);
  dug();
}

/** A door on the street: its pilasters and its cornice on consoles, the fanlight, the steps over the area. */
function entrance(s, p, { x }, { at: c, gate, wood = '#24505a' }, night, near, mid, lit) {
  const w = 1.1, a = c - w / 2, b = Z, h = 2.3, fan = [Z + 2.42, .53], trim = '#f1e9d4', q = p.shift(0, 0, .06), others = !gate, g = p.shift(0, 0, .02);
  // The recess, dark, and what is over the door.
  g.rect(a - .1, b - .02, w + .2, h + .72, { fill: trim, stroke: INK, sw: 1 }).rect(a, b, w, h + .65, { fill: '#17131a', stroke: INK, sw: 1 }).rect(a, b + h, w, .12, { fill: trim, stroke: INK, sw: .8 }).rect(a + .04, fan[0], w - .08, fan[1], { fill: night ? others && x < 0 ? '#ffd27a' : hue('#7f8a8c', '#33407c') : hue('#7f8a8c', '#7f8a8c'), stroke: trim, sw: near ? 2 : 1 });
  if (near) { g.lines([-.36, -.18, 0, .18, .36].map(u => [[c, fan[0]], [c + u * 1.4, fan[0] + fan[1]]]), { stroke: trim, sw: 2 }).poly(arc(c, fan[0], .17, .15, 0, 180, 10), { fill: trim, stroke: INK, sw: .7 }); }
  const leaf = t => { t.rect(0, 0, w, h, { fill: wood, stroke: INK, sw: 1.2 }); if (!near) return; for (const [u, v, m, n] of [[.1, .06, .36, .24], [.54, .06, .36, .24], [.1, .36, .36, .34], [.54, .36, .36, .34], [.1, .76, .36, .18], [.54, .76, .36, .18]]) t.panel(u * w, v * h, m * w, n * h, mix(wood, '#8a8f98', .14), { bevel: .03 }); const k = t.shift(0, 0, .03); k.poly(ring(w / 2, h * .73, .05, .075, 12), { fill: BRASS, stroke: INK, sw: .8 }).poly(ring(w / 2, h * .69, .05, .055, 12), { stroke: INK, sw: 4.6 }).poly(ring(w / 2, h * .69, .05, .055, 12), { stroke: BRASS, sw: 2.8 }).rect(w / 2 - .13, h * .33, .26, .07, { fill: BRASS, stroke: INK, sw: .8 }).poly(ring(w - .1, h * .46, .035, .035, 10), { fill: BRASS, stroke: INK, sw: .8 }); };
  if (gate) {
    s.group({ 'data-gate': gate, 'data-state': 'closed' }, () => leaf(g.shift(a, b, .01)));
    // Open: the hall behind it, grey-blue, with its boards, and the leaf turned in, against the wall on the right.
    s.group({ 'data-gate': gate, 'data-state': 'open', display: 'none' }, () => { const paint = night ? '#26345e' : '#8ea4b2', hole = [[a, b], [a + w, b], [a + w, b + h], [a, b + h]]; s.clip2(hole.map(o => g.screen(...o)), () => { const back = s.plane([x, 5, 0]), wall = s.plane([x + c + 1.4, 0, 0], [0, 1, 0]), fl = s.floor(b); back.rect(c - 3, b, 8, 3.3, { fill: paint }).rect(c - 3, b, 8, 1.05, { fill: dark(paint, .2), stroke: INK, sw: .8 }).rect(c - .8, b, 1.1, h, { fill: '#5b3520', stroke: INK }); wall.rect(0, b, 5, 3.3, { fill: dark(paint, .12), stroke: INK, sw: .8 }).rect(0, b, 5, 1.05, { fill: dark(paint, .28), stroke: INK, sw: .8 }); fl.rect(x + c - 1.4, 0, 2.8, 5, { fill: night ? '#3a2a3a' : '#8d6a45', stroke: INK }).lines([-.9, -.5, -.1, .3, .7, 1.1].map(u => [[x + c + u, 0], [x + c + u, 5]]), { sw: .7, op: .6 }); leaf(s.plane([x + a + w, .02, b], [-.12, 1, 0])); }); g.poly(hole, { stroke: INK, sw: 1.4 }); });
  } else leaf(g.shift(a, b, .01));
  // The case: a flat hood with its lead, a pilaster on each side, and consoles under the hood.
  if (near) s.box([x + a - .5, -.5, b + h + .86], [w + 1, .5, .08], '#8d8f96', { hatch: false }); solid(s, [x + a - .55, -.6, b + h + .7], [w + 1.1, .6, .16], trim, near);
  for (const u of [a - .42, a + w + .12]) { s.box([x + u, -.14, PAVE], [.3, .14, b + h + .62 - PAVE], trim, { hatch: false, line: near ? .9 : .6 }); if (near) q.shift(0, 0, .09).lines([.08, .15, .22].map(m => [[u + m, b + .25], [u + m, b + h + .1]]), { sw: .8, op: .55 }); if (mid) s.loft([x + u + .04, x + u + .26].map(t => [[.14, b + h + .7], [.5, b + h + .7], [.46, b + h + .58], [.28, b + h + .44], [.24, b + h + .24], [.14, b + h + .2]].map(([o, z]) => [t, -o, z])), trim, { gap: 9 }); }
  if (mid) { s.box([x + a - .3, AREA, PAVE], [w + .6, -AREA, .02], STONE, { hatch: false }); s.box([x + a - .3, -.85, PAVE + .02], [w + .6, .85, .135], STONE, { hatch: false }); s.box([x + a - .3, -.45, PAVE + .155], [w + .6, .45, .155], STONE, { hatch: false }); if (near) { const f = s.floor(PAVE + .023); f.rect(x + a + .1, AREA + .08, w - .2, .42, { fill: '#8a5a3a', stroke: INK, sw: .8 }); } } void lit;
}

/** The areas before the basement, and what comes after the steps: their railings, and the rails that go back to the wall. */
function areas(s, { x, w, doors }, near, mid) {
  const f = s.floor(PAVE + .004), gaps = doors.map(d => [d.at - .87, d.at + .87]).sort((a, b) => a[0] - b[0]), runs = []; let a = 0; for (const [m, n] of gaps) { if (m > a + .1) runs.push([a, m]); a = n; } if (w > a + .1) runs.push([a, w]);
  for (const [m, n] of runs) f.rect(x + m, AREA + .08, n - m, -AREA - .1, { fill: '#1b1613', stroke: INK, sw: .9 });
  return () => { const side = u => { const q = s.plane([x + u, AREA, PAVE], [0, 1, 0]), l = []; for (let y = .15; y < -AREA - .1; y += .15) l.push([[y, .1], [y, 1.1]]); q.lines(l, { stroke: IRON, sw: 2.8 }).lines([[[0, 1], [-AREA - .06, 1]], [[0, .2], [-AREA - .06, .2]]], { stroke: IRON, sw: 3.6 }); };
  if (near) for (const [m, n] of gaps) { if (m > .1) side(m); if (n < w - .1) side(n); }
  const p = s.plane([x, AREA, PAVE]), h = 1.1; for (const [m, n] of runs) { const l = [], tip = [], knop = []; if (near) p.rect(m, 0, n - m, .1, { fill: STONE, stroke: INK, sw: .9 }); for (let u = m + .06; u < n; u += mid ? .145 : .3) { l.push([[u, .08], [u, h]]); if (near) { tip.push([[u - .03, h + .02], [u, h + .17], [u + .03, h + .02], [u, h - .03]]); knop.push(ring(u, h * .5, .026, .026, 7)); } } p.lines(l, { stroke: IRON, sw: near ? 3 : 1.4 }).polys(tip, { fill: IRON, stroke: INK, sw: .5 }).polys(knop, { fill: IRON }).lines([[[m, h - .1], [n, h - .1]], [[m, .2], [n, .2]]], { stroke: IRON, sw: near ? 4 : 1.8 }); }
  if (near) for (const u of gaps.flat()) if (u > .1 && u < w - .1) s.turned([[.055, 0], [.065, .05], [.04, .1], [.04, h - .05], [.065, h], [.035, h + .05], [.075, h + .16], [.055, h + .24], [0, h + .34]], [x + u, AREA, PAVE], '#2a2a30', { shine: .2 }); };
}

/** The haze between us and a house: over all of it, as one shape. */
function veil(s, { x, w, k }, fog, v) {
  const X = x + w, top = PAVE + (TOP - PAVE) * k, up = top + PARAPET + .12, turn = q => q.reduce((a, [u, z], n) => { const [m, o] = q[(n + 1) % q.length]; return a + u * o - m * z; }, 0) < 0 ? q.reverse() : q, parts = [[[x, 0, 0], [X, 0, 0], [X, 0, up], [x, 0, up]], [[x, -.46, top], [X, -.46, top], [X, -.46, top + .2], [x, -.46, top + .2]], [[x, 0, top], [X, 0, top], [X, -.46, top], [x, -.46, top]], [[x, AREA, 0], [X, AREA, 0], [X, AREA, 1.4], [x, AREA, 1.4]], [[x, 0, 0], [X, 0, 0], [X, AREA, 0], [x, AREA, 0]]];
  s.path(parts.map(q => Scene.d(turn(q.map(p => s.project(p))), true)).join(''), { fill: fog, op: v.toFixed(2) });
}

/** A letter box of the Post Office: a red drum with a black foot and a cap, and the slit under it. */
function pillarBox(s, [x, y]) {
  s.poly(ring(x + .1, y - .06, .42, .3, 24).map(p => [...p, PAVE + .003]), { fill: '#100a0c', op: .3 }); s.turned([[.29, 0], [.29, .2], [.25, .22]], [x, y, PAVE], '#1d1b1f', { shine: .3 }); s.turned([[.25, .22], [.25, 1.3], [.29, 1.32], [.31, 1.38], [.31, 1.44], [.24, 1.53], [.02, 1.6]], [x, y, PAVE], '#b3262c', { shine: .5 });
  const e = s.camera.at, d = Math.atan2(e[1] - y, e[0] - x) + .22, n = [Math.cos(d), Math.sin(d)], q = s.plane([x + n[0] * .252, y + n[1] * .252, PAVE], [-n[1], n[0], 0]); q.rect(-.13, 1.14, .26, .05, { fill: '#17131a', stroke: INK, sw: .8 }).rect(-.1, .78, .2, .24, { fill: '#f4ecd6', stroke: INK, sw: .9 }).lines([.96, .92, .88, .84].map(z => [[-.07, z], [.07, z]]), { sw: .8 }).rect(-.15, .34, .3, .72, { stroke: INK, sw: 1 }).text('V R', 0, .52, .13, { 'text-anchor': 'middle', fill: '#e9c56a', 'font-weight': 700 }); void trace;
}
