// The plan of portman.mjs made solid, for the model on the screen (viewer.mjs): the house of Tricia
// Fender with its street before it and its yard behind, and plain blocks for the houses around.
import { SUN } from '../art/interior.mjs';
import { EYES, HOUSES, STREET, YARD, eye, places } from './portman.mjs';
import { Body, house, pawns } from './solids.mjs';

const H = HOUSES.portman, [X0, Y0, X1, Y1] = YARD.rect, TOP = H.z + H.roofs[0].low, KITCHEN = H.floors[0].rooms.find(r => r.id === 48).rects[0], WALL = '#b08a62', COPE = '#d8ccaa', GLASS = '#5f7480', IRON = '#2f3038', TONE = id => id === 45 ? '#b57a1e' : '#2f62b4';

/** The windows of a block, in rows: only signs, for scale. */
function panes(b, x0, x1, y, s, rows, step = 3.1) { const n = Math.max(1, Math.round((x1 - x0) / step)); for (let i = 0; i < n; i++) for (const [z, h] of rows) { const c = x0 + (x1 - x0) * (i + .5) / n, v = y + s * .02, p = [[c - .55, v, z], [c + .55, v, z], [c + .55, v, z + h], [c - .55, v, z + h]]; b.face(p, GLASS, { kind: (i * 5 + Math.round(z * 2) + Math.round(Math.abs(x0))) % 3 ? 'glass' : 'lit' }).loop(...p); } }

function outside(out) {
  const b = (layer, who) => new Body(out, { layer, who }), flat = { edge: false }, road = b('land', 'strada'), town = b('town', 'case di Portman Street'), yard = b('fence', 'cortile'), rail = b('fence', 'inferriata sulla strada'), rows = [[1.2, 2.1], [4.7, 2.4], [8.6, 1.7], [11.9, 1.2]], W0 = -22, W1 = 32;
  road.box([W0, STREET.kerb, -.4], [W1, STREET.far, 0], '#8a7f70', flat); for (const [a, c] of [[.17, STREET.kerb], [STREET.far, STREET.wall]]) b('land', 'marciapiede').box([W0, a, -.4], [W1, c, STREET.pave], '#bdb29a', flat);
  // The houses on the two sides, and those across the street.
  for (const [x0, x1, wall, far] of [[-7.4, -.17, '#b08a60', -11], [-16, -7.4, '#ddd0ae', -11], [W0, -16, '#a07652', -10], [9.57, 16.4, '#a37a58', -11], [16.4, 25, '#e0d4b4', -11], [25, W1, '#b7935f', -10]]) { town.box([x0, far, 0], [x1, .17, TOP - .3], wall); panes(town, x0, x1, .17, 1, rows); panes(town, x0, x1, far, -1, rows); town.box([x0 + .3, far / 2 - .7, TOP - .4], [x0 + 1.1, far / 2 + .7, TOP + 2.4], '#9c553c'); }
  for (const [x0, x1, wall] of [[W0, -13, '#cdbb92'], [-13, -5, '#a07652'], [-5, 3, '#ddd0ae'], [3, 12, '#b08a60'], [12, 21, '#e0d4b4'], [21, W1, '#a37a58']]) { town.box([x0, STREET.wall, 0], [x1, STREET.wall + 6, TOP - .6], wall); panes(town, x0, x1, STREET.wall, -1, rows); }
  // The mews behind the yards.
  const [my, by, mh] = YARD.mews; for (const [x0, x1] of [[W0, 4.4], [8.6, W1]]) { town.box([x0, by, YARD.z - .3], [x1, my, YARD.z + mh], '#b08c66'); town.roof({ rect: [x0, by, x1, my], axis: 'x', low: YARD.z + mh, top: YARD.z + mh + 1.7 }, '#6b6f7c', '#b08c66'); panes(town, x0, x1, my, 1, [[2.8, 1]], 4.6); }
  // The railings, open before the two doors, and the area that they guard.
  const doors = H.floors[0].doors.filter(d => d.y === 0).map(d => d.x), edge = [X0, ...doors.flatMap(x => [x - .87, x + .87]), X1]; for (let i = 0; i < edge.length; i += 2) { const [a, c] = [edge[i], edge[i + 1]]; if (c - a < .1) continue; b('land', 'fossato del seminterrato').box([a, .17, -.3], [c, STREET.area - .1, STREET.pave + .004], '#1b1613', flat); for (let x = a + .1; x < c; x += .18) rail.box([x - .015, STREET.area - .015, STREET.pave], [x + .015, STREET.area + .015, STREET.pave + 1.15], IRON, flat); rail.box([a, STREET.area - .02, STREET.pave + 1], [c, STREET.area + .02, STREET.pave + 1.05], IRON, flat); }
  for (const x of doors) { const s = b('land', 'gradini'); for (const [d, z] of [[.85, .3], [.45, H.z]]) s.box([x - .8, .17, 0], [x + .8, d, z], '#cbbf9f'); const p = b(`portman/0`, H.name); p.box([x - 1.1, .17, H.z + 3], [x + 1.1, .6, H.z + 3.16], '#f1e9d4'); }
  // The yard: paving, grass, and the wall round it.
  b('land', 'terreno').box([W0, my, -.4], [W1, Y1, YARD.z - .02], '#8f9a58', flat); b('land', 'cortile').box([X0, -17.5, -.4], [X1, Y1, YARD.z], '#c0b294', flat);
  for (const [a, c, d, e] of [[W0, Y0 - .3, W1, Y0], [X1, Y0, X1 + .3, Y1 - .17], [X0 - .3, Y0, X0, KITCHEN[1] - .17]]) yard.box([a, c, -.2], [d, e, YARD.z + YARD.wall], WALL).box([a - .04, c - .04, YARD.z + YARD.wall], [d + .04, e + .04, YARD.z + YARD.wall + .09], COPE, flat);
}

