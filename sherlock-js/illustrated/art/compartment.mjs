// Rooms 2, 3 and 4, inside the trains: a first class compartment of the Metropolitan
// Railway and a third class one of the Great Northern.
// The eye is at the near door. x runs along the train, from one bench to the other,
// y across it, towards the far door, z up from the floor.
import { quilt } from './cab.mjs';
import { passengers } from './cast.mjs';
import { INK, Scene, arc, box2, dark, mix, pale, ring } from './kit.mjs';
import { NOW, at as hours } from './light.mjs';
import { country, siding, station, tube, underground } from './window-views.mjs';

const L = 1, W = 3.55, SEAT = .45, FRONT = .44, EYE = 1.25, LOW = 2.05, HIGH = 2.3, NEAR = 1;
const roofAt = y => LOW + (HIGH - LOW) * Math.sin(Math.PI * Math.min(1, Math.max(0, (y - 1.2) / (W - 1.2)))) ** .7;
const GLASS = '#f4efdd';
const KINDS = {
  met: { wood: '#5a2119', panel: '#d9ae6c', cloth: '#8c2436', leather: '#4b2026', trim: '#c79a3f', roof: '#d6ab69', rib: '#ddd6c6', pad: .165, dressing: metropolitan },
  gnr: { wood: '#8a4f28', panel: '#c08848', cloth: '#3f5d43', leather: '#3f5d43', trim: '#8d6a34', roof: '#e4d9ba', rib: '#a9713c', pad: .23, dressing: northern },
};
/** The holes in the far wall: [left, bottom, width, height, radius of the corners]. */
const DOOR = [-.235, 1.02, .47, .66], SIDE = m => [m < 0 ? -.8 : .36, 1.02, .44, .66], TOPS = m => [m < 0 ? -.8 : .36, 1.75, .44, .2];
export const round = ([a, b, w, h], r = .035) => [...arc(a + w - r, b + r, r, r, -90, 0, 4), ...arc(a + w - r, b + h - r, r, r, 0, 90, 4), ...arc(a + r, b + h - r, r, r, 90, 180, 4), ...arc(a + r, b + r, r, r, 180, 270, 4)];
export const grow = ([a, b, w, h], k) => [a - k, b - k, w + 2 * k, h + 2 * k];

const CAMERA = { at: [-.12, 0, EYE], f: 900, hy: 345, cx: 780 };
/** The outline of the far door: the Metropolitan has it round at the top. */
const HALF = .3, leaf = met => met ? [[-HALF, .03], [HALF, .03], ...arc(0, 1.72, HALF, .3, 0, 180, 18)] : [[-HALF, .03], [HALF, .03], [HALF, 1.98], [-HALF, 1.98]];
/** The far door, for who points at it to get out. */
export const wayOff = kind => [{ kind: 'door', camera: CAMERA, world: [leaf(kind === 'met').map(([x, z]) => [x, W, z])] }];

export const compartment = kind => light => {
  const s = new Scene({ camera: CAMERA, seed: kind === 'met' ? 31 : 32 }), night = light === 'night', K = KINDS[kind], met = kind === 'met', lit = met || night;
  s.raw('<rect width="1600" height="720" fill="#160d0c"/>');
  const p = s.plane([0, W, 0]), holes = [DOOR, SIDE(-1), SIDE(1), ...(met ? [TOPS(-1), TOPS(1)] : [])];
  // What is behind the glass, one layer for each thing the train can be doing.
  s.clip2(box2(-.84, .98, 1.68, 1).map(q => p.screen(...q)), () => {
    const views = met ? { still: underground, moving: tube } : { still: station, moving: country, shunting: siding };
    for (const [ride, draw] of Object.entries(views)) s.group({ 'data-ride': ride, ...(ride !== 'still' && { display: 'none' }) }, () => draw(s, p, night));
    for (const [a, b, w, h] of holes) p.poly([[a + w * .2, b], [a + w * .42, b], [a + w * .78, b + h], [a + w * .56, b + h]], { fill: '#fff8e0', op: lit ? .06 : .14 });
  });
  wall(s, p, K, holes, met); ceiling(s, K, lit); s.poly([[-L, NEAR - .1, 0], [L, NEAR - .1, 0], [L, W, 0], [-L, W, 0]], { fill: met ? '#6a4a34' : '#8a6a48', stroke: INK, sw: 1.2 });
  const floor = s.floor(0), boards = []; for (let x = -.95; x < 1; x += met ? .19 : .13) boards.push([[x, .9], [x, W]]); floor.lines(boards, { sw: 1, op: .6 }); if (met) mat(floor);
  for (const m of [-1, 1]) side(s, m, K, met);
  K.dressing(s, p, K, night);
  for (const m of [-1, 1]) bench(s, m, K);
  // On the Wednesday evening there can be five of them here: Holmes between the two he follows, and all the faces in sight.
  passengers(s, { holmes: [-.69, met ? 2.74 : 2.62], watson: [.7, 2.36, true], lestrade: [.71, 3.06, true], tricia: [-.74, 1.98], ...(met ? {} : { basil: [-.74, 1.98], german: [-.6, 3.22] }) });
  for (const m of [-1, 1]) rack(s, m, met);
  lamp(s, lit); lights(s, p, holes, { met, night, lit });
  return s.svg(met ? 'A compartment of the Metropolitan Railway' : 'A compartment of the Great Northern Railway');
};

