import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { COMPASS, EYES, HOUSES, PATHS, POOL, SPOTS, WATER, WATERS, distance, flows, ground, heading, place, places, trail } from '../illustrated/area/leatherhead.mjs';
import { BRIDGE, CHIP } from '../illustrated/area/bridge.mjs';
import { THINGS } from '../illustrated/area/cast.mjs';

const data = JSON.parse(await readFile(new URL('../data/game.json', import.meta.url), 'utf8')), rooms = new Map(data.rooms.map(r => [r.id, r])), all = places();
const HERE = [50, 51, 52, 53, 54, 55, ...Array.from({ length: 46 }, (_, i) => 56 + i), 104];
const bearing = ([a, b], [c, d]) => (Math.atan2(c - a, d - b) * 180 / Math.PI + 360) % 360, apart = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
const doors = Object.entries(HOUSES).flatMap(([house, h]) => h.floors.flatMap((f, floor) => f.doors.map(d => ({ ...d, house, floor })))), stairs = Object.values(HOUSES).flatMap(h => h.stairs);
const roomOf = id => { for (const h of Object.values(HOUSES)) for (const f of h.floors) for (const r of f.rooms) if (r.id === id) return r; };
/** The wall of a room a point is on: the direction out of the room. */
const outward = (rects, { x, y }) => { for (const [x0, y0, x1, y1] of rects) { if (y > y0 && y < y1) { if (x === x0) return [-1, 0]; if (x === x1) return [1, 0]; } if (x > x0 && x < x1) { if (y === y0) return [0, -1]; if (y === y1) return [0, 1]; } } };

test('Every place of Leatherhead has its spot or its room, and a point of view', () => {
  assert.deepEqual(Object.keys(all).map(Number).sort((a, b) => a - b), HERE); assert.deepEqual(Object.keys(EYES).map(Number).sort((a, b) => a - b), HERE);
});

test('Doors, stairs and paths go where the game says', () => {
  const wrong = [];
  for (const id of HERE) for (const e of rooms.get(id).exits) {
    if (!e.target || e.target < 50) continue; const say = m => wrong.push(`${id} ${e.direction} ${e.target}: ${m}`), pair = d => d.ids.includes(id) && d.ids.includes(e.target), path = PATHS.find(pair), door = doors.find(pair), stair = stairs.find(pair);
    if (path) { const i = path.ids.indexOf(id); if ((path.game ?? path.out)[i] !== e.direction) say(`the path leaves to the ${path.out[i]}`); if ((path.bridge ?? path.hedge ?? 0) !== (([62, 92].includes(id) || [62, 92].includes(e.target)) ? 0 : e.gate)) say('another gate'); continue; }
    if (stair) { if (e.gate !== 20 && e.gate !== 44) say('no stairway'); if ((all[e.target].floor > all[id].floor) !== (e.direction === 'UP' || id === 64)) say('up or down'); if (e.direction in COMPASS) { const [a, b] = stair.from, [c, d] = stair.to, up = id === stair.ids[0] ? 1 : -1; if (apart(bearing([a, b], [c, d]) + (up < 0 ? 180 : 0), COMPASS[e.direction]) > 45) say('the stairs go another way'); } continue; }
    if (door) {
      if ((door.gate ?? 0) !== e.gate) say('another door'); const room = roomOf(id), turn = -HOUSES[door.house].turn, dir = COMPASS[e.direction];
      if (!room) { const at = place(door.house)([door.x, door.y]); if (apart(bearing(all[id].at, at), dir) > 45) say('the door is elsewhere'); continue; }
      const n = outward(room.rects, door); if (!n) { say('the door is not on its wall'); continue; } const wall = bearing([0, 0], n) + turn, seen = bearing(all[id].at, place(door.house)([door.x, door.y]));
      if (dir % 90 ? apart(wall, dir) > 70 || apart(seen, dir) > 40 : apart(wall, dir) > 45) say(`the wall looks to ${Math.round(wall)}, the door is at ${Math.round(seen)}`); continue;
    }
    if (apart(bearing(all[id].at, all[e.target].at), COMPASS[e.direction]) > 45) say(`it is at ${Math.round(bearing(all[id].at, all[e.target].at))}`);
  }
  assert.deepEqual(wrong, []);
  assert.deepEqual(PATHS.filter(p => p.game).map(p => p.ids), [[81, 52]], 'the hedge is the one contradiction of the game');
});

