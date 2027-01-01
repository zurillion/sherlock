// The whole of Leatherhead in one plan, in metres: x to the east, y to the north, z up, with the
// origin at the crossroads as art/leatherhead-street.mjs draws it. Every place of the game has its
// room or its spot here, so that a picture knows what is behind a window or beyond a hedge.
// Data only: solids.mjs gives it a body, and test/leatherhead-area.test.mjs holds it to the
// directions of the game.

export const COMPASS = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };
export const heading = dir => { const a = COMPASS[dir] * Math.PI / 180; return [Math.sin(a), Math.cos(a)]; };

// --- Houses. Rects are [x0, y0, x1, y1] measured from the corner `at`, turned by `turn` degrees.
// A door or a window is at a point of a wall. `ids` are the rooms a door joins; a room with a
// name and no number is not in the game, and stays shut.
export const HOUSES = {
  brown: {
    name: 'Casa Brown', at: [-41.1, -26], turn: 0, z: .9, wall: '#8f4a34', roof: '#4b4650', trim: '#dccfa8', pointed: true, dim: true, // At night one window only is lit, and the porch.
    floors: [
      { z: 0, h: 3.8, rooms: [
        { id: 64, rects: [[-4.5, -8, 3, 0]], paint: '#c8a878' }, { id: 67, rects: [[3, -7.2, 6, 0], [6, -7.2, 11, -1.2]], paint: '#9fb39a' },
        { id: 68, rects: [[3, -14.5, 11, -7.2]], paint: '#b5705c' }, { id: 65, rects: [[-4.5, -14.5, 3, -8]], paint: '#d8d2b8' },
        { id: 66, rects: [[-10.5, -10.5, -4.5, -6.5]], paint: '#ccd2c0' }, { name: 'Guardaroba e scala di servizio', rects: [[-10.5, -6.5, -4.5, -2]], paint: '#a89c88' }],
      doors: [{ x: -.9, y: 0, w: 1.5, top: 2.9, ids: [63, 64], gate: 45, pointed: true }, { x: 3, y: -3, w: 1.2, ids: [64, 67], gate: 48 }, { x: 8.8, y: -7.2, w: 1.6, ids: [67, 68], gate: 49 },
        { x: 3, y: -9, ids: [68, 65], gate: 50 }, { x: -4.5, y: -9.2, ids: [65, 66], open: true }],
      windows: [{ x: -3.2, y: 0, w: .8, sill: 1, top: 2.8 }, { x: 4.5, y: 0, w: 1.9, sill: .6, top: 3 }, { x: 8.5, y: -1.2, w: 1.7, sill: .6, top: 3 }, { x: 11, y: -4.2, w: 1.6, sill: .6, top: 3 }, { x: 11, y: -10.9, w: 2.2, sill: .3, top: 3 }, { x: 5.4, y: -14.5, w: 1.4, sill: .6, top: 3 }, { x: 8.6, y: -14.5, w: 1.4, sill: .6, top: 3 },
        { x: -2.8, y: -14.5, w: 1.4, sill: 1.1, top: 2.8 }, { x: .9, y: -14.5, w: 1.4, sill: 1.1, top: 2.8 }, { x: -8.8, y: -10.5, w: .7, sill: 1.5, top: 2.6 }] },
      { z: 4.2, h: 3.5, rooms: [
        { id: 69, rects: [[-4.5, -10, .5, -8]], paint: '#b48a5c' }, { id: 70, rects: [[.5, -10, 6, -8]], paint: '#b48a5c' }, { id: 73, rects: [[.3, -8, 6, 0], [-4.5, -3.8, .3, 0]], paint: '#a3808f' },
        { id: 72, rects: [[-10.5, -10.5, -4.5, -2]], paint: '#6f7f62' }, { id: 74, rects: [[-4.5, -14.5, .5, -10]], paint: '#dcc27a' }, { id: 75, rects: [[.5, -14.5, 6, -10]], paint: '#93a9b8' },
        { id: 71, rects: [[6, -14.5, 11, -7.2]], paint: '#8a4f6d' }, { name: 'Vano dello scalone', well: true, rects: [[-4.5, -8, .3, -3.8]], paint: '#c8a878' }],
      doors: [{ x: -2, y: -10, ids: [69, 74], gate: 52 }, { x: -4.5, y: -9, ids: [69, 72], gate: 54 }, { x: .5, y: -9, w: 1.7, ids: [69, 70], open: true }, { x: 3.4, y: -8, w: 1.1, ids: [70, 73], gate: 51 }, { x: 3.2, y: -10, ids: [70, 75], gate: 53 },
        { x: 6, y: -9, ids: [70, 71], gate: 55 }, { x: -4.5, y: -2.9, ids: [72, 73], gate: 56 }, { x: -3.35, y: -8, w: 2, top: 3, ids: [69, 'well'], open: true }],
      windows: [{ x: 3.15, y: 0, w: 2, sill: .7, top: 2.9 }, { x: -2.1, y: 0, w: 1.1, sill: .9, top: 2.7 }, { x: -7.5, y: -2, w: 1.8, sill: .7, top: 2.8 }, { x: -10.5, y: -8.6, w: 1.1, sill: .8, top: 2.7 }, { x: -3.1, y: -14.5, w: 1.6, sill: .6, top: 2.7 }, { x: -4.5, y: -13.2, w: 1.4, sill: .6, top: 2.7 },
        { x: 3.2, y: -14.5, w: 1.5, sill: .7, top: 2.7 }, { x: 8.5, y: -14.5, w: 1.6, sill: .7, top: 2.7 }, { x: 11, y: -11, w: 1.6, sill: .7, top: 2.7 }] }],
    // The two towers of the original picture: servants' attic over the bedroom, and the staircase.
    raised: [{ rect: [.3, -8, 6, 0], from: 7.7, to: 9.8, windows: [{ x: 3.15, y: 0, w: 1.3, sill: .5, top: 1.9, lit: true }] }, { rect: [-4.5, -8, .3, -3.8], from: 7.7, to: 12.4, windows: [{ x: -2.1, y: -3.8, w: 1, sill: 2.3, top: 4.2 }, { x: -4.5, y: -5.9, w: 1, sill: 2.8, top: 4.2 }] }],
    roofs: [{ rect: [-4.5, -14.5, 11, -7.2], axis: 'x', low: 7.7, top: 11.4 }, { rect: [-10.5, -10.5, -4.5, -2], axis: 'y', low: 7.7, top: 11 }, { rect: [.3, -8, 6, 0], axis: 'y', low: 9.8, top: 13.6 }, { rect: [-4.5, -8, .3, -3.8], axis: 'y', low: 12.4, top: 15.8 },
      { rect: [-4.5, -3.8, .3, 0], lean: 'N', low: 7.7, top: 9.5 }, { rect: [6, -7.2, 11, -1.2], lean: 'N', low: 4, top: 7.4 }, { rect: [-12.7, -9, -10.5, -3.6], lean: 'W', low: 2.3, top: 3.6, walls: true }, { rect: [-2.3, 0, .5, 1.5], axis: 'y', low: 3, top: 4.7, porch: true }],
    // Every stack goes up a wall from the ground: the tall one of the original picture in the corner between the tower and the wing, one on the gable by the kitchen range, one on each side wall.
    chimneys: [[5.6, -1.75, 1.5, 1.6, 16.2], [-4.9, -12.3, .85, 1.3, 13.6], [-10.9, -7.2, .9, 1.5, 12.6], [10.3, -9.6, .9, 1.4, 12.4]],
    stairs: [{ from: [-3.4, -1.9], to: [-3.4, -8], w: 2.2, z0: 0, z1: 4.2, open: -1, ids: [64, 69] }],
  },
  basil: {
    name: 'Casa di Basil', at: [4, -34], turn: 0, z: .15, wall: '#e6dcc2', roof: '#6d6a72', trim: '#fbf4e0',
    floors: [
      { z: 0, h: 2.8, rooms: [{ id: 56, rects: [[0, -6, 4.2, 0]], paint: '#b9c2a8' }, { id: 57, rects: [[4.2, -6, 10.4, 0]], paint: '#c98f6a' }, { id: 58, rects: [[4.2, -11, 10.4, -6]], h: 2.5, paint: '#7a8a6a' }, { id: 59, rects: [[10.4, -3.4, 14.4, 1.6]], h: 2.4, paint: '#dcd6bc' }],
        doors: [{ x: 0, y: -3, w: 1.1, top: 2.2, ids: [51, 56], gate: 19 }, { x: 4.2, y: -3.6, ids: [56, 57], gate: 69 }, { x: 10.4, y: -2.6, ids: [57, 59], gate: 50 }, { x: 7.3, y: -6, w: 1.4, ids: [57, 58], open: true }, { x: 12.6, y: -3.4, ids: [59, 60], gate: 74 }],
        windows: [{ x: 0, y: -1.1, w: .9, sill: .8, top: 2.2 }, { x: 0, y: -4.9, w: .9, sill: .8, top: 2.2 }, { x: 7.3, y: 0, w: 1.6, sill: .7, top: 2.3 }, { x: 4.2, y: -8.5, w: 1.4, sill: .8, top: 2.1 }, { x: 14.4, y: -.9, w: 1.1, sill: 1, top: 2 }] },
      { z: 3.05, h: 2.8, rooms: [{ id: 61, rects: [[0, -6, 4.2, -1.3], [4.2, -6, 10.4, 0]], paint: '#b35a9a' }, { name: 'Vano della scala', well: true, rects: [[0, -1.3, 4.2, 0]], paint: '#b9c2a8' }],
        doors: [{ x: 4.2, y: -.62, w: .96, top: 2.2, ids: [61, 'well'], open: true }],
        windows: [{ x: 10.4, y: -4.65, w: 2.2, sill: .45, top: 2.5, gate: 102 }, { x: 0, y: -2.2, w: .9, sill: .8, top: 2.3 }, { x: 0, y: -4.9, w: .9, sill: .8, top: 2.3 }] }],
    roofs: [{ rect: [0, -6, 10.4, 0], hip: 'x', low: 5.85, top: 8.4 }, { rect: [4.2, -11, 10.4, -6], lean: 'S', low: 2.7, top: 3.7 }, { rect: [10.4, -3.4, 14.4, 1.6], lean: 'E', low: 2.6, top: 3.6 }],
    chimneys: [[10, -1.7, .9, 1.1, 9.4], [9.6, -9.4, .95, 1.1, 5.4]], stairs: [{ from: [.4, -.55], to: [4.2, -.55], w: 1.1, z0: 0, z1: 3.05, open: 1, ids: [56, 61] }],
  },
  jones: {
    // Seen from the gate the original shows the front and the west side together: the cottage is
    // older than the road, and stands askew to it.
    name: 'Casa Jones', at: [62, -24], turn: -22, z: .2, wall: '#a8553a', roof: '#5a4238', trim: '#efe6cc', timber: true,
    floors: [
      { z: 0, h: 2.5, rooms: [{ id: 96, rects: [[0, -6, 4.8, 0]], paint: '#d8c8a0' }, { id: 98, rects: [[4.8, -6, 8.6, 0]], paint: '#d6d8c4' }, { id: 99, rects: [[3.6, -11, 8.6, -6]], paint: '#a6705a' }, { id: 97, rects: [[-5, -6, 0, -1.4]], paint: '#b4a27e' }, { id: 94, rects: [[-4, -11, 3.6, -6]], paint: '#7c5a48' }, { id: 95, rects: [[-7.2, -11, -4, -6]], paint: '#4a3f42' }],
        doors: [{ x: 2.6, y: 0, w: 1, top: 2.1, ids: [93, 96], gate: 19 }, { x: 4.2, y: -6, w: .9, ids: [96, 99], gate: 49 }, { x: 0, y: -3.6, ids: [96, 97], gate: 69 }, { x: -1.6, y: -6, ids: [97, 94], gate: 68 }, { x: -4, y: -8.4, w: 1, ids: [94, 95], gate: 66 }, { x: 6.8, y: -6, ids: [98, 99], gate: 50 }],
        windows: [{ x: 1, y: 0, w: 1.1, sill: .9, top: 2 }, { x: 6.7, y: 0, w: 1.6, sill: .9, top: 2 }, { x: -3.4, y: -1.4, w: 1.5, sill: .7, top: 2.1 }, { x: -5, y: -3.8, w: 1.3, sill: .8, top: 2 }, { x: .4, y: -11, w: 1.8, sill: .8, top: 2.1 }, { x: 6.4, y: -11, w: 1.8, sill: .8, top: 2.1 }, { x: 8.6, y: -8.5, w: 1.3, sill: .8, top: 2.1 }] },
      { z: 2.85, h: 2.2, rooms: [{ id: 101, rects: [[0, -6, 3.4, 0]], paint: '#c7a0a0' }, { id: 100, rects: [[4.8, -6, 6, 0], [3.4, -1.1, 4.8, 0], [3.4, -6, 4.8, -4.9]], paint: '#cdbb92' }, { name: 'Camera chiusa', rects: [[6, -6, 8.6, 0]], paint: '#a89c88' }, { name: 'Vano della scala', well: true, rects: [[3.4, -4.9, 4.8, -1.1]], paint: '#d8c8a0' }],
        doors: [{ x: 3.4, y: -.55, w: .85, top: 1.95, ids: [100, 101], gate: 70 }, { x: 4.2, y: -1.1, w: 1, top: 2, ids: [100, 'well'], open: true }],
        windows: [{ x: 1.7, y: 0, w: 1.5, sill: .6, top: 1.7 }, { x: 5.4, y: 0, w: .8, sill: .6, top: 1.7 }] }],
    roofs: [{ rect: [0, -6, 8.6, 0], axis: 'y', low: 5.05, top: 9.8 }, { rect: [-4, -11, 8.6, -6], axis: 'x', low: 2.7, top: 6.4 }, { rect: [-7.2, -11, -4, -6], axis: 'y', low: 2.7, top: 5.3 }, { rect: [-5, -6, 0, -1.4], lean: 'W', low: 2.7, top: 4.9 }, { rect: [-4.4, -1.4, -2.4, -.5], axis: 'y', low: 2.3, top: 3.8, porch: true }],
    chimneys: [[-.6, -6.5, 1.3, 1, 10.6], [4.9, -6.4, .9, .8, 10.5]], stairs: [{ from: [4.25, -4.9], to: [4.25, -1.1], w: 1.1, z0: 0, z1: 2.85, open: -1, ids: [96, 100] }],
  },
};