function mat(floor) {
  floor.rect(-.34, 1, .68, W - 1.08, { fill: '#7d6a4a', stroke: INK, sw: 1.1 }).hatch(box2(-.34, 1, .68, W - 1.08), { angle: 45, gap: .035, op: .4 }).hatch(box2(-.34, 1, .68, W - 1.08), { angle: -45, gap: .035, op: .4 }).rect(-.3, 1, .6, W - 1.12, { stroke: '#8c2436', sw: 3 });
}

/** The wall of the far door, cut round its windows. */
function wall(s, p, K, holes, met) {
  const d = [[[-L, 0], [L, 0], [L, HIGH], [-L, HIGH]], ...holes.map(h => round(h))].map(l => Scene.d(l.map(q => p.screen(...q)), true)).join('');
  s.path(d, { fill: K.panel, stroke: INK, sw: 1.1, 'fill-rule': 'evenodd' });
  p.hatch(box2(-L, 1.97, 2 * L, .3), { angle: 90, gap: .035, op: .3 });
  for (const m of [-1, 1]) {
    // Beside the seats the cloth goes up to the glass; an arm rest under it.
    const x = m < 0 ? -L : .34; p.rect(x, 0, L - .34, .22, { fill: dark(K.wood, .2), stroke: INK, sw: 1 }); quilt(s, p, x, .2, L - .34, .77, K.pad * .8, dark(K.cloth, .2));
    p.rect(x, .97, L - .34, .035, { fill: K.wood, stroke: INK, sw: 1 });
    p.rect(m < 0 ? -.97 : .85, 1.005, .12, 1, { fill: dark(K.wood, .1), stroke: INK, sw: .9 }).hatch(box2(m < 0 ? -.97 : .85, 1.005, .12, 1), { angle: 90, gap: .016, op: .4 });
    s.box([x + (m < 0 ? .16 : 0), W - .09, .69], [L - .5, .09, .045], K.leather, { line: 1 });
  }
  for (const h of holes) frame(s, p, h, K);
  door(s, p, K, met);
}
/** A moulding round a window: dark wood, with a bright bead next to the glass. */
function frame(s, p, hole, K) {
  const out = round(grow(hole, .035), .05), mid = round(grow(hole, .012), .04), path = (a, b, style) => s.path([a, b].map(l => Scene.d(l.map(q => p.screen(...q)), true)).join(''), { 'fill-rule': 'evenodd', stroke: INK, sw: .9, ...style });
  path(out, round(hole), { fill: K.wood }); path(mid, round(hole), { fill: K.trim, sw: .6 });
}

