// The plan of camden.mjs made solid, for the model on the screen: the house of Basil in Camden Street
// with its yard before and its yard behind, the houses of the street and the chapel at the corner.
import { SUN } from '../art/interior.mjs';
import * as plan from './camden.mjs';
import { CHURCH, EYES, HOUSES, PLOT, SCREENS, STREET, T, YARD, eye, places } from './camden.mjs';
import { house, pawns } from './solids.mjs';
import { panes, round, town } from './town-solids.mjs';

const H = HOUSES.camden, STONE = '#d9cdae', TONE = id => id === 32 ? '#b57a1e' : id === 102 || id === 39 ? '#2f7d4a' : '#2f62b4', W = (x, y, z) => [...T([x, y]), z];

function outside(out) {
  const on = town(out, plan);
  // The steps to the front door and to the back one.
  const s = on('land', 'gradini'); for (const [d, z] of [[-1.05, .3], [-.7, .45], [-.35, H.z]]) s.box([.35, d, 0], [2.05, -.1, z], '#cbbf9f'); for (const [d, z] of [[.75, .3], [.4, H.z]]) s.box([.6, 11.9, 0], [1.8, 11.8 + d, z], '#cbbf9f');
  const g = on('fence', 'porte dei passaggi laterali'); for (const { rect: [a, b, c, d], h, door: [m, w, top] } of SCREENS) { const z = PLOT.z, l = m - w / 2, r = m + w / 2; g.box([a, b, -.2], [c, d, z + h], '#a0684c').box([a, b - .04, z + h], [c, d + .04, z + h + .08], '#d8ccaa', { edge: false }); for (const e of [b - .02, d + .02]) g.face([[l, e, z], [r, e, z], [r, e, z + top], [l, e, z + top]], '#4d6b5a').loop([l, e, z], [r, e, z], [r, e, z + top], [l, e, z + top]); }
  const y = on('fence', 'latrina'), [x0, y0, x1, y1, h] = YARD.privy; y.box([x0, y0, 0], [x1, y1, h], '#a0684c').face([[x1 + .02, y0 + .5, .14], [x1 + .02, y1 - .5, .14], [x1 + .02, y1 - .5, 2], [x1 + .02, y0 + .5, 2]], '#4d6b5a'); y.roof({ rect: [x0, y0, x1, y1], lean: 'E', low: h, top: h + .45 }, '#5a5c66', '#a0684c', { over: .12 });
  const d = on('fence', 'cassone della cenere'), q = YARD.bin; d.box([q[0], q[1], 0], [q[2], q[3], q[4]], '#94603f').box([q[0] - .05, q[1] - .05, q[4]], [q[2] + .05, q[3] + .05, q[4] + .06], '#5b4632');
  // The chapel.
  const c = on('town', 'cappella di Camden'), [a0, b0, a1, b1] = CHURCH.body, [cx, cy, r, ph] = CHURCH.porch; c.box([a0, b0, -.2], [a1, b1, CHURCH.high], { w: '#bd9a62', e: '#bd9a62', s: STONE, n: '#bd9a62', top: '#6b6f7a' }); c.box([a0 - .2, b0 - .2, CHURCH.high], [a1 + .2, b1 + .2, CHURCH.high + .6], STONE); for (const side of ['E', 'W']) panes(c, side, CHURCH.body, [[1.6, 1.5], [4.6, 3.8]], { n: 6, w: 1.5 });
  for (let i = 0; i <= 4; i++) { const a = (200 + i * 35) * Math.PI / 180; round(c, [cx + Math.cos(a) * r * .88, cy + Math.sin(a) * r * .88, .3], [[.5, 0], [.42, .3], [.36, ph - 1], [.5, ph - .7]], STONE, 10); } const half = (k, z) => Array.from({ length: 13 }, (_, i) => { const a = (180 + i * 15) * Math.PI / 180; return [cx + Math.cos(a) * k, cy + Math.sin(a) * k, z]; }); for (const [k, z0, z1] of [[r + .3, 0, .3], [r, ph - .5, ph + .9]]) { const p = half(k, z0), q2 = half(k, z1); for (let i = 0; i < 12; i++) c.face([p[i], p[i + 1], q2[i + 1], q2[i]], STONE); c.face(q2, STONE); }
  const [tx, ty, tr, th] = CHURCH.tower; c.box([tx - 3.2, ty - 3.2, CHURCH.high], [tx + 3.2, ty + 3.2, 13.4], STONE); round(c, [tx, ty, 13.4], [[tr, 0], [tr, 5.6], [tr + .3, 5.7], [tr + .3, 6.2], [tr * .72, 6.4], [tr * .72, 9.6], [tr * .85, 9.8], [tr * .5, 10.9], [.12, 11.8], [.05, th - 13.4]], STONE, 14); for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; round(c, [tx + Math.cos(a) * (tr + .28), ty + Math.sin(a) * (tr + .28), 13.6], [[.24, 0], [.2, 5.4]], '#e8dec4', 7); }
}

