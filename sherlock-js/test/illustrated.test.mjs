import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SCENES, LIGHTS } from '../illustrated/art/scenes.mjs';
import { PORTRAITS, catalogue } from '../illustrated/art/portraits.mjs';
import { Scene } from '../illustrated/art/kit.mjs';
import { audit } from '../illustrated/check.mjs';
import { Stock } from '../illustrated/art/stock.mjs';
import { carriages } from '../illustrated/art/carriages.mjs';
import { metropolitan } from '../illustrated/art/metropolitan.mjs';
import { single } from '../illustrated/art/single.mjs';
import { DRESS, Interior, PEOPLE, TOWARDS, cameraOf, whereIs } from '../illustrated/art/interior.mjs';
import { KNOTS } from '../illustrated/art/pile.mjs';
import { whereabouts } from '../illustrated/art/country.mjs';
import { waysOut } from '../illustrated/area/exits.mjs';
import { POSTS, slots } from '../illustrated/area/cast.mjs';
import { THINGS, flowers, plants } from '../illustrated/area/garden.mjs';
import { SPOTS, WALLS, eye } from '../illustrated/area/leatherhead.mjs';
import { EYES as FLAT } from '../illustrated/area/portman.mjs';

const image = (scene, light) => readFile(new URL(`../illustrated/images/${scene.key}-${light.key}.svg`, import.meta.url), 'utf8');
const marks = (svg, name) => [...new Set([...svg.matchAll(new RegExp(`data-${name}="(\\d+)"`, 'g'))].map(m => +m[1]))].sort((a, b) => a - b);
// Things and doors of the game that each picture must keep apart from its background.
const LAYERS = { 8: { object: [22, 23, 24], gate: [21] }, 9: { object: [14, 101], gate: [] }, 7: { object: [], gate: [21] }, 6: { object: [], gate: [] }, 5: { object: [], gate: [19] }, 1: { object: [], gate: [] }, ...Object.fromEntries([2, 3, 18, 19, 20, 21, 22, 23, 50, 53, 54, 55, 104].map(room => [room, { object: [], gate: [] }])), 105: { object: [6, 104], gate: [] } };
// The houses of Leatherhead: also what shows through a door, an opening or the hole of the stairs.
const HOUSES = { 56: [[76, 77], [19, 69]], 57: [[90], [50, 69, 89]], 58: [[90], [89]], 59: [[], [50, 74]], 61: [[76, 77, 78], [102]], 64: [[60], [45, 48]], 65: [[], [50]], 66: [[], []], 67: [[60], [48, 49]], 68: [[60], [49, 50]], 69: [[61], [52, 54]], 70: [[], [51, 53, 55]], 71: [[], [55]], 72: [[61, 64, 65], [54, 56, 62]], 73: [[61], [51, 56]], 74: [[], [52]], 75: [[], [53]], 94: [[67, 71, 72], [66, 68]], 95: [[67, 71], [66]], 96: [[], [19, 49, 69]], 97: [[71, 72], [68, 69]], 98: [[], [50]], 99: [[], [49, 50]], 100: [[], [70]], 101: [[], [70]] };
// The places in the open air of Leatherhead: only what is seen from there has a layer.
const OPEN = { 51: [[], [19]], 52: [[], [73, 75]], 60: [[], [74]], 62: [[], []], 63: [[], [45]], ...Object.fromEntries(Array.from({ length: 18 }, (_, i) => [76 + i, [[], []]])), 81: [[], [75]], 88: [[46, 47], []], 93: [[], [19]] };
// Portman Street, and the rooms of Tricia Fender.
const PORTMAN = { 45: [[], [103]], 46: [[], [55, 103]], 47: [[87, 88], [50, 51, 55, 86]], 48: [[], [50]], 49: [[], [51]] };
// The other streets and stations of London, and the houses that open on them.
const LONDON = { 32: [[], [91]], 33: [[], [45, 91]], 34: [[82], [49, 50, 55]], 35: [[85], [45, 79]], 36: [[], [50, 74]], 37: [[], [49]], 38: [[82, 83], [55]], 39: [[80, 81], [74]], 102: [[], [79]], 40: [[], [48]], 41: [[], [48, 55]], 42: [[], [55]], 43: [[], [48]], 44: [[], [48]], 10: [[], []], 11: [[], []], 12: [[], [29]], 13: [[], [29]], 14: [[], []], 15: [[], []], 16: [[], []], 17: [[], []], 24: [[], []], 25: [[], []], 26: [[], []], 27: [[], []], 28: [[], []], 29: [[], []], 30: [[], []], 31: [[], []], 103: [[], []] }, CITY = [103, 10, 11, 12, 14, 16, 17, 24, 26, 27, 28, 30, 31, 32, 39, 40, 45, 102], RANKS = [5, 10, 12, 14, 18, 24, 28, 32, 40, 45], POLICE = [18, 50, 103]; // Where hansoms wait, and where the cab of the police does.
const ROOMS = Object.keys({ ...HOUSES, ...PORTMAN, ...LONDON }).map(Number).filter(id => !CITY.includes(id));
for (const [room, [object, gate]] of Object.entries({ ...HOUSES, ...OPEN, ...PORTMAN, ...LONDON })) LAYERS[room] = { object, gate };