function door(s, p, K, met) {
  const w = HALF, wood = pale(K.wood, .04), top = met ? 1.72 : 1.98, outline = leaf(met);
  // Its posts, then the door, whose window is cut out again.
  for (const m of [-1, 1]) p.rect(m * (w + .02) - .02, .03, .04, top - .03 + (met ? .12 : .03), { fill: dark(K.wood, .3), stroke: INK, sw: 1 });
  s.path([outline, round(DOOR)].map(l => Scene.d(l.map(q => p.screen(...q)), true)).join(''), { fill: wood, stroke: INK, sw: 1.5, 'fill-rule': 'evenodd' });
  for (const x of [-w + .015, w - .055]) p.hatch(box2(x, .1, .04, 1.6), { angle: 90, gap: .012, op: .35 });
  frame(s, p, DOOR, K);
  // The sash is halfway down in its grooves on the first class door.
  if (met) p.rect(-.235, 1.28, .47, .018, { fill: K.wood, stroke: INK, sw: .8 }).rect(-.235, 1.02, .47, .05, { fill: K.wood, stroke: INK, sw: .8 }); else p.rect(-.235, 1.02, .47, .045, { fill: K.wood, stroke: INK, sw: .8 });
  if (met) { quilt(s, p, -.225, .12, .45, .74, .12, K.leather); p.rect(-.225, .12, .45, .74, { stroke: K.trim, sw: 1.6 }); } else { p.panel(-.22, .1, .44, .36, K.wood, { bevel: .03 }).panel(-.22, .52, .44, .34, K.wood, { bevel: .03 }); }
  // The strap that lets the window down, with its holes, and the handle.
  p.poly([[-.03, 1.045], [.03, 1.045], [.032, .74], [0, .71], [-.032, .74]], { fill: '#7a4a2c', stroke: INK, sw: 1.1 }); for (const z of [.79, .85, .91, .97]) p.poly(ring(0, z, .007, .007, 8), { fill: INK });
  p.rect(-.275, .87, .035, .1, { fill: '#c79a3f', stroke: INK, sw: .9 }).poly([[-.262, .93], [-.17, .915], [-.165, .932], [-.262, .952]], { fill: '#e0b95e', stroke: INK, sw: .9 });
}

