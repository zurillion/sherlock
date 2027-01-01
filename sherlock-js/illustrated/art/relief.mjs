// What the game says and does not show, at the gate of Mrs Jones on Monday: the Major strikes the policeman from
// behind, and Chief Constable Straker brings him round. Two people in one drawing, because one holds the other.
// Centimetres, y upwards, the origin on the ground in the middle of the man who lies there.
import { FLUSH, SHEEN, strakerTunic } from './bodies.mjs';
import { elevenRaised, elevenStanding, elevenStruck } from './constables.mjs';
import { BUILD, SHIRT, hand, reach } from './hands.mjs';
import { strakerHead } from './heads.mjs';
import { NAVY, tube } from './parts.mjs';
import { majorStriking } from './suspects.mjs';

/** A flask for brandy, of pewter and leather, held by its body, the neck downwards. */
const flask = f => {
  const b = f.shape([[-4, -9, 1], [-4.4, 4], [-2.6, 6.4], [-1.4, 7, 1], [-1.4, 9.4, 1], [1.4, 9.4, 1], [1.4, 7, 1], [2.6, 6.4], [4.4, 4], [4, -9, 1]], '#c9c6ba', { sw: .55 }); f.inside(b, () => { f.shape([[-6, -11], [6, -11], [6, -2.4, 1], [-6, -2.4, 1]], '#6a3b22', { sw: .45 }); f.line([[-2.4, 4.6], [-2.6, -1.6]], { sw: .8, stroke: '#f6f4ec' }); });
};
/** Down on both knees behind him, one arm under his shoulders, the brandy at his lips. */
export function revived(f) {
  // His trunk bends from the hips; `on` tells where a point of his tunic goes.
  const TRUNK = { x: -119, y: -35.5, turn: -14 }, t = TRUNK.turn * Math.PI / 180, on = (x, y) => [TRUNK.x + x * Math.cos(t) - y * Math.sin(t), TRUNK.y + x * Math.sin(t) + y * Math.cos(t)];
  const arm = { build: BUILD.straker, skin: FLUSH, cuff: SHIRT }, far = { ...arm, side: 'left', at: [-57, 27], elbow: [-80, 60, -14], point: [.3, .94, -.1], back: [.1, .1, .98], pose: 'rest' };
  elevenRaised(f, () => {
    for (const x of [-97, -124]) { const k = f.shape([[x - 11, 47], [x - 12.4, 26], [x - 10.4, 14], [x - 5, 9.6], [x + 5, 9.6], [x + 10.4, 14], [x + 12.2, 26], [x + 12, 47]], '#20263c'); f.shade(k, [[x - 16, 50], [x - 3, 50], [x - 4, 20], [x - 2, 6], [x - 16, 6]], { tone: .34 }); f.lines([[[x - 5, 27], [x + 1, 24.6], [x + 7, 27]], [[x - 3, 21], [x + 3, 20]]], { sw: .45, stroke: SHEEN, op: .7 }); }
    tube(f, [[...on(11, 137), 6], [...on(19, 122), 7], [-80, 62, 7.4], [-58, 29, 5.6]], NAVY, { tone: .3, sleeve: true });
    f.put(TRUNK, () => strakerTunic(f)); const [x, y] = on(1, 148.4); f.put({ x, y, turn: -44 }, () => strakerHead(f));
  }, () => {
    hand(f, far); const elbow = [-103, 73];
    reach(f, { ...arm, side: 'right', at: [-60, 74.6], elbow: [...elbow, 4], point: [.92, -.36, .14], back: [-.1, .24, .95], pose: 'rod', hold: [{ at: [0, 9, -3], draw: f => f.put({ x: -49.4, y: 61.4, turn: 146, size: 1.12 }, () => flask(f)) }] }, (end, z) => tube(f, [[...on(-16.4, 140.8), 6.4], [...on(-24, 124), 8.4], [...elbow, 7.8], ...end], NAVY, { tone: .34, sleeve: true, end: z }), { w: 6.4 });
  });
}

const star = (f, [x, y], n, r0, r1, fill, sw, turn = 0) => f.shape(Array.from({ length: 2 * n }, (_, i) => { const t = i * Math.PI / n + turn, r = i % 2 ? r0 : n > 5 ? r1 * (1 + .18 * Math.sin(i * 2.3)) : r1; return [x + Math.cos(t) * r, y + Math.sin(t) * r, 1]; }), fill, { sw });
/** The Major behind the policeman, who hears nothing: the stick in the air, and then on the helmet, with the burst of the comics. */
export function struck(f, down = true) {
  const at = [22, 203]; if (down) { star(f, at, 11, 16, 29, '#f0b93a', .7, .2); star(f, at, 11, 10, 18, '#fff3c4', .45, .34); }
  f.put({ x: -46, y: 6 }, () => majorStriking(f, down));
  f.put({ x: 50 }, () => down ? elevenStruck(f) : elevenStanding(f)); if (!down) return;
  for (const [x, y, r, t] of [[58, 206, 4.6, .3], [70, 194, 3.6, .7], [68, 212, 3, .1]]) star(f, [x, y], 5, r * .42, r, '#f0b93a', .45, t);
}
