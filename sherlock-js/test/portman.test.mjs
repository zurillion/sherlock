import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { EYES, HOUSES, STREET, YARD, eye, places } from '../illustrated/area/portman.mjs';
import { PORTMAN, solids } from '../illustrated/area/portman-solids.mjs';

const data = JSON.parse(await readFile(new URL('../data/game.json', import.meta.url), 'utf8')), rooms = new Map(data.rooms.map(r => [r.id, r])), H = HOUSES.portman, all = places(), HERE = [45, 46, 47, 48, 49];
const OUT = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] }, [ground, ...upper] = H.floors, roomOf = id => ground.rooms.find(r => r.id === id), within = ([a, b, c, d], [x, y], m = 0) => x > a + m && x < c - m && y > b + m && y < d - m;
/** The wall of a room a point is on: the direction out of the room. */
const outward = ([x0, y0, x1, y1], { x, y }) => y > y0 && y < y1 ? x === x0 ? 'W' : x === x1 ? 'E' : null : x > x0 && x < x1 ? y === y0 ? 'S' : y === y1 ? 'N' : null : null;

test('The five places of Portman Street are in the plan, and the doors are where the game says', () => {
  assert.deepEqual(Object.keys(all).map(Number), HERE); assert.deepEqual(Object.keys(EYES).map(Number), HERE); let seen = 0;
  for (const id of HERE) for (const e of rooms.get(id).exits) {
    if (!e.target) continue; const door = ground.doors.find(d => d.ids.includes(id) && d.ids.includes(e.target)); if (!HERE.includes(e.target)) { assert(!door); continue; } seen++; assert(door, `${id} ${e.direction}`); assert.equal(door.gate, e.gate, `${id} ${e.direction}`);
    if (id !== 45) assert.equal(outward(roomOf(id).rects[0], door), e.direction, `${id}: the door ${e.gate}`); else { const [u, v] = OUT[e.direction], [x, y] = all[45].at; assert((door.x - x) * u + (door.y - y) * v > 1 && door.x === x, 'before the front door'); }
  }
  assert.equal(seen, 8); assert.deepEqual(ground.doors.filter(d => !d.gate).map(d => d.ids), [['others', 45]], 'one more door than the game has: that of the other tenants');
});

test('The rooms fill the house without overlapping, the upper floors stand on walls, and nothing is cut by a wall', () => {
  const lower = ground.rooms.flatMap(r => r.rects), count = (list, p) => list.filter(q => within(q, p)).length;
  for (let x = -.95; x < 10; x += .1) for (let y = -15.95; y < 1; y += .1) { const low = count(lower, [x, y]); assert(low < 2, `two rooms at ${x}, ${y}`); for (const f of upper) { const high = count(f.rooms.flatMap(r => r.rects), [x, y]); assert(high < 2 && (!high || low), `floor at ${x}, ${y}`); } }
  for (const f of H.floors) for (const o of [...f.doors, ...f.windows]) { const half = (o.w ?? .9) / 2, on = f.rooms.flatMap(r => r.rects).filter(q => outward(q, o)); assert(on.length, JSON.stringify(o)); for (const q of on) { const k = 'NS'.includes(outward(q, o)) ? 0 : 1, at = [o.x, o.y][k]; assert(at - half > q[k] + .1 && at + half < q[k + 2] - .1, `${JSON.stringify(o)} runs into a corner`); } assert(o.top < f.h, 'under the ceiling'); }
  for (const f of H.floors) for (const list of [f.doors, f.windows]) for (const [i, a] of list.entries()) for (const b of list.slice(0, i)) assert(a.y !== b.y || a.x === b.x || Math.abs(a.x - b.x) > ((a.w ?? .9) + (b.w ?? .9)) / 2 + .2, `${a.x} and ${b.x} touch`);
});

test('The chimneys stand on walls, away from doors, windows and eyes, and above the roofs', () => {
  for (const [x, y, w, d, top] of H.chimneys) {
    const over = (p, q, m = .1) => p > x - m && p < x + w + m && q > y - m && q < y + d + m;
    assert(ground.rooms.some(r => r.rects.some(([a, b, c, e]) => [a, c].some(v => v > x && v < x + w) && b < y && e > y + d)), `a stack at ${x}, ${y} stands on no wall`);
    for (const f of H.floors) for (const o of [...f.doors, ...f.windows]) { const flat = f.rooms.some(r => r.rects.some(q => 'NS'.includes(outward(q, o) ?? '-'))); for (const s of [-.5, 0, .5]) assert(!over(o.x + (flat ? s * o.w : 0), o.y + (flat ? 0 : s * o.w)), `a stack before ${JSON.stringify(o)}`); }
    for (const e of Object.values(EYES)) assert(!over(...e.at)); for (const r of H.roofs) if (x < r.rect[2] && x + w > r.rect[0] && y < r.rect[3] && y + d > r.rect[1]) assert(top > r.top + .5, 'above the roof');
  }
});

test('Every eye is in its place at the height of a person, and the street has room for who stands in it', () => {
  for (const id of HERE) { const e = EYES[id], c = eye(id); if (e.in) { assert(within(roomOf(id).rects[0], e.at, .3), `${id}`); assert.equal(+(c.at[2] - H.z).toFixed(2), 1.62); } else { assert(e.at[1] > STREET.kerb && e.at[1] < STREET.far, 'on the roadway'); assert.equal(c.at[2], 1.62); } }
  assert(all[45].at[1] > STREET.area && all[45].at[1] < STREET.kerb, 'on the pavement, past the railings'); const [x0, y0, x1, y1] = YARD.rect; assert(y1 === -11 && x0 === 0 && x1 === 9.4 && YARD.mews[0] < y0);
});

test('The model of the house is made of whole faces, and has a word for every place', () => {
  const { faces, lines } = solids(), who = new Set(faces.map(f => f.who)); assert(faces.length > 1000 && lines.length > 1000);
  for (const f of faces) { assert(f.p.length > 2 && f.p.flat().every(Number.isFinite), f.who); assert.match(f.c, /^#[0-9a-f]{6}$/i); }
  for (const name of ['strada', 'marciapiede', 'inferriata sulla strada', 'cortile', 'case di Portman Street', H.name]) assert(who.has(name), name);
  assert.deepEqual(Object.keys(PORTMAN.notes).map(Number), [0, ...HERE]); assert.deepEqual(PORTMAN.groups.flatMap(([, ids]) => ids), HERE); assert.equal(PORTMAN.live, false);
});
