import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { Game } from '../src/game.mjs';
import { createMenu, creditor, hoursFrom, menuOf, owed } from '../illustrated/menu.mjs';
import { REMARKS, THEORIES, TOPICS, caseOf, rides } from '../illustrated/inquiry.mjs';
import { waitUntilCost } from '../src/wait-until.mjs';
import { roadNow, thingsNow, waysNow } from '../illustrated/pointing.mjs';
import { spoken } from '../illustrated/balloons.mjs';
import { stageOf } from '../illustrated/stage.mjs';

const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const data = await read('../data/game.json'), exits = await read('../illustrated/images/exits.json'), { scenes } = await read('../illustrated/images/scenes.json');
const open = seed => new ClientSession(data, { npc_profile: 'world-v5', seed, random_model: 'substitute' });
function game(seed = 1, session = open(seed)) {
  let fare = null; const entities = () => session.game.world.entities, state = () => session.request('state');
  const play = command => { const all = []; let r = session.request('start-command', { command }); for (;;) { all.push(...r.messages); if (!r.running) break; r = session.request('continue-command', { job: r.job, interrupt: false }); } if (fare !== null || all.some(m => /guv'nor/.test(m.text))) { const now = state(); for (const { text } of all) fare = creditor(text, now, entities(), fare); } return all.map(m => (m.kind === 'narrative' ? '' : `[${m.kind}] `) + m.text).join(' ').replace(/\s+/g, ' '); };
  const at = () => { const { moving, cabs } = stageOf(state(), entities(), scenes); return { state: state(), entities: entities(), moving, cabs, fare }; };
  return { session, play, state, entities, at, go: room => session.game.teleport(room), menu: found => menuOf(found, at()), lines: found => shown(menuOf(found, at()).entries), dump: () => session.game.dump() };
}
/** The same moment of a game again, to try another command in it. */
const again = (dump, session = open(1)) => { session.game = Game.load(data, structuredClone(dump)); return game(1, session); };
const shown = entries => entries.map(e => e.label ?? e.command), commands = entries => entries.flatMap(e => (e.entries ? commands(e.entries) : e.command ? [e.command] : []));

test('Every line of every menu is a command that the game understands, in the place where it is offered', () => {
  // What one finds by looking for it is there from the beginning here. The refusals are those of a click with the left button: what is locked, guarded or hidden, and two doors without a name.
  const HIDDEN = [47, 63, 64, 65, 81, 83, 85, 87, 88, 90], NO = { '12 NORTH': 'CANNOT GO', '62 SOUTH': 'CANNOT GO', '92 SOUTH': 'CANNOT GO', '47 SOUTH': 'CANNOT GO', '48 NORTH': 'CANNOT GO', '32 OPEN FRONT DOOR': 'LOCKED', '33 OPEN FRONT DOOR': 'LOCKED', '35 OPEN WINDOW': 'LOCKED', '102 OPEN WINDOW': 'LOCKED', '45 OPEN TRICIAS FRONT DOOR': 'LOCKED', '46 OPEN TRICIAS FRONT DOOR': 'LOCKED', '70 OPEN BEDROOM DOOR': 'I SEE NO', '72 OPEN SIDE DOOR': 'I SEE NO' }, refused = [], tried = new Set();
  for (const { id: room, exits: real } of data.rooms) {
    if (!real.length) continue; const g = game(); for (const id of HIDDEN) g.entities()[id].attributes |= 128; g.go(room); const now = g.at(), { cast } = stageOf(now.state, now.entities, scenes);
    const start = g.dump(), found = [...thingsNow(now.state, now.entities).map(id => ({ id })), ...cast.map(({ who }) => ({ who })), ...waysNow(exits[room] ?? [], now.state, now.entities)];
    for (const f of found) for (const command of commands(menuOf(f, now).entries)) {
      const key = f.way ? `${room} ${command}` : command; if (tried.has(key)) continue; tried.add(key); const said = again(start).play(command); if (!/\[(?:error|system)\]/.test(said)) continue;
      assert(key in NO && said.includes(NO[key]), `${room}: ${command} → ${said}`); refused.push(key);
    }
  }
  assert(tried.size > 450, `${tried.size}`); assert.deepEqual(refused.sort(), Object.keys(NO).sort());
});

test('For a person: what one says most often, words of one’s own, and going after them', () => {
  const g = game(), watson = g.menu({ who: 3 }); assert.equal(watson.title, 'WATSON');
  assert.deepEqual(shown(watson.entries), ['SAY TO WATSON "HELLO."', 'SAY TO WATSON "FOLLOW ME."', 'SAY TO WATSON "WAIT HERE."', 'SAY TO WATSON …', 'FOLLOW WATSON']);
  assert.deepEqual(watson.entries[3].say, { who: 3, name: 'WATSON', text: '' }); assert.match(g.play(commands(watson.entries)[0]), /You talk to Watson/);
  // The game asks which police man to go after, also when there is only one here. He can be spoken to.
  const guard = g.lines({ who: 11 }); assert(guard.includes('SAY TO LOCAL POLICE MAN "HELLO."')); assert(!guard.some(l => l.startsWith('FOLLOW')));
  // Who is unconscious is a thing for the game.
  const out = { ...g.at(), entities: g.entities().map(e => (e.id === 11 ? { ...e, person: false } : e)) }; assert(!commands(menuOf({ who: 11 }, out).entries).some(c => c.startsWith('SAY')));
});

test('For a thing: only what the game lets one do with it', () => {
  const g = game(); assert.deepEqual(g.menu({ id: 22 }), { title: 'OIL LAMP', entries: [{ command: 'TAKE OIL LAMP' }, { command: 'EXAMINE OIL LAMP' }, { command: 'EXAMINE CLOSELY OIL LAMP' }] });
  assert.deepEqual(g.lines({ id: 23 }), ['SIT IN YOUR ARMCHAIR', 'EXAMINE YOUR ARMCHAIR', 'EXAMINE CLOSELY YOUR ARMCHAIR']); g.play('SIT IN YOUR ARMCHAIR'); assert.equal(g.lines({ id: 23 })[0], 'GET OUT OF YOUR ARMCHAIR'); assert.equal(g.lines({ who: 0 })[0], 'GET OUT OF YOUR ARMCHAIR'); g.play('GET OUT OF YOUR ARMCHAIR');
  // What somebody holds is asked from them.
  assert.deepEqual(g.lines({ id: 25 }), ['SAY TO WATSON "GIVE ME THE DAILY CHRONICLE."']); assert.match(g.play(g.lines({ id: 25 })[0]), /Watson gives the daily chronicle to you/);
  // Holmes has with him what no picture shows.
  const { title, entries } = g.menu({ who: 0 }), paper = entries.find(e => e.label === 'DAILY CHRONICLE'); assert.equal(title, 'ME'); assert.deepEqual(shown(entries), ['INVENTORY', 'DAILY CHRONICLE', 'YOUR MONEY', 'WAIT', 'WAIT UNTIL …']); assert.deepEqual(shown(paper.entries), ['EXAMINE DAILY CHRONICLE', 'EXAMINE CLOSELY DAILY CHRONICLE', 'DROP DAILY CHRONICLE']);
  // In the dark one takes a thing but does not look at it.
  const dark = { ...g.at(), state: { ...g.state(), dark: true } }; assert.deepEqual(shown(menuOf({ id: 22 }, dark).entries), ['TAKE OIL LAMP']);
});

test('A disguise is worn and taken off, and Holmes has its name', () => {
  const g = game(); g.go(9); for (const [id, name, wear] of [[101, 'OLD MAN', 'OLD MANS DISGUISE'], [14, 'CHINA MAN', 'CHINA MANS DISGUISE']]) {
    assert(g.lines({ id }).includes(`WEAR ${wear}`), wear); g.play(`WEAR ${wear}`); const me = g.menu({ who: g.state().player_id }); assert.equal(me.title, name); assert(shown(me.entries).includes(`TAKE OFF ${wear}`)); assert(!commands(me.entries).some(c => c.startsWith('WEAR')));
    g.play(`TAKE OFF ${wear}`); assert.equal(g.menu({ who: g.state().player_id }).title, 'ME');
  }
});

test('For a door: going through it or opening it, and what else one does with a door', () => {
  const g = game(), door = () => waysNow(exits[8], g.state(), g.entities()).find(w => w.way.gate === 21); assert.deepEqual(g.menu(door()), { title: 'YOUR DOOR', entries: [{ command: 'OPEN YOUR DOOR' }, { command: 'EXAMINE YOUR DOOR' }, { command: 'EXAMINE CLOSELY YOUR DOOR' }] });
  g.play('OPEN YOUR DOOR'); assert.deepEqual(g.lines(door()), ['WEST', 'LOOK THROUGH YOUR DOOR', 'CLOSE YOUR DOOR', 'EXAMINE YOUR DOOR', 'EXAMINE CLOSELY YOUR DOOR']); g.play('CLOSE YOUR DOOR'); assert.equal(g.lines(door())[0], 'OPEN YOUR DOOR');
  g.go(62); const guarded = waysNow(exits[62], g.state(), g.entities()).find(w => w.way.gate === 12); assert.deepEqual(g.menu(guarded), { title: 'WAY OUT', entries: [{ command: 'SOUTH' }] }, 'the police man in the way is not a door');
});

test('One calls a cab from the road, in all the places where the game has one pass and in no other', () => {
  assert.deepEqual(Object.keys(exits).filter(room => exits[room].some(w => w.street)).map(Number).sort((a, b) => a - b), [...data.cab.streets].sort((a, b) => a - b));
  for (const room of data.cab.streets) {
    const g = game(); g.go(room); const road = roadNow(exits[room], []); assert(road.length, `${room}`); for (const l of road) { assert(l.length > 2); for (const [x, y] of l) assert(x >= 0 && x <= 1600 && y >= 0 && y <= 720); }
    const { title, entries } = g.menu({ street: true, marks: [] }); assert.equal(title, g.state().name.toUpperCase()); assert.deepEqual(entries, [{ command: 'HAIL CAB' }]); assert.match(g.play('HAIL CAB'), /You hail the hansom cab/, title); assert(g.at().cabs.length, 'at eight Lestrade takes one of his own in Parliament Street');
    assert.deepEqual(roadNow(exits[room], g.at().cabs), [], 'the game does not let one call another'); assert.match(g.play('HAIL CAB'), /I SEE NO CAB/);
  }
  assert.deepEqual(roadNow(exits[8], []), []);
});

test('The cabbie is told where to go, and is paid what he has asked for, once he has', () => {
  for (const wear of [null, 'OLD MANS DISGUISE', 'CHINA MANS DISGUISE']) {
    const g = game(); if (wear) { g.go(9); g.play(`WEAR ${wear}`); } g.go(18); g.play('HAIL CAB'); const [cab] = g.at().cabs, cabbie = { 30: 31, 33: 34 }[cab], pay = () => g.lines({ who: cabbie }).filter(l => l.startsWith('PAY')), where = () => g.lines({ who: cabbie }).includes('SAY TO CABBIE "GO TO …"');
    assert.equal(where(), false, 'from the street there is no point'); assert.equal(g.menu({ cab }).entries[0].command, 'CLIMB INTO CAB'); g.play('CLIMB INTO CAB'); assert.equal(where(), true); assert.deepEqual(pay(), []);
    g.play('SAY TO CABBIE "GO TO BUCKINGHAM PALACE ROAD"'); assert.equal(where(), false); for (let i = 0; i < 20 && g.at().moving; i++) { assert.deepEqual(pay(), [], 'he has not asked yet'); g.play('WAIT'); }
    const price = owed(cabbie, g.entities()); assert.match(price, /\d/); assert.deepEqual(pay(), [`PAY ${price} TO CABBIE`]); assert.match(g.play(pay()[0]), /pays? .+ To the cabbie/i); assert.deepEqual(pay(), []); assert.equal(owed(cabbie, g.entities()), null);
  }
});

test('Who asks for the money, and from whom', () => {
  const g = game(); g.go(18); g.play('HAIL CAB'); const [cab] = g.at().cabs, cabbie = { 30: 31, 33: 34 }[cab], people = g.entities, bill = to => `The cabbie says ${to}"Right guv'nor that will be 6d."`; assert.equal(creditor(bill('to you '), g.state(), people()), null, 'nothing is owed');
  g.play('CLIMB INTO CAB'); g.play('SAY TO CABBIE "GO TO BUCKINGHAM PALACE ROAD"'); while (g.at().moving) g.play('WAIT'); assert.equal(creditor(bill('to you '), g.state(), people()), cabbie); assert.equal(creditor(bill('to Watson '), g.state(), people()), null, 'it was not the ride of Holmes');
  assert.equal(creditor('You wait.', g.state(), people(), cabbie), cabbie, 'he is still waiting for it');
});

test('What is written in the balloon becomes something said to that person', () => {
  assert.equal(spoken('WATSON', 'follow me'), 'SAY TO WATSON "FOLLOW ME."'); assert.equal(spoken('WATSON', ' Hello. '), 'SAY TO WATSON "HELLO."'); assert.equal(spoken('CABBIE', 'go to "kings cross road"'), 'SAY TO CABBIE "GO TO KINGS CROSS ROAD."');
  for (const nothing of ['', '  ', '"', '.']) assert.equal(spoken('WATSON', nothing), null, JSON.stringify(nothing)); assert.match(game().play(spoken('WATSON', 'follow me')), /You talk to Watson/);
});

test('One can wait for an hour by choosing it', () => {
  assert.deepEqual(hoursFrom({ day: 0, hour: 8, minute: 1, period: 'am' }), ['8:15AM', '8:30AM', '8:45AM', '9:00AM', '10:00AM', '11:00AM', '12:00PM', '1:00PM', '2:00PM', '3:00PM', '4:00PM', '5:00PM', '6:00PM', '7:00PM', '8:00PM']);
  assert.deepEqual(hoursFrom({ day: 1, hour: 11, minute: 45, period: 'pm' }).slice(0, 6), ['12:00AM', '12:15AM', '12:30AM', '12:45AM', '1:00AM', '2:00AM']);
  // The game takes every one of them for the next time that the clock shows it, at any minute of the day.
  for (let now = 0; now < 1440; now++) {
    const h = Math.floor(now / 60), clock = { day: 0, hour: h % 12 || 12, minute: now % 60, period: h < 12 ? 'am' : 'pm' }; let last = 0;
    for (const time of hoursFrom(clock)) { const [, hour, minute, half] = time.match(/^(\d+):(\d\d)([AP])M$/), cost = waitUntilCost(hour << 8 | minute | (half === 'A' ? 16384 : 64), clock), then = (now + cost) % 1440; assert(cost > last && cost <= 720, `${now} ${time}`); last = cost; assert.equal(then, (hour % 12 + (half === 'P' ? 12 : 0)) * 60 + Number(minute)); }
  }
  const g = game(); g.play(commands(g.menu({ who: 0 }).entries).find(c => c.startsWith('WAIT UNTIL'))); assert.match(g.state().clock.label, /08:15am/);
});

// --- What there is to ask and to state, for who wants it -------------------
const hints = caseOf(data), hinted = (g, found, change = {}) => menuOf(found, { ...g.at(), hints, ...change }).entries, behind = (entries, label) => entries.find(e => e.label?.includes(label))?.entries ?? [];
/** Somebody comes to Baker Street, for the time of a question. */
const visit = (g, who) => { const e = g.entities()[who]; e.parent = null; e.rooms = [8]; e.attributes |= 128; e.person = true; };

test('The option adds what there is to ask and to state, and without it the menu keeps quiet', () => {
  const g = game(); visit(g, 5); const plain = g.menu({ who: 5 }).entries, more = hinted(g, { who: 5 }); assert(!plain.some(e => e.entries)); assert.deepEqual(more.filter(e => !e.entries), plain);
  // At first one can ask only what one asks of anybody.
  assert.deepEqual(behind(more, 'TELL ME ABOUT'), ['WHAT HAPPENED', 'YOUR ALIBI', 'YOUR ADDRESS'].map(about => ({ label: about, command: `SAY TO DAPHNE STRACHAN "TELL ME ABOUT ${about}."` })));
  // Nobody has seen anything yet: there is nothing to say to Watson, nor to ask him.
  assert.deepEqual(hinted(g, { who: 3 }), g.menu({ who: 3 }).entries); assert.deepEqual(shown(hinted(g, { who: 0 })), g.lines({ who: 0 }));
});

const asks = (g, who) => behind(hinted(g, { who }), 'TELL ME ABOUT'), about = (g, who) => shown(asks(g, who)), MAJOR = 'MAJOR PERCIVAL FFOULKES', TRICIA = 'TRICIA FENDER', BASIL = 'BASIL PHIPPS', CLOTHES = 'BLOODSTAINED CLOTHES';

test('Once all is found out one can ask it of everybody who could know: they all reply, only some know, and no answer of the game is left out', () => {
  const sorry = [], known = [];
  for (const who of [2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 95, 104]) {
    const g = game(), lady = who === 95; g.go(95); g.play('TAKE BLOODSTAINED CLOTHES'); g.go(8); g.session.game.history.learn([6, 7, 13]); visit(g, lady ? 13 : who);
    // Mrs Jones is there only once Tricia has owned up.
    if (lady) g.play(asks(g, 13).find(l => l.label === CLOTHES).command);
    const start = g.dump(), topics = TOPICS.filter(t => t.whom.includes(who) && t.about !== who), lines = commands(asks(again(start), who)); assert.equal(lines.length, topics.length, `${who}`);
    for (const [i, line] of lines.entries()) {
      const said = again(start).play(line).replace(/^You talk to .*?\. /, ''), key = `${who} ${topics[i].about}`; assert.match(said, /["”“]/, line); assert(!/\[(?:error|system)\]|Don't be silly/.test(said), `${line} → ${said}`);
      const no = /cannot help you with that/.test(said); (no ? sorry : known).push(key); assert.equal(no, !data.conversationTopics[who]?.[topics[i].about], `${line} → ${said}`);
    }
  }
  const all = Object.entries(data.conversationTopics).filter(([who]) => who < 254).flatMap(([who, topics]) => Object.keys(topics).map(id => `${who} ${id}`)); assert.deepEqual(known.sort(), all.sort()); assert.equal(known.length, 23); assert.equal(sorry.length, 47);
  // Who has an answer has company: no question tells by itself whom to ask.
  for (const { about: id, whom } of TOPICS) assert(whom.some(who => !data.conversationTopics[who]?.[id]) || id < 18, `${id}`);
});

test('A question is there once Holmes knows of what it is about: Basil, the Major and Tricia by their name, the clothes when he can show them', () => {
  const g = game(), people = [5, 8]; for (const who of [...people, 4]) visit(g, who); const here = (g, id) => Object.assign(g.entities()[id], { parent: null, rooms: [8], attributes: g.entities()[id].attributes | 128 }), named = () => people.map(who => about(g, who).filter(l => [BASIL, MAJOR, TRICIA, CLOTHES].includes(l)));
  assert.deepEqual(named(), [[], []]); const start = g.dump();
  // Straker tells who is at the Browns'; who P. F. is nobody has said.
  assert.match(g.play(commands(asks(g, 4)).find(c => c.includes('CASE'))), /fiancee? Basil Phipps/); assert.deepEqual(named(), [[BASIL], [BASIL]]); here(g, 47); assert.match(g.play('EXAMINE CRUMPLED NOTE'), /P\. ?F\./); assert.deepEqual(named(), [[BASIL], [BASIL]]);
  // The Major comes in: his name is enough, without a look around.
  const h = again(start); h.entities()[7].status = 0; h.session.messages([{ kind: 'narrative', text: 'Major Percival Ffoulkes enters.' }]); assert.deepEqual(about(h, 5).slice(3), [MAJOR]); assert(about(h, 8).includes(MAJOR));
  const met = again(start); met.entities()[7].status |= 128; assert(about(met, 5).includes(MAJOR), 'whom he has met he knows');
  // Of Tricia one reads in three places. To type the question, or to hear who cannot help, tells nothing.
  for (const [id, line] of [[67, 'EXAMINE BLOODSTAINED CLOTHES'], [65, 'EXAMINE NOTE'], [90, 'EXAMINE LETTERS']]) { const t = again(start); here(t, id); assert(!about(t, 5).includes(TRICIA)); assert.match(t.play(line), /Tricia/); assert(about(t, 5).includes(TRICIA) && about(t, 8).includes(TRICIA), line); assert.equal(about(t, 5).includes(CLOTHES), id === 67); }
  const typed = again(start); typed.play('SAY TO GARDENER "TELL ME ABOUT TRICIA FENDER."'); assert(!about(typed, 5).includes(TRICIA));
  // Nobody is asked about themselves, and Watson knows what Holmes knows.
  g.session.game.history.learn([6, 7, 13]); visit(g, 6); visit(g, 7); assert(!about(g, 6).includes(BASIL)); assert(!about(g, 7).includes(MAJOR)); assert.deepEqual(about(g, 3), []);
});

test('The names that Holmes has read stay with the game, and a game saved before this knows them from what he has met and examined', async () => {
  const g = game(); visit(g, 5); g.session.game.history.learn([7]); const { save } = await g.session.request('save'), other = open(2); await other.request('load', { save: JSON.parse(JSON.stringify(save)) }); assert(about(game(2, other), 5).includes(MAJOR)); other.request('reset', { seed: 3 }); assert.deepEqual(other.request('state').named_people, []);
  const old = g.dump(); delete old.command_history.named; const before = again(old); assert(!about(before, 5).includes(MAJOR)); before.entities()[6].status |= 128; before.entities()[65].status |= 64; assert.deepEqual(about(before, 5).slice(3), [BASIL, TRICIA]); old.command_history.named = ['x']; assert.throws(() => again(old), /Cronologia/);
});

test('The theories are those that Lestrade can judge, the right ones with the wrong ones, each after what it is about', () => {
  const g = game(), facts = data.randomInputs.worldLayout.facts.map(f => f.start); assert.deepEqual(THEORIES.map(t => t.fact).sort(), [0x996B, ...facts].sort(), 'all the hypotheses of the game, with the premise of the first');
  const said = who => commands(behind(hinted(g, { who }), 'WHAT YOU THINK')).map(c => c.match(/"(.*)\."/)[1]), sees = (id, bit = 64) => { g.entities()[id].status |= bit; }; visit(g, 2); assert.deepEqual([said(2), said(3)], [[], []]);
  sees(46, 128); assert.deepEqual(said(2), [], 'to have seen the corpse is not to have examined it'); sees(46); assert.deepEqual(said(2), ['MRS BROWN KILLED HERSELF']); sees(72); assert.deepEqual(said(2), ['MRS BROWN KILLED HERSELF']); sees(67);
  assert.deepEqual(said(2), ['MRS BROWN KILLED HERSELF', 'TRICIA KILLED MRS BROWN', 'TRICIA KILLED MRS JONES', 'MRS JONES KILLED TRICIA']); assert.deepEqual(said(3).slice(4), ['BOOKCASE HID CLOTHES', 'TRICIA OWNS CLOTHES']);
  // Of the den one knows after having been there, and that is in time: Lestrade has to hear of it before the night, when he goes and arrests the Major there.
  const DEN = 'MAJOR FFOULKES VISIT OPIUM DEN'; sees(47); assert(!said(2).some(l => l.startsWith('MAJOR')) && !said(3).some(l => l.startsWith('MAJOR')), 'the note says P. F. and nothing more'); sees(7, 128); assert(said(2).includes('MAJOR FFOULKES IS INNOCENT')); assert(said(3).includes('MAJOR FFOULKES KILLED MRS BROWN')); assert(!said(2).includes(DEN) && !said(3).includes(DEN), 'nobody has spoken of it yet'); const { room } = g.at().state; g.go(13); g.go(room); assert(said(2).includes(DEN)); assert(!said(2).includes('SALE LOCATION IS OLD MILL ROAD')); for (const id of [47, 65, 78, 85, 88, 90]) sees(id);
  assert.deepEqual(said(2), THEORIES.map(t => t.words)); assert.deepEqual(said(3), [...THEORIES, ...REMARKS].map(t => t.words)); visit(g, 6); sees(6, 128); assert.deepEqual(behind(hinted(g, { who: 6 }), 'WHAT YOU THINK'), [], 'only to the two who work on the case');
  const start = g.dump(); for (const line of commands(behind(hinted(g, { who: 2 }), 'WHAT YOU THINK'))) assert.match(again(start).play(line), /evidence|What proof/, line);
  // Watson has something to say of everything, sooner or later.
  for (const line of commands(behind(hinted(g, { who: 3 }), 'WHAT YOU THINK'))) { const h = again(start), told = h.play(line); assert(!/\[error\]/.test(told), `${line} → ${told}`); assert.match(told, /You talk to Watson/); }
});

test('The cabbie has the streets behind one line, and three of them only once Holmes knows of them', () => {
  const g = game(); g.go(18); g.play('HAIL CAB'); const [cab] = g.at().cabs, who = { 30: 31, 33: 34 }[cab], lines = how => behind(hinted(g, { who }), `"${how}`), PRIVATE = /PORTMAN|CAMDEN|SIDMOUTH/; assert.deepEqual(lines('GO TO'), []); g.play('CLIMB INTO CAB'); const start = g.dump();
  assert.deepEqual(lines('GO TO').map(l => l.label).sort(), ['ALDERGATE STREET', 'BAKER STREET', 'BISHOPS ROAD', 'BUCKINGHAM PALACE ROAD', 'PARLIAMENT STREET', 'SLATER STREET']);
  g.session.game.history.hear([32, 40, 45]);
  for (const how of ['GO TO', 'FURIOUSLY GO TO']) { const all = commands(lines(how)); assert.equal(all.length, data.cab.streets.length - 1); assert.equal(all.filter(c => PRIVATE.test(c)).length, 3); assert(!all.some(c => /KINGS CROSS|OLD MILL/.test(c))); for (const line of all) { const h = again(start); assert.match(h.play(line), /You talk to the cabbie/); assert(h.at().moving, line); } }
});

test('A private address is known once somebody says it or Holmes has been there, and a save keeps it', async () => {
  const streets = g => rides('CABBIE', 30, 'GO TO', { ...g.at(), hints }).map(l => l.label).filter(l => /PORTMAN|CAMDEN|SIDMOUTH/.test(l)); assert.deepEqual(streets(game()), []);
  for (const [who, about, street] of [[5, 'TRICIA FENDER', 'PORTMAN STREET'], [6, 'YOUR ADDRESS', 'CAMDEN STREET'], [7, 'YOUR ADDRESS', 'SIDMOUTH STREET']]) {
    const g = game(); visit(g, who); g.session.game.history.learn([13]); const { command } = behind(hinted(g, { who }), 'TELL ME ABOUT').find(l => l.label === about); let told = g.play(command); if (!told.toUpperCase().includes(street)) told = g.play('INVENTORY'); assert.match(told.toUpperCase(), new RegExp(street)); assert.deepEqual(streets(g), [street]);
    // In the file of a game, and in the tab.
    const { save } = await g.session.request('save'), other = open(2); await other.request('load', { save: JSON.parse(JSON.stringify(save)) }); assert.deepEqual(streets(game(2, other)), [street]); other.request('reset', { seed: 3 }); assert.deepEqual(streets(game(3, other)), []);
  }
  // The question alone tells nothing, and a game saved before this says at least where Holmes has been.
  const g = game(); g.play('SAY TO WATSON "TELL ME ABOUT CAMDEN STREET."'); assert.deepEqual(streets(g), []); g.go(45); const old = g.dump(); delete old.command_history.heard; assert.deepEqual(streets(again(old)), ['PORTMAN STREET']); old.command_history.heard = ['x']; assert.throws(() => again(old), /Cronologia/);
});

test('Both pages have the option, off at first, and hand the menu what it needs', async () => {
  const [play, general, page, app, build] = await Promise.all(['../illustrated/play.mjs', '../illustrated/page.mjs', '../illustrated/index.html', '../src/app.mjs', '../tools/build-pages.mjs'].map(p => readFile(new URL(p, import.meta.url), 'utf8')));
  assert.match(page, /<input type="checkbox" id="hints"> Suggerimenti</); for (const text of [play, general]) { assert.match(text, /rememberedBox\([^;]*HINTS_KEY/); assert.match(text, /caseOf\(data\)/); } assert.match(app, /Object\.assign\(STAGE,\{words:WORDS,data:bundle,/); assert(!/illustrated\/inquiry/.test(app)); assert.match(build, /'illustrated\/inquiry\.mjs'/);
});

test('On the page a menu gives one choice, opens what is behind a line, and goes away by itself', async () => {
  const names = ['document', 'addEventListener', 'removeEventListener', 'innerHeight', 'window'], before = names.map(k => globalThis[k]), heard = new Map();
  const element = (tag = 'div') => { const e = { tag, children: [], style: {}, attributes: {}, events: {}, className: '', setAttribute(k, v) { this.attributes[k] = v; }, append(...l) { this.children.push(...l); }, replaceChildren(...l) { this.children = l; }, remove() { page.children = page.children.filter(c => c !== this); }, addEventListener(k, f) { this.events[k] = f; }, contains(o) { return o === this || this.children.includes(o); }, focus() { document.activeElement = this; }, querySelectorAll() { return this.children.filter(c => c.tag === 'button'); }, querySelector() { return this.children.find(c => c.tag === 'button'); }, getBoundingClientRect: () => ({ width: 200, height: 100 }), classList: { contains: c => e.className.split(' ').includes(c) }, click(e) { this.onclick(e); }, closest(s) { return s === this.tag ? this : null; } }; return e; };
  const page = element(), line = element('input'); globalThis.document = { createElement: element, body: page, activeElement: line, documentElement: { clientWidth: 800 } }; globalThis.innerHeight = 600; globalThis.window = {}; globalThis.addEventListener = (k, f) => heard.set(k, f); globalThis.removeEventListener = k => heard.delete(k);
  try {
    const chosen = [], menu = createMenu(e => chosen.push(e.command)), two = { title: 'ME', entries: [{ command: 'INVENTORY' }, { label: 'OIL LAMP', entries: [{ command: 'EXAMINE OIL LAMP' }, { command: 'DROP OIL LAMP' }] }] }; let gone = 0; const show = (x = 10, y = 10) => { menu.open(two, { x, y }, () => gone++); return page.children[0]; }, texts = () => page.children[0].children.map(c => c.textContent), press = key => { let kept = 0; page.children[0].events.keydown({ key, stopPropagation() {}, preventDefault: () => kept++ }); return kept; };
    show(); assert.deepEqual(texts(), ['ME', 'INVENTORY', 'OIL LAMP']); assert(menu.isOpen); press('ArrowDown'); press('Enter'); assert.equal(document.activeElement.textContent, 'INVENTORY', 'the button hears ENTER by itself'); document.activeElement.click(); assert.deepEqual(chosen, ['INVENTORY']); assert.equal(gone, 1); assert.equal(menu.isOpen, false); assert.equal(document.activeElement, line, 'back to the line'); assert.equal(heard.size, 0);
    show(); press('ArrowUp'); assert.equal(document.activeElement.textContent, 'OIL LAMP'); press('ArrowRight'); assert.deepEqual(texts(), ['OIL LAMP', 'EXAMINE OIL LAMP', 'DROP OIL LAMP']); press('ArrowLeft'); assert.deepEqual(texts(), ['ME', 'INVENTORY', 'OIL LAMP']); assert(press('Escape')); assert.equal(gone, 2); assert.equal(chosen.length, 1);
    // One line at a time is lit, whether the keys or the mouse chose it.
    const root = show(), lit = () => (document.activeElement === root ? null : document.activeElement.textContent), over = (i, pointerType = 'mouse') => root.events.pointermove({ target: root.children[i], pointerType }); let below = null; document.elementFromPoint = () => below; const clicked = (i, pointerType = 'mouse') => root.children[i].click({ detail: 1, clientX: 0, clientY: 0, pointerType });
    assert.equal(lit(), null); over(2); assert.equal(lit(), 'OIL LAMP'); press('ArrowUp'); assert.equal(lit(), 'INVENTORY'); over(2); clicked(2); assert.equal(lit(), null, 'no line below the mouse'); over(2); assert.equal(lit(), 'DROP OIL LAMP'); over(1); assert.equal(lit(), 'EXAMINE OIL LAMP'); over(0); assert.equal(lit(), null, 'the title'); over(1); root.events.pointerleave({ pointerType: 'mouse' }); assert.equal(lit(), null);
    clicked(0); assert.deepEqual(texts(), ['ME', 'INVENTORY', 'OIL LAMP']); assert.equal(document.activeElement, root, 'the keys still go to the menu'); over(1, 'touch'); clicked(2, 'touch'); assert.equal(lit(), null); press('ArrowDown'); assert.equal(lit(), 'EXAMINE OIL LAMP'); press('ArrowLeft'); assert.equal(lit(), 'INVENTORY'); press('Escape'); gone = 2;
    assert(!/\.picture-menu button:hover/.test(await readFile(new URL('../illustrated/picture.css', import.meta.url), 'utf8')));
    const low = show(790, 590); assert(parseFloat(low.style.left) + 200 <= 800 && parseFloat(low.style.top) + 100 <= 600, 'inside the window'); heard.get('pointerdown')({ type: 'pointerdown', button: 0, target: low }); assert(menu.isOpen); heard.get('pointerdown')({ type: 'pointerdown', button: 0, target: { closest: () => null } }); assert(!menu.isOpen); assert.equal(gone, 3);
    // The click that closes it on the picture does not open the door that is there; the next one does.
    show(); let stopped = 0; const click = () => heard.get('click')?.({ stopPropagation: () => stopped++, preventDefault() {} }); heard.get('pointerdown')({ type: 'pointerdown', button: 0, target: { closest: () => ({}) } }); click(); click(); assert.equal(stopped, 1);
    // Nor does it wait for ever: if that was not a click, the next one is as good as any.
    await new Promise(done => setTimeout(done, 5)); heard.clear(); show(); heard.get('pointerdown')({ type: 'pointerdown', button: 0, target: { closest: () => ({}) } }); await new Promise(done => setTimeout(done, 5)); heard.get('pointerdown')(); click(); assert.equal(stopped, 1);
  } finally { names.forEach((k, i) => { if (before[i] === undefined) delete globalThis[k]; else globalThis[k] = before[i]; }); }
});
