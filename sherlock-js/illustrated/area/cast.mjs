// The people and the things of the game on the models, in every area that has a plan: how they look,
// where they stand, and their bodies made of flat faces. Who is where comes from live.mjs; the places
// inside a room are ours, chosen so that nobody stands in a wall, in the water or in a piece of furniture,
// and so that whoever draws the place from its point of view has them in the frame.
import { FURNITURE as baker } from './baker.mjs';
import { T as street, YARD } from './camden.mjs';
import { FURNITURE as station } from './kingscross.mjs';
import { AROUND, HEDGE, HOUSES as VILLAGE, PLATFORMS, POOL, SPOTS, STREET, WALLS, WATER, distance, flows, ground } from './leatherhead.mjs';
import { HOUSES, PLACE as all, areaOf, barred, eye, foot, groundAt, place } from './plans.mjs';
import { Body } from './solids.mjs';
import { shade } from './town-solids.mjs';

const rad = Math.PI / 180, SKIN = '#dfb595', BLACK = '#1f1b1f', WHITE = '#f1ece0', BLOOD = '#8c1d1a', BRASS = '#d9a93c', IRON_ = '#23252b';
/** If a place is in some model. */
export const inArea = id => id in all;

// --- People. h: metres; low: where the coat ends, on a body of 1.75. Everybody is dressed as in characters.md.
export const PEOPLE = {
  0: { name: 'Holmes', h: 1.85, coat: '#94805e', low: .45, cape: '#8a7655', legs: '#3b3a40', scarf: '#a8261f', hat: 'deerstalker', hatc: '#94805e', hair: '#1f1c20' },
  1: { name: 'Holmes, travestito da cinese', h: 1.85, coat: '#2f5fa8', skirt: '#2f5fa8', hat: 'skull', hatc: BLACK, hair: '#1f1c20' },
  100: { name: 'Holmes, travestito da vecchio', h: 1.78, coat: '#7c6040', low: .4, legs: '#4a4038', hat: 'soft', hatc: '#4a4038', hair: '#e9e4d8', beard: '#e9e4d8', stoop: true },
  3: { name: 'Watson', h: 1.74, coat: '#2b3757', low: .45, legs: '#7a5b3c', hat: 'bowler', hatc: BLACK, hair: '#6b4528', lip: '#6b4528' },
  2: { name: 'Lestrade', h: 1.65, coat: '#d3c39b', low: .42, legs: '#37353b', hat: 'bowler', hatc: '#5e4230', hair: '#241d1c', skin: '#dcb482' },
  4: { name: 'Straker', h: 1.72, coat: '#26304f', low: .72, legs: '#26304f', belt: BLACK, hat: 'cap', hatc: '#1c2440', hair: '#e9e4d8', beard: '#e9e4d8', skin: '#d99a7c' },
  5: { name: 'Daphne', h: 1.8, coat: '#3f5c44', skirt: '#3f5c44', hair: '#b4532a', skin: '#f0dcc8' }, 6: { name: 'Basil', h: 1.68, coat: '#232842', low: .5, legs: '#8d8d99', hat: 'top', hatc: BLACK, hair: '#1f1b1f' },
  7: { name: 'Ffoulkes', h: 1.78, coat: '#a1481f', low: .48, legs: '#77766e', hat: 'bowler', hatc: '#7a6748', hair: '#3d2a20', lip: '#3d2a20', skin: '#cf8d68' },
  8: { name: 'il giardiniere', h: 1.74, coat: '#6d5638', low: .8, legs: '#8a7752', apron: '#4d6a43', hat: 'bowler', hatc: '#5a5138', hair: '#716963', beard: '#8f887e', skin: '#cf9468' },
  9: { name: 'la cuoca', h: 1.6, coat: '#6f86a6', skirt: '#6f86a6', apron: WHITE, hat: 'mob', hatc: WHITE, hair: '#7d6350', skin: '#e79f82' }, 10: { name: 'la cameriera', h: 1.54, coat: '#b79cba', skirt: '#b79cba', apron: '#cbb88f', hat: 'mob', hatc: WHITE, hair: '#33262a' },
  11: { name: 'l’agente al cancello dei Jones', h: 1.86, coat: '#2a3553', low: .7, legs: '#20263c', belt: BLACK, hat: 'helmet', hatc: '#2a3553', hair: '#d8ad5c' }, 12: { name: 'l’agente al cancello dei Brown', h: 1.72, coat: '#2a3553', low: .7, cape: '#1e2439', legs: '#20263c', belt: BLACK, hat: 'helmet', hatc: '#2a3553', hair: '#8c867c', lip: '#8c867c', skin: '#d69b72' },
  13: { name: 'Tricia', h: 1.68, coat: '#8d2f3e', skirt: '#8d2f3e', hat: 'lady', hatc: '#2a2028', hair: '#dcae3f' }, 95: { name: 'Mrs Jones', h: 1.68, coat: '#f3ead6', skirt: '#8d2f3e', hair: '#dcae3f' }, 104: { name: 'l’agente tedesco', h: 1.82, coat: '#7c7263', low: .78, legs: '#7c7263', hat: 'soft', hatc: '#5b4d43', hair: '#dfb457' },
  31: { name: 'un cocchiere', h: 1.7, coat: '#5a4632', low: .4, legs: '#37302b', hat: 'bowler', hatc: BLACK, hair: '#4a3324' }, 34: { name: 'un cocchiere', h: 1.74, coat: '#4a4038', low: .4, legs: '#37302b', hat: 'top', hatc: BLACK, hair: '#8b8478', beard: '#8b8478' },
};
/** The two policemen stand in the openings of the gates, on the side of the street: for the game they are the gates. `down` is where the first one lies after the blow of the Major. */
export const POSTS = { 11: { room: 92, at: [58, STREET + .4], down: [58.2, -.4] }, 12: { room: 62, at: [-42, STREET + .4] } };