/** The partition between two compartments: cloth, then wood with pictures on it. */
function side(s, m, K, met) {
  const p = m < 0 ? s.plane([-L, 0, 0], [0, 1, 0]) : s.plane([L, 0, 0], [0, 1, 0]), at = (y, z, o = 0) => [m * (L - o), y, z];
  p.rect(NEAR, 0, W - NEAR, LOW + .06, { fill: dark(K.wood, .12), stroke: INK, sw: 1.2 }); p.hatch(box2(NEAR, 1.2, W - NEAR, .9), { angle: 90, gap: .024, op: .35 });
  // Above it, the end of the roof.
  const curve = Array.from({ length: 17 }, (_, i) => NEAR + (W - NEAR) * i / 16).map(y => at(y, roofAt(y))); s.poly([at(NEAR, 1.95), ...curve, at(W, 1.95)], { fill: dark(K.panel, .12), stroke: INK, sw: 1.1 });
  for (let i = 0; i < 3; i++) {
    const y = NEAR + .28 + i * .75, w = .62; p.panel(y - .03, 1.27, w + .06, .42, K.wood, { bevel: .022 });
    if (met) { // A mirror on either side of a photograph, all in gilt beads.
      p.rect(y + .02, 1.31, w - .04, .34, { fill: K.trim, stroke: INK, sw: 1 }); if (i === 1) picture(s, p, y + .035, 1.322, w - .07, .316, m < 0 ? 1 : 2); else { p.rect(y + .035, 1.322, w - .07, .316, { fill: '#b9b59c', stroke: INK, sw: .8 }).poly([[y + .1, 1.322], [y + .2, 1.322], [y + .36, 1.638], [y + .26, 1.638]], { fill: '#fff4dc', op: .35 }).hatch([[y + .3, 1.322], [y + w - .035, 1.322], [y + w - .035, 1.638]], { angle: 60, gap: .02, op: .3 }); }
    } else if (i === 1) { p.rect(y + .02, 1.31, w - .04, .34, { fill: '#e9dfc4', stroke: INK, sw: 1 }); routes(p, y, w, m); }
    else { p.rect(y + .02, 1.31, w - .04, .34, { fill: '#2c1c14', stroke: INK, sw: 1 }); picture(s, p, y + .05, 1.335, w - .1, .29, i / 2 + (m > 0 ? 1 : 0)); }
  }
}
/** Views of the places the line goes to: a headland with a lighthouse, a ruin on a hill. */
function picture(s, p, a, b, w, h, which) {
  p.rect(a, b, w, h, { fill: '#e2d3ac', stroke: INK, sw: .8 }); s.clip2(box2(a, b, w, h).map(q => p.screen(...q)), () => {
    const P = l => l.map(([x, y]) => [a + x * w, b + y * h]);
    if (which % 2) { p.poly(P([[0, 0], [1, 0], [1, .4], [0, .4]]), { fill: '#a3a07e' }).poly(P([[.45, 0], [.5, .3], [.6, .62], [.74, .7], [1, .74], [1, 0]]), { fill: '#8a744c', stroke: INK, sw: .7 }).poly(P([[.72, .68], [.8, .7], [.785, .92], [.735, .92]]), { fill: '#efe6cc', stroke: INK, sw: .7 }); p.lines([.1, .18, .26, .34].map(y => P([[.04, y], [.4, y]])), { sw: .6, op: .7 }).poly(P([[.12, .36], [.3, .36], [.27, .28], [.15, .28]]), { fill: '#6b4a30', stroke: INK, sw: .5 }).poly(P([[.2, .38], [.2, .7], [.31, .42]]), { fill: '#efe6cc', stroke: INK, sw: .5 }); }
    else { p.poly(P([[0, 0], [1, 0], [1, .3], [.7, .52], [.4, .5], [0, .26]]), { fill: '#9a8a58', stroke: INK, sw: .7 }).poly(P([[.38, .46], [.38, .82], [.44, .76], [.48, .84], [.52, .7], [.6, .72], [.62, .88], [.7, .86], [.7, .48]]), { fill: '#a58f68', stroke: INK, sw: .7 }).poly(P([[.52, .5], [.58, .5], [.58, .6], [.55, .66], [.52, .6]]), { fill: '#4b3a2a' }).hatch(P([[0, 0], [1, 0], [1, .3], [.7, .5], [0, .24]]), { angle: 30, gap: .018, op: .5 }); }
  });
}
/** The map of the line, with its stations: no names, for the game gives none. */
function routes(p, y, w, m) {
  const P = l => l.map(([a, b]) => [y + .04 + a * (w - .08), 1.33 + b * .3]), main = [[.05, .2], [.2, .34], [.36, .36], [.52, .56], [.72, .6], [.94, .84]], stops = l => l.forEach(q => p.poly(ring(...P([q])[0], .009, .009, 10), { fill: '#e9dfc4', stroke: INK, sw: .9 }));
  p.line(P([[.36, .36], [.5, .2], [.74, .16]]), { stroke: '#2f5d62', sw: 2 }).line(P([[.52, .56], [.42, .78], [.2, .84]]), { stroke: '#2f5d62', sw: 2 }).line(P(main), { stroke: '#a8402c', sw: 3 }); stops([...main, [.5, .2], [.74, .16], [.42, .78], [.2, .84]]);
}

/** A bench: a deep buttoned back that leans, and a cushion on a boarded box. */
export function bench(s, m, K, NEAR = 1, W = 3.55) {
  const X = x => m * x, back = (z, y0, y1) => { const x = z => L - .17 + (z - SEAT) * .16; return [[X(x(z)), y0, z], [X(x(z)), y1, z]]; };
  // The back, on a leaning plane, so that its buttons follow it.
  const y0 = NEAR, h = .74, foot = [X(L - .17), 0, SEAT], n = Math.hypot(.16, 1), v = [X(.16) / n, 0, 1 / n], p = s.plane(foot, [0, 1, 0], v);
  quilt(s, p, y0, 0, W - y0, h * n, K.pad, K.cloth);
  // A roll along the top, and the box and cushion below.
  s.loft([y0, W].map(y => ring(0, 0, .05, .045, 14).map(([a, b]) => [X(L - .045 + a), y, SEAT + h + .01 + b])), pale(K.cloth, .05), { gap: .02 }); s.line([[X(L - .1), y0, SEAT + h - .02], [X(L - .1), W, SEAT + h - .02]], { stroke: K.trim, sw: 1.6 });
  const depth = L - .12 - FRONT; s.box([m < 0 ? -L : FRONT + .05, y0, 0], [L - FRONT - .05, W - y0, SEAT - .13], K.wood, { line: 1.1, faces: { [m < 0 ? 'right' : 'left']: (f, w, k) => f.lines(Array.from({ length: 18 }, (_, i) => [[w * (i + 1) / 19, 0], [w * (i + 1) / 19, k]]), { op: .5 }) } });
  const roll = [[0, 0], [depth, 0], [depth, .1], [depth - .03, .13], [.05, .13], [.015, .11], [-.01, .065]]; s.loft([y0, W].map(y => roll.map(([a, b]) => [X(FRONT + a), y, SEAT - .13 + b])), K.cloth, { gap: .022, crease: .4 });
  const top = s.plane([m < 0 ? -FRONT - depth : FRONT, 0, SEAT + .001], [1, 0, 0], [0, 1, 0]); quilt(s, top, .02, y0, depth - .06, W - y0, K.pad, pale(K.cloth, .03));
  s.line([[X(L - .165), y0, SEAT + .003], [X(L - .165), W, SEAT + .003]], { sw: 4 });
  s.line([[X(FRONT + .003), y0, SEAT - .02], [X(FRONT + .003), W, SEAT - .02]], { stroke: K.trim, sw: 1.8 });
}