// --- The open air.
export const WATER = -2.4, STREET = -2.6; // The level of the stream; the line of the walls on the south side of the main road.
export const SPOTS = {
  50: [3.5, 0], 51: [0, -37], 52: [0, -47.3], 53: [8, 57], 54: [6, 75], 55: [6, 86], 60: [15.2, -46.6], 62: [-42, -1], 63: [-42, -23.6], 92: [58, -1], 93: [65.2, -22.8], 104: [7.6, 17],
  76: [-42, -13.5], 77: [-60, -29], 78: [-60, -45], 79: [-44, -53], 80: [-27, -61], 81: [-12, -52], 82: [-27, -45.5], 83: [-15, -34], 84: [-13, -23], 85: [-22, -16.5], 86: [-31, -11.5],
  87: [-32, -81.5], 88: [-46.5, -70], 89: [-64, -70], 90: [-14, -83.5], 91: [-14, -71],
};
// A path leaves each end in the direction the game gives there: that is why it winds. Where the
// game contradicts itself `game` keeps its word: the hedge is west of the lane and west of the garden.
export const PATHS = [
  { ids: [62, 76], out: ['S', 'N'], w: 2.6, via: [[-44, -6.5], [-40.4, -10]] }, { ids: [76, 63], out: ['S', 'N'], w: 2.6 }, { ids: [76, 77], out: ['SW', 'NE'] }, { ids: [77, 78], out: ['S', 'N'] }, { ids: [78, 79], out: ['SE', 'NW'] }, { ids: [78, 89], out: ['SW', 'N'] },
  { ids: [79, 89], out: ['SW', 'NE'] }, { ids: [79, 80], out: ['SE', 'W'] }, { ids: [79, 82], out: ['NE', 'W'] }, { ids: [80, 81], out: ['NE', 'SW'] }, { ids: [80, 91], out: ['SE', 'NW'] }, { ids: [81, 82], out: ['NW', 'SE'] }, { ids: [81, 83], out: ['N', 'SE'] },
  { ids: [81, 91], out: ['S', 'N'] }, { ids: [81, 52], out: ['E', 'W'], game: ['W', 'W'], hedge: 75, w: 1 }, { ids: [82, 83], out: ['NE', 'SW'] }, { ids: [83, 84], out: ['N', 'S'] }, { ids: [83, 86], out: ['NW', 'SE'] }, { ids: [84, 85], out: ['NW', 'E'] }, { ids: [85, 86], out: ['N', 'E'] }, { ids: [86, 76], out: ['W', 'E'] },
  { ids: [88, 89], out: ['W', 'E'], bridge: 57, w: 2.6 }, { ids: [88, 87], out: ['SE', 'W'] }, { ids: [87, 90], out: ['E', 'W'] }, { ids: [90, 91], out: ['N', 'S'], bridge: 58 }, { ids: [92, 93], out: ['S', 'N'], w: 2.2, via: [[59.5, -9.5], [66, -16]] },
];
/** The rise west of the cottage of Mrs Jones, that hides its foot from the gate. */
export const KNOLL = { at: [52.5, -15], r: 6.5, h: 1.7 };
// The stream comes from the fields to the east, splits round an island and goes on to the Mole.
export const STREAM = [
  { w: 4, line: [[90, -66.5], [40, -64], [8, -66], [-5, -68.5], [-9.5, -74], [-16, -77.2], [-24, -75.5], [-32, -71.5], [-40, -67.6], [-47, -65.8], [-52.6, -67], [-55.2, -71], [-55.6, -78]] }, { w: 3.6, line: [[-9.5, -74], [-5, -81], [-6.5, -89], [-15, -92], [-30, -90.5], [-42, -87], [-50, -82.5], [-55.6, -78]] },
  { w: 4.6, line: [[-55.6, -78], [-61, -83], [-68, -81], [-73, -73], [-74.5, -62], [-81, -55], [-96, -52]] }, { w: 1.6, line: [[-33.5, -56], [-33.5, -71]], culvert: [-33.5, -59.5] }, { w: 13, river: true, line: [[-102, -96], [-97, -60], [-95, -30], [-97, 6], [-101, 60], [-99, 96]] },
];
export const POOL = { at: [-33.5, -53.4], r: [4.6, 2.9] };
export const WATERS = { 79: 'E', 87: 'S', 88: 'N', 89: 'NW', 90: 'SE', 91: 'NE' }; // Where the game says "a deep stream".
export const CLEARING = [-48.6, -71]; // By the bridge, where the dead woman lies.
export const HEDGE = { rect: [-5.8, -64, -3.3, -42], h: 2.3, gap: [-48.1, -46.5] };

