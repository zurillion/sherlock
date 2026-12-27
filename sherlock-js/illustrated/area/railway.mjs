// What the three underground stations of London have in common, in metres: a cutting between two walls of
// brick, platforms below the street, a roof of iron and glass from wall to wall. In every plan the rails
// run along y. A station is a list of data, RAILWAY; here are its grounds, where one can stand, and its
// solids for the model. art/railway.mjs draws the pictures from the same list.
import { shade } from './town-solids.mjs';

/** From the platform down to the top of the rails, and to the stones they lie on. */
export const RAIL = -.62, BED = -.8, THICK = .9;
/** The two lines of a pair of tracks: how far from the edge of the platform their middle is. */
export const LINE = 1.55;
/** Where a stair has its foot and its head: `up` is the side it climbs to. */
export const climbs = ({ rect: [, y0, , y1], up }) => up === 'N' ? [y0, y1] : [y1, y0];
/** The lengths of railing of a bridge on one of its sides: none where the head of a stair is. */
export function railed({ stairs = [] }, { rect: [a, , c] }, y) { let l = [[a, c]]; for (const s of stairs) if (Math.abs(climbs(s)[1] - y) < .05) l = l.flatMap(([u, v]) => [[u, s.rect[0]], [s.rect[2], v]].map(([p, q]) => [Math.max(u, p), Math.min(v, q)]).filter(([p, q]) => q - p > .05)); return l; }
/** The outline of the roof from wall to wall, over the platforms: t from 0 to 1. */
export function curve({ x: [x0, x1], z, roof: { kind, spring, rise } }, t) {
  if (kind === 'bow') { const u = 2 * t - 1; return [x0 + (x1 - x0) * t, z + spring + rise * (1 - u * u)]; }
  const a = Math.PI * t; return [(x0 + x1) / 2 - (x1 - x0) / 2 * Math.cos(a), z + spring + rise * Math.sin(a)];
}
export const bays = ({ y: [y0, y1], roof: { bay } }) => { const n = Math.round((y1 - y0) / bay); return Array.from({ length: n + 1 }, (_, i) => y0 + (y1 - y0) * i / n); };

/** `head`: how far from the wall at the south end the rails stop, where a line ends; there the platforms are joined. */
export function grounds({ y: [y0, y1], z, decks, beds, tail = 40, ends = {}, head = 0 }) {
  const south = ends.S?.kind === 'open', n = south ? 0 : tail, m = south ? tail : 0; // The rails go on in the cutting where the station is open.
  return [...beds.map(([a, b]) => ({ kind: 'cinders', rect: [a - .01, y0 - m + head, b + .01, y1 + n], z: z + BED, who: 'binari', run: 'y', color: '#6b6054', rail: true })), ...[...decks, ...head ? beds.map(([a, b]) => ({ x: [a, b], end: y0 + head })) : []].map(d => ({ kind: 'flags', rect: [d.x[0], y0, d.x[1], d.end ?? y1], z, who: 'marciapiedi dei treni', run: 'y', color: '#b9ab8c', rail: true }))];
}
/** Why one cannot stand on a point of the station. */
export function shut(R, [x, y]) {
  const { x: [x0, x1], y: [y0, y1], decks, stairs = [], head = 0 } = R; if (x < x0 || x > x1 || y < y0 || y > y1) return 'wall'; if (y < y0 + head - .6 && x > x0 + .25 && x < x1 - .25) return y < y0 + .3 ? 'wall' : null; const d = decks.find(d => x > d.x[0] && x < d.x[1]); if (!d) return 'tracks'; if (x < d.x[0] + (d.x[0] === x0 ? .25 : .55) || x > d.x[1] - (d.x[1] === x1 ? .25 : .55)) return d.x[0] === x0 && x < x0 + .25 || d.x[1] === x1 && x > x1 - .25 ? 'wall' : 'edge';
  return stairs.some(({ rect: [a, b, c, e] }) => x > a - .2 && x < c + .2 && y > b - .2 && y < e + .2) ? 'stair' : null;
}

