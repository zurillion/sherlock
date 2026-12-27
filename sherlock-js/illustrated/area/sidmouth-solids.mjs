// The plan of sidmouth.mjs made solid, for the model on the screen: the boarding-house of Major Ffoulkes,
// the houses of Sidmouth Street, and the church with two towers in Regent Square.
import { SUN } from '../art/interior.mjs';
import * as plan from './sidmouth.mjs';
import { CHURCH, EYES, HOUSES, STEPS, T, eye, places } from './sidmouth.mjs';
import { house, pawns } from './solids.mjs';
import { panes, town } from './town-solids.mjs';

const H = HOUSES.sidmouth, STONE = '#cdbf9c', TONE = id => id === 40 ? '#b57a1e' : id === 43 || id === 44 ? '#7a4a9a' : '#2f62b4', W = (x, y, z) => [...T([x, y]), z];
function outside(out) {
  const on = town(out, plan), s = on('land', 'gradini'); s.box([STEPS[0], STEPS[1] - .3, 0], [STEPS[2], STEPS[1] + .1, .3], STONE).box([STEPS[0], STEPS[1] + .1, 0], [STEPS[2], STEPS[1] + .45, .45], STONE).box([STEPS[0], STEPS[1] + .45, 0], [STEPS[2], -.1, H.z], STONE);
  const c = on('town', 'chiesa scozzese di Regent Square'), { towers, half: r, high, top, nave: [a, b, e, d], roof: [low, ridge] } = CHURCH; c.box([a, b, -.2], [e, d, low], '#b9a884').roof({ rect: [a, b, e, d], axis: 'x', low, top: ridge }, '#5f616c', '#b9a884');
  for (const [x, y] of towers) { c.box([x - r, y - r, -.2], [x + r, y + r, high], STONE); for (const z of [9, 16, high]) c.box([x - r - .2, y - r - .2, z], [x + r + .2, y + r + .2, z + .4], STONE); c.box([x - r + .3, y - r + .3, high], [x + r - .3, y + r - .3, high + 7], STONE); for (const side of 'NESW') panes(c, side, [x - r, y - r, x + r, y + r], [[10.4, 4.4], [17.6, 5]], { n: 2, w: 1.2 }); for (const p of [-1, 1]) for (const q of [-1, 1]) { const k = r - .3, u = x + p * k, v = y + q * k; c.box([u - .45, v - .45, high], [u + .45, v + .45, high + 8], STONE); for (const [m, n] of [[-1, -1], [1, -1], [1, 1], [-1, 1]].map((g, i, l) => [g, l[(i + 1) % 4]])) c.face([[u + m[0] * .45, v + m[1] * .45, high + 8], [u + n[0] * .45, v + n[1] * .45, high + 8], [u, v, top]], STONE); } }
}
export function solids() { const out = { faces: [], lines: [] }; outside(out); house(out, 'sidmouth', H, plan.place('sidmouth')); pawns(out, Object.values(places()), TONE); return out; }

export const SIDMOUTH = {
  key: 'sidmouth', name: 'Sidmouth Street', at: 'in Sidmouth Street', title: 'La pensione del maggiore in un modellino: dove stanno le stanze e cosa si vede da ognuna',
  houses: HOUSES, eyes: EYES, eye, all: places(), solids, tone: TONE, sun: SUN, shade: [[...T([-12, -4]), 0], 60], far: [44, 24],
  groups: [['Strada', [40]], ['Pianterreno', [41, 42]], ['Primo piano', [43, 44]]], levels: [[2, 'Con i tetti'], [1, 'Primo piano'], [0, 'Piano terra']], boxes: { town: 'Case intorno', trees: 'Alberi' },
  views: { all: { text: 'Tutta la casa', at: W(2, 2, 5), yaw: 118, pitch: 46, far: 44, level: 2 }, top: { text: 'Pianta', at: W(3.5, 4, 0), yaw: 180, pitch: 89.9, far: 32, level: 0 }, first: { text: 'Primo piano', at: W(3.5, 4, 4), yaw: 118, pitch: 58, far: 25, level: 1 }, flat: { text: 'Pianterreno', at: W(3.5, 4, 1), yaw: 118, pitch: 56, far: 25, level: 0 }, street: { text: 'Strada', at: W(-6, -8, 5), yaw: 58, pitch: 9, far: 30, level: 2 } },
  signs: [{ text: 'Sidmouth Street', at: W(-16, -9, 1.5) }, { text: 'Regent Square', at: W(-90, -4, 14) }],
  notes: {
    0: 'La pensione dove il maggiore Ffoulkes ha una stanza, con la strada, in scala: un metro per un metro. Il gioco dice solo da che parte sono le porte e che una scala sale; la pianta è nostra, con le misure delle case che ci sono ancora sul lato nord.',
    40: 'La strada va da sud-ovest a nord-est, perché nel gioco si entra in casa andando a nord-ovest. In fondo, a Regent Square, le due torri gotiche della chiesa scozzese del 1827.',
    41: 'Il corridoio del pianterreno, visto dai primi gradini della scala: la porta di strada, la sala di lettura a nord-est, la scala che sale a sinistra. La porta in fondo scende al seminterrato: il gioco non la nomina.',
    42: 'La sala di lettura dei pensionanti, sulla strada, con due finestre. Il lunedì notte il maggiore ci passa un attimo e poi se ne va in cab.',
    43: 'Il corridoio del primo piano gira attorno alla scala. La prima porta è quella del maggiore; le altre due sono di altri pensionanti.',
    44: 'La stanza del maggiore, piccola e piena di oggetti indiani, con due finestre sulla strada, proprio sopra la sala di lettura.',
  },
};
