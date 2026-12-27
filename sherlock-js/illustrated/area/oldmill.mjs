// Old Mill Road, in metres. The game gives it no way in or out: one comes and goes in the cab of the police. It
// says nothing of what is there, so the plan is ours, made of things of that country: x to the east, y along the
// road to the north, the origin at the west side of the road, a little south of a lane that comes in from the east. A stream goes under the
// road by a bridge, and turns the wheel of the mill that the road is called after. Data only: art/old-mill.mjs draws it.
import { city } from './city.mjs';

export const TURN = 0;
export const ROAD = { x: [0, 6], y: [-60, 90], lane: [1.4, 5] };
/** The stream: the meadow falls to its south bank from `slope`, on the other side of the road from `east`; the north bank is steep, `steep` wide. */
export const STREAM = { y: [8.6, 12.4], z: -1.3, slope: 2.4, east: 6.2, steep: .9, x: [-70, 70] };
/** The bridge of the road: a flat arch of brick between two parapets. */
export const BRIDGE = { x: [-.4, 6.4], y: [7.2, 13.8], wall: .92, thick: .4, half: 1.9, spring: -.95, crown: -.2 };
/** Three floors and a loft under a roof of slate: brick below, weatherboard above. The south wall goes down into the water. */
export const MILL = { rect: [-20, 12.6, -8.4, 22], base: -1.7, brick: 3.1, low: 7.7, top: 12, floors: [[.95, 1.35], [3.95, 1.3], [6, 1.15]], south: [-18.7, -16.4, -12.2, -9.9], east: [14.6, 20], hoist: { y: [16.3, 18.3], out: 1.5, z: [8.1, 10.2] }, door: 17.3 };
export const HOUSE = { rect: [-14.5, 27, -5.5, 33], low: 5, top: 8.6, stacks: [[-14.3, 29.4, .8, 1.2, 10], [-6.5, 29.4, .8, 1.2, 10]] }, BARN = { rect: [-12.5, 37, -3, 43], low: 2.9, top: 6 };
/** A breastshot wheel, that takes the water at the height of its axle, from a trough on trestles. */
export const WHEEL = { x: -14.3, y: [10.9, 12.2], z: .72, r: 2.15, paddles: 24 }, TROUGH = { x: [-40, -16.5], y: [10.95, 12.15], z: [.5, 1.1], posts: [-17.4, -20.6, -23.8, -27, -30.2, -33.4, -36.6] };
export const YARD = [[-8.4, 13.8, 0, 36], [-14.5, 22, -8.4, 27]];
export const SIGNPOST = { at: [6.5, 6.4], high: 2.95, arms: [{ to: [1, 0], text: 'GUILDFORD 9' }, { to: [0, 1], text: 'LEATHERHEAD 22' }] };
/** How far they are: the police cab takes 94 minutes from Leatherhead to King's Cross, some nineteen miles, and 112 to come here. */
export const MILESTONE = { at: [-.45, 5.5], faces: [['LONDON', '39'], ['LEATHER', 'HEAD', '22']] };
export const POLES = [-31, 16, 64].map(y => [6.95, y]), HEDGES = [[7.5, 14, 8.7, 26], [7.5, 26, 8.7, 40], [7.5, 40, 8.7, 60], [7.5, 60, 8.7, 90], [-2.6, 41, -1.4, 58], [-2.6, 58, -1.4, 90], [-2.6, -24, -1.4, -6], [7.5, -24, 8.7, .8], [8.7, -.4, 22, .8], [22, -.4, 40, .8]].map(rect => ({ rect, h: 1.55 }));
/** kind, where, how high, how wide, which shade of green. */
export const PLANTS = [
  ['tree', [-27, 27], 15, 5, .3], ['tree', [-23.5, 36], 17, 5.4, .1], ['tree', [-33, 19], 13, 4.6, .6], ['tree', [-19, 45], 16, 5, .4], ['tree', [-8.5, 47], 14, 4.6, .7], ['tree', [-6, 60], 14, 4.8, .2], ['tree', [-7, 76], 13, 4.6, .5], ['tree', [12.5, 21], 12, 4, .3], ['tree', [11.8, 38], 14, 4.8, .7], ['tree', [12, 56], 14, 4.8, .1], ['tree', [11, 78], 13, 4.6, .5],
  ['pollard', [-15.6, 7.2], 6.2, 2.1, .4], ['pollard', [-30, 7.4], 6.4, 2.1, .2], ['pollard', [-37.5, 6.8], 6, 2, .6], ['pollard', [14, 7.2], 6, 2, .3], ['pollard', [21, 7.4], 6.4, 2.1, .5], ['bush', [9.6, 12.9], 2, 1.4, .6], ['bush', [-22.6, 14.4], 2.4, 1.6, .4],
].map(([kind, at, h, r, t]) => ({ kind, at, h, r, t }));
export const SPOTS = { 103: [2.2, 4] }, DUST = '#c6b07e';

