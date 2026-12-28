// Room 105, inside the cab of the police: a growler, the closed cab on four wheels that takes
// four people face to face. As in compartment.mjs, the eye is at the near door; x runs along the
// carriage, whose horse is to the left, y across it towards the far door, z up from the floor.
// It is a little longer than the real ones, so that all four of the faces can be seen.
import { quilt } from './cab.mjs';
import { passengers } from './cast.mjs';
import { bench, grow, round } from './compartment.mjs';
import { INK, Scene, arc, box2, dark, mix, pale, ring, trace } from './kit.mjs';
import { NOW, at as hours, hue } from './light.mjs';
import { fromTheCab } from './old-mill.mjs';
import { country } from './window-views.mjs';

const L = 1, W = 2.35, NEAR = 1.02, EYE = 1.08, HIGH = 1.53, K = { cloth: '#2b272d', wood: '#4a2a22', trim: '#8d6a34', pad: .165 }, BLUE = '#34466e', WOOD = '#4a2a22', BRASS = '#c79a3f', LACE = '#a8833c';
/** The holes in the far side: the window of the door and the one before it. Behind, towards the back seat, the side is blind. */
const DOOR = [-.34, .74, .5, .6], FRONT = [-.88, .74, .4, .6];

const CAMERA = { at: [0, 0, EYE], f: 880, hy: 322, cx: 800 };
/** The door, between its posts, for who points at it to get out. */
export const wayOff = [{ kind: 'door', camera: CAMERA, world: [[[-.375, 0], [.2, 0], [.2, HIGH - .07], [-.375, HIGH - .07]].map(([x, z]) => [x, W, z])] }];

export function policeCab(light) {
  const night = light === 'night', s = new Scene({ camera: CAMERA, seed: 105, cull: true }), p = s.plane([0, W, 0]); s.raw('<rect width="1600" height="720" fill="#141013"/>');
  // What is behind the glass: the street where it waits, the country, and the yard of the mill.
  s.clip2(box2(-.9, .72, 1.08, .64).map(q => p.screen(...q)), () => {
    const [a, c] = [p.screen(-.9, 1.36), p.screen(.18, .72)], all = s.pane, views = { still: () => street(s, night), moving: () => country(s, s.plane([0, 2.1, EYE - 1.25]), night), mill: () => s.frame([-20.4, W + 3.92, -.5], -90, () => fromTheCab(s, night)) };
    s.pane = [a[0] - 20, a[1] - 20, c[0] + 20, c[1] + 20]; for (const [ride, draw] of Object.entries(views)) s.group({ 'data-ride': ride, ...(ride !== 'still' && { display: 'none' }) }, draw); s.pane = all;
    for (const [x, z, w, h] of [DOOR, FRONT]) p.poly([[x + w * .2, z], [x + w * .42, z], [x + w * .78, z + h], [x + w * .56, z + h]], { fill: '#fff8e0', op: NOW.key === 'night' ? .06 : .16 });
  });
  far(s, p); for (const m of [-1, 1]) end(s, m, night); roof(s); for (const m of [-1, 1]) bench(s, m, K, NEAR, W); lantern(s, night);
  lights(s, p, night); people(s, night); return s.svg('Inside the cab of the police');
}

/** The light on each of them is on their own drawing: they sit across the windows, which have the light of outside. */
function people(s, night) {
  const seats = { holmes: [[-.63, 2.05], [.74, .69, .74], [.93, .91, .9]], lestrade: [[.63, 2.05, true], [.98, .9, .78], [.93, .9, .89]], straker: [[-.74, 1.56], [.56, .56, .72], [.86, .84, .86]], watson: [[.74, 1.56, true], [.66, .62, .74], [.87, .85, .86]] };
  for (const [who, [at, dim, day]] of Object.entries(seats)) { const id = s.id('l'), [r, g, b] = NOW.key === 'evening' ? dim.map((v, i) => +((v + day[i]) / 2).toFixed(2)) : night ? dim : day; s.defs.push(`<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix values="${r} 0 0 0 0 0 ${g} 0 0 0 0 0 ${b} 0 0 0 0 0 1 0"/></filter>`); s.group({ filter: `url(#${id})` }, () => passengers(s, { [who]: at })); }
  if (night) { const [x, y, z] = LAMP; s.pool(s.project([x, y, z + .08]), 330, 290, '#ffd890', .2); }
}

