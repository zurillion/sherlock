// Buckingham Palace Road and the Victoria station of the District Railway, in metres. The game goes from the
// street to the station, and from one platform to the other, to the east: x is that way, y runs along the
// street to the north. The origin is the middle of the front of the station. The street is above; the rails,
// along y, four metres and a half below. Data only: art/victoria-street.mjs and art/railway.mjs draw it.
import { city } from './city.mjs';
import { grounds, shut } from './railway.mjs';

export const TURN = 0, IN = 'victoria';
export const STREET = { kerb: -7.6, far: -17, front: -20, pave: .14 };
/** Two tracks between two platforms, as on the plan of 1888. The roof is that of the sister stations of 1868:
 *  ribs in half an ellipse from wall to wall, one bay of glass and one of boards; pairs of tall arches in the walls. */
export const RAILWAY = {
  name: 'VICTORIA', under: 'DISTRICT RAILWAY', x: [13, 28.6], y: [-40, 44], z: -4.3, brick: '#c2a468', arcade: 'twin', seed: 12,
  decks: [{ x: [13, 17.5] }, { x: [24.1, 28.6] }], beds: [[17.5, 24.1]],
  roof: { kind: 'ellipse', spring: 7.3, rise: 4.4, bay: 7, glass: [.1, .9], strips: true, deep: .4 },
  stairs: [{ rect: [13, 1.3, 14.9, 8.7], up: 'S', high: 4.46 }, { rect: [26.7, -8.7, 28.6, -1.3], up: 'N', high: 4.46 }],
  bridges: [{ rect: [13, -1.3, 28.6, 1.3], z: .16, signs: [{ x: 16.5, text: 'WAY OUT', side: 'N' }, { x: 25.2, text: 'PLATFORM 2', side: 'N' }, { x: 24.8, text: 'WAY OUT', side: 'S' }, { x: 16.4, text: 'PLATFORM 1', side: 'S' }], posts: [16.7, 24.9] }],
  gates: [{ side: 'W', y: 0, z: .16, w: 2.6, h: 2.6 }], named: { E: [1, 4, 7, 10], W: [0, 3, 6, 9] },
  ends: { S: { kind: 'open', bridge: true, low: .2 }, N: { kind: 'tunnel' } },
};
const bay = [-3.4, 3.4], sash = (y, w = 1.6) => ({ x: 0, y, w, sill: 1, top: 3.9 });
export const HOUSES = {
  victoria: {
    name: 'Stazione di Victoria della District Railway', at: [0, 0], turn: TURN, z: .16, wall: '#d6c08a', roof: '#6b6f7a', trim: '#efe6cc', thick: .3,
    floors: [
      { z: 0, h: 4.9, rooms: [
        { id: 29, rects: [[0, -7.5, 12, 7.5]], paint: '#c9b88a' }, { name: 'Deposito bagagli', rects: [[0, 7.5, 12, 13.5]], paint: '#8a7a64' }, { name: 'Sala d’aspetto', rects: [[0, -13.5, 12, -7.5]], paint: '#8a7a64' }],
        doors: [{ x: 0, y: 0, w: 2.4, top: 3.3, ids: [28, 29], open: true }, { x: 12, y: 0, w: 2.6, top: 2.6, ids: [29, 30], open: true }, { x: 3, y: 7.5, w: 1, top: 2.2, ids: [29, 'luggage'] }, { x: 9.4, y: -7.5, w: 1, top: 2.2, ids: [29, 'waiting'] }],
        windows: [...bay.map(y => sash(y)), ...[-5.9, 5.9].map(y => sash(y)), ...[-9, -12, 9, 12].map(y => sash(y))] }],
    roofs: [{ rect: [0, -13.5, 12, 13.5], low: 5.3, flat: .3 }],
    chimneys: [[10.6, -13.2, .8, 1.4, 8.6], [10.6, 11.8, .8, 1.4, 8.6]], stairs: [],
  },
};
/** The curved canopy over the door, on two columns, with the name of what is behind it. */
export const CANOPY = { y: [-3, 3], out: 3.2, low: 3.62, rise: 1, posts: [-2.8, 2.8] };
/** The Grosvenor Hotel of 1862: five floors and the attics, a high roof on either end. `floors`: where the windows of each begin, and how high they are. */
export const HOTEL = { rect: [0, -84, 12, -18.4], low: 21.8, bays: 19, floors: [[1.15, 3], [6.1, 2.9], [10.4, 2.6], [14.3, 2.2], [17.9, 1.9]], ground: 5.1, top: 26, pavilions: [[-.7, -84, 12, -74.6], [-.7, -27.8, 12, -18.4]], high: 30.6, body: '#cdb06c' };
export const SPOTS = { 28: [-17.7, 7.6], 30: [16.4, 4.6], 31: [25.2, -4.6] };

