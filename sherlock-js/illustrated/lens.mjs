// Holmes takes out his lens: while the balloon of what he finds is there, in the place of who stands comes who bends over
// the thing, and then he is as before. Presentation only, like the balloons, and only with them: the name of the
// thing is read in the text that the game has printed, and the state is not touched.
// The drawings are in images/lens (art/lens.mjs), with how far he can walk in each place (art/walk.mjs).
import { bodyOf, solid } from './pointing.mjs';

const HOLMES = { 0: null, 1: 'china-man', 100: 'old-man' }, SVG = 'http://www.w3.org/2000/svg';
/** What one examines on a sheet of paper. */
const PAPER = /\b(?:note|chronicle|letters|book|folder|plans)$/;
/** How high the things are that he looks at in each of the three ways, in centimetres. */
const HEIGHTS = { high: 150, mid: 92, low: 32 };
/** What is farther from the glass than this he looks at standing, whatever its height. */
const AFAR = 50;
/** As large and as heavy as a thing can be, in the measures of the game, for him to hold it before the glass. */
const HELD = 32;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), shared = (a, b, c, d) => Math.max(0, Math.min(b, d) - Math.max(a, c));

/** Where he goes, which way he turns, 1 to the right and -1 to the left, and how he bends. `me` is where he stands: { x, y } in points of the picture, and `k` points for a
 * centimetre; `thing` the rectangle round it; `glass` how far before him and how high the lens is in each pose; `walk` as far as he can go; `others` the rectangles round the other people. */
export function aim(me, thing, glass, [from, to] = [me.x, me.x], others = [], width = 1600) {
  const { x, y, k } = me, low = (y - thing.bottom) / k, high = (y - thing.top) / k, off = h => Math.max(low - h, h - high, 0), middle = (low + high) / 2;
  const pose = Object.keys(HEIGHTS).sort((a, b) => off(HEIGHTS[a]) - off(HEIGHTS[b]) || Math.abs(HEIGHTS[a] - middle) - Math.abs(HEIGHTS[b] - middle))[0], reach = glass[pose][0] * k, back = (pose === 'low' ? 54 : 30) * k, inside = Math.min(14 * k, (thing.right - thing.left) / 2);
  const ways = [1, -1].map(side => {
    // The glass is over the thing, just inside its nearer edge or as near as he has to go; he keeps whole in the picture.
    const a = thing.left + inside - side * reach, b = thing.right - inside - side * reach, whole = side > 0 ? [back, width - reach] : [reach, width - back], at = clamp(clamp(x, a, b), Math.min(x, Math.max(from, whole[0])), Math.max(x, Math.min(to, whole[1])));
    const lens = at + side * reach, far = Math.max(thing.left + inside - lens, lens - thing.right + inside, 0), l = side > 0 ? at - back : at - 46 * k, r = side > 0 ? at + 46 * k : at + back;
    const crowd = others.reduce((sum, o) => sum + shared(l, r, o.left, o.right), 0), wrong = Math.sign((thing.left + thing.right) / 2 - at) === -side ? 60 * k : 0;
    return { x: at, side, pose: far > AFAR * k ? 'high' : pose, cost: Math.abs(at - x) + 3 * far + 4 * crowd + wrong };
  });
  const { cost, ...best } = ways[1].cost < ways[0].cost ? ways[1] : ways[0]; return best;
}

/** The light over the whole picture, or the first of the two of a room, with the lamps lit and without. */
function lightOf(svg) {
  let g = [...svg.children].findLast(e => e.style.mixBlendMode === 'multiply' || e.dataset.dark && e.firstElementChild?.style.mixBlendMode === 'multiply'); while (g?.dataset.dark && g.previousElementSibling?.dataset.dark) g = g.previousElementSibling; return g ?? null;
}
/** The lens in a picture: `read(name, kind)` gives a file of images/, its "text" or its "json". The result looks at a thing, by its name, and gives back
 * what puts Holmes as he was and `thing`, the rectangle round it on the screen; null when he does not stand there, or is not drawn. */
