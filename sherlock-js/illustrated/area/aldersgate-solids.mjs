// The plan of aldersgate.mjs made solid, for the model on the screen: the street with its station, and
// behind it, five metres below, the platforms between their walls under one arch of iron and glass.
import { SUN } from '../art/interior.mjs';
import * as plan from './aldersgate.mjs';
import { BACKS, CANOPY, EYES, HOTEL, HOUSES, IN, RAILWAY, eye, places } from './aldersgate.mjs';
import { solids as railway } from './railway.mjs';
import { house, pawns } from './solids.mjs';
import { blockOf, round, town } from './town-solids.mjs';

const TONE = id => id === 14 ? '#b57a1e' : id === 15 ? '#7a4a9a' : '#2f62b4', STONE = '#e2d6b4', IRON = '#2c3a36';
function outside(out) {
  const on = town(out, plan); railway(on, RAILWAY, IN); for (const q of BACKS) blockOf(on('town', q.name), { ...q, stacks: [] }); blockOf(on('house', HOTEL.name), HOTEL);
  // The front: a base, courses, quoins, a cornice on brackets, the canopy with its columns and globes.
  const f = on(`${IN}/2`, HOUSES[IN].name), low = HOUSES[IN].roofs[0].low; for (const [z, d, h] of [[4.5, .2, .3], [8.1, .14, .22], [low - .3, .5, .35]]) f.box([-.1, -d - .17, z + .16], [17.5, -.17, z + h + .16], STONE); for (let x = .5; x < 17.2; x += .9) f.box([x - .1, -.5, low - .62], [x + .1, -.17, low - .14], STONE, { edge: false });
  const g = on(`${IN}/1`, 'pensilina'), { x: [a, b], out: d, low: z, posts } = CANOPY; g.face([[a, -.17, z + .9], [b, -.17, z + .9], [b, -d, z + .2], [a, -d, z + .2]], '#a9b6ae', { kind: 'glass' }); for (let x = a; x <= b + .01; x += (b - a) / 12) g.line([x, -.17, z + .9], [x, -d, z + .2]); g.box([a, -d - .06, z - .15], [b, -d, z + .25], IRON); for (const x of posts) { round(on(`${IN}/0`, 'pensilina'), [x, -d + .2, .14], [[.16, 0], [.16, .3], [.07, .4], [.06, z - .3]], IRON, 8); } for (const x of posts.slice(0, 3).map((q, i) => (q + posts[i + 1]) / 2)) round(g, [x, -d, z - .75], [[.05, 0], [.24, .18], [.24, .32], [.05, .5]], '#f3dc9a', 10, { kind: 'lit' });
}
export function solids() { const out = { faces: [], lines: [] }; outside(out); house(out, IN, HOUSES[IN], plan.place(IN)); pawns(out, Object.values(places()), TONE); return out; }

export const ALDERSGATE = {
  key: 'aldersgate', name: 'Stazione di Aldersgate', at: 'ad Aldersgate', title: 'La stazione di Aldersgate in un modellino: come si scende dalla strada ai binari',
  houses: HOUSES, eyes: EYES, eye, all: places(), solids, tone: TONE, sun: SUN, shade: [[-20, 34, 0], 86], far: [52, 30], under: [16, 17],
  groups: [['Strada', [14]], ['Stazione', [15]], ['Binari', [16, 17]]], levels: [[2, 'Con i tetti'], [1, 'Uffici'], [0, 'Senza tetti']], boxes: { town: 'Case intorno' },
  views: { all: { text: 'Tutto', at: [-22, 30, 0], yaw: 112, pitch: 40, far: 96, level: 2 }, top: { text: 'Pianta', at: [-26, 40, 0], yaw: 135, pitch: 89.9, far: 104, level: 0 }, rail: { text: 'Binari', at: [-11, 28, -3], yaw: 318, pitch: 34, far: 40, level: 0 }, street: { text: 'Strada', at: [8, 5, 3], yaw: 207, pitch: 15, far: 30, level: 2 }, roof: { text: 'Tettoia', at: [-22, 38, 4], yaw: 160, pitch: 34, far: 96, level: 2 } },
  signs: [{ text: 'Aldersgate Street', at: [-16, -34, 3] }, { text: 'Manchester Hotel', at: [-14, -8, 21] }, { text: 'Long Lane', at: [-44, -8, 3] }],
  notes: {
    0: 'La stazione di Aldersgate, in scala: un metro per un metro. Il gioco dice solo che dalla strada si va a nord-ovest, prima nell’atrio e poi da un binario all’altro. La strada vera va da nord a sud: qui è girata di 45 gradi per dar ragione al gioco.',
    14: 'Aldersgate Street, larga una quindicina di metri. La facciata chiara a tre piani, l’ala bassa, la pensilina di ferro e vetro con i globi vengono da una stampa del 1866; l’albergo accanto è il Manchester Hotel, del 1879. Qui si fermano i cab.',
    15: 'L’atrio dei biglietti, al livello della strada. In fondo un arco dà sul ballatoio, sopra le bocche delle gallerie: da lì due scale scendono ai marciapiedi. La disposizione dell’atrio è nostra.',
    16: 'Il primo marciapiede, cinque metri sotto la strada, fra il muro ad arcate e i binari della Metropolitan. L’arco di ferro e vetro, largo ventiquattro metri, c’era davvero, e fu tolto nel 1955.',
    17: 'Il secondo marciapiede è quello in mezzo: da una parte gli stessi due binari, dall’altra i due aggiunti nel 1866 per le Widened Lines. Si passa dall’uno all’altro salendo al ballatoio.',
  },
};
