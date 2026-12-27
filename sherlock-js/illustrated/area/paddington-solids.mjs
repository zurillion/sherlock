// The plan of paddington.mjs made solid, for the model on the screen: the street with its low station of
// stone, and behind it, five metres below, the two platforms under their bow girders.
import { SUN } from '../art/interior.mjs';
import * as plan from './paddington.mjs';
import { BACKS, EYES, HOUSES, IN, RAILWAY, eye, places } from './paddington.mjs';
import { solids as railway } from './railway.mjs';
import { house, pawns } from './solids.mjs';
import { blockOf, round, town } from './town-solids.mjs';

const TONE = id => id === 24 ? '#b57a1e' : id === 25 ? '#7a4a9a' : '#2f62b4', STONE = '#efe6cc', IRON = '#2c3a36';
function outside(out) {
  const on = town(out, plan); railway(on, RAILWAY, IN); for (const q of BACKS) blockOf(on('town', q.name), { ...q, stacks: [] });
  // What makes the front: cornices, corner stones, the balustrade with its urns, crests and vanes on the two steep roofs.
  const f = on(`${IN}/1`, HOUSES[IN].name), urn = (x, y, z) => round(f, [x, y, z], [[.16, 0], [.08, .16], [.26, .42], [.24, .56], [.06, .74]], STONE, 8);
  f.box([-.3, -8, 4.9], [0, 8, 5.2], STONE); for (const y of [-6.4, -3.2, 0, 3.2, 6.4]) urn(-.1, y, 6.1);
  for (const y of [-14.4, 8]) { f.box([-3.5, y - .3, 5.1], [-3.2, y + 6.7, 5.45], STONE).box([-3.2, y - .3, 5.1], [11, y, 5.45], STONE).box([-3.2, y + 6.4, 5.1], [0, y + 6.7, 5.45], STONE); for (const q of [y + .2, y + 6.2]) urn(-3, q, 6.3); const m = y + 3.2; for (let x = 0; x < 7.8; x += .5) f.box([x, m - .03, 8.86], [x + .06, m + .03, 9.2], IRON, { edge: false }); f.box([0, m - .02, 8.84], [7.8, m + .02, 8.92], IRON, { edge: false }); round(f, [0, m, 8.8], [[.05, 0], [.04, 1.5]], IRON, 6); f.box([-.45, m - .02, 9.9], [.3, m + .02, 9.98], IRON, { edge: false }).box([-.5, m - .02, 9.82], [-.28, m + .02, 10.06], IRON, { edge: false }); }
}
export function solids() { const out = { faces: [], lines: [] }; outside(out); house(out, IN, HOUSES[IN], plan.place(IN)); pawns(out, Object.values(places()), TONE); return out; }

export const PADDINGTON = {
  key: 'paddington', name: 'Stazione di Paddington', at: 'a Paddington', title: 'La stazione di Paddington in un modellino: come si scende da Bishop’s Road ai binari',
  houses: HOUSES, eyes: EYES, eye, all: places(), solids, tone: TONE, sun: SUN, shade: [[8, 0, 0], 86], far: [52, 30], under: [26, 27],
  groups: [['Strada', [24]], ['Stazione', [25]], ['Binari', [26, 27]]], levels: [[2, 'Con i tetti'], [0, 'Senza tetti']], boxes: { town: 'Case intorno' },
  views: { all: { text: 'Tutto', at: [8, 2, 0], yaw: 332, pitch: 44, far: 92, level: 2 }, top: { text: 'Pianta', at: [8, 6, 0], yaw: 315, pitch: 89.9, far: 100, level: 0 }, rail: { text: 'Binari', at: [17, -13, -3], yaw: 32, pitch: 32, far: 38, level: 0 }, street: { text: 'Strada', at: [0, 0, 3], yaw: 247, pitch: 15, far: 32, level: 2 }, roof: { text: 'Tettoia', at: [18, -8, 2], yaw: 300, pitch: 40, far: 84, level: 2 } },
  signs: [{ text: 'Bishop’s Road', at: [-24, -16, 3] }],
  notes: {
    0: 'La stazione di Paddington della ferrovia sotterranea, in scala: un metro per un metro. Il gioco dice solo che dalla strada si va a sud-est, prima nell’atrio e poi da un binario all’altro. Qui tutto è girato per dargli ragione.',
    24: 'Bishop’s Road, con le case di stucco chiaro che si trovano in tutto il quartiere. La stazione bassa, coi due padiglioni e i tetti ripidi, viene da una stampa del 1862. Qui si fermano i cab.',
    25: 'L’atrio dei biglietti, fra i due padiglioni. In fondo una porta dà su una passerella che scavalca i binari. Nella stampa si entrava dal fianco dei padiglioni: la porta in mezzo alla facciata è nostra, come tutta la disposizione dell’atrio.',
    26: 'Il primo marciapiede, cinque metri sotto la strada, fra i muri ad arcate cieche. La tettoia di travi ad arco e vetro era larga diciannove metri. La scala scende dalla passerella.',
    27: 'Il secondo marciapiede. Vi si arriva per la passerella, sopra i binari. In fondo la trincea esce all’aperto.',
  },
};
