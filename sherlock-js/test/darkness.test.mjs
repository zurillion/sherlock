import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Game } from '../src/game.mjs';
import { ClientSession } from '../src/session.mjs';
import { seal } from '../src/save.mjs';
import { recallTab, rememberTab } from '../src/tab-session.mjs';
import { NIGHTS, RULES, stageOf } from '../illustrated/stage.mjs';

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

test('The modern night, that the illustrated version has unless the other is chosen: one sees in every place, also without the lamp', () => {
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

test('One changes the night between a command and the next, and the history of the commands says so', async () => {
  const s = start(NIGHTS.modern.rules), { world } = s.game; play(s, 'LOOK'); world.minutes = NIGHT; world.move(world.player, BAKER); assert.equal(s.request('state').dark, false); const before = s.game.dump();
  const { state, messages } = s.request('rules', NIGHTS.faithful.rules); assert.equal(state.dark, true); assert.deepEqual(messages, []); assert.match(play(s, 'GO NORTH'), TOO_DARK); assert.match(s.game.history.format(), /serve una luce, come nell’originale/);
  s.request('rules', NIGHTS.faithful.rules); assert.equal(s.game.history.format().match(/# Notte:/g).length, 2, 'choosing the same again is no change');
  s.request('rules', NIGHTS.modern.rules); assert.equal(s.request('state').dark, false); assert.doesNotMatch(play(s, 'OPEN DOOR'), TOO_DARK); assert.equal(s.game.history.format().match(/# Notte:/g).length, 3);
  // Nothing else of the game has moved, and the choice outlives a new game and a saved one.
  const same = start(NIGHTS.modern.rules); await same.request('load', { save: (await seal(before)) }); same.request('rules', NIGHTS.faithful.rules); const after = same.game.dump(); delete before.command_history; delete after.command_history; assert.deepEqual(after, before);
  same.request('reset', { seed: 3 }); assert.equal(same.game.world.darkness, true);
  const waiting = start(NIGHTS.modern.rules), { job } = waiting.request('start-command', { command: 'WAIT UNTIL 9:00' }); assert(job); assert.throws(() => waiting.request('rules', NIGHTS.faithful.rules), /Completa il comando/);
});

test('In the faithful night the picture is another one, by the clock or by the light that is asked for: dark, or lit by the lamp where the lamp is', () => {
  const s = night({}, BAKER), { world } = s.game, clear = () => { for (const e of world.entities) if (e && e.id !== LAMP && !e.person && e.properties & 128 && ((e.attributes ^ 183) & 92) === 0) e.rooms = []; };
  const at = (room, light, kind = 'faithful') => { world.move(world.player, room); clear(); return stageOf(s.request('state'), world.entities, scenes, light, kind); }, lampTo = (who, room) => { world.move(LAMP, room); world.entities[LAMP].parent = who; };
  const pose = (stage, who) => stage.cast.find(c => c.who === who)?.pose;
  for (const { key, room, gloom } of scenes) { const stage = at(room); assert.equal(stage.light, gloom ? 'gloom' : 'night', key); assert.equal(stage.dark, gloom === 'dark', key); assert.equal(stage.hours, 'night', key); assert.equal(stage.lamp, null, key); assert.equal(at(room, undefined, 'modern').light, 'night', key); }
  // The lamp on the ground, in the hand of Holmes and in the hand of Watson.
  lampTo(null, BAKER); let stage = at(BAKER); assert.equal(stage.dark, false); assert.equal(stage.lamp, 'floor'); assert.equal(pose(stage, 0), 'alone');
  lampTo(0, BAKER); stage = at(BAKER); assert.equal(stage.dark, false); assert.equal(stage.lamp, '0'); assert.equal(pose(stage, 0), 'lamp'); assert.equal(pose(at(BAKER, undefined, 'modern'), 0), 'alone', 'the modern night has no such picture');
  world.move(3, BAKER); lampTo(3, BAKER); stage = at(BAKER); assert.equal(stage.lamp, '3'); assert.equal(pose(stage, 3), 'lamp'); assert.equal(pose(stage, 0), 'alone');
  // Without it, who else is there is a shape, also who ends the game with a shot; Holmes one can still make out.
  const dims = stage => stage.cast.map(c => [c.who, Boolean(c.dim)]); assert.deepEqual(dims(stage), [[0, false], [3, false]]); lampTo(null, 8); assert.deepEqual(dims(at(BAKER)), [[0, false], [3, true]]);
  const shot = stageOf({ ...s.request('state'), game_over: { text_pointer: '759C' } }, world.entities, scenes, undefined, 'faithful').cast; assert.deepEqual(shot.map(c => [c.who, c.pose, Boolean(c.dim)]), [[0, 'shot', false], [3, 'kneeling', true], [6, 'armed', true]]); lampTo(3, BAKER);
  // By day the light of the debug menu shows it all the same, and the other lights are as ever. What the game itself allows does not change.
  world.minutes = 10 * 60; stage = at(BAKER, 'night'); assert.equal(stage.light, 'gloom'); assert.equal(stage.lamp, '3'); assert.equal(s.request('state').dark, false); lampTo(null, 8); assert.equal(at(BAKER, 'night').dark, true); assert.equal(at(BAKER, 'night', 'modern').light, 'night');
  for (const light of [undefined, 'dawn', 'morning', 'afternoon', 'evening']) { const stage = at(BAKER, light); assert.equal(stage.light, light ?? 'morning'); assert.equal(stage.dark, false); assert.equal(stage.lamp, null); assert.equal(pose(stage, 0), 'alone'); }
  world.minutes = NIGHT; assert.equal(at(BAKER, 'morning').dark, false, 'and by night one can ask for the day');
});

test('Both pages offer the two nights, the modern one first, and keep the choice', async () => {
  assert.deepEqual(Object.keys(NIGHTS), ['modern', 'faithful']); const [play, general, page, app] = await Promise.all(['../illustrated/play.mjs', '../illustrated/page.mjs', '../illustrated/index.html', '../src/app.mjs'].map(read));
  for (const text of [play, general]) { assert.match(text, /rememberedMenu\([^;]*NIGHT_KEY/); assert.match(text, /NIGHTS\[[^\]]+\]\.rules/); } assert.match(page, /<select id="night"/); assert.match(app, /change:rules=>update\(session\.request\('rules',rules\)\.state\)/);
});
