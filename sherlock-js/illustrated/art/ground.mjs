// The country round Leatherhead from the eye down to the horizon, before anything stands on it:
// the sky with its sun or moon, the Downs, the fields, grass, water, paths, beds and shadows.
import { AROUND, HEDGE, HOUSES, PATHS, PAVEMENTS, POOL, ROADS, SPOTS, WALLS, WATER, distance, ground, place, trail } from '../area/leatherhead.mjs';
import { BEDS, plants } from '../area/garden.mjs';
import { INK, box2, dark, dice, mix, pale, ring, veiled } from './kit.mjs';
import { FOG, NOW, SUN, at, hue, stretch } from './light.mjs';
import { sky } from './leatherhead.mjs';
import { Growth } from './plants.mjs';
import { Sight } from './sight.mjs';

export { SUN };
const AIR = '#dcdcbc', DUSK = '#5468a8';
/** The deep stream, as the game numbers it: the pool under the willow is part of it. */
const STREAM = 59;
/** What the air and the hour do to a colour. */
export const veilOf = () => { if (NOW.gloom) return veiled; const air = hue(AIR, DUSK), soak = at({ dawn: ['#7f86a8', .1], evening: ['#5a4468', .12], night: ['#33457f', .16] }), { haze } = NOW; return (c, d = 0) => { const t = 1 - Math.exp(-Math.max(0, d - 14) * haze / 270); return mix(soak ? mix(c, ...soak) : c, air, Math.min(.6 + .1 * (haze - 1), t)); }; };
const boxed = (line, m) => { const x = line.map(p => p[0]), y = line.map(p => p[1]); return [Math.min(...x) - m, Math.min(...y) - m, Math.max(...x) + m, Math.max(...y) + m]; }, out = ([a, b, c, d], x, y) => x < a || x > c || y < b || y > d;
export const TRAILS = PATHS.filter(p => !p.bridge && !p.hedge).map(p => { const line = trail(p), w = p.w ?? 1.7; return { line, w, box: boxed(line, w) }; });
for (const [id, dx, dy] of [[88, -2.2, 0], [89, 2.4, 0], [90, 0, 2.5], [91, 0, -2]]) { const [x, y] = SPOTS[id], line = [[x, y], [x + dx, y + dy]], w = id < 90 ? 2.6 : 1.7; TRAILS.push({ line, w, box: boxed(line, w) }); }
const TURNS = Object.entries(SPOTS).filter(([id]) => +id >= 76 && +id <= 91).map(([, p]) => p);
/** How far inside a path a point is. */
export const onPath = (x, y) => { let b = -1; for (const p of TRAILS) if (!out(p.box, x, y)) b = Math.max(b, p.w / 2 - distance([x, y], p.line)); for (const p of TURNS) b = Math.max(b, 1.15 - Math.hypot(x - p[0], y - p[1])); return b; };
const LANES = ROADS.map(r => ({ ...r, box: boxed(r.line, r.w) })), onRoad = (x, y) => { let b = -9; for (const r of LANES) if (!out(r.box, x, y)) b = Math.max(b, r.w / 2 - distance([x, y], r.line)); return b; };
const rects = list => (x, y) => { let b = -99; for (const [x0, y0, x1, y1] of list) b = Math.max(b, Math.min(x - x0, x1 - x, y - y0, y1 - y)); return b; };
const YARD = [4, -49.8, 20.2, -33], inBed = (x, y) => { let b = -9; for (const q of BEDS) b = Math.max(b, q.r ? q.r - Math.hypot(x - q.at[0], y - q.at[1]) : q.w / 2 + .15 - distance([x, y], [q.a, q.b])); return b; };
const waves = (x, y) => Math.sin(x * .33 + y * .11) + Math.sin(y * .41 - x * .17 + 1.3) + .6 * Math.sin(x * .9 + y * .7);
/** The mown lawns of the Browns; beyond them the grass is left to grow for hay. */
const lawn = (x, y) => Math.min(x + 84, -4 - x, y + 66 + 3 * Math.sin(x * .2), -3 - y);

