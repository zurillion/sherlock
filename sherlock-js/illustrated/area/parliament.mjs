// Parliament Street and the yard of the Metropolitan Police behind it, in metres: x to the east, y to
// the north. The street runs north and south between two lines of fronts sixty feet apart; the origin
// is the middle of the mouth of Derby Gate, on the line of the eastern houses. From there one goes
// east, under an arch, into the yard. Nothing here has rooms that the game lets one enter.
// Data only: art/parliament-street.mjs draws it.
import { city } from './city.mjs';

export const TURN = 0, HOUSES = {};
export const STREET = { west: -18.3, near: -13.2, kerb: -3.6, pave: .14 };
/** Derby Gate, and the arch at its end: half as wide as `half` says twice, springing and crown. */
export const GATE = { half: 4.5, kerb: 2.9, range: [38, -20, 44, 20], low: 9.4, arch: { half: 3.7, spring: 2.9, crown: 4.9 } };
export const YARD = { rect: [44, -44, 118, 26] };
/** The offices of the Metropolitan Police, of 1890: a square block round a court. The podium is of granite. */
export const POLICE = { rect: [70, 26, 114, 70], court: [84, 40, 100, 56], podium: 7.2, low: 19.6, roof: 28.4, inset: 6.2, turret: 2.9, gable: [92, 14, 33], door: 108.6 };
export const STABLES = { rect: [70, -34, 80, -7], low: 4.2, top: 7.4, gate: [-8.6, -11.6] };
/** On the corners of Derby Gate: the Red Lion to the north, the Whitehall Club to the south. */
export const LION = { rect: [0, 4.5, 13, 10.2], low: 14.2, top: 18.4, cut: 1.3 }, CLUB = { rect: [0, -17.5, 27, -4.5], low: 15.6 };
export const OFFICES = { rect: [-46, 13, STREET.west, 108], low: 19 };
/** The Clock Tower, where it is from here: beyond Bridge Street, and east of the line of the street. */
export const CLOCK = { at: [80, -158], half: 6, dial: 55, high: 96 };
export const SPOTS = { 10: [-14.4, 0], 11: [52, 0] };

const W = STREET.west, K = STREET.near, E = STREET.kerb, P = STREET.pave, Y0 = -118, Y1 = 108, D = GATE.half, R = GATE.range;
export const GROUNDS = [
  { kind: 'earth', rect: [-46, Y0, W, Y1], z: .1, who: 'terreno' }, { kind: 'earth', rect: [0, D, R[0], Y1], z: .1, who: 'terreno' }, { kind: 'earth', rect: [0, Y0, R[0], -D], z: .1, who: 'terreno' }, { kind: 'earth', rect: [R[0], 26, 118, 82], z: .1, who: 'terreno' },
  // The carriageway is of wooden blocks; Derby Gate and what is under the arch, of stone ones.
  { kind: 'setts', rect: [K, Y0, E, Y1], z: 0, who: 'Parliament Street', run: 'y', color: '#8a7760' }, { kind: 'setts', rect: [E, -GATE.kerb, R[0], GATE.kerb], z: 0, who: 'Derby Gate', color: '#7d766c' }, { kind: 'setts', rect: [R[0], -D, R[2], D], z: 0, who: 'arco', color: '#7d766c' },
  { kind: 'flags', rect: [W, Y0, K, Y1], z: P, who: 'marciapiede', kerbs: 'E', run: 'y' }, { kind: 'flags', rect: [E, GATE.kerb, 0, Y1], z: P, who: 'marciapiede', kerbs: 'WS', run: 'y' }, { kind: 'flags', rect: [E, Y0, 0, -GATE.kerb], z: P, who: 'marciapiede', kerbs: 'WN', run: 'y' },
  { kind: 'flags', rect: [0, GATE.kerb, R[0], D], z: P, who: 'marciapiede', kerbs: 'S' }, { kind: 'flags', rect: [0, -D, R[0], -GATE.kerb], z: P, who: 'marciapiede', kerbs: 'N' },
  { kind: 'gravel', rect: YARD.rect, z: 0, who: 'cortile di Scotland Yard', color: '#cdb27c' }, { kind: 'flags', rect: [67.6, 23.6, 116.4, 26], z: P, who: 'marciapiede', kerbs: 'S' },
  // The Embankment, and the river beyond its wall.
  { kind: 'flags', rect: [118, -60, 123, 82], z: P, who: 'Victoria Embankment', kerbs: 'E', run: 'y' }, { kind: 'road', rect: [123, -60, 141, 82], z: 0, who: 'Victoria Embankment', run: 'y' }, { kind: 'flags', rect: [141, -60, 147, 82], z: P, who: 'Victoria Embankment', kerbs: 'W', run: 'y' },
  { kind: 'water', rect: [147.5, -60, 330, 82], z: -5, who: 'Tamigi', run: 'y' }];