/** The station made solid. `key`: the house whose upper layers go away with the roofs. */
export function solids(on, R, key) {
  const { x: [x0, x1], y: [y0, y1], z, decks, beds, roof, stairs = [], bridges = [], gates = [], brick = '#b08a56', iron = '#2c3a36', wall = roof.spring, ends = {}, step = roof.bay, tail = 24, head = 0 } = R, W = on('wall', 'muri della trincea'), top = z + wall, low = shade(brick, .3), P = on('rail', 'stazione');
  for (const [a, b, side] of [[x0 - THICK, x0, 'W'], [x1, x1 + THICK, 'E']]) { const q = gates.filter(g => g.side === side), cut = [y0, ...q.flatMap(g => [g.y - g.w / 2, g.y + g.w / 2]), y1]; for (let i = 0; i < cut.length; i += 2) W.box([a, cut[i], z - 1.2], [b, cut[i + 1], top], brick); for (const g of q) { W.box([a, g.y - g.w / 2, z - 1.2], [b, g.y + g.w / 2, g.z], brick); if (g.z + g.h < top) W.box([a, g.y - g.w / 2, g.z + g.h], [b, g.y + g.w / 2, top], brick); } W.box([a - .05, y0, top], [b + .05, y1, top + .25], '#d6c69c', { edge: false }); } for (const [e, p, q] of [['N', y1, y1 + tail], ['S', y0 - tail, y0]]) if (tail && ends[e]?.kind === 'open') { for (const [a, b] of [[x0 - THICK, x0], [x1, x1 + THICK]]) W.box([a, p, z - 1.2], [b, q, .5], brick); W.box([x0, p, z - 1.2], [x1, q, z + BED], '#6b6054', { edge: false }); }
  for (let y = y0 + step / 2; y < y1; y += step) for (const [x, e] of [[x0, .02], [x1, -.02]]) { if (gates.some(g => (g.side === 'W') === (x === x0) && Math.abs(g.y - y) < step / 2 + g.w / 2)) continue; const w = step * .32, h = wall * .42, q = [[-w, 0], [w, 0], ...Array.from({ length: 9 }, (_, i) => { const a = i * Math.PI / 8; return [Math.cos(a) * w, h + Math.sin(a) * w]; })].map(([u, v]) => [x + e, y + u, z + v]); W.face(q, low).loop(...q); }
  for (const d of [...decks, ...head ? beds.map(([a, b]) => ({ x: [a, b], end: y0 + head - .4 })) : []]) P.box([d.x[0], y0, z - 1.2], [d.x[1], d.end ?? y1, z], { w: '#8a7452', e: '#8a7452', s: '#8a7452', n: '#8a7452', top: '#b9ab8c' }); for (const d of decks) for (const x of d.x) if (x > x0 && x < x1) P.face([[x - (x === d.x[1] ? .4 : 0), y0, z + .06], [x + (x === d.x[0] ? .4 : 0), y0, z + .06], [x + (x === d.x[0] ? .4 : 0), y1, z + .06], [x - (x === d.x[1] ? .4 : 0), y1, z + .06]], '#efe6cc');
  for (const [a, b] of beds) for (const c of [a + LINE, b - LINE]) { for (const e of [-.72, .72]) P.box([c + e - .04, y0 + head - (ends.S?.kind === 'open' ? tail : 0), z + BED], [c + e + .04, y1 + (ends.N?.kind === 'open' ? tail : 0), z + RAIL], '#cfcabc', { edge: false }); for (let y = y0 + head + .4; y < y1; y += 1.6) P.box([c - 1.3, y, z + BED], [c + 1.3, y + .26, z + BED + .1], '#46372b', { edge: false }); }
  for (const s of stairs) { const [y, h] = climbs(s), [a, , c] = s.rect, n = 26, H = s.high; for (let i = 0; i < n; i++) { const u = y + (h - y) * i / n, v = y + (h - y) * (i + 1) / n; P.box([a, Math.min(u, v), z], [c, Math.max(u, v), z + H * (i + 1) / n], '#c9b48a', { edge: i % 4 === 0 }); } for (const x of [a, c]) P.line([x, y, z + .95], [x, h, z + H + .95]); }
  for (const b of bridges) { const [a, b0, c, b1] = b.rect; P.box([a, b0, b.z - .35], [c, b1, b.z], iron); for (const y of [b0, b1]) for (const [u, v] of railed(R, b, y)) { for (let x = u; x < v - .4; x += 1.05) P.line([x, y, b.z], [Math.min(v, x + 1.05), y, b.z + 1.15]).line([Math.min(v, x + 1.05), y, b.z], [x, y, b.z + 1.15]); P.box([u, y - .04, b.z + 1.1], [v, y + .04, b.z + 1.22], iron, { edge: false }); } }
  // The ends: a wall under the curve of the roof, with the mouths of the tunnels, or open to the sky.
  const N = 28, arch = Array.from({ length: N + 1 }, (_, i) => curve(R, i / N)); for (const [side, y] of [['S', y0], ['N', y1]]) { const e = ends[side] ?? {}; if (e.kind === 'head') { terminus(on, R, y, arch); continue; } if (e.kind !== 'open') { P.face([[x0, y, z + BED], [x1, y, z + BED], ...[...arch].reverse().map(([x, h]) => [x, y, h])], brick); for (const [a, b] of beds) { const c = (a + b) / 2, r = Math.min(3.7, (b - a) / 2 + .1), o = side === 'S' ? .02 : -.02; const q = [[c - r, z + BED], [c + r, z + BED], ...Array.from({ length: 13 }, (_, i) => { const t = i * Math.PI / 12; return [c + Math.cos(t) * r, z + .5 + Math.sin(t) * 3]; })].map(([x, h]) => [x, y + o, h]); P.face(q, '#17120f').loop(...q); } } }
  // The roof: ribs, and glass between them. It goes away with the roofs of the houses.
  const G = on(`${key}/9`, 'tetto di vetro'), list = bays(R); for (const y of list) { for (let i = 0; i < N; i++) { const [p, q] = [arch[i], arch[i + 1]]; G.face([[p[0], y, p[1]], [q[0], y, q[1]], [q[0], y, q[1] - .4], [p[0], y, p[1] - .4]], iron); } if (roof.kind === 'bow') G.box([x0, y - .05, z + roof.spring - .1], [x1, y + .05, z + roof.spring + .1], iron, { edge: false }); }
  for (let j = 0; j + 1 < list.length; j++) for (let i = 0; i < N; i++) { const [p, q] = [arch[i], arch[i + 1]], t = (i + .5) / N, glazed = roof.strips ? j % 2 === 0 && t > .08 && t < .92 : t > roof.glass[0] && t < roof.glass[1]; G.face([[p[0], list[j], p[1]], [p[0], list[j + 1], p[1]], [q[0], list[j + 1], q[1]], [q[0], list[j], q[1]]], glazed ? '#8fa3a4' : '#6d5a44', glazed ? { kind: 'glass' } : {}); if (i % 4 === 0) G.line([p[0], list[j], p[1]], [p[0], list[j + 1], p[1]]); }
}