/** The far side: buttoned leather under blue cloth, cut round its two windows, and the door. */
function far(s, p) {
  const holes = [DOOR, FRONT], hole = l => Scene.d(l.map(q => p.screen(...q)), true); s.path([[[-L, 0], [L, 0], [L, HIGH], [-L, HIGH]], ...holes.map(h => round(h, .03))].map(hole).join(''), { fill: BLUE, stroke: INK, sw: 1.1, 'fill-rule': 'evenodd' });
  p.hatch(box2(.22, .72, .78, .78), { angle: 90, gap: .016, op: .22 }); quilt(s, p, .24, .1, .76, 1.3, .165, dark(K.cloth, .1)); quilt(s, p, -L, .1, .62, .58, .165, dark(K.cloth, .1)); p.rect(-L, .68, .62, .04, { fill: WOOD, stroke: INK, sw: 1 });
  // The door: its posts, the leather below, the braid along its edge, the pocket.
  p.rect(-.38, 0, .58, .72, { fill: BLUE, stroke: INK, sw: 1.2 }).rect(-.33, .06, .48, .56, { fill: dark(K.cloth, .05), stroke: INK, sw: 1 }).rect(-.31, .08, .44, .52, { stroke: LACE, sw: 2.4 }).poly([[-.24, .22], [.06, .22], [.06, .44], [-.09, .4], [-.24, .44]], { fill: pale(K.cloth, .08), stroke: INK, sw: 1 }).line([[-.24, .44], [-.09, .4], [.06, .44]], { stroke: LACE, sw: 2 });
  for (const x of [-.4, .2]) p.rect(x, 0, .025, HIGH - .06, { fill: WOOD, stroke: INK, sw: 1 });
  for (const h of holes) { const path = (a, b, style) => s.path([a, b].map(hole).join(''), { 'fill-rule': 'evenodd', stroke: INK, sw: .9, ...style }); path(round(grow(h, .034), .045), round(h, .03), { fill: WOOD }); path(round(grow(h, .01), .035), round(h, .03), { fill: BRASS, sw: .6 }); }
  // The strap of the glass, the handle, the rail of wood that keeps the hats from the roof.
  p.poly([[-.115, .75], [-.045, .75], [-.043, .46], [-.08, .42], [-.117, .46]], { fill: LACE, stroke: INK, sw: 1.1 }).line([[-.08, .74], [-.08, .45]], { sw: 1, op: .6, dash: '3 5' }); for (const z of [.5, .57, .64]) p.poly(ring(-.08, z, .009, .009, 8), { fill: INK }); p.rect(.135, .6, .04, .09, { fill: BRASS, stroke: INK, sw: .9 }).poly([[.15, .655], [.04, .64], [.035, .66], [.15, .68]], { fill: '#e0b95e', stroke: INK, sw: .9 });
  p.rect(-L, HIGH - .07, 2 * L, .07, { fill: WOOD, stroke: INK, sw: 1.1 }).line([[-L, HIGH - .035], [L, HIGH - .035]], { stroke: LACE, sw: 2 });
  // The loops to hold on to, on a road like this.
  for (const x of [-.44, .27]) { const l = trace(`M${x - .03} 1.42 C${x - .06} 1.28 ${x - .05} 1.12 ${x} 1.06 C${x + .05} 1.12 ${x + .06} 1.28 ${x + .03} 1.42`, 9).map(([a, b]) => [a, W - .02, b]); s.line(l, { sw: 13 }).line(l, { sw: 10.4, stroke: LACE }).line(l, { sw: 1.2, op: .6, dash: '3 5' }); }
}
/** The two ends: in front, two small windows with the coat of the driver behind them; at the back, leather to the roof. */
function end(s, m, night) {
  const x = m * L, p = s.plane([x, 0, 0], [0, 1, 0]); p.rect(NEAR - .1, 0, W - NEAR + .1, HIGH, { fill: dark(BLUE, .2), stroke: INK, sw: 1.2 }); if (m > 0) quilt(s, p, NEAR - .1, 1.1, W - NEAR + .1, .36, .165, dark(K.cloth, .16));
  else for (const y of [1.12, 1.74]) { p.rect(y - .03, 1.1 - .03, .5, .37, { fill: WOOD, stroke: INK, sw: 1 }).rect(y, 1.1, .44, .31, { fill: hue('#c9d2c4', '#1d2a66'), stroke: INK, sw: .8 }); s.clip2(box2(y, 1.1, .44, .31).map(q => p.screen(...q)), () => { const c = hue('#2c3859', '#18204a'), M = 1.65; p.rect(1, 1, 1.4, .16, { fill: hue('#4a3a34', '#141a3c'), stroke: INK, sw: 1 }); p.poly([[M - .36, 1.06], [M - .33, 1.24], [M - .27, 1.5], [M + .27, 1.5], [M + .33, 1.24], [M + .36, 1.06]], { fill: c, stroke: INK, sw: 1.3 }).poly([[M + .1, 1.06], [M + .14, 1.5], [M + .27, 1.5], [M + .33, 1.24], [M + .36, 1.06]], { fill: '#0a0f24', op: .3 }).poly([[M - .335, 1.2], [M + .335, 1.2], [M + .33, 1.25], [M - .33, 1.25]], { fill: dark(c, .45), stroke: INK, sw: .9 }).lines([[[M - .2, 1.18], [M - .23, 1.08]], [[M + .2, 1.18], [M + .23, 1.08]], [[M - .24, 1.28], [M - .17, 1.36]], [[M + .24, 1.28], [M + .18, 1.37]]], { sw: .9, op: .7 }); }); }
  p.rect(NEAR - .1, HIGH - .07, W - NEAR + .1, .07, { fill: WOOD, stroke: INK, sw: 1 }).line([[NEAR - .1, HIGH - .035], [W, HIGH - .035]], { stroke: LACE, sw: 2 });
  // The corner is the darkest part.
  for (let i = 1; i < 4; i++) p.poly([[W, 0], [W, HIGH], [W - i * .05, HIGH], [W - i * .05, 0]], { fill: '#08060c', op: .16 });
}
/** Blue cloth, drawn tight to buttons on the bows of the roof. */
function roof(s) {
  const z = HIGH, f = s.floor(z); f.rect(-L, NEAR - .1, 2 * L, W - NEAR + .1, { fill: pale(BLUE, .1), stroke: INK, sw: 1.1 }); const l = [], k = []; for (let x = -.75; x < .9; x += .5) l.push([[x, NEAR - .1], [x, W]]); f.lines(l, { stroke: LACE, sw: 3 }); for (let x = -1; x < .9; x += .5) for (let y = 1.2; y < W; y += .36) { const c = [x + .25, y]; k.push(ring(...c, .016, .012, 10)); f.lines([[-.13, -.12], [.13, -.12], [-.13, .12], [.13, .12]].map(([a, b]) => [c, [c[0] + a, c[1] + b]]), { sw: .8, op: .5 }); } f.polys(k, { fill: dark(BLUE, .2), stroke: INK, sw: .9 });
}
/** A bull's eye lantern of the force hangs between the windows. */
const LAMP = [.38, W - .1, 1.12];
function lantern(s, night) {
  const [x, y, z] = LAMP, c = '#2a272c'; s.line([[x, W - .01, HIGH - .035], [x, y, HIGH - .06], [x, y, 1.36]], { sw: 3 }); s.line([...arc(0, 0, .055, .07, 0, 180, 12)].map(([a, b]) => [x + a, y, z + .17 + b]), { sw: 3.4 }); s.turned([[.055, 0], [.058, .02], [.055, .15], [.062, .16], [.03, .2], [.036, .22], [.01, .245]], [x, y, z], c, { shine: .5, hatch: false }); const p = s.plane([x, y - .06, z]); p.poly(ring(0, .08, .043, .043, 22), { fill: BRASS, stroke: INK, sw: 1.1 }).poly(ring(0, .08, .033, .033, 20), { fill: night ? '#fff0b0' : '#dfe6da', stroke: INK, sw: .9 }).poly([[-.018, .09], [-.004, .105], [.004, .1], [-.012, .082]], { fill: '#ffffff', op: .8 });
}

