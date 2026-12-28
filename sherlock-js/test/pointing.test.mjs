import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { ARROWS, around, arrow, boarding, commandOf, headOf, insertName, keepLine, nameOf, near, offNow, pointAt, thingsNow, waysNow, wordOf } from '../illustrated/pointing.mjs';
import { stageOf } from '../illustrated/stage.mjs';

const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const data = await read('../data/game.json'), outlines = await read('../illustrated/images/exits.json'), { scenes } = await read('../illustrated/images/scenes.json');
/** The places have exits; from inside a cab or a train one only gets out. */
const inside = ways => ways.some(w => w.out), [exits, aboard] = [false, true].map(is => Object.fromEntries(Object.entries(outlines).map(([room, ways]) => [room, ways.filter(w => !w.street)]).filter(([, ways]) => inside(ways) === is)));
function game(seed = 1) {
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed, random_model: 'substitute' }), { world } = session.game;
  const play = command => { let r = session.request('start-command', { command }), text = r.messages.map(m => m.text).join(' '); while (r.running) { r = session.request('continue-command', { job: r.job, interrupt: false }); text += r.messages.map(m => m.text).join(' '); } return text.replace(/\s+/g, ' '); };
  return { session, world, play, state: () => session.request('state') };
}
/** `|` is the cursor, `[` and `]` what is selected. */
function write(line, name, max) {
  const start = line.search(/[|[]/), closed = line.indexOf(']'), end = closed < 0 ? start : closed - 1, r = insertName({ value: line.replace(/[|[\]]/g, ''), start, end }, name, max);
  return r && r.value.slice(0, r.caret) + '|' + r.value.slice(r.caret);
}

test('A click on a person writes the name at the cursor, with the blanks that are missing', () => {
  for (const [line, name, after] of [
    ['|', 'watson', 'WATSON|'], ['SAY TO|', 'watson', 'SAY TO WATSON|'], ['SAY TO |', 'watson', 'SAY TO WATSON|'],
    ['SAY TO| "HELLO"', 'watson', 'SAY TO WATSON| "HELLO"'], ['SAY TO |"HELLO"', 'watson', 'SAY TO WATSON| "HELLO"'], ['SAY TO | "HELLO"', 'watson', 'SAY TO WATSON| "HELLO"'],
    ['SAY TO WATSON "TELL ME ABOUT|"', 'tricia fender', 'SAY TO WATSON "TELL ME ABOUT TRICIA FENDER|"'], ['SAY TO WATSON "|', 'inspector lestrade', 'SAY TO WATSON "INSPECTOR LESTRADE|'], ['SAY TO WATSON "FOLLOW |', 'old man', 'SAY TO WATSON "FOLLOW OLD MAN|'],
    ['SAY TO WATSON "HELLO"|', 'cook', 'SAY TO WATSON "HELLO" COOK|'], ['|EXAMINE', 'maid', 'MAID| EXAMINE'], ['GIVE LAMP TO|, WAIT', 'watson', 'GIVE LAMP TO WATSON|, WAIT'], ['EXAMINE|', 'me', 'EXAMINE ME|'],
    ['say to|', 'watson', 'say to watson|'], ['Say to |', 'inspector lestrade', 'Say to inspector lestrade|'], ['SAY T|O', 'watson', 'SAY TO WATSON|'],
  ]) assert.equal(write(line, name), after, line);
});

test('It ends a name already begun, does not write one twice, and takes the place of what is selected', () => {
  for (const [line, name, after] of [
    ['SAY TO WAT|', 'watson', 'SAY TO WATSON|'], ['SAY TO WA|T', 'watson', 'SAY TO WATSON|'], ['SAY TO WAT| "HELLO"', 'watson', 'SAY TO WATSON| "HELLO"'], ['SAY TO INSPECTOR LES|', 'inspector lestrade', 'SAY TO INSPECTOR LESTRADE|'], ['SAY TO LEST|', 'inspector lestrade', 'SAY TO LESTRADE|'], ['say to w|', 'watson', 'say to watson|'],
    ['SAY TO WATSON|', 'watson', 'SAY TO WATSON|'], ['SAY TO WATSON |', 'watson', 'SAY TO WATSON |'], ['SAY TO LESTRADE|', 'inspector lestrade', 'SAY TO LESTRADE|'],
    ['SAY TO [WATSON]', 'cook', 'SAY TO COOK|'], ['SAY TO [WATSON "]HELLO"', 'cook', 'SAY TO COOK| HELLO"'], ['[EXAMINE LAMP]', 'maid', 'MAID|'],
    // Whole words are not the beginning of a name.
    ['GET IN|', 'inspector lestrade', 'GET IN INSPECTOR LESTRADE|'], ['EXAMINE A|', 'german agent', 'EXAMINE A GERMAN AGENT|'], ['EXAMINE OLD MAN|', 'local police man', 'EXAMINE OLD MAN LOCAL POLICE MAN|'], ['GIVE LAMP TO|', 'torn coded note', 'GIVE LAMP TO TORN CODED NOTE|'], ['SAY TO|', 'tricia fender', 'SAY TO TRICIA FENDER|'],
  ]) assert.equal(write(line, name), after, line);
  assert.equal(write('SAY TO|', 'watson', 13), 'SAY TO WATSON|'); assert.equal(write('SAY TO|', 'watson', 12), null, 'it does not fit');
});

test('Holmes is ME for the game, or the person he pretends to be', () => {
  const { world, play } = game(), name = () => nameOf(world.player, world.entities), known = () => !/I SEE NO|DO NOT KNOW/.test(play(`EXAMINE ${name().toUpperCase()}`));
  assert.equal(name(), 'me'); assert(known()); play('OPEN PLAIN DOOR'); play('NORTH');
  play('WEAR CHINA MANS DISGUISE'); assert.equal(name(), 'china man'); assert(known()); assert.match(play('EXAMINE ME'), /I SEE NO/);
  play('TAKE OFF DISGUISE'); assert.equal(name(), 'me'); play('WEAR OLD MANS DISGUISE'); assert.equal(name(), 'old man'); assert(known());
  assert.equal(nameOf(3, world.entities), 'watson'); assert.equal(nameOf(31, world.entities), 'cabbie');
});

test('Every way out that can be clicked is one of the game, once, inside the picture', () => {
  for (const [room, ways] of Object.entries(exits)) {
    const real = data.rooms.find(r => r.id === +room).exits; assert.equal(new Set(ways.map(w => w.target)).size, ways.length);
    for (const way of ways) { assert(real.some(e => e.direction === way.direction && e.target === way.target && (e.gate || undefined) === way.gate), `${room} ${way.direction}`); for (const l of [...way.shapes ?? [], ...way.beyond ?? []]) { assert(l.length > 2); for (const [x, y] of l) assert(x >= 0 && x <= 1600 && y >= 0 && y <= 720, `${room} ${way.direction}`); }
      assert(way.behind === undefined ? way.shapes?.length || way.beyond?.length : !way.shapes && !way.beyond, `${room} ${way.direction}: it shows, or there is an arrow for it`); }
    // The arrows are the last ones, from left to right, and never more than there is room for.
    const hidden = ways.filter(w => 'behind' in w), across = hidden.map(w => Math.sin(w.behind * Math.PI / 180)); assert(hidden.length <= 2 && ways.slice(ways.length - hidden.length).every(w => 'behind' in w), room); assert.deepEqual(across, [...across].sort((a, b) => a - b), room);
  }
});

test('Every place where a way out of the game leads can be reached with a click', () => {
  let ways = 0; for (const { id, exits: real } of data.rooms) if (exits[id]) for (const { direction, target } of real) if (target) { ways++; assert(exits[id].some(w => w.target === target), `${id} ${direction}`); } assert(ways > 190);
  // From the downstairs hall of the Browns the game goes to the same place in two ways: the stairs of the picture are one.
  const twice = Object.entries(exits).flatMap(([id, l]) => data.rooms.find(r => r.id === +id).exits.filter(e => e.target && !l.some(w => w.direction === e.direction)).map(e => `${id} ${e.direction}`)); assert.deepEqual(twice, ['69 N']);
});

test('The arrow for a way that the picture does not show points there, on the floor, and two are side by side', () => {
  const tip = a => { const l = arrow(a), [x, y] = l[4]; return [x - (l[0][0] + l[1][0]) / 2, y - (l[0][1] + l[1][1]) / 2]; };
  for (const ways of Object.values(exits)) { const hidden = ways.filter(w => 'behind' in w), places = ARROWS.places(hidden.length); hidden.forEach(({ behind }, i) => { const { at, aside, touch } = places[i]; assert(behind >= -180 && behind <= 180);
    for (const [x, y] of arrow(behind, aside)) assert(x > Math.max(at - 200, 400) && x < Math.min(at + 200, 1200) && y > ARROWS.top && y < 720, `${behind}`); if (i) assert(touch[0][0] >= places[i - 1].touch[1][0], 'one does not take the clicks of the other'); }); }
  assert.deepEqual(tip(180).map(Math.sign), [0, 1]); assert.equal(tip(-180)[0], 0); assert.deepEqual(tip(140).map(Math.sign), [1, 1]); assert.deepEqual(tip(-140).map(Math.sign), [-1, 1]);
  { const a = 90; assert(tip(a)[0] > 100 && Math.abs(tip(a)[1]) < 1); assert(tip(-a)[0] < -100 && Math.abs(tip(-a)[1]) < 1); }
  assert.deepEqual(tip(0).map(Math.sign), [0, -1], 'ahead, through a wall that hides it'); assert.deepEqual(tip(-36).map(Math.sign), [-1, -1]);
});

test('The name of a person stays over the head', () => {
  const box = (left, top, right, bottom) => ({ left, top, right, bottom }), body = [box(40, 100, 60, 130), box(45, 104, 58, 125), box(20, 130, 80, 300), box(75, 200, 110, 300), box(10, 290, 120, 310)];
  assert.deepEqual(headOf(body), { x: 50, y: 100 }, 'not the middle of the figure, with its cane'); assert.deepEqual(headOf([...body, box(0, 0, 0, 0)]), { x: 50, y: 100 }, 'what is hidden has no box');
  assert.deepEqual(headOf([box(0, 90, 30, 110), box(30, 80, 200, 120)]), { x: 100, y: 80 }, 'who lies on the ground'); assert.equal(headOf([]), null);
});

test('A click takes there, or opens the door first; if not, it is because the game says no', () => {
  // The guarded gates and the den, what is locked at the beginning, and the doors that the game does not know by their name, or not from there.
  const NO = { '12 N': 'CANNOT GO', '62 S': 'CANNOT GO', '92 S': 'CANNOT GO', '32 NE': 'LOCKED', '35 SW': 'LOCKED', '102 NE': 'LOCKED', '45 S': 'LOCKED', '33 SW': 'LOCKED', '46 N': 'LOCKED', '47 S': 'CANNOT GO', '48 N': 'CANNOT GO', '70 S': 'I SEE NO BEDROOM', '72 NE': 'I SEE NO SIDE' }, refused = new Set(), hidden = [];
  for (const [room, ways] of Object.entries(exits)) for (const way of ways) {
    const { session, world, play, state } = game(), id = `${room} ${way.direction}`; session.game.teleport(+room); const command = commandOf(way, state(), world.entities); if (!command) { hidden.push(id); continue; }
    const said = play(command); if (command.startsWith('OPEN') && /You open/.test(said)) { const go = commandOf(way, state(), world.entities); assert.doesNotMatch(go, /^OPEN/, id); play(go); }
    if (state().room === way.target) continue; assert(id in NO, `${id}: ${command} → ${said}`); assert(said.includes(NO[id]), `${id}: ${said}`); refused.add(id);
  }
  assert.deepEqual([...refused].sort(), Object.keys(NO).filter(id => exits[id.split(' ')[0]].some(w => w.direction === id.split(' ')[1])).sort());
  assert.deepEqual(hidden.sort(), ['52 W', '81 W', '94 W', '95 E'], 'the hedge and the bookcase do not give themselves away');
});

test('A secret way can be clicked once it is open', () => {
  const { session, world, state } = game(); session.game.teleport(94); const way = exits[94].find(w => w.gate === 66), open = world.entities.map(e => e.id === 66 ? { ...e, attributes: e.attributes | 32 } : e);
  assert.equal(commandOf(way, state(), world.entities), null); assert.equal(commandOf(way, state(), open), 'WEST');
  assert.equal(commandOf(exits[5][0], state(), world.entities), null, 'not an exit of this place');
});

test('A train does not take away the way across the rails', () => {
  const pairs = { 16: 17, 17: 16, 20: 21, 21: 20, 22: 23, 23: 22, 26: 27, 27: 26, 30: 31, 31: 30, 54: 55, 55: 54 };
  for (const [room, other] of Object.entries(pairs)) for (const side of ['near', 'far']) {
    const g = game(), there = () => stageOf(g.state(), g.world.entities, scenes).trains[side]; g.session.game.teleport(+room); for (let i = 0; i < 90 && !there(); i++) g.play('LOOK'); assert(there(), `${room} ${side}`);
    const way = exits[room].find(w => w.target === other), now = waysNow([way], g.state(), g.world.entities)[0]; assert(now.across.length && now.across === way.beyond, `${room}: it shows across the rails`); g.play(now.command); assert.equal(g.state().room, other, `${room} ${side}`);
  }
});

test('The things that a picture shows are those of the game, with a name that it understands', async () => {
  // What one finds by looking for it is there from the beginning here, and what is shut is open.
  const HIDDEN = [47, 63, 64, 65, 81, 83, 85, 87, 88, 90], OPEN = [62, 63, 86, 89], PEOPLE = [6, 104], seen = new Set();
  for (const { room, key } of scenes) {
    const g = game(), { entities } = g.world; if (!data.rooms.some(r => r.id === room && r.exits.length)) continue; const drawn = new Set([...(await readFile(new URL(`../illustrated/images/${key}-morning.svg`, import.meta.url), 'utf8')).matchAll(/data-(?:object|gate|thing)="(\d+)"/g)].map(m => +m[1])); if (!drawn.size) continue;
    g.session.game.teleport(room); const now = () => g.world.entities; for (const id of HIDDEN) now()[id].attributes |= 128; for (const id of OPEN) now()[id].attributes |= 32; if (drawn.has(47)) now()[47].rooms = [room]; g.play('LOOK');
    for (const id of thingsNow(g.state(), now())) { if (!drawn.has(id) || PEOPLE.includes(id)) continue; seen.add(id); if (id === 25) continue; const word = wordOf(id, now()).toUpperCase(), said = g.play(`EXAMINE ${word}`); assert.doesNotMatch(said, /I SEE NO|DO NOT KNOW/, `${room} ${word}: ${said}`); }
    for (const id of drawn) { const e = entities[id]; assert(e, `${id}`); if (!e.person && !e.money && e.rooms.includes(room) && !/ door$/.test(e.name) && !data.rooms.find(r => r.id === room).exits.some(q => q.gate === id && q.target)) assert(seen.has(id), `${room}: ${e.name} is drawn and does not answer`); }
  }
  assert.deepEqual([...seen].sort((a, b) => a - b), [14, 22, 23, 24, 25, 46, 47, 59, 60, 61, 62, 63, 64, 65, 66, 67, 71, 72, 75, 76, 77, 78, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 101, 102]);
  // The newspaper is in the hands of Watson: the game wants it asked from him.
  const { play, state, world } = game(); assert(thingsNow(state(), world.entities).includes(25)); assert.doesNotMatch(play('SAY TO WATSON "GIVE ME DAILY CHRONICLE"'), /I SEE NO|DO NOT KNOW/);
});

test('A door is a way out and not a thing; the hedge and the bookcase are things until they are open; in the dark there is nothing', () => {
  const { session, world, state } = game(), at = room => { session.game.teleport(room); return thingsNow(state(), world.entities); }; assert.deepEqual(at(8).filter(id => [21, 50].includes(id)), []); assert(!at(13).includes(29), 'from the den one goes out by it'); assert(at(8).includes(22)); assert.deepEqual(thingsNow({ ...state(), dark: true }, world.entities), []);
  for (const [room, id] of [[94, 66], [95, 66], [52, 75], [81, 75]]) { assert(at(room).includes(id), `${room}`); const open = world.entities.map(e => (e.id === id ? { ...e, attributes: e.attributes | 32 } : e)); assert(!thingsNow(state(), open).includes(id), `${room}`); }
  assert(at(35).includes(84)); assert(!at(35).includes(79), 'that window is a way out'); assert(at(61).includes(102), 'and this one is not');
  assert.equal(wordOf(22, world.entities), 'oil lamp'); assert.equal(wordOf(85, world.entities), 'note', 'BURNING NOTE is a name that the game does not understand');
  assert.equal(wordOf(85, world.entities.map(e => (e.id === 85 ? { ...e, name: 'singed note' } : e))), 'singed note');
});

test('A small thing answers from a little way off, a large one only where it is', () => {
  const box = (left, top, right, bottom) => ({ left, top, right, bottom }), note = box(100, 100, 110, 106), chair = box(0, 0, 80, 90);
  assert.equal(near(note, { x: 105, y: 103 }), 0); assert(near(note, { x: 118, y: 110 }) > 0); assert.equal(near(note, { x: 125, y: 103 }), null); assert.equal(near(chair, { x: 40, y: 45 }), null);
  assert.deepEqual(around([box(0, 0, 10, 10), box(5, 5, 30, 20), box(9, 9, 9, 9)]), box(0, 0, 30, 20)); assert.deepEqual(around([chair], box(20, 10, 60, 200)), box(20, 10, 60, 90)); assert.equal(around([chair], box(200, 0, 300, 50)), null); assert.equal(around([]), null);
});

test('A click on a cab gets Holmes into the one that lights up', () => {
  const into = (cabs, id) => { const { session, world, play } = game(), room = cabs.includes(109) && !cabs.includes(30) ? 50 : 18; session.game.teleport(room); for (const cab of cabs) world.entities[cab].rooms = [room]; const { cab, command } = boarding(id, cabs); assert.match(play(command), /You climb into the (hansom|police) cab/); assert.equal(world.entities[world.player].parent, cab, `${command}, ${cabs}`); return `${command} ${cab}`; };
  assert.equal(into([30], 30), 'CLIMB INTO CAB 30'); assert.equal(into([33], 33), 'CLIMB INTO CAB 33'); assert.equal(into([109], 109), 'CLIMB INTO CAB 109');
  assert.equal(into([30, 33], 33), 'CLIMB INTO CAB 30', 'the game knows no way to choose the second'); assert.equal(into([30, 33], 30), 'CLIMB INTO CAB 30');
  assert.equal(into([30, 109], 109), 'CLIMB INTO POLICE CAB 109'); assert.equal(into([30, 109], 30), 'CLIMB INTO CAB 30');
});

test('A click on a train gets into it, at every platform, as long as it takes passengers', () => {
  const near = g => stageOf(g.state(), g.world.entities, scenes).trains.near;
  for (const room of [16, 17, 20, 21, 22, 23, 26, 27, 30, 31, 54, 55]) { const g = game(); g.session.game.teleport(room); for (let i = 0; i < 90 && !near(g); i++) g.play('LOOK'); assert(near(g), `${room}`); assert.match(g.play('CLIMB INTO TRAIN'), /You climb into the steam train/); assert.equal(g.world.entities[g.world.entities[g.world.player].parent].name, 'steam train'); }
});

test('From inside a cab or a train a click gets out, as long as it stands still', () => {
  assert.deepEqual(Object.entries(aboard).map(([room, ways]) => [+room, ways.map(w => w.kind).join(' ')]), [[1, 'window window'], [2, 'door'], [3, 'door'], [105, 'door']]);
  for (const ways of Object.values(aboard)) for (const { out, shapes } of ways) { assert.equal(out, true); assert.equal(shapes.length, 1); assert(shapes[0].length > 2); for (const [x, y] of shapes[0]) assert(x >= 0 && x <= 1600 && y >= 0 && y <= 720); }
  const ride = () => { const g = game(), look = () => { const stage = stageOf(g.state(), g.world.entities, scenes), { room } = scenes.find(s => s.key === stage.key); return { room, moving: stage.moving, commands: room === g.state().room ? waysNow(aboard[room] ?? [], g.state(), g.world.entities).map(w => w.command) : offNow(aboard[room], stage.moving).map(w => w.command) }; }, holmes = () => g.world.entities[g.world.player].parent; return { ...g, look, holmes }; };
  const still = (g, room) => { const l = g.look(); assert.equal(l.room, room); assert.equal(l.moving, false); assert.deepEqual([...new Set(l.commands)], ['CLIMB OUT']); assert.equal(l.commands.length, aboard[room].length); }, going = g => { const l = g.look(); assert.equal(l.moving, true); assert.deepEqual(l.commands, []); assert.match(g.play('CLIMB OUT'), /YOU CANNOT CLIMB OUT/); };
  const off = g => { g.play('CLIMB OUT'); assert.equal(g.holmes(), null); };
  // A hansom: where it waits, on its way, and where it arrives.
  const cab = ride(); cab.session.game.teleport(18); cab.play('HAIL CAB'); cab.play('CLIMB INTO CAB'); still(cab, 1); off(cab); cab.play('CLIMB INTO CAB'); cab.play('SAY TO CABBIE "GO TO BUCKINGHAM PALACE ROAD"'); going(cab); while (cab.look().moving) cab.play('WAIT'); still(cab, 1); off(cab); assert.equal(cab.state().room, 28);
  // The cab of the police, in each of the places where it stops.
  for (const room of [50, 103, 18]) { const g = ride(); g.session.game.teleport(room); g.world.entities[109].rooms = [room]; g.play('CLIMB INTO CAB'); assert.equal(g.holmes(), 109); still(g, 105); off(g); }
  // The trains, under the ground and to the country.
  for (const [room, own] of [[20, 2], [22, 3]]) { const g = ride(); g.session.game.teleport(room); while (!g.state().trains.some(t => t.rooms.includes(room))) g.play('WAIT'); g.play('CLIMB INTO TRAIN'); still(g, own); while (!g.look().moving) g.play('WAIT'); going(g); while (g.look().moving) g.play('WAIT'); still(g, own); off(g); assert.notEqual(g.state().room, room); }
});

test('A click on a way out keeps the line that was being written', () => {
  const field = { value: 'SAY TO WAT', selectionStart: 10, selectionEnd: 10, setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; } }, sent = [];
  keepLine(field, () => { field.value = 'NORTH'; sent.push(field.value); field.value = ''; field.selectionStart = field.selectionEnd = 0; }); assert.deepEqual(sent, ['NORTH']); assert.deepEqual([field.value, field.selectionStart, field.selectionEnd], ['SAY TO WAT', 10, 10]);
});

