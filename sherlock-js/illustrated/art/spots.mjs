// Where Holmes goes to look at each thing from near by: a place on the floor beside it, in the measures of the plan, so
// that the picture shows him as large as he is there, before what is farther and behind what is nearer.
// While a picture is drawn, `watch` remembers where in space each thing with a name is; when it is painted, `spots` looks
// for the places round it and leaves in the drawing, between one piece and the next, a mark that is not seen:
//   <g data-spot="77" data-put="x y k side pose cost"/>
// x and y are the feet in points of the picture, k points for a centimetre, side 1 to the right and -1 to the left. The page
// (lens.mjs) puts him there. What is less good costs more; there is more than one place, for when somebody is in the way.
import { BEHIND as BACK, inTheWay, poseFor as bend } from '../lens.mjs';
import { LEVELS, reach } from './lens.mjs';
import { OVER, rests } from './pile.mjs';

const RADIUS = .24, GLASS = Object.fromEntries(LEVELS.map(l => [l, reach('street', l).map(v => v / 100)])), TALL = { high: 1.8, mid: 1.62, low: 1.15 }, FEET = { high: [-.16, .16], mid: [-.18, .2], low: [-.6, .6] }, BEHIND = Object.fromEntries(Object.entries(BACK).map(([pose, d]) => [pose, d / 100])), poseFor = (low, high) => bend(low * 100, high * 100);
/** What one does not climb over, in the open air. */
const BARRIER = /^(?:wall|rails|railing|pier|hedge|door 73|leaf|fence)/;

/** From now on what is drawn with a name is known in space, as the eye sees it: across, how far, how high from the eye. */
export function watch(s) {
  if (s.named) return s; const { group, view } = s, now = []; let off = 0; Object.assign(s, { named: [], marks: [], unnamed(draw) { off++; try { return draw(); } finally { off--; } } });
  s.view = p => { const v = view.call(s, p); if (!off) for (const l of now) l.push(v); return v; };
  s.group = (attrs, draw) => {
    const id = attrs['data-object'] ?? attrs['data-gate'] ?? attrs['data-thing'] ?? attrs['data-cab'], hidden = 'data-in' in attrs || 'data-who' in attrs;
    if (hidden) { off++; try { return group.call(s, attrs, draw); } finally { off--; } }
    if (off || id === undefined || attrs['data-state'] === 'open') return group.call(s, attrs, draw);
    const l = [], one = { id: +id, slot: attrs['data-slot'], i: s.out.length, points: l }; s.named.push(one); now.push(l); try { return group.call(s, attrs, draw); } finally { now.splice(now.indexOf(l), 1); one.end = s.out.length; }
  };
  return s;
}
/** The train at the platform, whichever it is today. */
export const TRAIN = 'train';
/** A place given by hand, in the pictures where nothing is in a pile: beside something so low and so high. What is drawn from now on is before him. */
export function beside(s, id, at, side, [low, high], cost = 0, i = s.out.length) { const [x, y, z = 0] = at; mark(s, id, [x, y, z], side, poseFor(low - z, high - z), { cost, i }); }
/** Where, in a pile that has just been painted, what is nearer to us than somebody who stands there begins. */
export function under(s, pile, [x, y], z) {
  const foot = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [x + u * RADIUS, y + v * RADIUS]), box = foot.flatMap(q => z.map(h => s.project([...q, h]))), X = box.map(v => v[0]), Y = box.map(v => v[1]), me = { foot, z };
  return pile.painted.find(q => q.seen[0] < Math.max(...X) && q.seen[1] > Math.min(...X) && q.seen[2] < Math.max(...Y) && q.seen[3] > Math.min(...Y) && !rests(q, me, s.camera.at) && rests(me, q, s.camera.at))?.from ?? s.out.length;
}
/** The same search in such a picture, for what has been drawn until now: `solids` is where he cannot stand, [[foot], z], and he goes only where all that is drawn is behind him. */
export function around(s, solids, options) {
  const all = { name: 'all', foot: [], z: [0, 0], seen: [0, 0, 0, 0], from: 0, to: s.out.length }; spots(s, { painted: [...solids.map(([foot, z]) => ({ name: 'solid', foot, z, seen: [-1e9, 1e9, -1e9, 1e9], from: 0, to: 0, drawn: true })), all] }, options); s.named.length = 0;
}
/** The room that a cab takes on the road, from the middle of its wheels. */
export function cabRoom([x, y], heading, long = 4) { const a = heading * Math.PI / 180, F = [Math.cos(a), Math.sin(a)], U = [F[1], -F[0]]; return [[[-.95, -1.1], [.95, -1.1], [.95, long], [-.95, long]].map(([u, v]) => [x + U[0] * u + F[0] * v, y + U[1] * u + F[1] * v]), [0, 2.7]]; }
/** The mark of one place: `at` in the plan, before what is written from now on, or from `i`. */
export function mark(s, id, at, side, pose, { slot, cost = 0, i = s.out.length } = {}) {
  const [x, y] = s.project(at); (s.marks ??= []).push({ i, text: `<g data-spot="${id}"${slot ? ` data-slot="${slot}"` : ''} data-put="${x.toFixed(1)} ${y.toFixed(1)} ${(s.scale(at) / 100).toFixed(4)} ${side} ${pose} ${cost.toFixed(2)}"/>` });
}