// --- Things. A piece of furniture has a room, a point there (in the plan of its house, or in the big
// one outside), a turn (0: it faces north) and a size. `in`: what it is in or on at the start.
// `main` ones are named from afar too. The notes say what the game itself tells who examines them.
export const THINGS = {
  46: { name: 'Cadavere di donna', main: true, room: 88, at: [-47.1, -70.6], turn: 186, size: [.8, 1.8], note: 'La signora Brown, uccisa con un colpo alla tempia: una donna di mezza età, il viso striato di sangue secco. È all’imboccatura del ponte: nel pomeriggio di lunedì un agente la porta via.' },
  47: { name: 'Biglietto accartocciato', in: 46, as: 'sul cadavere', room: 88, note: 'Sul cadavere. Fissa un appuntamento al ponte per le dodici e mezza. Firmato: P. F.' },
  92: { name: 'Pistola', main: true, in: 93, as: 'legata alla pietra', room: 88, lair: [-51.3, -67.1], note: 'È legata a una grossa pietra, in fondo al ruscello. Viene fuori solo di martedì, se al ponte c’è anche Lestrade: Holmes fruga nell’acqua (EXAMINE CLOSELY STREAM) e Lestrade la vede luccicare. Fino ad allora l’originale la tiene, invisibile, addosso a Lestrade.' },
  93: { name: 'Grossa pietra', room: 88, note: 'Il peso legato alla pistola.' },
  71: { name: 'Divano insanguinato', room: 94, at: [.4, -10.24], turn: 0, size: [2, .9], seat: true, note: 'Nella biblioteca, sotto la finestra.' },
  72: { name: 'Corpo di donna', main: true, in: 71, as: 'sul divano', room: 94, note: 'Sul divano: una donna uccisa con un colpo alla testa, il viso irriconoscibile. Per Straker è la signora Jones. Nel pomeriggio di lunedì un agente la porta via.' },
  67: { name: 'Vestiti insanguinati', main: true, room: 95, at: [-5.6, -10.2], turn: 12, size: [1.4, 1], note: 'Nella stanza nascosta. L’etichetta dice: Tricia Fender.' },
  66: { name: 'Libreria', room: 94, at: [-3.72, -8.4], turn: -90, size: [1.3, .34], note: 'Nasconde il passaggio per la stanza segreta (95). EXAMINE CLOSELY BOOKCASE trova la molla che la fa girare.' },
  61: { name: 'Scrivania', main: true, room: 72, at: [-7.5, -4.1], turn: 0, size: [1.7, .85], note: 'Ha un cassetto, e il cassetto un doppio fondo, che si scopre con EXAMINE CLOSELY DRAWER.' },
  62: { name: 'Cassetto', in: 61, as: 'nella scrivania', room: 72 }, 63: { name: 'Doppio fondo', in: 62, as: 'nel cassetto', room: 72 }, 64: { name: 'Libretto di banca', in: 63, as: 'nel doppio fondo', room: 72, note: 'È della signora Brown: molti soldi, e prelievi forti e regolari.' }, 65: { name: 'Biglietto di Tricia', in: 63, as: 'nel doppio fondo', room: 72, note: 'Tricia Fender chiede un incontro per una notizia importante.' },
  89: { name: 'Cassaforte', main: true, room: 58, at: [7.9, -10.74], turn: 0, size: [.6, .3], note: 'Nel muro della stanza sul retro. Aprirla di lunedì fa finire la partita.' }, 90: { name: 'Lettere', in: 89, as: 'nella cassaforte', room: 58, note: 'Scritte da Tricia alla signora Brown: sembrano un ricatto.' },
  76: { name: 'Letto di Basil', room: 61, at: [6.12, -4.95], turn: 0, size: [1.4, 2.05], seat: true, note: 'Disfatto. Un angolo del lenzuolo è strappato.' }, 77: { name: 'Pianoforte', room: 61, at: [7.45, -1.45], turn: 217, size: [1.5, 1.9], note: 'A coda, col coperchio alzato. Lo spartito è barocco.' }, 78: { name: 'Grammofono', room: 61, at: [8.55, -5.42], turn: 142, size: [.55, .55], note: 'C’è su un disco dei Notturni di Chopin.' },
  86: { name: 'Cassaforte', main: true, room: 47, at: [5.34, -8.3], turn: 90, size: [.6, .3], note: 'Nel muro accanto al camino. Si apre con OPEN WALL SAFE.' }, 87: { name: 'Biglietto incompiuto', in: 86, as: 'nella cassaforte', room: 47, note: 'Per la signora Brown: un invito al ponte, interrotto prima dell’ora.' }, 88: { name: 'Cartella Top Secret', in: 86, as: 'nella cassaforte', room: 47, note: 'C’è scritto «Top Secret. Military plans.», ed è vuota.' },
  60: { name: 'Divano di felpa', room: 67, at: [6.5, -4.7], turn: 0, size: [2.1, .9], seat: true, note: 'Nel salotto dei Brown.' },
  // In Camden Street, at Basil's: three notes in code, each where he has thrown it.
  80: { name: 'Mucchio di rifiuti', room: 39, at: street(YARD.pile), turn: -45, size: [1.7, 1.4], note: 'Accanto al bidone di mattoni della cenere. Dentro c’è un biglietto in codice strappato.' }, 82: { name: 'Cestino', room: 38, at: [3.95, 5.02], turn: 0, size: [.36, .36], note: 'Fra il camino e gli scaffali. Dentro c’è un biglietto in codice a pezzi.' }, 84: { name: 'Camino', room: 35, at: [2.94, 3.775], turn: 0, size: [.12, 1.15], note: 'Dentro brucia un biglietto. Il gioco distrugge il biglietto se non lo si prende in tempo.' },
  // In Baker Street: the two armchairs, the lamp on the little table between them, and the disguises on their pegs. `high`: how far above the floor a thing is, there.
  23: { name: 'Poltrona di Holmes', room: 8, at: [7.5, 1.35], turn: 34, size: [.84, .84], seat: true, single: true, note: 'Rossa, accanto al camino.' }, 24: { name: 'Poltrona di Watson', room: 8, at: [4.95, 1.78], turn: -44, size: [.84, .84], seat: true, single: true, note: 'Verde. All’inizio della partita Watson è seduto qui, con il Daily Chronicle.' },
  22: { name: 'Lampada a olio', room: 8, at: [6.12, 1.62], turn: 0, size: [.3, .3], high: .73, note: 'Sul tavolino fra le due poltrone. È accesa, e si può portare via.' }, 14: { name: 'Costume da cinese', main: true, room: 9, at: [5.78, 7.52], turn: 180, size: [.5, .3], note: 'Appeso nello sgabuzzino.' }, 101: { name: 'Costume da vecchio', main: true, room: 9, at: [6.46, 7.52], turn: 180, size: [.5, .3], note: 'Appeso nello sgabuzzino.' },
  // What Holmes and the others can bring from London.
  25: { name: 'Daily Chronicle' }, 26: { name: 'Biglietto' }, 81: { name: 'Biglietto in codice strappato', in: 80, as: 'fra i rifiuti' }, 83: { name: 'Biglietto in codice a pezzi', in: 82, as: 'nel cestino' }, 85: { name: 'Biglietto che brucia', in: 84, as: 'nel camino' },
};
const TRAINS = { 54: { y: 80.15, front: -14, to: 1 }, 55: { y: 82.85, front: 26, to: -1 } }; // To London, east, from platform two.

