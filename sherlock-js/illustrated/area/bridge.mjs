// The two bridges of the garden, measured once for the model and for the pictures: the stone one,
// a hump over three pointed arches as in the original picture, and the footbridge of planks.
import { SPOTS, WATER, ground } from './leatherhead.mjs';

const [[xe, y], [xw]] = [SPOTS[88], SPOTS[89]], x0 = xw + 2.2, x1 = xe - 2, m = -55.2;
export const BRIDGE = { x0, x1, y, half: 1.7, inner: 1.7 * .82, wall: .95, arches: [[m, 1.35, 2.3], [m - 3, 1.05, 1.6], [m + 3, 1.05, 1.6]], base: Math.min(ground(x0, y), ground(x1, y)) };
/** How high the road over the bridge is. */
export const deck = x => { const t = (x - x0) / (x1 - x0); return ground(x0, y) + (ground(x1, y) - ground(x0, y)) * t + .015 + 1.6 * Math.sin(Math.PI * Math.max(0, Math.min(1, t))) ** 1.3; };
/** The height of the arch over a point, or nothing where there is stone down to the water. */
export const opening = x => { for (const [c, w, h] of BRIDGE.arches) { const d = Math.abs(x - c) / w; if (d < 1) return WATER - .2 + h * Math.sqrt(1 - ((d + 1) / 2) ** 2) / Math.sqrt(.75) + .2; } return null; };
/** The small chip, quite new, that a close look at the bridge finds: on the parapet over the water where the gun lies, fifteen feet from the dead woman, as in the tale of Conan Doyle. */
export const CHIP = { x: x1 - 8.5 * (x1 - x0) / 44, w: .3, h: .14 };
export const PLANKS = { x: SPOTS[90][0], a: -81.2, c: -72.8, z: Math.max(ground(SPOTS[90][0], -81.2), ground(SPOTS[90][0], -72.8)) + .22, half: .85 };
