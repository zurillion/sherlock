// The house that Basil Phipps keeps in Camden Street, with its two yards and the street: a plan of its
// own, in metres. The game goes north-east through the front door, so here everything is measured in a
// frame turned by 45 degrees: x runs along the street to the south-east, y goes from the street through
// the house to the north-east. The origin is the corner of the house on the street, on the left.
// Data only: art/camden.mjs draws the rooms, art/camden-street.mjs the open air.
import { city } from './city.mjs';

export const TURN = -45;
export const HOUSES = {
  camden: {
    name: 'Casa di Basil a Londra', at: [0, 0], turn: TURN, z: .6, wall: '#e6dcc0', roof: '#5a5c66', trim: '#f2ead4', thick: .2,
    floors: [{ z: 0, h: 3.2, rooms: [
      { id: 33, rects: [[0, 0, 2.4, 3.2]], paint: '#c9a24a' }, { id: 34, rects: [[0, 3.2, 2.4, 8]], paint: '#b8904a' },
      { id: 35, rects: [[2.4, 0, 7.2, 4.4]], paint: '#9fbfa6' }, { id: 38, rects: [[2.4, 4.4, 7.2, 8]], paint: '#e0b84a' },
      { id: 37, rects: [[-4.8, 0, 0, 5.6]], paint: '#4f7f9a' }, { name: 'Dispensa', rects: [[-4.8, 5.6, 0, 8]], paint: '#a89c88' },
      { id: 36, rects: [[-2.6, 8, 2.4, 11.8]], h: 2.5, paint: '#7fa3b4' }],
    doors: [
      { x: 1.2, y: 0, w: 1, top: 2.2, ids: [32, 33], gate: 91 }, { x: 1.2, y: 3.2, w: 1.5, top: 2.5, ids: [33, 34], open: true }, { x: 2.4, y: 1.4, w: .95, top: 2.15, ids: [33, 35], gate: 45 },
      { x: 0, y: 4.75, w: .95, top: 2.15, ids: [34, 37], gate: 49 }, { x: 2.4, y: 6.3, w: .95, top: 2.15, ids: [34, 38], gate: 55 }, { x: 1.2, y: 8, w: .9, top: 2.05, ids: [34, 36], gate: 50 },
      { x: 1.2, y: 11.8, w: .9, top: 2.05, ids: [36, 39], gate: 74 }, { x: -1.7, y: 8, w: .8, top: 2, ids: [36, 'larder'] }],
    // The window of the bedroom is low over the front yard: one goes in and out of it.
    windows: [{ x: 1.2, y: 0, w: 1, sill: 2.32, top: 2.8 }, { x: -2.4, y: 0, w: 1.5, sill: .55, top: 2.65 }, { x: 4.8, y: 0, w: 1.5, sill: .55, top: 2.65, gate: 79 }, { x: 5.6, y: 8, w: 1.4, sill: .75, top: 2.6 }, { x: -3.7, y: 8, w: .7, sill: 1.3, top: 2.2 }, { x: -.7, y: 11.8, w: 1.2, sill: .95, top: 2.15 }] }],
    roofs: [{ rect: [-4.8, 0, 7.2, 8], hip: 'x', low: 3.4, top: 5.4 }, { rect: [-2.6, 8, 2.4, 11.8], lean: 'N', low: 2.5, top: 3.35 }],
    chimneys: [[2.3, 3.2, .6, 1.15, 6.5], [4.4, 4.25, 1.3, .7, 6.5], [-.55, 1, .7, 1.4, 6.5], [1.95, 9.2, .6, 1.4, 5]], stairs: [],
  },
};
/** The street and the plot, across: the house stands behind a strip of garden, with a low wall and a railing on the pavement. */
export const STREET = { fence: -3.3, kerb: -6.1, far: -15, wall: -17.6, front: -18.7, pave: .14 }, PLOT = { x: [-6, 8.4], back: 19, z: .14, gate: [.45, 1.95] };
export const SPOTS = { 32: [1.2, -4.7], 102: [5, -1.75], 39: [1.3, 14.6] };
/** What stands in the back yard and in the front one: [x0, y0, x1, y1, high]. */
export const YARD = { privy: [-6, 16.7, -4.4, 18.6, 2.35], bin: [2.6, 9.9, 3.55, 11, .95], pile: [3.55, 12.35], tub: [-3.6, 13.1] };
const W0 = -96, W1 = 44, P = STREET.pave;
/** Both sides of Camden Street, less the mouth of the side street. */
const SIDE = [[W0, -47], [-40, W1]];
export const GROUNDS = [
  { kind: 'earth', rect: [W0, -40, W1, STREET.wall], z: .1, who: 'cortili', color: '#96855f' }, ...SIDE.map(([a, b]) => ({ kind: 'earth', rect: [a, STREET.fence, b, 60], z: .1, who: 'cortili', color: '#96855f' })), { kind: 'road', rect: [W0, STREET.far, W1, STREET.kerb], z: 0, who: 'Camden Street' },
  ...SIDE.map(([a, b]) => ({ kind: 'flags', rect: [a, STREET.kerb, b, STREET.fence], z: P, who: 'marciapiede', kerbs: 'S' })), { kind: 'flags', rect: [W0, STREET.wall, W1, STREET.far], z: P, who: 'marciapiede', kerbs: 'N' },
  // The street at the corner of the church, and the ground of our house: grass before, paving behind.
  { kind: 'road', rect: [-47, STREET.kerb, -40, 60], z: 0, who: 'Pratt Street', run: 'y' },
  { kind: 'grass', rect: [PLOT.x[0], STREET.fence, PLOT.x[1], 0], z: P, who: 'cortile davanti' }, { kind: 'flags', rect: [PLOT.gate[0], STREET.fence, PLOT.gate[1], 0], z: P, who: 'vialetto', run: 'y' }, { kind: 'bricks', rect: [PLOT.x[0], 8, PLOT.x[1], PLOT.back], z: PLOT.z, who: 'cortile di dietro' }];
