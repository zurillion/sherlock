// King's Cross Road and King's Cross station, in metres. The game goes from the road to the station and then
// from each platform to the next always to the north east: x is that way, y runs along the front to the north
// west, as the rails do. The origin is the foot of the clock tower, on the wall with the two lunettes. The
// pictures (art/kings-cross.mjs, art/platforms.mjs) came before this plan and it follows them: EYES are their
// cameras, and `seen` takes a point of a picture to its place here. Data only.
import { city } from './city.mjs';
import { grounds, shut } from './railway.mjs';

export const TURN = 45, IN = 'kingscross';
/** The front, from the picture: half its width, the piers at its ends, the tower, what stands forward of the wall, the arches of the arcade. */
export const FRONT = { half: 32, pier: 3.7, tower: 2.75, out: 3.2, top: 21, spring: 7.2, lunettes: [-15.5, 15.5], radius: 9.4, arches: [7.01, 15.53, 24.04], deep: 15 };
export const ROAD = { near: -68, far: -18, pave: .16, island: [-51.4, -34, -46.4, -4.85], up: .14 };
/** The platforms are three metres below the road: from the hall one goes down. */
const LOW = -3;
/** The Metropolitan: two tracks between two platforms, under a vault that rests on walls with blind arches. Its walls have a gate to the hall and one to the other railway. */
export const MET = {
  name: 'KING’S CROSS', x: [22.4, 43.6], y: [-15.5, 52.5], z: LOW, brick: '#a2805a', decks: [{ x: [22.4, 29.7] }, { x: [36.3, 43.6] }], beds: [[29.7, 36.3]], tail: 0,
  roof: { kind: 'ellipse', spring: 4.4, rise: 4.8, bay: 4, glass: [52 / 180, 128 / 180] }, stairs: [{ rect: [22.4, 11.3, 23.9, 17.3], up: 'N', high: 4.55 }, { rect: [42.1, 19.5, 43.6, 25.5], up: 'S', high: 4.55 }],
  bridges: [{ rect: [22.4, 17.3, 43.6, 19.5], z: LOW + 4.55 }], gates: [{ side: 'W', y: 0, z: LOW, w: 3, h: 3.65 }, { side: 'E', y: 36.8, z: LOW, w: 3, h: 3.65 }], ends: { S: { kind: 'tunnel' }, N: { kind: 'tunnel' } },
};
/** The Great Northern: one vault of 32 metres. The rails end at `head`, before the wall with its own lunette; the other end is open. */
export const GNR = {
  name: 'KING’S CROSS', x: [50.5, 82.5], y: [-15.5, 80.5], z: LOW, brick: '#b08a56', decks: [{ x: [50.5, 58.8] }, { x: [65.4, 82.5] }], beds: [[58.8, 65.4]], tail: 24, head: 6,
  roof: { kind: 'ellipse', spring: 5.2, rise: 15.5, bay: 6, glass: [24 / 180, 156 / 180] }, gates: [{ side: 'W', y: 25.8, z: LOW, w: 3, h: 4.15 }], ends: { S: { kind: 'head' }, N: { kind: 'open' } },
};
/** Between the two railways a covered way, from the arch of platform two to that of platform three. And, under the great vault, the rooms along platform four. */
export const LANE = [44.5, 23.6, 49.6, 39], RANGE = { rect: [73.7, -9.5, 82.5, 80.5], top: LOW + 5.2, door: 6.2 };

