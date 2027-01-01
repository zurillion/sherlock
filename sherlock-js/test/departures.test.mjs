import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { departures, placeOf, signsNow, tipOf } from '../illustrated/departures.mjs';
import { speeches } from '../illustrated/balloons.mjs';
import { stageOf, stillHere } from '../illustrated/stage.mjs';
import { waitCommand } from '../illustrated/waiting.mjs';

const text = path => readFile(new URL(path, import.meta.url), 'utf8'), read = async path => JSON.parse(await text(path));
const data = await read('../data/game.json'), { scenes } = await read('../illustrated/images/scenes.json'), exits = await read('../illustrated/images/exits.json');
const start = () => new ClientSession(data, { npc_profile: 'world-v5', seed: 1, random_model: 'substitute' });
/** Plays a command, and gives every turn of it. */
function* turns(session, command) { let r = session.request('start-command', { command }); for (;;) { if (r.state) yield { messages: r.messages, state: r.state, entities: session.game.world.entities }; if (!r.running) return; r = session.request('continue-command', { job: r.job, interrupt: false }); } }

const HOLMES = 0, WATSON = 2, LESTRADE = 3, says = (...l) => l.map(text => ({ kind: 'narrative', text }));
/** A room with Holmes in it, and the others where one puts them. */
function room({ parent = null, where = {} } = {}) {
  const entities = []; entities[HOLMES] = { id: HOLMES, name: 'holmes', person: true, rooms: [10], parent };
  entities[WATSON] = { id: WATSON, name: 'watson', person: true, rooms: [10], parent: null }; entities[LESTRADE] = { id: LESTRADE, name: 'inspector lestrade', person: true, rooms: [10], parent: null };
  entities[20] = { id: 20, name: 'large oak door', rooms: [10, 12], parent: null, attributes: 0 }; for (const [id, more] of Object.entries(where)) Object.assign(entities[id], more);
  return [{ room: 10, player_id: HOLMES, visible: [], exits: [{ direction: 'N', target: 11, gate: null }, { direction: 'SE', target: 12, gate: 20 }, { direction: 'W', target: 13, gate: null }] }, entities];
}

test('Who goes away has a sign with the name and the way, also through a door', () => {
  const away = { where: { [WATSON]: { rooms: [11] }, [LESTRADE]: { rooms: [12] } } };
  assert.deepEqual(departures(says('Watson goes north.', 'Inspector Lestrade goes through the large oak door.'), ...room(away)).map(s => [s.name, s.word, s.exit.target]), [['WATSON', 'NORTH', 11], ['INSPECTOR LESTRADE', 'SOUTHEAST', 12]]);
  assert.deepEqual(departures(says('Watson says to you "Lestrade goes north. Inspector Lestrade goes west.".'), ...room(away)), [], 'what somebody says is not what happens');
  assert.deepEqual(departures(says('Watson goes north.', 'Watson enters.'), ...room()), [], 'who is here again has not gone');
  assert.deepEqual(departures(says('Watson goes north.', 'You go north.', 'You are in the hall.', 'Inspector Lestrade goes west.'), ...room({ where: { [WATSON]: { rooms: [30] }, [LESTRADE]: { rooms: [13] } } })).map(s => s.name), ['INSPECTOR LESTRADE'], 'the place from which Holmes comes is another one');
  assert.deepEqual(departures(says('Watson goes north.', 'Watson enters.', 'Watson goes west.'), ...room({ where: { [WATSON]: { rooms: [13] } } })).map(s => s.word), ['WEST'], 'one sign each, the last');
});

test('Who gets into a cab or a train, or out of the one of Holmes, has one too', () => {
  const [into] = departures(says('Inspector Lestrade climbs into the steam train.'), ...room({ where: { [LESTRADE]: { parent: 42 } } })); assert.equal(into.word, 'STEAM TRAIN'); assert.equal(into.into, 42);
  const [out] = departures(says('Inspector Lestrade climbs out of the steam train.'), ...room({ parent: 42, where: { [LESTRADE]: { rooms: [11], parent: null } } })); assert(out.out);
  assert.deepEqual(departures(says('Inspector Lestrade climbs out of the steam train.'), ...room()), [], 'who gets off where Holmes stands has come, not gone');
});

