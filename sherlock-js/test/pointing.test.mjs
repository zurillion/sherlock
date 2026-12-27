import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { arrow, boarding, commandOf, headOf, insertName, keepLine, nameOf, pointAt, waysNow } from '../illustrated/pointing.mjs';

const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const data = await read('../data/game.json'), exits = await read('../illustrated/images/exits.json');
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
    ['GET IN|', 'inspector lestrade', 'GET IN INSPECTOR LESTRADE|'], ['EXAMINE A|', 'german agent', 'EXAMINE A GERMAN AGENT|'], ['EXAMINE OLD MAN|', 'local police man', 'EXAMINE OLD MAN LOCAL POLICE MAN|'], ['SAY TO|', 'tricia fender', 'SAY TO TRICIA FENDER|'],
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
      assert(way.behind === undefined ? way.shapes?.length || way.beyond?.length : way === ways.at(-1) && !way.shapes && !way.beyond, `${room} ${way.direction}: it shows, or it is the only one behind us`); }
  }
});

test('The arrow for the way behind us points there, on the floor, and never into the picture', () => {
  const tip = a => { const l = arrow(a), [x, y] = l[4]; return [x - (l[0][0] + l[1][0]) / 2, y - (l[0][1] + l[1][1]) / 2]; };
  for (const { behind } of Object.values(exits).flat().filter(w => 'behind' in w)) { assert(behind >= -180 && behind <= 180); for (const [x, y] of arrow(behind)) assert(x > 600 && x < 1000 && y > 560 && y < 720, `${behind}`); }
  assert.deepEqual(tip(180).map(Math.sign), [0, 1]); assert.equal(tip(-180)[0], 0); assert.deepEqual(tip(140).map(Math.sign), [1, 1]); assert.deepEqual(tip(-140).map(Math.sign), [-1, 1]);
  for (const a of [55, 90]) { assert(tip(a)[0] > 100 && Math.abs(tip(a)[1]) < 1); assert(tip(-a)[0] < -100 && Math.abs(tip(-a)[1]) < 1); }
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

test('A secret way can be clicked once it is open, and a train hides what is across the rails', () => {
  const { session, world, state } = game(); session.game.teleport(94); const way = exits[94].find(w => w.gate === 66), open = world.entities.map(e => e.id === 66 ? { ...e, attributes: e.attributes | 32 } : e);
  assert.equal(commandOf(way, state(), world.entities), null); assert.equal(commandOf(way, state(), open), 'WEST');
  session.game.teleport(16); const across = train => waysNow(exits[16], state(), world.entities, train).length; assert(across(false) > across(true));
  assert.equal(commandOf(exits[5][0], state(), world.entities), null, 'not an exit of this place');
});

test('A click on a cab gets Holmes into the one that lights up', () => {
  const aboard = (cabs, id) => { const { session, world, play } = game(), room = cabs.includes(109) && !cabs.includes(30) ? 50 : 18; session.game.teleport(room); for (const cab of cabs) world.entities[cab].rooms = [room]; const { cab, command } = boarding(id, cabs); assert.match(play(command), /You climb into the (hansom|police) cab/); assert.equal(world.entities[world.player].parent, cab, `${command}, ${cabs}`); return `${command} ${cab}`; };
  assert.equal(aboard([30], 30), 'CLIMB INTO CAB 30'); assert.equal(aboard([33], 33), 'CLIMB INTO CAB 33'); assert.equal(aboard([109], 109), 'CLIMB INTO CAB 109');
  assert.equal(aboard([30, 33], 33), 'CLIMB INTO CAB 30', 'the game knows no way to choose the second'); assert.equal(aboard([30, 33], 30), 'CLIMB INTO CAB 30');
  assert.equal(aboard([30, 109], 109), 'CLIMB INTO POLICE CAB 109'); assert.equal(aboard([30, 109], 30), 'CLIMB INTO CAB 30');
});

test('A click on a way out keeps the line that was being written', () => {
  const field = { value: 'SAY TO WAT', selectionStart: 10, selectionEnd: 10, setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; } }, sent = [];
  keepLine(field, () => { field.value = 'NORTH'; sent.push(field.value); field.value = ''; field.selectionStart = field.selectionEnd = 0; }); assert.deepEqual(sent, ['NORTH']); assert.deepEqual([field.value, field.selectionStart, field.selectionEnd], ['SAY TO WAT', 10, 10]);
});

test('In the picture a person comes before the door behind, and nothing answers while the game is busy', () => {
  const before = [globalThis.document, globalThis.requestAnimationFrame, globalThis.matchMedia], frames = [], element = (dataset = {}) => ({ dataset, classList: { add() {}, remove() {} }, style: {}, append() {}, setAttribute() {}, querySelector: () => null, querySelectorAll: () => [], matches: () => false, closest(what) { return what.split(', ').some(q => q.slice(6, -1) in dataset) ? this : null; } });
  const watson = element({ who: '3' }), door = element({ way: '0' }), wall = element(), scene = { ...element(), contains: e => e !== outside }, outside = element({ who: '5' }), events = {}, box = { ...element(), querySelectorAll: () => [scene], addEventListener: (kind, f) => { events[kind] = f; } }, said = []; let here = [], ready = true, kept = 0;
  globalThis.document = { createElement: () => element(), createElementNS: () => element(), elementsFromPoint: () => here }; globalThis.requestAnimationFrame = f => frames.push(f); globalThis.matchMedia = () => ({ matches: false });
  try {
    const { world } = game(), show = pointAt(box, { ready: () => ready, exit: c => said.push(`> ${c}`), person: n => said.push(n) }), click = (...l) => { here = l; events.click({ clientX: 1, clientY: 1 }); return said.splice(0); };
    show([{ command: 'NORTH', shapes: [[[0, 0], [9, 0], [9, 9]]] }], world.entities);
    assert.deepEqual(click(door, wall, watson), ['watson']); assert.deepEqual(click(door, wall), ['> NORTH']); assert.deepEqual(click(wall), []); assert.deepEqual(click(outside, door), ['> NORTH'], 'the picture that is fading away does not answer');
    // A cab hides the door behind it, and has its cabbie on the box; its lamps light the street and are nothing to click.
    const cab = { ...element({ cab: '30' }), querySelector: () => watson, getAttribute: () => 'inline' }, lamps = element({ cab: '30' }); show([{ command: 'NORTH', shapes: [[[0, 0], [9, 0], [9, 9]]] }], world.entities, [30]);
    assert.deepEqual(click(door, cab), ['> CLIMB INTO CAB']); assert.deepEqual(click(door, element({ driver: '31' }), cab), ['cabbie']); assert.deepEqual(click(lamps, door), ['> NORTH']);
    // The arrow is under the feet of Watson until it shows; then it is over them.
    const back = element({ way: '1' }), tip = { ...element(), matches: what => what === '.behind .show', closest: what => (what === '[data-way]' ? back : null) }, touch = { ...element(), closest: what => (what === '[data-way]' ? back : null) }; box.getBoundingClientRect = () => ({ left: 0, top: 0 });
    show([{ command: 'NORTH', shapes: [[[0, 0], [9, 0], [9, 9]]] }, { command: 'SOUTH', shapes: [], behind: 180 }], world.entities);
    assert.deepEqual(click(tip, touch, watson), ['watson']); const move = (...l) => { here = l; events.pointermove({ clientX: 1, clientY: 1 }); frames.splice(0).forEach(f => f()); }; move(touch, wall); assert.deepEqual(click(tip, touch, watson), ['> SOUTH']); assert.deepEqual(click(touch, watson), ['watson'], 'beside the arrow the person comes first');
    ready = false; assert.deepEqual(click(door, watson), []); events.mousedown({ button: 0, preventDefault: () => kept++ }); assert.equal(kept, 1, 'the cursor stays in the line');
  } finally { [globalThis.document, globalThis.requestAnimationFrame, globalThis.matchMedia] = before; }
});