test('A path arrives where it should, and crosses no other path, no house, and no water but on a bridge', () => {
  const lines = PATHS.map(p => ({ ...p, line: trail(p) })), wrong = [];
  for (const p of lines) { const a = SPOTS[p.ids[0]], b = SPOTS[p.ids[1]], turn = [bearing(a, b), bearing(b, a)].map((q, i) => apart(q, COMPASS[p.out[i]])); if (Math.max(...turn) > 75) wrong.push(`${p.ids} turns ${turn.map(Math.round)}`); }
  const cross = (a, b, c, d) => { const s = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return s(a, b, c) !== s(a, b, d) && s(c, d, a) !== s(c, d, b); };
  for (const [i, p] of lines.entries()) for (const q of lines.slice(i + 1)) for (let a = 1; a + 2 < p.line.length; a++) for (let b = 1; b + 2 < q.line.length; b++) if (cross(p.line[a], p.line[a + 1], q.line[b], q.line[b + 1])) { wrong.push(`${p.ids} crosses ${q.ids}`); a = b = 1e9; }
  for (const p of lines) {
    if (!p.bridge) for (const s of flows) if (!s.culvert) { const d = Math.min(...p.line.map(x => distance(x, s.line))) - s.w / 2; if (d < 1.9) wrong.push(`${p.ids} in the water, ${d.toFixed(1)}`); }
    if (Math.min(...p.line.map(([x, y]) => Math.hypot((x - POOL.at[0]) / POOL.r[0], (y - POOL.at[1]) / POOL.r[1]))) < 1.25) wrong.push(`${p.ids} in the pool`);
    for (const [name, h] of Object.entries(HOUSES)) { const put = place(name); for (const [x0, y0, x1, y1] of h.floors[0].rooms.flatMap(r => r.rects)) { const edge = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]].map(put), d = Math.min(...p.line.map(x => distance(x, edge))); if (d < .7) wrong.push(`${p.ids} by the wall of ${name}, ${d.toFixed(1)}`); } }
  }
  assert.deepEqual(wrong, []);
});

test('The deep stream is on the side the game names, with no path in between', () => {
  const lines = PATHS.map(trail), wrong = [];
  for (const [id, dir] of Object.entries(WATERS)) {
    assert(rooms.get(+id).exits.some(e => e.gate === 59 && e.direction === dir), `${id} ${dir}`); const at = SPOTS[id]; let ok = false;
    for (let turn = -20; turn <= 20 && !ok; turn += 5) { const a = (COMPASS[dir] + turn) * Math.PI / 180; for (let d = 1.5; d < 14; d += .25) { const p = [at[0] + Math.sin(a) * d, at[1] + Math.cos(a) * d]; if (flows.some(s => distance(p, s.line) < s.w / 2) || Math.hypot((p[0] - POOL.at[0]) / POOL.r[0], (p[1] - POOL.at[1]) / POOL.r[1]) < 1) { ok = true; break; } if (d > 2.5 && lines.some(l => distance(p, l) < .3)) break; } }
    if (!ok) wrong.push(`${id} ${dir}`);
  }
  assert.deepEqual(wrong, []);
});