// --- Where one can stand.
const inside = (rects, [x, y], m) => [[0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * m, Math.sin(i * Math.PI / 4) * m])].every(([a, b]) => rects.some(([x0, y0, x1, y1]) => x + a >= x0 && x + a <= x1 && y + b >= y0 && y + b <= y1)), off = ([x0, y0, x1, y1], [x, y]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
/** The ground a piece of furniture takes, in the plan it is measured in. */
export function footprint(T) { const q = Math.abs(Math.sin(T.turn * rad)) > .7, [w, d] = q ? [T.size[1], T.size[0]] : T.size; return [T.at[0] - w / 2, T.at[1] - d / 2, T.at[0] + w / 2, T.at[1] + d / 2]; }
const furniture = room => [...Object.values(THINGS).filter(t => t.room === room && t.at).map(footprint), ...[...baker, ...station].filter(f => f.room === room).map(({ at: [x, y], size: [w, d] }) => [x - w / 2, y - d / 2, x + w / 2, y + d / 2])];

const side = ([a, b], [c, d], [x, y]) => (c - a) * (y - b) - (d - b) * (x - a), crosses = (p, q, a, b) => side(p, q, a) * side(p, q, b) < 0 && side(a, b, p) * side(a, b, q) < 0;
/** If one can stand on a point, and what is wrong with it otherwise: also the wrong side of a wall, which has whoever arrives there out of sight of what the place shows. In a house the point is in its plan. */
export function obstacle(room, p) {
  const { house, floor } = all[room]; for (const f of furniture(room)) if (off(f, p) < .3) return 'furniture';
  if (house) {
    const H = HOUSES[house], F = H.floors[floor], R = F.rooms.find(r => r.id === room); if (!inside(R.rects, p, .34)) return 'wall';
    for (const [x, y, w, d] of H.chimneys) if (off([x - .25, y - .25, x + w + .25, y + d + .25], p) < .3) return 'fireplace';
    if (!floor) for (const s of H.stairs) if (off([Math.min(s.from[0], s.to[0]) - s.w / 2 * (s.from[0] === s.to[0]), Math.min(s.from[1], s.to[1]) - s.w / 2 * (s.from[1] === s.to[1]), Math.max(s.from[0], s.to[0]) + s.w / 2 * (s.from[0] === s.to[0]), Math.max(s.from[1], s.to[1]) + s.w / 2 * (s.from[1] === s.to[1])], p) < .25) return 'stairs';
    for (const d of F.doors) if (d.ids.includes(room) && Math.hypot(d.x - p[0], d.y - p[1]) < .6) return 'door'; return null;
  }
  if (areaOf(room) !== 'leatherhead') return barred(room, p); if (room === 54 || room === 55) return inside([PLATFORMS[room - 54]], p, .9) ? null : 'edge of the platform';
  for (const s of flows) if (!(s.culvert && Math.abs(p[1] - s.culvert[1]) < 1) && distance(p, s.line) < s.w / 2 + 1.7) return 'water'; if (Math.hypot((p[0] - POOL.at[0]) / POOL.r[0], (p[1] - POOL.at[1]) / POOL.r[1]) < 1.6) return 'pool';
  for (const w of WALLS) { if (distance(p, [w.a, w.b]) < .7) return 'garden wall'; if (crosses(SPOTS[room], p, w.a, w.b)) return 'the other side of a wall'; } for (const q of [...AROUND.map(a => a.rect), HEDGE.rect]) if (off(q, p) < .45) return 'house';
  const [e, w] = [SPOTS[88], SPOTS[89]], f = SPOTS[90][0]; if (off([w[0] + 1.7, e[1] - 2.2, e[0] - 1.5, e[1] + 2.2], p) === 0 || off([f - 1.4, -82, f + 1.4, -72], p) === 0) return 'bridge';
  for (const [key, H] of Object.entries(VILLAGE)) { const put = place(key); for (const [x0, y0, x1, y1] of H.floors[0].rooms.flatMap(r => r.rects)) { const q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]].map(put); if (distance(p, q) < .5) return 'house'; } } return null;
}
/** At the crossroads the eye is on the spot itself: people stand in front of it, as in the drawing. */
const AHEAD = { 50: [2.1, 6.4] }, known = new Map();
/** Eight places to stand in a room, the best first: near its middle, in the frame, nobody behind another. */
export function slots(room) {
  if (known.has(room)) return known.get(room); const f = { ...foot(room), ...(AHEAD[room] ? { at: AHEAD[room] } : {}) }, { house } = all[room], put = house ? place(house) : p => p, e = eye(room), list = [], pick = [];
  const rects = house ? HOUSES[house].floors[all[room].floor].rooms.find(r => r.id === room).rects : [[f.at[0] - 3.4, f.at[1] - 3.4, f.at[0] + 3.4, f.at[1] + 3.4]], posts = Object.values(POSTS).filter(p => p.room === room).flatMap(p => p.down ? [-.7, 0, .7].map(m => [p.down[0] + m, p.down[1]]).concat([p.at]) : [p.at]);
  for (const [x0, y0, x1, y1] of rects) for (let x = x0 + .2; x < x1; x += .2) for (let y = y0 + .2; y < y1; y += .2) {
    const p = [x, y], q = put(p); if (obstacle(room, p) || posts.some(a => Math.hypot(a[0] - x, a[1] - y) < 1)) continue; const dx = q[0] - e.at[0], dy = q[1] - e.at[1], d = Math.hypot(dx, dy), turn = ((Math.atan2(dx, dy) / rad - e.yaw + 540) % 360 + 360) % 360 - 180, a = Math.abs(turn);
    list.push({ p, q, turn, cost: Math.hypot(q[0] - f.at[0], q[1] - f.at[1]) + Math.max(0, a - 34) * .12 + Math.max(0, 2.6 - d) * 2.2 });
  }
  list.sort((a, b) => a.cost - b.cost); for (const [gap, turn, edge] of [[.95, 12, 44], [.95, 7, 44], [.75, 0, 44], [.5, 0, 180]]) for (const c of list) if (pick.length < 8 && pick.every(o => Math.hypot(o.p[0] - c.p[0], o.p[1] - c.p[1]) >= gap && Math.abs(o.turn - c.turn) >= turn) && Math.abs(c.turn) <= edge) pick.push(c);
  const out = pick.map(c => ({ at: c.q, plan: c.p, z: house ? f.z : [54, 55, 104].includes(room) ? f.z : groundAt(room, ...c.q) + .06 })); known.set(room, out); return out;
}
const facing = ([x, y], [a, b]) => Math.atan2(-(a - x), b - y) / rad, layerOf = room => all[room].house ? `${all[room].house}/${all[room].floor}/live` : 'live';

