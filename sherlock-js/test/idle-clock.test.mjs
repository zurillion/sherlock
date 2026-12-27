// The time that goes by itself, an option of the pages: what counts the minute,
// and what the turn is. That the turn is the one of the original, with its five
// minutes, is checked memory against memory in idle-turn.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { IdleClock, IDLE_SECONDS, IDLE_TURN, TOUCH } from '../src/idle-clock.mjs';
import { CommandHistory, IDLE_LINE, TIME_LINE } from '../src/command-history.mjs';
import { ClientSession } from '../src/session.mjs';
import { OriginalSession } from '../original/session.mjs';

const text = path => readFile(new URL(path, import.meta.url), 'utf8'), data = JSON.parse(await text('../data/game.json'));
const image = new Uint8Array(await readFile(new URL('../original/game-entry.bin', import.meta.url))), entry = JSON.parse(await text('../original/game-entry.json'));
const ticks = (clock, n) => { for (let i = 0; i < n; i++) clock.tick(); };

test('A minute without touching anything gives one turn up, and then every minute', () => {
  let turns = 0; const clock = new IdleClock({ ready: () => true, elapsed: () => turns++ }); assert.equal(IDLE_SECONDS, 60);
  ticks(clock, 59); assert.equal(turns, 0); ticks(clock, 1); assert.equal(turns, 1); ticks(clock, 59); assert.equal(turns, 1); ticks(clock, 1); assert.equal(turns, 2);
});

test('A key, or a moment in which the time may not go by, starts the minute again', () => {
  let turns = 0, ready = true; const clock = new IdleClock({ ready: () => ready, elapsed: () => turns++ });
  ticks(clock, 59); clock.touch(); ticks(clock, 59); assert.equal(turns, 0);
  ready = false; ticks(clock, 200); assert.equal(turns, 0); ready = true; ticks(clock, 59); assert.equal(turns, 0); ticks(clock, 1); assert.equal(turns, 1);
});

test('Keys, presses, the wheel and the model are listened to', t => {
  t.mock.timers.enable({ apis: ['setInterval'] }); let turns = 0; const page = new EventTarget(), clock = new IdleClock({ ready: () => true, elapsed: () => turns++ }).start(page);
  for (const kind of ['keydown', 'pointerdown', 'wheel', TOUCH]) { t.mock.timers.tick(59000); assert.equal(clock.count, 59); page.dispatchEvent(new Event(kind)); assert.equal(clock.count, 0, kind); }
  assert.equal(turns, 0); t.mock.timers.tick(60000); assert.equal(turns, 1);
});

test('The turn takes the five minutes of the original with both engines, and the history tells it from the key', () => {
  for (const session of [new ClientSession(data, { npc_profile: 'world-v5', seed: 1 }), new OriginalSession(data, image, entry, { seed: 1 })]) {
    assert.equal(session.request('command', IDLE_TURN).state.clock.label, 'Mon 08:05am'); const history = session.history ?? session.game.history, lines = () => history.format().split('\n');
    assert(lines().includes(TIME_LINE)); assert(!lines().includes(IDLE_LINE)); session.request('command', { idle: true }); assert(lines().includes(IDLE_LINE));
    assert.equal(CommandHistory.load(history.dump(), history.meta).format(), history.format());
  }
});

test('The option is off until somebody turns it on, and the pages remember the same choice', async () => {
  const [page, full, app, play] = await Promise.all(['../index.html', '../illustrated/index.html', '../src/app.mjs', '../illustrated/play.mjs'].map(text));
  assert.match(page, /<input id="idle-time" type="checkbox">/); assert.match(full, /<input type="checkbox" id="idle">/); for (const code of [app, play]) { assert.match(code, /IDLE_KEY/); assert.match(code, /document\.hasFocus\(\)/); }
});
