// Aldersgate Street and the station of the Metropolitan Railway, in metres. The frame is turned by 45
// degrees, because the game goes from the street to the station, and from one platform to the other, to
// the north-west: y is that way, x runs along the street to the north-east. The origin is the west corner
// of the cutting on the line of the fronts. The street is above; the rails, along y, five metres below.
// Data only: art/aldersgate-street.mjs and art/railway.mjs draw it.
import { city } from './city.mjs';
import { grounds, shut } from './railway.mjs';

export const TURN = 45, IN = 'aldersgate';
export const STREET = { kerb: -3.2, far: -11.2, front: -14.2, pave: .14 };
/** The station of 1865, as it stood in 1884: tracks 1 and 2 of the Metropolitan between the first platform and
 *  the island, the two of the Widened Lines beyond it, one arch of iron and glass over all. */
export const RAILWAY = {
  name: 'ALDERSGATE STREET', x: [0, 24.4], y: [11, 99], z: -5.1, brick: '#a8794c', arcade: 'alcove', seed: 5,
  decks: [{ x: [0, 2] }, { x: [8.6, 13.2] }, { x: [19.8, 24.4] }], beds: [[2, 8.6], [13.2, 19.8]],
  roof: { kind: 'arch', spring: 6.3, rise: 7.6, bay: 8.8, glass: [.2, .8], deep: .7, lattice: true },
  stairs: [{ rect: [22.3, 13.6, 24.4, 22.2], up: 'S', high: 5.26 }, { rect: [9.9, 13.6, 11.9, 22.2], up: 'S', high: 5.26 }],
  bridges: [{ rect: [0, 11, 24.4, 13.6], z: .16, signs: [{ x: 16.5, text: 'WAY OUT' }], posts: [2.4, 8.9, 12.9, 19.9] }],
  bills: [{ side: 'W', y: 26.4, w: 1.1, h: 1.5, up: .95, n: 4 }],
  ends: { S: { kind: 'tunnel', doors: [{ x: 10.9, z: .16, w: 2.6, h: 3, door: true }, { x: 6.6, z: 1.16, w: 1.7, h: 1.9 }, ...[7.25, 10.15, 13.05, 15.95].map(x => ({ x, z: 5.76, w: 1.1, h: 1.8 }))] }, N: { kind: 'open', bridge: true, low: 1.2 } },
};
export const HOUSES = {
  aldersgate: {
    name: 'Stazione di Aldersgate', at: [0, 0], turn: TURN, z: .16, wall: '#d6c79c', roof: '#6b6f7a', trim: '#efe6cc', thick: .3,
    floors: [
      { z: 0, h: 4.5, rooms: [
        { id: 15, rects: [[4.4, 0, 17.4, 11]], paint: '#c9b48a' }, { name: 'Ufficio dei biglietti', rects: [[0, 0, 4.4, 11]], paint: '#8a7a64' }, { name: 'Deposito dei bagagli', rects: [[17.4, 0, 25.6, 11]], paint: '#8a7a64' }],
        doors: [{ x: 10.9, y: 0, w: 2.2, top: 2.9, ids: [14, 15], open: true }, { x: 10.9, y: 11, w: 2.6, top: 3, ids: [15, 16], open: true }, { x: 4.4, y: 9.6, w: .85, top: 2.05, ids: [15, 'tickets'] }, { x: 17.4, y: 8.4, w: .9, top: 2.05, ids: [15, 'parcels'] }, { x: 23.4, y: 0, w: 1.3, top: 2.4, ids: [14, 'parcels'] }],
        windows: [{ x: 6.6, y: 0, w: 1.7, sill: 1, top: 2.9 }, { x: 15.2, y: 0, w: 1.7, sill: 1, top: 2.9 }, { x: 2.2, y: 0, w: 1.7, sill: 1, top: 2.9 }, { x: 19.6, y: 0, w: 1.4, sill: 1, top: 2.8 }, { x: 6.6, y: 11, w: 1.7, sill: 1, top: 2.9 }] },
      { z: 4.8, h: 3.3, rooms: [{ name: 'Uffici della ferrovia', rects: [[0, 0, 17.4, 11]], paint: '#8a7a64' }], doors: [], windows: [1.45, 4.35, 7.25, 10.15, 13.05, 15.95].flatMap(x => [{ x, y: 0, w: 1.15, sill: .8, top: 2.7 }, ...(x > 7 ? [{ x, y: 11, w: 1.1, sill: .8, top: 2.6 }] : [])]) },
      { z: 8.4, h: 2.7, rooms: [{ name: 'Alloggi della stazione', rects: [[0, 0, 17.4, 11]], paint: '#8a7a64' }], doors: [], windows: [1.45, 4.35, 7.25, 10.15, 13.05, 15.95].flatMap(x => [{ x, y: 0, w: 1.1, sill: .6, top: 2.2 }, { x, y: 11, w: 1.05, sill: .6, top: 2.1 }]) }],
    roofs: [{ rect: [0, 0, 17.4, 11], low: 11.4, flat: .9 }, { rect: [17.4, 0, 25.6, 11], low: 4.8, flat: .8 }], chimneys: [[.3, 3, 1, 2.4, 14.6], [16.1, 3, 1, 2.4, 14.6, 4.8], [8.2, 9.8, 2.2, .9, 14, 4.8]] /* the sixth number: over the hall they begin on the first floor, on the girders */, stairs: [],
  },
};
/** The roof of glass over the pavement, on slim columns by the kerb. */
export const CANOPY = { x: [4.6, 17.2], out: 2.9, low: 3.35, posts: [5.2, 8.7, 13.1, 16.6] };
export const SPOTS = { 14: [6.4, -12.6], 16: [21.9, 25.4], 17: [11.4, 42] };