/** Everybody and everything the model shows. `before` is the last answer: who stays in a place stays put. */
export function arrange(shot, before = []) {
  const out = [], by = new Map(shot.things.map(t => [t.id, t])), old = new Map(before.map(p => [p.key, p])), held = id => shot.things.filter(t => t.holder === id && !t.hidden && THINGS[t.id]).map(t => t.id), taken = {};
  const free = (room, key, first) => { const used = taken[room] ??= new Set(), was = old.get(key); let i = was?.room === room && was.slot !== undefined && !used.has(was.slot) ? was.slot : first; const n = slots(room).length; while (used.has(i) && i < n - 1) i++; used.add(i); return i; };
  for (const t of shot.trains) if (TRAINS[t.room]) out.push({ key: `*${t.id}`, id: t.id, kind: 'train', room: t.room, name: 'Treno', at: [TRAINS[t.room].front + TRAINS[t.room].to * 12, TRAINS[t.room].y, .2], turn: 0, main: true });
  for (const c of [...shot.who].sort((a, b) => b.me - a.me || a.id - b.id)) {
    // For the rules a man who has been knocked out is a thing, with the name of a character: he lies before his gate.
    const down = by.has(c.id) && POSTS[c.id]?.room === c.room && POSTS[c.id].down; if (down) { out.push({ key: `*${c.id}`, id: c.id, kind: 'who', room: c.room, name: PEOPLE[c.id].name, badge: c.badge, at: [...down, ground(...down) + .13], turn: -90, pose: 'lie', sub: [] }); continue; }
    if (!inArea(c.room)) continue; const p = { key: `*${c.id}`, id: c.id, kind: 'who', room: c.room, name: PEOPLE[c.id]?.name ?? c.name, badge: c.badge, me: c.me, sub: held(c.id), pose: 'stand' }, train = out.find(q => q.kind === 'train' && q.id === c.parent), T = THINGS[c.parent];
    if (train) Object.assign(p, { pose: 'aboard', at: [train.at[0] + (c.me ? 0 : 3), train.at[1], 1.2], turn: 0 });
    else if (T?.seat && T.room === c.room) { const n = out.filter(q => q.on === c.parent).length, h = place(all[c.room].house), w = T.single ? 0 : T.size[0] / 4 * (n % 2 ? 1 : -1), a = T.turn * rad; Object.assign(p, { pose: 'sit', on: c.parent, at: [...h([T.at[0] + Math.cos(a) * w, T.at[1] + Math.sin(a) * w]), foot(c.room).z], turn: T.turn + HOUSES[all[c.room].house].turn }); }
    else if (POSTS[c.id]?.room === c.room) Object.assign(p, { at: [...POSTS[c.id].at, ground(...POSTS[c.id].at) + .13], turn: 0 });
    else { const i = free(c.room, p.key, c.me ? 0 : 1), s = slots(c.room)[i]; Object.assign(p, { slot: i, at: [...s.at, s.z], turn: facing(s.at, eye(c.room).at) }); }
    out.push(p);
  }
  for (const [id, T] of Object.entries(THINGS)) {
    const t = by.get(+id); if (!t || t.holder !== null && !(t.hidden && T.lair)) continue; const base = { key: `*${id}`, id: +id, kind: 'thing', name: T.name, main: Boolean(T.main), open: t.open };
    if (T.lair && t.hidden) { out.push({ ...base, room: T.room, ghost: true, at: [...T.lair, WATER + .03], turn: 30, sub: [T.in] }); continue; } if (t.hidden || t.up.length && THINGS[t.up[0]] && +id !== 47 && +id !== 72) continue;
    const room = T.room !== undefined && t.rooms.includes(T.room) ? T.room : t.rooms[0]; if (!inArea(room)) continue; const inIt = shot.things.filter(q => q.id !== +id && q.up.includes(+id) && THINGS[q.id] && ![47, 72].includes(q.id)).map(q => q.id), house = all[room].house;
    if (+id === 47 && t.up[0] === 46 || +id === 72 && t.up[0] === 71) { const h = out.find(p => p.id === t.up[0]); if (h) out.push({ ...base, room, on: h.id, at: h.at, turn: h.turn, sub: [] }); continue; }
    if (T.at && room === T.room) { const z = (house ? foot(room).z : groundAt(room, ...T.at) + .05) + (T.high ?? 0); out.push({ ...base, room, at: [...(house ? place(house)(T.at) : T.at), z], turn: T.turn + (house ? HOUSES[house].turn : 0), sub: inIt, ...(+id === 61 ? { drawer: by.get(62).open, papers: by.get(63).open && inIt.some(q => q === 64 || q === 65) } : {}), ...(+id === 89 || +id === 86 ? { papers: inIt.some(q => q === 90 || q === 87 || q === 88) } : {}) }); continue; }
    const i = free(room, base.key, 4), s = slots(room)[i]; out.push({ ...base, room, slot: i, at: [...s.at, s.z], turn: 20 * (+id % 9), sub: inIt, loose: true });
  }
  return out;
}

