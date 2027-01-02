// Holmes takes out his lens: while the balloon of what he finds is there, he is beside the thing and bends over it, and then
// he is as before. Presentation only, like the balloons, and only with them: the name of the thing is read in the text that
// the game has printed, and the state is not touched.
// The drawings are in images/lens (art/lens.mjs). The places are in the pictures themselves, as marks that are not seen: art/spots.mjs
// finds them on the plan, each at its depth, between what is behind him there and what is before him.
import { bodyOf, solid } from './pointing.mjs';

const HOLMES = { 0: null, 1: 'china-man', 100: 'old-man' }, SVG = 'http://www.w3.org/2000/svg';
/** What one examines on a sheet of paper. */
const PAPER = /\b(?:note|chronicle|letters|book|folder|plans)$/;
/** How high the things are that he looks at in each of the three ways, in centimetres. */
export const HEIGHTS = { high: 150, mid: 92, low: 32 };
/** As large and as heavy as a thing can be, in the measures of the game, for him to hold it before the glass. */
const HELD = 32;
/** How far his back is from the middle of his feet, in centimetres. */
export const BEHIND = { high: 28, mid: 34, low: 52 };

/** The way he bends for something so low and so high from the floor, in centimetres. */
export function poseFor(low, high) {
  const off = h => Math.max(low - h, h - high, 0), middle = (low + high) / 2;
  return Object.keys(HEIGHTS).sort((a, b) => off(HEIGHTS[a]) - off(HEIGHTS[b]) || Math.abs(HEIGHTS[a] - middle) - Math.abs(HEIGHTS[b] - middle))[0];
}
/** How much another person is in his way: hides him, his face or his glass, or stands where he would. Of each, x is the middle and k the points of
 *  the picture for a centimetre, which say how far they are; `far` is how far before him he holds the glass. */
export function inTheWay({ x, k, side, pose }, other, far) {
  const half = 27 * other.k, cover = (at, w) => Math.max(0, Math.min(at + w, other.x + half) - Math.max(at - w, other.x - half)) / (2 * w), body = cover(x, BEHIND[pose] * k), near = 1 - Math.min(1, Math.abs(other.k / k - 1) / .12);
  return other.k < k * .96 ? .5 * body * near + .12 * body : 1.4 * body + 4 * Math.max(0, body - .5) + 1.6 * cover(x + side * far * k, 7 * k) + 1.6 * cover(x + side * (far - 24) * k, 10 * k);
}
/** If he would be painted on the wrong side of another person: `after(o)` says whether his place in the drawing comes after them. Who is nearer to us has to come later, where the two touch. */
export function outOfOrder({ x, k, side, pose, after }, o, far) {
  if (!after || Math.abs(o.k / k - 1) < .04) return false; const reach = side * (far + 6) * k, back = -side * BEHIND[pose] * k, half = 30 * o.k;
  return o.x + half > x + Math.min(reach, back) && o.x - half < x + Math.max(reach, back) && after(o) === o.k > k;
}
/** Of the places beside a thing, { x, y, k, side, pose, cost }, the best with the people who are there now. `glass` is how far before him and how high the lens is in each pose. */
export function choose(places, others, glass) {
  const cost = p => p.cost + others.reduce((sum, o) => sum + inTheWay(p, o, glass[p.pose][0]) + (outOfOrder(p, o, glass[p.pose][0]) ? 3 : 0), 0); return places.reduce((best, p) => !best || cost(p) < cost(best) ? p : best, null);
}
/** Beside somebody who holds the thing, on the one side or on the other: as far from us as they are. `thing` is the rectangle round it. */
export function besides(who, thing, glass, width = 1600) {
  const pose = poseFor((who.y - thing.bottom) / who.k, (who.y - thing.top) / who.k), [far] = glass[pose], x = (thing.left + thing.right) / 2;
  return [1, -1].map(side => { const at = x - side * Math.max(far * who.k, 46 * who.k + side * (x - who.x)), back = at - side * BEHIND[pose] * who.k; return { x: at, y: who.y, k: who.k, side, pose, cost: Math.max(0, -back, back - width) / (10 * who.k) }; });
}

/** In the faithful night, if Holmes has the lamp he puts it down beside him, behind his back, and its light goes with it: both are drawn where he was
 *  standing (art/cast.mjs), and are moved as he has moved. If it is already on the ground it stays there. Gives back what puts it in his hand again. */
function lampBeside(svg, me, from, to) {
  if (me.dataset.pose !== 'lamp') return null; const all = [...svg.querySelectorAll('[data-light]')], was = all.map(g => g.getAttribute('display')), low = all.filter(g => g.dataset.light === 'floor'), r = to.k / from.k, m = to.side < 0 ? -1 : 1;
  for (const g of all) g.setAttribute('display', low.includes(g) ? 'inline' : 'none'); for (const g of low) g.setAttribute('transform', `translate(${to.x.toFixed(1)} ${to.y.toFixed(1)}) scale(${(m * r).toFixed(4)} ${r.toFixed(4)}) translate(${(-from.x).toFixed(1)} ${(-from.y).toFixed(1)})`);
  return () => { for (const g of low) g.removeAttribute('transform'); all.forEach((g, i) => g.setAttribute('display', was[i] ?? 'none')); };
}

/** The lens in a picture: `read(name, kind)` gives a file of images/, its "text" or its "json". The result looks at a thing, by its name, and gives back
 * what puts Holmes as he was and `thing`, the rectangle round it on the screen; null when he does not stand there, or there is nothing to look at. */
