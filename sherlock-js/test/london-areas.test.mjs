import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { AREAS } from '../illustrated/area/areas.mjs';
import { PLACE as whole, eye as eyeOf, foot } from '../illustrated/area/plans.mjs';

const data = JSON.parse(await readFile(new URL('../data/game.json', import.meta.url), 'utf8')), rooms = new Map(data.rooms.map(r => [r.id, r]));
// The areas of London with a frame of their own: the plan, the pictures of the open air with where people stand, and the places.
const LONDON = {
  // Lestrade never comes to Baker Street: his picture is not in that of the road.
  baker: { plan: await import('../illustrated/area/baker.mjs'), art: await import('../illustrated/art/street.mjs'), here: [5, 6, 7, 8, 9], who: ['holmes', 'watson'] },
  camden: { plan: await import('../illustrated/area/camden.mjs'), art: await import('../illustrated/art/camden-street.mjs'), here: [32, 33, 34, 35, 36, 37, 38, 39, 102] },
  sidmouth: { plan: await import('../illustrated/area/sidmouth.mjs'), art: await import('../illustrated/art/sidmouth-street.mjs'), here: [40, 41, 42, 43, 44] },
  parliament: { plan: await import('../illustrated/area/parliament.mjs'), art: await import('../illustrated/art/parliament-street.mjs'), here: [10, 11] },
  slater: { plan: await import('../illustrated/area/slater.mjs'), art: await import('../illustrated/art/slater-street.mjs'), here: [12, 13] },
  // The pictures of King's Cross are in two files.
  kingscross: { plan: await import('../illustrated/area/kingscross.mjs'), art: { STAND: { ...(await import('../illustrated/art/kings-cross.mjs')).STAND, ...(await import('../illustrated/art/platforms.mjs')).STAND } }, here: [18, 19, 20, 21, 22, 23] },
  aldersgate: { plan: await import('../illustrated/area/aldersgate.mjs'), art: await import('../illustrated/art/aldersgate-street.mjs'), here: [14, 15, 16, 17] },
  paddington: { plan: await import('../illustrated/area/paddington.mjs'), art: await import('../illustrated/art/paddington-street.mjs'), here: [24, 25, 26, 27] },
  oldmill: { plan: await import('../illustrated/area/oldmill.mjs'), art: await import('../illustrated/art/old-mill.mjs'), here: [103] },
  victoria: { plan: await import('../illustrated/area/victoria.mjs'), art: await import('../illustrated/art/victoria-street.mjs'), here: [28, 29, 30, 31] },
};
const WAY = Object.fromEntries(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'].map((d, i) => [d, i * 45])), bearing = ([x, y]) => (Math.atan2(x, y) * 180 / Math.PI + 360) % 360, apart = (a, b) => Math.abs((a - b + 540) % 360 - 180);
const within = ([a, b, c, d], [x, y], m = 0) => x > a + m && x < c - m && y > b + m && y < d - m, wallOf = ([x0, y0, x1, y1], { x, y }) => y > y0 && y < y1 ? x === x0 ? [-1, 0] : x === x1 ? [1, 0] : null : x > x0 && x < x1 ? y === y0 ? [0, -1] : y === y1 ? [0, 1] : null : null;

for (const [key, { plan, art, here, who: people = ['holmes', 'watson', 'lestrade'] }] of Object.entries(LONDON)) {
  const houses = Object.entries(plan.HOUSES ?? {}), all = plan.places(), floors = houses.flatMap(([name, H]) => H.floors.map((f, n) => ({ name, H, f, n }))), roomOf = id => floors.flatMap(({ f, H, name, n }) => f.rooms.filter(r => r.id === id).map(r => ({ r, f, H, name, n })))[0], north = p => { const [a, b] = plan.T(p), [c, d] = plan.T([0, 0]); return [a - c, b - d]; };

  test(`${key}: every place of the game is there, and its ways out go where the game says`, () => {
    assert.deepEqual(Object.keys(all).map(Number).sort((a, b) => a - b), here); assert.deepEqual(Object.keys(plan.EYES).map(Number).sort((a, b) => a - b), here); for (const id of here) assert(whole[id], `${id}`);
    for (const id of here) for (const e of rooms.get(id).exits) {
      if (!e.target || !here.includes(e.target) || !(e.direction in WAY)) continue; const way = WAY[e.direction], name = `${id} ${e.direction}`, H = roomOf(id) ?? roomOf(e.target);
      const door = H?.f.doors.find(d => d.ids.includes(id) && d.ids.includes(e.target)) ?? H?.f.windows.find(w => e.gate && w.gate === e.gate); if (H && door?.gate) assert.equal(door.gate, e.gate || rooms.get(e.target).exits.find(b => b.target === id)?.gate, name); if (H) assert(door, name);
      // A door may be known to the game from one side only, as the hidden one of the den: then that side says which it is.
      // From a room the way is that of the wall; in the open air it is where the door, or the next place, is seen.
      if (roomOf(id)) { const out = roomOf(id).r.rects.map(q => wallOf(q, door)).find(Boolean), t = (H.H.turn - (plan.TURN ?? 0)) * Math.PI / 180, [u, v] = out, d = north([u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)]); assert(apart(bearing(d), way) < 1, name); }
      else { const a = all[id].at, b = door ? plan.place(H.name)([door.x, door.y]) : all[e.target].at; assert(apart(bearing([b[0] - a[0], b[1] - a[1]]), way) < 50, `${name}: ${bearing([b[0] - a[0], b[1] - a[1]]).toFixed(0)}`); }
    }
  });

  test(`${key}: no two rooms share a floor, no opening runs into a corner, and the chimneys stand on walls`, () => {
    for (const { f, H, name } of floors) {
      const list = f.rooms.flatMap(r => r.rects); for (const [i, a] of list.entries()) for (const b of list.slice(0, i)) assert(Math.min(a[2], b[2]) - Math.max(a[0], b[0]) < 1e-6 || Math.min(a[3], b[3]) - Math.max(a[1], b[1]) < 1e-6, `${name}: ${a} on ${b}`);
      const holes = [...f.doors, ...f.windows]; for (const o of holes) { const half = (o.w ?? .9) / 2, on = f.rooms.filter(r => r.rects.some(q => wallOf(q, o))); assert(on.length, `${name}: ${JSON.stringify(o)} is on no wall`); for (const r of on) for (const q of r.rects.filter(q => wallOf(q, o))) { const k = wallOf(q, o)[1] ? 0 : 1, at = [o.x, o.y][k]; assert(at - half > q[k] + .05 && at + half < q[k + 2] - .05, `${name}: ${JSON.stringify(o)} runs into a corner`); assert(o.top < (r.h ?? f.h), `${name}: under the ceiling`); } }
      for (const l of [f.doors, f.windows]) for (const [i, a] of l.entries()) for (const b of l.slice(0, i)) { const k = a.y === b.y ? 'x' : a.x === b.x ? 'y' : null; if (k) assert(Math.abs(a[k] - b[k]) > ((a.w ?? .9) + (b.w ?? .9)) / 2 + .1, `${name}: ${a.x},${a.y} and ${b.x},${b.y} touch`); }
      for (const [x, y, w, d, top] of H.chimneys ?? []) { const over = ([p, q], m = .05) => p > x - m && p < x + w + m && q > y - m && q < y + d + m; for (const o of holes) { const flat = f.rooms.some(r => r.rects.some(q => wallOf(q, o)?.[1])); for (const s of [-.5, 0, .5]) assert(!over([o.x + (flat ? s * o.w : 0), o.y + (flat ? 0 : s * o.w)]), `${name}: a stack before ${JSON.stringify(o)}`); } for (const id of here) if (plan.EYES[id].in === name) assert(!over(plan.EYES[id].at), `${id}: the eye is in a stack`); for (const r of H.roofs) if (x < r.rect[2] && x + w > r.rect[0] && y < r.rect[3] && y + d > r.rect[1]) assert(top > (r.top ?? r.low) + .4, `${name}: above the roof`); }
    }
  });

  test(`${key}: the eyes are at the height of a person, and who stands in the open air is not in a wall, nor on somebody else`, () => {
    for (const id of here) { const e = plan.EYES[id], R = roomOf(id), c = eyeOf(id); if (R) assert(R.r.rects.some(q => within(q, e.at, .2)), `${id}: the eye is in a wall`); assert(c.at.every(Number.isFinite)); if (e.z === undefined) assert.equal(+(c.at[2] - (R ? foot(id).z : plan.level(e.at))).toFixed(2), 1.62, `${id}`); }
    for (const [id, spots] of Object.entries(art.STAND)) { const list = Object.entries(spots); assert(people.every(w => spots[w]), id); for (const [i, [who, p]] of list.entries()) { assert.equal(plan.closed(plan.T(p)), null, `${id}: ${who} is in the ${plan.closed(plan.T(p))}`); for (const [other, q] of list.slice(0, i)) assert(Math.hypot(p[0] - q[0], p[1] - q[1]) > .5, `${id}: ${who} is on ${other}`); } }
    for (const id of here) if (!roomOf(id)) assert(art.STAND[id], `${id}: nobody could be seen here`);
  });

  test(`${key}: the model is made of whole faces, and has a word for every place`, () => {
    const A = AREAS[key], { faces, lines } = A.solids(), who = new Set(faces.map(f => f.who)); assert(faces.length > 800 && lines.length > 400);
    for (const f of faces) { assert(f.p.length > 2 && f.p.flat().every(Number.isFinite), f.who); assert.match(f.c, /^#[0-9a-f]{6}$/i); } for (const g of plan.GROUNDS) assert(who.has(g.who), g.who);
    assert.deepEqual(Object.keys(A.notes).map(Number).sort((a, b) => a - b), [0, ...here]); assert.deepEqual(A.groups.flatMap(([, ids]) => ids).sort((a, b) => a - b), here);
  });
}

test('camden: one cannot walk from the front yard to the back one, which in the game has no way out but the kitchen', () => {
  assert.deepEqual(rooms.get(39).exits.filter(e => e.target).map(e => e.target), [36]);
  const { BLOCKS, HOUSES, SCREENS, SPOTS, WALLS } = LONDON.camden.plan, step = .1, half = .15, area = [-12, -6, 14, 24];
  const walls = WALLS.map(({ a, b }) => [Math.min(a[0], b[0]) - .115, Math.min(a[1], b[1]) - .115, Math.max(a[0], b[0]) + .115, Math.max(a[1], b[1]) + .115]), solid = [...HOUSES.camden.floors[0].rooms.flatMap(r => r.rects), ...BLOCKS.map(b => b.rect), ...walls];
  // A person thirty centimetres wide tries every step of a grid.
  const reaches = shut => {
    const list = [...solid, ...shut.map(s => s.rect)], cell = p => p.map(v => Math.round(v / step)), goal = String(cell(SPOTS[39])), seen = new Set(), left = [cell(SPOTS[102])];
    while (left.length) { const [i, j] = left.pop(); if (`${i},${j}` === goal) return true; for (const next of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { const p = next.map(v => v * step); if (seen.has(String(next)) || !within(area, p) || list.some(r => within(r, p, -half))) continue; seen.add(String(next)); left.push(next); } } return false;
  };
  assert.equal(reaches(SCREENS), false); for (const one of SCREENS) assert.equal(reaches([one]), true, 'both sides of the house have a passage');
});
