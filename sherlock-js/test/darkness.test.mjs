import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Game } from '../src/game.mjs';
import { ClientSession } from '../src/session.mjs';
import { recallTab, rememberTab } from '../src/tab-session.mjs';
import { RULES, stageOf } from '../illustrated/stage.mjs';

const read = async path => readFile(new URL(path, import.meta.url), 'utf8');
const data = JSON.parse(await read('../data/game.json')), { scenes } = JSON.parse(await read('../illustrated/images/scenes.json'));
const TOO_DARK = /TOO DARK/i, NIGHT = 21 * 60, LAMP = data.entities.find(e => e.name === 'oil lamp').id, BAKER = 5, HALL = 6;
const start = rules => new ClientSession(data, { npc_profile: 'world-v5', seed: 1, random_model: 'substitute', ...rules });
/** Plays a line to its end, and gives back all that is said. */
function play(session, command) {
  const said = []; let r = session.request('start-command', { command: `TURBO ${command}` });
  for (;;) { said.push(...r.messages.map(m => m.text)); if (!r.running) return said.join(' ').replace(/\s+/g, ' '); r = session.request('continue-command', { job: r.job, interrupt: false }); }
}
/** Holmes in a place at nine in the evening, with the lamp left at home and no cab about. */
function night(rules, room) { const session = start(rules), { world } = session.game; play(session, 'LOOK'); world.minutes = NIGHT; world.move(world.player, room); return session; }
const unlit = data.rooms.filter(r => r.id && r.name && !(r.flags & 128) && r.id < 106).map(r => r.id);

test('The night of the original, which the engine keeps unless it is asked otherwise: 68 places are dark, all but the street where a cab waits with its lanterns', () => {
  const session = night({}, BAKER), { world } = session.game, dark = unlit.filter(room => { world.move(world.player, room); return world.dark(); });
  world.move(world.player, BAKER); assert.match(play(session, 'GO NORTH'), TOO_DARK); assert.match(play(session, 'OPEN DOOR'), /I SEE NO DOOR/i); assert.equal(world.roomOf(), BAKER); assert.equal(session.request('state').dark, true);
  const cab = world.entities.find(e => e.name === 'hansom cab' && unlit.includes(e.rooms[0])).rooms[0]; assert.equal(unlit.length, 68); assert.deepEqual(unlit.filter(id => !dark.includes(id)), [cab]);
});

test('The modern night, for now always on in the illustrated version: one sees in every place, also without the lamp', () => {
  assert.deepEqual(RULES, { darkness: false }); const session = night(RULES, BAKER), { world } = session.game;
  for (const { id } of data.rooms) if (id) { world.move(world.player, id); assert.equal(world.dark(), false, `${id}`); const state = session.request('state'); assert.equal(state.dark, false); assert.equal(stageOf(state, world.entities, scenes)?.dark ?? false, false, `${id}`); }
  // Who comes home in the evening without the lamp finds the door, and the lamp is where it was.
  world.move(world.player, BAKER); assert.notEqual(world.roomOf(LAMP), BAKER); for (const line of ['OPEN DOOR', 'GO NORTH']) assert.doesNotMatch(play(session, line), TOO_DARK);
  assert.equal(world.roomOf(), HALL); assert.match(session.request('state').clock.label, /pm/i);
});

test('It is a rule of the page, not of the game: it goes on after a new game, a saved one and a tab that comes back, and no save imposes it', async () => {
  const tab = new Map(), storage = { getItem: k => tab.get(k) ?? null, setItem: (k, v) => tab.set(k, v) }, modern = night(RULES, BAKER), { save } = await modern.request('save'); rememberTab(storage, modern.game, {});
  const faithful = start(); await faithful.request('load', { save }); assert.equal(faithful.game.world.dark(), true); const again = start(RULES); await again.request('load', { save }); assert.equal(again.game.world.dark(), false);
  assert.equal(recallTab(storage, data, () => {}).game.world.dark(), true); assert.equal(recallTab(storage, data, () => {}, again.rules).game.world.dark(), false); assert.equal('darkness' in save.world, false);
  again.request('reset', { seed: 2 }); again.game.world.minutes = NIGHT; again.game.world.move(again.game.world.player, BAKER); assert.equal(again.game.world.dark(), false);
  assert.match(again.game.history.format(), /anche senza lampada/); assert.doesNotMatch(faithful.game.history.format(), /anche senza lampada/);
});

test('By day, and where there is a light, the two nights are the same game', () => {
  const both = [start(), start(RULES)]; for (const line of ['LOOK', 'SAY TO WATSON "HELLO."', 'TAKE LAMP', 'GO DOWN', 'OPEN DOOR', 'GO SOUTH', 9, 'LOOK', 'OPEN DOOR', 'GO NORTH']) { if (line === 9) { for (const s of both) s.game.world.minutes = NIGHT; continue; } const [a, b] = both.map(s => play(s, line)); assert.equal(a, b, line); }
  const [a, b] = both.map(s => s.game.dump()); delete a.command_history.meta; delete b.command_history.meta; assert.deepEqual(a, b);
  assert.equal(new Game(data).world.darkness, true);
});