// --- What is around, enough to be seen: walls and roofs, taken from the pictures already drawn.
export const AROUND = [
  { name: 'Swan Hotel', rect: [-24, 13, -4.6, 23], low: 8.9, top: 11.6, axis: 'x', wall: '#f0e8d2', roof: '#8d4a35', stacks: [[-15.6, 17.6, 1.9, .8, 13], [-8, 17.6, 1.9, .8, 13]] }, { name: 'Posto di polizia', id: 104, rect: [5, 13, 10.2, 21], low: 5.3, top: 8.1, axis: 'y', wall: '#9c4a30', roof: '#8d4a35', stacks: [[7.05, 17, 1.1, .7, 10.1]] },
  { rect: [10.9, 13, 15.9, 20], low: 4.7, top: 7.4, axis: 'y', wall: '#5a4c46', roof: '#8d4a35' }, { rect: [15.9, 13, 30, 21], low: 4.4, top: 7, axis: 'x', wall: '#e6d6ae', roof: '#8d4a35', stacks: [[16.9, 16.6, 1, .8, 8.6]] },
  { name: 'Birreria Swan', rect: [-23, 62, -15.6, 69], low: 13, top: 15.4, axis: 'y', wall: '#a5603f', roof: '#76706c', stacks: [[-14.4, 57.2, 1.6, 1.6, 23.5]] }, { name: 'Stazione', rect: [.6, 66, 17.5, 72], low: 4.9, top: 7.2, axis: 'x', wall: '#9c4a30', roof: '#a5472e', stacks: [[2.4, 68.6, 1.3, .7, 8.6], [11.6, 68.6, 1.3, .7, 8.6]] },
  { rect: [-9.4, 65, -3, 71], low: 6, top: 8.8, axis: 'y', wall: '#9c4a30', roof: '#a5472e' }, { rect: [17.5, 64.5, 24, 72], low: 4.5, top: 7.1, axis: 'y', wall: '#9c4a30', roof: '#a5472e' }, { rect: [-2.9, 65.4, -.3, 68], low: 8, top: 12, axis: 'tip', wall: '#9c4a30', roof: '#a5472e' }, { rect: [2, 88, 16, 92], low: 5, top: 7, axis: 'x', wall: '#9c4a30', roof: '#a5472e' },
  { rect: [-14, -11, -3.8, STREET], low: 5, top: 7.8, axis: 'x', wall: '#c9a67c', roof: '#8d4a35', stacks: [[-9.4, -7.2, 1, .8, 9.2]] }, { rect: [4, -10.5, 13, STREET], low: 5.2, top: 8, axis: 'x', wall: '#b9795a', roof: '#7c4636', stacks: [[11.6, -7, .9, .8, 9.4]] }, { rect: [13.6, -9.5, 26, STREET], low: 4.6, top: 7, axis: 'x', wall: '#e4d8b8', roof: '#8d4a35' },
  { rect: [32, -10.5, 40, STREET], low: 5, top: 7.7, axis: 'x', wall: '#d9c49a', roof: '#7c4636', stacks: [[35, -7, 1, .8, 9.2]] }, { rect: [40.6, -9.5, 46, STREET], low: 4.5, top: 7, axis: 'x', wall: '#a8644a', roof: '#8d4a35' }, { rect: [31, 13, 42, 20], low: 4.8, top: 7.2, axis: 'x', wall: '#cbb58a', roof: '#7c4636' }, { rect: [43, 13, 56, 21], low: 5, top: 7.6, axis: 'x', wall: '#b07a5c', roof: '#8d4a35' },
  { rect: [-40, 13, -26, 20], low: 4.6, top: 7, axis: 'x', wall: '#dccba0', roof: '#8d4a35' }, { rect: [-58, 13, -43, 20], low: 4.2, top: 6.6, axis: 'x', wall: '#a8644a', roof: '#7c4636' }, { rect: [5, -30, 13, -22], low: 4.6, top: 7.2, axis: 'x', wall: '#c08a68', roof: '#7c4636' },
];
// Garden walls: from, to, height; `rails` of iron stand on the low ones. `gate` leaves an opening, [centre along the wall, width].
export const WALLS = [
  { a: [-86, STREET], b: [-14, STREET], h: .8, rails: 1.1, gate: [44, 3.2], id: 62 }, { a: [-3.6, -11], b: [-3.6, -42], h: 2 }, { a: [46.5, STREET], b: [90, STREET], h: .95, gate: [11.5, 2.2], id: 92 },
  { a: [4, -49.96], b: [4, -44.84], h: 2, gate: [2.66, 1.1], id: 60, door: 73 }, { a: [4.16, -49.8], b: [20.36, -49.8], h: 1.8 }, { a: [20.2, -49.64], b: [20.2, -33.54], h: 1.2 }, { a: [18.4, -33.7], b: [20.04, -33.7], h: 1.2 }, { a: [4.16, -45], b: [8.2, -45], h: 2 }, { a: [4, -44.84], b: [4, -40], h: 1.2 },
];
export const ROADS = [
  { w: 10.2, line: [[-112, 6.2], [90, 6.2]] }, { w: 6.8, line: [[.2, 11], [.2, 66]] }, { w: 14, line: [[-12, 60], [26, 60]] }, { w: 5, line: [[-.3, 2], [-.3, -44]] }, { w: 3.8, line: [[-.3, -43], [-.3, -60]] }, { w: 3, line: [[29, 2], [29, -58]] },
];
export const RAILS = [79.4, 80.9, 82.1, 83.6], PLATFORMS = [[-46, 72.4, 46, 78.4], [-46, 84.6, 46, 92]]; // One metre high.
export const PAVEMENTS = [[-90, STREET, -3.4, 1.2], [2.2, STREET, 27.3, 1.2], [30.7, STREET, 90, 1.2], [-60, 11.3, -3.2, 13], [3.6, 11.3, 60, 13], [2.2, -44, 4, STREET], [-4.6, 13, -3.2, 60], [3.6, 13, 5, 60]];

