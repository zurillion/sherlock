import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { AREAS, START } from '../illustrated/area/areas.mjs';
import { HOUSES, PLACE, PLANS, areaOf, eye } from '../illustrated/area/plans.mjs';
import { PEOPLE, POSTS, THINGS, arrange, bodies, inArea, obstacle, slots } from '../illustrated/area/cast.mjs';
import { LIGHT, LIGHTS } from '../illustrated/area/lights.mjs';
import { gameId, listener, snapshot, speaker } from '../illustrated/area/live.mjs';
import { pack } from '../illustrated/area/pack.mjs';
import { hourOf } from '../illustrated/art/light.mjs';
import { lightOf } from '../illustrated/stage.mjs';

const data = JSON.parse(await readFile(new URL('../data/game.json', import.meta.url), 'utf8')), HERE = Object.keys(PLACE).map(Number);
function game() {
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed: 1, random_model: 'substitute' }); session.request('state'); const world = session.game.world;
  const play = command => { let r = session.request('start-command', { command }), text = ''; for (;;) { text += r.messages.map(m => m.text).join(' '); if (!r.running) return text; r = session.request('continue-command', { job: r.job, interrupt: false }); } };
  return { session, world, play, shot: () => snapshot(session.request('state'), world.entities), put: (id, room, parent = null) => Object.assign(world.entities[id], { parent, rooms: [room] }) };
}
const find = (placed, id) => placed.find(p => p.id === id);

test('At the start of the game people and things are where the data say', () => {
  const { shot, world } = game(), s = shot(), placed = arrange(s), before = JSON.stringify(world.entities);
  assert.equal(s.clock.label, 'Mon 08:00am'); assert.equal(lightOf(s.clock), 'morning'); assert.equal(s.room, 8);
  assert.deepEqual(Object.fromEntries(placed.filter(p => p.kind === 'who').map(p => [p.badge, p.room])), { SH: 8, W: 8, IL: 10, CS: 53, DS: 67, BP: 67, G: 65, CK: 65, MD: 65, P1: 92, P2: 62 });
  for (const [id, T] of Object.entries(THINGS)) if (T.at) assert.equal(find(placed, +id)?.room, data.entities[id].rooms[0], T.name);
  assert.equal(find(placed, 46).room, 88); assert.equal(find(placed, 47).on, 46); assert.equal(find(placed, 72).on, 71); assert.deepEqual(find(placed, 61).sub, [62, 63, 64, 65]); assert.deepEqual(find(placed, 89).sub, [90]);
  assert.equal(JSON.stringify(world.entities), before, 'the model changes nothing in the game');
});

test('Everything the table places is in the place, and in the thing, where the game begins with it', () => {
  for (const [id, T] of Object.entries(THINGS)) if (T.room !== undefined && !T.lair && +id !== 93) { const e = data.entities[id]; assert(e.rooms.includes(T.room), T.name); assert.equal(e.parent, T.in ?? null, T.name); }
  for (const e of data.entities) if (e.person && ![94, 95].includes(e.id)) assert(PEOPLE[e.id], e.name);
});

test('Nobody can stand in a wall, in the water, in a piece of furniture or on somebody else', () => {
  const wrong = [];
  for (const id of HERE) {
    const list = slots(id); if (list.length < 8) wrong.push(`${id}: ${list.length} places`);
    for (const [i, a] of list.entries()) { const o = obstacle(id, a.plan); if (o) wrong.push(`${id}: ${o}`); for (const b of list.slice(i + 1)) if (Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) < .49) wrong.push(`${id}: too near`); }
    // Whoever draws the place finds the first three in the frame.
    const e = eye(id); for (const { at } of list.slice(0, 3)) { const turn = ((Math.atan2(at[0] - e.at[0], at[1] - e.at[1]) * 180 / Math.PI - e.yaw + 540) % 360 + 360) % 360 - 180; if (Math.abs(turn) > 44.1) wrong.push(`${id}: out of the frame, ${Math.round(turn)}`); }
  }
  assert.deepEqual(wrong, []);
});

