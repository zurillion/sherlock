// The plan of victoria.mjs made solid, for the model on the screen: the street with the station of the
// District Railway and the great hotel beside it, and behind them the two platforms under their ribs.
import { SUN } from '../art/interior.mjs';
import * as plan from './victoria.mjs';
import { BACKS, CANOPY, EYES, HOTEL, HOUSES, IN, RAILWAY, eye, places } from './victoria.mjs';
import { solids as railway } from './railway.mjs';
import { house, pawns } from './solids.mjs';
import { panes, blockOf, round, tapered, town } from './town-solids.mjs';

const TONE = id => id === 28 ? '#b57a1e' : id === 29 ? '#7a4a9a' : '#2f62b4', STONE = '#efe6cc', IRON = '#2c3a36', SLATE = '#5a5f6b';
function hotel(on) {
  const b = on('town', 'Grosvenor Hotel'), { rect: [x0, y0, x1, y1], low, floors, ground, top, pavilions, high, body, bays } = HOTEL, rows = floors; b.box([x0, y0, -.2], [x1, y1, low], { w: body, e: body, s: body, n: body, top: SLATE }).box([x0 - .02, y0, -.2], [x0, y1, ground], STONE, { edge: false }); panes(b, 'W', [x0 - .02, y0, x1, y1], rows, { n: bays, w: 1.5 }); panes(b, 'E', [x0, y0, x1, y1], rows, { n: bays, w: 1.3 });
  for (const z of [ground, 9.4]) b.box([x0 - .75, y0, z - .1], [x0, y1, z + .1], STONE).box([x0 - .75, y0, z + .1], [x0 - .69, y1, z + .95], STONE, { edge: false }); b.box([x0 - .5, y0 - .3, low], [x1 + .3, y1 + .3, low + .5], STONE); tapered(b, [x0 + .1, y0 + .1, x1 - .1, y1 - .1], low + .5, top, 2.2, SLATE);
  for (let i = 0; i < 13; i++) { const y = y0 + 12 + i * (y1 - y0 - 24) / 12; b.box([x0 + .2, y - .75, low + .5], [x0 + 2.4, y + .75, low + 2.9], STONE); panes(b, 'W', [x0 + .2, y - .75, x0 + 2.4, y + .75], [[low + .9, 1.6]], { n: 1, w: 1 }); }
  for (const [a, c, d, e] of pavilions) { b.box([a, c, -.2], [d, e, low + 1.4], { w: body, e: body, s: body, n: body, top: SLATE }).box([a - .02, c, -.2], [a, e, ground], STONE, { edge: false }); panes(b, 'W', [a - .02, c, d, e], rows, { n: 3, w: 1.5 }); if (e > -20) panes(b, 'N', [a, c, d, e], rows, { n: 4, w: 1.4 }); b.box([a - .5, c - .3, low + 1.2], [d + .3, e + .3, low + 1.7], STONE); tapered(b, [a + .1, c + .1, d - .1, e - .1], low + 1.7, high - 1.4, 1.3, SLATE); tapered(b, [a + 1.4, c + 1.4, d - 1.4, e - 1.4], high - 1.4, high, 2, SLATE); }
  for (const y of [-72, -60, -46, -31]) b.stack([x1 - 2.6, y, 1.2, 2.4, top + 2.4], low, 99, '#a88a54');
}
function outside(out) {
  const on = town(out, plan); railway(on, RAILWAY, IN); for (const q of BACKS) blockOf(on('town', q.name), { ...q, stacks: [] }); hotel(on);
  // The front: cornice, balustrade with its urns, and the curved canopy over the door.
  const f = on(`${IN}/1`, HOUSES[IN].name), urn = y => round(f, [-.1, y, 6.6], [[.18, 0], [.09, .18], [.29, .46], [.26, .62], [.07, .84]], STONE, 8); f.box([-.4, -13.8, 5.1], [0, 13.8, 5.5], STONE).box([-.2, -13.5, 6.4], [0, 13.5, 6.55], STONE); for (const y of [-13.3, -7.5, -4.6, 4.6, 7.5, 13.3]) urn(y); for (let y = -13.3; y < 13.4; y += .5) f.box([-.18, y - .06, 5.5], [-.06, y + .06, 6.4], STONE, { edge: false });
  const c = on('fence', 'pensilina'), { y: [a, b], out: d, low, rise, posts } = CANOPY, n = 12, P = i => { const t = i / n; return [a + (b - a) * t, low + .16 + rise * 4 * t * (1 - t)]; }; for (let i = 0; i < n; i++) { const [p, q] = [P(i), P(i + 1)]; c.face([[-d, p[0], p[1]], [-d, q[0], q[1]], [0, q[0], q[1]], [0, p[0], p[1]]], '#9db0ae', { kind: 'glass' }).line([-d, p[0], p[1]], [0, p[0], p[1]]); } c.box([-d - .06, a, low - .2], [-d, b, low + .36], '#26334f'); for (const y of posts) round(c, [-d + .2, y, .14], [[.14, 0], [.14, .3], [.07, .45], [.06, low - .4]], IRON, 8);
}
export function solids() { const out = { faces: [], lines: [] }; outside(out); house(out, IN, HOUSES[IN], plan.place(IN)); pawns(out, Object.values(places()), TONE); return out; }

