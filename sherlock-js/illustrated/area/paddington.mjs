// Bishop's Road and the Paddington station of the Metropolitan Railway, in metres. The frame is turned by
// 45 degrees, because the game goes from the street to the station, and from one platform to the other, to
// the south-east: x is that way, y runs along the street to the north-east. The origin is the middle of the
// front, on the line of its five bays. The street is above; the rails, along y, five metres below.
// Data only: art/paddington-street.mjs and art/railway.mjs draw it.
import { city } from './city.mjs';
import { grounds, shut } from './railway.mjs';

export const TURN = -45, IN = 'paddington';
export const STREET = { kerb: -7.2, far: -16, front: -19, pave: .14 };
/** The first station of the line, of 1863: two tracks between two platforms, in a cutting with walls of blind
 *  arches, under bow girders of sixty-two feet; the bridge between the platforms is at the level of the hall. */
export const RAILWAY = {
  name: 'BISHOP’S ROAD', under: 'PADDINGTON', x: [12, 30.9], y: [-36, 60], z: -5.1, brick: '#b89a62', arcade: 'blind', seed: 8,
  decks: [{ x: [12, 18.15] }, { x: [24.75, 30.9] }], beds: [[18.15, 24.75]],
  roof: { kind: 'bow', spring: 8.4, rise: 3, bay: 8, glass: [.12, .88], deep: .38 },
  stairs: [{ rect: [12, 1.3, 14, 9.9], up: 'S', high: 5.26 }, { rect: [28.9, -9.9, 30.9, -1.3], up: 'N', high: 5.26 }],
  bridges: [{ rect: [12, -1.3, 30.9, 1.3], z: .16, signs: [{ x: 15.9, text: 'WAY OUT', side: 'N' }, { x: 27.4, text: 'PLATFORM 2', side: 'N' }, { x: 26.6, text: 'WAY OUT', side: 'S' }, { x: 15.6, text: 'PLATFORM 1', side: 'S' }], posts: [17.4, 25.5] }],
  gates: [{ side: 'W', y: 0, z: .16, w: 2.6, h: 2.7 }], named: { E: [1, 6, 9], W: [2, 5, 8] }, // on which bays of the wall that looks east, and of the other, the name stands
 
  ends: { S: { kind: 'tunnel' }, N: { kind: 'open', bridge: true, low: .1 } },
};
const pavilion = y => ({ rect: [-3.2, y, 11, y + 6.4], low: 5.2, flat: .9 });
export const HOUSES = {
  paddington: {
    name: 'Stazione di Bishop’s Road', at: [0, 0], turn: TURN, z: .16, wall: '#ded0aa', roof: '#6b6f7a', trim: '#efe6cc', thick: .3,
    floors: [
      { z: 0, h: 4.7, rooms: [
        { id: 25, rects: [[0, -8, 11, 8]], paint: '#b9bd9a' }, { name: 'Sala d’aspetto', rects: [[-3.2, -14.4, 11, -8]], paint: '#8a7a64' }, { name: 'Uffici della ferrovia', rects: [[-3.2, 8, 11, 14.4]], paint: '#8a7a64' }, { name: 'Deposito', rects: [[1.4, 14.4, 9.4, 25]], paint: '#8a7a64' }],
        doors: [{ x: 0, y: 0, w: 2, top: 3.3, ids: [24, 25], open: true }, { x: 11, y: 0, w: 2.6, top: 2.7, ids: [25, 26], open: true }, { x: 7.6, y: -8, w: 1, top: 2.2, ids: [25, 'waiting'] }, { x: 8.7, y: 8, w: .9, top: 2.2, ids: [25, 'tickets'] },
          { x: -1.6, y: -8, w: 1.5, top: 3.2, ids: [24, 'waiting'] }, { x: -1.6, y: 14.4, w: 1.5, top: 3.2, ids: [24, 'tickets'] }, { x: 5.4, y: 14.4, w: 1, top: 2.1, ids: ['tickets', 'store'] }],
        windows: [...[-6.4, -3.2, 3.2, 6.4].map(y => ({ x: 0, y, w: 1.5, sill: 1.05, top: 3.5 })), ...[-11.2, 11.2].map(y => ({ x: -3.2, y, w: 2.7, sill: 1.15, top: 3.6 })), ...[17, 19.8, 22.6].map(y => ({ x: 1.4, y, w: 1.2, sill: 1.05, top: 3.2 }))] }],
    roofs: [{ rect: [0, -8, 11, 8], low: 5, flat: .8 }, pavilion(-14.4), pavilion(8), { rect: [-2.5, -13.7, 10.3, -8.7], hip: 'x', low: 6, top: 8.7 }, { rect: [-2.5, 8.7, 10.3, 13.7], hip: 'x', low: 6, top: 8.7 }, { rect: [1.4, 14.4, 9.4, 25], low: 4.3, flat: .7 }],
    chimneys: [[9.5, -14, .9, 1.4, 9.4], [9.5, 12.6, .9, 1.4, 9.4], [6.6, 23.4, 1.4, .9, 6.6]], stairs: [],
  },
};
export const SPOTS = { 24: [-16.7, 7.6], 26: [16.2, 5.4], 27: [27.2, -5.2] };