/** `pile` has just been painted. `floor(x, y)`: how high the ground is there, or null where he cannot be; `start` where he stands, `people` where the others do;
 *  `open`: outside, where a wall is not to be passed; `more`: things that have no name in the drawing, { id, part } or { id, near(x, y), low, high } or { id, points, parts };
 *  `avoid`: where something else may stand, [[foot], z]. */
export function spots(s, pile, { floor, start, people = [], open = false, more = [], rooms = null, avoid = [] }) {
  const eye = s.camera.at, list = pile.painted.filter(p => p.name !== OVER), plan = (x, d) => [eye[0] + x * s.cos + d * s.sin, eye[1] - x * s.sin + d * s.cos], seen = ([x, y], z) => s.view([x, y, z]);
  const parts = list.filter(p => !/^person/.test(p.name)), folk = list.filter(p => /^person/.test(p.name)), solids = [...parts.flatMap(p => (p.all ?? [p]).map(q => ({ ...q, of: p }))), ...avoid.map(([foot, z]) => ({ foot, z, of: { name: 'avoid' } }))], bars = open ? solids.filter(q => BARRIER.test(q.of.name)) : [];
  const here = seen(start, floor(...start) ?? 0), covers = drawn(s);
  const things = new Map(); for (const { id, slot, i, end, points } of s.named) { const key = `${id} ${slot ?? ''}`, part = list.findLast(p => p.from <= i && i < p.to), pts = points.filter(v => v[1] > .3); if (!part || !pts.length) continue; const t = things.get(key) ?? { id, slot, points: [], parts: new Set() }; t.points.push(...pts); t.parts.add(part); t.drawn ||= covers.shown(points, end); things.set(key, t); }
  for (const { id, part, near, low, high, points, parts: of } of more) { if (points) { const l = points.map(v => s.view(v)).filter(v => v[1] > .3); if (l.length) things.set(`${id} `, { id, points: l, parts: new Set(list.filter(q => of.includes(q.name))), drawn: true }); continue; } const p = part && list.find(q => q.name === part); if (part && !p) continue; things.set(`${id} `, p ? { id, points: (p.all ?? [p]).flatMap(q => q.foot.flatMap(([x, y]) => q.z.map(z => s.view([x, y, z])))).filter(v => v[1] > .3), parts: new Set([p]) } : { id, near, low, high, points: [], parts: new Set() }); }
  for (const t of things.values()) {
    if (!t.near && !t.points.length) continue; const xs = t.points.map(v => v[0]), ds = t.points.map(v => v[1]), zs = t.points.map(v => v[2] + eye[2]), flat = t.near ? null : hull(t.points.map(v => [v[0], v[1]])), box = t.near ? null : hull(t.points.map(v => s.flat(v)));
    const span = t.near ? [here[0] - 6, here[0] + 6, Math.max(1.6, here[1] - 5), here[1] + 7] : [Math.min(...xs), Math.max(...xs), Math.min(...ds), Math.max(...ds)], low = t.near ? t.low : Math.min(...zs), high = t.near ? t.high : Math.max(...zs), found = [], face = flat && t.drawn && plane(flat), frame = box && [Math.min(...box.map(q => q[0])), Math.max(...box.map(q => q[0])), Math.min(...box.map(q => q[1])), Math.max(...box.map(q => q[1]))];
    const wide = Math.max(.1, (span[1] - span[0]) / 26), deep = Math.max(.12, Math.min(.5, (span[3] - span[2] + 1.8) / 26)), centre = box && Math.max(0, frame[0]) / 2 + Math.min(s.width, frame[1]) / 2;
    // Beside it; or, if there one cannot be or cannot be seen, as near as the picture allows.
    for (const [reach, more] of t.near ? [[1.1, 0]] : [[1.1, 0], [3.4, 2.6], [8, 7]]) { if (more && found.length && Math.min(...found.map(f => f.cost)) < (more > 3 ? 7 : 2.4)) break; for (let d = Math.max(1.1, span[2] - 1.3 - more); d <= span[3] + .5 + more; d += deep + more / 20) for (let gx = span[0] - .15 - more; gx <= span[1] + .16 + more; gx += wide + more / 20) for (const side of [1, -1]) {
      // The glass is at gx, and he as far from it as his arm holds it: higher or lower as the thing is from the floor there.
      const z0 = floor(...plan(gx, d)), z1 = z0 ?? floor(...plan(gx - side * .6, d)); if (z1 === null) continue; const pose = poseFor(low - z1, high - z1), [far, up] = GLASS[pose], x = gx - side * far, at = plan(x, d), z = floor(...at); if (z === null || FEET[pose].some(u => { const h = floor(...plan(x + side * u, d)); return h === null || Math.abs(h - z) > .2; })) continue;
      const gz = z + up, k = s.camera.f / d, X = s.camera.cx + x * k, Y = s.camera.hy + (eye[2] - z) * k, G = [s.camera.cx + gx * k, s.camera.hy + (eye[2] - gz) * k]; if (X < 0 || X > s.width) continue; if (rooms && !rooms(...plan(gx, d))) continue;
      const aside = t.near ? t.near(...plan(gx, d)) : away(flat, [gx, d]), above = Math.max(low - gz, gz - high, 0); if (aside > reach || more && (gx < (span[0] + span[1]) / 2 ? 1 : -1) !== side) continue;
      let cost = 1.6 * aside + .3 * above + .07 * Math.hypot(x - here[0], d - here[1]); if (found.length > 40 && cost > found[0].cost + 3) continue;
      const front = face ? face(x, d) : 0; const me = { foot: Array.from({ length: 8 }, (_, i) => [at[0] + Math.cos(i * Math.PI / 4) * .22, at[1] + Math.sin(i * Math.PI / 4) * .22]), z: [z + .02, z + TALL[pose]] };
      if (solids.some(q => !(front > RADIUS && t.parts.has(q.of)) && q.z[0] < z + 1.6 && q.z[1] > z + .1 && !(q.foot.length > 2 && q.z[1] < z + .16) && away(q.foot, at) < RADIUS)) continue; if (bars.some(q => crosses(start, at, q.foot) && q.z[1] > z + .4)) continue;
      // His arm does not go through what is as high as he holds it, unless it is the thing.
      if (solids.some(q => !t.parts.has(q.of) && q.z[0] < gz - .05 && q.z[1] > gz + .05 && [.35, .7, 1].some(u => away(q.foot, plan(x + side * far * u, d)) < .04))) cost += 1.5;
      const l = X - BEHIND[pose] * k, r = X + BEHIND[pose] * k, top = Y - TALL[pose] * k; if (box) { cost += 1.4 * Math.min(1, (box.length > 2 ? away(box, G) : 0) / k); const a = Math.max(0, Math.min(r, frame[1]) - Math.max(l, frame[0])) * Math.max(0, Math.min(Y, frame[3]) - Math.max(top, frame[2])), area = Math.max(1, (frame[1] - frame[0]) * (frame[3] - frame[2])); cost += 1.6 * Math.min(1, a / area); if (Math.sign(centre - X) === -side) cost += .5; }
      // Whole in the picture, as far as it goes.
      if (k > 390) continue; // Under the nose of who looks.
      const [a, b] = side > 0 ? [l, G[0] + .06 * k] : [G[0] - .06 * k, r]; cost += Math.max(0, -a, b - s.width) / (.2 * k) + Math.max(0, 8 - top) / (.12 * k) + Math.max(0, Y - (pose === 'low' ? 725 : 780)) / (pose === 'low' ? 60 : 220) + Math.max(0, G[1] - 700) / 40 + Math.max(0, TALL[pose] * k - 560) / 110;
      // Of the water he looks at a piece that is seen from here.
      if (t.near) { const v = s.project([...plan(gx, d), low]), i = covers.top(v); if (!s.named.some(q => q.id === t.id && i >= q.i && i < q.end)) cost += 1.5; }
      // Between which pieces he is painted: after all that he can hide, before all that can hide him. People have arms, and he holds out his: of them it is enough who is farther.
      let first = Infinity, last = -1; const over = (p, q) => { const wide = folk.includes(q) ? .1 * s.camera.f / seen(q.foot[0], z)[1] : 0; return q.seen[0] - wide < Math.max(b, r) && q.seen[1] + wide > Math.min(a, l) && q.seen[2] < Y && q.seen[3] > top; }, before = [];
      for (const q of list) { if (!over(me, q)) continue; const mine = /^person/.test(q.name) && Math.hypot(q.foot[0][0] - start[0], q.foot[0][1] - start[1]) < .5, own = front > .1 && t.parts.has(q), far = folk.includes(q) ? seen(q.foot[0], z)[1] - d : 0, he = far ? far < 0 : !own && rests(me, q, eye), it = far ? far > 0 : own || rests(q, me, eye); if (q.drawn) { if (!it) { first = -1; break; } continue; } if (mine || it && he || !it && !he && !t.parts.has(q)) continue; if (t.parts.has(q) && !it) { cost += 4; } if (it) last = Math.max(last, q.from); else { first = Math.min(first, q.from); before.push(q); } }
      if (first < 0) continue; if (last >= first) cost += 3; const i = last >= first ? last + 1 : first < Infinity ? first : null;
      // What stands before him hides as little of him as can be, and never his head or the lens.
      const nearer = before.filter(q => !folk.includes(q)); if (nearer.length) { const hid = v => nearer.some(q => covers(q, v)), body = [.1, .35, .6, .85].flatMap(h => [-.12, .12].map(u => [X + u * k, Y - h * TALL[pose] * k])); const glass = hid(G), face = hid([G[0] - side * .22 * k, G[1] - .05 * k]); if (glass && face) continue; cost += (more ? 4 : 1.3) * body.filter(hid).length / body.length + (glass ? 3 : 0) + (face ? 3 : 0); }
      // Who stands there hides him, or is in his way: that is counted apart, because the page knows who is there today.
      const met = people.map(q => { const v = seen(q, z); return inTheWay({ x: X, k: k / 100, side, pose }, { x: s.flat([v[0], v[1], 0])[0], k: s.camera.f / v[1] / 100 }, far * 100); });
      found.push({ at: [...at, z], x, d, side, pose, cost, one: cost + (met[0] ?? 0), all: cost + (met[0] ?? 0) + .3 * met.slice(1).reduce((a, b) => a + b, 0), part: i, slot: t.slot }); if (found.length % 40 === 0) found.sort((p, q) => p.cost - q.cost);
    } }
    // The best when he is alone, when Watson is there and when everybody is.
    const chosen = []; for (const [by, n] of [['cost', 2], ['one', 4], ['all', 5]]) { found.sort((p, q) => p[by] - q[by]); for (const f of found) { if (chosen.length >= n || f[by] > found[0][by] + 1.6) break; if (chosen.every(c => Math.hypot(c.x - f.x, c.d - f.d) > .75 || c.side !== f.side && Math.hypot(c.x - f.x, c.d - f.d) > .3)) chosen.push(f); } } chosen.sort((p, q) => p.cost - q.cost); s.why?.(t.id, found.length ? chosen[0].cost.toFixed(2) : 'nessuno');
    if (chosen.length && chosen[0].cost > 16) chosen.length = 0; const end = list.at(-1)?.to ?? s.out.length;
    for (const { at, side, pose, cost, part } of chosen) { const i = part === null ? end : list.find(p => p.from >= part)?.from ?? end; mark(s, t.id, at, side, pose, { slot: t.slot, cost, i }); }
  }
}

