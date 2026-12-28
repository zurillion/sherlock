// Where the ways out of a place are in its picture. Nothing is measured on the drawings: a door, a stair, a
// path or a platform is taken from the plan of its area and seen from the eye of the picture, which is
// how the drawing itself was made. Only what one can be sure of is here: a way that starts behind the
// eye, or that something hides, or that one could take for another, has no outline: it gets an arrow, on the
// floor at the bottom of the picture.
import { windows } from '../art/cab.mjs';
import { wayOff } from '../art/compartment.mjs';
import { Scene } from '../art/kit.mjs';
import { wallsOf } from '../art/interior.mjs';
import { wayOff as offThePolice } from '../art/police-cab.mjs';
import { BRIDGE, PLANKS, deck } from './bridge.mjs';
import { HOUSES, eye, foot, place } from './plans.mjs';
import { climbs } from './railway.mjs';
import * as aldersgate from './aldersgate.mjs';
import * as baker from './baker.mjs';
import * as camden from './camden.mjs';
import * as kingscross from './kingscross.mjs';
import * as paddington from './paddington.mjs';
import * as parliament from './parliament.mjs';
import * as portman from './portman.mjs';
import * as sidmouth from './sidmouth.mjs';
import * as slater from './slater.mjs';
import * as victoria from './victoria.mjs';
import { HEDGE, PATHS, WALLS, WATER, distance, ground, trail } from './leatherhead.mjs';

const W = 1600, H = 720, CELL = 4;
const both = (ids, a, b) => ids?.includes(a) && ids.includes(b);
const upright = ([x0, y0], [x1, y1], z0, z1) => [[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]];
/** What is put in the frame of an area, on the compass. */
const turned = (plan, l) => l.map(([x, y, z]) => [...plan.T([x, y]), z]);

// ---------------------------------------------------------------- doors, windows and stairs, from the houses
/** The rectangle of a door, or of a window, in the wall that it opens. */
function leaf(house, floor, d, sill = 0) {
  const h = d.top ?? (house === 'brown' ? 2.3 : 2), w = (d.w ?? .9) / 2, wall = floor.rooms.flatMap(r => wallsOf(r)).find(q => q.flat ? Math.abs(q.at - d.y) < 1e-6 && d.x > q.lo && d.x < q.hi : Math.abs(q.at - d.x) < 1e-6 && d.y > q.lo && d.y < q.hi), put = place(house), z = HOUSES[house].z + floor.z;
  if (!wall) throw Error(`the door ${d.ids} of ${house} is in no wall`); const at = u => put(wall.flat ? [d.x + u, d.y] : [d.x, d.y + u]); return upright(at(-w), at(w), z + sill, z + h);
}
const inHouses = find => { for (const [house, h] of Object.entries(HOUSES)) for (const floor of h.floors) { const l = find(house, floor, h); if (l) return l; } return null; };
export const doorway = (a, b) => inHouses((house, floor) => { const d = floor.doors.find(d => both(d.ids, a, b)); return d && { kind: d.open ? 'opening' : 'door', world: [leaf(house, floor, d)] }; });
const casement = gate => inHouses((house, floor) => { const w = floor.windows.find(w => w.gate === gate); return w && { kind: 'window', world: [leaf(house, floor, w, w.sill)] }; });
/** The flight between two floors. From below: the steps and their balustrade, as far as the ceiling. From above: the opening on the stairs, or the hole in the floor with its balustrade. */
export function flight(a, b) {
  for (const [house, h] of Object.entries(HOUSES)) for (const s of h.stairs ?? []) if (both(s.ids, a, b)) {
    const put = place(house), { from: [x0, y0], to: [x1, y1], w, z0, z1, open = 1 } = s, rail = -open, l = Math.hypot(x1 - x0, y1 - y0), n = [-(y1 - y0) / l * w / 2, (x1 - x0) / l * w / 2], at = (t, m, z) => [...put([x0 + (x1 - x0) * t + n[0] * m, y0 + (y1 - y0) * t + n[1] * m]), h.z + z];
    if (a !== s.ids[0]) { const l = h.floors.flatMap(f => f.doors.filter(d => both(d.ids, a, 'well')).map(d => leaf(house, f, d))); return { kind: 'stairs', glimpse: true, hull: true, world: l.length ? l : [[at(0, rail, z1), at(1, rail, z1), at(1, rail, z1 + 1), at(0, rail, z1 + 1)], [at(0, -1, z1), at(0, 1, z1), at(1, 1, z1), at(1, -1, z1)]] }; }
    const top = z0 + h.floors.find(f => f.z === z0).h, rise = z1 - z0, t = (top - z0 - 1) / rise; return { kind: 'stairs', hull: true, world: [[at(0, -rail, z0), at((top - z0) / rise, -rail, top), at((top - z0) / rise, rail, top), at(0, rail, z0)], [at(0, rail, z0), at(0, rail, z0 + 1), at(t, rail, top), at((top - z0) / rise, rail, top)]] };
  }
  return null;
}