// ------------------------------------------------------------------ shadows
const hull = pts => { const l = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = l => { const h = []; for (const p of l) { while (h.length > 1 && turn(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); }; return [...half(l), ...half([...l].reverse())]; };
const cast = ([x, y], z) => [x - SUN[0] / SUN[2] * z, y - SUN[1] / SUN[2] * z];
function shade(corners) { const p = hull(corners.map(([x, y, z]) => cast([x, y], z))), e = p.map((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l, ((b[1] - a[1]) * a[0] - (b[0] - a[0]) * a[1]) / l]; }); return { box: boxed(p, 0), f: (x, y) => { let v = 99; for (const [a, b, c] of e) v = Math.min(v, a * x + b * y + c); return v; } }; }
const known = new Map(); function shadows() {
  const key = SUN.join(); if (known.has(key)) return known.get(key); const long = stretch(), flat = +Math.hypot(SUN[0], SUN[1]).toFixed(3), l = [], roof = ({ rect: [x0, y0, x1, y1], low, top, axis, lean, hip }, put = p => p) => { const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], m = [(x0 + x1) / 2, (y0 + y1) / 2], h = hip ? (y1 - y0) / 2 : 0, r = axis === 'tip' ? [m] : hip ? [[x0 + h, m[1]], [x1 - h, m[1]]] : lean ? { N: [[x0, y0], [x1, y0]], S: [[x0, y1], [x1, y1]], W: [[x1, y0], [x1, y1]], E: [[x0, y0], [x0, y1]] }[lean] : axis === 'x' ? [[x0, m[1]], [x1, m[1]]] : [[m[0], y0], [m[0], y1]]; l.push(shade([...c.flatMap(p => [[...put(p), 0], [...put(p), low]]), ...r.map(p => [...put(p), top])])); };
  for (const [key, H] of Object.entries(HOUSES)) { const put = place(key); for (const r of H.roofs) if (!r.porch) roof({ ...r, low: r.low + H.z, top: r.top + H.z }, put); for (const [x, y, w, d, top] of H.chimneys) roof({ rect: [x, y, x + w, y + d], low: top, top, axis: 'x' }, put); }
  for (const q of AROUND) if (q.rect[1] < 5) roof(q); for (const w of WALLS) { const runs = w.gate ? [[0, w.gate[0] - w.gate[1] / 2], [w.gate[0] + w.gate[1] / 2, 1e3]] : [[0, 1e3]], L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), at = s => [w.a[0] + (w.b[0] - w.a[0]) * Math.min(1, s / L), w.a[1] + (w.b[1] - w.a[1]) * Math.min(1, s / L)]; for (const [p, q] of runs) l.push(shade([at(p), at(q)].flatMap(p => [[p[0] - .16, p[1] - .16, 0], [p[0] + .16, p[1] + .16, 0], [...p, w.h + .1]]))); }
  { const [x0, y0, x1, y1] = HEDGE.rect; roof({ rect: [x0, y0, x1, y1], low: HEDGE.h, top: HEDGE.h, axis: 'x' }); }
  // Under a tree there is the shade of its crown, long and round, and the stripe of the trunk.
  for (const p of plants()) { const low = p.kind === 'bush' || p.kind === 'rhododendron' || p.kind === 'fir' || p.kind === 'yew', up = p.h * (low ? .45 : .62), [cx, cy] = cast(p.at, up), a = Math.hypot(p.r, p.h * .34 * long) * .92, u = [SUN[0] / flat, SUN[1] / flat], b = [p.at[0], p.at[1]], line = [b, [cx, cy]], w = low ? p.r * .8 : .18; l.push({ box: boxed([[cx - a, cy - a], [cx + a, cy + a], b], 1), f: (x, y) => { const dx = x - cx, dy = y - cy, s = (dx * u[0] + dy * u[1]) / a, t = (dy * u[0] - dx * u[1]) / p.r; return Math.max((1 - Math.hypot(s, t)) * p.r + .16 * Math.sin(x * 3.1) * Math.cos(y * 2.7), w - distance([x, y], line)); } }); }
  known.set(key, l); return l;
}
export const inShade = (x, y) => { let b = -1; for (const q of shadows()) if (!out(q.box, x, y)) b = Math.max(b, q.f(x, y)); return b; };