test('Who stays in a place stays put, and Holmes has the best spot', () => {
  const { shot, put } = game(), first = arrange(shot()); put(9, 64); put(0, 65); const next = arrange(shot(), first), last = arrange(shot(), next);
  assert.deepEqual(find(next, 10).at, find(first, 10).at); assert.deepEqual(find(next, 0).at.slice(0, 2), slots(65)[0].at); assert.equal(find(next, 9).room, 64); assert.deepEqual(last, next);
  put(9, 65); put(3, 65); const all = arrange(shot(), next).filter(p => p.room === 65 && p.kind === 'who'); assert.equal(new Set(all.map(p => p.at.join())).size, 5);
});

test('The policemen of the model stand in the gates, and the one the Major knocks out lies before his', () => {
  const { shot, world } = game(), first = arrange(shot()); for (const id of [11, 12]) assert.deepEqual(find(first, id).at.slice(0, 2), POSTS[id].at); assert.equal(find(first, 11).pose, 'stand');
  world.entities[11].person = false; const placed = arrange(shot(), first), list = placed.filter(p => p.id === 11); assert.equal(list.length, 1); assert.equal(list[0].pose, 'lie'); assert.deepEqual(list[0].at.slice(0, 2), POSTS[11].down); assert(bodies(list).faces.length > 50);
});

test('The gun lies in the stream until the rule of the game brings it out, and then Lestrade has it', () => {
  const { shot, put, world, play } = game(); let gun = find(arrange(shot()), 92); assert.equal(gun.ghost, true); assert.equal(gun.room, 88);
  world.minutes = 1440 + 600; put(0, 88); put(2, 88); assert.match(play('EXAMINE CLOSELY STREAM'), /gun/i);
  const s = shot(), placed = arrange(s); assert.equal(find(placed, 92), undefined); assert.deepEqual(find(placed, 2).sub.sort(), [92, 93]);
  put(93, 53); gun = find(arrange(shot()), 93); assert.equal(gun.room, 53); assert.deepEqual(gun.sub, [92]);
});

test('What is carried goes with who carries it, and what is left stays on the ground', () => {
  const { shot, put } = game(); put(0, 53); put(22, 8, 0); let placed = arrange(shot()); assert.deepEqual(find(placed, 0).sub.includes(22), true); assert.equal(find(placed, 22), undefined);
  put(22, 53); placed = arrange(shot()); assert.equal(find(placed, 22).room, 53); assert(!find(placed, 0).sub.includes(22));
  put(47, 53, 0); placed = arrange(shot()); assert(find(placed, 0).sub.includes(47)); assert.equal(find(placed, 47), undefined);
});

test('The desk and the bookcase open in the model when they open in the game, and somebody can sit on the sofa', () => {
  const { shot, put, play } = game(); put(0, 72); play('OPEN DRAWER'); assert.equal(find(arrange(shot()), 61).drawer, true);
  put(0, 94); assert.equal(find(arrange(shot()), 66).open, false); play('EXAMINE CLOSELY BOOKCASE'); assert.equal(find(arrange(shot()), 66).open, true);
  put(0, 67, 60); assert.equal(find(arrange(shot()), 0).pose, 'sit');
});

test('A train is at the platform only while the game says so, with who is in it', () => {
  const { shot, put, play } = game(); assert(!arrange(shot()).some(p => p.kind === 'train')); put(0, 54); play('TURBO WAIT UNTIL 10:30AM');
  const s = shot(); const placed = arrange(s), trains = placed.filter(p => p.kind === 'train'), [train] = trains; assert.equal(trains.length, 1, 'of all the trains of the game, only the one that is here'); assert.equal(train.room, 54); assert(s.trains.some(t => t.id === train.id && t.room === 54));
  put(0, 54, train.id); assert.equal(find(arrange(shot()), 0).pose, 'aboard');
});

