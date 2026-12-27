// The models there are: what the page (../model-3d.html) needs to know of each area. The areas are
// not joined to each other: from one to the next one goes by cab or by train, and the game does not
// say how far. For a new one: its measures in plans.mjs, its bodies and its words here.
import { ALDERSGATE } from './aldersgate-solids.mjs';
import { BAKER } from './baker-solids.mjs';
import { CAMDEN } from './camden-solids.mjs';
import { KINGSCROSS } from './kingscross-solids.mjs';
import { eye, foot, places } from './leatherhead.mjs';
import * as leatherhead from './leatherhead.mjs';
import { NOTES } from './notes.mjs';
import { OLDMILL } from './oldmill-solids.mjs';
import { PADDINGTON } from './paddington-solids.mjs';
import { VICTORIA } from './victoria-solids.mjs';
import { PARLIAMENT } from './parliament-solids.mjs';
import { SLATER } from './slater-solids.mjs';
import { PORTMAN } from './portman-solids.mjs';
import { SIDMOUTH } from './sidmouth-solids.mjs';
import { TONE, solids } from './solids.mjs';

/** `levels`: how much of the houses is cut away, `views`: from where they are seen, each with the word of its button; `boxes`: the
 *  words of what can be hidden; `sun`: where the light comes from; `shade`: the middle and the half width of what throws a shadow;
 *  `under`: the places in the open air that have a roof over them, seen better without it. */
const LEATHERHEAD = {
  key: 'leatherhead', name: 'Leatherhead', at: 'a Leatherhead', title: 'Leatherhead in un modellino: dove stanno le locazioni e cosa si vede da ognuna',
  houses: leatherhead.HOUSES, eyes: leatherhead.EYES, eye, all: Object.fromEntries(Object.keys(places()).map(id => [id, foot(+id)])), solids, tone: TONE, notes: NOTES, sun: [.72, .2, .66], shade: [[-10, 0, 0], 128], far: [70, 34],
  groups: [['Paese', [50, 51, 52, 104, 53, 54, 55]], ['Casa Brown: ingresso e piano terra', [62, 63, 64, 67, 68, 65, 66]], ['Casa Brown: primo piano', [69, 70, 71, 72, 73, 74, 75]], ['Giardino dei Brown', [76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86]], ['Ruscello e ponti', [89, 88, 87, 90, 91]], ['Casa di Basil', [56, 57, 58, 59, 60, 61]], ['Casa Jones', [92, 93, 96, 97, 94, 95, 99, 98, 100, 101]]],
  levels: [[2, 'Con i tetti'], [1, 'Primo piano'], [0, 'Piano terra']], boxes: { trees: 'Alberi', town: 'Case del paese' },
  views: {
    all: { text: 'Tutta la zona', at: [-22, -32, 0], yaw: 28, pitch: 42, far: 150, level: 2 }, top: { text: 'Pianta', at: [-14, -30, 0], yaw: 180, pitch: 89.9, far: 150 }, brown: { text: 'Casa Brown', at: [-41, -32, 4], yaw: 14, pitch: 24, far: 44 },
    stream: { text: 'Ruscello', at: [-38, -73, 0], yaw: 222, pitch: 34, far: 66 }, basil: { text: 'Casa di Basil', at: [9, -38, 2], yaw: 236, pitch: 34, far: 40 }, jones: { text: 'Casa Jones', at: [64, -26, 2], yaw: 348, pitch: 26, far: 38 },
  },
  signs: [{ text: 'Main Street', at: [3, 6, 4] }, { text: 'Stazione', at: [8, 68, 13] }, { text: 'Fiume Mole', at: [-97, -20, 2] }],
};

/** In the order of the menu: London, then the country. The first model shown, when nobody says which, is START. */
export const AREAS = { baker: BAKER, portman: PORTMAN, parliament: PARLIAMENT, slater: SLATER, kingscross: KINGSCROSS, aldersgate: ALDERSGATE, paddington: PADDINGTON, victoria: VICTORIA, camden: CAMDEN, sidmouth: SIDMOUTH, leatherhead: LEATHERHEAD, oldmill: OLDMILL }, START = 'leatherhead';
