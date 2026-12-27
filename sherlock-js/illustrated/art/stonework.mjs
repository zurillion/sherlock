// What the fronts of the stations have in common: corner stones, balustrades with their urns, plinths and
// the brackets under a cornice. All of them are of the stone that the front is made of.
import { box2, dark, pale } from './kit.mjs';

export function stonework(STONE) {
  /** Corner stones: long and short in turn, from an edge of the wall inwards (m: 1 to the right, -1 to the left). */
  const quoins = (p, x, z0, z1, v, m) => { const l = []; for (let z = z0, i = 0; z + .3 < z1; z += .34, i++) { const w = i % 2 ? .4 : .62; l.push(box2(m > 0 ? x : x - w, z, w, .32)); } p.polys(l, { fill: v.c(pale(STONE, .25)), stroke: v.ink, sw: .8 }); };
  /** A vase of stone on its foot, seen flat. */
  const urn = (p, c, z, v, k = 1) => { const o = [[.17, 0], [.17, .1], [.07, .18], [.09, .26], [.25, .46], [.27, .6], [.2, .7], [.1, .76], [.05, .9]]; p.poly([...o.map(([x, h]) => [c + x * k, z + h * k]), ...[...o].reverse().map(([x, h]) => [c - x * k, z + h * k])], { fill: v.c(pale(STONE, .15)), stroke: v.ink, sw: .9 }); };
  /** The parapet: piers with balusters between them, in front of the dark of the gutter. */
  const balustrade = (p, a, b, z, h, v, n) => { const C = q => v.c(q), g = (b - a) / n; for (let i = 0; i < n; i++) { const x = a + i * g; p.rect(x + .2, z + .14, g - .4, h - .22, { fill: C('#6d6552'), stroke: v.ink, sw: .8 }); if (v.k > 9) { const m = Math.floor((g - .5) / .24), l = []; for (let j = 0; j < m; j++) { const c = x + .25 + (j + .5) * (g - .5) / m; l.push([[c - .07, z + .14], [c + .07, z + .14], [c + .04, z + h * .32], [c + .085, z + h * .48], [c + .035, z + h * .72], [c + .07, z + h - .08], [c - .07, z + h - .08], [c - .035, z + h * .72], [c - .085, z + h * .48], [c - .04, z + h * .32]]); } p.polys(l, { fill: C(STONE), stroke: v.ink, sw: .5 }); } } }
  const plinth = (p, a, b, v, list) => { p.rect(a, 0, b - a, .9, { fill: v.c(dark(STONE, .12)), stroke: v.ink, sw: .8 }).rect(a, .9, b - a, .12, { fill: v.c(pale(STONE, .2)), stroke: v.ink, sw: .7 }); for (const [c, w] of list) p.rect(c - w / 2, .26, w, .46, { fill: v.c(STONE), stroke: v.ink, sw: .8 }); };
  const brackets = (p, a, b, z, v) => { const l = []; for (let x = a + .2; x < b - .1; x += .5) l.push(box2(x, z, .18, .24)); p.shift(0, 0, .1).polys(l, { fill: v.c(dark(STONE, .06)), stroke: v.ink, sw: .6 }); };
  return { quoins, urn, balustrade, plinth, brackets };
}