for (const scene of SCENES) test(`${scene.name}: the published pictures are the ones the drawing makes`, async () => {
  for (const light of LIGHTS) {
    KNOTS.length = 0; const svg = scene.draw(light.key); assert.deepEqual(KNOTS, [], 'nothing hides another in a circle');
    assert(svg === await image(scene, light), `run node illustrated/build.mjs ${scene.key} ${light.key}`);
    assert(!/NaN|undefined|Infinity/.test(svg), 'every coordinate is a number');
    assert(!/<script|<image|<foreignObject|(?:href|src)="(?!#)/.test(svg), 'the picture stands alone');
    for (const kind of ['object', 'gate']) assert.deepEqual(marks(svg, kind), LAYERS[scene.room][kind]);
    for (const id of LAYERS[scene.room].gate) for (const state of ['closed', 'open']) assert(svg.includes(`data-gate="${id}" data-state="${state}"`));
  }
});

const EXITS = JSON.parse(await readFile(new URL('../illustrated/images/exits.json', import.meta.url), 'utf8')), ROOM_EXITS = Object.fromEntries(JSON.parse(await readFile(new URL('../data/game.json', import.meta.url), 'utf8')).rooms.map(r => [r.id, r.exits]));
for (const scene of SCENES) test(`${scene.name}: the picture is possible, nothing covers what stands nearer, no hidden edge shows`, () => {
  const map = {}; for (const light of LIGHTS) assert.deepEqual(audit(scene.draw, light.key, false, light.key === 'morning' ? map : {}).filter(f => f.cells > 20), [], `run node illustrated/check.mjs ${scene.key}`);
  // The same measure says which exits show, and where one clicks them.
  assert.deepEqual(EXITS[scene.room] ?? [], waysOut(scene.room, ROOM_EXITS[scene.room] ?? [], map.depth), `run node illustrated/build.mjs exits`);
});

test('The check of the pictures does see a mistake: a far box painted over a near one', () => {
  const pair = order => () => { const s = new Scene({ camera: { at: [0, 0, 1.6], f: 800, hy: 360, cx: 800 }, seed: 1 }); for (const y of order) s.box([-.5, y, 0], [1, 1, 1.5], '#888888'); };
  assert.deepEqual(audit(pair([7, 4])), []); assert(audit(pair([4, 7])).some(f => f.kind === 'covers'));
});

/** The figures of a picture, as who/at/pose with the newspaper; all of them must start hidden. */
const figures = svg => [...new Set([...svg.matchAll(/<g ([^>]*data-who=[^>]*)>/g)].map(([, tag]) => {
  const get = name => tag.match(new RegExp(`data-${name}="([^"]*)"`))?.[1]; assert.match(tag, /display="none"/); return [get('who'), get('at'), get('pose'), get('paper')].filter(Boolean).join('/'); }))].sort();
const STANDING = ['0/standing/alone', '1/standing/alone', '100/standing/alone', '3/standing/alone/no', '3/standing/alone/yes'];
// Where the timetable of the game takes the others.
const BASIL = [1, 3, 10, 11, 18, 19, 20, 21, 22, 23, 28, 29, 30, 32, 33, 34, 35, 36, 37, 38, 39, 102, 50, 51, 53, 54, 55, 56, 61, 67, 92, 103], MAJOR = [1, 10, 11, 12, 13, 40, 41, 42, 43, 44, 50, 51, 52, 92, 93, 94, 96, 97], ELEVEN = [50, 92, 93, 94, 96, 97, 104], TWELVE = [50, 62, 76, 77, 78, 88, 89, 104];
const GARDENER = [63, 64, 65, 67, 68, ...Array.from({ length: 16 }, (_, i) => 76 + i)], COOK = [65, 66, 68], MAID = [65], GERMAN = [1, 3, 18, 19, 20, 21, 22, 23, 28, 29, 30, 50, 53, 54, 55, 103];
// Her own rooms, and where Holmes can take Tricia Fender, also when she is Mrs Jones.
const TRICIA = [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 102, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 104, ...Array.from({ length: 10 }, (_, i) => 92 + i)];
const LESTRADE = '2/standing/alone', STRAKER = '4/standing/alone', LEATHERHEAD = [50, 53, 54, 55, 103, 104, ...Object.keys({ ...HOUSES, ...OPEN }).map(Number)], aboard = at => [...STANDING, LESTRADE].map(figure => figure.replace('standing', at));
const SEATED = [23, 24].flatMap(chair => [...[0, 1, 100].flatMap(who => [`${who}/${chair}/alone`, `${who}/${chair}/under`]), ...['alone', 'lap'].flatMap(pose => ['', '/no', '/yes'].map(paper => `3/${chair}/${pose}${paper}`))]);

test('Every scene holds Holmes under each identity, Watson and the others wherever the game takes them, hidden until it needs them', async () => {
  for (const scene of SCENES) for (const light of LIGHTS) {
    const svg = await image(scene, light); const at = { 1: 'cab', 2: 'train', 3: 'train', 105: 'train' }[scene.room] ?? 'standing', guests = [[6, BASIL], [7, MAJOR], [8, GARDENER], [9, COOK], [10, MAID], [11, ELEVEN], [12, TWELVE], [13, TRICIA], [95, TRICIA], [104, GERMAN]].filter(([, rooms]) => rooms.includes(scene.room)).map(([who]) => `${who}/${at}/alone`);
    assert.deepEqual(figures(svg), [...guests, ...(ELEVEN.includes(scene.room) ? ['11/standing/hurt'] : []), ...(scene.room === 92 ? ['11/ground/out'] : []), ...(scene.room === 61 ? ['6/76/asleep'] : []), ...(scene.room === 67 ? ['5/standing/alone', '5/standing/sobbing', '5/standing/night', '5/60/alone', '5/60/night'] : []), ...(scene.room === 74 ? ['5/bed/asleep'] : []), ...(scene.room === 1 ? aboard('cab') : scene.room < 4 ? aboard('train') : scene.room === 105 ? [...aboard('train'), '4/train/alone'] : [...STANDING, ...(scene.room === 8 ? SEATED : []), ...(scene.room >= 10 ? [LESTRADE] : []), ...(LEATHERHEAD.includes(scene.room) ? [STRAKER] : [])])].sort(), scene.key);
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length, 'no two layers share a clip');
  }
});