/** The wall where a line ends: brick up to the vault, a lunette of glass, a row of arches to the street; and before it the buffers. */
function terminus(on, { x: [x0, x1], z, beds, brick = '#b08a56', head = 0, roof }, y, arch) {
  const b = on('rail', 'testata della stazione'), c = (x0 + x1) / 2, N = 24, S = 7.2, R = 13, H = 11.4, at = (x, h, e = 0) => [x, y + e, z + h], lune = Array.from({ length: N + 1 }, (_, i) => { const a = Math.PI * (1 - i / N); return [c + Math.cos(a) * R, S + Math.sin(a) * H]; }), under = x => { const u = Math.min(1, Math.abs(x - c) / ((x1 - x0) / 2)); return roof.spring + roof.rise * Math.sqrt(1 - u * u); };
  b.box([x0, y - .5, z - 1.2], [x1, y, z + S], brick); const side = Array.from({ length: 8 }, (_, i) => i / 8 * (c - R - x0)), col = [...side.map(u => x0 + u), ...lune.map(p => p[0]), ...[...side].reverse().map(u => x1 - u)], low = [...side.map(() => S), ...lune.map(p => p[1]), ...side.map(() => S)]; for (let i = 0; i + 1 < col.length; i++) for (const e of [0, -.5]) b.face([at(col[i], low[i], e), at(col[i + 1], low[i + 1], e), at(col[i + 1], Math.max(low[i + 1], under(col[i + 1])), e), at(col[i], Math.max(low[i], under(col[i])), e)], brick);
  b.face(lune.map(([x, h]) => at(x, h, -.25)), '#8fa3a4', { kind: 'lit' }); for (const e of [0, -.5]) b.loop(...lune.map(([x, h]) => at(x, h, e))); for (let i = 1; i < N; i++) if (i % 2 === 0) b.line(at(lune[i][0], S, -.24), at(...lune[i], -.24)); for (const h of [10, 13, 16]) { const w = R * Math.sqrt(1 - ((h - S) / H) ** 2); b.line(at(c - w, h, -.24), at(c + w, h, -.24)); }
  for (let x = c - 14; x < c + 14; x += 4) { const q = [[x + .5, 0], [x + 3.5, 0], ...Array.from({ length: 9 }, (_, i) => [x + 2 + Math.cos(i * Math.PI / 8) * 1.5, 3 + Math.sin(i * Math.PI / 8) * 1.3])]; for (const e of [.02, -.52]) b.face(q.map(([u, h]) => at(u, h, e)), '#4b3a2c').loop(...q.map(([u, h]) => at(u, h, e))); }
  for (const [p, q] of beds) for (const m of [p + LINE, q - LINE]) { for (const s of [-.86, .86]) b.box([m + s - .12, y + head, z + BED], [m + s + .12, y + head + .3, z + .88], '#6a4a2c'); b.box([m - 1.3, y + head + .3, z + .2], [m + 1.3, y + head + .55, z + .65], '#b33a2c'); }
}
