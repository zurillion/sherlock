import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { acted, actIn } from '../illustrated/acts.mjs';
import { balloonsIn, speeches } from '../illustrated/balloons.mjs';
import { stageOf } from '../illustrated/stage.mjs';

const text = path => readFile(new URL(path, import.meta.url), 'utf8'), data = JSON.parse(await text('../data/game.json')), { scenes } = JSON.parse(await text('../illustrated/images/scenes.json')), gate = await text('../illustrated/images/jones-gate-morning.svg');
/** Plays a command, and gives every turn of it. */
function* turns(session, command) { let r = session.request('start-command', { command }); for (;;) { if (r.state) yield { messages: r.messages, state: r.state, entities: session.game.world.entities }; if (!r.running) return; r = session.request('continue-command', { job: r.job, interrupt: false }); } }
const key = ({ who, at, pose }) => `${who}/${at}/${pose}`, drawn = c => gate.includes(`data-who="${c.who}" data-at="${c.at}" data-pose="${c.pose}"`);

test('The game tells the blow and the rescue, each in one line; both are three parts that the picture of the gate can show', () => {
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed: 1, random_model: 'substitute' }), found = [], w = session.game.world; for (const turn of turns(session, 'WAIT UNTIL 2:10PM')) assert(!turn.messages.some(m => m.text && actIn(m.text)));
  session.game.teleport(92); w.move(3, 92);
  for (const { messages, state, entities } of turns(session, 'WAIT UNTIL 3:05PM')) for (const m of messages) { const act = m.kind === 'narrative' && m.text ? actIn(m.text) : null; if (act) found.push({ act, cast: stageOf(state, entities, scenes).cast, said: speeches(messages, entities) }); }
  assert.deepEqual(found.map(f => f.act.map(p => p.cast.map(key))), [[['7/gate/raised'], ['7/gate/struck'], ['7/standing/alone', '11/ground/out']], [['4/standing/alone', '11/ground/out'], ['4/ground/reviving'], ['4/standing/alone', '11/standing/hurt']]]);
  for (const { act, cast } of found) for (const part of act) { const now = acted(cast, part); assert(part.cast.every(drawn), part.text); assert.equal(now.filter(c => c.who === 11 || part.cast.some(p => p.who === c.who)).length, part.cast.length, 'nobody is there twice'); assert(now.some(c => c.who === 3), 'the others stay'); }
  // The words of the captions are those of the game, and nothing else.
  assert.deepEqual(found[0].act.map(p => p.text), ['Major Percival Ffoulkes…', '…knocks the police man unconscious from behind.', '']); assert.deepEqual(found[1].act.map(p => p.text), ['Seeing the unconscious police man…', '…Chief Constable Straker attempts to revive him.', 'As he comes to he says “It was the Major, he came from behind.”']);
  assert(found[1].said.some(s => s.text === 'It was the Major, he came from behind.')); assert.deepEqual(acted(found[1].cast, null), found[1].cast);
  // What comes of it is what the last part shows: the state of the game has it already.
  assert.deepEqual(found[1].cast.filter(c => [4, 11].includes(c.who)).map(key).sort(), ['11/standing/hurt', '4/standing/alone']);
});

test('The constables have the dead in their arms as long as the game leaves them there', () => {
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed: 1, random_model: 'substitute' }), w = session.game.world, seen = { 11: new Set(), 12: new Set() }; for (const t of turns(session, 'WAIT UNTIL 2:10PM')) void t; session.game.teleport(92); w.move(3, 92);
  for (const { state, entities } of turns(session, 'WAIT UNTIL 3:35PM')) for (const [who, body] of [[11, 72], [12, 46]]) {
    const room = entities[who].rooms[0]; if (!room) continue; const here = { ...state, room }, { cast, present } = stageOf(here, entities, scenes), one = cast.find(c => c.who === who); if (!one) continue;
    assert.equal(one.pose === 'carrying', entities[body].parent === who, `${who} in ${room}`); if (one.pose === 'carrying') { seen[who].add(room); assert(!present(body, room), 'and it is no longer where it was'); }
  }
  assert.deepEqual([...seen[11]], [94, 97, 96, 93, 92, 50, 104]); assert.deepEqual([...seen[12]], [88, 89, 78, 77, 76, 62, 50, 104]);
});

