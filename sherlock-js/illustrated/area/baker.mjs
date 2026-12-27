// Baker Street and the house of Holmes, in metres. The game goes north through the front door, so the frame
// is square to the compass: x runs along the street to the east, y from the street into the house. It is the
// frame of the picture of the street, art/street.mjs, which cuts our house at its right edge: the third bay
// lies just outside. The pictures of the house came before this plan, each with measures of its own; where
// they do not fit one another, locations/baker-street.md says what was chosen. Data only.
import { city } from './city.mjs';

export const TURN = 0, IN = 'baker';
/** The three bays of the front, and how deep the rooms on the street are. The hall and the landing go further back, and behind Holmes' room there is a narrow wing for the closet. */
const BAY = 3.05, WIDE = 3 * BAY, DEEP = 5.4, BACK = 6.6, WING = [4.6, DEEP, 7.6, 7.75], front = [1.56, 4.35, 7.86];
const sash = (xs, w, sill, top, y = 0) => xs.map(x => ({ x, y, w, sill, top })), above = (z, h, sill, top) => ({ z, h, rooms: [{ name: 'Altre stanze della casa', rects: [[0, 0, WIDE, DEEP], [0, DEEP, BAY, BACK]], paint: '#a89c88' }], doors: [], windows: [...sash(front, 1.15, sill, top), ...sash([4.6, 7.4], 1.1, sill, top, DEEP), ...sash([1.5], 1, sill, top, BACK)] });
export const HOUSES = {
  baker: {
    name: 'Baker Street 221B', at: [-6, 0], turn: TURN, z: .42, wall: '#a98352', roof: '#6b6f7a', trim: '#e9dfc4', thick: .2,
    floors: [
      { z: 0, h: 3.15, rooms: [
        { id: 6, rects: [[0, 0, BAY, BACK]], paint: '#9c3a2c' }, { name: 'Salotto di sotto', rects: [[BAY, 0, WIDE, DEEP]], paint: '#a89c88' }, { name: 'Cucina', rects: [[0, BACK, 4.6, 10]], paint: '#a89c88', h: 2.7 }, { name: 'Dispensa', rects: [[BAY, DEEP, 4.6, BACK]], paint: '#a89c88', h: 2.7 }, { name: 'Retrocucina', rects: [WING], paint: '#a89c88' }],
      doors: [{ x: 1.56, y: 0, w: 1.12, top: 2.12, ids: [5, 6], gate: 19, c: '#17161a' }, { x: BAY, y: 4.8, w: .9, top: 2.12, ids: [6, 'parlour'] }, { x: 2.03, y: BACK, w: .86, top: 2.12, ids: [6, 'kitchen'] }, { x: 3.85, y: BACK, w: .8, top: 2, ids: ['kitchen', 'larder'] }, { x: 4.6, y: 7.2, w: .8, top: 2, ids: ['kitchen', 'scullery'] }],
      windows: [...sash(front.slice(1), 1.6, .63, 2.73), ...sash([2.4], 1.4, .9, 2.4, 10), ...sash([6.1], .8, 1.2, 2.4, WING[3])] },
      { z: 3.4, h: 3.3, rooms: [
        { id: 7, rects: [[1.25, 1.5, BAY, 5.3], [0, 0, BAY, 1.5], [0, 5.3, BAY, BACK]], paint: '#9c3a2c' }, { name: 'Vano della scala', well: true, rail: true, rects: [[0, 1.5, 1.25, 5.3]], paint: '#9c3a2c' }, { id: 8, rects: [[BAY, 0, WIDE, DEEP]], paint: '#7f1f30' }, { id: 9, rects: [WING], paint: '#7d5b3a', h: 2.3 }],
      doors: [{ x: BAY, y: 2.04, w: .9, top: 2.12, ids: [7, 8], gate: 21 }, { x: 6.1, y: DEEP, w: .9, top: 2.05, ids: [8, 9], gate: 50 }],
      windows: [...sash(front, 1.25, .6, 2.8).map(o => ({ ...o, lit: true })), { x: 1.86, y: BACK, w: 1.05, sill: 1.05, top: 2.75 }] },
      above(6.85, 2.6, .5, 2.25), above(9.6, 2.1, .35, 1.6)],
    roofs: [{ rect: [0, 0, WIDE, DEEP], flat: .43, low: 11.75 }, { rect: [0, DEEP, BAY, BACK], flat: .43, low: 11.75 }, { rect: [0, BACK, BAY, 10], lean: 'N', low: 2.95, top: 4.04 }, { rect: [BAY, DEEP, 4.6, 10], lean: 'N', low: 2.95, top: 4.42 }, { rect: WING, lean: 'N', low: 5.75, top: 6.35 }],
    chimneys: [[8.75, .5, .4, 1.75, 14.2]], stairs: [{ from: [.61, 1.55], to: [.61, 5.3], w: 1.12, z0: 0, z1: 3.4, open: 1, ids: [6, 7] }],
  },
};
/** Across the street, from our wall to the houses in front: the sunken areas with their railings, the pavement, the roadway. */
export const STREET = { area: -1.35, kerb: -3.75, far: -15.2, front: -19, pave: .14, ground: 3.75, top: 12.6 }, HOUSE = 6.1, SPOTS = { 5: [-4.3, -2.65] };
const E = WIDE - 6, W0 = -140, W1 = 40, P = STREET.pave;
/** The terrace: twin houses on both sides of ours, one door and one window each. */
export const TERRACE = [...Array.from({ length: 11 }, (_, i) => -6 - HOUSE * (i + 1)), ...Array.from({ length: 5 }, (_, i) => E + HOUSE * i)];
const WEST = Math.min(...TERRACE), EAST = Math.max(...TERRACE) + HOUSE;
export const GROUNDS = [
  { kind: 'earth', rect: [W0, 0, W1, 26], z: .1, who: 'cortili' }, { kind: 'earth', rect: [W0, -32, W1, STREET.front], z: .1, who: 'cortili' }, { kind: 'road', rect: [W0, STREET.far, W1, STREET.kerb], z: 0, who: 'Baker Street' },
  { kind: 'flags', rect: [W0, STREET.kerb, W1, STREET.area], z: P, who: 'marciapiede', kerbs: 'S' }, { kind: 'flags', rect: [W0, STREET.area, WEST, 0], z: P, who: 'marciapiede', kerbs: 'S' }, { kind: 'flags', rect: [W0, STREET.front, W1, STREET.far], z: P, who: 'marciapiede', kerbs: 'N' },
  { kind: 'pit', rect: [WEST, STREET.area, EAST, 0], z: 0, who: 'fossato davanti agli scantinati', color: '#4d4540' }];
