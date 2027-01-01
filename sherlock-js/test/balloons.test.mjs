import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { balloonsIn, outline, placeOf, speeches, split } from '../illustrated/balloons.mjs';

const data = JSON.parse(await readFile(new URL('../data/game.json', import.meta.url), 'utf8'));
const game = (seed = 1) => new ClientSession(data, { npc_profile: 'world-v5', seed, random_model: 'substitute' }), people = game().game.world.entities;
const narrative = (...texts) => texts.map(text => ({ kind: 'narrative', text })), said = (...texts) => speeches(narrative(...texts), people).map(({ name, text }) => `${name}: ${text}`);

test('Who speaks is whoever the sentence before the words names first', () => {
  for (const [text, ...expected] of [
    ['Watson looks up from the paper and says " Good morning Holmes. ".', 'Watson: Good morning Holmes.'],
    ['Inspector Lestrade says to Watson " Hello ".', 'Inspector Lestrade: Hello.'],
    ['The cabbie shouts " You bloody snob, watch out if we ever meet again ".', 'Cabbie: You bloody snob, watch out if we ever meet again.'],
    ['You hail the hansom cab.\n\nThe cabbie remarks to you " Good morning guv\'nor. ".', "Cabbie: Good morning guv'nor."],
    // A pronoun is whoever the paragraph names first.
    ['Seeing the unconscious police man, Watson attempts to revive him. As he comes to he says " It was the Major, he came from behind. ".', 'Local police man: It was the Major, he came from behind.'],
    ['As you search the river Lestrade comes over to help. He stumbles and exclaims " Excellent Holmes, excellent. ".', 'Inspector Lestrade: Excellent Holmes, excellent.'],
    // What is written, and what Holmes says, is nobody's speech.
    ['They are labelled " Tricia. Fender. ".'], ['You say to Watson " Hello ".'], ['You wait.'],
    // The marks inside those of who reads a note aloud, and those that the game forgets to close.
    ['Chief Constable Straker says " We found a note reading " Meet me by the bridge ". As if that were all. ".', 'Chief Constable Straker: We found a note reading ‘Meet me by the bridge’. As if that were all.'],
    ['Inspector Lestrade says " Right then Holmes we must hurry.', 'Inspector Lestrade: Right then Holmes we must hurry.'],
    ['Watson says " Hello ". Basil Phipps says " Go away ".', 'Watson: Hello.', 'Basil Phipps: Go away.'],
  ]) assert.deepEqual(said(text), expected, text);
  assert.deepEqual(said('Inspector Lestrade remarks "', 'Very good Holmes, I shall return.', 'Watson enters.'), ['Inspector Lestrade: Very good Holmes, I shall return.'], 'the words are in the next message');
  assert.deepEqual(speeches([{ kind: 'error', text: 'Watson says " no ".' }], people), []); assert.deepEqual(speeches(narrative('A local police man says " Halt. ".'), people)[0].who, [11, 12], 'two have the same name: the picture shows which');
});