const { x: [RX0, RX1], lane: [LY0, LY1], y: [Y0, Y1] } = ROAD, [WX0, WX1] = STREAM.x, [SY0, SY1] = STREAM.y, N = SY1 + STREAM.steep, V = -1.8;
export const GROUNDS = [
  { kind: 'grass', rect: [WX0, Y0, RX0, STREAM.slope], z: 0, who: 'prati' }, { kind: 'grass', rect: [WX0, N, RX0, Y1], z: 0, who: 'prati' }, { kind: 'grass', rect: [RX1, Y0, WX1, STREAM.east], z: 0, who: 'prati' }, { kind: 'grass', rect: [RX1, N, WX1, Y1], z: 0, who: 'prati' }, { kind: 'grass', rect: [V, STREAM.slope, RX0, BRIDGE.y[0]], z: 0, who: 'prati' }, { kind: 'grass', rect: [RX1, STREAM.east, 7.8, BRIDGE.y[0]], z: 0, who: 'prati' },
  { kind: 'water', rect: [WX0, SY0, WX1, SY1], z: STREAM.z, who: 'ruscello' }, ...YARD.map(rect => ({ kind: 'gravel', rect, z: .004, who: 'cortile del mulino', run: 'y' })), { kind: 'road', color: DUST, rect: [RX1, LY0, 60, LY1], z: .004, who: 'strada traversa' }, { kind: 'road', color: DUST, rect: [RX0, Y0, RX1, Y1], z: .008, who: 'Old Mill Road', run: 'y' }];
export const EYES = { 103: { at: [1, -3], yaw: -10, f: 760, hy: 440 } };

const inside = ([x0, y0, x1, y1], [x, y], m = .3) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m;
function barred(p) {
  const [x, y] = p; for (const q of [MILL, HOUSE, BARN]) if (inside(q.rect, p)) return 'house'; for (const q of HEDGES) if (inside(q.rect, p, .2)) return 'hedge'; for (const q of PLANTS) if (Math.hypot(x - q.at[0], y - q.at[1]) < .7) return 'tree';
  for (const q of [...POLES, SIGNPOST.at, MILESTONE.at]) if (Math.hypot(x - q[0], y - q[1]) < .4) return 'post'; const on = x > BRIDGE.x[0] && x < BRIDGE.x[1]; if (y > BRIDGE.y[0] && y < BRIDGE.y[1]) return on ? x < RX0 + .3 || x > RX1 - .3 ? 'parapet' : null : 'stream'; if (y <= BRIDGE.y[0] && (y > STREAM.slope && x < V + .3 || y > STREAM.east && x > 7.5)) return 'bank'; return y > SY0 && y < N && !on ? 'stream' : null;
}
export const HOUSES = {}, { T, back, place, places, view, eye, foot, ground, level, barred: closed } = city({ turn: TURN, eyes: EYES, spots: SPOTS, grounds: GROUNDS, barred });