/** From a point to an outline, or to the two ends of a wall: nothing if it is inside. */
export function away(foot, [x, y]) {
  let least = Infinity, left = 0, right = 0; foot.forEach(([a, b], i) => { const [c, e] = foot[(i + 1) % foot.length], u = [c - a, e - b], l = u[0] * u[0] + u[1] * u[1], t = l ? Math.max(0, Math.min(1, ((x - a) * u[0] + (y - b) * u[1]) / l)) : 0; least = Math.min(least, Math.hypot(x - a - u[0] * t, y - b - u[1] * t)); const side = u[0] * (y - b) - u[1] * (x - a); if (side > 0) left++; else right++; });
  return foot.length > 2 && !(left && right) ? 0 : least;
}
/** What is painted in the picture, shape by shape, holes and all: if a piece covers a point of it, and if something is still seen when all is painted. */
function drawn(s) {
  const clips = new Map(), all = [], stack = [], read = d => d.split('M').slice(1).map(l => (l.match(/-?[\d.]+/g) ?? []).map(Number)).map(n => Array.from({ length: n.length >> 1 }, (_, i) => [n[2 * i], n[2 * i + 1]]));
  const shape = l => { const x = l.flatMap(q => q.map(v => v[0])), y = l.flatMap(q => q.map(v => v[1])); return { l, box: [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)] }; };
  const has = ({ l, box }, [x, y]) => { if (x < box[0] || x > box[1] || y < box[2] || y > box[3]) return false; let odd = false; for (const q of l) for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > y !== q[j][1] > y && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) odd = !odd; return odd; };
  const clip = id => { if (!clips.has(id)) clips.set(id, shape(read(s.defs.find(d => d.includes(`"${id}"`))?.match(/ d="([^"]*)"/)?.[1] ?? ''))); return clips.get(id); };
  s.out.forEach((text, i) => { for (const [tag] of text.matchAll(/<g[ >][^>]*>|<\/g>|<path [^>]*>/g)) {
    // The people are drawn in their own measures, and what is hidden is not there.
    if (tag === '</g>') { stack.pop(); continue; } if (tag.startsWith('<g')) { if (!tag.endsWith('/>')) stack.push({ off: stack.at(-1)?.off || / display="none"| transform="/.test(tag), id: tag.match(/clip-path="url\(#([^)]+)\)/)?.[1] }); continue; }
    if (stack.at(-1)?.off || !/ fill="(?!none)/.test(tag) || +(tag.match(/ opacity="([\d.]+)"/)?.[1] ?? 1) < .55) continue; const d = tag.match(/ d="([^"]*)"/)?.[1]; if (!d || /[^MLZ\d.\s,-]/.test(d)) continue;
    const q = shape(read(d)); if ((q.box[1] - q.box[0]) * (q.box[3] - q.box[2]) > 40) all.push({ ...q, i, clips: stack.filter(g => g.id).map(g => clip(g.id)) });
  } });
  const at = (q, v) => has(q, v) && q.clips.every(c => has(c, v)), known = new Map(), covers = (p, v) => { if (!known.has(p)) known.set(p, all.filter(q => q.i >= p.from && q.i < p.to)); return known.get(p).some(q => at(q, v)); };
  /** Which of what is painted shows at a point. */
  covers.top = v => all.findLast(q => at(q, v))?.i ?? -1;
  /** `points` as the eye sees them, painted before `end`. */
  covers.shown = (points, end) => { const v = points.filter(q => q[1] > .1).map(q => s.flat(q)); if (!v.length) return false; const [a, b, c, d] = shape([v]).box, later = all.filter(q => q.i >= end && q.box[0] < b && q.box[1] > a && q.box[2] < d && q.box[3] > c), test = [.15, .5, .85].flatMap(i => [.15, .4, .65, .9].map(j => [a + (b - a) * i, c + (d - c) * j])); return test.filter(q => !later.some(l => at(l, q))).length > 1; };
  return covers;
}
const inside = (h, p) => away(h, p) === 0, turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** If the way from a to b passes through an outline. */
const crosses = (a, b, foot) => foot.some((p, i) => { const q = foot[(i + 1) % foot.length]; return turn(a, b, p) * turn(a, b, q) < 0 && turn(p, q, a) * turn(p, q, b) < 0; });
/** Of something flat that stands on its edge, like a door: how far before it a point is, on our side; null if it is not flat. */
function plane(foot) {
  let best = null; foot.forEach(([a, b], i) => { const [c, e] = foot[(i + 1) % foot.length], l = Math.hypot(c - a, e - b); if (l < .3) return; const n = [(b - e) / l, (c - a) / l], u = foot.map(([x, y]) => (x - a) * n[0] + (y - b) * n[1]), lo = Math.min(...u), hi = Math.max(...u); if (!best || hi - lo < best.w) best = { w: hi - lo, n, a, b, lo, hi }; });
  if (!best || best.w > .45) return null; const { n, a, b, lo, hi } = best, at = (x, d) => (x - a) * n[0] + (d - b) * n[1], us = at(0, 0) > (lo + hi) / 2; return (x, d) => us ? at(x, d) - hi : lo - at(x, d);
}
/** The outline round some points. */
function hull(pts) { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = l => { const o = []; for (const q of l) { while (o.length > 1 && turn(o.at(-2), o.at(-1), q) <= 0) o.pop(); o.push(q); } return o.slice(0, -1); }; return p.length < 3 ? p : [...half(p), ...half([...p].reverse())]; }