const W0 = -84, W1 = 96, P = STREET.pave, Y1 = 124;
export const GROUNDS = [
  { kind: 'earth', rect: [W0, 0, -.9, Y1], z: .1, who: 'cortili' }, { kind: 'earth', rect: [25.3, 0, W1, Y1], z: .1, who: 'cortili' }, { kind: 'earth', rect: [W0, -44, W1, STREET.front], z: .1, who: 'cortili' },
  { kind: 'setts', rect: [W0, STREET.far, W1, STREET.kerb], z: 0, who: 'Aldersgate Street', color: '#7d766c' }, { kind: 'flags', rect: [W0, STREET.kerb, W1, 0], z: P, who: 'marciapiede', kerbs: 'S' }, { kind: 'flags', rect: [W0, STREET.front, W1, STREET.far], z: P, who: 'marciapiede', kerbs: 'N' },
  { kind: 'setts', rect: [-41, STREET.kerb, -33, 60], z: .02, who: 'Long Lane', run: 'y', color: '#7d766c' }, ...grounds({ ...RAILWAY, tail: 24 })];

const shop = (name, color, goods = 'jars', blind) => ({ name, color, goods, blind });
/** On the corner of Long Lane the Manchester Hotel, new in 1879. */
export const HOTEL = { rect: [-32, 0, 0, 11], side: 'S', low: 16.4, bays: 11, door: 5, body: '#b0623f', seed: 31, name: 'Manchester Hotel', style: 'fan', rows: [[4.3, 2.2], [7.8, 2], [11, 1.8], [13.8, 1.4]], stacks: [[-29, 4, 1.1, 3, 19.6], [-16, 4, 1.1, 3, 19.6], [-2.6, 4, 1.1, 3, 19.6]] };
/** The block of 1879 on the other side: shops below, warehouses above. The rest of the street is older. */
const run = (x, list, side) => list.map(([w, low, look = {}], i) => { const a = x; x += w; return { rect: side === 'S' ? [a, 0, a + w, 13] : [a, STREET.front - 12, a + w, STREET.front], side, low, bays: Math.max(2, Math.round(w / 2.6)), door: 0, body: ['#a07652', '#94704f', '#8f7a63', '#b08a60', '#a4573c'][(i * 2 + (side === 'S' ? 0 : 3)) % 5], seed: i * 5 + (side === 'S' ? 7 : 52), name: 'case di Aldersgate Street', ...look }; });
export const BLOCKS = [
  ...run(25.6, [[9, 14.6, { body: '#a4573c', shop: shop('FURRIER', '#26334f', 'cloth'), rows: [[4.1, 2.4], [7.6, 2.2], [11, 1.7]] }], [9, 14.6, { body: '#a4573c', shop: shop('PRINTERS SUPPLIES', '#2f4a3a'), rows: [[4.1, 2.4], [7.6, 2.2], [11, 1.7]] }], [7, 11.6, { shop: shop('TOBACCO', '#6d4a1e') }], [8, 12.4], [7.4, 11], [9, 13.4, { body: '#ddd0ae' }], [8, 12], [9, 13], [8, 11.6]], 'S'),
  ...run(-84, [[9, 12], [8, 13], [9, 11.4], [8.4, 12.6]], 'S'),
  ...run(-84, [[9, 12.4], [8.4, 11.4], [9, 13.2, { body: '#ddd0ae' }], [8, 12], [9.6, 11.6], [8, 13], [8.4, 12.2, { shop: shop('HATTER', '#5a2430', 'cloth') }], [9.6, 13.6, { shop: shop('LUGGAGE & TRUNKS', '#3a3540', 'boots') }], [8, 12.4], [9, 13], [8.4, 11.8], [9, 12.6], [8, 13.4], [9, 11.6], [8.4, 12.8], [9, 12], [8, 13], [9, 12.2], [8.4, 11.6]], 'N'),
  { rect: [W1, -34, W1 + 12, 30], side: 'W', low: 13.4, bays: 16, door: 7, body: '#a07652', seed: 90, name: 'case in fondo' }, { rect: [W0 - 12, -34, W0, 30], side: 'E', low: 12.6, bays: 16, door: 7, body: '#8f7a63', seed: 91, name: 'case in fondo' }];