// ---------------------------------------------------------------- the stations
/** The platform across the rails: its floor and who stands on it, as far as the wall behind. */
const platform = (plan, R, i, eyeAt) => { const [a, b] = R.decks[i].x, near = eyeAt < a ? a : b, far = near === a ? b : a, [y0, y1] = R.y; return { kind: 'platform', across: true, world: [turned(plan, [[near, y0 + (R.head ?? 0), R.z], [near, y1, R.z], [far, y1, R.z + 2], [far, y0 + (R.head ?? 0), R.z + 2]])] }; };
const steps = (plan, R, i) => { const s = R.stairs[i], [a, , c] = s.rect, [y, h] = climbs(s); return { kind: 'stairs', hull: true, world: [a, c].map(x => turned(plan, [[x, y, R.z], [x, y, R.z + 1], [x, h, R.z + s.high + 1], [x, h, R.z + s.high]])) }; };
const archway = (plan, R, i) => { const g = R.gates[i], x = R.x[g.side === 'W' ? 0 : 1]; return { kind: 'opening', world: [turned(plan, upright([x, g.y - g.w / 2], [x, g.y + g.w / 2], g.z, g.z + g.h))] }; };
const join = (...l) => ({ kind: l[0].kind, parts: l });

// ---------------------------------------------------------------- the garden, and the roads
const flat = (x0, y0, x1, y1, z = ground) => { const n = 12, l = [], at = (x, y) => [x, y, typeof z === 'function' ? z(x, y) : z]; for (let i = 0; i <= n; i++) l.push(at(x0 + (x1 - x0) * i / n, y0)); for (let i = 0; i <= n; i++) l.push(at(x1 + (x0 - x1) * i / n, y1)); return l; };
/** A path as a strip on the ground, less what it shares with the others that leave the same place. */
function path(room, target) {
  const p = PATHS.find(q => both(q.ids, room, target)); if (!p) return null; const own = q => { const l = trail(q); return q.ids[0] === room ? l : [...l].reverse(); }, line = own(p), rest = PATHS.filter(q => q !== p && q.ids.includes(room)).map(own), w = (p.w ?? 1.6) / 2 + .1, all = [];
  const high = (x, y) => p.bridge === 57 ? Math.max(ground(x, y), deck(x)) : p.bridge && y > PLANKS.a && y < PLANKS.c ? PLANKS.z : ground(x, y);
  for (let i = 1; i + 1 < line.length; i++) { const [x, y] = line[i], [a, b] = line[i - 1], [c, d] = line[i + 1], l = Math.hypot(c - a, d - b) || 1, n = [-(d - b) / l * w, (c - a) / l * w]; if (rest.some(q => distance([x, y], q) < w * 1.9) || Math.hypot(x - line[0][0], y - line[0][1]) < 1.2) continue; all.push([-1, 1].map(m => { const q = [x + n[0] * m, y + n[1] * m]; return [...q, high(...q)]; })); }
  return { kind: 'path', gate: p.bridge, strip: all };
}
/** The gates in the walls. A plank door hangs on the side of the lane. */
const HANG = .27, wallGate = id => { const w = WALLS.find(q => q.id === id), [c, width] = w.gate, l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), n = w.door ? HANG / l : 0, at = t => [w.a[0] + (w.b[0] - w.a[0]) * t / l - (w.b[1] - w.a[1]) * n, w.a[1] + (w.b[1] - w.a[1]) * t / l + (w.b[0] - w.a[0]) * n], z = ground(...at(c)); return { kind: w.door ? 'door' : 'opening', world: [upright(at(c - width / 2), at(c + width / 2), z, z + 1.9)] }; };
const hedge = side => () => { const x1 = HEDGE.rect[side], [a, b] = HEDGE.gap, z = Math.min(ground(x1, a), ground(x1, b)); return { kind: 'opening', world: [upright([x1, a], [x1, b], z, z + 2.2)] }; };
/** The bridges, with their parapets: one goes between them, or sees one from its side. */
const span = (at, h, foot) => { const l = Array.from({ length: 17 }, (_, i) => i / 16); return [...l.map(t => at(t, h)), ...l.reverse().map(t => at(t, foot))]; };
const stone = (from, side) => ({ kind: 'bridge', gate: 57, hull: true, world: (side ? [1] : [-1, 1]).map(m => span((t, h) => { const x = from > 0 ? BRIDGE.x1 + (BRIDGE.x0 - BRIDGE.x1) * t : BRIDGE.x0 + (BRIDGE.x1 - BRIDGE.x0) * t; return [x, BRIDGE.y + m * (side ? BRIDGE.half : BRIDGE.inner), h === null ? WATER + .5 : deck(x) + h]; }, BRIDGE.wall, side ? null : 0)) });
const planks = () => ({ kind: 'bridge', gate: 58, hull: true, world: [-1, 1].map(m => span((t, h) => [PLANKS.x + m * PLANKS.half, PLANKS.a + (PLANKS.c - PLANKS.a) * t, PLANKS.z + h], 1.08, 0)) });
const round = (c, w, z, h, y, axis = 'x') => { const l = [[c - w, z], [c + w, z], ...Array.from({ length: 13 }, (_, i) => [c + w * Math.cos(i * Math.PI / 12), h + w * Math.sin(i * Math.PI / 12)])]; return l.map(([u, v]) => axis === 'x' ? [u, y, v] : [y, u, v]); };