test('The parts go on with the mouse, also without the balloons; with them, the last is the one of who comes to', async () => {
  const names = ['document', 'addEventListener', 'removeEventListener', 'getComputedStyle'], before = names.map(k => globalThis[k]), events = new Map(), body = new Set();
  const element = () => { const e = { children: [], style: {}, append(...l) { this.children.push(...l); for (const c of l) c.parent = this; }, setAttribute() {}, remove() { this.parent.children = this.parent.children.filter(c => c !== this); }, offsetWidth: 200, offsetHeight: 60 }; return e; };
  const box = Object.assign(element(), { clientWidth: 800, clientHeight: 360, clientLeft: 0, clientTop: 0, getBoundingClientRect: () => ({ left: 0, top: 0 }), querySelectorAll: () => [] }), turn = () => new Promise(done => setImmediate(done));
  const shown = () => box.children.at(-1)?.children.filter(c => !c.hidden).map(c => c.textContent).join(' | ') ?? null, fire = async (kind, more = {}) => { for (const f of [...events.get(kind) ?? []]) f({ ...more, preventDefault() {}, stopImmediatePropagation() {} }); await turn(); };
  globalThis.document = { createElement: element, createElementNS: element, body: { classList: { add: c => body.add(c), remove: c => body.delete(c) } } }; globalThis.getComputedStyle = () => ({ lineHeight: '10px' });
  globalThis.addEventListener = (kind, f) => events.set(kind, [...events.get(kind) ?? [], f]); globalThis.removeEventListener = (kind, f) => events.set(kind, events.get(kind).filter(g => g !== f));
  try {
    const people = [{ id: 11, name: 'local police man', noun: 0, person: true }], messages = [{ kind: 'narrative', text: 'Seeing the unconscious police man, Chief Constable Straker attempts to revive him. As he comes to he says " It was the Major, he came from behind. ".' }];
    let on = false, can = true, over; const acts = [], talk = balloonsIn(box, () => on, null, () => {}, part => { acts.push(part && part.cast.map(key).join(' ')); return can; }), start = async () => { over = false; acts.length = 0; talk.after(messages, people).then(() => { over = true; }); await turn(); };
    await start(); assert.equal(shown(), 'Seeing the unconscious police man… | continue ▸'); assert(body.has('talking')); await fire('click'); assert.equal(shown(), '…Chief Constable Straker attempts to revive him. | continue ▸'); assert.equal(acts.at(-1), '4/ground/reviving');
    await fire('click'); assert.equal(shown(), 'As he comes to he says “It was the Major, he came from behind.” | continue ▸'); assert(!over); await fire('click'); assert(over); assert.equal(acts.at(-1), null, 'the picture is again that of the game'); assert.equal(box.children.length, 0);
    await start(); await fire('keydown', { key: 'Escape' }); assert(over, 'ESC skips all of it'); assert.deepEqual(acts, ['4/standing/alone 11/ground/out', null]);
    on = true; await start(); await fire('click'); await fire('click'); assert.match(shown(), /It was the Major, he came from behind\. \| continue ▸$/); assert(!/As he comes/.test(shown())); assert.equal(acts.at(-1), '4/standing/alone 11/standing/hurt', 'he is on his feet while he speaks'); await fire('click'); assert(over);
    on = can = false; await start(); assert(over, 'a picture without them shows nothing'); assert.equal(box.children.length, 0);
  } finally { names.forEach((k, i) => { if (before[i] === undefined) delete globalThis[k]; else globalThis[k] = before[i]; }); }
  for (const page of ['play', 'page']) assert.match(await text(`../illustrated/${page}.mjs`), /balloonsIn\([^;]*act/);
});