test('What Holmes finds out by himself, and what he cannot do, is a thought of his', () => {
  const thoughts = (...texts) => speeches(texts.map(t => typeof t === 'string' ? { kind: 'narrative', text: t } : t), people).map(({ who, text, thought }) => { assert.deepEqual(who, thought ? [0, 1, 100] : [2]); return `${thought ? '~' : '>'} ${text}`; }), error = text => ({ kind: 'error', text });
  for (const [texts, ...expected] of [
    [['You count your money.\nIt totals £5 4/-'], '~ It totals £5 4/-'], [['You are carrying your money.'], '~ You are carrying your money.'],
    // What he sees, without saying that he sees it: also where the answer is in the next message, as after a close look.
    [['You examine the oil lamp.\nYou see an oil lamp.'], '~ An oil lamp.'], [['You closely examine the window.', 'You see the window. A very small piece of cloth is caught on the window frame.', 'Watson enters.'], '~ The window. A very small piece of cloth is caught on the window frame.'],
    [['You look through the plain door.\nYou can see a small closet. You can see a china mans disguise.'], '~ A small closet. A china mans disguise.'],
    [['You examine the unfinished note.\nIt is addressed to Mrs Brown and reads " Meet me by the bridge at... ".'], '~ It is addressed to Mrs Brown and reads “Meet me by the bridge at...”'],
    // Lestrade helps with the stream: what he does is seen, what he says is his.
    [['You closely examine the deep stream.', 'As you search the river Lestrade comes over to help. Reaching in he pulls out a gun and exclaims " Excellent Holmes, excellent. ".', 'You see a deep stream.'], '~ As you search the river Lestrade comes over to help. Reaching in he pulls out a gun.', '> Excellent Holmes, excellent.'],
    [[error('YOU CANNOT GO NORTH.')], '~ YOU CANNOT GO NORTH.'], [[error('YOUR DOOR IS OPEN')], '~ YOUR DOOR IS OPEN.'],
    // Not what the picture shows, nor the words that the game does not know, or waits for.
    [['You open your door.', 'You go north.', 'You are at Browns Front Door. To the south there is a large oak door.', 'Watson is carrying the daily chronicle.']], [[error('I DO NOT KNOW THE WORD"XYZZY "'), error('OPEN WHAT ?')]],
  ]) assert.deepEqual(thoughts(...texts), expected);
});

test('Every clue that a close look gives in the game is a thought', () => {
  const session = game(), { world } = session.game; for (const [room, command, clue] of [[61, 'WINDOW', /piece of cloth is caught on the window frame\.$/], [61, 'BASILS BED', /a very small tear\.$/], [61, 'GRAMAPHONE', /Chopin Nocturnes\.$/], [72, 'DRAWER', /a false bottom\.$/], [88, 'SANDSTONE BRIDGE', /has struck it\.$/], [88, 'FEMALE CORPSE', /powder burns\.$/]]) {
    session.game.teleport(room); const { messages } = session.request('start-command', { command: `TURBO EXAMINE CLOSELY ${command}` }), list = speeches(messages, world.entities).filter(s => s.thought); assert.equal(list.length, 1, command); assert.match(list[0].text, clue); }
});

test('What the game prints when somebody speaks becomes a balloon of theirs', () => {
  const session = game(), heard = []; for (const command of ['SAY TO WATSON "HELLO"', 'WAIT UNTIL 8:30']) {
    let r = session.request('start-command', { command }); for (;;) { heard.push(...speeches(r.messages, session.game.world.entities)); if (!r.running) break; r = session.request('continue-command', { job: r.job, interrupt: false }); } }
  assert(heard.length >= 2 && heard.every(s => s.name === 'Watson' && s.who.join() === '3')); assert(heard.some(s => s.text.startsWith('Well here is a case that may interest you') && s.text.endsWith('this morning.')), 'the whole report, in one speech');
});

test('A long speech is cut at the end of a sentence or after a comma, and no word is lost', () => {
  const fits = most => text => text.length <= most, long = 'One two three four. Five six seven, eight nine ten eleven twelve thirteen fourteen fifteen. Sixteen.';
  assert.deepEqual(split('Hello.', fits(20)), ['Hello.']); assert.deepEqual(split(long, fits(40))[0], 'One two three four.');
  for (const most of [16, 25, 40, 70]) { const pages = split(long, fits(most)); assert(pages.every(fits(most)), `${most}`); assert.equal(pages.map(p => p.replace(/ …$/, '')).join(' '), long); }
  assert.match(split('aaa bbb ccc ddd eee fff', fits(12))[0], / …$/, 'the sentence goes on'); assert.deepEqual(split('Donaudampfschiff', fits(4)), ['Donaudampfschiff'], 'a word is never cut');
});

