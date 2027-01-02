// The end of a game in the illustrated version: who is still there, and what is written over the picture.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { cardPlace, entersAt, shotAt, verdict } from '../illustrated/ending.mjs';
import { stageOf, stillHere } from '../illustrated/stage.mjs';
import { BELOW, SHOTS } from './helpers/pictures.mjs';

const text = path => readFile(new URL(path, import.meta.url), 'utf8'), read = async path => JSON.parse(await text(path));
const data = await read('../data/game.json'), { scenes } = await read('../illustrated/images/scenes.json'), { cases } = await read('fixtures/endings-reference.json');
const start = () => new ClientSession(data, { npc_profile: 'world-v5', seed: 1, random_model: 'substitute' });
const LESTRADE = 2, WATSON = 3, BASIL = 6, MAJOR = 7, OLD_MAN = 100, END = pointer => ({ entry: '9E74', reason: 'story', text_pointer: pointer });

/** The last words of a prepared case of the original (as in endings.test.mjs), and the state that they leave. */
function lastWords({ setup: s, steps: [{ input }] }) {
  const session = start(), g = session.game, w = g.world; if (Object.keys(s).length) g.submit('I');
  if ('room' in s) w.move(w.player, s.room); if ('actor_room' in s) w.move(s.actor, s.actor_room);
  if ('companions' in s) for (const [id, key] of [[2, 'lestrade'], [3, 'watson']]) { w.move(id, ['both', key].includes(s.companions) ? w.roomOf() : 8); w.scheduler.actor(id).due = 1000; }
  for (const at of s.proofs || []) w.npcs.facts.find(f => f.start === at).flags |= 2;
  if (s.actor) { w.npcs.program.states[s.actor].pc = s.pc; w.scheduler.actor(s.actor).due = w.tick; }
  let r = session.request('start-command', { command: input }); const said = [...r.messages]; while (r.running) { r = session.request('continue-command', { job: r.job }); said.push(...r.messages); }
  return { state: r.state, words: said.map(m => m.text).join(' '), entities: w.entities };
}

test('Every ending of the original says what the card says: one is a victory, two bring somebody in, four are a shot', () => {
  const seen = new Map(); for (const c of cases) { const over = c.steps.at(-1).ending; if (over?.reason === 'story' && c.steps.length === 1 && !seen.has(over.text_pointer)) seen.set(over.text_pointer, lastWords(c)); }
  assert.equal(seen.size, 9);
  for (const [pointer, { state, words }] of seen) {
    assert.equal(state.game_over.text_pointer, pointer); const { won, title, words: under, again } = verdict(state.game_over);
    assert.equal(won, /worlds greatest detective/.test(words), pointer); assert.equal(won, !/Perhaps you should try again/.test(words), pointer); assert.deepEqual([title, under, again], won ? ['Congratulazioni!', 'Hai risolto il caso', 'Gioca ancora'] : ['Game over', 'Hai fallito', 'Riprova']);
    assert.equal(entersAt(state.game_over), /Lestrade enters and says/.test(words) ? LESTRADE : /Basil enters and says/.test(words) ? BASIL : null, pointer); 
    assert.deepEqual(shotAt(state.game_over, OLD_MAN), /kills Major Ffoulkes/.test(words) ? { dies: MAJOR, by: LESTRADE } : /he shoots you|his first shot disposes of you/.test(words) ? { dies: OLD_MAN, by: BASIL } : null, pointer);
  }
  assert.equal(entersAt(null), null); assert.equal(shotAt(null, 0), null); for (const reason of ['quit', 'memory']) { const { won, words } = verdict({ entry: 'B0A6', reason }); assert.equal(won, false); assert.notEqual(words, 'Hai fallito'); }
});

test('Who comes in for the last words is in the picture, wherever Holmes is', async () => {
  const session = start(), base = session.request('state'), { entities } = session.game.world, rides = { 1: 30, 2: 36, 3: 42, 105: 109 };
  const at = (room, pointer, more = {}) => { const parent = rides[room] ?? null; return stageOf({ ...base, room, dark: false, game_over: END(pointer) }, entities.map(e => ({ ...e, ...(e.id === 0 || e.id === parent ? { rooms: [room], parent: e.id === 0 ? parent : null } : {}), ...more[e.id] })), scenes); };
  for (const { key, room } of scenes) {
    const svg = await text(`../illustrated/images/${key}-morning.svg`), shows = (who, pointer) => { const him = at(room, pointer).cast.find(c => c.who === who); assert(him, `${who} is not in ${key}`); assert.match(svg, new RegExp(`data-who="${who}" data-at="${him.at}" data-pose="${him.pose}"`), `${who} has no drawing in ${key}`); };
    shows(LESTRADE, '6A26'); if (room >= 33 && room <= 39 || room === 58) shows(BASIL, '759C');
  }
  assert.deepEqual(at(1, '6A26').cast.filter(c => c.who === LESTRADE).map(c => c.pose), ['beside'], 'in the place of Watson'); assert.deepEqual(at(1, '6A26', { 3: { rooms: [1], parent: 30 } }).cast.filter(c => c.who === LESTRADE).map(c => c.pose), ['alone'], 'or between the two');
 });