const F = FRONT, wide = F.half - F.pier, doors = [-1, 1].flatMap(s => F.arches.slice(1).map(y => ({ x: 0, y: s * y, w: 2.9, top: 2.7, ids: ['road', s > 0 ? 'departures' : 'arrivals'], c: '#5d3d28' })));
export const HOUSES = {
  kingscross: {
    name: 'Stazione di King’s Cross', at: [0, 0], turn: TURN, z: .16, wall: '#c3a266', roof: '#6b6f7a', trim: '#e2d5b0', thick: .3,
    floors: [
      { z: 0, h: F.spring, rooms: [
        { id: 19, rects: [[0, -7, F.deep, 7]], paint: '#c3a266' }, { name: 'Sala delle partenze', rects: [[0, 7, F.deep, wide]], paint: '#a08a6a' }, { name: 'Sala degli arrivi', rects: [[0, -wide, F.deep, -7]], paint: '#a08a6a' },
        { name: 'Scala per i treni', well: true, pit: true, rects: [[F.deep, -2.2, 21.5, 2.2]], paint: '#d8c49a', h: 5.6 }, { name: 'Buffet', rects: [[F.deep, 2.2, 21.5, 12]], paint: '#a08a6a', h: 4.6 }, { name: 'Sala d’aspetto della stazione', rects: [[F.deep, -12, 21.5, -2.2]], paint: '#a08a6a', h: 4.6 }],
        doors: [{ x: 0, y: 0, w: 2.6, top: 3.6, ids: [18, 19], open: true }, { x: F.deep, y: 0, w: 4, top: 5, ids: [19, 20], open: true }, { x: 21.5, y: 0, w: 3, top: .62, ids: ['stairs', 'platform'], open: true }, { x: F.deep, y: 4.4, w: 2.4, top: 3.9, ids: [19, 'buffet'], c: '#7d4a2c' }, { x: F.deep, y: -4.4, w: 2.4, top: 3.9, ids: [19, 'waiting'], c: '#7d4a2c' }, ...doors],
        windows: [-1, 1].flatMap(s => [15.5, 20, 24.5].map(y => ({ x: F.deep, y: s * y, w: 1.6, sill: 1.6, top: 4.2 }))) }],
    roofs: [{ rect: [2.6, -7, F.deep, 7], axis: 'x', low: F.spring, top: 10.6 }, { rect: [0, 24.9, F.deep, wide], low: 7.3, flat: .3 }, { rect: [0, -wide, F.deep, -24.9], low: 7.3, flat: .3 }, { rect: [F.deep + .3, 2.4, 21.4, 12], low: 4.7, flat: .3 }, { rect: [F.deep + .3, -12, 21.4, -2.4], low: 4.7, flat: .3 }, { rect: [F.deep + .3, -2.2, 21.4, 2.2], low: 5.7, flat: .2 }],
    chimneys: [[19.6, 10.6, 1.5, .8, 7.6], [19.6, -11.6, 1.5, .8, 7.6]], stairs: [],
  },
};
/** What stands in the hall, each piece where the picture has it. */
export const FURNITURE = [
  { room: 19, kind: 'booking', at: [10.8, 6.55], size: [6.8, .9] }, { room: 19, kind: 'bookstall', at: [11.1, -6.2], size: [5, 1.5] }, { room: 19, kind: 'board', at: [7.55, -3.68], size: [.5, 2.15] }, { room: 19, kind: 'luggage', at: [10.1, 2.75], size: [1, 1.9] }];
export const SPOTS = { 18: [-48.8, -6.8], 20: [26.3, 3], 21: [39.7, 8], 22: [55.2, 14], 23: [69, 17] };

const Y0 = -112, Y1 = 150, X0 = -84, X1 = 122, P = ROAD.pave, T0 = .9, [MX0, MX1] = MET.x, [MY0, MY1] = MET.y, [GX0, GX1] = GNR.x, [GY0, GY1] = GNR.y, earth = rect => ({ kind: 'earth', rect, z: .1, who: 'terreno' });
export const GROUNDS = [
  earth([0, Y0, MX0 - T0, Y1]), earth([MX0 - T0, Y0, X1, MY0 - .2]), earth([MX0 - T0, MY1, LANE[0], Y1]), earth([LANE[0], MY0 - .2, LANE[2], LANE[1]]), earth([LANE[0], LANE[3], LANE[2], Y1]), earth([GX1 + T0, MY0 - .2, X1, Y1]), earth([LANE[2], GY1 + GNR.tail, GX1 + T0, Y1]), earth([X0, Y0, ROAD.near - 4, Y1]),
  { kind: 'road', rect: [ROAD.near, Y0, ROAD.far, Y1], z: 0, who: 'King’s Cross Road', run: 'y' }, { kind: 'flags', rect: [ROAD.far, Y0, 0, Y1], z: P, who: 'marciapiede', kerbs: 'W', run: 'y' }, { kind: 'flags', rect: [ROAD.near - 4, Y0, ROAD.near, Y1], z: P, who: 'marciapiede', kerbs: 'E', run: 'y' }, { kind: 'flags', rect: ROAD.island, z: ROAD.up, who: 'salvagente in mezzo alla strada', run: 'y' },
  { kind: 'flags', rect: LANE, z: LOW, who: 'passaggio coperto', run: 'y', color: '#b9ab8c' }, ...grounds(MET), ...grounds(GNR)];