test('The right button asks what one can do with what is there, the road too, and the picture keeps still until the answer', async () => {
  const names = ['document', 'requestAnimationFrame', 'matchMedia'], before = names.map(k => globalThis[k]), frames = [], turn = () => frames.splice(0).forEach(f => f()); let here = [], ready = true, kept = 0;
  const element = (dataset = {}, own = '') => { const names = new Set(); return { dataset, names, classList: { add: c => names.add(c), remove: c => names.delete(c) }, style: {}, append() {}, setAttribute() {}, getAttribute: () => null, contains: () => true, parentElement: null, querySelector: () => null, querySelectorAll: () => [], matches: what => what === own, closest(what) { return what === own || Object.keys(dataset).some(k => what.includes(`[data-${k}]`)) ? this : null; } }; };
  const watson = element({ who: '3' }), door = element({ way: '0' }), road = element({}, '.road'), wall = element(), balloon = element({}, '.speech'), scene = element(), label = element(), events = {}, box = { ...element(), querySelectorAll: () => [scene], addEventListener: (kind, f) => { (events[kind] ??= []).push(f); }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0 }) };
  globalThis.document = { createElement: () => label, createElementNS: () => element(), elementsFromPoint: () => here }; globalThis.requestAnimationFrame = f => frames.push(f); globalThis.matchMedia = () => ({ matches: false });
  try {
    const { world } = game(), asked = [], said = [], way = { command: 'NORTH', way: exits[5][0], shapes: [[[0, 0], [9, 0], [9, 9]]] }, show = pointAt(box, { ready: () => ready, exit: c => said.push(c), person: n => said.push(n), ask: (found, at, done) => asked.push({ found, at, done }) }), street = [[[0, 400], [900, 400], [0, 720]]];
    const send = (kind, more = {}) => { for (const f of events[kind] ?? []) f({ clientX: 7, clientY: 9, target: wall, preventDefault: () => kept++, ...more }); }, right = (...l) => { here = l; kept = 0; send('contextmenu'); const one = asked.pop(); return one; }; show([way], world.entities, { road: street });
    { const { found, at, done } = right(door, watson); assert.equal(found.who, 3); assert.deepEqual(at, { x: 7, y: 9 }); assert.equal(kept, 1, 'not the menu of the browser'); assert(watson.names.size === 0 || label.hidden); assert.equal(label.hidden, true, 'the menu has the name already'); right(door); assert.equal(asked.length, 0, 'one at a time'); done(); turn(); }
    { const { found, done } = right(door, road); assert.equal(found.command, 'NORTH'); assert.equal(found.way, way.way); assert(door.names.has('pointed'), 'it stays lit'); here = [wall]; send('pointermove'); turn(); assert(door.names.has('pointed'), 'also when the mouse goes to the menu'); done(); turn(); assert(!door.names.has('pointed')); }
    { const { found, done } = right(road); assert.equal(found.street, true); done(); here = [road]; send('pointermove'); turn(); assert.equal(box.style.cursor, 'context-menu'); assert.equal(label.hidden, true, 'the road has no name over it'); }
    // The road has nothing else to do: it answers to the left button in the same way. The other things do not.
    here = [road]; send('click'); assert(asked.at(-1).found.street); asked.pop().done(); here = [door]; send('click'); assert.deepEqual(said.splice(0), ['NORTH']); assert.equal(asked.length, 0);
    assert.equal(right(wall), undefined); assert.equal(kept, 1, 'nothing there, and still not the menu of the browser'); ready = false; assert.equal(right(watson), undefined); ready = true;
    // In the balloon one writes: the menu of the browser is for that.
    here = [watson]; kept = 0; send('contextmenu', { target: balloon }); send('mousedown', { button: 0, target: balloon }); send('click', { target: balloon }); assert.deepEqual([kept, asked.length, said.length], [0, 0, 0]);
    // A finger that stays asks, and does not click too when it goes; one that goes at once, or moves, does not ask.
    const wait = ms => new Promise(done => setTimeout(done, ms)), touch = { pointerType: 'touch' }; send('pointerdown', touch); await wait(520); assert.equal(asked.length, 1); send('contextmenu'); assert.equal(asked.length, 1, 'the phone asks too, a moment later'); send('pointerup', touch); send('click'); assert.equal(said.length, 0); asked.pop().done();
    send('pointerdown', touch); send('pointerup', touch); send('click'); assert.deepEqual(said.splice(0), ['watson']); send('pointerdown', touch); send('pointermove', { ...touch, clientX: 60 }); await wait(520); assert.equal(asked.length, 0);
  } finally { names.forEach((k, i) => { globalThis[k] = before[i]; }); }
});