// ------------------------------------------------------------------ far away
/** The Downs to the south, lower hills on the other sides, and the hedges of the farms. */
export function hills(s, night, r) {
  const before = s.out.length;
  const { cx, f, hy, yaw } = s.camera, [x0, , x1] = s.pane ?? [0, 0, s.width, 0], veil = (c, t) => mix(c, hue('#e9e4c4', '#7f8fc6'), t), south = b => Math.max(0, -Math.cos(b)), at = x => { const d = Math.atan((x - cx) / f); return [yaw / 57.2958 + d, Math.cos(d)]; }, ridge = (h, far, c, line) => { const l = []; for (let x = Math.floor(x0 / 16) * 16 - 16; x <= x1 + 16; x += 16) { const [b, k] = at(x); l.push([x, hy - f * h(b) / far / k]); } s.poly2([...l, [x1 + 16, hy + 8], [x0 - 16, hy + 8]], { fill: c }); if (line) s.line2(l, { stroke: line, sw: .9 }); return l; };
  ridge(b => 46 + 150 * south(b) ** .7 + 18 * Math.sin(b * 5 + 1) + 9 * Math.sin(b * 13), 3000, veil('#7f94a0', .4), veil('#4a5a66', .45)); ridge(b => 14 + 48 * south(b + .5) + 7 * Math.sin(b * 9 + 2) + 3 * Math.sin(b * 23), 1100, veil('#8a9a72', .3), veil('#4c5a40', .3));
  // Fields on the nearer hills: stubble, pasture, and the lines of hedge between them.
  for (let i = 0; i < 26; i++) { const x = x0 + r() * (x1 - x0), [b, k] = at(x), h = (14 + 48 * south(b + .5)) * (.2 + r() * .55), y = hy - f * h / 1100 / k, w = 50 + r() * 130, e = 2 + r() * 7; if (hy - y > 3) s.poly2([[x, y], [x + w, y - e * .3], [x + w * 1.1, y - e], [x + w * .12, y - e * .8]], { fill: veil(r() < .5 ? '#c9b26a' : '#a3aa68', .3) }); }
  const veg = (far, tall, c, n) => { let d = ''; const step = tall * f / far * .62; for (let x = Math.floor(x0 / step) * step; x <= x1 + step; x += step * (.6 + r() * .5)) { const [b, k] = at(x), q = Math.sin(b * n) + Math.sin(b * n * 2.3 + 1); if (q < -.5) continue; const h = tall * (.35 + .32 * Math.max(0, q) + r() * .3) * f / far / k, w = h * (.55 + r() * .3); d += `M${(x - w).toFixed(1)} ${(hy + 5).toFixed(1)}q${(-w * .3).toFixed(1)} ${(-h * .7).toFixed(1)} ${(w * .5).toFixed(1)} ${(-h * .85).toFixed(1)}q${(w * .5).toFixed(1)} ${(-h * .4).toFixed(1)} ${w.toFixed(1)} 0q${(w * .8).toFixed(1)} ${(h * .1).toFixed(1)} ${(w * .5).toFixed(1)} ${(h * .85).toFixed(1)}Z`; } s.path(d, { fill: c, stroke: mix(c, '#22281c', .5), sw: .6 }); };
  veg(620, 13, veil('#73825a', .34), 17); veg(330, 12, veil('#6b7a4c', .22), 11);
  if (NOW.gloom) s.out.length = before; // The fog hides them: they are drawn all the same, for the dice that place everything else.
}
/** Where the sun of the morning stands, or the moon; nothing when it is out of the picture. */
export function lightInSky(s) { if (NOW.gloom) return null; const v = [SUN[0] * s.cos - SUN[1] * s.sin, SUN[0] * s.sin + SUN[1] * s.cos, SUN[2]]; return v[1] < .2 ? null : s.flat(v); }