// --- Where each picture is taken from: eye (metres, over the floor there), what it looks at.
// `f` and `hy` are those of the Scene camera in art/kit.mjs. `in` a house: measured in its plan.
export const EYES = {
  50: { at: [3.5, 0], yaw: -12, f: 655, hy: 470, drawn: 'leatherhead-main-street' }, 51: { at: [-2.3, -26.6], to: [2.4, -39], hy: 430 }, 52: { at: [1.2, -38.6], to: [-1.2, -56], hy: 420 }, 53: { at: [19, 53], yaw: -28, f: 720, hy: 486, drawn: 'leatherhead-station' }, 54: { at: [-4, 76], yaw: 90, f: 720, hy: 424, drawn: 'leatherhead-platform-one' }, 55: { at: [20, 87], yaw: -90, f: 720, hy: 424, drawn: 'leatherhead-platform-two' }, 104: { at: [10.5, 5.6], to: [7.4, 13], hy: 440, drawn: 'leatherhead-police-station' },
  56: { in: 'basil', at: [3.8, -5.6], to: [.4, -1.8] }, 57: { in: 'basil', at: [4.7, -.6], to: [9, -5] }, 58: { in: 'basil', at: [5, -6.5], to: [8.6, -11] }, 59: { in: 'basil', at: [13.9, 1.1], to: [11, -3] }, 60: { at: [19.7, -48.9], to: [12, -42.4], hy: 420, f: 760 }, 61: { in: 'basil', at: [3.9, -2.3], to: [10.4, -3.95], hy: 370 },
  62: { at: [-47.2, 6.8], to: [-42.4, -25], hy: 450, f: 800 }, 63: { at: [-46.6, -17], to: [-41.2, -27], hy: 560, f: 600 }, 64: { in: 'brown', at: [1.5, -7.4], to: [-1, 0] }, 65: { in: 'brown', at: [2.5, -8.6], to: [-2.6, -12.6] }, 66: { in: 'brown', at: [-9.8, -7.05], to: [-5.5, -9.6] }, 67: { in: 'brown', at: [10.5, -6.6], to: [4.6, -2.4] }, 68: { in: 'brown', at: [8.2, -14.1], to: [6.2, -8] },
  69: { in: 'brown', at: [.1, -9.2], to: [-4.5, -8.7] }, 70: { in: 'brown', at: [.8, -9.2], to: [6, -8.8] }, 71: { in: 'brown', at: [6.8, -14.1], to: [9, -8] }, 72: { in: 'brown', at: [-9.9, -9.9], to: [-6, -3.4] }, 73: { in: 'brown', at: [4.6, -7.4], to: [1.2, -1] }, 74: { in: 'brown', at: [-.1, -10.6], to: [-3.6, -14.2] }, 75: { in: 'brown', at: [5.4, -10.6], to: [2, -14] },
  76: { at: [-46.5, -9.5], to: [-38, -24], hy: 480 }, 77: { at: [-57.5, -24], to: [-58.5, -44], hy: 420 }, 78: { at: [-58, -40], to: [-52, -58], hy: 400 }, 79: { at: [-48, -49.5], to: [-34, -56], hy: 390 }, 80: { at: [-31, -57], to: [-18, -70], hy: 390 }, 81: { at: [-18, -56], to: [-5, -49.5], hy: 420 }, 82: { at: [-22, -49], to: [-36, -39], hy: 500 }, 83: { at: [-11, -38], to: [-28, -30], hy: 500 }, 84: { at: [-10, -27], to: [-24, -15], hy: 440 }, 85: { at: [-17, -13.5], to: [-31, -23], hy: 480 }, 86: { at: [-26, -8.4], to: [-40, -22], hy: 490 },
  87: { at: [-35.5, -83.4], to: [-23, -91.6], hy: 350 }, 88: { at: [-41.4, -70.5], to: [-56, -70.3], hy: 380 }, 89: { at: [-60.4, -61.6], to: [-56, -71], hy: 330 }, 90: { at: [-18.5, -87], to: [-12, -74], hy: 390 }, 91: { at: [-19, -67], to: [-10.5, -79], hy: 380 },
  92: { at: [60.8, 6.4], to: [62.6, -24], hy: 430, f: 800 }, 93: { at: [60.6, -14], to: [64.6, -25], hy: 520 }, 94: { in: 'jones', at: [3.2, -9.1], to: [-2.4, -8.6], f: 740 }, 95: { in: 'jones', at: [-5.4, -6.4], to: [-5.2, -11] }, 96: { in: 'jones', at: [.5, -5.3], to: [3.2, -.6] }, 97: { in: 'jones', at: [-4.5, -1.9], to: [-1.2, -5.4] }, 98: { in: 'jones', at: [8.1, -.6], to: [5.6, -5.4] }, 99: { in: 'jones', at: [8.1, -10.4], to: [5, -6.6] }, 100: { in: 'jones', at: [5.9, -.3], to: [4.2, -2.2], f: 540, hy: 340 }, 101: { in: 'jones', at: [.88, -5.85], to: [2.4, -.5], f: 820 },
};