test('Either cab can wait in front or behind, and either driver looks in through the roof', async () => {
  for (const scene of SCENES) for (const light of LIGHTS) {
    const svg = await image(scene, light), found = new Set([...svg.matchAll(/<g ([^>]*data-cab=[^>]*)>/g)].map(([, tag]) => { assert.match(tag, /display="none"/); return tag.match(/data-cab="(\d+)" data-slot="(\w+)"/).slice(1).join('/'); }));
    assert.deepEqual([...found].sort(), scene.room === 1 ? ['30/inside', '33/inside'] : [...POLICE.includes(scene.room) ? ['109/police'] : [], ...RANKS.includes(scene.room) ? ['30/back', '30/front', '33/back', '33/front'] : []], scene.key);
    const drivers = [...svg.matchAll(/data-driver="(\d+)"/g)].map(m => m[1]).sort(); assert.deepEqual(drivers, scene.room === 1 ? ['31', '34'] : [...POLICE.includes(scene.room) ? ['11'] : [], ...RANKS.includes(scene.room) ? ['31', '31', '34', '34'] : []]);
    assert.deepEqual([...new Set([...svg.matchAll(/data-ride="(\w+)"/g)].map(m => m[1]))].sort(), { 1: ['moving', 'still'], 2: ['moving', 'still'], 3: ['moving', 'shunting', 'still'], 105: ['mill', 'moving', 'still'] }[scene.room] ?? [], scene.key);
  }
});

test('Only the platforms have trains, near and far, and none shows before the game says so', async () => {
  for (const scene of SCENES) for (const light of LIGHTS) {
    const found = [...(await image(scene, light)).matchAll(/<g ([^>]*data-train=[^>]*)>/g)].map(([, tag]) => { assert.match(tag, /display="none"/); return tag.match(/data-train="(\w+)"/)[1]; });
    assert.deepEqual([...new Set(found)].sort(), [16, 17, 20, 21, 22, 23, 26, 27, 30, 31, 54, 55].includes(scene.room) ? ['far', 'near'] : [], scene.key);
  }
});