test('A balloon stays in the picture, points at the head of who speaks, and leaves the other faces free if it can', () => {
  const frame = { width: 1000, height: 450 }, size = { w: 300, h: 110 }, over = (p, o) => p.x < o.right && p.x + size.w > o.left && p.y < o.bottom && p.y + size.h > o.top;
  for (const x of [10, 200, 500, 800, 990]) for (const y of [5, 60, 150, 300]) {
    const head = { x, y, half: 20 }, p = placeOf(frame, size, head); assert(p.x >= 0 && p.x + size.w <= frame.width && p.y >= 0 && p.y + size.h <= frame.height, `${x} ${y}`); assert(!over(p, { left: x - 15, right: x + 15, top: y, bottom: y + 40 }), `${x} ${y}: it hides who speaks`);
    assert(Math.abs(p.tip.x - x) <= 30 && Math.abs(p.tip.y - y) <= 30, 'the tail ends at the head'); assert.match(outline(p, size), /^M[-\d. HVLAZ]+Z$/);
  }
  const other = { left: 430, right: 470, top: 60, bottom: 110 }; assert(!over(placeOf(frame, size, { x: 560, y: 180, half: 20 }, [other]), other));
  // A thought has three bubbles, smaller and smaller, from the balloon to the head, in place of the tail; two where there is little room.
  for (const [head, bubbles] of [[{ x: 500, y: 300, half: 20 }, 3], [{ x: 980, y: 260, half: 20 }, 3], [{ x: 500, y: 20, half: 20 }, 3], [{ x: 500, y: size.h + 38, half: 20 }, 2]]) {
    const p = placeOf(frame, size, head, [], 46); if (bubbles === 2) assert.equal(p.y + size.h, head.y - 30, 'over the head, though it is a little near');
    const d = outline(p, size, true), all = [...d.matchAll(/M([-\d.]+) ([-\d.]+)A([\d.]+) [\d.]+ 0 1 1/g)].map(([, x, y, r]) => ({ x: +x + +r, y: +y, r: +r })), far = q => Math.hypot(q.x - p.tip.x, q.y - p.tip.y); assert(!d.includes('L') && !/NaN/.test(d)); assert.equal(all.length, bubbles);
    all.forEach((q, i) => { assert(!(q.x > p.x && q.x < p.x + size.w && q.y > p.y && q.y < p.y + size.h), 'out of the balloon'); if (i) assert(q.r < all[i - 1].r && far(q) < far(all[i - 1]) && Math.hypot(q.x - all[i - 1].x, q.y - all[i - 1].y) > q.r + all[i - 1].r, 'apart'); });
  }
  assert(!outline(placeOf(frame, size, null), size, true).includes(' 0 1 1'), 'nor bubbles, if one does not see him');
  assert.equal(placeOf(frame, size, null).tip, null, 'a voice has no tail'); assert(!outline(placeOf(frame, size, null), size).includes('L')); assert(!/NaN/.test(outline(placeOf(frame, { w: 40, h: 20 }, { x: 9, y: 9, half: 3 }), { w: 40, h: 20 })));
});