const Y0 = -92, Y1 = 92, P = STREET.pave, [CX0, CX1] = RAILWAY.x, [CY0, CY1] = RAILWAY.y;
export const GROUNDS = [
  { kind: 'earth', rect: [0, Y0, CX0 - .9, Y1], z: .1, who: 'cortili' }, { kind: 'earth', rect: [CX1 + .9, Y0, 60, Y1], z: .1, who: 'cortili' }, { kind: 'earth', rect: [CX0 - .9, CY1, CX1 + .9, Y1], z: .1, who: 'cortili' }, { kind: 'earth', rect: [CX0 - .9, Y0, CX1 + .9, CY0 - 24], z: .1, who: 'cortili' }, { kind: 'earth', rect: [-46, Y0, STREET.front, Y1], z: .1, who: 'cortili' },
  { kind: 'road', rect: [STREET.far, Y0, STREET.kerb, Y1], z: 0, who: 'Buckingham Palace Road', run: 'y' }, { kind: 'flags', rect: [STREET.kerb, Y0, 0, Y1], z: P, who: 'marciapiede', kerbs: 'W', run: 'y' }, { kind: 'flags', rect: [STREET.front, Y0, STREET.far, Y1], z: P, who: 'marciapiede', kerbs: 'E', run: 'y' },
  ...grounds({ ...RAILWAY, tail: 24 })];

const shop = (name, color, goods = 'jars') => ({ name, color, goods, ledge: .27 }), TONES = ['#b08a60', '#a97f58', '#e2d8bd', '#b59468'];
/** The other side, and what is north of the station: houses of brick and of stucco, with shops for the travellers. */
const run = (y, list, side) => list.map(([w, low, look = {}], i) => { const a = y; y += w; return { rect: side === 'W' ? [0, a, 11, a + w] : [STREET.front - 11, a, STREET.front, a + w], side, low, bays: Math.max(2, Math.round(w / 2.7)), door: 0, body: TONES[(i + (side === 'W' ? 1 : 0)) % 4], seed: i * 7 + (side === 'W' ? 5 : 33), name: 'case di Buckingham Palace Road', ...look }; });
export const BLOCKS = [
  ...run(18, [[7.4, 12.6, { shop: shop('RAILWAY DINING ROOMS', '#5a2430') }], [7.4, 12.6, { shop: shop('TRUNKS', '#2f4a3a', 'boots') }], [7.4, 13.2], [7.4, 13.2], [7.4, 13.2], [7.4, 12.4], [7.4, 12.4], [7.4, 13], [7.4, 13], [7.4, 13]], 'W'), ...run(-92, [[7.6, 13]], 'W'),
  ...run(-92, [[8, 13.4], [8, 13.4], [8, 13.4], [8, 12.6], [8, 12.6], [8, 13], [8, 13], [8, 13.4], [8, 13.4, { shop: shop('CHEMIST', '#26334f') }], [8, 12.6, { shop: shop('PORTMANTEAUX', '#5a2430', 'boots') }], [8, 12.6, { shop: shop('HATTER', '#2f4a3a', 'hats') }], [8, 13, { shop: shop('CIGARS', '#3a3540') }], [8, 13], [8, 13.4], [8, 13.4], [8, 13.4], [8, 13], [8, 13], [8, 13], [8, 13], [8, 13], [8, 13], [8, 13]], 'E'),
  { rect: [-38, Y0 - 12, 18, Y0], side: 'N', low: 13, bays: 18, door: 8, body: TONES[0], seed: 71, name: 'case in fondo' }, { rect: [-38, Y1, 18, Y1 + 12], side: 'S', low: 13, bays: 18, door: 8, body: TONES[2], seed: 72, name: 'case in fondo' }];
/** Beyond the cutting, the low wooden ranges of the main line stations. */
export const BACKS = [[31, -60, 44, -12, 7], [31, -9, 46, 30, 8], [31, 33, 44, 64, 9.4]].map(([x0, y0, x1, y1, low], i) => ({ rect: [x0, y0, x1, y1], side: 'W', low, body: ['#8f7a63', '#94806a', '#a07652'][i], name: 'stazioni della linea principale' }));
export const LAMPS = [[-16.5, 1], [-16.5, 27], [-16.5, -26], [-7.1, -17], [-7.1, 20], [-16.5, -52], [-7.1, -46], [-16.5, 54], [-7.1, 46]], WALLS = [{ a: [0, -18.4], b: [0, -13.5], h: 2.4, color: '#c2a468', name: 'muro' }, { a: [0, 13.5], b: [0, 18], h: 2.4, color: '#c2a468', name: 'muro' }], RAILS = [], TREES = [];

export const EYES = {
  28: { at: [-18.4, 20.5], yaw: 133, f: 600, hy: 500 }, 29: { in: IN, at: [1, 6.5], yaw: 128, f: 560, hy: 370 },
  30: { at: [15.7, 19.9], yaw: 180, f: 700, hy: 400, cx: 960 }, 31: { at: [25.9, -22.9], yaw: 0, f: 700, hy: 400, cx: 960 },
};
function barred(p) {
  const [x, y] = p; if (x > CX0 - .9) return shut(RAILWAY, p); if (x > -.4 || x > -1.1 && y < -18) return 'house'; if (x < STREET.front + .3) return 'house'; if (x > STREET.far - .25 && x < STREET.kerb + .25) return 'roadway'; for (const q of LAMPS) if (Math.hypot(x - q[0], y - q[1]) < .45) return 'lamp'; for (const q of CANOPY.posts) if (Math.hypot(x + CANOPY.out - .2, y - q) < .4) return 'column'; return null;
}
export const { T, back, place, places, view, eye, foot, ground, level, barred: closed } = city({ houses: HOUSES, turn: TURN, eyes: EYES, spots: SPOTS, grounds: GROUNDS, base: .1, barred });