test('The signs stay until the next command, without those who are back', () => {
  const [state, entities] = room({ where: { [WATSON]: { rooms: [11] }, [LESTRADE]: { rooms: [12] } } }), old = departures(says('Watson goes north.', 'Inspector Lestrade goes southeast.'), state, entities); assert.equal(old.length, 2);
  assert.equal(signsNow(old, [], state, entities).length, 2); entities[WATSON].rooms = [10]; assert.deepEqual(signsNow(old, [], state, entities).map(s => s.who), [LESTRADE]);
  const again = [{ who: LESTRADE, name: 'INSPECTOR LESTRADE', word: 'WEST', exit: state.exits[2] }]; assert.deepEqual(signsNow(old, again, state, entities), again);
});

test('The arrow ends on the way that was taken, also on those that the picture does not show', () => {
  const [state] = room(), door = { direction: 'SE', target: 12, gate: 20, kind: 'door', shapes: [[[100, 200], [200, 200], [200, 500], [100, 500]]] }, path = { direction: 'W', target: 13, kind: 'path', shapes: [[[0, 600], [300, 600], [300, 700], [0, 700]]] }, back = { direction: 'N', target: 11, kind: 'path', behind: 180 };
  const at = exit => tipOf({ exit }, [door, path, back]); assert.deepEqual(at(state.exits[1]), { x: 150, y: 270, low: 410 }); assert.deepEqual(at(state.exits[2]), { x: 150, y: 650, low: 650 }); assert(at(state.exits[0]).free, 'behind who looks'); assert.equal(at(state.exits[0]).turn, 180, 'and the sign says on which side');
  assert.equal(tipOf({ exit: null }, [door]), null); assert.equal(at({ direction: 'E', target: 99 }), null);
  // Every way that a picture has is somewhere in it.
  for (const [room, ways] of Object.entries(exits)) for (const way of ways.filter(w => !w.out && !w.street && ('behind' in w || w.shapes?.length || w.beyond))) { const p = tipOf({ exit: way }, ways); assert.equal(p?.turn, way.behind); assert(p && p.low >= p.y && p.x >= 0 && p.x <= 1600 && p.y >= 0 && p.y <= 720, `${room} ${way.direction}`); }
});

test('A sign stays in the picture, off the people if it can, with its arrow on the way', () => {
  const frame = { width: 560, height: 252 }, size = { w: 180, h: 46 }, apart = (p, o) => p.left >= o.right || p.left + size.w <= o.left || p.top >= o.bottom || p.top + size.h <= o.top, inside = p => assert(p.left >= 0 && p.left + size.w <= frame.width && p.top >= 0 && p.top + size.h + p.arrow <= frame.height && p.at > 0 && p.at < size.w, JSON.stringify(p));
  const man = x => ({ left: x - 15, right: x + 15, top: 90, bottom: 200 }), tip = { x: 280, y: 130, low: 160 };
  for (const people of [[], [man(280)], [man(220), man(330)], [man(200), man(240), man(330)]]) { const p = placeOf(frame, size, tip, people); inside(p); for (const o of people) assert(apart(p, o)); assert(Math.abs(p.left + p.at - tip.x) < 1); assert(p.top + size.h + p.arrow >= tip.y - 1 && p.top + size.h + p.arrow <= tip.low + 1); }
  for (const x of [0, 40, 530, 560]) for (const y of [10, 60, 245]) inside(placeOf(frame, size, { x, y, low: y + 5 }));
  // Of a way behind who looks the sign is at the bottom, where nobody stands; the second one goes beside the first.
  const free = { x: 280, y: 249, low: 249, free: true }, one = placeOf(frame, size, free, [man(280), man(330)]); inside(one); assert(apart(one, man(280)) && apart(one, man(330)));
  const two = placeOf(frame, size, free, [], [{ left: one.left, right: one.left + size.w, top: one.top, bottom: frame.height }]); inside(two); assert(two.left >= one.left + size.w || two.left + size.w <= one.left); assert.equal(placeOf(frame, size, null).arrow, 0);
});