test('The trains are solid: no piece hides another in a circle, and every axle has a wheel at each end', t => {
  const wheels = t.mock.method(Stock.prototype, 'wheel'), count = () => { const l = wheels.mock.calls.map(c => [c.arguments[0].toFixed(2), c.arguments[2]]); wheels.mock.resetCalls(); return l; };
  const TRAINS = { metropolitan: [4, 1, 4.85, metropolitan], single: [7, -1, 4.85, single], 'Metropolitan carriages': [2, 1, 8.35, (s, place) => carriages(s, place, 0, { kind: 'met', count: 1, tail: true })], 'Great Northern carriages': [3, -1, 8.35, (s, place) => carriages(s, place, 0, { kind: 'gnr', count: 1, tail: true })] };
  for (const [name, [axles, side, x, draw]] of Object.entries(TRAINS)) {
    const s = new Scene({ camera: { at: [0, 0, 1.6], f: 720, hy: 424, cx: side > 0 ? 590 : 1010 } }), { knots } = draw(s, { x: side * x, y: x > 5 ? 9 : 4.9, z: -.62, side });
    assert.deepEqual(knots, [], name); const seen = count(), at = near => seen.filter(w => w[1] === near).map(w => w[0]).sort();
    assert.equal(seen.length, 2 * axles, name); assert.deepEqual(at(true), at(false), name);
  }
});

test('In the houses nobody stands in the furniture, and the doors are those of the game', async () => {
  const data = JSON.parse(await readFile(new URL('../data/game.json', import.meta.url), 'utf8')), rooms = new Map(data.rooms.map(r => [r.id, r]));
  const inside = (q, p) => { let c = false; q.forEach((a, i) => { const b = q[(i + 1) % q.length]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; }); return c; };
  const far = (q, p) => inside(q, p) ? 0 : Math.min(...q.map((a, i) => { const b = q[(i + 1) % q.length], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v || 1))); return Math.hypot(p[0] - a[0] - u * t, p[1] - a[1] - v * t); }));
  for (const id of ROOMS) {
    const s = new Scene({ camera: cameraOf(id), seed: id, cull: true }), room = new Interior(s, id), who = [...new Map(PEOPLE[id].map(q => [q.at.join(), q.at])).values()]; DRESS[id](room); room.stairs(); assert.equal(who.length, (id in FLAT ? 4 : id in LONDON ? 3 + [BASIL, MAJOR, TRICIA, GERMAN].filter(rooms => rooms.includes(id)).length : 4 + [BASIL, MAJOR, GARDENER, COOK, MAID, ELEVEN, [67], [95, 98, 99, 101]].filter(rooms => rooms.includes(id)).length), `room ${id}`);
    who.forEach((p, i) => {
      for (const q of room.pile.parts) assert(q.z[0] > 1.7 || far(q.foot, p) > .2, `${id}: ${p} is in ${q.name}`); assert(whereIs(id).room.rects.some(([a, b, c, d]) => p[0] > a + .2 && p[0] < c - .2 && p[1] > b + .2 && p[1] < d - .2), `${id}: ${p} is in a wall`);
      const [x, y] = s.view([...p, 0]); assert(y > .8 && (Math.abs(x) + .3) / y * s.camera.f < 800, `${id}: ${p} is not wholly in the picture`); for (const o of who.slice(0, i)) assert(Math.hypot(o[0] - p[0], o[1] - p[1]) > .5, `${id}: two people at ${p}`);
    });
    const [, gates] = HOUSES[id] ?? PORTMAN[id] ?? LONDON[id]; for (const e of rooms.get(id).exits) if (e.gate && ![20, 44].includes(e.gate)) assert(gates.includes(e.gate), `room ${id} has no door ${e.gate}`);
  }
});