/** The pictures that were drawn before their plan keep their own measures: the eye first, then what one sees. */
const FRONT = { at: [3.5, 0, 1.62], yaw: -12, f: 655, hy: 470, cx: 800 }, HALL = { at: [4, -13, 1.62], yaw: -28, f: 720, hy: 486, cx: 800 }, LINE = { at: [0, 0, 1.6], f: 720, hy: 424, cx: 1010 }, ROAD = { at: [0, 0, 1.62], yaw: -7, f: 720, hy: 486, cx: 800 }, POLICE = { at: [0, 0, 1.58], f: 720, hy: 338, cx: 790 };
const { GATE } = parliament, { PLOT } = camden, K = kingscross, A = aldersgate, P = paddington, V = victoria;
const across = { kind: 'platform', across: true, camera: LINE, world: [[[-9.9, 5, 0], [-9.9, 80, 0], [-15, 80, 2], [-15, 5, 2]]] }, out = { kind: 'opening', camera: LINE, world: [round(7.75, 1, .02, 2.25, 5, 'y')] };
/** What the houses and the paths do not tell: from one place to another. */
export const MORE = {
  '10 11': () => ({ kind: 'road', world: [turned(parliament, flat(1, -GATE.kerb, GATE.range[0], GATE.kerb, 0)), turned(parliament, round(0, GATE.arch.half, 0, GATE.arch.spring, GATE.range[0], 'y').map(([x, y, z]) => [x, y, Math.min(z, GATE.arch.crown)]))] }),
  '16 17': () => platform(A, A.RAILWAY, 1, 22), '17 16': () => join(platform(A, A.RAILWAY, 2, 11), steps(A, A.RAILWAY, 1)),
  '18 19': () => ({ kind: 'opening', camera: ROAD, world: [upright([-32.3, 51.15], [24.3, 51.15], .16, 6.25)] }), '20 19': () => archway(K, K.MET, 0), '20 21': () => join(platform(K, K.MET, 1, 26), steps(K, K.MET, 0)), '21 20': () => join(platform(K, K.MET, 0, 40), steps(K, K.MET, 1)), '21 22': () => archway(K, K.MET, 1),
  '22 21': () => archway(K, K.GNR, 0), '22 23': () => platform(K, { ...K.GNR, decks: [0, { x: [65.4, K.RANGE.rect[0]] }] }, 1, 55), '23 22': () => platform(K, K.GNR, 0, 69),
  '26 25': () => steps(P, P.RAILWAY, 0), '26 27': () => platform(P, P.RAILWAY, 1, 15), '27 26': () => join(platform(P, P.RAILWAY, 0, 27), steps(P, P.RAILWAY, 1)),
  '30 29': () => steps(V, V.RAILWAY, 0), '30 31': () => platform(V, V.RAILWAY, 1, 15), '31 30': () => join(platform(V, V.RAILWAY, 0, 26), steps(V, V.RAILWAY, 1)),
  '32 102': () => ({ kind: 'yard', world: [turned(camden, upright([PLOT.gate[1] + .3, camden.STREET.fence], [PLOT.x[1], camden.STREET.fence], PLOT.z, 1.36))] }), '102 32': () => ({ kind: 'path', world: [turned(camden, flat(PLOT.gate[0], camden.STREET.fence, PLOT.gate[1], -1.1, .15))] }),
  '35 102': () => casement(79), '102 35': () => casement(79),
  '50 53': () => ({ kind: 'road', camera: FRONT, world: [flat(-3.2, 13, 3.6, 60, 0)] }), '50 62': () => ({ kind: 'road', camera: FRONT, world: [flat(-60, 1.4, -5.6, 11.3, 0)] }), '50 92': () => ({ kind: 'road', camera: FRONT, world: [flat(8.6, 1.4, 60, 11.3, 0)] }),
  '50 104': () => ({ kind: 'door', camera: FRONT, world: [upright([5.85, 13], [6.85, 13], .34, 2.44)] }), '104 50': () => ({ kind: 'door', camera: POLICE, world: [upright([-3.5, 5.3], [-3.5, 6.28], 0, 2.16)] }),
  '51 52': () => ({ kind: 'road', world: [flat(-2.2, -31, 1.6, -58)] }), '52 60': () => wallGate(60), '60 52': () => wallGate(60), '52 81': hedge(2), '81 52': hedge(0),
  '53 54': () => ({ kind: 'opening', camera: HALL, world: [round(.81, 1.02, .45, 2.8, 0)] }), '54 53': () => out, '54 55': () => across, '55 54': () => join(across, out),
  '88 89': () => stone(1), '89 88': () => stone(-1, true), '90 91': planks, '91 90': planks,
  '62 76': () => wallGate(62), '92 93': () => wallGate(92), '62 50': () => ({ kind: 'road', world: [flat(-39.4, -2, -8, 5)] }), '92 50': () => ({ kind: 'road', world: [flat(55.4, -2, 24, 5)] }),
};

