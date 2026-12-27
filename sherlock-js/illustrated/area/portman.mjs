// The house in Portman Street where Tricia Fender has the ground floor: a plan of its own, in metres,
// as leatherhead.mjs has the plan of the village. x to the east, y to the north, z up; the corner of
// the house on the street is the origin, and the street is to the north, because the game goes south
// through the front door. Data only: art/portman.mjs draws the rooms, art/portman-street.mjs the front,
// and test/portman.test.mjs holds it to the directions of the game.

export const HOUSES = {
  portman: {
    // The inner walls are of brick, as thick as the safe is deep.
    name: 'Casa di Portman Street', at: [0, 0], turn: 0, z: .45, wall: '#e2d8be', roof: '#5a5c66', trim: '#f2ead4', dim: true, thick: .34,
    floors: [
      { z: 0, h: 3.3, rooms: [
        { id: 46, rects: [[0, -5, 2.8, 0]], paint: '#a9b9c4' }, { name: 'Scala e stanze degli altri inquilini', rects: [[2.8, -5, 9.4, 0]], paint: '#a89c88' },
        { id: 47, rects: [[0, -11, 5.6, -5]], paint: '#9dbccc' }, { id: 49, rects: [[5.6, -11, 9.4, -5]], paint: '#ecdc9c' }, { id: 48, rects: [[0, -14.8, 3.6, -11]], h: 2.7, paint: '#6fbcb4' }],
      doors: [{ x: 1.4, y: 0, w: 1.1, top: 2.3, ids: [45, 46], gate: 103 }, { x: 1.65, y: -5, w: 1.1, top: 2.3, ids: [46, 47], gate: 55 }, { x: 1.2, y: -11, w: .9, top: 2.05, ids: [47, 48], gate: 50 }, { x: 5.6, y: -9.98, w: .95, top: 2.15, ids: [47, 49], gate: 51 }, { x: 8, y: 0, w: 1.1, top: 2.3, ids: ['others', 45] }],
      // Over each door on the street a fanlight. The back rooms look on the yard, to the south, beside the kitchen.
      windows: [{ x: 1.4, y: 0, w: 1.1, sill: 2.42, top: 2.95 }, { x: 8, y: 0, w: 1.1, sill: 2.42, top: 2.95 }, { x: 4.7, y: 0, w: 1.25, sill: .75, top: 2.85 }, { x: 4.5, y: -11, w: 1.4, sill: .5, top: 2.65 }, { x: 7.5, y: -11, w: 1.4, sill: .6, top: 2.65 }, { x: 3.6, y: -12.55, w: 1.25, sill: 1, top: 2.3 }] },
      ...[[3.65, 3.4, .55, 2.95], [7.4, 2.9, .75, 2.5], [10.65, 2.3, .75, 1.95]].map(([z, h, sill, top], i) => ({ z, h, rooms: [{ name: 'Altri appartamenti', rects: [[0, -11, 9.4, 0]], paint: '#a89c88' }], doors: [], windows: [1.4, 4.7, 8].map(x => ({ x, y: 0, w: 1.2, sill, top })).concat([1.6, 4.6, 7.5].map(x => ({ x, y: -11, w: i ? 1.1 : 1.3, sill: sill + .1, top }))) }))],
    roofs: [{ rect: [0, -11, 9.4, 0], hip: 'x', low: 13.1, top: 15 }, { rect: [0, -14.8, 3.6, -11], lean: 'S', low: 2.8, top: 3.7 }],
    // One stack in the middle, back to back for the lounge and the bedroom; one on the side wall for the kitchen.
    chimneys: [[5.2, -7.95, .8, 1.5, 16.2], [-.1, -13.35, .5, 1.3, 5.2]], stairs: [],
  },
};
/** The yard behind the house, between its walls, and the stables of the mews beyond: how low it lies, how high they are. */
export const YARD = { rect: [0, -25, 9.4, -11], z: .1, wall: 2.1, mews: [-25.5, -31, 4.3] };

/** The street before the house: the kerbs, how high the pavement is, and where one stands in it before the door. */
export const STREET = { kerb: 3.9, far: 15.6, wall: 19.4, pave: .14, area: 1.45 }, SPOT = [1.4, 2.7];
/** The street is flat: the pavement, and the roadway a step lower. The house stands in the plan as it is, so there is nothing to turn. */
export const ground = (x, y) => y > STREET.kerb && y < STREET.far ? 0 : STREET.pave, place = () => p => p;
/** Why one cannot stand on a point of the street: one waits on the pavement, clear of the railings, of the steps and of the kerb. */
export const barred = ([x, y]) => y < STREET.area + .35 ? 'railings' : y > STREET.kerb - .3 ? 'roadway' : null;

/** Where each picture is taken from, in the plan: `f` and `hy` are those of the Scene camera in art/kit.mjs. */
export const EYES = {
  45: { at: [6.4, 8.2], yaw: 225, f: 720, hy: 474 },
  46: { in: 'portman', at: [.55, -.42], to: [2.98, -5], hy: 385 }, 47: { in: 'portman', at: [.42, -5.42], to: [4.35, -9.6], hy: 380 }, 48: { in: 'portman', at: [2.05, -14.45], to: [1.95, -11], hy: 380 }, 49: { in: 'portman', at: [8.95, -5.42], to: [6.15, -9.3], hy: 380 },
};
/** The camera of a room, ready for `new Scene({ camera })`. */
export function eye(id) { const { in: house, at, to, yaw, f = 680, hy = 400 } = EYES[id]; return { at: [...at, (house ? HOUSES[house].z : 0) + 1.62], yaw: yaw ?? Math.atan2(to[0] - at[0], to[1] - at[1]) * 180 / Math.PI, f, hy, cx: 800 }; }
/** Every place with a number, and its middle; one stands there. */
export function places() {
  const H = HOUSES.portman, all = { 45: { id: 45, at: SPOT, z: STREET.pave } }; H.floors.forEach((f, floor) => { for (const r of f.rooms) if (r.id) { const [x0, y0, x1, y1] = r.rects[0]; all[r.id] = { id: r.id, house: 'portman', floor, at: [(x0 + x1) / 2, (y0 + y1) / 2], z: H.z + f.z, area: (x1 - x0) * (y1 - y0) }; } }); return all;
}
export const foot = id => places()[id];
