import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { stageOf, lightOf, tidy } from '../illustrated/stage.mjs';

const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const data = await read('../data/game.json'), { scenes } = await read('../illustrated/images/scenes.json');
function game() {
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed: 1, random_model: 'substitute' });
  const stage = () => stageOf(session.request('state'), session.game.world.entities, scenes);
  const play = (...commands) => { for (const command of commands) { let r = session.request('start-command', { command }); while (r.running) r = session.request('continue-command', { job: r.job, interrupt: false }); } return stage(); };
  return { session, stage, play };
}

test('The picture follows Holmes through Baker Street and its doors', () => {
  const { stage, play } = game();
  assert.equal(stage().key, 'baker-street-room'); assert.equal(stage().open(21), false);
  assert.equal(play('OPEN YOUR DOOR').open(21), true); assert.equal(play('CLOSE YOUR DOOR').open(21), false);
  assert.equal(play('OPEN YOUR DOOR', 'WEST').key, 'baker-street-landing'); assert.equal(stage().open(21), true);
  assert.equal(play('DOWN').key, 'baker-street-hallway');
  assert.equal(play('OPEN FRONT DOOR', 'SOUTH').key, 'baker-street'); assert.equal(stage().open(19), true);
});

test('A thing leaves the picture when it is taken and returns when it is dropped', () => {
  const { stage, play } = game();
  for (const id of [22, 23, 24]) assert.equal(stage().present(id), true);
  assert.equal(play('TAKE LAMP').present(22), false); assert.equal(play('DROP LAMP').present(22), true);
  assert.equal(play('OPEN PLAIN DOOR', 'NORTH').key, 'baker-street-closet'); assert.equal(stage().present(14), true);
  assert.equal(play('WEAR CHINA MANS DISGUISE').present(14), false); assert.equal(stage().present(101), true);
  assert.equal(stage().present(22), false, 'the lamp stayed in the other room');
});

test('Night falls in the picture when it falls in the rules', () => {
  const { session } = game(), world = session.game.world;
  for (let hour = 0; hour < 24; hour++) { world.minutes = hour * 60; assert.equal(lightOf(world.clock()) === 'night', world.timeClass() === 1, `hour ${hour}`); }
});

test('A place without a picture still has its name', () => {
  const { session } = game(), state = { ...session.request('state'), room: 40, name: 'elsewhere' }, stage = stageOf(state, session.game.world.entities, scenes);
  assert.equal(stage.key, null); assert.equal(stage.name, 'elsewhere');
});

test('Quotation marks lose the blanks of the original', () => {
  assert.equal(tidy('Watson says " Good morning Holmes. "'), 'Watson says "Good morning Holmes."');
  assert.equal(tidy('I DO NOT KNOW THE WORD"NONSENSE "'), 'I DO NOT KNOW THE WORD "NONSENSE"');
  assert.equal(tidy('He says " Yes. " and "No."\nThen leaves.'), 'He says "Yes." and "No."\nThen leaves.');
  assert.equal(tidy('WHICH DOOR ?'), 'WHICH DOOR?');
});