/** The other side of the road where it waits: a shop with its blind up, a door, the lamp on the pavement. */
function street(s, night) {
  const D = 9, q = .5, X = x => [x, D, 0], p = s.plane(X(0).map((v, i) => i === 2 ? -q : v)), tone = c => hue(c, mix(c, '#1b2450', .55)), lit = night ? '#ffcc74' : hue('#6f7c7a', '#1d2a66'), r = s.random; void r;
  s.floor(-q).rect(-6, 3, 12, 5, { fill: tone('#bca57a') }).rect(-6, 7.9, 12, 1.2, { fill: tone('#b98a64'), stroke: INK, sw: .8 }).rect(-6, 7.8, 12, .16, { fill: tone('#c9bda0'), stroke: INK, sw: .7 }); p.rect(-6, 0, 9, 5, { fill: tone('#a8644a') }); const l = []; for (let z = 0; z < 4; z += .15) l.push([[-6, z], [3, z]]); p.lines(l, { sw: .5, op: .45 });
  // The shop fills the window of the door, a front door the other one.
  p.rect(-1.75, .0, 3.4, 2.85, { fill: tone('#2f4a3a'), stroke: INK, sw: 1.1 }).rect(-1.75, 2.4, 3.4, .45, { fill: tone('#2f4a3a'), stroke: INK, sw: 1 }).text('IRONMONGER', -.05, 2.52, .24, { 'text-anchor': 'middle', 'font-weight': 700, fill: tone('#e9cf86') }); for (const a of [-1.55, -.15]) { p.rect(a, .7, 1.3, 1.6, { fill: lit, stroke: tone('#efe6cc'), sw: 3 }); p.line([[a, 1.86], [a + 1.3, 1.86]], { sw: 1.4 }); for (const [i, c] of ['#b8452e', '#8d8f96', '#c79a3f', '#4a4b52'].entries()) (i % 2 ? p : p.line([[a + .22 + i * .3, 1.86], [a + .22 + i * .3, 1.66]], { sw: 1.2 })).poly(i % 2 ? [[a + .12 + i * .3, .74], [a + .34 + i * .3, .74], [a + .3 + i * .3, 1.12], [a + .16 + i * .3, 1.12]] : ring(a + .22 + i * .3, 1.5, .13, .17, 14), { fill: tone(c), stroke: INK, sw: .8 }); }
  p.rect(-3.5, 0, 1.3, 2.7, { fill: tone('#efe6cc'), stroke: INK, sw: 1 }).rect(-3.36, 0, 1.02, 2.2, { fill: tone('#26334f'), stroke: INK, sw: 1 }).rect(-3.36, 2.28, 1.02, .32, { fill: lit, stroke: INK, sw: .8 }).panel(-3.26, .2, .36, .7, tone('#26334f')).panel(-2.8, .2, .36, .7, tone('#26334f')).panel(-3.26, 1.1, .36, .9, tone('#26334f')).panel(-2.8, 1.1, .36, .9, tone('#26334f')); p.poly(ring(-2.46, 1.02, .04, .04, 10), { fill: BRASS, stroke: INK, sw: .7 });
  s.turned([[.09, -q], [.07, .6], [.05, 2.4]], [-2, 7.95, 0], tone('#29473a'), { hatch: false });
}