test('Rooms do not overlap, and the upper floor stands on the lower one', () => {
  for (const [name, h] of Object.entries(HOUSES)) {
    const inside = (rects, x, y) => rects.filter(([a, b, c, d]) => x > a && x < c && y > b && y < d).length, rects = h.floors.map(f => f.rooms.flatMap(r => r.rects));
    for (let x = -14.95; x < 16; x += .1) for (let y = -15.95; y < 1; y += .1) { const [low, high] = rects.map(r => inside(r, x, y)); assert(low < 2 && high < 2, `${name}: two rooms at ${x.toFixed(2)}, ${y.toFixed(2)}`); assert(!high || low, `${name}: nothing under ${x.toFixed(2)}, ${y.toFixed(2)}`); }
  }
  for (const d of doors) for (const id of d.ids) { const room = roomOf(id); if (room) assert(outward(room.rects, d), `door ${d.ids}`); }
});

test('Every chimney goes up a wall, clear of doors, windows, stairs and eyes', () => {
  const wrong = [];
  for (const [name, h] of Object.entries(HOUSES)) for (const [x, y, w, d, top] of h.chimneys) {
    const over = (p, q, m = 0) => p > x - m && p < x + w + m && q > y - m && q < y + d + m, touch = r => r.rects.some(([a, b, c, e]) => ([a, c].some(v => v > x - .2 && v < x + w + .2) && b < y + d && e > y) || ([b, e].some(v => v > y - .2 && v < y + d + .2) && a < x + w && c > x));
    h.floors.forEach((f, i) => { const here = f.rooms.some(r => r.rects.some(([a, b, c, e]) => a < x + w && c > x && b < y + d && e > y)); if (here && !f.rooms.some(touch)) wrong.push(`${name} ${i}: a stack in the middle of a room, ${[x, y]}`); for (const o of [...f.doors, ...f.windows]) for (const s of [-.5, 0, .5]) for (const [p, q] of [[o.x + s * (o.w ?? .9), o.y], [o.x, o.y + s * (o.w ?? .9)]]) { const n = f.rooms.map(r => outward(r.rects, o)).find(Boolean), along = n[0] ? p === o.x : q === o.y; if (along && over(p, q)) wrong.push(`${name} ${i}: a stack before ${JSON.stringify(o)}`); } });
    for (const s of h.stairs) for (let t = 0; t <= 1; t += .1) if (over(s.from[0] + (s.to[0] - s.from[0]) * t, s.from[1] + (s.to[1] - s.from[1]) * t, s.w / 2)) wrong.push(`${name}: a stack on the stairs`);
    for (const [id, e] of Object.entries(EYES)) if (e.in === name && over(...e.at, .15)) wrong.push(`${id}: the eye is in the stack`); for (const r of h.roofs) if (x < r.rect[2] && x + w > r.rect[0] && y < r.rect[3] && y + d > r.rect[1] && r.top > top - .4 && !r.porch) wrong.push(`${name}: a stack lower than its roof, ${[x, y]}`);
  }
  assert.deepEqual([...new Set(wrong)], []);
});

test('The window of the bedroom looks to the east, and the eye is inside its room', () => {
  const f = HOUSES.basil.floors[1], w = f.windows.find(w => w.gate === 102); assert.deepEqual(outward(f.rooms[0].rects, w), [1, 0]); assert(rooms.get(61).exits.some(e => e.gate === 102 && e.direction === 'E'));
  for (const [id, e] of Object.entries(EYES)) if (e.in) assert(roomOf(+id).rects.some(([a, b, c, d]) => e.at[0] > a && e.at[0] < c && e.at[1] > b && e.at[1] < d), id); void heading;
});

test('The dead woman lies in the mouth of the bridge, and the chip is over the water where the gun is, fifteen feet away', () => {
  const [x, y] = THINGS[46].at, [u, v] = THINGS[92].lair, edge = BRIDGE.y + BRIDGE.inner; assert(x > BRIDGE.x1 && x < BRIDGE.x1 + 2 && Math.abs(y - BRIDGE.y) < BRIDGE.half);
  assert(CHIP.x > BRIDGE.x0 && CHIP.x < BRIDGE.x1 && Math.abs(Math.hypot(CHIP.x - x, edge - y) - 4.57) < .3); assert(Math.abs(u - CHIP.x) < .5 && v > BRIDGE.y + BRIDGE.half); assert(ground(u, v) < WATER);
});
