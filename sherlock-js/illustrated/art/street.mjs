// Room 5, Baker Street: from the carriageway, looking north-west. The front of
// 221B lies on y = 0; x runs east, the terrace runs away to the west.
import { standing } from './cast.mjs';
import { cabs, cabLights } from './hansom.mjs';
import { INK, Scene, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';
import { around, cabRoom, watch } from './spots.mjs';
import { BRASS, PALMETTE, ROOM } from './house-221b.mjs';
import { FOG, NOW, SUN, at as hours, heavens, hue } from './light.mjs';

const HOUSE = 6.1, EAST = .1, KERB = -3.75, AREA = -1.35, TOP = 12.6, GROUND = 3.75;
const STUCCO = '#e4d8ba', BRICK = '#a98352', IRON = '#1c1a1b', GREEN = '#29473a';

/** Where people stand on the pavement, in the frame of the plan (../area/baker.mjs), which is that of this picture. */
export const STAND = { 5: { holmes: [-3.42, -2.5, true], watson: [-5.1, -2.95], lestrade: [-2.55, -2.02, true], tricia: [-4.69, -2.23] } };

export function street(light) {
  const s = watch(new Scene({ camera: { at: [0, -6.6, 1.62], yaw: -49, f: 720, hy: 486, cx: 800 }, seed: 5 })), night = light === 'night', r = s.random;
  const fog = NOW.gloom ? FOG : hue('#ead9ab', '#5d74bd'), glows = [];
  s.raw(`<rect width="1600" height="720" fill="${s.down(...heavens([0, .35, .68], ['#a9b0aa', '#dccfa2', '#f8e6b4'], ['#101c58', '#263f9c', '#8196d6']))}"/>`);
  sunDisc(s); if (!night || NOW.clouds) clouds(s, r); else for (let i = 0; i < 60; i++) s.path(`M${Math.round(r.range(0, 900))} ${Math.round(r.range(0, 260))}h.01`, { stroke: '#dfe6ff', sw: r.range(1, 2.4).toFixed(1), cap: 'round', op: r.range(.25, .8).toFixed(2) });
  skyline(s, night, fog); ground(s, night, r);

  // The terrace, from the far end to our door; each house a little more in the fog.
  const count = 11; for (let i = count; i >= 0; i--) {
    const x = EAST - HOUSE * (i + 1), far = -x; house(s, x, i, night, r, glows);
    const veil = NOW.gloom ? 0 : Math.min(.93, Math.max(0, (far - 7) * NOW.haze / 62) ** .72); if (veil) { // Exactly the house and what juts out of it, as one shape: no seams between one veil and the next.
      const X = x + HOUSE, g = GROUND, b = g + 1.05, D = -.85, parts = [[[x, 0, 0], [X, 0, 0], [X, 0, TOP + .02], [x, 0, TOP + .02]], [[x, D, g], [X, D, g], [X, D, b], [x, D, b]], [[x, 0, g], [X, 0, g], [X, D, g], [x, D, g]], [[x, AREA, 0], [X, AREA, 0], [X, AREA, i < 3 ? 1.4 : 1.27], [x, AREA, i < 3 ? 1.4 : 1.27]], [[x, 0, 0], [X, 0, 0], [X, AREA, 0], [x, AREA, 0]]];
      if (i < 3) for (const u of [.5, .66]) parts.push([[x + u, 0, g], [x + u, D + .12, g], [x + u, D + .12, g - .1], [x + u, 0, g - .44]]);
      const turn = q => q.reduce((a, [u, v], n) => { const [m, o] = q[(n + 1) % q.length]; return a + u * o - m * v; }, 0) < 0 ? q.reverse() : q;
      s.path(parts.map(q => Scene.d(turn(q.map(p => s.project(p))), true)).join(''), { fill: fog, op: veil.toFixed(2) }); }
    if (i % 2 === 1) { const lx = x + 4.7; lamp(s, [lx, KERB + .4], night, i === 1 ? 0 : Math.min(.85, (-lx - 6) / 70 + .1), fog, glows); }
  }
  const front = s.plane([EAST - HOUSE, 0, 0]), lit = front.screen(3.75 + .62, 5.3), landing = front.screen(.95 + .62, 5.5);
  // The far fog and the far lamps on the wet road lie behind whatever stops at the kerb.
  const behind = g => g.foot[0] < 480; mist(s, night, fog, true); if (night) reflections(s, glows.filter(behind), r, 1.5);
  // Where Holmes goes to look at the door, on the pavement before the railings, and at the cabs, on the road.
  const go = { floor: (x, y) => y < AREA - .1 ? 0 : null, start: STAND[5].holmes.slice(0, 2), people: [STAND[5].watson, STAND[5].tricia].map(q => q.slice(0, 2)) }, slots = { front: { at: [-9.9, -6.9], heading: 25 }, back: { at: [-12.6, -4.75], heading: 10 } }; around(s, [], go);
  const waiting = cabs(s, slots, night, slot => around(s, [cabRoom(slots[slot].at, slots[slot].heading)], { ...go, avoid: Object.values(slots).map(q => cabRoom(q.at, q.heading)) }));
  standing(s, 'street', STAND[5]);

  // Light.
  if (NOW.key === 'evening') {
    // The sun goes down at the end of the street, and only the tops of the houses still have some of it.
    const p = s.plane([0, 0, 0]);
    s.light('#8d7c98', () => {
      s.pool([150, 430], 1000, 560, '#ffcf98', 1); s.group({ filter: s.soft(16), style: 'mix-blend-mode:screen' }, () => s.poly([[-80, 6.2], [-20, 8.2], [EAST + 1, 9.6], [EAST + 1, TOP], [-80, TOP]].map(([a, b]) => p.at(a, b)), { fill: '#d08a5c' })); s.pool([760, 650], 1100, 240, '#c79a92', .7);
      for (const g of glows) { s.pool(g.at, g.k * 3.6, g.k * 3.2, '#ffd595', Math.min(.9, .4 + g.k / 170)); s.pool(g.foot, g.k * 2.6, g.k * .7, '#ffcf8a', .5); }
      s.pool(lit, 200, 180, '#ffcf80', .85); s.pool(landing, 100, 140, '#e9a75c', .6); s.pool([1010, 330], 300, 260, '#ffd9a0', .5); cabLights(s, waiting, false);
    });
    for (const g of glows) { s.pool(g.at, g.k * 1.2, g.k * 1.2, '#ffdf9a', .5); s.pool(g.at, g.k * .38, g.k * .38, '#fffbe2', .9); }
    cabLights(s, waiting, true); reflections(s, glows.filter(g => !behind(g)), r, .7);
  } else if (night) {
    s.light('#4d5fb0', () => {
      for (const g of glows) s.pool(g.at, g.k * 4.2, g.k * 3.6, '#ffd28a', Math.min(1, .5 + g.k / 160)); for (const g of glows) s.pool(g.foot, g.k * 3, g.k * .8, '#ffcf8a', .7);
      s.pool(lit, 210, 190, '#ffcf80', .95); s.pool(landing, 110, 150, '#e9a75c', .8); s.pool([1010, 330], 300, 260, '#ffd9a0', .55); cabLights(s, waiting, false);
    });
    for (const g of glows) { s.pool(g.at, g.k * 1.5, g.k * 1.5, '#ffdf9a', .62); s.pool(g.at, g.k * .4, g.k * .4, '#fffbe2', .95); }
    cabLights(s, waiting, true); reflections(s, glows.filter(g => !behind(g)), r);
  } else {
    // How far down the sun comes on the fronts: the houses across the street are in its way.
    const p = s.plane([0, 0, 0]), low = hours({ dawn: [7.6, 7.4, 6.9, 6.6], morning: [5.2, 5.1, 4.4, 4.2], afternoon: [3.2, 3.3, 3.7, 3.9] }), sun = [[-80, low[0]], [-7, low[1]], [-6, low[2]], [EAST + 1, low[3]], [EAST + 1, TOP], [-80, TOP]], soft = s.soft(NOW.key === 'dawn' ? 16 : 6);
    if (NOW.key === 'dawn') s.light('#9aa1bd', () => { s.group({ filter: soft, style: 'mix-blend-mode:screen' }, () => s.poly(sun.map(([a, b]) => p.at(a, b)), { fill: '#c99c86' })); s.pool([200, 380], 900, 480, '#ffe3d6', .9); s.pool([900, 640], 1100, 260, '#cdbfc8', .6); s.pool([1500, 300], 640, 520, '#ffd9c4', .55); });
    else if (NOW.key === 'afternoon') s.light('#b3a6a2', () => { s.group({ filter: soft, style: 'mix-blend-mode:screen' }, () => s.poly(sun.map(([a, b]) => p.at(a, b)), { fill: '#ffe4a6' })); s.pool([160, 400], 900, 520, '#ffe9b4', 1); s.pool([800, 640], 1100, 260, '#ecc992', .65); s.pool([1200, 420], 520, 330, '#e0c092', .5); });
    else s.light('#a79fae', () => { s.group({ filter: soft, style: 'mix-blend-mode:screen' }, () => s.poly(sun.map(([a, b]) => p.at(a, b)), { fill: '#ffeec2' })); s.pool([220, 420], 760, 460, '#ffedbf', .95); s.pool([900, 640], 1100, 260, '#e6cda2', .55); s.pool([1200, 420], 520, 330, '#dcc6a2', .5); });
  }
  mist(s, night, fog, false);
  return s.svg('Baker Street, outside number 221B');
}

/** The low sun of the morning and of the evening, where the street lets it be seen: behind whatever stands before it. */
export function sunDisc(s, R = 24, SUN = NOW.sun) {
  const v = [SUN[0] * s.cos - SUN[1] * s.sin, SUN[0] * s.sin + SUN[1] * s.cos, SUN[2]]; if (!NOW.disc || v[1] < .2) return; const [x, y] = s.flat(v); if (x < -R * 4 || x > s.width + R * 4 || y < -R) return;
  s.pool([x, y], R * 14, R * 11, NOW.disc[1], .8, { mode: 'normal' }); s.poly2(ring(x, y, R, R, 30), { fill: NOW.disc[0] });
}

export function clouds(s, r) { const f = s.soft(14); for (let i = 0; i < 9; i++) s.raw(`<ellipse cx="${Math.round(r.range(0, 900))}" cy="${Math.round(r.range(20, 300))}" rx="${Math.round(r.range(120, 300))}" ry="${Math.round(r.range(8, 26))}" fill="${r.pick(NOW.clouds ?? ['#fff0c8', '#8f979a', '#f3dda4'])}" opacity=".45" filter="${f}"/>`); }

function skyline(s, night, fog) {
  if (NOW.gloom) return; // Nobody sees as far as that.
  const c = hue('#d3c08f', '#4e64b2'), c2 = hue('#bda877', '#3b509e');
  // A steeple and chimneys at the end of the road, then the far side of the street.
  s.poly2([[232, 494], [232, 372], [238, 366], [247, 296], [256, 366], [262, 372], [262, 494]], { fill: c, stroke: c2, sw: 1 }); s.line2([[247, 296], [247, 284]], { stroke: c2, sw: 1.5 }).line2([[242, 289], [252, 289]], { stroke: c2, sw: 1.5 }); s.poly2(ring(247, 388, 5, 5), { stroke: c2, sw: 1 });
  s.poly2([[150, 494], [150, 412], [170, 412], [170, 402], [178, 402], [178, 412], [205, 412], [205, 424], [290, 424], [290, 494]], { fill: c, stroke: c2, sw: .8 });
  const p = s.plane([0, -19, 0], [-1, 0, 0]); for (let i = 26; i >= 9; i--) { const a = i * HOUSE, h = TOP + (i % 3) * .5; p.rect(a, 0, HOUSE, h, { fill: mix(c2, hue('#8d7a58', '#1b2a6a'), Math.max(0, (22 - i) / 24)), stroke: c2, sw: .8 }); for (const z of [1, 4.4, 7.6, 10]) for (const q of [.8, 3.4]) p.rect(a + q, z, 1.3, 1.9, { fill: night && (i * 3 + z * 2 + q) % 5 < 1.3 ? '#f0c070' : c2, op: .75 }); p.rect(a + .4, h, 1.4, 1.3, { fill: c2 }); }
}

function ground(s, night, r) {
  const f = s.floor(), road = '#7a7064', slab = '#b3a78e'; f.rect(-90, -20, 95, 20 + KERB, { fill: road });
  // Setts, wet and slightly crowned.
  const joint = [], shine = []; for (let y = KERB - .3, n = 0; y > -15; y -= .19, n++) { joint.push([[-60, y], [3, y]]); for (let x = -24 + (n % 2) * .12; x < 1; x += .24) { if (x + 24 < r() * 9 || (-x > 9 && n % 2)) continue; joint.push([[x, y], [x, y - .19]]); if (r() < .09) shine.push(box2(x + .02, y - .17, .2, .15)); } }
  f.lines(joint, { sw: .8, op: .5 }); f.polys(shine, { fill: '#e9dfc4', op: .35 }); f.hatch(box2(-60, -19, 60, 12), { angle: 0, gap: .4, op: .3 });
  f.rect(-90, KERB - .3, 95, .3, { fill: dark(road, .25), stroke: INK }).lines([[[-60, KERB - .15], [3, KERB - .15]]], { stroke: '#d9cfae', sw: 1.6, op: .5 });
  // Kerb and paving.
  s.plane([0, KERB, 0]).rect(-90, 0, 95, .14, { fill: '#8f8571', stroke: INK }); const p = s.floor(.14); p.rect(-90, KERB, 95, .22, { fill: '#cfc4a8', stroke: INK }).rect(-90, KERB + .22, 95, -KERB - .22, { fill: slab, stroke: INK });
  const flag = []; for (const y of [KERB + .22, -2.95, -2.35, -1.8]) flag.push([[-60, y], [3, y]]); for (let k = 0; k < 4; k++) for (let x = -34 + k * .37; x < 1; x += .95) flag.push([[x, [KERB + .22, -2.95, -2.35, -1.8][k]], [x, [-2.95, -2.35, -1.8, AREA][k]]]); for (let x = -40; x < 1; x += 1.4) flag.push([[x, KERB], [x, KERB + .22]]);
  p.lines(flag, { sw: 1, op: .65 }); const stain = []; for (let i = 0; i < 26; i++) stain.push(box2(-r.range(1, 14), r.range(KERB + .3, AREA - .5), r.range(.3, .8), r.range(.2, .5))); p.polys(stain, { fill: '#7f755f', op: .2 });
}

/** The sky that a pane shows. */
const glass = () => hours({ dawn: '#f0c6b8', evening: '#f2a878', morning: '#d8cfae', night: '#d8cfae' });
/** A sash window. `inside` draws what hangs behind the glass: from the street the bars are in front of it. */
export function sash(p, a, b, w, h, { lit, night, rows = 4, cols = 3, detail = true, blind, inside } = {}) {
  p.rect(a - .1, b - .02, w + .2, h + .12, { fill: '#e9dfc4', stroke: INK, sw: .9 }); p.rect(a, b, w, h, { fill: lit ? '#ffcb6b' : hue('#6e7470', '#27346f'), stroke: INK, sw: .8 });
  if (!lit && NOW.key !== 'night') p.poly([[a, b + h * .3], [a + w, b + h * .62], [a + w, b + h], [a, b + h]], { fill: glass(), op: .55 });
  if (blind) p.rect(a, b + h * (1 - blind), w, h * blind, { fill: lit ? '#ffe2a2' : '#cfc09a', stroke: INK, sw: .6 }); inside?.();
  const bars = []; for (let i = 1; i < cols; i++) bars.push([[a + w * i / cols, b], [a + w * i / cols, b + h]]); for (let i = 1; i < rows; i++) bars.push([[a, b + h * i / rows], [a + w, b + h * i / rows]]); if (detail) p.lines(bars, { stroke: '#e9dfc4', sw: 2.6 }).lines(bars, { sw: .5, op: .5 }); p.rect(a, b + h / 2 - .025, w, .05, { fill: '#e9dfc4', stroke: INK, sw: .5 });
  p.rect(a - .16, b - .2, w + .32, .1, { fill: '#3a2c22', op: .4 }); p.shift(0, 0, .08).rect(a - .16, b - .12, w + .32, .1, { fill: STUCCO, stroke: INK, sw: .9 });
}

function house(s, x, i, night, r, glows) {
  const p = s.plane([x, 0, 0]), near = i < 3, mid = i < 6, own = i === 0, brick = mix(BRICK, ['#8a5a3a', '#6f5a3e', '#b9965e'][i % 3], own ? 0 : .3), stucco = mix(STUCCO, ['#c9b48a', '#d8d2c0', '#bfae92'][i % 3], own ? 0 : .55);
  // Chimneys stand on the party walls, already the colour of the fog that covers them.
  const veiled = c => mix(c, hue('#ead9ab', '#5d74bd'), Math.min(.93, Math.max(0, (-x - 7) * NOW.haze / 62) ** .72));
  for (const [a, w] of [[.2, 1.1], [HOUSE - 1.3, 1.1]]) { if (mid) for (let k = 0; k < 4; k++) s.turned([[.09, 0], [.08, .4], [.1, .45]], [x + a + .16 + k * .26, .6, TOP + 1.3], veiled('#b5623a'), { hatch: false, line: .8 }); s.box([x + a, .3, TOP - .4], [w, .6, 1.7], veiled(brick), { hatch: near }); }
  p.rect(0, .14, HOUSE, TOP - .14, { fill: brick, stroke: INK, sw: 1.2 });
  if (mid) { const l = []; for (let z = GROUND + .3; z < (near ? 9.5 : TOP); z += near ? .15 : .4) l.push([[0, z], [HOUSE, z]]); p.lines(l, { sw: near ? .7 : .5, op: near ? .38 : .3 }); }
  if (near) { const l = [], tint = []; for (let z = GROUND + .3, n = 0; z < 8; z += .15, n++) for (let a = (n % 2) * .11; a < HOUSE - .2; a += .225) { l.push([[a, z], [a, z + .15]]); if (r() < .07) tint.push(box2(a, z, .225, .15)); } p.lines(l, { sw: .5, op: own ? .3 : .22 }).polys(tint, { fill: '#5a3a24', op: .35 }); }
  p.rect(-.02, TOP - .5, HOUSE + .04, .5, { fill: stucco, stroke: INK }); if (mid) p.lines([[[0, TOP - .15], [HOUSE, TOP - .15]], [[0, TOP - .35], [HOUSE, TOP - .35]]]);
  // Windows: tall on the first floor, smaller above. In our house the first one, over the door, is the landing's; the others are Holmes'.
  const wx = [.95, 3.75]; for (const [n, a] of wx.entries()) { const on = night && !own && (i * 7 + n * 3) % 5 === 0; sash(p, a, 4.12, 1.25, 2.45, { night, lit: on || own && night, detail: mid, rows: 4, blind: own ? 0 : [.2, 0, .5][(i + n) % 3], inside: own ? () => (n ? drapes : landingBlind)(p, a, night) : null }); if (!own) p.poly(box2(a - .1, 6.7, 1.45, .22), { fill: mix(brick, '#c06a3a', .4), stroke: INK, sw: .8 }); else p.poly([[a - .2, 6.69], [a + 1.45, 6.69], [a + 1.55, 7], [a - .3, 7]], { fill: mix(brick, '#c06a3a', .4), stroke: INK, sw: .8 }); sash(p, a, 7.75, 1.15, 1.75, { night, lit: night && (i + n) % 4 === 1 && !own, detail: near, blind: .3 }); sash(p, a, 10.35, 1.15, 1.25, { night, detail: near, rows: 2 }); }
  // Ground floor in channelled stucco.
  p.shift(0, 0, .06).rect(0, .14, HOUSE, GROUND - .14, { fill: stucco, stroke: INK, sw: 1.2 }); const g = p.shift(0, 0, .07); if (mid) { const l = []; for (let z = .5, n = 0; z < GROUND - .2; z += .42, n++) { l.push([[0, z], [HOUSE, z]]); if (near) for (let a = (n % 2) * .45; a < HOUSE; a += .9) l.push([[a, z], [a, z + .42]]); } g.lines(l, { sw: 1.3, op: .5 }).lines(l.map(q => q.map(([a, b]) => [a + .015, b - .02])), { stroke: '#fff6dc', sw: .8, op: .5 }); }
  if (near) { g.hatch([[0, 0], [HOUSE, 0], [HOUSE, .5], [4, .9], [2, .55], [0, .8]], { angle: 90, gap: .05, op: .3 }); const soot = []; for (let k = 0; k < 40; k++) { const a = r() * HOUSE; soot.push([[a, GROUND - .1], [a, GROUND - r.range(.2, .9)]]); } g.lines(soot, { sw: 1.1, op: .28 }); }
  // The areas in front of the basement, on the two sides of the steps.
  if (near) s.floor(.142).rect(x + 2.4, AREA + .06, HOUSE - 2.4, -AREA - .12, { fill: '#15110f', stroke: INK }).rect(x, AREA + .06, .72, -AREA - .12, { fill: '#15110f', stroke: INK });
  if (near) sideRail(s, x + .72);
  door(s, g, x, i, night, near, own, glows); if (near) sideRail(s, x + 2.4);
  const lace = () => { const cu = own ? '#efe3c4' : '#d8c8a0'; for (const m of [0, 1]) { const X = v => m ? 5.15 - v : 3.55 + v; g.poly(trace('M0 3.15 L.7 3.15 C.62 2.4 .4 1.9 .1 1.6 L.14 1.05 L0 1.05 Z', 16).map(([a, b]) => [X(a), b]), { fill: cu, op: night ? .55 : .85, stroke: INK, sw: .7 }); } };
  sash(g, 3.55, 1.05, 1.6, 2.1, { night, lit: night && i % 3 === 1, detail: mid, rows: 2, cols: 2, blind: own ? .35 : .2, inside: near ? lace : null });
  balcony(s, p, near, mid);
  railings(s, x, i, near, mid, own);
}

/** The rail that runs back from the street to the wall, on one side of the steps. */
function sideRail(s, a) {
  const q = s.plane([a, AREA, .14], [0, 1, 0]), d = -AREA - .06, m = []; for (let y = .15; y < d - .05; y += .16) m.push([[y, .1], [y, 1.12]]);
  s.box([a - .05, AREA, .14], [.1, d, .1], '#b3a78e', { hatch: false, line: .9 }); q.lines(m, { stroke: IRON, sw: 3 }).lines([[[0, 1.02], [d, 1.02]], [[0, .2], [d, .2]]], { stroke: IRON, sw: 4 });
}

function balcony(s, p, near, mid) {
  const D = .85, z = GROUND, f = p.shift(0, 0, D); s.poly([[0, 0], [HOUSE, 0], [HOUSE, D], [0, D]].map(([a, o]) => p.at(a, z, o)), { fill: '#7d7260', stroke: INK }); f.rect(0, z, HOUSE, .16, { fill: '#cfc2a0', stroke: INK, sw: 1 });
  // Consoles: from the wall, under the slab.
  if (near) for (const a of [.5, 2.75, 3.4, 5.4]) s.loft([a, a + .16].map(u => trace(`M0 ${z} L${D - .12} ${z} L${D - .12} ${z - .1} C${D - .16} ${z - .24} .3 ${z - .14} .2 ${z - .32} C.16 ${z - .42} .08 ${z - .42} 0 ${z - .44} Z`, 7).map(([o, h]) => p.at(u, h, o))), dark(STUCCO, .08), { gap: 9, crease: .5 });
  const lo = z + .22, hi = z + 1.02, l = []; for (let a = .05; a < HOUSE; a += mid ? .2 : .5) l.push([[a, lo], [a, hi]]); f.lines(l, { stroke: IRON, sw: near ? 2.2 : 1.2 }); f.lines([[[0, lo], [HOUSE, lo]], [[0, hi - .14], [HOUSE, hi - .14]]], { stroke: IRON, sw: near ? 2.4 : 1.2 }).line([[0, hi], [HOUSE, hi]], { stroke: IRON, sw: near ? 5 : 2 });
  if (near) { const c = []; for (let a = .15; a < HOUSE - .1; a += .2) c.push(trace(`M${a - .1} ${lo + .02} C${a - .1} ${lo + .22} ${a + .1} ${lo + .22} ${a + .1} ${lo + .02}`, 10), trace(`M${a - .1} ${hi - .16} C${a - .1} ${hi - .34} ${a + .1} ${hi - .34} ${a + .1} ${hi - .16}`, 10)); f.lines(c, { stroke: IRON, sw: 1.6 }); }
}

function door(s, g, x, i, night, near, own, glows) {
  const a = 1.0, w = 1.12, b = .42, h = 2.12, cx = a + w / 2, R = w / 2, spring = b + h, color = own ? '#17161a' : ['#17161a', '#3b1d1a', '#1f3a34', '#26334f'][i % 4];
  const arch = (k, z = 0) => [[a - k, b - z], [a + w + k, b - z], [a + w + k, spring], ...arc(cx, spring, R + k, R + k, 0, 180, 18), [a - k, spring]];
  g.poly(arch(.2), { fill: '#efe5ca', stroke: INK, sw: 1.2 }); if (near) for (const t of [30, 60, 90, 120, 150]) { const q = t / 57.3; g.line([[cx + Math.cos(q) * R, spring + Math.sin(q) * R], [cx + Math.cos(q) * (R + .2), spring + Math.sin(q) * (R + .2)]], { sw: 1 }); }
  if (near) g.shift(0, 0, .05).poly([[cx - .09, spring + R - .02], [cx + .09, spring + R - .02], [cx + .13, spring + R + .28], [cx - .13, spring + R + .28]], { fill: '#f3ead2', stroke: INK });
  g.poly(arch(0), { fill: '#0e0d10', stroke: INK, sw: 1.4 });
  // Fanlight with the number.
  g.poly(arc(cx, spring + .06, R - .05, R - .06, 0, 180, 18), { fill: night && own ? '#ffd27a' : own ? '#2f3a40' : hue('#8f9488', '#33407c'), stroke: '#efe5ca', sw: near ? 2.4 : 1 }); if (near && !own) { g.lines([30, 60, 90, 120, 150].map(t => [[cx + Math.cos(t / 57.3) * .2, spring + .06 + Math.sin(t / 57.3) * .2], [cx + Math.cos(t / 57.3) * (R - .06), spring + .06 + Math.sin(t / 57.3) * (R - .07)]]), { stroke: own ? '#efe5ca' : IRON, sw: 1.8 }).poly(arc(cx, spring + .06, .2, .2, 0, 180, 10), { fill: night && own ? '#ffe7a8' : '#b9b8a4', stroke: own ? '#efe5ca' : IRON, sw: 1.6 }); }
  const leaf = () => {
    g.rect(a + .05, b, w - .1, h, { fill: color, stroke: INK, sw: 1.2 }); if (!near) return;
    for (const [u, v, pw, ph] of [[.1, .1, .36, .42], [.54, .1, .36, .42], [.1, .62, .36, .78], [.54, .62, .36, .78], [.1, 1.5, .36, .48], [.54, 1.5, .36, .48]]) g.panel(a + .05 + u * (w - .1), b + v, pw * (w - .1), ph, mix(color, '#6a6a74', .16), { bevel: .03 });
    const q = g.shift(0, 0, .03), c = cx; q.poly(ring(c, b + 1.56, .055, .08, 12), { fill: BRASS, stroke: INK }).poly(ring(c, b + 1.44, .055, .06, 12), { stroke: INK, sw: 5 }).poly(ring(c, b + 1.44, .055, .06, 12), { stroke: BRASS, sw: 3 }).rect(c - .13, b + .98, .26, .07, { fill: BRASS, stroke: INK }).poly(ring(a + w - .13, b + 1.05, .035), { fill: BRASS, stroke: INK });
  };
  if (own) {
    s.group({ 'data-gate': 19, 'data-state': 'closed' }, leaf);
    s.group({ 'data-gate': 19, 'data-state': 'open', display: 'none' }, () => { g.rect(a + .05, b, w - .1, h, { fill: night ? '#8a3a26' : '#6f2c1f', stroke: INK }).rect(a + .05, b, w - .1, .5, { fill: '#4a7046', stroke: INK }).rect(a + .05, b + .5, w - .1, .55, { fill: '#4b2016', stroke: INK }).hatch(box2(a + .05, b, w - .1, h), { angle: 90, gap: .05, op: .4 }); const o = s.plane(g.at(a + .06, b), [.2, 1, 0]); o.rect(0, 0, .9, h, { fill: color, stroke: INK }); });
    // The number, on the glass over the door.
    g.shift(0, 0, .03).text('221', cx - .3, spring + .2, .24, { fill: night ? '#5a2a14' : '#f8eed2', 'font-weight': 700 }); g.shift(0, 0, .03).text('B', cx + .14, spring + .2, .24, { fill: night ? '#5a2a14' : '#f8eed2', 'font-weight': 700 });
  } else leaf();
  // Steps, bridge over the area, and the wall lantern of our house.
  const X = x + a - .25, W = w + .5; if (near || i < 6) { s.box([X, -.5, .14], [W, .5, .3], '#cfc4a8', { hatch: near }); s.box([X, -.85, .14], [W, .35, .15], '#cfc4a8', { hatch: near }); const f = s.floor(.145); if (near) { const c = []; for (let u = 0; u < 9; u++) for (let v = 0; v < 3; v++) if ((u + v) % 2) c.push(box2(X + u * W / 9, AREA + v * .17, W / 9, .17)); f.rect(X, AREA, W, .5, { fill: '#ece2c8', stroke: INK }).polys(c, { fill: '#221e20' }); } }
  if (own) for (const lx of [a - .52, a + w + .5]) { const c = g.at(lx, 2.62, .3), [px, py] = s.project(c), k = s.scale(c); g.shift(0, 0, .02).rect(lx - .05, 2.28, .1, .34, { fill: IRON, stroke: INK }); const arm = trace('M0 2.36 C.16 2.3 .3 2.4 .3 2.6', 9).map(([o, h]) => g.at(lx, h, o)); s.line(arm, { stroke: IRON, sw: 5 }).line([g.at(lx, 2.55), g.at(lx, 2.55, .28)], { stroke: IRON, sw: 3 }); s.poly2(ring(px, py + .02 * k, .11 * k, .035 * k, 12), { fill: IRON, stroke: INK }); s.poly2([[px - .09 * k, py], [px + .09 * k, py], [px + .14 * k, py - .27 * k], [px - .14 * k, py - .27 * k]], { fill: night ? '#ffe3a0' : '#c9c8b2', stroke: IRON, sw: 2.6 }).poly2([[px - .18 * k, py - .27 * k], [px + .18 * k, py - .27 * k], [px, py - .42 * k]], { fill: IRON, stroke: INK }); s.line2([[px, py], [px, py - .27 * k]], { stroke: IRON, sw: 1.6 }); if (night) glows.push({ at: [px, py - .14 * k], foot: s.project(g.at(lx, -.2, 1)), k: k * .42 }); }
}

function railings(s, x, i, near, mid, own) {
  const p = s.plane([x, AREA, .14]), gap = [.72, 2.4], h = 1.12, l = [], tip = [], runs = [[0, gap[0]], [gap[1], HOUSE]];
  if (near) { for (const [a, b] of runs) p.rect(a, 0, b - a, .1, { fill: '#b3a78e', stroke: INK }); }
  for (const [a, b] of runs) for (let u = a + .04; u < b; u += mid ? .15 : .3) { l.push([[u, .08], [u, h]]); if (near) tip.push([[u - .028, h], [u, h + .13], [u + .028, h], [u, h - .03]]); }
  p.lines(l, { stroke: IRON, sw: near ? (own ? 3.6 : 2.6) : 1.4 }); if (near) p.polys(tip, { fill: IRON, stroke: INK, sw: .6 }); for (const [a, b] of runs) p.lines([[[a, h - .1], [b, h - .1]], [[a, .2], [b, .2]]], { stroke: IRON, sw: near ? 4 : 1.8 });
  if (near) for (const a of [gap[0], gap[1]]) s.turned([[.05, 0], [.06, .05], [.035, .1], [.035, h - .05], [.06, h], [.03, h + .05], [.055, h + .12], [0, h + .24]], [x + a, AREA, .14], '#2a2628', { shine: .2 });
}

export function lamp(s, [x, y], night, veil, fog, glows) {
  const at = [x, y, .14], k = s.scale(at), H = 3.27; const draw = () => {
    s.turned([[.17, 0], [.17, .1], [.13, .14], [.12, .6], [.14, .66], [.08, .74], [.065, .9], [.055, 2.3], [.08, 2.34], [.05, 2.42], [.045, 2.86], [.09, 2.92], [.05, 3], [.1, 3.1]], at, GREEN, { shine: .3 });
    const [px, py] = s.project([x, y, .14 + H]), q = (a, b) => [px + a * k, py - b * k]; s.line2([q(-.42, -.72), q(.42, -.72)], { sw: Math.max(2, .06 * k) }).line2([q(-.42, -.72), q(.42, -.72)], { sw: Math.max(1, .04 * k), stroke: GREEN }); for (const m of [-.42, .42]) s.poly2(ring(...q(m, -.72), .04 * k, .04 * k, 10), { fill: GREEN, stroke: INK });
    s.poly2([q(-.13, -.12), q(.13, -.12), q(.25, .42), q(-.25, .42)], { fill: night ? '#ffeab0' : '#d9dccb', stroke: GREEN, sw: Math.max(1.4, .035 * k) }); s.line2([q(-.045, -.12), q(-.09, .42)], { stroke: GREEN, sw: Math.max(1, .025 * k) }).line2([q(.045, -.12), q(.09, .42)], { stroke: GREEN, sw: Math.max(1, .025 * k) });
    if (k > 45) s.poly2(trace(`M${q(-.03, -.04).join(' ')} Q${q(-.06, .1).join(' ')} ${q(0, .22).join(' ')} Q${q(.06, .1).join(' ')} ${q(.03, -.04).join(' ')} Z`), { fill: night ? '#fffdf0' : '#a9a78e', stroke: night ? '#f2a23a' : INK, sw: 1 });
    s.poly2([q(-.3, .42), q(.3, .42), q(.11, .66), q(-.11, .66)], { fill: GREEN, stroke: INK, sw: 1.2 }).poly2([q(-.1, .66), q(.1, .66), q(.07, .78), q(-.07, .78)], { fill: GREEN, stroke: INK }).poly2(ring(...q(0, .83), .045 * k, .055 * k, 10), { fill: GREEN, stroke: INK }).poly2([q(-.17, -.17), q(.17, -.17), q(.14, -.1), q(-.14, -.1)], { fill: GREEN, stroke: INK });
    if (night) glows.push({ at: q(0, .13), foot: s.project([x, y - .3, .1]), k });
  };
  if (NOW.gloom) { s.away(at, draw); return; } if (!veil) return draw(); draw(); const a = s.project([x, y, 0]); s.poly2([[a[0] - .5 * k, a[1]], [a[0] + .5 * k, a[1]], [a[0] + .5 * k, a[1] - 4.5 * k], [a[0] - .5 * k, a[1] - 4.5 * k]], { fill: fog, op: (veil * .75).toFixed(2), filter: s.soft(3) });
}

/** What can be seen of the sitting room through its window: the wallpaper, and the drapes the room has inside. */
function drapes(p, a, night) {
  if (night) p.poly(box2(a, 5.6, 1.25, .95), { fill: '#a8402c', op: .35 });
  for (const m of [0, 1]) { const X = v => m ? a + 1.25 - v : a + v; p.poly(trace('M0 6.57 L.5 6.57 C.46 5.8 .36 5.2 .12 4.95 L.16 4.12 L0 4.12 Z', 16).map(([q, z]) => [X(q), z]), { fill: '#33513a', stroke: INK, sw: .8, op: .92 }); }
}

/** Over the front door there is the landing: no drapes, a linen blind a third of the way down with its lath, cord and acorn. The gas of the
 *  landing is one small flame, at the other end: at night the window is only a dim glow. */
function landingBlind(p, a, night) {
  const w = 1.25, low = 5.76; p.rect(a, 4.12, w, 2.45, { fill: night ? '#ffbe6a' : '#5d5f5c' }); if (!night) p.poly([[a, 4.86], [a + w, 5.4], [a + w, 6.57], [a, 6.57]], { fill: '#d8cfae', op: .35 });
  p.rect(a, low, w, 6.57 - low, { fill: night ? '#ffe6ae' : '#dccfa8', stroke: INK, sw: .7 }).rect(a, low, w, .06, { fill: night ? '#e0ad66' : '#b9a87c', stroke: INK, sw: .6 });
  p.line([[a + w / 2 + .1, low], [a + w / 2 + .1, low - .22]], { sw: 1.2 }).poly(ring(a + w / 2 + .1, low - .255, .03, .042, 10), { fill: '#8a5a34', stroke: INK, sw: .8 });
}

export function reflections(s, glows, r, more = 1) {
  if (NOW.gloom) return; // Through the fog they do not reach the stones.
  s.group({ style: 'mix-blend-mode:screen' }, () => { for (const g of glows) { if (g.k < 12) continue; const [x, y] = g.foot, n = Math.min(16, 5 + g.k / 8); for (let i = 0; i < n; i++) { const w = g.k * r.range(.1, .5), yy = y + 8 + i * (680 - y) / n * .9; if (yy > 715) continue; s.path(`M${Math.round(x - w + r.range(-4, 4))} ${Math.round(yy)}h${Math.round(2 * w)}`, { stroke: '#ffcf80', sw: r.range(1.5, 4).toFixed(1), cap: 'round', op: Math.min(1, more * (.5 * (1 - i / n) + .06)).toFixed(2) }); } } });
}

function mist(s, night, fog, far) {
  const f = s.soft(26); if (!NOW.gloom || far) s.group({ filter: f, op: night ? .55 : .5 }, () => { for (const [x, y, rx, ry, o] of far ? [[180, 486, 420, 60, .9], [60, 420, 260, 120, .6]] : [[520, 520, 460, 34, .5], [980, 610, 520, 22, .35]]) s.raw(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fog}" opacity="${o}"/>`); });
}