// --- Bodies.
const bend = (b, T) => { const d = new Body(b.out, b); d.at = q => b.at(T(q)); return d; };
/** Rings of n points one above the other: [z, rx, ry, x, y]. */
function tube(b, rows, c, n = 8, o = {}) {
  const r = rows.map(([z, rx, ry = rx, x = 0, y = 0]) => Array.from({ length: n }, (_, i) => { const a = (i + .5) * 2 * Math.PI / n; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry, z]; }));
  for (let i = 0; i + 1 < r.length; i++) for (let k = 0; k < n; k++) b.face([r[i][k], r[i][(k + 1) % n], r[i + 1][(k + 1) % n], r[i + 1][k]], c, o); b.face([...r[0]].reverse(), c, o).face(r.at(-1), c, o); return b;
}
const HATS = {
  bowler: (b, c) => { tube(b, [[1.715, .14, .155], [1.732, .14, .155]], c); tube(b, [[1.732, .1, .113], [1.8, .098, .11], [1.85, .068, .078], [1.866, .02]], c); }, top: (b, c) => { tube(b, [[1.715, .145, .16], [1.732, .145, .16]], c); tube(b, [[1.732, .1, .113], [1.94, .106, .12]], c); },
  soft: (b, c) => { tube(b, [[1.7, .17, .18], [1.72, .165, .175]], c); tube(b, [[1.72, .105, .118], [1.8, .1, .112], [1.84, .05, .09]], c); }, straw: (b, c) => { tube(b, [[1.715, .21, .22], [1.73, .205, .215]], c, 10); tube(b, [[1.73, .104, .117], [1.75, .104, .117]], '#7a4a32'); tube(b, [[1.75, .1, .113], [1.83, .094, .106]], c); },
  helmet: (b, c) => { tube(b, [[1.7, .128, .155], [1.716, .122, .148]], c); tube(b, [[1.716, .108, .124], [1.82, .102, .116], [1.91, .064, .074], [1.955, .015]], c); b.box([-.022, .1, 1.765], [.022, .128, 1.82], BRASS, { edge: false }); },
  cap: (b, c) => { tube(b, [[1.695, .1, .114], [1.76, .108, .122], [1.775, .1, .112]], c); b.face([[-.07, .1, 1.705], [.07, .1, 1.705], [.05, .185, 1.685], [-.05, .185, 1.685]], '#141216').box([-.018, .105, 1.722], [.018, .126, 1.758], BRASS, { edge: false }); },
  deerstalker: (b, c) => { tube(b, [[1.69, .104, .118], [1.77, .1, .113], [1.83, .055, .06], [1.848, .012]], c); for (const s of [1, -1]) b.face([[-.075, s * .1, 1.71], [.075, s * .1, 1.71], [.05, s * .215, 1.685], [-.05, s * .215, 1.685]], c); b.box([-.05, -.02, 1.835], [.05, .02, 1.868], c, { edge: false }); },
  skull: (b, c) => { tube(b, [[1.69, .1, .113], [1.76, .092, .105], [1.81, .04, .046]], c); b.box([-.013, -.013, 1.81], [.013, .013, 1.835], '#c22a22', { edge: false }); }, mob: (b, c) => { tube(b, [[1.69, .1, .1, 0, -.02], [1.75, .122, .126, 0, -.022], [1.81, .085, .09, 0, -.022], [1.835, .02, .02, 0, -.022]], c); }, lady: (b, c) => { tube(b, [[1.735, .16, .17], [1.75, .155, .165]], c, 10); tube(b, [[1.75, .085, .095], [1.81, .075, .085]], c); b.box([-.09, -.05, 1.75], [-.05, .05, 1.87], '#c8a24a', { edge: false }); },
};
/** Somebody, facing +y, with the feet on the ground: standing, sitting on something, or lying on the back with the head towards +y. */
export function doll(b0, L, pose = 'stand') {
  const s = L.h / 1.75, sit = pose === 'sit', skin = L.skin ?? SKIN, T = pose === 'lie' ? ([x, y, z]) => [x * s, z * s - L.h / 2, y * s + .17] : ([x, y, z]) => [x * s, (y + (L.stoop && z > .95 ? (z - .95) * .28 : 0)) * s, (z - (sit && z > .84 ? .36 : 0)) * s], b = bend(b0, T), low = sit ? .86 : L.low ?? .8;
  if (sit) { const c = L.skirt ?? L.legs, d = new Body(b0.out, b0); for (const x of L.skirt ? [0] : [-.1, .1]) { const w = L.skirt ? .21 : .075; d.box([x - w, -.1, .44], [x + w, .42, .6], c, { edge: false }).box([x - w, .29, .07], [x + w, .43, .46], c, { edge: false }); } for (const x of [-.1, .1]) d.box([x - .055, .28, 0], [x + .055, .54, .09], BLACK, { edge: false }); }
  else if (L.skirt) { tube(b, [[.03, .33, .31, 0, -.04], [.5, .255, .235, 0, -.03], [.86, .185, .165, 0, -.01], [1.02, .155, .125]], L.skirt, 10); b.box([-.11, .1, 0], [-.03, .3, .06], BLACK, { edge: false }).box([.03, .1, 0], [.11, .3, .06], BLACK, { edge: false }); }
  else for (const x of [-.1, .1]) { tube(b, [[.05, .058, .07, x], [.5, .073, .08, x], [.9, .1, .115, x * .9]], L.legs, 6); b.box([x - .055, -.09, 0], [x + .055, .18, .085], BLACK, { edge: false }); }
  tube(b, L.skirt ? [[sit ? .86 : 1, .16, .13], [1.12, .155, .128], [1.3, .2, .15], [1.42, .19, .13], [1.5, .07]] : [[low, low < .65 ? .25 : .205, low < .65 ? .205 : .155], [Math.max(low + .02, 1), .188, .145], [1.3, .23, .165], [1.42, .21, .14], [1.5, .075]], L.coat);
  if (L.belt) { tube(b, [[.985, .205, .16], [1.035, .205, .16]], L.belt); b.box([-.03, .14, .985], [.03, .162, 1.035], BRASS, { edge: false }); } else if (!L.skirt && !L.scarf) b.face([[-.065, .147, 1.43], [.065, .147, 1.43], [0, .166, 1.17]], WHITE);
  if (L.apron) { if (!sit) b.face([[-.16, .262, .3], [.16, .262, .3], [.11, .175, 1.02], [-.11, .175, 1.02]], L.apron); b.face([[-.08, .16, 1.02], [.08, .16, 1.02], [.07, .165, 1.33], [-.07, .165, 1.33]], L.apron); }
  for (const x of [-1, 1]) { tube(b, [[.87, .045, .05, x * .29, .07], [1.12, .055, .06, x * .28, .01], [1.4, .068, .068, x * .225]], L.coat, 6); tube(b, [[.76, .028, .038, x * .29, .085], [.87, .04, .044, x * .29, .075]], skin, 6); }
  if (L.cape) tube(b, [[1, .325, .235], [1.3, .285, .205], [1.45, .165, .125], [1.5, .08]], L.cape); if (L.scarf) tube(b, [[1.46, .092, .092], [1.535, .078, .084]], L.scarf); tube(b, [[1.47, .055], [1.56, .055]], skin, 6);
  tube(b, [[1.505, .045, .055, 0, .02], [1.555, .076, .088, 0, .018], [1.65, .086, .101, 0, .01], [1.72, .078, .092], [1.77, .042, .05]], skin); tube(b, [[1.565, .082, .072, 0, -.034], [1.66, .095, .096, 0, -.017], [1.742, .086, .094, 0, -.004], [1.79, .042, .05]], L.hair); b.box([-.012, .1, 1.61], [.012, .13, 1.648], skin, { edge: false }); if (L.skirt && !['mob', 'skull'].includes(L.hat)) tube(b, [[1.64, .02, .02, 0, -.12], [1.68, .05, .045, 0, -.125], [1.73, .02, .02, 0, -.115]], L.hair, 6);
  for (const x of [-.03, .03]) b.box([x - .009, .099, 1.655], [x + .009, .108, 1.673], '#241d1c', { edge: false }); if (L.beard) tube(b, [[1.47, .03, .03, 0, .085], [1.53, .072, .058, 0, .055], [1.6, .086, .054, 0, .045]], L.beard); if (L.lip ?? L.beard) b.box([-.042, .095, 1.588], [.042, .119, 1.606], L.lip ?? L.beard, { edge: false });
  if (L.hat && pose !== 'lie') HATS[L.hat](b, L.hatc); return b;
}