const TONES = ['#b08a60', '#a97f58', '#d8c79c', '#b59468'], row = (x0, x1, y, n, w, side, low, seed) => Array.from({ length: n }, (_, i) => ({ rect: [x0, y + i * w, x1, y + (i + 1) * w], side, low: low + (i * 5 % 3) * .7, bays: Math.max(2, Math.round(w / 2.8)), body: TONES[(i + seed) % 4], name: 'case di King’s Cross Road' }));
/** The offices on the left of the front, the houses on either side of it and those across the road. */
export const BLOCKS = [
  { rect: [5, 31.2, 15, 45], side: 'W', low: 11.2, bays: 4, body: '#caa96e', rows: [[1, 2.4], [4.8, 2.4], [8.6, 2]], name: 'uffici della stazione' }, ...row(8, 19, -102.6, 7, 8, 'W', 12.2, 1), ...row(-10, 0, 50, 4, 9, 'W', 10.4, 2), ...row(-84, -72, -108, 27, 9.4, 'E', 12.4, 0),
  ...row(24, 35, -102.6, 8, 8, 'E', 11.6, 3), ...row(50, 61, -102.6, 8, 8, 'W', 11.6, 0), ...row(4, 15, 62, 9, 9, 'E', 11, 1)];
/** The way out for cabs, on the right, under its great arch. */
export const CABS = { rect: [1.2, -46.5, 9.2, -31.5], low: 13.4, arch: -39.3, half: 3.6, spring: 4.6 };
/** St Pancras, next door, as the picture has it in the fog; and what is seen beyond the open end of the great shed. */
export const PANCRAS = { rect: [96, 54, 112, 146], low: 30, top: 44, tower: [98, 72, 110, 84], spire: 82, clock: 50 };
export const BEYOND = { blocks: [[80.7, 130.5, 94.7, 138, 9], [69.7, 130.5, 78.7, 138, 6], [36.7, 130.5, 48.7, 138, 8]], holder: [59.7, 137.5, 6.8, 13, 18], gantry: 88.5 };
export const LAMPS = [[-21, 20], [-21, -20], [-35, 15], [-47, -9.2], [-21, 62], [-21, -62], [-70.6, 6], [-70.6, 40], [-70.6, -30], [-70.6, -66]], WALLS = [{ a: [5, 45], b: [5, 50], h: 2.6, color: '#c3a266', name: 'muro' }], RAILS = [], TREES = [];

/** The camera of every picture: here a step of the picture forward goes `ahead`, a step to the right `right`. */
const AT = { 18: { at: [-54, -4], ahead: [1, 0], right: [0, -1] }, 20: { at: [26.4, -9.7], ahead: [0, 1], right: [1, 0] }, 21: { at: [39.6, 46.5], ahead: [0, -1], right: [-1, 0] }, 22: { at: [55.5, 35.5], ahead: [0, -1], right: [-1, 0] }, 23: { at: [68.7, -3.5], ahead: [0, 1], right: [1, 0] } };
/** From a point of the picture of a place, [to the right, ahead], to the plan. */
export const seen = (id, [u, v]) => { const { at, ahead: a, right: r } = AT[id]; return [at[0] + r[0] * u + a[0] * v, at[1] + r[1] * u + a[1] * v]; };
const rail = (id, yaw, cx) => ({ at: AT[id].at, yaw, f: 720, hy: 424, cx });
export const EYES = { 18: { at: AT[18].at, yaw: 83, f: 720, hy: 486 }, 19: { in: IN, at: [.4, 0], yaw: 90, f: 720, hy: 420 }, 20: rail(20, 0, 590), 21: rail(21, 180, 590), 22: rail(22, 180, 1010), 23: rail(23, 0, 1010) };

const inside = ([x0, y0, x1, y1], [x, y], m = .25) => x > x0 + m && x < x1 - m && y > y0 + m && y < y1 - m;
function barred(p) {
  const [x, y] = p; for (const q of LAMPS) if (Math.hypot(x - q[0], y - q[1]) < .45) return 'lamp';
  if (x > MX0 - T0 && x < LANE[0]) return shut(MET, p); if (x > LANE[2]) return inside(RANGE.rect, p, -.25) ? 'house' : shut(GNR, p); if (x > LANE[0]) return inside(LANE, p) ? null : 'wall';
  if (x > -3.5 && Math.abs(y) < F.half + .3 || x > -.4 || x > -10.4 && y > 49.6) return 'house'; if (x > ROAD.far + .25) return null; if (x < ROAD.near - 3.7) return 'house'; return x < ROAD.near - .25 || inside(ROAD.island, p, .15) ? null : 'roadway';
}
export const { T, back, place, places, view, eye, foot, ground, level, barred: closed } = city({ houses: HOUSES, turn: TURN, eyes: EYES, spots: SPOTS, grounds: GROUNDS, base: .1, barred });
