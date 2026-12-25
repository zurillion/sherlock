import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { parkCabs, stageOf, lightOf, tidy } from '../illustrated/stage.mjs';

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

const holmes = (at, pose = 'alone', who = 0) => ({ who, at, pose }), watson = (at, pose = 'alone', paper = true) => ({ who: 3, at, pose, paper });

test('Holmes and Watson sit where the game says, and Watson ends up on Holmes', () => {
  const { stage, play } = game();
  assert.deepEqual(stage().cast, [holmes('standing'), watson(24)]);
  assert.deepEqual(play('CLIMB INTO YOUR ARMCHAIR').cast, [holmes(23), watson(24)]);
  assert.deepEqual(play('GET OUT', 'CLIMB INTO WATSONS ARMCHAIR').cast, [holmes(24, 'under'), watson(24, 'lap')], 'also when Watson was there first');
  assert.deepEqual(play('GET OUT', 'SAY TO WATSON "FOLLOW ME"', 'CLIMB INTO YOUR ARMCHAIR').cast, [holmes(23, 'under'), watson(23, 'lap')]);
});

test('A disguise changes the figure, and the newspaper leaves Watson with the rules', () => {
  const { stage, play } = game();
  assert.deepEqual(play('SAY TO WATSON "GIVE ME THE DAILY CHRONICLE"').cast, [holmes('standing'), watson(24, 'alone', false)]);
  assert.deepEqual(play('OPEN PLAIN DOOR', 'NORTH', 'WEAR CHINA MANS DISGUISE').cast[0], holmes('standing', 'alone', 1));
  assert.deepEqual(play('TAKE OFF DISGUISE', 'WEAR OLD MANS DISGUISE').cast[0], holmes('standing', 'alone', 100));
  assert.deepEqual(play('SOUTH', 'CLIMB INTO YOUR ARMCHAIR').cast[0], holmes(23, 'alone', 100)); assert.equal(stage().key, 'baker-street-room');
});

test('In the dark only Holmes is seen, with whoever sits on him; inside the police cab nobody is', () => {
  const { session, play } = game(), entities = session.game.world.entities, view = (state, change = {}) => stageOf({ ...session.request('state'), ...state }, entities.map(e => ({ ...e, ...change[e.id] })), scenes);
  play('CLIMB INTO YOUR ARMCHAIR'); const alone = view({ dark: true }); assert.deepEqual(alone.cast, [holmes(23)]); assert.equal(alone.present(23), true); assert.equal(alone.present(24), false);
  assert.deepEqual(view({ dark: true }, { 3: { parent: 23 } }).cast, [holmes(23, 'under'), watson(23, 'lap')]);
  assert.deepEqual(view({}, { 0: { parent: 109 }, 3: { parent: 109 } }).cast, []);
  assert.deepEqual(view({}, { 3: { parent: null, rooms: [40] } }).cast, [holmes(23)]);
});

test('One cab waits in the street, or two; getting into one shows its inside, there and on the way', () => {
  const { stage, play } = game();
  assert.deepEqual(stage().cabs, []); play('OPEN YOUR DOOR', 'WEST', 'DOWN', 'OPEN FRONT DOOR', 'SOUTH', 'WAIT', 'WAIT', 'WAIT'); assert.deepEqual(stage().cabs, []);
  assert.deepEqual(play('HAIL CAB').cabs, [30]); const both = play('HAIL CAB'); assert.deepEqual(both.cabs, [30, 33]); assert.equal(both.cab, null); assert.equal(both.key, 'baker-street');
  while (stage().cabs.length) play('WAIT');
  const parked = play('HAIL CAB', 'GET INTO CAB'); assert.equal(parked.key, 'hansom-cab'); assert.equal(parked.name, 'baker street'); assert.equal(parked.cab, 30); assert.equal(parked.moving, false); assert.deepEqual(parked.cast, [holmes('cab')]); assert.deepEqual(parked.cabs, []);
  const away = play('SAY TO CABBIE "GO TO BUCKINGHAM PALACE ROAD"'); assert.equal(away.key, 'hansom-cab'); assert.equal(away.moving, true); assert.equal(away.cab, 30);
  while (stage().moving) play('WAIT'); assert.equal(stage().key, 'hansom-cab'); assert.equal(stage().name, 'buckingham palace road'); assert.equal(play('GET OUT').key, null); assert.deepEqual(stage().cabs, [30]);
});

test('Two cabs can travel at once: Holmes sees only who shares his, under any identity', () => {
  const { session } = game(), entities = session.game.world.entities, view = change => stageOf({ ...session.request('state'), room: 1, player_id: change.player ?? 0 }, entities.map(e => ({ ...e, ...change[e.id] })), scenes), inside = parent => ({ parent, rooms: [1] });
  assert.deepEqual(view({ 0: inside(33), 3: inside(33) }).cast, [holmes('cab'), watson('cab')]); assert.equal(view({ 0: inside(33) }).cab, 33);
  assert.deepEqual(view({ 0: inside(33), 3: inside(30) }).cast, [holmes('cab')]); assert.deepEqual(view({ player: 100, 100: inside(30) }).cast, [holmes('cab', 'alone', 100)]);
});

test('A cab keeps its place when the other one leaves', () => {
  assert.deepEqual(parkCabs([]), {}); assert.deepEqual(parkCabs([33]), { front: 33 }); assert.deepEqual(parkCabs([30, 33]), { front: 30, back: 33 });
  assert.deepEqual(parkCabs([30, 33], { front: 33 }), { front: 33, back: 30 }, 'the first to come stays in front');
  assert.deepEqual(parkCabs([33], { front: 30, back: 33 }), { back: 33 }); assert.deepEqual(parkCabs([30, 33], { back: 33 }), { front: 30, back: 33 });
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