/** The houses of the street, as those of Nos 107-117: stock brick over stucco, three floors, two windows each. */
const row = (from, n, side, y, deep, look) => Array.from({ length: n }, (_, i) => ({ rect: side === 'S' ? [from + i * 5.6, y, from + (i + 1) * 5.6, y + deep] : [from + i * 5.6, y - deep, from + (i + 1) * 5.6, y], side, low: 10.2, bays: 2, door: side === 'S' ? 1 : 0, ...look(i) }));
const TONES = ['#b08a60', '#a07652', '#b7935f', '#94704f', '#ab8a5e'];
export const BLOCKS = [
  ...row(-39.6, 6, 'S', 0, 9, i => ({ body: TONES[i % 5], balcony: true, seed: i, name: 'case di Camden Street' })), ...row(8.4, 6, 'S', 0, 9, i => ({ body: TONES[(i + 2) % 5], balcony: true, seed: i + 7, name: 'case di Camden Street' })),
  ...row(-95.6, 24, 'N', STREET.front, 9, i => ({ body: i % 6 === 2 ? '#ddd0ae' : TONES[(i * 2) % 5], seed: i + 20, name: 'case di fronte' }))];
/** The chapel of the Inwoods, of 1824, down the street: yellow brick, a round portico to the street, a round tower with columns. */
export const CHURCH = { body: [-73, 4.5, -55, 36], high: 10.5, porch: [-64, 4.5, 5.2, 8.6], tower: [-64, 9, 2.6, 27] };
export const WALLS = [
  { a: [PLOT.x[0], STREET.fence], b: [PLOT.gate[0], STREET.fence], h: .42, rails: .8 }, { a: [PLOT.gate[1], STREET.fence], b: [PLOT.x[1], STREET.fence], h: .42, rails: .8 },
  { a: [PLOT.x[0], 8.3], b: [PLOT.x[0], PLOT.back - .12], h: 2.1 }, { a: [PLOT.x[1], 9], b: [PLOT.x[1], PLOT.back - .12], h: 2.1 }, { a: [PLOT.x[0] - .115, PLOT.back], b: [PLOT.x[1] + .115, PLOT.back], h: 2.1 }];
/** The passages beside the house are shut at the front by a brick wall with a door of planks, always bolted: the game lets nobody through. `rect` is the wall, `door` its middle, width and height. */
export const SCREENS = [[7.2, PLOT.x[1]], [PLOT.x[0], -4.8]].map(([a, b]) => ({ rect: [a, .1, b, .33], h: 2.1, door: [(a + b) / 2, .86, 1.84] }));
export const RAILS = [{ a: [-39.6, STREET.fence], b: [PLOT.x[0], STREET.fence], h: 1.15 }, { a: [PLOT.x[1], STREET.fence], b: [W1, STREET.fence], h: 1.15 }, { a: [W0, STREET.wall], b: [W1, STREET.wall], h: 1.15 }, { a: [-76, 0], b: [-52, 0], h: 1.3 }];
export const LAMPS = [[-8.4, -5.6], [-30, -5.6], [-52, -5.6], [15, -5.6], [-20, -15.5], [-42, -15.5], [4, -15.5]], TREES = [[-78, 9, 9], [-50.5, 16, 8], [11, 22, 8], [-9.5, 25, 9], [3, 26, 7.5]];

/** Where each picture is taken from: in the plan of the house, or in the frame of the street. */
export const EYES = {
  32: { at: [7.4, -9.6], yaw: -48, f: 640, hy: 440 }, 102: { at: [8, -2.75], yaw: -48, f: 570, hy: 410 }, 39: { at: [7.5, 18.2], to: [.3, 11.6], f: 660, hy: 370 },
  33: { in: 'camden', at: [.36, .36], to: [1.75, 3.2], hy: 385 }, 34: { in: 'camden', at: [1.2, 3.42], yaw: 0, hy: 385 }, 35: { in: 'camden', at: [6.86, 4.05], to: [3.4, 1], hy: 380 },
  36: { in: 'camden', at: [-2.28, 9.9], yaw: 90, hy: 390 }, 37: { in: 'camden', at: [-4.45, 5.25], to: [0, 1.35], hy: 380 }, 38: { in: 'camden', at: [6.88, 7.68], to: [3.3, 4.75], hy: 385 },
};
const off = ([x0, y0, x1, y1], [x, y]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
function barred(p) {
  const [x, y] = p; if (y < STREET.kerb + .3) return 'roadway'; if (Math.abs(y - STREET.fence) < .4) return 'railings'; if (y > STREET.fence && (x < PLOT.x[0] + .4 || x > PLOT.x[1] - .4)) return 'garden wall'; if (y > PLOT.back - .4) return 'garden wall'; if (y > -.3 && y < 8 && (x < -4.8 || x > 7.2)) return 'side passage';
  for (const r of [[-4.8, 0, 7.2, 8], [-2.6, 8, 2.4, 11.8], [.2, -1.1, 2.2, 0]]) if (off(r, p) < .45) return 'house'; for (const r of [YARD.privy, YARD.bin]) if (off(r, p) < .35) return 'outhouse'; if (Math.hypot(x - YARD.pile[0], y - YARD.pile[1]) < 1) return 'pile'; return null;
}
export const { T, back, place, places, view, eye, foot, ground, level, barred: closed } = city({ houses: HOUSES, turn: TURN, eyes: EYES, spots: SPOTS, grounds: GROUNDS, base: .1, barred });