test('On the tour of Lestrade whoever speaks can be seen, also Straker who leaves in the minute in which Holmes arrives', async () => {
  const tour = ['SAY "HELLO" TO WATSON', 'WAIT', 'WAIT', 'WAIT', 'SAY "FOLLOW ME" TO WATSON', 'OPEN YOUR DOOR', 'W', 'D', 'OPEN DOOR', 'S', 'HAIL CAB', 'SAY "HELLO" TO CABBIE', 'CLIMB INTO CAB', 'SAY "GO TO KINGS CROSS ROAD" TO CABBIE', 'WAIT', 'WAIT', 'WAIT', 'PAY CABBIE', 'PAY 6D TO CABBIE', 'CLIMB OUT', 'NE', 'NE', 'NE', 'NE', 'SAY TO LESTRADE "GOOD MORNING"', 'SAY TO LESTRADE "HELLO"', ...Array(17).fill('I'), 'CLIMB INTO TRAIN', ...Array(15).fill('WAIT'),
    'S', 'CLIMB OUT', 'S', 'I', 'S', 'W', 'S', 'SW', 'S', 'SW', 'E', 'I', 'I', 'I', 'W', 'I', 'E', 'I', 'SE', 'I', 'E', 'I', 'N', 'I', 'N', 'I', 'N', 'N', 'NW', 'N', 'W', 'SW', 'S', 'SE', 'I', 'SW', 'E'];
  const session = start(); let absent = 0, signs = 0, bridge = [];
  for (const command of tour) for (const { messages, state, entities } of turns(session, command)) {
    const fresh = departures(messages, state, entities); signs += fresh.length; if (state.room === 88) bridge.push(...fresh.map(s => [s.name, s.word])); const cast = list => new Set(stageOf(state, list, scenes).cast.map(c => c.who));
    const groups = speeches(messages, entities).filter(b => !b.thought).map(b => b.who).filter(who => who.length), gone = groups.filter(who => !who.some(id => cast(entities).has(id))); if (!gone.length || state.room !== 88) continue;
    absent++; const back = cast(stillHere(state, entities, gone)); for (const who of gone) assert(who.some(id => back.has(id)), 'who speaks is in the picture'); for (const id of cast(entities)) assert(back.has(id), 'and so are the others');
  }
  assert(absent > 0, 'the case of the bridge'); assert.deepEqual(bridge.at(-1), ['CHIEF CONSTABLE STRAKER', 'WEST']); assert(signs > 10);
});

test('The two buttons let one minute go by, or five, at any hour', () => {
  assert.equal(waitCommand(1, { hour: 11, minute: 59, period: 'am' }), 'WAIT UNTIL 12:00PM'); assert.equal(waitCommand(1, { hour: 11, minute: 59, period: 'pm' }), 'WAIT UNTIL 12:00AM'); assert.equal(waitCommand(1, { hour: 12, minute: 59, period: 'pm' }), 'WAIT UNTIL 1:00PM'); assert.equal(waitCommand(1, { hour: 12, minute: 4, period: 'am' }), 'WAIT UNTIL 12:05AM');
  const session = start(), clock = () => session.request('state').clock, total = c => (c.day * 24 + c.hour % 12 + (c.period === 'pm' ? 12 : 0)) * 60 + c.minute, wait = n => { const from = clock(); for (const _ of turns(session, waitCommand(n, from))); return total(clock()) - total(from); };
  assert.deepEqual([wait(1), wait(5), wait(1), wait(1), wait(5)], [1, 5, 1, 1, 5]); for (const _ of turns(session, 'WAIT UNTIL 11:59AM')); assert.equal(wait(1), 1, 'over noon');
});

test('Both pages have the buttons by the clock and the signs on the picture, and the engine knows nothing of them', async () => {
  const [play, general, app] = await Promise.all(['../illustrated/play.mjs', '../illustrated/page.mjs', '../src/app.mjs'].map(text));
  for (const page of [play, general]) { assert.match(page, /waitButtons\(/); assert.match(page, /\.left\(/); assert.match(page, /\.begin\b/); assert.match(page, /\.keep\b/); } assert.match(app, /STAGE\?\.begin\?\.\(\)/); assert(!/departures|waiting\.mjs/.test(app));
});
