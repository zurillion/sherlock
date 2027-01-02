// The oil lamp of the game (22) in somebody's hand, lit: the one of the table in Baker Street, with its brass foot and its
// green shade. It is always in the right hand, as the lens and the revolver: the fist is round the stem, under the oil.
import { Figure } from './figure.mjs';
import { reach } from './hands.mjs';
import { INK, mix } from './kit.mjs';

export const LAMP = 22;
const BRASS = '#d9a441', DEEP = '#9a6a24', GLASS = '#fff2c4', SHADE = '#5f9a66', GLOW = '#e9f0a0';
/** Where the fist is, in the measures of who stands, and how high over it the flame is. */
const FIST = [-46, 103], GRIP = 7.4, FLAME = 33.5;
/** The flame from the feet of who has the lamp, in metres to the side and up. His right hand is always on our left. */
export const IN_HAND = [FIST[0] / 100, (FIST[1] + FLAME - GRIP) / 100];

/** Where it stands when nobody has it: on the ground, under the hand of Holmes; and its flame there. */
export const ON_GROUND = [FIST[0] / 100, 0], LOW = [FIST[0] / 100, FLAME / 100];
export function standingLamp() { const f = new Figure('lamp'); lamp(f, [0, 0]); return f.svg(); }

/** The lamp, by the middle of its foot. */
function lamp(f, [x, y]) {
  f.thing(LAMP, () => f.put({ x, y }, () => {
    const both = (half, fill, o) => f.shape([...half, ...[...half].reverse().map(([a, ...q]) => [-a, ...q])], fill, o);
    const body = both([[-7.4, .4, 1], [-7.7, 1.8], [-3.2, 3.8], [-2.2, 6.4], [-2.2, 10.4], [-5, 13.6], [-7.3, 18.4], [-6.2, 23.2], [-2.6, 25.6], [-3.8, 27.4, 1]], BRASS);
    f.shade(body, [[2.6, 28], [3, 20], [1.2, 10], [3, 0], [10, 0], [10, 28]], { tone: .26, op: .35, gap: 1.3 }); f.line([[-4.4, 20.6], [-5, 18], [-3.6, 14.6]], { sw: .8, stroke: '#ffe9ae' }).line([[-7.4, 1.9], [0, 2.5], [7.4, 1.9]], { sw: .35, stroke: DEEP });
    both([[-2.9, 27.4, 1], [-4.5, 31.4], [-3.2, 37.4], [-2.5, 44], [-2.3, 55.6, 1]], GLASS, { sw: .5, stroke: '#b98a3a' });
    f.shape([[0, 38.4], [-1.9, 33.2], [-1.3, 30.2], [0, 29.4], [1.3, 30.2], [1.9, 33.2]], '#fffdf0', { sw: .4, stroke: '#f2a23a' });
    const shade = both([[-14.8, 33, 1], [-14, 40], [-9.8, 46.4], [-5.4, 49.6, 1]], mix(SHADE, GLOW, .3)); f.inside(shade, () => { f.shape([[-16, 32, 1], [16, 32, 1], [14, 37], [0, 39], [-14, 37]], GLOW, { sw: 0, op: .75 }); f.lines([[[-9.4, 33], [-8.6, 41], [-3.4, 50]], [[9.4, 33], [8.6, 41], [3.4, 50]]], { sw: .3, op: .5 }); });
    f.line([[-14.8, 33.2], [0, 32.2], [14.8, 33.2]], { sw: .7, stroke: INK });
  }));
}

/** The right arm, out to the side with the lamp. It is the near one of who looks to the right, and the far one of who looks to the left: `f.back`.
 *  `sleeve` is the one of `reach`, `elbow` where the arm bends; `more` what goes with them. */
export function lighting(f, { elbow, size = .94, far = .97, ...look }, sleeve, more) {
  const arm = () => reach(f, { side: 'right', on: [FIST, [0, 7.4, -2.6]], point: [-.42, -.08, .9], back: [-.9, .06, -.42], pose: 'rod', elbow, size, ...look, hold: [{ at: [0, 7.4, -2.6], draw: () => lamp(f, [FIST[0], FIST[1] - GRIP]) }] }, sleeve, more);
  if (f.back) f.put({ flip: true, size: far, y: FIST[1] * (1 - far) }, arm); else arm();
}