/** The luggage net on its iron brackets. */
function rack(s, m, met) {
  const X = x => m * x, z = 1.76, D = .3, iron = met ? '#241f22' : '#a87a34', at = (d, y, k = 0) => [X(L - d), y, z + .07 * (d / D) - .035 * Math.sin(Math.PI * d / D) + k], net = [];
  for (let y = NEAR - .3; y < W; y += .045) { net.push([0, .25, .5, .75, 1].map(t => at(D * t, Math.min(W, y + .3 * t))), [0, .25, .5, .75, 1].map(t => at(D * (1 - t), Math.min(W, y + .3 * t)))); }
  const fill = [0, .25, .5, .75, 1]; s.poly([...fill.map(t => at(D * t, NEAR)), ...fill.map(t => at(D * (1 - t), W))], { fill: met ? '#cfc4a4' : '#c9ad74', op: .28 });
  s.path(net.map(l => Scene.d(s.cut(l, false))).join(''), { stroke: met ? '#e6dcc0' : '#d8bd84', sw: 1.3, op: .9 }); s.path(net.map(l => Scene.d(s.cut(l, false))).join(''), { stroke: INK, sw: .4, op: .6 });
  for (const [d, w] of [[D, 6], [.01, 4]]) s.line([at(d, NEAR), at(d, W)], { sw: w }).line([at(d, NEAR), at(d, W)], { stroke: pale(iron, .16), sw: w - 2.8 });
  for (const y of [1.55, 2.4, 3.25]) { const c = [at(D, y), at(D * .66, y, -.03), [X(L - .1), y, z - .1], [X(L - .02), y, z - .17]]; s.line(c, { sw: 6.5 }).line(c, { stroke: pale(iron, .1), sw: 3.8 }); s.line([[X(L - .015), y, z + .02], [X(L - .015), y, z - .2]], { sw: 5 }).line([[X(L - .015), y, z + .02], [X(L - .015), y, z - .2]], { stroke: iron, sw: 2.6 }); }
}

/** Boards between the ribs, curved from door to door. */
function ceiling(s, K) {
  const ys = Array.from({ length: 21 }, (_, i) => NEAR + (W - NEAR) * i / 20), strip = (a, b, o = 0) => [...ys.map(y => [a, y, roofAt(y) - o]), ...[...ys].reverse().map(y => [b, y, roofAt(y) - o])];
  s.poly(strip(-L, L), { fill: K.roof, stroke: INK, sw: 1.1 });
  const grain = []; for (let x = -.98; x < 1; x += .045) grain.push(ys.map(y => [x, y, roofAt(y)])); s.path(grain.map(l => Scene.d(s.cut(l, false))).join(''), { stroke: INK, sw: .5, op: .3 });
  for (const x of [-.97, -.36, .36, .97]) { s.poly(strip(x - .055, x + .055, .004), { fill: K.wood, stroke: INK, sw: 1 }).poly(strip(x - .026, x + .026, .02), { fill: K.rib, stroke: INK, sw: .9 }); }
  const edge = roofAt(W); s.plane([0, W - .004, 0]).rect(-L, edge - .06, 2 * L, .07, { fill: K.wood, stroke: INK, sw: 1 });
}