test('A balloon waits for a click or a key, one after the other, and nothing else hears it', async () => {
  const names = ['document', 'addEventListener', 'removeEventListener', 'getComputedStyle'], before = names.map(k => globalThis[k]), events = new Map(), body = new Set();
  const element = () => { const e = { children: [], style: {}, append(...l) { this.children.push(...l); for (const c of l) c.parent = this; }, setAttribute() {}, remove() { this.parent.children = this.parent.children.filter(c => c !== this); }, offsetWidth: 200, get offsetHeight() { return 40 + 10 * Math.ceil((this.children[1]?.textContent ?? '').length / 40); } }; return e; };
  const piece = (left, top, right, bottom) => ({ getAttribute: () => null, closest: () => null, getBoundingClientRect: () => ({ left, top, right, bottom, width: right - left, height: bottom - top }) }), figure = (who, x) => ({ dataset: { who }, querySelectorAll: () => [piece(x - 10, 150, x + 10, 170), piece(x - 20, 170, x + 20, 300)] });
  const box = Object.assign(element(), { clientWidth: 800, clientHeight: 360, clientLeft: 0, clientTop: 0, getBoundingClientRect: () => ({ left: 0, top: 0 }), querySelectorAll: () => [{ querySelectorAll: () => [figure('3', 200), figure('2', 600)] }] });
  const shown = () => box.children[1]?.children.filter(c => !c.hidden).map(c => c.textContent).join(' | ') ?? null, turn = () => new Promise(done => setImmediate(done)), fire = async (kind, more = {}) => { let kept = 0; const e = { ...more, preventDefault: () => kept++, stopImmediatePropagation: () => kept++ }; for (const f of [...events.get(kind) ?? []]) f(e); await turn(); return kept; };
  globalThis.document = { createElement: element, createElementNS: element, body: { classList: { add: c => body.add(c), remove: c => body.delete(c) } } }; globalThis.getComputedStyle = () => ({ lineHeight: '10px' });
  globalThis.addEventListener = (kind, f) => events.set(kind, [...events.get(kind) ?? [], f]); globalThis.removeEventListener = (kind, f) => events.set(kind, events.get(kind).filter(g => g !== f));
  try {
    let on = true, over = false; const kept = [], talk = balloonsIn(box, () => on, null, groups => kept.push(groups.length)), messages = narrative('Watson says " Hello ".', 'Inspector Lestrade says " Goodbye ".', 'The cook says " Dinner ".');
    const start = async p => { over = false; p.then(() => { over = true; }); await turn(); };
    await start(talk.after(messages, people)); assert.equal(shown(), 'Hello. | continue ▸'); assert(body.has('talking')); assert.equal(await fire('mousedown'), 2); assert.equal(shown(), 'Hello. | continue ▸');
    assert.equal(await fire('keydown', { key: 'a' }), 0, 'the other keys are not taken'); assert.equal(await fire('click'), 2); assert.equal(shown(), 'Goodbye. | continue ▸'); await fire('keydown', { key: 'Enter', repeat: true }); assert.equal(shown(), 'Goodbye. | continue ▸', 'a held key does not run through them');
    await fire('keydown', { key: 'Enter' }); assert.equal(shown(), 'Cook | Dinner. | continue ▸', 'who is not in the picture has a name'); assert(!over); await fire('keydown', { key: ' ' }); assert(over); assert.deepEqual(kept, [1, 0], 'the picture puts the cook there while they talk, and no longer'); assert.equal(shown(), null); assert(!body.has('talking')); assert([...events.values()].every(l => !l.length), 'nobody listens any more');
    await start(talk.after(messages, people)); await fire('keydown', { key: 'Escape' }); assert(over, 'ESC skips the rest');
    // Lestrade goes away: until then they talk in the old picture, and the rest comes in the new one.
    await start(talk.before(messages, { visible: [{ id: 3 }] }, people)); assert.equal(shown(), 'Hello. | continue ▸'); await fire('click'); assert.equal(shown(), 'Goodbye. | continue ▸'); await fire('click'); assert(over); await start(talk.after(messages, people)); assert.equal(shown(), 'Cook | Dinner. | continue ▸'); await fire('click'); assert(over);
    await start(talk.before(messages, { visible: [{ id: 3 }, { id: 2 }] }, people)); assert(over, 'nobody goes away'); await start(talk.after(messages, people)); assert.equal(shown(), 'Hello. | continue ▸'); await fire('keydown', { key: 'Escape' });
    on = false; await start(talk.after(messages, people)); assert(over, 'the option is off'); assert.equal(shown(), null);
  } finally { names.forEach((k, i) => { if (before[i] === undefined) delete globalThis[k]; else globalThis[k] = before[i]; }); }
});

test('Both pages have the option, and it is off until somebody turns it on', async () => {
  const read = path => readFile(new URL(path, import.meta.url), 'utf8'), [page, play, general, app] = await Promise.all(['../illustrated/index.html', '../illustrated/play.mjs', '../illustrated/page.mjs', '../src/app.mjs'].map(read));
  assert.match(page, /<input type="checkbox" id="balloons">/); assert(!/id="balloons"[^>]*checked/.test(page)); for (const text of [play, general]) assert.match(text, /rememberedBox\([^;]*BALLOONS_KEY/); assert.match(general, /id: 'balloons', type: 'checkbox'/); assert.match(app, /STAGE\?\.say&&!options\.turbo/); assert(!/illustrated\/|balloons/.test(app), 'the engine page does not know them');
});
