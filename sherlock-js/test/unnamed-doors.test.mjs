// Two doors of the Browns' house cannot be called by their name. The dictionary
// has SIDE and BEDROOM as nouns, for EAST SIDE and BASILS BEDROOM, and a noun
// ends its phrase: DOOR is never read, and nothing here is a SIDE. A third door,
// to Tricia's kitchen, is there on the map, but its own record leaves out both rooms.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { OriginalSession } from '../original/session.mjs';
import { ClientSession } from '../src/session.mjs';

const root = new URL('../', import.meta.url), json = async path => JSON.parse(await readFile(new URL(path, root)));
const data = await json('data/game.json'), entry = await json('original/game-entry.json'), image = new Uint8Array(await readFile(new URL('original/game-entry.bin', root)));
const QUALIFIER = 0x60, NOUN = 0x50;

const at = (session, room) => { session.request('state'); session.game.teleport(room); return session; };
const original = room => at(new OriginalSession(data, image, entry, { seed: 1 }), room);
const rebuilt = room => at(new ClientSession(data, { npc_profile: 'world-v5', seed: 1, random_model: 'substitute' }), room);
const say = (session, command) => {
  let out = session.request('start-command', { command }); const text = [...out.messages];
  while (out.running) { out = session.request('continue-command', { job: out.job, interrupt: false }); text.push(...out.messages); }
  return text.map(m => m.text).join(' ').replace(/\s+/g, ' ').trim();
};

const STUDY = [
  ['OPEN SIDE DOOR', 'I SEE NO SIDE THAT YOU CAN OPEN'], ['OPEN DOOR', 'WHICH DOOR ?'],
  ['OPEN ALL', 'You open the wooden door. You open the side door. You open the drawer.'],
  ['CLOSE SIDE DOOR', 'I SEE NO SIDE THAT YOU CAN CLOSE'],
  ['CLOSE ALL', 'You close the wooden door. You close the side door. You close the drawer.'],
];
const PASSAGE = [
  ['OPEN BEDROOM DOOR', 'I SEE NO BEDROOM THAT YOU CAN OPEN'],
  ['OPEN ALL', 'You open the ornate door. You open the bedroom door. You open the thick heavy door.'],
];
const GUEST = [['OPEN BEDROOM DOOR', 'I SEE NO BEDROOM THAT YOU CAN OPEN'], ['OPEN DOOR', 'You open the bedroom door.']];

test('SIDE DOOR and BEDROOM DOOR are refused by the original and by the rebuilt engine alike', () => {
  for (const [room, lines] of [[72, STUDY], [70, PASSAGE], [75, GUEST]]) {
    const old = original(room), now = rebuilt(room);
    for (const [command, answer] of lines) { assert.equal(say(old, command), answer, `original, ${room}: ${command}`); assert.equal(say(now, command), answer, `rebuilt, ${room}: ${command}`); }
  }
});

test('They are the only two names with a noun where a qualifier belongs', () => {
  const words = new Map(data.dictionary.map(word => [word.id, word]));
  const odd = data.entities.filter(e => (e.qualifiers ?? []).some(q => q && words.has(q & 0x1FFF) && words.get(q & 0x1FFF).type !== QUALIFIER));
  assert.deepEqual(odd.map(e => [e.id, e.name]), [[53, 'bedroom door'], [56, 'side door']]);
  for (const form of ['side', 'bedroom']) assert.deepEqual(data.dictionary.filter(w => w.form === form).map(w => w.type), [NOUN]);
});

test('With the class of those two words changed in memory, the original opens the doors by name', () => {
  for (const [room, address, name] of [[72, 0x657D, 'side door'], [70, 0x5E8D, 'bedroom door']]) {
    const session = original(room); assert.equal(session.game.m[address], 0x5F);
    session.game.m[address] = 0x6F;
    assert.equal(say(session, `OPEN ${name.toUpperCase()}`), `You open the ${name}.`);
  }
});

test('The door of Tricia’s kitchen cannot be opened from there, in the original and in the rebuilt engine alike', () => {
  const absent = data.rooms.flatMap(room => room.exits.filter(exit => exit.gate && !data.entities.find(e => e.id === exit.gate).rooms.includes(room.id)).map(exit => [room.id, exit.target, exit.gate]));
  assert.deepEqual(absent, [[47, 48, 50], [48, 47, 50]], 'no other door is missing from its rooms');
  for (const make of [original, rebuilt]) {
    const session = make(47), no = 'I SEE NO PLAIN DOOR THAT YOU CAN ';
    assert.equal(say(session, 'OPEN PLAIN DOOR'), `${no}OPEN`);
    assert.equal(say(session, 'OPEN ALL'), 'You open the ornate door. You open the thick heavy door. You open the wall safe.');
    assert.equal(say(session, 'SOUTH'), 'YOU CANNOT GO SOUTH.');
    // The same door, opened in Baker Street.
    session.game.teleport(8); assert.match(say(session, 'OPEN PLAIN DOOR'), /^You open the plain door\./);
    session.game.teleport(47); assert.equal(say(session, 'CLOSE PLAIN DOOR'), `${no}CLOSE`);
    assert.match(say(session, 'SOUTH'), /^You go south\./);
  }
});

test('With those two rooms written in the record of the door, the original opens it', () => {
  const session = original(47), m = session.game.m, places = session.game.record(50) + 15, count = m[places - 15];
  assert.equal(say(session, 'OPEN PLAIN DOOR'), 'I SEE NO PLAIN DOOR THAT YOU CAN OPEN');
  for (const [from, to] of [[57, 47], [59, 48]]) m[places + m.subarray(places, places + count).indexOf(from)] = to;
  assert.equal(say(session, 'OPEN PLAIN DOOR'), 'You open the plain door.');
});
