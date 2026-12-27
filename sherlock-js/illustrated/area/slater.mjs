// Slater Street and the opium den: a plan of its own, in metres. The den stands at the bottom of a court
// that opens on the north side of the street, because the game goes north through its hidden door. x to
// the east along the street, y to the north; the origin is the west corner of the court. Data only.
import { city } from './city.mjs';

export const TURN = 0, IN = 'den';
/** The court: how wide it is, and where the house at its end begins. */
export const COURT = { wide: 3.2, deep: 5 };
const D = COURT.deep;
export const HOUSES = {
  den: {
    name: 'Fumeria d’oppio', at: [-2.4, D], turn: TURN, z: .16, wall: '#b8954e', roof: '#7a4a38', trim: '#2f5673', thick: .24,
    floors: [
      { z: 0, h: 2.5, rooms: [
        { id: 13, rects: [[1.2, 0, 7, 5.4]], paint: '#5d4a3a' }, { name: 'Scala dei dormitori', rects: [[0, 0, 1.2, 5.4]], paint: '#8a7a64' }, { name: 'Deposito', rects: [[7, 0, 8.2, 5.4]], paint: '#8a7a64' }, { name: 'Cucina della locanda', rects: [[0, 5.4, 8.2, 8]], paint: '#8a7a64' }],
      doors: [{ x: 3.9, y: 0, w: .95, top: 1.98, ids: [12, 13], gate: 29 }, { x: 1.2, y: 1.5, w: .75, top: 1.9, ids: [13, 'beds'] }, { x: 2.4, y: 5.4, w: .8, top: 1.9, ids: [13, 'kitchen'] }],
      windows: [{ x: 5.02, y: 0, w: .8, sill: .95, top: 1.85 }, { x: 4.1, y: 8, w: 1, sill: 1, top: 2 }] },
      { z: 2.72, h: 2.3, rooms: [{ name: 'Letti della locanda', rects: [[0, 0, 8.2, 8]], paint: '#8a7a64' }], doors: [], windows: [{ x: 2.98, y: 0, w: .78, sill: .8, top: 1.85 }, { x: 5.02, y: 0, w: .78, sill: .8, top: 1.85 }, { x: 2.2, y: 8, w: .9, sill: .8, top: 1.9 }, { x: 6, y: 8, w: .9, sill: .8, top: 1.9 }] }],
    roofs: [{ rect: [0, 0, 8.2, 8], axis: 'x', low: 5.1, top: 7.5, over: .25 }], chimneys: [[7.3, 3.4, .7, 1.2, 8.7]], stairs: [],
  },
};
/** The street: its two pavements, the roadway, and the arcaded wall of the goods station along the south side. */
export const STREET = { kerb: -1.75, far: -7.5, wall: -9.2, pave: .14 }, SPOTS = { 12: [1.75, -1.2] };
const W0 = -58, W1 = 40, P = STREET.pave;
export const GROUNDS = [
  { kind: 'earth', rect: [W0, D, W1, 30], z: .1, who: 'cortili', color: '#96855f' }, { kind: 'road', rect: [W0, STREET.far, W1, STREET.kerb], z: 0, who: 'Slater Street' }, { kind: 'flags', rect: [W0, STREET.kerb, W1, 0], z: P, who: 'marciapiede', kerbs: 'S' }, { kind: 'flags', rect: [W0, STREET.wall, W1, STREET.far], z: P, who: 'marciapiede', kerbs: 'N' },
  { kind: 'flags', rect: [0, 0, COURT.wide, D], z: P, who: 'vicolo', run: 'y', color: '#a59a83' }, { kind: 'cinders', rect: [W0, -40, W1, STREET.wall], z: .1, who: 'scalo merci di Bishopsgate' }, { kind: 'road', rect: [-76, -40, W0, 30], z: 0, who: 'strada in fondo', run: 'y' }];
const TONES = ['#94704f', '#a07652', '#7d5b42', '#a88a62', '#8a6a4a'], NAMES = ['CLOTHES', 'BOOTS', 'DAIRY', 'TOBACCO', 'CHANDLER'], COLORS = ['#26334f', '#5a2430', '#2f4a3a', '#6d4a1e', '#3a3540'];
/** Houses that were built for weavers: a shop or a parlour, two floors, and at the top a room with a window as wide as the loom needs. */
const weaver = (x, i, extra) => ({ rect: [x, 0, x + 4.9, 8], side: 'S', low: 8.7, bays: 2, door: 0, body: TONES[i % 5], seed: 60 + i, name: 'case dei tessitori', long: true, shop: i % 2 ? { name: NAMES[i % 5], color: COLORS[i % 5], door: i % 4 === 1 ? 0 : 1, goods: ['cloth', 'boots', 'jars'][i % 3] } : null, rows: [[4.05, 1.5]], ...extra });
/** The two corners of the court: a weaver's house, and the shop of a man who sells birds. */
export const CORNER = weaver(-4.9, 0, { rect: [-4.9, 0, 0, D], name: 'casa all’angolo del vicolo' }), BIRDS = { rect: [COURT.wide, 0, 7.7, D], side: 'S', low: 8.4, bays: 2, door: 0, body: '#9c4a34', seed: 71, name: 'negozio di uccelli', shop: { name: 'J. FINCH · SONG BIRDS', color: '#2f4a3a', door: 0, shut: true }, rows: [[4.05, 1.5], [6.4, 1.2]] };
export const BLOCKS = [...Array.from({ length: 10 }, (_, i) => weaver(-9.8 - 4.9 * i, i + 1)), ...Array.from({ length: 5 }, (_, i) => weaver(7.7 + 4.9 * i, i + 3)), { rect: [-88, -30, -76, 22], side: 'E', low: 9.5, bays: 12, door: 3, body: '#8a6a4a', seed: 90, name: 'case in fondo', rows: [[3.9, 1.6], [6.9, 1.3]] }];
/** The Great Eastern Railway has its goods station behind this wall: blind arches of brick, one like the other. */
export const ARCADE = { y: STREET.wall, from: W0, to: W1, high: 6.2, step: 6.1, half: 2.4, spring: 2.9 };
export const LAMPS = [[-8.4, -1.35], [-30, -1.35], [-18.5, -7.9], [14, -1.35], [-42, -7.9]], WALLS = [], RAILS = [], TREES = [];
/** The board of the lodging-house hangs over the door, from a beam. */
export const SIGN = { at: [1.5, D - .5], w: .66, z: [2.98, 5.02] };

export const EYES = {
  12: { at: [4.35, -6.7], yaw: -29, f: 640, hy: 452 },
  13: { in: IN, at: [1.62, 5.02], to: [5.35, .2], f: 600, hy: 318 },
};
function barred([x, y]) { if (y < STREET.kerb + .3) return 'roadway'; if (y > -.3 && (x < .35 || x > COURT.wide - .35)) return 'wall'; if (y > D - .4) return 'wall'; return null; }
export const { T, back, place, places, view, eye, foot, ground, level, barred: closed } = city({ houses: HOUSES, turn: TURN, eyes: EYES, spots: SPOTS, grounds: GROUNDS, base: .1, barred });