const TONES = ['#a07a4c', '#94704f', '#ad8a58'], ROWS = [[4.12, 2.45], [7.75, 1.75], [10.35, 1.25]], stacks = x => [[x + .2, .3, 1.1, .6, 13.9], [x + HOUSE - 1.3, .3, 1.1, .6, 13.9]];
export const BLOCKS = [
  ...TERRACE.map((x, i) => ({ rect: [x, 0, x + HOUSE, 8.4], side: 'S', low: STREET.top - .8, rows: ROWS, bays: 2, stacks: stacks(x), body: TONES[i % 3], name: 'case di Baker Street' })),
  ...Array.from({ length: 24 }, (_, i) => ({ rect: [W1 - HOUSE * (i + 1) - 4, STREET.front - 10, W1 - HOUSE * i - 4, STREET.front], side: 'N', low: 12 + i % 3 * .5, rows: [[1, 1.9], [4.4, 1.9], [7.6, 1.9], [10, 1.3]], bays: 2, body: TONES[(i * 2 + 1) % 3], name: 'case di fronte' }))];
/** At the end of the road, on our side, a church with its steeple: only a shape in the fog, in the picture. */
export const CHURCH = { tower: [-105.7, -1.95, -102.3, 1.45], high: 14.7, top: 23.4, nave: [-110, 1.45, -98, 24], roof: [8, 13.4] };
/** The steps of each door over the area: ours, and those of the neighbours. */
export const DOORS = [-6, ...TERRACE].map(x => [x + .75, x + 2.37]);
const run = (a, b) => ({ a: [a, STREET.area], b: [b, STREET.area], h: 1.15 });
export const RAILS = [-6, ...TERRACE].flatMap(x => [run(x, x + .72), run(x + 2.4, x === -6 ? E : x + HOUSE)]);
export const LAMPS = [-7.4, -19.6, -31.8, -44, -56.2, -68.4, 5.6, 18, 30].map(x => [x, STREET.kerb + .4]).concat([-14, -38, -62, -86, 10].map(x => [x, STREET.far - .4]));
export const WALLS = [{ a: [-6, 8.4], b: [-6, 17], h: 2.2, name: 'muri dei cortili' }, { a: [E, 8.4], b: [E, 17], h: 2.2, name: 'muri dei cortili' }, { a: [-6, 17], b: [E, 17], h: 2.2, name: 'muri dei cortili' }], TREES = [];
/** What is always there in the house and is not a thing of the game: where, in its plan, how wide and how deep. */
export const FURNITURE = [
  { room: 6, kind: 'stand', at: [2.77, 2.76], size: [.22, 1.08] },
  { room: 7, kind: 'clock', at: [.42, 6.27], size: [.46, .3] }, { room: 7, kind: 'half', at: [2.76, 4.3], size: [.36, .84] },
  { room: 8, kind: 'books', at: [8.79, 2.95], size: [.34, 1.2] }, { room: 8, kind: 'couch', at: [6.4, .66], size: [1.7, .84] }, { room: 8, kind: 'chemistry', at: [3.68, .72], size: [.84, .9] }, { room: 8, kind: 'papers', at: [5.3, .42], size: [.4, .34] }, { room: 8, kind: 'table', at: [6.12, 1.62], size: [.66, .66] },
  { room: 9, kind: 'dressing', at: [4.98, 7.16], size: [.5, .84] }, { room: 9, kind: 'shelves', at: [7.34, 7.06], size: [.28, 1.04] }, { room: 9, kind: 'trunk', at: [6.12, 7.38], size: [.98, .44] },
];

export const EYES = {
  5: { at: [0, -6.6], yaw: -49, f: 720, hy: 486 },
  // From just inside the front door, and above it; from the door of the closet; from the threshold of the closet itself.
  6: { in: IN, at: [1.62, .28], yaw: 0, z: 1.5, f: 740, hy: 322 }, 7: { in: IN, at: [1.9, .3], yaw: 13, z: 1.55, f: 760, hy: 306 }, 8: { in: IN, at: [6.1, 5.18], yaw: 180, z: 1.55, f: 700, hy: 326 }, 9: { in: IN, at: [6.1, 5.62], yaw: 0, z: 1.42, f: 520, hy: 318 },
};
function barred([x, y]) {
  if (y < STREET.kerb + .3) return 'roadway'; if (y > STREET.area - .35) return DOORS.some(([a, b]) => x > a + .2 && x < b - .2) && y < -.3 ? null : 'railings'; for (const q of LAMPS) if (Math.hypot(x - q[0], y - q[1]) < .45) return 'lamp'; return null;
}
export const { T, back, place, places, view, eye, foot, ground, level, barred: closed } = city({ houses: HOUSES, turn: TURN, eyes: EYES, spots: SPOTS, grounds: GROUNDS, base: .1, barred });