// --- Geometry shared by the solids and by the test.
export function place(house) {
  const { at: [x, y], turn } = HOUSES[house], a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return ([p, q]) => [x + p * c - q * s, y + p * s + q * c];
}
/** Points along a path or a stream: straight lines rounded at the corners. */
function smooth(points, step = .5) {
  const out = []; for (let i = 0; i + 1 < points.length; i++) { const [p0, p1, p2, p3] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]], n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step)); for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1].map(j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3))); } }
  return [...out, points.at(-1)];
}
export function trail({ ids: [a, b], out, via, bridge }) {
  const p = SPOTS[a], q = SPOTS[b]; if (via) return smooth([p, ...via, q]); if (bridge) return smooth([p, q]);
  const k = .42 * Math.hypot(q[0] - p[0], q[1] - p[1]), u = heading(out[0]), v = heading(out[1]), c = [p, [p[0] + u[0] * k, p[1] + u[1] * k], [q[0] + v[0] * k, q[1] + v[1] * k], q];
  return Array.from({ length: 41 }, (_, i) => { const t = i / 40, s = 1 - t; return [0, 1].map(j => s ** 3 * c[0][j] + 3 * s * s * t * c[1][j] + 3 * s * t * t * c[2][j] + t ** 3 * c[3][j]); });
}
export const flows = STREAM.map(s => ({ ...s, line: smooth(s.line, 1.2) }));
export function distance([x, y], line) {
  let best = Infinity; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = line[i], [c, d] = line[i + 1], dx = c - a, dy = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1))); best = Math.min(best, Math.hypot(x - a - dx * t, y - b - dy * t)); } return best;
}
const boxOf = line => { const x = line.map(p => p[0]), y = line.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; }, STRETCH = 8;
// The stream in stretches, each with its box: the land asks how far the water is a hundred thousand times.
for (const s of flows) { s.box = boxOf(s.line); s.parts = Array.from({ length: Math.ceil((s.line.length - 1) / STRETCH) }, (_, i) => { const line = s.line.slice(i * STRETCH, (i + 1) * STRETCH + 1); return { line, box: boxOf(line) }; }); }
/** The distance from the water, if it is within `far`; otherwise anything over it. */
const within = (p, parts, far) => { let best = Infinity; for (const { line, box: [a, b, c, d] } of parts) if (p[0] > a - far && p[0] < c + far && p[1] > b - far && p[1] < d + far) best = Math.min(best, distance(p, line)); return best; };
const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const near = ({ box: [a, b, c, d], w }, x, y) => { const m = w / 2 + 5.2; return x > a - m && x < c + m && y > b - m && y < d + m; };
const FEET = Object.fromEntries(Object.entries(HOUSES).map(([key, { at, turn, floors }]) => { const a = -turn * Math.PI / 180, rects = floors[0].rooms.flatMap(r => r.rects); return [key, { at, cos: Math.cos(a), sin: Math.sin(a), rects, reach: Math.max(...rects.flat().map(Math.abs)) * 1.5 }]; }));
/** How far outside the rooms of a house a point is, in the plan of the house, if it is within `far`; otherwise anything over it. */
function beyond(house, x, y, far) {
  const { at, cos, sin, rects, reach } = FEET[house], dx = x - at[0], dy = y - at[1]; if (Math.abs(dx) > reach + far || Math.abs(dy) > reach + far) return Infinity;
  const p = dx * cos - dy * sin, q = dx * sin + dy * cos; let best = Infinity; for (const [x0, y0, x1, y1] of rects) best = Math.min(best, Math.hypot(Math.max(x0 - p, 0, p - x1), Math.max(y0 - q, 0, q - y1))); return best;
}
/** The lie of the land: flat in town, down to the river on the west and to the stream on the
 *  south, with the house of the Browns on its own rise. */