export const VICTORIA = {
  key: 'victoria', name: 'Stazione di Victoria', at: 'a Victoria', title: 'La stazione di Victoria in un modellino: come si scende da Buckingham Palace Road ai binari',
  houses: HOUSES, eyes: EYES, eye, all: places(), solids, tone: TONE, sun: SUN, shade: [[8, 0, 0], 92], far: [52, 30], under: [30, 31],
  groups: [['Strada', [28]], ['Stazione', [29]], ['Binari', [30, 31]]], levels: [[2, 'Con i tetti'], [0, 'Senza tetti']], boxes: { town: 'Case intorno' },
  views: { all: { text: 'Tutto', at: [6, -4, 0], yaw: 305, pitch: 36, far: 100, level: 2 }, top: { text: 'Pianta', at: [6, 0, 0], yaw: 0, pitch: 89.9, far: 104, level: 0 }, rail: { text: 'Binari', at: [21, 2, -3], yaw: 205, pitch: 34, far: 40, level: 0 }, street: { text: 'Strada', at: [-5, -6, 6], yaw: 346, pitch: 13, far: 42, level: 2 }, roof: { text: 'Tettoia', at: [18, 0, 2], yaw: 60, pitch: 40, far: 84, level: 2 } },
  signs: [{ text: 'Buckingham Palace Road', at: [-23, 26, 3] }, { text: 'Grosvenor Hotel', at: [-4, -44, 24] }],
  notes: {
    0: 'La stazione di Victoria della ferrovia sotterranea, in scala: un metro per un metro. Il gioco dice solo che dalla strada si va verso est, prima nell’atrio e poi da un binario all’altro.',
    28: 'Buckingham Palace Road, con il Grosvenor Hotel del 1862: cinque piani, diciannove finestre in fila, un tetto alto a ogni capo. La stazione bassa accanto è copiata da una sua sorella, Gloucester Road, perché della sua non abbiamo trovato immagini. Qui si fermano i cab.',
    29: 'L’atrio dei biglietti. In fondo una porta dà su una passerella che scavalca i binari. La disposizione è nostra.',
    30: 'Il primo marciapiede, quattro metri e mezzo sotto la strada, fra i muri ad archi appaiati. Le costole di ferro a mezza ellisse sono quelle di High Street Kensington, dello stesso anno. In fondo la trincea esce all’aperto.',
    31: 'Il secondo marciapiede. Vi si arriva per la passerella, sopra i binari. Una pianta del 1888 mostra proprio due binari fra due marciapiedi.',
  },
};