test('In the library nobody hides the body on the sofa, and all look at it', () => {
  const id = 94, s = new Scene({ camera: cameraOf(id), seed: id, cull: true }), room = new Interior(s, id); DRESS[id](room); const sofa = room.pile.parts.find(q => q.name === 'couch').foot.map(p => s.view([...p, 0])), across = sofa.map(([x, y]) => x / y), [left, right] = [Math.min(...across), Math.max(...across)], bodies = PEOPLE[id];
  const [x, y] = s.view([...TOWARDS[id], 0]); assert(x / y > left && x / y < right, 'what they look at is the sofa'); assert.deepEqual([...new Set(bodies.map(q => q.who))].sort((a, b) => a - b), [0, 1, 2, 3, 4, 7, 11, 13, 95, 100]);
  // Half a figure is .3 m wide, with its elbows and a cane.
  for (const { who, at } of bodies) { const [x, y] = s.view([...at, 0]); assert((x - .3) / y > right || (x + .3) / y < left, `${who} stands before the sofa`); }
  // Drawn looking to the right, a figure is turned round if what it looks at is on the left.
  const svg = SCENES.find(s => s.key === 'jones-library').draw('morning'), turned = new Map([...svg.matchAll(/<g [^>]*data-who="(\d+)"[^>]*>\s*(?:<(?:path|ellipse)[^>]*\/>\s*)*<g transform="[^"]*?scale\((-?)/g)].map(m => [+m[1], m[2] === '-'])); assert(turned.size > 8);
  for (const { who, at } of bodies) if (turned.has(who)) { const [x, y] = s.view([...at, 0]); assert.equal(turned.get(who), x / y > right, `${who} looks at the sofa`); }
});

test('The forty-eight places of Leatherhead are all drawn', async () => {
  const data = JSON.parse(await readFile(new URL('../data/game.json', import.meta.url), 'utf8')), here = data.rooms.map(r => r.id).filter(id => id >= 50 && id <= 101), drawn = new Set(SCENES.map(s => s.room));
  assert.deepEqual(here.filter(id => !drawn.has(id)), []); assert.equal(Object.keys({ ...HOUSES, ...OPEN }).length, 48);
});

test('Outside, everybody stands on the same side of the walls as the place itself, in the picture and in the model, and in front of the two gates there is room', () => {
  const cross = (p, q, a, b) => { const side = ([a, b], [c, d], [x, y]) => (c - a) * (y - b) - (d - b) * (x - a); return side(p, q, a) * side(p, q, b) < 0 && side(a, b, p) * side(a, b, q) < 0; };
  for (const id of Object.keys(OPEN).map(Number)) {
    const all = Object.entries(whereabouts(id)), here = SPOTS[id]; assert(!WALLS.some(w => cross(here, eye(id).at, w.a, w.b)), `${id}: the eye`);
    for (const [who, p] of all) for (const w of WALLS) assert(!cross(here, p, w.a, w.b), `${id}: ${who} is across a wall`); for (const { at } of slots(id)) for (const w of WALLS) assert(!cross(here, at, w.a, w.b), `${id}: a place across a wall`);
    for (const [i, [who, p]] of all.entries()) for (const [other, q] of all.slice(0, i)) assert(Math.hypot(p[0] - q[0], p[1] - q[1]) > .5, `${id}: ${who} is on ${other}`);
    // Nobody treads on the policeman who lies there, whole and in the frame.
    const { room, down } = POSTS[11]; if (id !== room) continue; for (const [who, p] of all) if (who !== 'eleven') assert(Math.hypot(Math.max(0, Math.abs(p[0] - down[0]) - 1), p[1] - down[1]) > .5, `${who} is on the policeman`);
    const s = new Scene({ camera: eye(id) }); for (const m of [-1.1, 1.1]) { const [x, y] = s.project([down[0] + m, down[1], 0]); assert(x > 0 && x < s.width && y < s.height - 40, 'he is in the picture'); }
  }
});

test('The gardens are the same in the model and in the pictures: every kind of tree, flower and thing has a body in both', async () => {
  const art = Object.fromEntries(await Promise.all(['plants', 'garden-things', 'country'].map(async f => [f, await readFile(new URL(`../illustrated/art/${f}.mjs`, import.meta.url), 'utf8')]))), { solids } = await import('../illustrated/area/solids.mjs'), who = new Set(solids().faces.map(f => f.who));
  for (const kind of new Set([...plants(), ...flowers()].map(p => p.kind))) assert.match(art.plants, new RegExp(`\\b${kind}\\(g`), kind); for (const { name } of [...plants().filter(p => p.name), ...Object.values(THINGS)]) assert(who.has(name), name);
  const { MAKE } = await import('../illustrated/art/garden-things.mjs'); assert.deepEqual(Object.keys(THINGS).filter(k => !MAKE[k]), []); assert.match(art.country, /from '\.\.\/area\/garden\.mjs'/);
});