const sofa = (b, c, w) => { const d = c.map(q => q), h = w / 2; for (const x of [-h + .1, h - .1]) for (const y of [-.36, .36]) b.box([x - .04, y - .04, 0], [x + .04, y + .04, .14], '#3a2519', { edge: false }); b.box([-h, -.44, .13], [h, .42, .34], d[0]).box([-h + .19, -.22, .34], [-.01, .44, .47], d[1]).box([.01, -.22, .34], [h - .19, .44, .47], d[1]).box([-h, -.45, .34], [h, -.22, .95], d[0]).box([-h, -.22, .34], [-h + .19, .42, .64], d[0]).box([h - .19, -.22, .34], [h, .42, .64], d[0]); };
const stain = (b, x, y, z, r) => b.face(Array.from({ length: 9 }, (_, i) => { const a = i * 2 * Math.PI / 9, k = r * (.7 + .3 * Math.sin(i * 2.3)); return [x + Math.cos(a) * k, y + Math.sin(a) * k * .8, z]; }), BLOOD);
const paper = (b, x, y, z, w = .3, d = .4) => b.box([x - w / 2, y - d / 2, z], [x + w / 2, y + d / 2, z + .012], WHITE);
/** The gun tied to its rock, larger than life or nobody would see it. */
function gun(b, o = {}) {
  tube(b, [[0, .24, .2, -.55], [.14, .34, .28, -.55], [.3, .28, .22, -.55], [.38, .1, .1, -.55]], '#8a8580', 7, o); const box = (p, q, c) => b.box(p, q, c, { edge: !o.kind, ...o });
  box([-.28, -.018, .1], [.02, .018, .135], '#b59a6a'); box([.02, -.05, .06], [.3, .05, .2], '#3b3d45'); box([.3, -.028, .12], [.72, .028, .18], '#4c4f59'); box([.1, -.065, .07], [.24, .065, .19], '#5a5d68'); b.face([[.02, -.045, .1], [.02, .045, .1], [-.14, .045, -.0], [-.14, -.045, -.0]], '#6b4022', o).face([[.12, -.045, .06], [.12, .045, .06], [-.04, .045, -.0], [-.04, -.045, -.0]], '#6b4022', o); for (const s of [-.045, .045]) b.face([[.02, s, .16], [.12, s, .06], [-.04, s, 0], [-.14, s, 0]], '#6b4022', o);
}
const BUILD = {
  46(b) { doll(b, { h: 1.63, coat: '#5b4a78', skirt: '#5b4a78', hair: '#6b5a4c', skin: '#d9c3ae' }, 'lie'); stain(b, .16, .82, .012, .26); b.box([-.05, .64, .262], [.005, .74, .275], BLOOD, { edge: false }); },
  47(b, p) { if (p.on) tube(b, [[.27, .02, .02, .08, .1], [.31, .07, .06, .08, .1], [.37, .02, .02, .08, .1]], WHITE, 5); else tube(b, [[0, .04], [.07, .1], [.15, .03]], WHITE, 5); },
  72(b, p) { if (!p.on) return; const lie = bend(b, ([x, y, z]) => [y, .13 - x, z + .44]); doll(lie, { h: 1.68, coat: '#a893b4', skirt: '#a893b4', hair: '#dcae3f', skin: '#d9c3ae' }, 'lie'); tube(lie, [[.26, .07, .09, 0, .69], [.29, .075, .1, 0, .69]], BLOOD, 7); },
  71(b) { sofa(b, ['#4a5a3c', '#5a6b48'], 2); stain(b, .62, .2, .478, .2); b.face([[.45, -.212, .5], [.85, -.212, .52], [.8, -.212, .8], [.55, -.212, .74]], BLOOD); }, 60(b) { sofa(b, ['#7c3a4c', '#94485c'], 2.1); },
  67(b) { b.box([-.45, -.3, 0], [.25, .3, .06], '#cfc4b0', { edge: false }); for (const [x, y, z, r, c] of [[-.15, .02, .04, .36, '#2f6b5c'], [.22, .08, .05, .3, '#e4d9c4'], [.02, -.12, .1, .24, '#357563']]) tube(b, [[z, r, r * .8, x, y], [z + .1, r * .8, r * .6, x + .03, y], [z + .15, r * .3, r * .3, x + .05, y]], c, 7); stain(b, -.13, .03, .197, .1); stain(b, .27, .08, .207, .08); stain(b, .4, -.28, .012, .16); },
  66(b, p) { const s = p.open ? bend(b, ([x, y, z]) => { const a = 68 * rad, u = x + .65, v = y + .17; return [-.65 + u * Math.cos(a) - v * Math.sin(a), -.17 + u * Math.sin(a) + v * Math.cos(a), z]; }) : b, r = [.3, .62, .81, .44, .93, .55, .7]; s.box([-.65, -.17, 0], [.65, -.13, 2.1], '#5a3a22').box([-.65, -.17, 0], [-.6, .17, 2.1], '#6b4a30').box([.6, -.17, 0], [.65, .17, 2.1], '#6b4a30'); for (let i = 0; i < 6; i++) { const z = .02 + i * .405; s.box([-.6, -.13, z], [.6, .16, z + .035], '#6b4a30'); if (i < 5) for (let k = 0; k < 13; k++) { const x = -.59 + k * .0905, h = .24 + .09 * r[(k + i * 3) % 7]; s.box([x, -.1, z + .035], [x + .082, .1, z + .035 + h], ['#7a2f28', '#2f4a3c', '#3a3f63', '#8a6a34', '#5a3a4a'][(k * 3 + i) % 5], { edge: false }); } } },
  61(b, p) { for (const x of [-.83, .43]) b.box([x, -.38, 0], [x + .4, .38, .7], '#5a3a22'); b.box([-.43, .3, .3], [.43, .34, .7], '#5a3a22').box([-.88, -.44, .7], [.88, .44, .76], '#6f4a2c').box([-.3, -.3, .76], [.3, .12, .768], '#3f6b52', { edge: false }); const o = p.drawer ? .34 : .02; b.box([-.38, -.42 - o, .57], [.38, -.4 - o, .69], '#7d5634'); if (p.drawer) { b.box([-.35, -.4 - o, .57], [.35, -.38, .59], '#a5825a', { edge: false }).box([-.36, -.4 - o, .57], [-.34, -.38, .68], '#7d5634', { edge: false }).box([.34, -.4 - o, .57], [.36, -.38, .68], '#7d5634', { edge: false }); if (p.papers) paper(b, 0, -.57, .6, .28, .2); } b.box([-.04, -.435 - o, .62], [.04, -.42 - o, .64], BRASS, { edge: false }); },
  89(b, p) { b.box([-.27, -.13, 1.1], [.27, -.02, 1.6], '#3f434b').box([-.31, -.13, 1.06], [.31, -.09, 1.64], '#8a8478'); const d = p.open ? bend(b, ([x, y, z]) => { const a = 100 * rad, u = x + .25; return [-.25 + u * Math.cos(a) - (y + .02) * Math.sin(a), -.02 + u * Math.sin(a) + (y + .02) * Math.cos(a), z]; }) : b; if (p.open) { b.box([-.23, -.02, 1.14], [.23, -.012, 1.56], '#17171c', { edge: false }); if (p.papers) b.box([-.12, -.012, 1.14], [.12, .02, 1.24], WHITE, { edge: false }); } d.box([-.25, -.02, 1.12], [.25, .03, 1.58], '#565b66').box([.08, .03, 1.32], [.18, .06, 1.38], BRASS, { edge: false }).box([-.06, .03, 1.4], [0, .045, 1.46], BRASS, { edge: false }); },
  76(b) { for (const y of [-1, .98]) for (const x of [-.68, .64]) b.box([x, y, 0], [x + .04, y + .04, y < 0 ? 1.25 : .85], '#2a222b', { edge: false }); for (const [y, h] of [[-1, 1.2], [.98, .8]]) b.box([-.68, y, h - .04], [.68, y + .04, h], '#2a222b').box([-.68, y, h - .4], [.68, y + .04, h - .37], '#2a222b', { edge: false }); b.box([-.66, -.98, .28], [.66, .98, .55], '#d9a03a').box([-.5, -.93, .55], [.5, -.5, .67], WHITE); b.face([[-.67, -.2, .57], [.67, .1, .57], [.67, .97, .57], [-.67, .97, .57]], '#7f6bb0').box([-.69, .1, .3], [-.665, .97, .57], '#7f6bb0', { edge: false }).box([.665, .3, .3], [.69, .97, .57], '#7f6bb0', { edge: false }); tube(b, [[.57, .34, .26, .15, -.1], [.68, .22, .16, .1, -.08], [.72, .06, .06, .1, -.1]], WHITE, 7); },
  // A grand, with its lid up; the keys are on the side of -y, as in the drawing of the room.
  77(b) { const c = '#2a222b', o = [[-.75, -.75], [.75, -.75], [.75, -.4], [.6, 0], [.12, .28], [.02, .76], [-.35, .95], [-.75, .8]], up = ([x, y], k = 0) => [-.75 + (x + .75) * .77 - k * .64, y, .95 + (x + .75) * .64 + k * .77];
    for (const [x, y] of [[-.62, -.7], [.62, -.7], [-.42, .72]]) tube(b, [[0, .05, .05, x, y], [.62, .075, .075, x, y]], c, 6); o.forEach((q, i) => { const n = o[(i + 1) % o.length]; b.face([[...q, .62], [...n, .62], [...n, .93], [...q, .93]], c); }); b.face(o.map(q => [...q, .93]), '#b98a4a').box([-.75, -.95, .62], [.75, -.75, .72], c).box([-.66, -.94, .72], [.66, -.78, .735], WHITE, { edge: false }); for (let i = 0; i < 18; i++) if (i % 7 !== 2 && i % 7 !== 6) b.box([-.62 + i * .069, -.86, .735], [-.59 + i * .069, -.78, .752], BLACK, { edge: false });
    b.face(o.map(q => up(q, .02)), c).face(o.map(q => up(q)).reverse(), c).box([.5, -.35, .93], [.53, -.32, 1.62], c, { edge: false }).face([[-.22, -.72, .95], [.22, -.72, .95], [.22, -.66, 1.22], [-.22, -.66, 1.22]], WHITE); tube(b, [[0, .16, .16, .18, -1.26], [.05, .05, .05, .18, -1.26], [.42, .05, .05, .18, -1.26], [.44, .19, .19, .18, -1.26], [.5, .19, .19, .18, -1.26]], '#a02c3c'); },
  78(b) { for (const x of [-.22, .18]) for (const y of [-.22, .18]) b.box([x, y, 0], [x + .04, y + .04, .68], '#5a3a22', { edge: false }); b.box([-.27, -.27, .68], [.27, .27, .72], '#6f4a2c').box([-.2, -.2, .72], [.2, .2, .87], '#7d5634'); tube(b, [[.87, .17], [.885, .17]], BLACK, 12); b.box([-.02, -.2, .87], [.02, -.16, 1.02], BRASS, { edge: false }); const h = bend(b, ([x, y, z]) => [x, -.18 + (z - 1) * .85 + y * .7, 1 + (z - 1) * .75 - y * .7]); tube(h, [[1, .025], [1.25, .05], [1.45, .12], [1.58, .26]], BRASS, 10); },
  92(b, p) { const o = p.ghost ? { kind: 'ghost' } : {}; if (p.ghost) { const ring = k => Array.from({ length: 24 }, (_, i) => [Math.cos(i * Math.PI / 12) * k, Math.sin(i * Math.PI / 12) * k, 0]), a = ring(1.3), c = ring(1.12); for (let i = 0; i < 24; i++) b.face([a[i], a[(i + 1) % 24], c[(i + 1) % 24], c[i]], '#ffd23c', { kind: 'lit' }); } gun(b, o); },
  93(b) { tube(b, [[0, .24, .2], [.14, .34, .28], [.3, .28, .22], [.38, .1]], '#8a8580', 7); }, 22(b) { tube(b, [[0, .1], [.03, .1], [.06, .04], [.14, .1], [.22, .1], [.25, .04]], BRASS); tube(b, [[.25, .05], [.32, .075], [.52, .045]], '#ffe6a0', 8, { kind: 'lit' }); },
  25(b) { b.box([-.22, -.3, 0], [.22, .3, .03], WHITE).box([-.18, .16, .03], [.18, .24, .034], '#3a3640', { edge: false }); }, 88(b) { b.box([-.2, -.27, 0], [.2, .27, .04], '#b58a4c').box([-.12, .02, .04], [.12, .14, .045], '#a8261f', { edge: false }); },
};
BUILD[86] = BUILD[89];
BUILD[80] = b => { tube(b, [[0, .85, .7], [.24, .62, .5], [.44, .34, .3], [.52, .08]], '#7b705f', 11); for (const [x, y, c] of [[-.4, .15, '#c9b48a'], [.34, .22, '#5f7f4a'], [.12, -.3, '#b8452e'], [-.18, .34, '#e6dcc0'], [.42, -.1, '#3f6a66']]) b.box([x - .09, y - .07, .3], [x + .09, y + .07, .38], c); };
BUILD[82] = b => { tube(b, [[0, .12], [.3, .17]], '#b98a52', 12); paper(b, .02, .02, .3, .16, .12); };
BUILD[84] = b => { b.box([-.06, -.55, 0], [.02, -.32, 1.02], '#2a222b').box([-.06, .32, 0], [.02, .55, 1.02], '#2a222b').box([-.06, -.62, 1.02], [.16, .62, 1.08], '#2a222b').box([-.06, -.32, .8], [.02, .32, 1.02], '#3f7f93'); b.box([-.05, -.24, .12], [.06, .24, .2], IRON_, { edge: false }); tube(b, [[.2, .06, .16], [.32, .05, .12, 0, .02], [.5, .012]], '#f6a52e', 6, { kind: 'lit' }); };
/** An armchair with its wings, facing +y. */
const armchair = (b, c) => { const d = shade(c, .14, '#ffffff'); for (const x of [-.36, .3]) for (const y of [-.36, .3]) b.box([x, y, 0], [x + .06, y + .06, .16], '#3a2519', { edge: false }); b.box([-.42, -.4, .14], [.42, .4, .32], c).box([-.27, -.22, .32], [.27, .42, .46], d).box([-.42, -.42, .32], [.42, -.2, 1.12], c).box([-.28, -.2, .46], [.28, -.15, 1.06], d); for (const x of [-.42, .27]) b.box([x, -.2, .32], [x + .15, .4, .62], c).box([x, -.2, .62], [x + .15, .02, 1.02], c); };
BUILD[23] = b => armchair(b, '#7a2030'); BUILD[24] = b => armchair(b, '#2f5a3c');
for (const id of [14, 101]) BUILD[id] = (b, p) => { const c = id === 14 ? '#2f5fa8' : '#7c6040'; if (!p.loose) { tube(b, [[.5, .25, .09], [.95, .19, .08], [1.42, .24, .1], [1.55, .05, .05]], c, 8); tube(b, [[1.62, .14], [1.65, .13], [1.73, .1], [1.77, .03]], id === 14 ? BLACK : '#4a4038'); return; } tube(b, [[0, .34, .24], [.12, .32, .22], [.2, .12, .1]], c, 8); tube(b, [[.17, .14], [.2, .13], [.28, .1], [.32, .03]], id === 14 ? BLACK : '#4a4038'); };
for (const id of [26, 64, 65, 81, 83, 85, 87, 90]) BUILD[id] = b => { if (id === 64) b.box([-.14, -.1, 0], [.14, .1, .04], '#7a2f28'); else paper(b, 0, 0, .02); };

