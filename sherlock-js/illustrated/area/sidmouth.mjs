// Sidmouth Street and the boarding-house where Major Ffoulkes has a room: a plan of its own, in metres.
// The game goes north-west through the front door, so the frame is turned by 45 degrees: x runs along the
// street to the north-east, y goes from the street through the house to the north-west. The origin is the
// corner of the house on the street, on the left. Data only: art/sidmouth.mjs draws it.
import { city } from './city.mjs';

export const TURN = 45, IN = 'sidmouth';
const front = [1.15, 3.55, 5.8], up = (z, h, sill, top, back = front.slice(1)) => ({ z, h, rooms: [{ name: 'Altri pensionanti', rects: [[0, 0, 7, 10]], paint: '#a89c88' }], doors: [], windows: [...front.map(x => ({ x, y: 0, w: 1.1, sill, top })), ...back.map(x => ({ x, y: 10, w: 1.1, sill, top }))] });
export const HOUSES = {
  sidmouth: {
    name: 'Pensione di Sidmouth Street', at: [0, 0], turn: TURN, z: .6, wall: '#a98457', roof: '#6b6f7a', trim: '#e6dcc0', thick: .2,
    floors: [
      { z: 0, h: 3.2, rooms: [
        { id: 41, rects: [[0, 0, 2.3, 8.4]], paint: '#a8743c' }, { id: 42, rects: [[2.3, 0, 7, 5.6]], paint: '#8f4a3a' }, { name: 'Sala da pranzo dei pensionanti', rects: [[2.3, 5.6, 7, 10]], paint: '#a89c88' }, { name: 'Scala di servizio', rects: [[0, 8.4, 2.3, 10]], paint: '#a89c88' }],
      doors: [{ x: 1.15, y: 0, w: 1.05, top: 2.25, ids: [40, 41], gate: 48 }, { x: 2.3, y: 1.6, w: 1, top: 2.2, ids: [41, 42], gate: 55 }, { x: 1.75, y: 8.4, w: .85, top: 2.05, ids: [41, 'below'] }],
      windows: [{ x: 1.15, y: 0, w: 1.05, sill: 2.36, top: 2.88 }, ...[3.55, 5.8].map(x => ({ x, y: 0, w: 1.15, sill: .65, top: 2.7 })), { x: 4.6, y: 10, w: 1.4, sill: .8, top: 2.6 }, { x: 1.15, y: 10, w: .7, sill: 1.2, top: 2.2 }] },
      { z: 3.55, h: 3, rooms: [
        { id: 43, rects: [[0, 0, 2.3, 2.6], [1.25, 2.6, 2.3, 8.6], [0, 7.2, 1.25, 8.6]], paint: '#b08a5a' }, { name: 'Vano della scala', well: true, rects: [[0, 2.6, 1.25, 7.2]], paint: '#a8743c' }, { id: 44, rects: [[2.3, 0, 7, 4.3]], paint: '#b08a4a' },
        { name: 'Un altro pensionante', rects: [[2.3, 4.3, 7, 10]], paint: '#a89c88' }, { name: 'Bagno', rects: [[0, 8.6, 2.3, 10]], paint: '#a89c88' }],
      doors: [{ x: 2.3, y: 1.55, w: .95, top: 2.1, ids: [43, 44], gate: 48 }, { x: .62, y: 7.2, w: 1.05, top: 2.4, ids: [43, 'well'], open: true }, { x: .62, y: 2.6, w: 1.05, top: 2.5, ids: [43, 'well'], open: true }, { x: 2.3, y: 6.2, w: .85, top: 2.05, ids: [43, 'other'] }, { x: 1.75, y: 8.6, w: .8, top: 2.05, ids: [43, 'bath'] }],
      windows: [...front.map(x => ({ x, y: 0, w: 1.15, sill: .45, top: 2.55 })), { x: 4.6, y: 10, w: 1.2, sill: .7, top: 2.4 }, { x: 1.15, y: 10, w: .7, sill: 1.1, top: 2.1 }] },
      up(6.85, 2.7, .7, 2.35), up(9.8, 2.3, .65, 1.95)],
    roofs: [{ rect: [0, 0, 7, 10], flat: .9, low: 12.2 }],
    chimneys: [[6.65, 1.2, .7, 1.4, 15], [6.65, 6.6, .7, 1.4, 15]], stairs: [{ from: [.62, 2.75], to: [.62, 7.2], w: 1.12, z0: 0, z1: 3.55, open: 1, ids: [41, 43] }],
  },
};
/** Across the street: the sunken area before the basements with its railings, the pavement, the roadway, the other side. */
export const STREET = { area: -1.35, kerb: -4.3, far: -13.4, wall: -16.3, front: -17.6, pave: .14 }, SPOTS = { 40: [1.15, -2.9] };
const W0 = -62, W1 = 46, P = STREET.pave;
export const GROUNDS = [
  { kind: 'earth', rect: [W0, 0, W1, 40], z: .1, who: 'cortili', color: '#96855f' }, { kind: 'earth', rect: [W0, -44, W1, STREET.front], z: .1, who: 'cortili', color: '#96855f' }, { kind: 'road', rect: [W0, STREET.far, W1, STREET.kerb], z: 0, who: 'Sidmouth Street' },
  { kind: 'flags', rect: [W0, STREET.kerb, W1, STREET.area], z: P, who: 'marciapiede', kerbs: 'S' }, { kind: 'flags', rect: [W0, STREET.wall, W1, STREET.far], z: P, who: 'marciapiede', kerbs: 'N' },
  // The areas before the basements. From the street one sees only that it is dark in there: they are laid at the foot of the walls, under the edge of the pavement.
  { kind: 'pit', rect: [W0, STREET.area, W1, 0], z: 0, who: 'fossato davanti agli scantinati', color: '#4d4540' }, { kind: 'pit', rect: [W0, STREET.front, W1, STREET.wall], z: 0, who: 'fossato davanti agli scantinati', color: '#4d4540' },
  // Regent Square, at the end on the left: the road round it, and the garden with its trees.
  { kind: 'road', rect: [-130, -44, W0, 40], z: 0, who: 'Regent Square', run: 'y' }, { kind: 'grass', rect: [-108, -34, -72, 24], z: .1, who: 'giardino di Regent Square' }];