/** The streets where the game lets one hail a cab, by the name that their plan gives to the ground: of each, the roadway between its kerbs. */
const STREETS = { 5: [baker, 'Baker Street'], 10: [parliament, 'Parliament Street'], 12: [slater, 'Slater Street'], 14: [aldersgate, 'Aldersgate Street'], 18: [kingscross, 'King’s Cross Road'], 24: [paddington, 'Bishop’s Road'], 28: [victoria, 'Buckingham Palace Road'], 32: [camden, 'Camden Street'], 40: [sidmouth, 'Sidmouth Street'] };
function roadway(room) {
  const [plan, who] = STREETS[room] ?? []; if (!plan && room !== 45) return null; const { rect: [x0, y0, x1, y1], z } = plan?.GROUNDS.find(g => g.who === who && ['road', 'setts'].includes(g.kind)) ?? { rect: [-30, portman.STREET.kerb, 120, portman.STREET.far], z: 0 };
  const corners = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]; return { kind: 'street', world: [plan ? turned(plan, corners) : corners] };
}

// ---------------------------------------------------------------- on the screen
/** An outline cut at the borders of the picture. */
export function trim(points) {
  let l = points; for (const [i, at, sign] of [[0, 0, 1], [0, W, -1], [1, 0, 1], [1, H, -1]]) { const inside = p => (p[i] - at) * sign >= 0, out = []; l.forEach((a, k) => { const b = l[(k + 1) % l.length]; if (inside(a)) out.push(a); if (inside(a) !== inside(b)) { const t = (at - a[i]) / (b[i] - a[i]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); l = out; }
  return l;
}
export const size = l => Math.abs(l.reduce((s, [x, y], i) => { const [u, v] = l[(i + 1) % l.length]; return s + x * v - u * y; }, 0)) / 2;
function hull(points) { const l = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = q => { const h = []; for (const p of q) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); }; return [...half(l), ...half([...l].reverse())]; }
/** Points all over an outline of the world, with how much of it shows: `depth` is the map that check.mjs makes of the drawing. */
function shown(s, points, depth) {
  const mid = [0, 1, 2].map(k => points.reduce((a, p) => a + p[k], 0) / points.length); let all = 0, seen = 0; points.forEach((a, i) => { const b = points[(i + 1) % points.length]; for (let u = .5; u < 8; u++) for (let v = .5; v < 8; v++) { const q = u / 8, r = v / 8 * q, p = [0, 1, 2].map(k => mid[k] + (a[k] - mid[k]) * (q - r) + (b[k] - mid[k]) * r), w = s.view(p); if (w[1] < .12) continue; const [x, y] = s.flat(w); if (x < 0 || y < 0 || x >= W || y >= H) continue; all++; if (depth[Math.floor(y / CELL) * (W / CELL) + Math.floor(x / CELL)] > w[1] - .3 - w[1] * .02) seen++; } }); return all ? seen / all : 0;
}
const sceneOf = (room, w) => new Scene({ camera: w.camera ?? eye(room) });
function outlines(room, w, depth) {
  const s = sceneOf(room, w), tidy = l => trim(l).map(p => p.map(v => Math.round(v) + 0));
  if (w.strip) { // Of a path, what shows from the first step on, as far as it is wide enough to be pointed at.
    const rows = w.strip.map(([a, b]) => { const m = a.map((q, i) => (q + b[i]) / 2), v = s.view(m), on = v[1] > .3; if (!on) return null; const [x, y] = s.flat(v), inside = x > 0 && x < W && y > 0 && y < H, c = Math.floor(y / CELL) * (W / CELL) + Math.floor(x / CELL); return { a: s.project(a), b: s.project(b), ok: s.view(a)[1] > .3 && s.view(b)[1] > .3 && (!inside || !depth || depth[c] > v[1] - .35 - v[1] * .03), inside }; });
    const runs = [[]]; for (const r of rows) if (r?.ok && Math.hypot(r.a[0] - r.b[0], r.a[1] - r.b[1]) > 7) runs.at(-1).push(r); else if (runs.at(-1).length) runs.push([]); const run = runs.filter(l => l.filter(r => r.inside).length > 1).sort((a, b) => b.length - a.length)[0]; if (!run) return [];
    const l = tidy([...run.map(r => r.a), ...run.map(r => r.b).reverse()]); return l.length > 2 ? [l] : [];
  }
  if (depth && w.world.reduce((a, l) => Math.max(a, shown(s, l, depth)), 0) < (w.glimpse ? .08 : .3)) return [];
  const l = w.world.map(p => s.cut(p, true)).filter(p => p.length > 2); return (w.hull && l.length ? [hull(l.flat())] : l).map(tidy).filter(p => p.length > 2);
}
/** Doors that the picture shows so much from the side that nobody would know them. */
const FAINT = ['67 68', '100 96', '101 100'];
const known = (room, target) => MORE[`${room} ${target}`]?.() ?? doorway(room, target) ?? flight(room, target) ?? path(room, target);
const wide = l => { const x = l.map(p => p[0]), y = l.map(p => p[1]); return size(l) > 350 && Math.max(...x) - Math.min(...x) > 15 && Math.max(...y) - Math.min(...y) > 9; };
/** Where one goes to take a way out: the middle of a door, a path ten metres on, or the place where a road leads. */
function heading(room, target, way) {
  const p = way?.strip && PATHS.find(q => both(q.ids, room, target)); if (p) { const l = p.ids[0] === room ? trail(p) : [...trail(p)].reverse(), [x, y] = l.find(q => Math.hypot(q[0] - l[0][0], q[1] - l[0][1]) > 10) ?? l.at(-1); return [x, y, 0]; }
  if (!way) return [...foot(target).at, 0]; const l = (way.world ?? way.parts[0].world).flat(); return [0, 1, 2].map(k => l.reduce((a, q) => a + q[k], 0) / l.length);
}
/** The ways that the picture does not show, from the left to the right. `behind` are the degrees from where the eye looks, 90 to the right, -90 to
 * the left, 180 behind it. Less than 90 is for what would be in the picture, if a wall or a piece of furniture did not hide it, or if it did not show
 * so much from the side; what is out of the picture is never ahead. */
function unseen(room, exits) {
  return exits.map(e => {
    const way = known(room, e.target), s = sceneOf(room, way ?? {}), at = heading(room, e.target, way), v = s.view(at), [x] = v[1] > .3 ? s.flat(v) : [-1], turn = Math.atan2(v[0], v[1]) * 180 / Math.PI, aim = x > 0 && x < W ? turn : Math.sign(turn) * Math.max(90, Math.abs(turn));
    return { direction: e.direction, target: e.target, ...(e.gate ? { gate: e.gate } : {}), kind: way?.kind ?? 'road', behind: Math.round(aim) + 0 };
  }).sort((a, b) => Math.sin(a.behind * Math.PI / 180) - Math.sin(b.behind * Math.PI / 180));
}
/** Inside the cabs and the trains the game has no exits, only CLIMB OUT: where one points to get out, one outline for each. */
const ABOARD = { 1: windows, 2: wayOff('met'), 3: wayOff('gnr'), 105: offThePolice };
/** The ways out of a place that its picture shows, and after them those that it does not. `exits` are those of the game; without `depth` nothing is known of what hides them.
 * `beyond` are the shapes across the rails, which a train may cover in part. The roadway, where one hails a cab, is the last: it is no way out. */
export function waysOut(room, exits, depth) {
  if (ABOARD[room]) return ABOARD[room].map(w => ({ out: true, kind: w.kind, shapes: outlines(room, w, depth).filter(wide) })).filter(w => w.shapes.length);
  const list = [], used = new Set(), missing = new Map(); for (const e of exits) { if (!e.target || used.has(e.target) || FAINT.includes(`${room} ${e.target}`)) continue;
    const way = known(room, e.target); if (!way) continue;
    const seen = far => (way.parts ?? [way]).filter(p => Boolean(p.across) === far).flatMap(p => outlines(room, p, depth)).filter(wide);
    const shapes = seen(false), beyond = seen(true); if (!shapes.length && !beyond.length) continue;
    used.add(e.target); list.push({ direction: e.direction, target: e.target, ...(e.gate ? { gate: e.gate } : {}), kind: way.kind, ...(shapes.length ? { shapes } : {}), ...(beyond.length ? { beyond } : {}) }); }
  for (const e of exits) if (e.target && !used.has(e.target) && !missing.has(e.target)) missing.set(e.target, e);
  const road = roadway(room), largest = w => Math.max(...[...w.shapes ?? [], ...w.beyond ?? []].map(size)); return [...list.sort((a, b) => largest(b) - largest(a)), ...unseen(room, [...missing.values()]), ...road ? [{ street: true, kind: road.kind, shapes: outlines(room, road) }] : []]; // The small ones over the large ones.
}
