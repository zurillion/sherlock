// A safe in a wall, behind a picture that hangs on hinges: Basil has one, and so has the flat in Portman Street.
import { BRASS, PICTURES } from './furniture.mjs';
import { INK, dark, ring } from './kit.mjs';

/** How deep it goes into the wall. */
export const DEEP = .26;
/** Shut, or open with what is in it: `gate` is the safe, `inside(s, at)` draws the contents, where at(a, b, d) is a point
 *  of the hole, across, up and, below zero, into the wall. The middle of the safe is at `x` on that side of the room. */
export function safe(v, side, x, { gate, picture = 'hills', inside }) {
  v.hang(side, x, (p, t) => { const a = t(x) - .27, b = 1.02, w = .54, h = .5, c = '#4a4e58', s = v.s, face = f => { f.rect(0, 0, w, h, { fill: c, stroke: INK, sw: 1.4 }).panel(.05, .05, w - .1, h - .1, c, { bevel: .025 }); f.polys([[.03, .03], [w - .03, .03], [.03, h - .03], [w - .03, h - .03]].map(([m, n]) => ring(m, n, .011, .011, 8)), { fill: '#9a9da6', stroke: INK, sw: .5 }); f.poly(ring(w * .68, h * .56, .04, .04, 16), { fill: BRASS, stroke: INK, sw: .9 }).line([[w * .68, h * .56], [w * .68 + .07, h * .56 - .05]], { sw: 4 }).line([[w * .68, h * .56], [w * .68 + .07, h * .56 - .05]], { sw: 2.2, stroke: BRASS }).rect(w * .2, h * .66, .16, .07, { fill: BRASS, stroke: INK, sw: .6 }).poly(ring(w * .3, h * .4, .018, .025, 10), { fill: '#120d0c', stroke: BRASS, sw: 1.4 }); };
    // The picture that hides it, swung to the right on its hinges.
    p.rect(a - .05, b - .05, w + .1, h + .1, { fill: dark(v.look.paper, .3), stroke: INK, sw: 1 }); const q = [p.at(a + w + .06, b - .08, 0), p.at(a + w + .4, b - .08, .42)], u = q[1].map((n, i) => n - q[0][i]), L = Math.hypot(...u); s.group({ 'data-gate': gate, 'data-state': 'closed' }, () => face(p.shift(a, b, .01)));
    s.group({ 'data-gate': gate, 'data-state': 'open', display: 'none' }, () => { p.rect(a, b, w, h, { fill: '#17131a', stroke: INK, sw: 1.4 }); const D = -DEEP; for (const [m, n, tone] of [[[a, b], [a, b + h], .1], [[a, b + h], [a + w, b + h], .45], [[a, b], [a + w, b], 0], [[a + w, b], [a + w, b + h], .2]]) s.poly([p.at(...m), p.at(...n), p.at(...n, D), p.at(...m, D)], { fill: dark(c, tone + .15), stroke: INK, sw: .8 }); s.poly([[a, b + h * .52], [a + w, b + h * .52]].flatMap(([m, n], i) => i ? [p.at(m, n, 0), p.at(m, n, D)].reverse() : [p.at(m, n, D), p.at(m, n, 0)]), { fill: '#6a6e78', stroke: INK, sw: .8 });
      inside(s, (m, n, d = 0) => p.at(a + m, b + n, d));
      const hinge = p.at(a, b, .012), out = p.at(a - .2, b, .5), e = out.map((n, i) => n - hinge[i]); face(s.plane(out, e.map(n => -n), [0, 0, 1])); });
    const g = s.plane(q[0], u, [0, 0, 1]); if (L) { g.panel(0, 0, L, h + .16, '#b8893a', { bevel: .03 }); PICTURES[picture](g.shift(.06, .06, .002), L - .12, h + .04); } });
}
