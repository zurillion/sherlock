import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { Game } from '../src/game.mjs';
import { createMenu, creditor, menuOf, owed } from '../illustrated/menu.mjs';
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
  const { title, entries } = g.menu({ who: 0 }), paper = entries.find(e => e.label === 'DAILY CHRONICLE'); assert.equal(title, 'ME'); assert.deepEqual(shown(entries), ['INVENTORY', 'DAILY CHRONICLE', 'YOUR MONEY', 'WAIT']); assert.deepEqual(shown(paper.entries), ['EXAMINE DAILY CHRONICLE', 'EXAMINE CLOSELY DAILY CHRONICLE', 'DROP DAILY CHRONICLE']);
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

test('On the page a menu gives one choice, opens what is behind a line, and goes away by itself', async () => {
  const names = ['document', 'addEventListener', 'removeEventListener', 'innerHeight', 'window'], before = names.map(k => globalThis[k]), heard = new Map();
  const element = (tag = 'div') => { const e = { tag, children: [], style: {}, attributes: {}, events: {}, className: '', setAttribute(k, v) { this.attributes[k] = v; }, append(...l) { this.children.push(...l); }, replaceChildren(...l) { this.children = l; }, remove() { page.children = page.children.filter(c => c !== this); }, addEventListener(k, f) { this.events[k] = f; }, contains(o) { return o === this || this.children.includes(o); }, focus() { document.activeElement = this; }, querySelectorAll() { return this.children.filter(c => c.tag === 'button'); }, querySelector() { return this.children.find(c => c.tag === 'button'); }, getBoundingClientRect: () => ({ width: 200, height: 100 }), classList: { contains: c => e.className.split(' ').includes(c) }, click() { this.onclick(); } }; return e; };
  const page = element(), line = element('input'); globalThis.document = { createElement: element, body: page, activeElement: line, documentElement: { clientWidth: 800 } }; globalThis.innerHeight = 600; globalThis.window = {}; globalThis.addEventListener = (k, f) => heard.set(k, f); globalThis.removeEventListener = k => heard.delete(k);
  try {
    const chosen = [], menu = createMenu(e => chosen.push(e.command)), two = { title: 'ME', entries: [{ command: 'INVENTORY' }, { label: 'OIL LAMP', entries: [{ command: 'EXAMINE OIL LAMP' }, { command: 'DROP OIL LAMP' }] }] }; let gone = 0; const show = (x = 10, y = 10) => { menu.open(two, { x, y }, () => gone++); return page.children[0]; }, texts = () => page.children[0].children.map(c => c.textContent), press = key => { let kept = 0; page.children[0].events.keydown({ key, stopPropagation() {}, preventDefault: () => kept++ }); return kept; };
    show(); assert.deepEqual(texts(), ['ME', 'INVENTORY', 'OIL LAMP']); assert(menu.isOpen); press('ArrowDown'); press('Enter'); assert.equal(document.activeElement.textContent, 'INVENTORY', 'the button hears ENTER by itself'); document.activeElement.click(); assert.deepEqual(chosen, ['INVENTORY']); assert.equal(gone, 1); assert.equal(menu.isOpen, false); assert.equal(document.activeElement, line, 'back to the line'); assert.equal(heard.size, 0);
    show(); press('ArrowUp'); assert.equal(document.activeElement.textContent, 'OIL LAMP'); press('ArrowRight'); assert.deepEqual(texts(), ['OIL LAMP', 'EXAMINE OIL LAMP', 'DROP OIL LAMP']); press('ArrowLeft'); assert.deepEqual(texts(), ['ME', 'INVENTORY', 'OIL LAMP']); assert(press('Escape')); assert.equal(gone, 2); assert.equal(chosen.length, 1);
    const low = show(790, 590); assert(parseFloat(low.style.left) + 200 <= 800 && parseFloat(low.style.top) + 100 <= 600, 'inside the window'); heard.get('pointerdown')({ type: 'pointerdown', button: 0, target: low }); assert(menu.isOpen); heard.get('pointerdown')({ type: 'pointerdown', button: 0, target: { closest: () => null } }); assert(!menu.isOpen); assert.equal(gone, 3);
    // The click that closes it on the picture does not open the door that is there; the next one does.
    show(); let stopped = 0; const click = () => heard.get('click')?.({ stopPropagation: () => stopped++, preventDefault() {} }); heard.get('pointerdown')({ type: 'pointerdown', button: 0, target: { closest: () => ({}) } }); click(); click(); assert.equal(stopped, 1);
    // Nor does it wait for ever: if that was not a click, the next one is as good as any.
    await new Promise(done => setTimeout(done, 5)); heard.clear(); show(); heard.get('pointerdown')({ type: 'pointerdown', button: 0, target: { closest: () => ({}) } }); await new Promise(done => setTimeout(done, 5)); heard.get('pointerdown')(); click(); assert.equal(stopped, 1);
  } finally { names.forEach((k, i) => { if (before[i] === undefined) delete globalThis[k]; else globalThis[k] = before[i]; }); }
});