export function lensIn(box, read) {
  const shows = g => g.getAttribute('display') !== 'none';
  return async (name, entities) => {
    const scene = [...box.querySelectorAll('.scene')].at(-1) ?? box, svg = scene.querySelector('svg'), me = svg && [...svg.querySelectorAll('[data-who][data-at="standing"]')].find(g => g.dataset.who in HOLMES && shows(g)); if (!me) return null;
    const place = me.lastElementChild?.getAttribute('transform')?.match(/translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)/)?.slice(1).map(Number), dress = HOLMES[me.dataset.who] ?? me.dataset.dress ?? 'street'; if (!place) return null;
    const { glass, walks } = await read('lens/lens.json', 'json'), inverse = svg.getScreenCTM().inverse(), at = { x: place[0], y: place[1], k: Math.abs(place[2]) };
    const round = list => { const l = list.flatMap(g => bodyOf(g).filter(solid).map(e => e.getBoundingClientRect())).filter(b => b.width && b.height); if (!l.length) return null; const [p, q] = [new DOMPoint(Math.min(...l.map(b => b.left)), Math.min(...l.map(b => b.top))), new DOMPoint(Math.max(...l.map(b => b.right)), Math.max(...l.map(b => b.bottom)))].map(v => v.matrixTransform(inverse)); const r = { left: Math.max(0, p.x), top: Math.max(0, p.y), right: Math.min(1600, q.x), bottom: Math.min(720, q.y) }; return r.right > r.left && r.bottom > r.top ? r : null; };
    const things = entities.filter(e => e && !e.person && e.name === name), drawn = id => round([...svg.querySelectorAll(`[data-object="${id}"], [data-gate="${id}"], [data-thing="${id}"], [data-cab="${id}"]`)].filter(g => !g.closest('[data-in]')));
    // Of what is not in the picture, but is inside something that is, he looks at that; what is small he has on him, or has taken in his hand; and of the rest there is nothing to look at.
    const found = e => e && !e.person && (drawn(e.id) ?? found(entities.find(o => o?.id === e.parent))), thing = things.map(found).find(Boolean) ?? null; if (!thing && !things.some(e => Math.max(e.size, e.weight) <= HELD && e.rooms.length < 2)) return null;
    const { x, side, pose } = thing ? aim(at, thing, glass[dress], walks[scene.dataset.key], [...svg.querySelectorAll('[data-who]')].filter(g => shows(g) && !(g.dataset.who in HOLMES)).map(g => round([g])).filter(Boolean)) : { x: at.x, side: Math.sign(place[2]), pose: PAPER.test(name) ? 'paper' : 'hand' };
    const file = new DOMParser().parseFromString(await read(`lens/${dress}-${pose}.svg`, 'text'), 'image/svg+xml'), drawing = file.querySelector(`[data-lens="${side > 0 ? 'near' : 'far'}"]`); if (!me.isConnected || !shows(me) || !drawing) return null;
    const g = document.createElementNS(SVG, 'g'), figure = document.importNode(drawing, true); Object.assign(g.dataset, { who: me.dataset.who, at: 'standing', pose: 'lens' }); figure.removeAttribute('display'); figure.setAttribute('transform', `translate(${x.toFixed(1)} ${at.y}) scale(${(side * at.k).toFixed(4)} ${at.k})`); g.append(figure);
    // Where he was, something could stand before him; where he goes nothing does: there he is over everything but the light.
    const light = x === at.x ? null : lightOf(svg); if (light) light.before(g); else me.after(g); me.setAttribute('display', 'none');
    const [p, q] = thing ? [[thing.left, thing.top], [thing.right, thing.bottom]].map(([u, v]) => new DOMPoint(u, v).matrixTransform(svg.getScreenCTM())) : []; return { thing: thing && { left: p.x, top: p.y, right: q.x, bottom: q.y }, back() { g.remove(); if (me.isConnected) me.setAttribute('display', 'inline'); } };
  };
}