const TONES = ['#a08d72', '#8f7a63', '#b08a60', '#94704f', '#a07652'];
/** The old houses of the street: brick over a shop or a plain ground floor. No. 43 has a mansard, and is of the middle of the eighteenth century. */
const line = (list, side) => list.map(([y0, y1, low, look = {}], i) => ({ rect: side === 'W' ? [0, y0, 11, y1] : [W - 11, y0, W, y1], side, low, bays: Math.max(2, Math.round((y1 - y0) / 2.4)), door: side === 'W' ? 0 : 2, body: TONES[(i * 2 + (side === 'W' ? 0 : 3)) % 5], seed: i * 3 + (side === 'W' ? 2 : 41), name: 'case di Parliament Street', ...look }));
const shop = (name, color, goods = 'jars', blind) => ({ name, color, goods, blind });
export const MANSARD = { rect: [0, -24.6, 11, -17.5], low: 10, top: 13.4 };
export const BLOCKS = [
  ...line([[-24.6, -17.5, 10, { body: '#9b927f', bays: 3, door: 2, parapet: .5, stacks: [[8.6, -24.4, 1.2, 1.9, 15.4]], railing: 1.1, plain: true }], [-33, -24.6, 9.8, { body: '#a07652', bays: 3, parapet: .5, stacks: [[9.6, -32.6, 1.1, .8, 12]], shop: shop('Law Stationer', '#2f4a3a', 'cloth') }], [-40, -33, 9.9, { parapet: .5, stacks: [[9.6, -39.6, 1.1, .8, 12]], plain: true }], [-46, -40, 11.4, { shop: shop('Hatter', '#5a2430', 'jars', '#b8452e') }], [-54, -46, 12.6], [-61, -54, 11, { shop: shop('Army Agents', '#26334f', 'cloth') }], [-69, -61, 13.4, { body: '#ddd0ae' }], [-76, -69, 11.6], [-84, -76, 12.8], [-92, -84, 11.2], [-100, -92, 13], [-108, -100, 12], [-117, -108, 14, { body: '#ddd0ae' }]], 'W'),
  ...line([[10.2, 17.4, 12.4, { shop: shop('Tobacconist', '#6d4a1e') }], [17.4, 25, 11.6], [25, 32, 13.4, { body: '#ddd0ae' }], [32, 40, 12], [40, 48, 13], [48, 56, 11.6], [56, 64, 12.8], [64, 73, 13.8, { body: '#ddd0ae' }], [73, 82, 12.2], [82, 91, 13], [91, 100, 11.8], [100, 108, 13.2]], 'W'),
  ...line([[-6, 2, 12, {}], [-14, -6, 11.4], [-22, -14, 12.8, { body: '#ddd0ae' }], [-30, -22, 11.8], [-38, -30, 13], [-46, -38, 12.2], [-54, -46, 11.6], [-62, -54, 13.2, { body: '#ddd0ae' }], [-70, -62, 12], [-79, -70, 12.6], [-88, -79, 11.4], [-97, -88, 13], [-107, -97, 12.2], [-117, -107, 13.6]], 'E'),
  // Along Derby Gate, behind the two corners.
  { rect: [13, D, 21.4, 14], side: 'S', low: 11, bays: 3, door: 0, body: '#8f7a63', seed: 71, name: 'case di Derby Gate', plain: true }, { rect: [21.4, D, 29.8, 14], side: 'S', low: 12.2, bays: 3, door: 2, body: '#a07652', seed: 72, name: 'case di Derby Gate', plain: true }, { rect: [29.8, D, R[0], 14], side: 'S', low: 10.4, bays: 3, door: 0, body: '#94704f', seed: 73, name: 'case di Derby Gate', plain: true },
  { rect: [27, -14, R[0], -D], side: 'N', low: 11.2, bays: 4, door: 1, body: '#a07652', seed: 74, name: 'case di Derby Gate', plain: true }];
/** St Thomas's Hospital, over the river: a row of pavilions. */
export const PAVILIONS = Array.from({ length: 7 }, (_, i) => ({ rect: [330, -104 + i * 32, 352, -86 + i * 32], low: 20 }));
export const WALLS = [{ a: [118, -44], b: [118, 26], h: .7, rails: 2.2, name: 'inferriata' }, { a: [44, -44], b: [118, -44], h: 3.2 }, { a: [147.3, -60], b: [147.3, 82], h: 1.05, name: 'parapetto', color: '#a8a294', cope: '#c4beac' }];
export const RAILS = [], LAMPS = [[-13.75, -7.2], [-13.75, 24], [-13.75, -38], [-13.75, 54], [-13.75, -68], [-3.1, 8.6], [-3.1, -21], [-3.1, -50], [-3.1, 38], [-3.1, -80], [24, 3.2], [58, -4.6], [66.4, 21], [100, 21.4], [142, 6], [142, -24], [142, 40]];
export const TREES = [[120.6, 12, 10], [120.4, -1, 11.5], [120.6, -14, 10.5], [120.4, -27, 11], [143.6, -7, 10], [143.4, -20, 10.5], [143.6, 20, 11], [120.6, 34, 10.5], [120.4, 50, 11]];
/** A van of the police, waiting in the yard: where its middle is, and which way it looks. */
export const VAN = { at: [58, 9.4], heading: 248 };

/** Where each picture is taken from: the western pavement, and under the arch. */
export const EYES = { 10: { at: [-17.9, -2], yaw: 110, f: 560, hy: 480 }, 11: { at: [40, -2.5], yaw: 70, f: 640, hy: 500 } };
const off = ([x0, y0, x1, y1], [x, y]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
function barred(p) {
  const [x, y] = p; if (x < R[0] - 1) { if (x < W + .4) return 'house'; if (x > K - .3 && x < E + .3) return 'roadway'; if (x > -.4 && Math.abs(y) > D - .4) return 'house'; for (const q of LAMPS) if (Math.hypot(x - q[0], y - q[1]) < .45) return 'lamp'; return null; }
  if (x < R[2] + .4) return Math.abs(y) > GATE.arch.half - .4 ? 'arch' : null; for (const r of [POLICE.rect, STABLES.rect]) if (off(r, p) < .45) return 'building'; if (Math.hypot(x - VAN.at[0], y - VAN.at[1]) < 2.8) return 'van'; if (x > YARD.rect[2] - .5 || y < YARD.rect[1] + .5 || y > YARD.rect[3] - .3) return 'wall'; return null;
}
export const { T, back, place, places, view, eye, foot, ground, level, barred: closed } = city({ houses: HOUSES, turn: TURN, eyes: EYES, spots: SPOTS, grounds: GROUNDS, base: .1, barred });
