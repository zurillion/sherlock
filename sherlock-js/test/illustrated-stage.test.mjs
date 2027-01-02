import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { holdTrains, LEAVE, minutesOf, parkCabs, STAY, stageOf, TEARS, lightOf, tidy } from '../illustrated/stage.mjs';

const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const data = await read('../data/game.json'), { scenes } = await read('../illustrated/images/scenes.json');
function game(seed = 1) {
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed, random_model: 'substitute' });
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

test('The light of the picture changes when the rules change the part of the day', () => {
  const { session } = game(), world = session.game.world, PARTS = { 1: 'night', 2: 'evening', 3: 'afternoon', 4: 'morning', 5: 'dawn' };
  for (let minutes = 0; minutes < 1440; minutes += 20) { world.minutes = minutes; assert.equal(lightOf(world.clock()), PARTS[world.timeClass()], `minute ${minutes}`); }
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

test('In the dark only Holmes is seen: of the others there is the shape', () => {
  const shape = c => ({ ...c, dim: true });
  const { session, play } = game(), entities = session.game.world.entities, view = (state, change = {}) => stageOf({ ...session.request('state'), ...state }, entities.map(e => ({ ...e, ...change[e.id] })), scenes);
  play('CLIMB INTO YOUR ARMCHAIR'); const alone = view({ dark: true }); assert.deepEqual(alone.cast, [holmes(23), shape(watson(24))]); for (const chair of [23, 24]) assert.equal(alone.present(chair), true, 'somebody sits in it'); assert.equal(alone.present(22), false);
  assert.deepEqual(view({ dark: true }, { 3: { parent: 23 } }).cast, [holmes(23, 'under'), shape(watson(23, 'lap'))]);
  const empty = view({ dark: true }, { 3: { parent: null, rooms: [40] } }); assert.deepEqual(empty.cast, [holmes(23)]); assert.equal(empty.present(24), false);
  assert.deepEqual(view({}, { 3: { parent: null, rooms: [40] } }).cast, [holmes(23)]);
});

test('What lies in a drawer or under a sheet shows when it can be seen, and the furniture stays in the dark', () => {
  const { session } = game(), entities = session.game.world.entities, at = (room, change = {}, dark = false) => stageOf({ ...session.request('state'), room, dark }, entities.map(e => ({ ...e, ...change[e.id] })), scenes).present;
  assert.equal(entities[72].parent, 71); assert.equal(at(94)(71), true); assert.equal(at(94)(72), true); assert.equal(at(94, { 72: { parent: 0 } })(72), false, 'somebody carries it'); assert.equal(at(94, { 72: { parent: null, rooms: [97] } })(72), false);
  // The false bottom of the desk hides the papers until the game shows it; then drawer and all must be open.
  assert.equal(entities[63].attributes, 0); assert.equal(at(72)(61), true); assert.equal(at(72)(65), false); const seen = { 62: { attributes: 160 }, 63: { attributes: 160 }, 65: { attributes: 128 } }; assert.equal(at(72, seen)(65), true); assert.equal(at(72, { ...seen, 62: { attributes: 128 } })(65), false);
  assert.equal(at(94, {}, true)(71), true); assert.equal(at(95, {}, true)(67), false); assert.equal(at(95)(67), true);
  assert.equal(at(64)(60), false); assert.equal(at(64)(60, 67), true, 'the sofa of the next room shows through the door');
});

test('One cab waits in the street, or two; getting into one shows its inside, there and on the way', () => {
  const { stage, play } = game();
  assert.deepEqual(stage().cabs, []); play('OPEN YOUR DOOR', 'WEST', 'DOWN', 'OPEN FRONT DOOR', 'SOUTH', 'WAIT', 'WAIT', 'WAIT'); assert.deepEqual(stage().cabs, []);
  assert.deepEqual(play('HAIL CAB').cabs, [30]); const both = play('HAIL CAB'); assert.deepEqual(both.cabs, [30, 33]); assert.equal(both.cab, null); assert.equal(both.key, 'baker-street');
  while (stage().cabs.length) play('WAIT');
  const parked = play('HAIL CAB', 'GET INTO CAB'); assert.equal(parked.key, 'hansom-cab'); assert.equal(parked.name, 'baker street'); assert.equal(parked.cab, 30); assert.equal(parked.moving, false); assert.deepEqual(parked.cast, [holmes('cab')]); assert.deepEqual(parked.cabs, []);
  const away = play('SAY TO CABBIE "GO TO BUCKINGHAM PALACE ROAD"'); assert.equal(away.key, 'hansom-cab'); assert.equal(away.moving, true); assert.equal(away.cab, 30);
  while (stage().moving) play('WAIT'); assert.equal(stage().key, 'hansom-cab'); assert.equal(stage().name, 'buckingham palace road'); assert.equal(play('GET OUT').key, 'buckingham-palace-road'); assert.deepEqual(stage().cabs, [30]);
});

test('The cab of the police waits before the station, takes four people face to face, and stops where Basil is', () => {
  const { session } = game(), entities = session.game.world.entities, view = (room, change) => stageOf({ ...session.request('state'), room }, entities.map(e => ({ ...e, ...change[e.id] })), scenes), seat = who => ({ who, at: 'train', pose: 'alone' }), ride = room => view(room, Object.fromEntries([0, 2, 3, 4, 11].map(id => [id, { parent: 109, rooms: [room] }]).concat([[109, { parent: null, rooms: [room] }], [6, { parent: null, rooms: [103] }], [104, { parent: null, rooms: [103] }]])));
  const waits = room => view(room, { 0: { parent: null, rooms: [room] }, 109: { parent: null, rooms: [room] } }); assert.deepEqual(waits(50).cabs, [109]); assert.equal(waits(50).key, 'leatherhead-main-street'); assert.deepEqual(waits(103).cabs, [109]); assert.equal(waits(103).key, 'old-mill-road'); assert.deepEqual(waits(18).cabs, [109], 'and at last in London'); assert.equal(waits(18).key, 'kings-cross-road'); assert.deepEqual(waits(5).cabs, []);
  // It has a place of its own, that it never takes from the hansoms.
  assert.deepEqual(parkCabs([109]), { police: 109 }); assert.deepEqual(parkCabs([30, 33, 109], { front: 33, police: 109 }), { front: 33, back: 30, police: 109 }); assert.deepEqual(parkCabs([30], { police: 109, front: 30 }), { front: 30 });
  for (const [room, way, moving] of [[50, 'still', false], [105, 'moving', true], [103, 'mill', false], [18, 'still', false]]) {
    const stage = ride(room); assert.equal(stage.key, 'police-cab'); assert.equal(stage.ride, way); assert.equal(stage.moving, moving); assert.equal(stage.cab, 109); assert.deepEqual(stage.cabs, []);
    assert.deepEqual(stage.cast, [seat(0), { ...seat(3), paper: true }, seat(2), seat(4)], 'the constable is on the box, and who is outside is seen from the window');
  }
  assert.equal(ride(103).present(6, 103), true); assert.equal(ride(103).present(104, 103), true);
  assert.deepEqual(view(103, { 0: { parent: 109, rooms: [103] }, 6: { parent: null, rooms: [50] } }).present(6, 103), false, 'when they have gone the window shows only the mill');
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

test('A train is in the picture while it stands at the platform, seen from either side of the rails', () => {
  const { session, stage, play } = game(), none = { near: false, far: false };
  assert.deepEqual(stage().trains, none); session.game.teleport(20); assert.equal(stage().key, 'kings-cross-platform-one'); assert.deepEqual(stage().trains, none);
  while (!stage().trains.near) play('WAIT'); assert.equal(stage().minute % 10, 5); assert.deepEqual(stage().trains, { near: true, far: false });
  session.game.teleport(21); assert.deepEqual(stage().trains, { near: false, far: true }); assert.equal(stage().key, 'kings-cross-platform-two');
  session.game.teleport(19); assert.deepEqual(stage().trains, none);
  // Whoever gets in leaves the platform, and the train leaves with him.
  session.game.teleport(20); while (!stage().trains.near) play('WAIT'); const aboard = play('GET INTO TRAIN'); assert.equal(aboard.key, 'underground-train'); assert.equal(aboard.name, 'platform one'); assert.equal(aboard.ride, 'still'); assert.deepEqual(aboard.cast, [holmes('train')]);
  while (stage().ride === 'still') play('WAIT'); assert.equal(stage().key, 'underground-train'); assert.equal(stage().ride, 'moving'); assert.deepEqual(stage().trains, none);
});

test('Holmes meets Lestrade at platform three and finds him again on the train, through the country and the goods yard', () => {
  const { session, stage, play } = game(), lestrade = at => ({ who: 2, at, pose: 'alone' }), entities = () => session.game.world.entities;
  session.game.teleport(22); while (!stage().cast.some(c => c.who === 2)) play('WAIT'); assert.deepEqual(stage().cast, [holmes('standing'), lestrade('standing')]); assert.equal(stage().key, 'kings-cross-platform-three');
  while (entities()[2].parent === null) play('WAIT'); assert.equal(stage().trains.near, true); assert.deepEqual(stage().cast, [holmes('standing')], 'who is in the train stays in the text for who is not');
  const seated = play('GET INTO TRAIN'); assert.equal(seated.key, 'country-train'); assert.equal(seated.name, 'platform three'); assert.equal(seated.ride, 'still'); assert.deepEqual(seated.cast, [holmes('train'), lestrade('train')]);
  while (stage().ride === 'still') play('WAIT'); assert.equal(stage().ride, 'moving'); assert.equal(session.request('state').room, 3); assert.equal(stage().key, 'country-train'); assert.deepEqual(stage().cast, [holmes('train'), lestrade('train')]);
  while (stage().ride === 'moving') play('WAIT'); assert.equal(stage().ride, 'still'); assert.equal(session.request('state').room, 54); assert.deepEqual(stage().cast, [holmes('train')], 'he gets off at Leatherhead');
  while (stage().ride === 'still') play('WAIT'); assert.equal(stage().ride, 'shunting'); assert.equal(session.request('state').room, 4); assert.equal(stage().key, 'country-train');
});

test('Each train shows its own compartment, and only the people in it', () => {
  const { session } = game(), entities = session.game.world.entities, view = (room, change) => stageOf({ ...session.request('state'), room }, entities.map(e => ({ ...e, ...change[e.id] })), scenes), inside = (parent, room) => ({ parent, rooms: [room] });
  const trains = entities.filter(e => e.name === 'steam train').map(e => e.id); assert.deepEqual(trains, [36, 37, 38, 39, 40, 41, 42, 43]);
  for (const id of trains) assert.equal(view(2, { 0: inside(id, 2) }).key, entities[id].rooms[0] === 3 || id >= 42 ? 'country-train' : 'underground-train');
  assert.deepEqual(view(2, { 0: inside(37, 2), 2: inside(38, 2), 3: inside(37, 2) }).cast, [holmes('train'), watson('train')]);
  assert.deepEqual(view(1, { 0: inside(30, 1), 2: inside(30, 1) }).cast, [holmes('cab'), { who: 2, at: 'cab', pose: 'beside' }]);
});

test('A train that comes and goes within one WAIT stays in the picture long enough to be seen', () => {
  const here = { near: true, far: false }, none = { near: false, far: false }; assert.deepEqual(holdTrains(none, {}, 1000), {});
  const come = holdTrains(here, {}, 1000); assert.deepEqual(come, { near: { since: 1000 } }); assert.deepEqual(holdTrains(here, come, 9000), come);
  const gone = holdTrains(none, come, 1200); assert.equal(gone.near.until, 1000 + STAY); assert.deepEqual(holdTrains(none, gone, 1300), gone); assert.deepEqual(holdTrains(none, gone, 1000 + STAY), {});
  assert.equal(holdTrains(none, come, 60000).near.until, 60000 + LEAVE, 'whoever stood there a while only needs the time to leave');
  assert.deepEqual(holdTrains(here, gone, 2000), { near: { since: 2000 } }, 'the next one is another train');
});

test('The Leatherhead train comes in at platform four and goes out from platform three, as the board in the hall says', async () => {
  const { session, play } = game(), seen = { near: [], far: [] }, clock = () => { const { hour, minute, period } = session.request('state').clock; return `${hour % 12 + (period === 'pm' ? 12 : 0)}.${String(minute).padStart(2, '0')}`; };
  let before = { near: false, far: false }; session.game.teleport(22);
  for (let i = 0; i < 48; i++) { const { trains } = play('WAIT'); assert(!(trains.near && trains.far), 'it is one train, shunted'); for (const at of ['near', 'far']) if (trains[at] !== before[at]) seen[at].push(clock()); before = trains; }
  assert.deepEqual(seen.far.filter((_, i) => i % 2 === 0), ['9.00', '10.30', '12.00']); assert.deepEqual(seen.near.filter((_, i) => i % 2), ['9.25', '10.55']);
  const hall = await readFile(new URL('../illustrated/images/kings-cross-station-morning.svg', import.meta.url), 'utf8'), [out, into] = hall.split('Arrivals, platform 4'); for (const time of ['9.25', '10.55']) assert(out.includes(`>${time}<`)); for (const time of ['9.00', '10.30', '12.00']) assert(into.includes(`>${time}<`));
});

test('A place without a picture still has its name', () => {
  const { session } = game(), state = { ...session.request('state'), room: 999, name: 'elsewhere' }, stage = stageOf(state, session.game.world.entities, scenes);
  assert.equal(stage.key, null); assert.equal(stage.name, 'elsewhere');
});

test('Quotation marks lose the blanks of the original', () => {
  assert.equal(tidy('Watson says " Good morning Holmes. "'), 'Watson says "Good morning Holmes."');
  assert.equal(tidy('I DO NOT KNOW THE WORD"NONSENSE "'), 'I DO NOT KNOW THE WORD "NONSENSE"');
  assert.equal(tidy('He says " Yes. " and "No."\nThen leaves.'), 'He says "Yes." and "No."\nThen leaves.');
  assert.equal(tidy('WHICH DOOR ?'), 'WHICH DOOR?');
});

test('Straker waits at Leatherhead station, and the train from London stands at platform one before it leaves from two', () => {
  const { session, stage, play } = game(), straker = { who: 4, at: 'standing', pose: 'alone' }, seen = [], clock = () => { const { hour, minute, period } = session.request('state').clock; return `${hour % 12 + (period === 'pm' ? 12 : 0)}.${String(minute).padStart(2, '0')}`; };
  session.game.teleport(53); assert.equal(stage().key, 'leatherhead-station'); assert.deepEqual(stage().cast, [holmes('standing'), straker]);
  session.game.teleport(54); assert.equal(stage().key, 'leatherhead-platform-one'); let before = { near: false, far: false };
  for (let i = 0; i < 48 && seen.length < 4; i++) { const { trains } = play('WAIT'); assert(!(trains.near && trains.far), 'it is one train, shunted'); for (const at of ['near', 'far']) if (trains[at] !== before[at]) seen.push(`${at} ${trains[at]} ${clock()}`); before = trains; }
  assert.deepEqual(seen, ['near true 9.00', 'near false 9.10', 'far true 9.15', 'far false 9.25']);
  while (!stage().trains.far) play('WAIT'); session.game.teleport(55); assert.equal(stage().key, 'leatherhead-platform-two'); assert.deepEqual(stage().trains, { near: true, far: false });
  for (const [room, key] of [[50, 'leatherhead-main-street'], [104, 'leatherhead-police-station']]) { session.game.teleport(room); assert.equal(stage().key, key); }
});

test('Basil is where the game takes him, and at night he sleeps in his own bed: the rules make a thing of him', () => {
  const { session, stage } = game(), basil = (at = 'standing', pose = 'alone') => ({ who: 6, at, pose }), entities = session.game.world.entities;
  session.game.teleport(67); assert.equal(stage().key, 'brown-sitting-room'); assert.deepEqual(stage().cast, [holmes('standing'), { who: 5, at: 'standing', pose: 'alone' }, basil()]);
  // His own program turns him into "sleeping basil phipps", and back: seen with a light, or when the day begins.
  const view = (change, state = {}) => stageOf({ ...session.request('state'), room: 61, dark: false, ...state }, entities.map(e => ({ ...e, ...change[e.id] })), scenes), here = { rooms: [61], parent: null };
  assert.deepEqual(view({ 0: here, 6: here }).cast, [holmes('standing'), basil()]); assert.deepEqual(view({ 0: here, 6: { ...here, person: false } }).cast, [holmes('standing'), basil(76, 'asleep')]); assert.deepEqual(view({ 0: here, 6: { ...here, person: false } }, { dark: true }).cast, [holmes('standing'), { ...basil(76, 'asleep'), dim: true }]);
});

test('Daphne stands or sits on the sofa of the sitting room, in the evening in her wrapper, and at night she sleeps in her bed', () => {
  const { session } = game(), entities = session.game.world.entities, daphne = (at, pose = 'alone') => ({ who: 5, at, pose });
  const view = (room, change, clock = {}, light) => { const state = session.request('state'); return stageOf({ ...state, room, dark: false, clock: { ...state.clock, ...clock } }, entities.map(e => ({ ...e, ...change[e.id] })), scenes, light).cast.filter(c => c.who === 5); }, at = (room, parent = null) => ({ 0: { rooms: [room], parent: null }, 5: { rooms: [room], parent } }), evening = { hour: 8, minute: 10, period: 'pm' };
  assert.deepEqual(view(67, at(67)), [daphne('standing')]); assert.deepEqual(view(67, at(67, 60)), [daphne(60)]);
  assert.deepEqual(view(67, at(67), evening), [daphne('standing', 'night')]); assert.deepEqual(view(67, at(67, 60), evening), [daphne(60, 'night')]); assert.deepEqual(view(67, at(67), {}, 'night'), [daphne('standing', 'night')], 'the debug switch');
  assert.deepEqual(view(74, { ...at(74), 5: { rooms: [74], parent: null, person: false } }, evening), [daphne('bed', 'asleep')]);
});

test('In some games Daphne sits down on Monday afternoon, by her own program', () => {
  const { session, stage, play } = game(4), at = () => stage().cast.find(c => c.who === 5)?.at; session.game.teleport(67); assert.equal(at(), 'standing');
  for (let i = 0; i < 120 && at() === 'standing'; i++) play('WAIT'); assert.equal(at(), 60); assert.equal(stage().key, 'brown-sitting-room');
});

test('When the text says that Daphne breaks down, the picture shows it for a few minutes, and the game does not notice', async () => {
  const { createPicture } = await import('../illustrated/picture.mjs'), before = [globalThis.fetch, globalThis.document], poses = ['alone', 'sobbing', 'night'].map(pose => ({ dataset: { who: '5', at: 'standing', pose }, setAttribute(name, value) { this[name] = value; } }));
  const layer = () => ({ setAttribute() {}, append() {}, remove() {}, querySelectorAll: what => what === '[data-who]' ? poses : [] }); globalThis.fetch = async () => ({ ok: true, text: async () => '<svg/>' }); globalThis.document = { createElement: layer };
  try {
    const { session } = game(), box = { ...layer(), querySelectorAll: () => [layer()] }, draw = createPicture(box, scenes), shown = () => poses.filter(g => g.display === 'inline').map(g => g.dataset.pose); session.game.teleport(67);
    const r = session.request('start-command', { command: 'SAY TO DAPHNE "TELL ME WHAT HAPPENED"' }), state = { ...session.request('state'), exits: [] }, was = JSON.stringify(session.request('state')), entities = session.game.world.entities.map(e => e.id === 5 ? { ...e, parent: null, rooms: [67] } : e);
    const later = minutes => { const m = minutesOf(state.clock) + minutes; return { ...state, clock: { ...state.clock, hour: Math.floor(m % 1440 / 60) % 12 || 12, minute: m % 60, day: Math.floor(m / 1440), period: m % 1440 < 720 ? 'am' : 'pm' } }; };
    await draw(state, entities); assert.deepEqual(shown(), ['alone']); draw.hear('You talk to Daphne Strachan.'); assert.deepEqual(shown(), ['alone']);
    for (const m of r.messages) draw.hear(m.text); assert.deepEqual(shown(), ['sobbing'], 'the words of the game have changed'); assert.equal(JSON.stringify(session.request('state')), was);
    await draw(later(TEARS - 1), entities); assert.deepEqual(shown(), ['sobbing']); await draw(later(TEARS), entities); assert.deepEqual(shown(), ['alone']); await draw(later(-1), entities); assert.deepEqual(shown(), ['alone'], 'an older game was loaded');
  } finally { [globalThis.fetch, globalThis.document] = before; }
});

test('In a cab there is one place between Holmes and Watson, and the Major never needs a train', () => {
  const { session } = game(), entities = session.game.world.entities, view = (room, change) => stageOf({ ...session.request('state'), room }, entities.map(e => ({ ...e, ...change[e.id] })), scenes).cast, inside = (parent, room) => ({ parent, rooms: [room] }), alone = (who, at) => ({ who, at, pose: 'alone' });
  for (const who of [2, 6, 7, 13, 95]) assert.deepEqual(view(1, { 0: inside(30, 1), 3: inside(30, 1), [who]: inside(30, 1) }), [holmes('cab'), watson('cab'), alone(who, 'cab')]);
  assert.deepEqual(view(1, { 0: inside(30, 1), 6: inside(30, 1), 7: inside(30, 1) }), [holmes('cab'), { who: 6, at: 'cab', pose: 'beside' }]); assert.deepEqual(view(3, { 0: inside(42, 3), 6: inside(42, 3) }), [holmes('train'), alone(6, 'train')]);
  assert.deepEqual(view(3, { 0: inside(42, 3), 7: inside(42, 3) }), [holmes('train')], 'he stays in the text'); for (const who of [13, 95]) assert.deepEqual(view(2, { 0: inside(39, 2), [who]: inside(39, 2) }).length, 2);
});

test('On Monday afternoon the Major comes to Mrs Jones’ library, and Straker is there', () => {
  const { session, stage, play } = game(); session.game.teleport(94); let seen = null;
  for (let i = 0; i < 420 && !seen; i++) { const { cast, hour, minute, key } = play('WAIT'); if (cast.some(c => c.who === 7)) seen = { key, hour, minute, cast }; }
  assert(seen, 'he never came'); assert.equal(seen.key, 'jones-library'); assert.deepEqual(seen.cast.find(c => c.who === 7), { who: 7, at: 'standing', pose: 'alone' });
});

test('The two policemen are at their gates; the Major knocks one out, who lies there until Straker comes, and then has a bandage', () => {
  const { session, stage, play } = game(), eleven = () => session.game.world.entities[11], police = () => stage().cast.filter(c => c.who === 11 || c.who === 12), at = (who, at, pose) => ({ who, at, pose });
  session.game.teleport(62); assert.equal(stage().key, 'brown-gate'); assert.deepEqual(police(), [at(12, 'standing', 'alone')]); session.game.teleport(92); assert.equal(stage().key, 'jones-gate'); assert.deepEqual(police(), [at(11, 'standing', 'alone')]);
  play('WAIT UNTIL 2:10pm'); assert.deepEqual(police(), [at(11, 'standing', 'alone')]); for (let i = 0; i < 6 && eleven().person; i++) play('WAIT');
  assert.equal(eleven().name, 'unconscious police man'); assert.deepEqual(police(), [at(11, 'ground', 'out')]);
  play('WAIT UNTIL 2:50pm'); assert.deepEqual(police(), [at(11, 'ground', 'out')]); for (let i = 0; i < 6 && !eleven().person; i++) play('WAIT');
  assert.equal(eleven().name, 'local police man'); assert.deepEqual(stage().cast.filter(c => c.who === 11), []); session.game.teleport(eleven().rooms[0]); assert.deepEqual(police(), [at(11, 'standing', 'hurt')]); assert.match(stage().key, /^jones-/);
});

test('The three servants are in the kitchen on Monday morning, and after three the maid is gone', () => {
  const { session, stage, play } = game(), who = () => stage().cast.map(c => c.who).filter(id => [8, 9, 10].includes(id)), rooms = id => session.game.world.entities[id].rooms;
  session.game.teleport(65); assert.equal(stage().key, 'brown-kitchen'); assert.deepEqual(who(), [8, 9, 10]);
  play('WAIT UNTIL 3:05pm'); assert.deepEqual(rooms(10), [0]); assert(!who().includes(10)); session.game.teleport(rooms(8)[0]); assert(who().includes(8)); assert(stage().key, 'the gardener is in a place that has a picture');
});

test('The two bodies are things: the policemen take them away after three on Monday, and the picture loses them', () => {
  const { session, stage, play } = game(), { world } = session.game, seen = new Set(); session.game.teleport(94); assert(stage().present(72)); session.game.teleport(88); assert(stage().present(46));
  play('WAIT UNTIL 3:00pm'); assert(stage().present(46)); for (let i = 0; i < 40 && world.entities[46].rooms[0] !== 0; i++) { play('WAIT'); if (world.entities[46].parent === 12 && world.entities[12].rooms[0]) { session.game.teleport(world.entities[12].rooms[0]); const { cast, present } = stage(); seen.add(cast.some(c => c.who === 12) && !present(46)); } }
  assert.deepEqual([...seen], [true], 'he is in the picture, and what he carries is not'); session.game.teleport(88); assert(!stage().present(46)); for (let i = 0; i < 12 && world.entities[72].rooms[0] !== 0; i++) play('WAIT'); session.game.teleport(94); assert(!stage().present(72));
});

test('The German agent stands in the street, sits in the train with Basil and has a place in a cab', () => {
  const { session } = game(), entities = session.game.world.entities, view = (room, parent = null) => { const state = session.request('state'), here = { rooms: [room], parent }; return stageOf({ ...state, room, dark: false }, entities.map(e => ({ ...e, ...([0, 104].includes(e.id) ? here : {}) })), scenes); };
  const german = (at, pose = 'alone') => [{ who: 104, at, pose }], him = s => s.cast.filter(c => c.who === 104); for (const room of [50, 53, 54, 55, 23, 22, 21, 20, 19, 18]) assert.deepEqual(him(view(room)), german('standing'), `room ${room}`);
  assert.deepEqual(him(view(55, 43)), german('train')); assert.equal(view(55, 43).key, 'country-train'); assert.deepEqual(him(view(18, 33)), german('cab', 'beside')); assert.equal(view(18, 33).key, 'hansom-cab');
});

test('Tricia Fender follows Holmes from her house into a cab; when she confesses, the picture puts Mrs Jones in her place, with a face of her own', () => {
  const { session, stage, play } = game(1), { world } = session.game, rooms = who => world.entities[who].rooms, she = () => stage().cast.filter(c => c.who === 13 || c.who === 95), her = (who, at) => [{ who, at, pose: at === 'cab' ? 'beside' : 'alone' }], come = name => play(`SAY TO ${name} "FOLLOW ME"`);
  // The clock is moved on: her program only looks at the hour, first at one and then at eight.
  const later = (hour, minute) => { world.minutes = (24 + hour) * 60 + minute; for (let i = 0; i < 4; i++) play('WAIT'); }; play('WAIT'); later(0, 58); later(7, 56); session.game.teleport(47); for (let i = 0; i < 12 && !rooms(13).includes(47); i++) play('WAIT'); assert.deepEqual(rooms(13), [47], 'it is Tuesday morning'); session.game.teleport(95); play('GET BLOODY CLOTHES'); assert.equal(world.entities[67].parent, 0);
  // Without a word about it she is still Tricia: at home, in the street, in a cab.
  session.game.teleport(47); assert.deepEqual(she(), her(13, 'standing')); play('OPEN HEAVY DOOR'); come('TRICIA'); play('NORTH'); play('OPEN FRONT DOOR'); come('TRICIA'); play('NORTH'); assert.deepEqual(she(), her(13, 'standing'));
  for (let i = 0; i < 12 && !stage().cabs.length; i++) play('WAIT'); play('HAIL CAB'); come('TRICIA'); play('CLIMB INTO CAB'); assert.equal(stage().key, 'hansom-cab'); assert.deepEqual(she(), her(13, 'cab'));
  play('SAY TO TRICIA "TELL ME ABOUT CLOTHES"'); for (let i = 0; i < 4 && she()[0].who === 13; i++) play('WAIT'); assert.deepEqual(rooms(13), [0]); assert.deepEqual(she(), her(95, 'cab'));
  come('MRS JONES'); play('CLIMB OUT OF CAB'); assert.deepEqual(she(), her(95, 'standing'));
});

test('One time in five a cane is held under its knob: the page draws it once for each person in each place, and the game does not notice', async () => {
  const { createPicture, SHAFT } = await import('../illustrated/picture.mjs'), before = [globalThis.fetch, globalThis.document], layers = []; assert.equal(SHAFT, .2);
  const layer = () => { const grips = ['0', '6'].flatMap(who => ['knob', 'shaft'].map(grip => ({ dataset: { grip }, closest: () => ({ dataset: { who } }), setAttribute(name, value) { this[name] = value; } }))); return { grips, setAttribute() {}, append() {}, remove() {}, querySelectorAll: what => what === '[data-grip]' ? grips : [] }; };
  const box = { setAttribute() {}, append: l => layers.push(l), querySelectorAll: () => layers.slice(-1) }, held = () => layers.at(-1).grips.filter(g => g.display === 'inline').map(g => `${g.closest().dataset.who} ${g.dataset.grip}`);
  globalThis.fetch = async () => ({ ok: true, text: async () => '<svg/>', json: async () => [] }); globalThis.document = { createElement: layer };
  try {
    const { session, play } = game(), draws = [.19, .2, .9, 0]; let asked = 0; const draw = createPicture(box, scenes, { chance: () => draws[asked++] }), show = () => draw({ ...session.request('state'), exits: [] }, session.game.world.entities);
    session.game.teleport(18); const was = JSON.stringify(session.request('state')); await show(); assert.deepEqual(held(), ['0 shaft', '6 knob']); assert.equal(JSON.stringify(session.request('state')), was);
    play('WAIT'); await show(); await draw.light('night'); await draw.light(null); assert.deepEqual(held(), ['0 shaft', '6 knob']); assert.equal(asked, 2);
    session.game.teleport(19); await show(); assert.deepEqual(held(), ['0 knob', '6 shaft']); assert.equal(asked, 4);
  } finally { [globalThis.fetch, globalThis.document] = before; }
});

test('The debug menu shows the pictures in every light at any hour, and the game does not notice', async () => {
  const { createPicture } = await import('../illustrated/picture.mjs'), before = [globalThis.fetch, globalThis.document], asked = [];
  const element = () => ({ setAttribute() {}, append() {}, remove() {}, querySelectorAll: () => [] }), layers = [];
  // A picture of three words, and an hour that puts its name in the place of the second.
  globalThis.fetch = async url => { const name = String(url).split('/').at(-1); asked.push(name); return { ok: true, text: async () => '<svg fill="day"/>', json: async () => [1, 1, [name.match(/-(\w+)\.json$/)[1]]] }; }; globalThis.document = { createElement: element };
  try {
    const { session } = game(), state = { ...session.request('state'), exits: [] }, entities = session.game.world.entities, was = JSON.stringify([state, entities]), draw = createPicture({ ...element(), append: l => layers.push(l.innerHTML) }, scenes);
    assert.equal(lightOf(state.clock), 'morning'); await draw(state, entities); for (const light of ['dawn', 'afternoon', 'evening', 'night', null]) await draw.light(light);
    assert.deepEqual(layers, ['day', 'dawn', 'afternoon', 'evening', 'night', 'day'].map(light => `<svg fill="${light}"/>`));
    // The drawing comes once; of the other hours, only what changes.
    const [day, ...rest] = asked; assert.match(day, /-morning\.svg$/); assert.deepEqual(rest, ['dawn', 'afternoon', 'evening', 'night'].map(light => day.replace('morning.svg', `${light}.json`))); assert.equal(JSON.stringify([state, entities]), was);
  } finally { [globalThis.fetch, globalThis.document] = before; }
});

test('In the house in Portman Street the doors and the safe open as in the game; the door of the kitchen is that of Holmes’ closet', () => {
  const { session, stage, play } = game(1), closed = [103, 55, 50, 51, 86]; session.game.teleport(45); assert.equal(stage().key, 'portman-street'); for (const id of closed) assert.equal(stage().open(id), false, `${id}`);
  // On Monday the front door is locked.
  assert.equal(play('OPEN FRONT DOOR').open(103), false); session.game.teleport(46); assert.equal(stage().key, 'tricia-hall'); assert.equal(play('OPEN HEAVY DOOR', 'SOUTH').key, 'tricia-lounge');
  for (const id of [87, 88]) assert.equal(stage().present(id), false, 'nothing shows while the safe is shut'); assert.equal(play('OPEN WALL SAFE').open(86), true); for (const id of [87, 88]) assert.equal(stage().present(id), true); assert.equal(play('TAKE NOTE').present(87), false); assert.equal(stage().present(88), true);
  assert.equal(play('OPEN ORNATE DOOR', 'EAST').key, 'tricia-bedroom'); assert.equal(play('WEST').key, 'tricia-lounge');
  // An oddity of the original, kept: from here the door of the kitchen is not there, unless somebody opens it elsewhere.
  assert.equal(play('OPEN PLAIN DOOR').open(50), false); assert.equal(play('SOUTH').key, 'tricia-lounge'); session.game.teleport(8); play('OPEN PLAIN DOOR'); session.game.teleport(47); assert.equal(stage().open(50), true); assert.equal(play('SOUTH').key, 'tricia-kitchen');
});