test('In the picture a person comes before the door behind, and nothing answers while the game is busy', () => {
  const before = [globalThis.document, globalThis.requestAnimationFrame, globalThis.matchMedia], frames = [], element = (dataset = {}) => ({ dataset, classList: { add() {}, remove() {} }, style: {}, append() {}, setAttribute() {}, getAttribute: () => null, contains: () => true, parentElement: null, querySelector: () => null, querySelectorAll: () => [], matches: () => false, closest(what) { return [...what.matchAll(/\[data-(\w+)(?:="(\w+)")?\]/g)].some(([, k, v]) => k in dataset && (v ?? dataset[k]) === dataset[k]) ? this : null; } });
  const watson = element({ who: '3' }), door = element({ way: '0' }), wall = element(), scene = { ...element(), contains: e => e !== outside }, outside = element({ who: '5' }), events = {}, box = { ...element(), querySelectorAll: () => [scene], addEventListener: (kind, f) => { events[kind] = f; }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0 }) }, said = []; let here = [], ready = true, kept = 0;
  globalThis.document = { createElement: () => element(), createElementNS: () => element(), elementsFromPoint: () => here }; globalThis.requestAnimationFrame = f => frames.push(f); globalThis.matchMedia = () => ({ matches: false });
  try {
    const { world } = game(), show = pointAt(box, { ready: () => ready, exit: c => said.push(`> ${c}`), person: n => said.push(n) }), click = (...l) => { here = l; events.click({ clientX: 1, clientY: 1 }); return said.splice(0); };
    show([{ command: 'NORTH', shapes: [[[0, 0], [9, 0], [9, 9]]] }], world.entities);
    assert.deepEqual(click(door, wall, watson), ['watson']); assert.deepEqual(click(door, wall), ['> NORTH']); assert.deepEqual(click(wall), []); assert.deepEqual(click(outside, door), ['> NORTH'], 'the picture that is fading away does not answer');
    // A cab hides the door behind it, and has its cabbie on the box; its lamps light the street and are nothing to click.
    const cab = { ...element({ cab: '30' }), querySelector: () => watson, getAttribute: () => 'inline' }, lamps = element({ cab: '30' }); show([{ command: 'NORTH', shapes: [[[0, 0], [9, 0], [9, 9]]] }], world.entities, { cabs: [30] });
    // The train is there for who can get in, but its steam and its light are not the train. A way out comes first: the train hides none on this side.
    const train = { ...element({ train: 'near' }), querySelector: () => wall, getAttribute: () => null }, steam = { ...element({ train: 'near' }), querySelector: () => wall, getAttribute: name => (name === 'filter' ? 'url(#b1)' : null) }, glow = element({ train: 'near' }), across = { ...element({ train: 'far' }), querySelector: () => wall, getAttribute: () => null };
    assert.deepEqual(click(door, cab), ['> CLIMB INTO CAB']); assert.deepEqual(click(door, element({ driver: '31' }), cab), ['cabbie']); assert.deepEqual(click(lamps, door), ['> NORTH']);
    assert.deepEqual(click(train), [], 'it has left, though the picture still shows it'); show([{ command: 'NORTH', shapes: [[[0, 0], [9, 0], [9, 9]]] }], world.entities, { train: true });
    assert.deepEqual(click(wall, train), ['> CLIMB INTO TRAIN']); assert.deepEqual(click(steam, wall), []); assert.deepEqual(click(glow, wall), []); assert.deepEqual(click(across), []); assert.deepEqual(click(train, watson), ['watson']); assert.deepEqual(click(train, door), ['> NORTH']);
    // The platform across the rails: where our train does not cover it, and the train that stands there.
    const over = { ...element({ way: '0' }), matches: what => what === '.across' }; assert.deepEqual(click(over, wall), ['> NORTH']); assert.deepEqual(click(over, train), ['> CLIMB INTO TRAIN']); scene.querySelector = what => (what === '.ways .across' ? over : null); assert.deepEqual(click(across), ['> NORTH']); assert.deepEqual(click(train, across), ['> CLIMB INTO TRAIN']); assert.deepEqual(click(wall, across), []); scene.querySelector = () => null;
    // A thing answers if nothing hides it, before the door behind it and after a person; what somebody holds comes before them; what is seen in another room does not answer.
    const inside = (dataset, parent = wall) => { const e = { ...element(dataset), parentElement: parent }; e.closest = what => element(dataset).closest.call(e, what) ?? parent.closest(what); return e; }, lamp = inside({ object: '22' }), paper = inside({ thing: '25' }, watson), stream = inside({ thing: '59' }), far = inside({ object: '60' }, element({ in: '67' })), drawer = inside({ gate: '62' }, inside({ object: '61' }));
    show([{ command: 'NORTH', shapes: [[[0, 0], [9, 0], [9, 9]]] }], world.entities, { things: [22, 25, 59, 60, 61, 62], room: 8 }); const way = { ...door, closest: what => (what === '.ways' || what === '[data-way]' ? door : null) };
    assert.deepEqual(click(way, lamp), ['oil lamp']); assert.deepEqual(click(wall, lamp), []); assert.deepEqual(click(lamp, watson), ['watson']); assert.deepEqual(click(paper), ['daily chronicle']); assert.deepEqual(click(way, stream), ['> NORTH'], 'the bridge comes before the stream'); assert.deepEqual(click(stream), ['deep stream']); assert.deepEqual(click(far), []); assert.deepEqual(click(drawer), ['drawer']);
    show([], world.entities, { things: [], room: 8 }); assert.deepEqual(click(lamp), [], 'the game does not see it now');
    // The arrow is under the feet of Watson until it shows; then it is over them.
    const back = element({ way: '1' }), tip = { ...element(), matches: what => what === '.behind .show', closest: what => (what === '[data-way]' ? back : null) }, touch = { ...element(), closest: what => (what === '[data-way]' ? back : null) };
    show([{ command: 'NORTH', shapes: [[[0, 0], [9, 0], [9, 9]]] }, { command: 'SOUTH', shapes: [], behind: 180 }], world.entities);
    assert.deepEqual(click(tip, touch, watson), ['watson']); const move = (...l) => { here = l; events.pointermove({ clientX: 1, clientY: 1 }); frames.splice(0).forEach(f => f()); }; move(touch, wall); assert.deepEqual(click(tip, touch, watson), ['> SOUTH']); assert.deepEqual(click(touch, watson), ['watson'], 'beside the arrow the person comes first');
    ready = false; assert.deepEqual(click(door, watson), []); events.mousedown({ button: 0, preventDefault: () => kept++ }); assert.equal(kept, 1, 'the cursor stays in the line');
  } finally { [globalThis.document, globalThis.requestAnimationFrame, globalThis.matchMedia] = before; }
});
