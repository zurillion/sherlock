// The other night, as the rules of the original have it: nothing shines in the houses, the fog hides the
// streets with their lamps and windows, and one sees by the lamp that somebody has in his hand, by the one
// that was left on the ground, or by the lanterns of a cab. Each of these lights is a layer of its own:
//   data-light  who has the oil lamp, by entity, or "floor" where it stands on the ground
//   data-cab, data-slot  the lanterns of a cab, as its drawing
// The page shows those that there are (picture.mjs). The fog itself is in light.mjs.

import { NOW } from './light.mjs';

const WARM = '#ffdca8', FAINT = '#a8764a', FLOOR = '#d8b084';
/** What is left where no light comes: outside, where the fog takes some from the lamps of the street, and in the houses. */
const DARK = { street: '#20263c', lit: '#3a4360', house: '#131727' };

/** A light carried about: a circle where everything has its own colours, a wider one where one guesses, and what falls on the ground.
 *  `p` is the flame on the picture, `k` how many points a metre is there; `ground`, if it is known, the middle of the light on the floor and its two halves. */
function circle(s, p, k, ground, over, { reach = 1, house }) {
  const pool = (q, rx, ry, c, t, hold) => s.raw(`<ellipse cx="${q[0].toFixed(0)}" cy="${q[1].toFixed(0)}" rx="${rx.toFixed(0)}" ry="${ry.toFixed(0)}" fill="${s.once(`lamp ${c} ${t} ${hold}`, 'radial', [[0, c, t], ...[0, .2, .4, .6, .8, 1].map(u => [+(hold + (1 - hold) * u).toFixed(2), c, +(t * (1 - u) ** 2 * (1 + 2 * u)).toFixed(3)])])}" style="mix-blend-mode:screen"/>`), R = k * reach;
  if (over) { if (!house) pool(p, R * 2.1, R * 1.9, '#d9b484', .2, .1); pool(p, R * .5, R * .5, '#ffdf9a', .5, .12); pool(p, k * .13, k * .13, '#fffbe2', .95, .3); return; }
  pool(p, Math.min(1500, R * (house ? 5.4 : 4.2)), Math.min(1100, R * (house ? 4.4 : 3.4)), FAINT, house ? .75 : .6, .1); pool(p, Math.min(1000, R * 2.7), Math.min(820, R * 2.4), WARM, 1, .34); if (ground) pool(ground.at, Math.min(1400, ground.rx), Math.min(420, ground.ry), FLOOR, .7, .1);
}
/** The light on the ground round a point: a circle of so many metres, as the eye sees it. */
function ground(s, [x, y, z = 0], r) { const d = s.view([x, y, z])[1], at = v => s.project([x + v * s.sin, y + v * s.cos, z]), near = at(-Math.min(r, d - .75)), far = at(r); return { at: [(near[0] + far[0]) / 2, (near[1] + far[1]) / 2], rx: s.scale([x, y, z]) * r, ry: Math.max(8, (near[1] - far[1]) / 2) }; }

/** The night of a picture: what `Scene` asks when it comes to the light. */
export const GLOOM = {
  light(s, draw) {
    const house = s.house, all = over => { for (const l of s.lights ?? []) s.group({ ...l.attributes, display: 'none' }, () => circle(s, l.at, l.k, l.ground, over, { house, reach: l.reach })); };
    s.raw(`<g style="mix-blend-mode:multiply"><rect width="${s.width}" height="${s.height}" fill="${DARK[house ? 'house' : NOW.lit ? 'lit' : 'street']}"/>`); s.phase = 'map'; draw?.(); s.phase = 'done'; all(false); s.raw('</g>'); s.phase = 'halo'; all(true); return s;
  },
  /** What the lamps of the street and the windows still give through the fog: the farther, the less, and the wider. */
  pool(s, [p, rx, ry, color, strength = 1, more]) {
    if (!s.phase || s.house) return [p, rx, ry, color, strength, more]; const d = s.camera.f * 3.4 / rx, cold = parseInt(color.slice(5), 16) > parseInt(color.slice(1, 3), 16), map = s.phase === 'map', left = Math.exp(-d / ((map ? 15 : 11) * (NOW.lit ? 2 : 1))) * (cold ? .22 : (map ? .62 : .5) * (NOW.lit ? 1.5 : 1)), wide = Math.min(1.9, 1 + d / 30);
    return left < .012 ? null : [p, rx * wide, ry * wide, color, +Math.min(1, strength * left).toFixed(3), more];
  },
};
/** Somebody who could have the lamp, where he holds it: `hand` is the flame, in metres from his feet to the side and up. */
export function holder(s, who, [x, y, z = 0], hand) { const at = [x + hand[0] * s.cos, y - hand[0] * s.sin, z + hand[1]]; (s.lights ??= []).push({ attributes: { 'data-light': who }, at: s.project(at), k: s.scale(at), ground: ground(s, [at[0], at[1], z], 3.1) }); }
/** The lanterns of a cab. */
export function lanterns(s, { id, slot, lamp, foot, k }) { (s.lights ??= []).push({ attributes: { 'data-cab': id, 'data-slot': slot }, at: lamp, k, reach: 1.15, ground: { at: foot, rx: k * 3.4, ry: k * .9 } }); }