/** What stands over the cutting on either side: the backs of warehouses. */
export const BACKS = [[-14, 16, -1.6, 34, 13], [-13, 36, -1.6, 56, 10.4], [-15, 58, -1.6, 80, 14], [26.2, 16, 38, 37, 12], [26.2, 40, 39, 60, 14.6], [26.2, 63, 37, 84, 11]].map(([x0, y0, x1, y1, low], i) => ({ rect: [x0, y0, x1, y1], side: i < 3 ? 'E' : 'W', low, body: ['#8f7a63', '#94704f', '#a07652'][i % 3], name: 'magazzini' }));
export const LAMPS = [[-4, -10.8], [31, -10.8], [-22, -3.6], [38, -3.6], [58, -10.8], [-46, -10.8]], WALLS = [], RAILS = [], TREES = [];

export const EYES = {
  14: { at: [.6, -13.5], yaw: 40, f: 560, hy: 470 }, 15: { in: IN, at: [16.6, 1.1], yaw: -35, f: 560, hy: 370 },
  16: { at: [22.8, 23.4], yaw: 0, f: 700, hy: 400, cx: 960 }, 17: { at: [10.2, 47], yaw: 180, f: 700, hy: 400, cx: 960 },
};
function barred(p) {
  const [x, y] = p; if (y > RAILWAY.y[0] + .001) return shut(RAILWAY, p); if (y > -.4) return 'house'; if (y < STREET.front + .3) return 'house'; if (y > STREET.far - .25 && y < STREET.kerb + .25) return 'roadway'; for (const q of LAMPS) if (Math.hypot(x - q[0], y - q[1]) < .45) return 'lamp'; return null;
}
export const { T, back, place, places, view, eye, foot, ground, level, barred: closed } = city({ houses: HOUSES, turn: TURN, eyes: EYES, spots: SPOTS, grounds: GROUNDS, base: .1, barred });