export function solids() { const out = { faces: [], lines: [] }; outside(out); house(out, 'camden', H, plan.place('camden')); pawns(out, Object.values(places()), TONE); return out; }

export const CAMDEN = {
  key: 'camden', name: 'Camden Street', at: 'in Camden Street', title: 'La casa di Basil a Camden in un modellino: dove stanno le stanze e cosa si vede da ognuna',
  houses: HOUSES, eyes: EYES, eye, all: places(), solids, tone: TONE, sun: SUN, shade: [[...T([-20, 4]), 0], 72], far: [44, 26],
  groups: [['All’aperto', [32, 102, 39]], ['La casa di Basil', [33, 34, 35, 38, 37, 36]]], levels: [[2, 'Con i tetti'], [0, 'Piano terra']], boxes: { town: 'Case intorno', trees: 'Alberi' },
  views: { all: { text: 'Tutta la casa', at: W(1.2, 5, 1), yaw: 205, pitch: 36, far: 48, level: 2 }, top: { text: 'Pianta', at: W(1.2, 6, 0), yaw: 180, pitch: 89.9, far: 40, level: 0 }, flat: { text: 'Stanze', at: W(1.2, 5.6, .6), yaw: 215, pitch: 56, far: 25, level: 0 }, street: { text: 'Strada', at: W(-4, -5, 4), yaw: 150, pitch: 10, far: 26, level: 2 }, yard: { text: 'Cortile', at: W(1.2, 13.5, 1), yaw: 72, pitch: 30, far: 24, level: 2 } },
  signs: [{ text: 'Camden Street', at: W(-14, -10.5, 1.5) }, { text: 'Cappella', at: W(-64, 5, 29) }],
  notes: {
    0: 'La casa che Basil tiene a Londra, coi due cortili e la strada, in scala: un metro per un metro. Il gioco dice solo da che parte sono le porte. Che la casa sia bassa, di un piano solo, è una nostra scelta: la finestra della camera dà sul cortile davanti e ci si passa.',
    32: 'La strada va da nord-ovest a sud-est, perché nel gioco si entra in casa andando a nord-est. Le case intorno sono come quelle ancora in piedi ai numeri 107-117; in fondo, dalla nostra parte, la cappella degli Inwood con la torre rotonda.',
    33: 'L’ingresso, con la porta di strada a sud-ovest e la grande porta di quercia della camera a sud-est. Un arco aperto dà sul corridoio.',
    34: 'Il corridoio: a sinistra la sala da pranzo, a destra la porta pesante della biblioteca, in fondo la cucina.',
    35: 'La camera di Basil. La finestra guarda a sud-ovest, sul cortile davanti: il gioco lascia entrare e uscire di lì. Il camino è sul muro del corridoio.',
    36: 'La cucina sta in un corpo basso verso il cortile. La porta chiusa a sud-ovest è quella della dispensa, che il gioco non nomina.',
    37: 'La sala da pranzo prende tutta la parte sinistra della casa. La finestra è sulla strada.',
    38: 'La biblioteca guarda il cortile di dietro. Il cestino con il biglietto a pezzi è fra il camino e gli scaffali.',
    39: 'Il cortile di dietro, chiuso da muri di mattoni, senza altra uscita che la cucina: le porte di assi ai due lati della casa sono sempre sbarrate. Il mucchio dei rifiuti è accanto al cassone della cenere; in fondo, la latrina.',
    102: 'Il cortile davanti è la striscia di giardino a destra del vialetto. Sulla strada non c’è cancello: si va e viene liberamente, e la finestra della camera è lì. I due passaggi accanto alla casa sono chiusi da un muro con una porta di assi, sbarrata: il gioco non fa passare di lì.',
  },
};