function lights(s, p, night) {
  const c = s.project([LAMP[0], LAMP[1], LAMP[2] + .08]), holes = [DOOR, FRONT], { dusk, all, sky, pane, floor, mill } = hours({ dawn: { all: '#9c9db6', sky: '#eedcda', pane: '#ffe6da', floor: '#ccc4d0', mill: '#c4c2da' }, morning: { all: '#aaa3aa', sky: '#f6ead0', pane: '#fff6de', floor: '#d9cfc0', mill: '#ffffff' }, afternoon: { all: '#b0a39c', sky: '#f8e4b6', pane: '#ffecba', floor: '#dccaa8', mill: '#fff0cc' }, evening: { dusk: true, all: '#83738f', mill: '#cba0a0' }, night: { all: '#56609c', mill: '#5866ac' } }); s.light(all, () => {
    if (dusk) for (const [a, b, w, h] of holes) s.pool(p.screen(a + w / 2, b + h / 2), 420, 380, '#ffb888', .8);
    if (night) { s.pool(c, 620, 520, '#ffdf9c', .95); s.pool(c, 200, 180, '#fff4cc', 1); s.pool([560, 300], 520, 380, '#c9a078', .5); } else { s.pool([660, 250], 900, 620, sky, .95); for (const [a, b, w, h] of holes) s.pool(p.screen(a + w / 2, b + h / 2), 260, 260, pane, 1); s.pool([800, 640], 900, 200, floor, .5); }
    // The world outside has its own light.
    for (const [ride, fill] of [['still', '#ffffff'], ['moving', '#ffffff'], ['mill', mill]]) s.group({ 'data-ride': ride, ...(ride !== 'still' && { display: 'none' }) }, () => { for (const h of holes) s.poly2(round(h, .03).map(q => p.screen(...q)), { fill }); });
  });
  if (night) { s.pool(c, 130, 120, '#ffe2a0', .55); s.pool(c, 34, 32, '#fffbe2', .9); }
}
