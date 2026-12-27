// The plan of slater.mjs made solid, for the model on the screen: the court, the den at the end of it, the
// houses of the weavers with their wide windows under the roof, and the wall of the goods station.
import { SUN } from '../art/interior.mjs';
import * as plan from './slater.mjs';
import { ARCADE, BIRDS, BLOCKS, CORNER, COURT, EYES, HOUSES, SIGN, eye, places } from './slater.mjs';
import { house, pawns } from './solids.mjs';
import { blockOf, panes, town } from './town-solids.mjs';

const H = HOUSES.den, TONE = id => id === 12 ? '#b57a1e' : '#7a4a9a', BRICK = '#8a5f48';
function outside(out) {
  const on = town(out, { ...plan, BLOCKS: BLOCKS.filter(b => !b.long) }); for (const b of [CORNER, BIRDS, ...BLOCKS.filter(q => q.long)]) { const o = on('town', b.name); blockOf(o, { ...b, stacks: undefined, rows: [[1, 1.8], ...b.rows] }); if (b.long) panes(o, 'S', b.rect, [[6.35, 1.35]], { n: 1, w: 3.5 }); }
  const w = on('town', 'muro dello scalo merci'), { y, from, to, high, step, half, spring } = ARCADE; w.box([from, y - .8, -.2], [to, y - .02, high], BRICK).box([from, y - .9, high], [to, y + .06, high + .3], '#c9b48a', { edge: false }); for (let x = from + step / 2; x < to; x += step) { const a = [[x - half, 0], [x + half, 0], ...Array.from({ length: 11 }, (_, i) => { const t = i * Math.PI / 10; return [x + Math.cos(t) * half, spring + Math.sin(t) * half * .8]; })].map(([u, z]) => [u, y + .01, z]); w.face(a, '#6b4a3a').loop(...a); }
  const s = on('town', 'insegna della locanda'), [x, v] = SIGN.at, [z0, z1] = SIGN.z; s.box([x - SIGN.w / 2, v - .03, z0], [x + SIGN.w / 2, v + .03, z1], '#e6dcbc').box([x - .06, v - .06, z1 + .12], [x + .06, COURT.deep, z1 + .24], '#4a2f22');
}
export function solids() { const out = { faces: [], lines: [] }; outside(out); house(out, 'den', H, plan.place('den')); pawns(out, Object.values(places()), TONE); return out; }

export const SLATER = {
  key: 'slater', name: 'Slater Street', at: 'in Slater Street', title: 'Il vicolo e la fumeria d’oppio in un modellino: dove sta la porta nascosta e cosa si vede da ogni luogo',
  houses: HOUSES, eyes: EYES, eye, all: places(), solids, tone: TONE, sun: SUN, shade: [[-4, 0, 0], 34], far: [36, 18],
  groups: [['Strada', [12]], ['Pianterreno', [13]]], levels: [[2, 'Con i tetti'], [1, 'Dormitori'], [0, 'Piano terra']], boxes: { town: 'Case intorno', trees: 'Alberi' },
  views: { all: { text: 'Tutto', at: [0, 3, 3], yaw: 158, pitch: 44, far: 34, level: 2 }, top: { text: 'Pianta', at: [1.5, 4, 0], yaw: 180, pitch: 89.9, far: 30, level: 0 }, den: { text: 'La fumeria', at: [1.7, 7.6, .6], yaw: 338, pitch: 60, far: 15, level: 0 }, street: { text: 'Strada', at: [-6, -3, 3], yaw: 118, pitch: 10, far: 22, level: 2 }, court: { text: 'Vicolo', at: [1.6, 4, 2], yaw: 172, pitch: 16, far: 12, level: 2 } },
  signs: [{ text: 'Slater Street', at: [-14, -4.6, 1.2] }, { text: 'Vicolo', at: [1.6, 2, .8] }],
  notes: {
    0: 'Slater Street e la fumeria d’oppio, in scala: un metro per un metro. Il gioco dice soltanto che dalla strada si va a nord per una porta nascosta; il vicolo cieco viene dal disegno del gioco originale, il resto della pianta è nostro.',
    12: 'La strada va da est a ovest, come la vera Sclater Street vicino a Brick Lane, a cui il nome fa pensare. Le case sono quelle dei tessitori, con la finestra larga sotto il tetto; dall’altra parte corre il muro ad archi dello scalo merci. La porta è in fondo al vicolo.',
    13: 'Un solo stanzone basso: le cuccette di tavole a due piani lungo la parete a est, la porta e una finestra rattoppata a sud. La scala e la cucina sono nostre, e il gioco non le nomina.',
  },
};