export function ground(x, y) {
  const garden = 1 - soft(-9, -3, x); let z = -.012 * Math.max(0, -20 - x) - .9 * garden * soft(-44, -66, y) + KNOLL.h * (1 - soft(0, KNOLL.r, Math.hypot(x - KNOLL.at[0], y - KNOLL.at[1])));
  for (const house in HOUSES) { const far = house === 'brown' ? 15 : 5; z = mix(HOUSES[house].z - .12, z, soft(house === 'brown' ? 1.5 : .8, far, beyond(house, x, y, far))); }
  for (const s of flows) if ((!s.culvert || Math.abs(y - s.culvert[1]) > 1.2) && near(s, x, y)) { const far = s.w / 2 + (s.river ? 5 : 1.7); z = mix(Math.min(z, WATER - .7), z, soft(s.w / 2 - .4, far, within([x, y], s.parts, far))); }
  const [a, b] = [(x - POOL.at[0]) / POOL.r[0], (y - POOL.at[1]) / POOL.r[1]]; return mix(Math.min(z, WATER - .7), z, soft(.9, 1.5, Math.hypot(a, b)));
}
/** Every place with a number: its house and floor, or its spot; its middle, in the big plan. */
export function places() {
  const all = {}; for (const [id, [x, y]] of Object.entries(SPOTS)) all[id] = { id: +id, at: [x, y], z: ground(x, y) };
  for (const [house, h] of Object.entries(HOUSES)) h.floors.forEach((f, floor) => { for (const r of f.rooms) if (r.id) { const area = r.rects.map(([a, b, c, d]) => (c - a) * (d - b)), sum = area.reduce((a, b) => a + b), mid = [0, 1].map(i => r.rects.reduce((t, q, k) => t + (q[i] + q[i + 2]) / 2 * area[k], 0) / sum); all[r.id] = { id: r.id, house, floor, at: place(house)(mid), z: h.z + f.z, area: sum }; } });
  return all;
}
/** Where one stands in a place: on the platforms, which are a metre high, and before the door of the
 *  police station, which is a closed block here. */
const DOORSTEP = { 54: [...SPOTS[54], 1], 55: [...SPOTS[55], 1], 104: [7.6, 11.95, .13] };
export function foot(id) { const p = places()[id], d = DOORSTEP[id]; return d ? { ...p, at: d.slice(0, 2), z: d[2] } : p; }
/** The camera of a place, ready for `new Scene({ camera })`. */
export function eye(id) {
  const e = EYES[id], put = e.in ? place(e.in) : p => p, at = put(e.at), base = e.in ? HOUSES[e.in].z + HOUSES[e.in].floors[places()[id].floor].z : id === 54 || id === 55 ? 1 : ground(...at);
  let yaw = e.yaw; if (e.to) { const to = put(e.to); yaw = Math.atan2(to[0] - at[0], to[1] - at[1]) * 180 / Math.PI; }
  return { at: [...at, base + 1.62], yaw, f: e.f ?? 680, hy: e.hy ?? 400, cx: 800 };
}