test('Holmes and Basil have two ways to hold a cane, on their feet and in a train, and a picture starts with the hand over the knob', async () => {
  const ways = async key => { const svg = await image({ key }, LIGHTS[0]); let who; const found = {};
    for (const [, tag] of svg.matchAll(/<g ([^>]*data-(?:who|grip)=[^>]*)>/g)) { const grip = tag.match(/data-grip="([^"]*)"/)?.[1]; if (!grip) { who = tag.match(/data-who="([^"]*)"/)[1]; continue; } assert.equal(/display="none"/.test(tag), grip === 'shaft', key); (found[who] ??= new Set()).add(grip); }
    return Object.fromEntries(Object.entries(found).map(([who, set]) => [who, [...set].sort()])); };
  const both = ['knob', 'shaft']; for (const key of ['leatherhead-main-street', 'country-train']) assert.deepEqual(await ways(key), { 0: both, 6: both }, key);
  assert.deepEqual(await ways('baker-street-room'), {});
});

test('Every way of holding a cane belongs to somebody the page can ask for', async () => {
  for (const scene of SCENES) { const open = []; for (const [tag] of (await image(scene, LIGHTS[0])).matchAll(/<g\b[^>]*>|<\/g>/g)) { if (tag === '</g>') { open.pop(); continue; } if (!tag.endsWith('/>')) open.push(tag); if (tag.includes('data-grip=')) assert(open.some(t => t.includes('data-who=')), `${scene.key}: a cane of nobody`); } }
});

test('The preview has a name for everything that can be hidden or opened', async () => {
  const page = await readFile(new URL('../illustrated/gallery.html', import.meta.url), 'utf8'), names = list => new Set([...page.match(new RegExp(`const ${list} = \\{([^}]*)\\}`))[1].matchAll(/(\d+): '/g)].map(m => m[1])), found = { OBJECTS: new Set(), GATES: new Set() };
  for (const scene of SCENES) { const svg = await image(scene, LIGHTS[0]); for (const [list, name] of [['OBJECTS', 'object'], ['GATES', 'gate']]) for (const [, id] of svg.matchAll(new RegExp(`data-${name}="(\\d+)"`, 'g'))) found[list].add(id); }
  for (const [list, ids] of Object.entries(found)) assert.deepEqual([...ids].filter(id => !names(list).has(id)), [], list);
});

test('The preview knows every scene and light', async () => {
  const list = JSON.parse(await readFile(new URL('../illustrated/images/scenes.json', import.meta.url), 'utf8'));
  assert.deepEqual(list.scenes.map(s => s.key), SCENES.map(s => s.key)); assert.deepEqual(list.lights, LIGHTS);
});

test('The catalogue shows every character of the pictures in each of its poses, and sends to a place that has it', async () => {
  const file = name => readFile(new URL(`../illustrated/images/${name}`, import.meta.url), 'utf8'), listed = new Set(), drawn = new Set();
  for (const [name, body] of catalogue()) { assert(body === await file(name), `run node illustrated/build.mjs characters (${name})`); if (name.endsWith('.svg')) { assert(!/NaN|undefined|Infinity|display="none"/.test(body), name); const ids = [...body.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length, name); } }
  for (const { key, who, poses } of PORTRAITS) for (const { key: name, see } of poses) {
    const [pose, grip] = name.split('-'), svg = await image({ key: see.scene }, LIGHTS[0]); assert.equal(grip, see.cane); if (grip) assert(svg.includes(`data-grip="${grip}"`), `${key} has no cane in ${see.scene}`); const at = { cab: 'cab', train: 'train', chair: see.at ?? see.watson, lap: see.at, asleep: who === 5 ? 'bed' : '76', sofa: '60', sofanight: '60', out: 'ground' }[pose] ?? 'standing', how = { lap: 'lap', asleep: 'asleep', sobbing: 'sobbing', night: 'night', sofanight: 'night', out: 'out', hurt: 'hurt' }[pose] ?? 'alone';
    if (pose === 'box') { assert(svg.includes(`data-driver="${who}"`), key); continue; }
    assert(figures(svg).some(f => f.startsWith(`${who}/${at}/${how}`)), `${key} ${pose} is not in ${see.scene}`); listed.add(`${who}/${typeof at === 'number' ? 'chair' : at}/${how}`);
  }
  for (const scene of SCENES) for (const f of figures(await image(scene, LIGHTS[0]))) { const [who, at, how] = f.split('/'); if (how !== 'under') drawn.add(`${who}/${at === '23' || at === '24' ? 'chair' : at}/${how}`); }
  assert.deepEqual([...listed].sort(), [...drawn].sort());
});