const LAMP = [0, 2.72];
/** A glass bowl under a white enamel ring; the flame when it is lit. */
function lamp(s, lit) {
  const [x, y] = LAMP, z = roofAt(y), at = (r, h) => ring(x, y, r, r, 26).map(([a, b]) => [a, b, z - h]);
  s.poly(at(.17, .005), { fill: '#e8e2d2', stroke: INK, sw: 1.2 }).poly(at(.15, .02), { fill: '#cfc7b4', stroke: INK, sw: .9 });
  s.turned([[0, -.15], [.05, -.143], [.09, -.12], [.115, -.08], [.12, -.02], [.12, -.015]], [x, y, z], lit ? '#ffe2a0' : '#cfd6cc', { shine: .5, hatch: false });
  const c = s.project([x, y, z - .07]), k = s.scale([x, y, z]); s.line2([[c[0], c[1] - k * .05], [c[0], c[1] - k * .005]], { sw: 4, stroke: '#7a5a34' }); if (lit) s.poly2([[c[0] - k * .03, c[1] + k * .005], [c[0], c[1] + k * .05], [c[0] + k * .03, c[1] + k * .005], [c[0], c[1] - k * .012]], { fill: '#fffbe2', stroke: '#e8a23a', sw: 1.2 });
}

function metropolitan(s, p, K) {
  // On the arch of the door: the slits of the ventilator, the class and the old warning.
  for (let i = -2; i <= 2; i++) p.poly(ring(i * .055, 1.86 - Math.abs(i) * .012, .009, .045, 12), { fill: '#120a09', stroke: K.trim, sw: .9 });
  s.raw('<g font-weight="700" letter-spacing=".08">'); p.text('FIRST', 0, 1.735, .062, { fill: '#efc65e', stroke: '#2a1410', sw: .05, 'paint-order': 'stroke', 'text-anchor': 'middle' }); s.raw('</g>');
  p.rect(-.165, 1.922, .33, .03, { fill: '#efe6cc', stroke: INK, sw: .7 }).text('WAIT UNTIL THE TRAIN STOPS', 0, 1.93, .02, { 'text-anchor': 'middle', textLength: 14.6, lengthAdjust: 'spacingAndGlyphs' });
}
function northern(s, p, K) {
  p.rect(-.23, 1.78, .46, .13, { fill: '#efe6cc', stroke: INK, sw: 1 }).rect(-.218, 1.792, .436, .106, { stroke: '#a8402c', sw: 1 }); p.text('TO SEAT TEN PERSONS', 0, 1.85, .034, { 'text-anchor': 'middle', textLength: 9.6, lengthAdjust: 'spacingAndGlyphs' }).text('THIRD CLASS', 0, 1.808, .032, { 'text-anchor': 'middle', textLength: 7, lengthAdjust: 'spacingAndGlyphs' });
}

function lights(s, p, holes, { met, night, lit }) {
  const [x, y] = LAMP, c = s.project([x, y, roofAt(y) - .1]);
  const dusk = !met && NOW.key === 'evening', day = hours({ dawn: { all: '#9a9ab2', sky: '#efdcd8', pane: '#ffe6da' }, morning: { all: '#a49a90', sky: '#f6ead0', pane: '#fff6de' }, afternoon: { all: '#ab9a86', sky: '#f8e4b6', pane: '#ffecba' } });
  s.light(lit ? met ? '#8a6a6c' : dusk ? '#8c7486' : '#6d6480' : day.all, () => {
    if (dusk) for (const [a, b, w, h] of holes) s.pool(p.screen(a + w / 2, b + h / 2), 420, 360, '#ffb888', .8);
    if (lit) { s.pool(c, 760, 620, '#ffdf9c', .95); s.pool([c[0], 430], 760, 460, '#f2bd7c', .8); s.pool(c, 220, 180, '#fff4cc', 1); }
    else { s.pool([c[0], 250], 900, 620, day.sky, .9); for (const [a, b, w, h] of holes) s.pool(p.screen(a + w / 2, b + h / 2), 230, 230, day.pane, 1); }
    // The world outside has its own light.
    for (const h of holes) s.poly2(round(h).map(q => p.screen(...q)), { fill: '#ffffff' });
  });
  if (lit) { s.pool(c, 150, 130, '#ffe2a0', .55); s.pool(c, 46, 42, '#fffbe2', .9); }
}