const TONES = ['#a98457', '#94704f', '#b08a60', '#8a6a4a', '#a07652'], row = (from, n, side, y, w, seed) => Array.from({ length: n }, (_, i) => ({ rect: side === 'S' ? [from + i * w, y, from + (i + 1) * w, y + 10] : [from + i * w, y - 10, from + (i + 1) * w, y], side, low: 12.8 - (i % 4 === 2 ? .4 : 0), bays: 3, door: side === 'S' ? 0 : 2, body: TONES[(i * 3 + seed) % 5], seed: seed + i, name: side === 'S' ? 'case di Sidmouth Street' : 'case di fronte' }));
/** Both sides are brick houses of the early years of the century, four floors over a basement. */
export const BLOCKS = [...row(-49, 7, 'S', 0, 7, 3), ...row(7, 5, 'S', 0, 7, 11), ...row(-51, 13, 'N', STREET.front, 7, 21)];
/** The Scotch church of Regent Square, of 1827: two Gothic towers side by side, after those of York. */
export const CHURCH = { towers: [[-118, -9.5], [-118, 5.5]], half: 3.4, high: 24, top: 36, nave: [-150, -8, -118, 4], roof: [15, 21] };
export const RAILS = [{ a: [-49, STREET.area], b: [.45, STREET.area], h: 1.15 }, { a: [1.85, STREET.area], b: [42, STREET.area], h: 1.15 }, { a: [-51, STREET.wall], b: [40, STREET.wall], h: 1.15 }, { a: [-71.5, -34], b: [-71.5, 24], h: 1.2 }];
export const LAMPS = [[-5.4, -3.8], [-28, -3.8], [-50, -3.8], [18, -3.8], [-16, -13.9], [-40, -13.9], [6, -13.9]], TREES = [[-76, -24, 11], [-79, -12, 12], [-75, -1, 10], [-80, 9, 12], [-76, 19, 11]];
/** The front steps, over the sunken area, and where the cards stand in the windows. */
export const STEPS = [.45, STREET.area, 1.85, 0];

export const EYES = {
  40: { at: [9.2, -11.6], yaw: -42, f: 640, hy: 500 },
  // The hall is seen from the fourth step of the stairs: from the floor one could not see both doors.
  41: { in: IN, at: [.75, 3.45], to: [1.65, 0], z: 2.18, f: 580, hy: 300 }, 42: { in: IN, at: [4.1, 5.28], to: [5.1, .9], f: 640, hy: 384 }, 43: { in: IN, at: [.34, .34], to: [2.0, 3.6], f: 620, hy: 350 }, 44: { in: IN, at: [5.5, 4.05], to: [4.6, 0], f: 600, hy: 296 },
};
function barred([x, y]) { if (y < STREET.kerb + .3) return 'roadway'; if (y > STREET.area - .35) return x > STEPS[0] + .2 && x < STEPS[2] - .2 && y < -.3 ? null : 'railings'; return null; }
export const { T, back, place, places, view, eye, foot, ground, level, barred: closed } = city({ houses: HOUSES, turn: TURN, eyes: EYES, spots: SPOTS, grounds: GROUNDS, base: .1, barred });