test('After a shot who is dead is on the ground, and who has fired still has the gun: every place where it can happen has their drawings', async () => {
  const session = start(), base = session.request('state'), { entities } = session.game.world, here = room => ({ rooms: [room], parent: null, person: true });
  const cast = (room, pointer, who, player_id = 0) => stageOf({ ...base, room, player_id, dark: false, game_over: pointer && END(pointer) }, entities.map(e => ({ ...e, ...([...who, player_id].includes(e.id) ? here(room) : { rooms: [], parent: null }) })), scenes).cast.map(c => `${c.who}/${c.at}/${c.pose}`).sort();
  const drawn = async (room, list) => { const svg = await text(`../illustrated/images/${scenes.find(s => s.room === room).key}-morning.svg`); for (const figure of list) { const [who, at, pose] = figure.split('/'); assert.equal(svg.includes(`data-who="${who}" data-at="${at}" data-pose="${pose}"`), !(pose === 'shot' && BELOW.includes(room)), `${figure} in ${room}`); } };
  const major = cast(12, '69BF', [LESTRADE, MAJOR, WATSON]); assert.deepEqual(major, ['0/standing/alone', `${LESTRADE}/standing/armed`, `${WATSON}/standing/alone`, `${MAJOR}/ground/shot`]); await drawn(12, major);
  for (const room of SHOTS) for (const pointer of room === 30 ? ['6B79'] : ['75D2', '759C']) for (const holmes of [0, 1, OLD_MAN]) {
    const list = cast(room, pointer, pointer === '759C' ? [WATSON] : [WATSON, BASIL], holmes); assert.deepEqual(list, [`${holmes}/ground/shot`, `${WATSON}/ground/kneeling`, `${BASIL}/standing/armed`]); await drawn(room, list);
  }
  assert(cast(12, '6A33', [LESTRADE, MAJOR]).every(figure => figure.endsWith('/standing/alone')), 'nobody is shot in the other endings'); assert(cast(35, null, [BASIL]).every(figure => figure.endsWith('/alone')));
});

test('Who speaks from a cab that goes away stays in it: it is the cab that is still here', () => {
  const session = start(), base = session.request('state'), { entities } = session.game.world, of = change => entities.map(e => ({ ...e, ...change[e.id] })), state = { ...base, room: 40, dark: false }, aboard = { rooms: [1], parent: 30 };
  const gone = of({ 0: { rooms: [40], parent: null }, 30: { rooms: [1], parent: null }, [MAJOR]: aboard }), who = list => stageOf(state, list, scenes).cast.map(c => c.who); assert.deepEqual(stageOf(state, gone, scenes).cabs, []);
  const back = stillHere(state, gone, [[MAJOR]]); assert.deepEqual(stageOf(state, back, scenes).cabs.map(c => c.id ?? c), [30]); assert(!who(back).includes(MAJOR), 'not on the pavement'); assert.equal(back[MAJOR].parent, 30);
  // From a train one only hears a voice, and who goes away on foot is shown as before.
  const train = of({ 0: { rooms: [20], parent: null }, [BASIL]: { rooms: [2], parent: 36 } }); assert.deepEqual(stillHere({ ...state, room: 20 }, train, [[BASIL]]), train);
  const walks = of({ 0: { rooms: [40], parent: null }, [MAJOR]: { rooms: [41], parent: null } }); assert(who(stillHere(state, walks, [[MAJOR]])).includes(MAJOR));
});

test('Every vehicle seen from outside says where its people sit', async () => {
  for (const { key, room } of scenes) { const svg = await text(`../illustrated/images/${key}-morning.svg`), count = name => svg.split(`${name}="`).length - 1; if (room !== 1) assert.equal(count('data-seat'), count('data-driver'), key); }
});

test('The card stays in the picture and off the faces', () => {
  const man = (x, top = 90, h = 150) => ({ left: x - 25, right: x + 25, top, bottom: top + h }), frame = { width: 620, height: 280 }, card = { w: 240, h: 118 };
  for (const people of [[], [man(310)], [man(250), man(390)], [man(120), man(220), man(330), man(450)]]) {
    const { left, top } = cardPlace(frame, card, people); assert(left >= 0 && top >= 0 && left + card.w <= frame.width && top + card.h <= frame.height);
    for (const o of people) { const face = o.top + 37; assert(!(left < o.right && left + card.w > o.left && top < face && top + card.h > o.top + 30), `${people.length} people`); }
  }
  const lies = { left: 190, right: 430, top: 190, bottom: 226 }, { left, top } = cardPlace(frame, card, [lies]); assert(!(left < lies.left + 60 && left + card.w > lies.left && top < lies.bottom && top + card.h > lies.top), 'who lies there has the face on the left');
  const alone = cardPlace(frame, card); assert(Math.abs(alone.left + card.w / 2 - frame.width / 2) < 20, 'in the middle, if nobody is there');
});

test('Both pages show the card, with the buttons that they already have, and the main one does not know what it is', async () => {
  const [page, play, app] = await Promise.all(['../illustrated/page.mjs', '../illustrated/play.mjs', '../src/app.mjs'].map(text));
  assert.match(page, /endingOver\([^;]*\$\('reset'\)\.click\(\)[^;]*\$\('load-game'\)\.click\(\)/); assert.match(play, /endingOver\([^;]*\$\('restart'\)\.click\(\)[^;]*\$\('load'\)\.click\(\)/); assert.match(app, /STAGE\?\.over\?\.\(/); assert(!/ending\.mjs|endingOver/.test(app));
});