// ------------------------------------------------------------------ the land
export function land(s, { night }) {
  const r = dice(1000 + Math.round(Math.abs(s.camera.at[0] * 7 + s.camera.at[1] * 13))), { hy } = s.camera, air = veilOf(night), c = (q, d = 0) => air(q, d), S = new Sight(s), sun = lightInSky(s), stops = (a, b) => s.gradient('linear', [[0, c(b, 200)], [.1, c(b, 60)], [.45, c(a, 12)], [1, c(dark(a, .05), 0)]], { gradientUnits: 'userSpaceOnUse', x1: 0, y1: hy, x2: 0, y2: 720 });
  sky(s, night, r, Math.max(.3, hy / 720)); if (sun) { const [disc, glow] = NOW.disc ?? (night ? ['#eef0ff', '#a9b8f0'] : ['#fffbe6', '#fff6d8']), moon = NOW.key === 'night'; s.pool(sun, 330, 260, glow, moon ? .4 : .75); s.path(`M${(sun[0] - 23).toFixed(0)} ${sun[1].toFixed(0)}a23 23 0 1 0 46 0a23 23 0 1 0 -46 0`, { fill: disc }); if (moon) s.path(`M${(sun[0] - 9).toFixed(0)} ${(sun[1] - 8).toFixed(0)}q8 -5 15 2q-6 9 -15 -2ZM${(sun[0] + 2).toFixed(0)} ${(sun[1] + 7).toFixed(0)}q7 -3 9 3q-7 5 -9 -3Z`, { fill: '#c9d0ee' }); } hills(s, night, r);
  S.lay(() => 1, { fill: stops('#98a052', '#b5b26c') }); S.lay((x, y) => lawn(x, y), { fill: stops('#87994d', '#98a35c') }); S.lay((x, y) => waves(x, y) - .9, { fill: '#6f8240', op: .22 }, null, { far: 90 }); S.lay((x, y) => -waves(x + 4, y) - 1.1, { fill: '#c9c274', op: .3 }, null, { far: 90 });
  // The banks: earth at the edge of the water, grass that is darker where the ground falls.
  S.lay((x, y, z) => WATER + .5 - z, { fill: c('#7a6a48', 10) }, null, { far: 110 }); s.group({ 'data-thing': STREAM }, () => {
  S.lay((x, y) => WATER - ground(x, y), { fill: s.gradient('linear', at({ dawn: [[0, '#e9c4bb'], [.35, '#9fa9b8'], [1, '#4f6478']], evening: [[0, '#f6b07c'], [.35, '#b98a86'], [1, '#4a4a70']], morning: [[0, '#b9c9bb'], [.35, '#7fa09c'], [1, '#476a6c']], night: NOW.gloom ? [[0, FOG], [.35, '#6f7887'], [1, '#48586a']] : [[0, '#6b80c8'], [.4, '#33478f'], [1, '#1b2858']] }), { gradientUnits: 'userSpaceOnUse', x1: 0, y1: hy, x2: 0, y2: 720 }) }, { sw: 1.2, stroke: INK });
  const wet = (x, y) => WATER - ground(x, y) - .25, glint = [[], []]; for (const p of S.pick(520, r, wet, { far: 90 })) { const w = p.k * (.12 + r() * .4), i = r() < .6 ? 0 : 1; glint[i].push(`M${(p.x - w).toFixed(1)} ${p.y.toFixed(1)}q${(w * .5).toFixed(1)} ${(-w * .05).toFixed(1)} ${w.toFixed(1)} 0t${w.toFixed(1)} 0`); } s.path(glint[0].join(''), { stroke: at({ dawn: '#f7dccf', evening: '#ffc08a', morning: '#dfe8d2', night: '#a9bcf2' }), sw: 1.3, op: .55, cap: 'round' }).path(glint[1].join(''), { stroke: hue('#2f4f54', '#101a44'), sw: 1.4, op: .5, cap: 'round' });
  lilies(s, S, r, c); });
  // Roads of beaten earth, with ruts; brick pavements; the paths of gravel.
  const dry = (x, y) => (ground(x, y) - WATER - .1) * 9; S.lay(onRoad, { fill: stops('#bca57a', '#cdbb92') }, { sw: .9, op: .6 }); S.lay(rects(PAVEMENTS), { fill: stops('#b0805c', '#c39c78') }, { sw: 1.1 }); S.lay((x, y) => Math.min(onPath(x, y), dry(x, y)), { fill: stops('#cba768', '#d6bd86') }, { sw: 1, op: .75 }); S.lay(rects([YARD]), { fill: stops('#a87a5c', '#b98f70') });
  const rut = (x, y) => { let b = -1; for (const q of LANES) { const [[a, e], [g, h]] = q.line, L = Math.hypot(g - a, h - e), t = ((x - a) * (g - a) + (y - e) * (h - e)) / L; if (out(q.box, x, y) || t < 0 || t > L) continue; const d = distance([x, y], q.line), n = Math.sin(x * .5 + y * .37) * .08; b = Math.max(b, .1 - Math.abs(d - .72 + n)); } return b; }; S.lay((x, y) => Math.min(rut(x, y), onRoad(x, y)), { fill: '#8d754c', op: .5 }, null, { far: 60 }); bricks(s, S, r, c);
  S.lay(inBed, { fill: c('#6b4f36', 6) }, { sw: 1 }); S.lay((x, y, z) => NOW.gloom || z <= WATER + .001 ? -1 : inShade(x, y), { fill: at({ dawn: '#33405a', evening: '#2b2348', morning: '#33401f', night: '#0c1638' }), op: at({ dawn: .3, evening: .36, morning: .36, night: .34 }) }, null, { far: 170 });
  // Stones, tufts, daisies: more of them where one could count them.
  const a = ['', ''], free = (x, y, z) => z <= WATER + .02 || inBed(x, y) > 0 ? -1 : 1, paved = (x, y) => Math.max(onPath(x, y), onRoad(x, y)); for (const p of S.pick(620, r, (x, y, z) => Math.min(free(x, y, z), paved(x, y) - .05), { far: 40 })) { const w = Math.min(7, p.k * (.02 + r() * .035)); if (w < .7) continue; a[r() < .5 ? 0 : 1] += `M${(p.x - w).toFixed(1)} ${p.y.toFixed(1)}l${(w * .8).toFixed(1)} ${(-w * .5).toFixed(1)}l${w.toFixed(1)} ${(w * .3).toFixed(1)}l${(-w * .6).toFixed(1)} ${(w * .45).toFixed(1)}Z`; } s.path(a[0], { fill: c('#8f7446', 4), op: .75 }).path(a[1], { fill: c('#eadcb0', 4), op: .85 });
  const green = (x, y, z) => Math.min(free(x, y, z), .3 - paved(x, y), -rects([YARD, ...PAVEMENTS])(x, y)), tuft = ['', '', '']; for (const p of S.pick(900, r, green, { far: 70 })) { const h = Math.min(34, p.k * (.07 + r() * (lawn(...p.at) > 0 ? .07 : .2))); if (h < 1.6) continue; const i = r() < .55 ? 0 : 1; for (const q of [-.5, -.15, .3]) tuft[i] += `M${(p.x + q * h * .5).toFixed(1)} ${p.y.toFixed(1)}q${(q * h * .2).toFixed(1)} ${(-h * .6).toFixed(1)} ${(q * h * .8).toFixed(1)} ${(-h * (.8 + r() * .3)).toFixed(1)}`; if (r() < .07 && p.k > 40) tuft[2] += `M${p.x.toFixed(1)} ${(p.y - h).toFixed(1)}h.01`; } s.path(tuft[0], { stroke: c('#4f6030', 8), sw: 1.1, op: .75, cap: 'round' }).path(tuft[1], { stroke: c('#c6c077', 8), sw: 1.1, op: .8, cap: 'round' }).path(tuft[2], { stroke: c('#f6f0dc'), sw: 5, cap: 'round' });
  for (const l of S.brows()) s.line2(l, { stroke: c('#3a4424', 20), sw: 1.1, op: .8 });
  // The mist of the early morning lies on the far meadows: whatever stands nearer is before it.
  if (NOW.key === 'dawn') for (const [x, y, rx, ry, o] of [[300, 10, 760, 15, .85], [1250, 14, 820, 18, .8], [800, 34, 1150, 20, .5], [420, 62, 900, 15, .28]]) s.pool([x, hy + y], rx, ry, '#f6e6e2', o, { mode: 'normal', hold: .4 }); return S;
}
/** Water lilies on the pool under the willow. */
function lilies(s, S, r, c) {
  const l = [], f = []; for (let i = 0; i < 26; i++) { const a = r() * 6.283, q = .25 + r() * .6, x = POOL.at[0] + Math.cos(a) * POOL.r[0] * q * .86, y = POOL.at[1] + Math.sin(a) * POOL.r[1] * q * .8, k = .17 + r() * .14, d = s.view([x, y, WATER])[1]; if (d < 1 || S.crest(s.project([x, y, WATER])[0], d) < s.project([x, y, WATER])[1] - 1) continue; const t = r() * 6.28; l.push([x, y, k, t]); if (r() < .3) f.push([x, y]); }
  for (const [x, y, k, t] of l) s.poly(Array.from({ length: 13 }, (_, i) => { const a = t + .35 + i / 12 * 5.6; return [x + Math.cos(a) * k, y + Math.sin(a) * k, WATER + .01]; }).concat([[x, y, WATER + .01]]), { fill: c('#6d8a4c', 10), stroke: INK, sw: .7 }); for (const [x, y] of f) s.stand([x, y, WATER], () => new Growth(s, [x, y, WATER], { r, veil: c }).dots([[-.05, .05, .05], [.05, .05, .05], [0, .09, .055]], '#f4e6e2').dots([[0, .07, .025]], '#e2b84a'));
}
/** The pavement of the yard and of the lane, brick by brick as far as one can tell them apart. */
function bricks(s, S, r, c) {
  const tint = [[], []], line = []; for (const p of S.pick(700, r, (x, y) => Math.max(rects([YARD])(x, y), rects(PAVEMENTS)(x, y)), { far: 26 })) { const [x, y] = [Math.floor(p.at[0] / .23) * .23, Math.floor(p.at[1] / .115) * .115], z = p.at[2] + .004, q = [[x, y, z], [x + .225, y, z], [x + .225, y + .11, z], [x, y + .11, z]]; if (p.k > 34) tint[r() < .5 ? 0 : 1].push(q); if (p.k > 55) line.push(q); }
  const d = (l, closed) => l.map(q => s.cut(q, true)).filter(q => q.length > 2 && s.shows(q)).map(q => 'M' + q.map(a => `${a[0].toFixed(1)} ${a[1].toFixed(1)}`).join('L') + (closed ? 'Z' : '')).join(''); s.path(d(tint[0], true), { fill: c('#8f6046', 5) }).path(d(tint[1], true), { fill: c('#c69a78', 5) }).path(d(line, true), { stroke: INK, sw: .6, op: .5 });
}
export { box2, dark, mix, pale, ring };