/** An engine and three carriages in teak, as in locations/trains.md: three doors a side are enough here. */
function train(out, p) {
  const { y, front, to } = TRAINS[p.room], b = new Body(out, { layer: 'live', who: p.key, put: ([a, c]) => [front + to * a, y + to * c], z: .2 }), wheel = (x, r, c = '#3a2c28') => { for (const s of [-.78, .7]) { const q = k => Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * Math.PI / 6) * r, s + k, r + Math.sin(i * Math.PI / 6) * r]), [m, n] = [q(0), q(.08)]; b.face(m, c).face(n, c); for (let i = 0; i < 12; i++) b.face([m[i], m[(i + 1) % 12], n[(i + 1) % 12], n[i]], c); } }, G = '#3f6b45';
  const round = (x0, x1, r, z, c) => { const q = x => Array.from({ length: 12 }, (_, i) => [x, Math.cos(i * Math.PI / 6) * r, z + Math.sin(i * Math.PI / 6) * r]), [m, n] = [q(x0), q(x1)]; b.face(m, c).face(n, c); for (let i = 0; i < 12; i++) b.face([m[i], m[(i + 1) % 12], n[(i + 1) % 12], n[i]], c); };
  b.box([0, -1.15, .95], [8, 1.15, 1.2], '#7a2f28').box([-.1, -1.2, .8], [.1, 1.2, 1.15], '#a8261f'); round(.5, 5.6, .72, 2, G); round(.35, .55, .74, 2, '#26232a'); for (const x of [1.9, 3.4, 5]) round(x, x + .06, .735, 2, BRASS); tube(b, [[2.6, .2, .2, 1], [3.4, .18, .18, 1], [3.42, .26, .26, 1], [3.55, .24, .24, 1]], '#26232a'); tube(b, [[2.6, .3, .3, 3.3], [2.95, .3, .3, 3.3], [3.15, .08, .08, 3.3]], BRASS);
  b.box([5.6, -1.2, 1.2], [5.7, 1.2, 3.1], G).box([5.6, -1.2, 1.2], [7.4, -1.12, 2.2], G).box([5.6, 1.12, 1.2], [7.4, 1.2, 2.2], G).box([5.5, -1.25, 3.1], [7.6, 1.25, 3.18], '#26232a'); for (const s of [-1.16, 1.12]) b.box([7.3, s, 2.2], [7.36, s + .04, 3.1], G, { edge: false }); wheel(1, .5); wheel(2.6, .82, G); wheel(4.4, .82, G); wheel(6.6, .5); b.box([8.3, -1.1, .9], [11.4, 1.1, 2.2], G).box([8.6, -.8, 2.2], [11.1, .8, 2.4], '#1b191d', { edge: false }); wheel(9, .5); wheel(10.7, .5);
  for (let k = 0; k < 3; k++) { const x = 11.9 + k * 9.4, L = 8.9; b.box([x, -1.3, .92], [x + L, 1.3, 1.12], '#6e3a2a').box([x, -1.31, 1.12], [x + L, 1.31, 3.02], '#9c5526'); b.face([[x, -1.38, 3.02], [x + L, -1.38, 3.02], [x + L, 0, 3.42], [x, 0, 3.42]], '#cfc8b8').face([[x, 1.38, 3.02], [x + L, 1.38, 3.02], [x + L, 0, 3.42], [x, 0, 3.42]], '#cfc8b8'); for (const e of [x, x + L]) b.face([[e, -1.38, 3.02], [e, 1.38, 3.02], [e, 0, 3.42]], '#9c5526'); wheel(x + 1.5, .5); wheel(x + L - 1.5, .5);
    for (const s of [-1.32, 1.32]) for (let d = 0; d < 4; d++) { const u = x + .35 + d * 2.12, w = (a, c, z0, z1, q, o) => b.face([[a, s, z0], [c, s, z0], [c, s, z1], [a, s, z1]], q, o); w(u, u + 1.95, 2.05, 2.75, '#5f6d70', { kind: 'lit' }); for (const m of [.62, 1.27]) w(u + m, u + m + .06, 2.05, 2.75, '#e0b365'); const v = s * 1.004; for (const m of [.62, 1.3]) b.line([u + m, v, 1.14], [u + m, v, 2.98]); } }
}

/** The bodies of what is arranged, as solids() makes the rest. */
export function bodies(placed) {
  const out = { faces: [], lines: [] };
  for (const p of placed) {
    if (p.kind === 'train') { train(out, p); continue; } if (p.pose === 'aboard') continue; const a = p.turn * rad, c = Math.cos(a), s = Math.sin(a), [x, y, z] = p.at, b = new Body(out, { layer: layerOf(p.room), who: p.key, put: ([u, v]) => [x + u * c - v * s, y + u * s + v * c], z });
    if (p.kind === 'who') { doll(b, PEOPLE[p.id] ?? PEOPLE[31], p.pose); if (p.me && p.pose === 'stand') { const ring = k => Array.from({ length: 24 }, (_, i) => [Math.cos(i * Math.PI / 12) * k, Math.sin(i * Math.PI / 12) * k, .045]), m = ring(.56), n = ring(.46); for (let i = 0; i < 24; i++) b.face([m[i], m[(i + 1) % 24], n[(i + 1) % 24], n[i]], '#ffd23c', { kind: 'lit' }); } }
    else BUILD[p.id]?.(b, { ...p, drawer: p.drawer ?? false, papers: p.papers ?? false });
  }
  return out;
}