export function lensIn(box, read) {
  const shows = g => g.getAttribute('display') !== 'none', there = g => !g.closest('[data-in], [display="none"], [style*="display: none"]');
  /** Where a figure stands: what its drawing is moved and scaled by. */
  const standing = g => { const l = g.lastElementChild?.getAttribute('transform')?.match(/translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)/)?.slice(1).map(Number); return l ? { x: l[0], y: l[1], k: Math.abs(l[2]), side: Math.sign(l[2]) } : null; };
  return async (name, entities) => {
    const scene = [...box.querySelectorAll('.scene')].at(-1) ?? box, svg = scene.querySelector('svg'), people = svg ? [...svg.querySelectorAll('[data-who]')].filter(g => shows(g) && there(g)) : [], me = people.find(g => g.dataset.at === 'standing' && g.dataset.who in HOLMES), at = me && standing(me); if (!at) return null;
    const { glass } = await read('lens/lens.json', 'json'), inverse = svg.getScreenCTM().inverse(), dress = HOLMES[me.dataset.who] ?? me.dataset.dress ?? 'street', table = glass[dress];
    const round = list => { const l = list.flatMap(g => bodyOf(g).filter(solid).map(e => e.getBoundingClientRect())).filter(b => b.width && b.height); if (!l.length) return null; const [p, q] = [new DOMPoint(Math.min(...l.map(b => b.left)), Math.min(...l.map(b => b.top))), new DOMPoint(Math.max(...l.map(b => b.right)), Math.max(...l.map(b => b.bottom)))].map(v => v.matrixTransform(inverse)); const r = { left: Math.max(0, p.x), top: Math.max(0, p.y), right: Math.min(1600, q.x), bottom: Math.min(720, q.y) }; return r.right > r.left && r.bottom > r.top ? r : null; };
    const others = people.filter(g => !(g.dataset.who in HOLMES)).map(g => { const p = g.dataset.at === 'standing' && standing(g); if (p) return { ...p, node: g }; const r = round([g]); return r && { x: (r.left + r.right) / 2, k: (r.bottom - r.top) / 130 }; }).filter(Boolean);
    // The places of a thing are good while it is there; a staircase or a bridge has no name in the drawing, and is always there.
    const train = e => / train$/.test(e.name), drawn = e => train(e) ? [...svg.querySelectorAll('[data-train="near"]')].filter(g => !g.getAttribute('filter')) : [e.id].flatMap(id => [...svg.querySelectorAll(`[data-object="${id}"], [data-gate="${id}"], [data-thing="${id}"], [data-cab="${id}"]`)]);
    const look = e => {
      if (!e || e.person) return null; const all = drawn(e), here = all.filter(there), held = here.map(g => g.closest('[data-who]')).find(Boolean); if (all.length && !here.length) return look(entities.find(o => o?.id === e.parent));
      const thing = round(here), slots = here.map(g => g.dataset.slot), marks = [...svg.querySelectorAll(`[data-spot="${train(e) ? 'train' : held?.closest('[data-object]')?.dataset.object ?? e.id}"]`)].filter(g => !g.dataset.slot || slots.includes(g.dataset.slot));
      // What somebody has in their hands he looks at beside them.
      const holder = held?.dataset.at === 'standing' && thing && standing(held), places = holder ? besides(holder, thing, table).map(p => ({ ...p, before: held.nextSibling })) : marks.map(g => { const [x, y, k, side, pose, cost] = g.dataset.put.split(' '); return { x: +x, y: +y, k: +k, side: +side, pose, cost: +cost, before: g, after: o => Boolean(o.node && o.node.compareDocumentPosition(g) & 4) }; });
      const place = choose(places, holder ? others.filter(o => o.x !== holder.x) : others, table); return place ? { place, thing } : look(entities.find(o => o?.id === e.parent));
    };
    // What is not in the picture and is small he has on him, or has taken in his hand; and of the rest there is nothing to look at.
    const things = entities.filter(e => e && !e.person && e.name === name), found = things.map(look).find(Boolean); if (!found && !things.some(e => Math.max(e.size, e.weight) <= HELD && e.rooms.length < 2)) return null;
    const { x, y, k, side, pose, before } = found?.place ?? { ...at, pose: PAPER.test(name) ? 'paper' : 'hand', before: me.nextSibling };
    const file = new DOMParser().parseFromString(await read(`lens/${dress}-${pose}.svg`, 'text'), 'image/svg+xml'), drawing = file.querySelector(`[data-lens="${side > 0 ? 'near' : 'far'}"]`); if (!me.isConnected || !shows(me) || !drawing) return null;
    const g = document.createElementNS(SVG, 'g'), figure = document.importNode(drawing, true); Object.assign(g.dataset, { who: me.dataset.who, at: 'standing', pose: 'lens' }); figure.removeAttribute('display'); figure.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(side * k).toFixed(4)} ${k.toFixed(4)})`); g.append(figure);
    const dark = lampBeside(svg, me, at, { x, y, k, side });
    (before?.parentNode ?? me.parentNode).insertBefore(g, before ?? null); me.setAttribute('display', 'none');
    const { thing } = found ?? {}, [p, q] = thing ? [[thing.left, thing.top], [thing.right, thing.bottom]].map(([u, v]) => new DOMPoint(u, v).matrixTransform(svg.getScreenCTM())) : []; return { thing: thing && { left: p.x, top: p.y, right: q.x, bottom: q.y }, back() { g.remove(); dark?.(); if (me.isConnected) me.setAttribute('display', 'inline'); } };
  };
}