export function solids() { const out = { faces: [], lines: [] }; outside(out); house(out, 'portman', H, p => p); pawns(out, Object.values(places()), TONE); return out; }

/** What the page asks for: see areas.mjs. */
export const PORTMAN = {
  key: 'portman', name: 'Portman Street', at: 'in Portman Street', title: 'La casa di Portman Street in un modellino: dove stanno le stanze e cosa si vede da ognuna',
  houses: HOUSES, eyes: EYES, eye, all: places(), solids, tone: TONE, sun: SUN, shade: [[5, -4, 0], 44], far: [40, 24],
  groups: [['La strada', [45]], ['L’appartamento di Tricia', [46, 47, 48, 49]]],
  levels: [[2, 'Con i tetti'], [0, 'Piano terra']], boxes: { town: 'Case intorno' },
  views: { all: { text: 'Tutta la casa', at: [4.6, -6, 3], yaw: 28, pitch: 34, far: 52, level: 2 }, top: { text: 'Pianta', at: [4.6, -7, 0], yaw: 180, pitch: 89.9, far: 34, level: 0 }, flat: { text: 'Appartamento', at: [4.6, -7, 1], yaw: 28, pitch: 56, far: 24, level: 0 }, street: { text: 'Strada', at: [4.6, 0, 5], yaw: 24, pitch: 7, far: 18, level: 2 }, yard: { text: 'Cortile', at: [5, -12, 3], yaw: 162, pitch: 30, far: 30, level: 2 } },
  signs: [{ text: 'Portman Street', at: [16, 10, 1.5] }, { text: 'Scuderie', at: [16, -28, 7] }],
  notes: {
    0: 'La casa di Portman Street con la strada davanti e il cortile dietro, in scala: un metro per un metro. Il gioco dice solo da che parte sono le porte; il resto è nostro.',
    45: 'La strada passa a nord della casa, perché nel gioco si entra andando a sud. Chi guarda sta sulla carreggiata, rivolto a sud-ovest. La porta di Tricia è quella col lunotto a destra guardando la facciata; l’altra porta serve gli appartamenti di sopra.',
    46: 'Un corridoio con la porta di strada a nord e la porta pesante in fondo, a sud. La scala della casa sta oltre il muro est e non è dell’appartamento.',
    47: 'La stanza grande, sul cortile: la finestra a sud prende il sole di mattina. Il camino e la cassaforte sono sul muro est, la porta ornata della camera accanto alla cassaforte, quella della cucina a sud.',
    48: 'Un corpo basso che sporge nel cortile. La finestra guarda a est, e di lì si vede il retro della casa col salotto.',
    49: 'Accanto al salotto, dietro il muro del camino: i due focolari si danno le spalle nella stessa canna. La finestra a sud guarda il cortile.',
  },
};