const Y0 = -92, Y1 = 92, P = STREET.pave, [CX0, CX1] = RAILWAY.x;
export const GROUNDS = [
  { kind: 'earth', rect: [0, Y0, CX0 - .9, Y1], z: .1, who: 'cortili' }, { kind: 'earth', rect: [CX1 + .9, Y0, 62, Y1], z: .1, who: 'cortili' }, { kind: 'earth', rect: [CX0 - .9, Y0, CX1 + .9, RAILWAY.y[0]], z: .1, who: 'cortili' }, { kind: 'earth', rect: [-46, Y0, STREET.front, Y1], z: .1, who: 'cortili' },
  { kind: 'road', rect: [STREET.far, Y0, STREET.kerb, Y1], z: 0, who: 'Bishop’s Road', run: 'y' }, { kind: 'flags', rect: [STREET.kerb, Y0, 0, Y1], z: P, who: 'marciapiede', kerbs: 'W', run: 'y' }, { kind: 'flags', rect: [0, 14.4, 1.4, 25], z: P, who: 'marciapiede', run: 'y' }, { kind: 'flags', rect: [STREET.front, Y0, STREET.far, Y1], z: P, who: 'marciapiede', kerbs: 'E', run: 'y' },
  ...grounds({ ...RAILWAY, tail: 24 })];

const shop = (name, color, goods = 'jars', blind) => ({ name, color, goods, blind, ledge: .27 }), PALE = ['#e6dcc0', '#ddd0ae', '#e2d8bd', '#d8cca8'];
/** Stucco houses of the 1840s and 1850s, as all round Paddington, some with a shop. */
const run = (y, list, side) => list.map(([w, low, look = {}], i) => { const a = y; y += w; return { rect: side === 'W' ? [0, a, 11, a + w] : [STREET.front - 11, a, STREET.front, a + w], side, low, bays: Math.max(2, Math.round(w / 2.7)), door: 0, body: PALE[(i + (side === 'W' ? 0 : 2)) % 4], seed: i * 5 + (side === 'W' ? 9 : 47), name: 'case di Bishop’s Road', ...look }; });
export const BLOCKS = [
  ...run(-92, [[8, 13.4], [8, 13.4], [8, 13.4], [8, 13.4], [8, 13.4], [7.6, 12.2, { shop: shop('STATIONER', '#2f4a3a') }], [7.6, 12.2, { shop: shop('CHEMIST', '#5a2430'), body: '#b08a60' }], [7.6, 12.2, { shop: shop('DINING ROOMS', '#26334f'), body: '#b08a60' }], [7.6, 12.2, { body: '#b08a60' }]], 'W'),
  ...run(32, [[8, 12.6], [8, 13.6], [8, 13.6], [8, 13.6], [8, 13.6], [8, 13.6], [8, 13.6]], 'W'),
  ...run(-92, [[8, 13], [8, 13], [8, 13], [8, 13], [8, 13.8], [8, 13.8], [8, 13.8], [8, 13.8], [8, 13], [8, 13], [8, 13], [8, 12.4, { shop: shop('LUGGAGE STORES', '#3a3540', 'boots') }], [8, 12.4, { shop: shop('TOBACCO', '#6d4a1e') }], [8, 13], [8, 13], [8, 13], [8, 13.6], [8, 13.6], [8, 13.6], [8, 13.6], [8, 13.6], [8, 13.6], [8, 13.6]], 'E'),
  { rect: [-38, Y0 - 12, 18, Y0], side: 'N', low: 12.6, bays: 18, door: 8, body: PALE[1], seed: 91, name: 'case in fondo' }, { rect: [-38, Y1, 18, Y1 + 12], side: 'S', low: 13, bays: 18, door: 8, body: PALE[0], seed: 92, name: 'case in fondo' }];
/** Beyond the cutting, the backs of the goods sheds. */
export const BACKS = [[33, -34, 45, -12, 10], [33, -9, 46, 14, 12.6], [33, 18, 44, 40, 9.4]].map(([x0, y0, x1, y1, low], i) => ({ rect: [x0, y0, x1, y1], side: 'W', low, body: ['#94704f', '#a07652', '#8f7a63'][i], name: 'magazzini' }));
export const LAMPS = [[-15.5, 0], [-15.5, 27], [-15.5, -26], [-6.7, -20], [-6.7, 34], [-15.5, -52], [-6.7, -46], [-15.5, 54]], WALLS = [{ a: [0, -21.6], b: [0, -14.4], h: 2, color: '#b89a62', name: 'muro' }, { a: [1.4, 25], b: [1.4, 32], h: 2, color: '#b89a62', name: 'muro' }], RAILS = [], TREES = [];

export const EYES = {
  24: { at: [-17.4, 19.5], yaw: 137, f: 640, hy: 470 }, 25: { in: IN, at: [1, -6.9], yaw: 50, f: 560, hy: 370 },
  26: { at: [15.5, 23.4], yaw: 180, f: 700, hy: 400, cx: 960 }, 27: { at: [27.4, -23.4], yaw: 0, f: 700, hy: 400, cx: 960 },
};
function barred(p) {
  const [x, y] = p; if (x > CX0 - .9) return shut(RAILWAY, p); if (x > -.4 || x > -3.6 && Math.abs(y) > 7.6 && Math.abs(y) < 14.8) return 'house'; if (x < STREET.front + .3) return 'house'; if (x > STREET.far - .25 && x < STREET.kerb + .25) return 'roadway'; for (const q of LAMPS) if (Math.hypot(x - q[0], y - q[1]) < .45) return 'lamp'; return null;
}
export const { T, back, place, places, view, eye, foot, ground, level, barred: closed } = city({ houses: HOUSES, turn: TURN, eyes: EYES, spots: SPOTS, grounds: GROUNDS, base: .1, barred });