test('Every body is made of whole faces, wherever it is', () => {
  const { shot, put, world } = game(); const bad = (label, placed) => { const { faces, lines } = bodies(placed); assert(faces.length > 50, label); assert(faces.every(f => f.p.length > 2 && f.p.flat().every(Number.isFinite) && /^#[0-9a-f]{6}$/.test(f.c) && f.layer), label); assert(lines.every(l => l.p.flat().every(Number.isFinite)), label); };
  bad('start', arrange(shot())); for (const id of Object.keys(PEOPLE)) if (world.entities[id]) put(+id, 50); for (const id of Object.keys(THINGS)) { put(+id, 50); world.entities[id].attributes |= 128; } const placed = arrange(shot()); bad('all in the street', placed); assert(placed.filter(p => p.kind === 'thing').length > 20);
  assert(inArea(104) && inArea(47) && !inArea(2));
});

test('Every area of the menu has its plan, its words and its buttons, and no place is in two', () => {
  assert.deepEqual(Object.keys(AREAS), Object.keys(PLANS)); assert(START in AREAS); const rooms = new Map(data.rooms.map(r => [r.id, r])), seen = new Set(), houses = [];
  for (const [key, A] of Object.entries(AREAS)) {
    assert.equal(A.key, key); for (const word of [A.name, A.at, A.title, ...A.levels.map(l => l[1]), ...Object.values(A.views).map(v => v.text), A.boxes.town]) assert(word?.length > 2, key); assert(A.views.all && A.views.all.level === 2 && A.levels[0][0] === 2);
    const here = Object.keys(A.all).map(Number); for (const id of here) { assert(!seen.has(id), `${id} twice`); seen.add(id); assert.equal(areaOf(id), key); assert(A.notes[id], `${id} has no words`); assert(rooms.has(id)); } assert(A.notes[0]); assert.deepEqual(A.groups.flatMap(g => g[1]).sort((a, b) => a - b), here); houses.push(...Object.keys(A.houses));
    // The areas are cut off from each other: no exit of the game goes from one to the next.
    for (const id of here) for (const e of rooms.get(id).exits) assert(!areaOf(e.target) || areaOf(e.target) === key, `${id} to ${e.target}`);
  }
  assert.equal(new Set(houses).size, houses.length); assert.deepEqual(houses.sort(), Object.keys(HOUSES).sort()); assert.equal(areaOf(8), 'baker'); assert.equal(areaOf(2), null); assert.equal(areaOf(0), null);
});

test('The models have the five lights of the pictures, with the same sun and the same lamps', () => {
  assert.deepEqual(LIGHTS.map(l => l.key), ['dawn', 'morning', 'afternoon', 'evening', 'night']); assert.deepEqual(Object.keys(LIGHT), LIGHTS.map(l => l.key));
  for (const [key, L] of Object.entries(LIGHT)) {
    assert.deepEqual(L.sun, hourOf(key).sun); assert.equal(L.lamps, hourOf(key).lamps); assert.equal(L.lamp > 0, L.lamps, key); assert(L.sun[2] > 0, `${key}: the sun is over the ground`); assert(L.haze > 0 && L.soft > 0 && L.soft <= 1);
    for (const [size, list] of [[3, [L.low, L.high, L.beam, L.table, L.air, ...L.sky, ...L.disc ?? []]], [4, [L.pane, L.water, L.fire]]]) for (const c of list) assert(c.length === size && c.every(v => v >= 0 && v <= 1), key);
  }
  assert.equal(LIGHT.dawn.sky.length, 3); assert(LIGHT.dawn.sun[0] > .9 && LIGHT.evening.sun[0] < -.9, 'it rises in the east and sets in the west'); for (const [hour, period, key] of [[6, 'am', 'dawn'], [12, 'pm', 'morning'], [1, 'pm', 'afternoon'], [7, 'pm', 'evening'], [8, 'pm', 'night']]) assert(lightOf({ hour, period }) === key && LIGHT[key]);
  for (const A of Object.values(AREAS)) assert(!('sun' in A), `${A.key} has no sun of its own`);
});

test('What goes to the graphics card has every face and every edge of a model, each under its layer', () => {
  for (const A of [AREAS.slater, AREAS.oldmill]) {
    const model = A.solids(), P = pack(model), F = new Float32Array(P.faces), U = new Uint8Array(P.faces), W = new Uint16Array(P.faces); assert.deepEqual(P.layers, [...new Set(model.faces.map(f => f.layer))]); assert.equal(P.names[0], '');
    for (const layer of P.layers) {
      const [first, long] = P.spans[layer], own = model.faces.filter(f => f.layer === layer), f = own[0], colour = [1, 3, 5].map(i => parseInt(f.c.slice(i, i + 2), 16)); assert.equal(long, own.reduce((n, q) => n + (q.p.length - 2) * 3, 0), layer);
      f.p[0].forEach((v, i) => assert(Math.abs(F[first * 6 + i] - v) < 1e-4)); assert.deepEqual([...U.slice(first * 24 + 16, first * 24 + 19)], colour); assert.equal(P.names[W[first * 12 + 10]], f.who); assert.equal(P.lineSpans[layer][1], model.lines.filter(l => l.layer === layer).length * 2);
    }
    assert(F.every((v, i) => i % 6 > 2 || Number.isFinite(v))); assert(P.lines.every(Number.isFinite));
  }
});

test('In Portman Street too the model has who is there, and the safe opens on what it holds', () => {
  const { shot, put, play, world } = game(); let placed = arrange(shot()); assert.equal(find(placed, 86).room, 47); assert.equal(find(placed, 86).open, false); assert.deepEqual(find(placed, 86).sub, [87, 88]); for (const id of [87, 88]) assert.equal(find(placed, id), undefined, 'in the safe');
  put(0, 47); put(13, 47); play('OPEN WALL SAFE'); placed = arrange(shot(), placed); assert.equal(find(placed, 86).open, true); assert.equal(find(placed, 86).papers, true); for (const id of [0, 13]) assert.equal(find(placed, id).room, 47);
  play('TAKE NOTE'); assert.deepEqual(find(arrange(shot()), 0).sub, [87]); play('TAKE FOLDER'); assert.equal(find(arrange(shot()), 86).papers, false); world.entities[88].parent = null; world.entities[88].rooms = [45]; assert.equal(find(arrange(shot()), 88).room, 45);
  put(0, 45); const [me] = arrange(shot()).filter(p => p.me), z = me.at[2]; assert(z > .1 && z < .3, 'on the pavement'); const { faces } = bodies(arrange(shot()).filter(p => areaOf(p.room) === 'portman')); assert(faces.length > 100); assert(faces.every(f => f.layer === 'live' || f.layer.startsWith('portman/')));
});

test('A model hears the game it asks for, and can send Holmes to a place', async t => {
  const { session, world } = game(), went = [], heard = [], other = [], voice = speaker({ go: room => went.push(room) }), wait = () => new Promise(done => setTimeout(done, 250));
  t.after(() => { for (const x of open) x.close(); }); const open = [voice]; const ear = listener(voice.id, w => heard.push(w)), deaf = listener('another', w => other.push(w)); open.push(ear, deaf); voice.tell(session.request('state'), world.entities); await wait();
  assert.equal(heard.length, 1); assert.equal(heard[0].shot.room, 8); assert.equal(heard[0].can, true); assert.equal(other.length, 0);
  voice.tell(session.request('state'), world.entities); await wait(); assert.equal(heard.length, 1, 'nothing new, nothing said');
  const late = []; open.push(listener(null, w => late.push(w))); await wait(); assert.equal(late.length >= 1, true); ear.go(53); await wait(); assert.deepEqual(went, [53]);
});

test('A game keeps its name when its page is loaded again, and a copy of the tab is another game', () => {
  const kept = new Map(), store = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: k => kept.delete(k) }, first = gameId(store); assert(first.id);
  const copy = gameId({ ...store, getItem: k => new Map(kept).get(k) ?? null }); assert.notEqual(copy.id, first.id, 'while the page is open nobody else can take its name');
  first.leave(); assert.equal(gameId(store).id, first.id); assert.notEqual(gameId(store).id, first.id);
  const none = { getItem() { throw Error('no'); }, setItem() { throw Error('no'); }, removeItem() { throw Error('no'); } }; assert(gameId(none).id); gameId(none).leave();
});
