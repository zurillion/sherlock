// A turn given up without a line (Shift+Enter): what the original does by itself
// after 3000 readings of the keyboard without a key, at A536 and 9948. The page
// makes it last one minute; the original's own five are checked as well.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { OriginalGame } from '../original/bridge.mjs';
import { OriginalSession } from '../original/session.mjs';
import { ClientSession } from '../src/session.mjs';
import { Game } from '../src/game.mjs';
import { CommandHistory, IDLE_LINE } from '../src/command-history.mjs';
import { SpectrumTerminal, SpectrumBuffer } from '../src/spectrum.mjs';
import { CommandWindow, LineEditor } from '../src/command-window.mjs';
import { Lockstep } from '../tools/lockstep.mjs';

const file = path => readFile(new URL(path, import.meta.url)), data = JSON.parse(await file('../data/game.json'));
const image = new Uint8Array(await file('../original/game-entry.bin')), entry = JSON.parse(await file('../original/game-entry.json')), I = null;

const CASES = {
  'from the first prompt, alone and between commands': [I, I, 'LOOK', I, 'WAIT', I],
  'while a question waits for its answer': ['EXAMINE DOOR', I, 'YOUR', I, 'TAKE', I, I, 'CHRONICLE', I, 'LOOK'],
  'after refused lines, and before @': ['XYZZY', I, 'PICK THE NOTE UP', I, 'TAKE ARMCHAIR', 'TAKE ARMCHAIR', I, '@', I, '@', 'LOOK', I, '@'],
  'as the tenth failure': [...Array(8).fill('AND'), I, ...Array(9).fill('AND'), I, I],
  'with orders to carry out': ['SAY TO ME "LOOK"', I, 'SAY TO ME "TAKE CHRONICLE. EXAMINE IT"', I, I, 'SAY TO WATSON "FOLLOW ME"', I, 'OPEN YOUR DOOR', 'W', I, 'D', I],
  'while following somebody': ['SAY TO ME "FOLLOW WATSON AND LOOK"', I, I, 'LOOK'],
  'in the street and in a cab': ['OPEN YOUR DOOR', 'W', 'D', 'OPEN DOOR', 'S', 'HAIL CAB', I, 'CLIMB INTO CAB', I, 'SAY TO CABBIE "GO TO KINGS CROSS ROAD"', I, I, I, I, I, I, 'LOOK'],
  'with a word left waiting': ['OPEN BOOKCASE', I, 'CAREFULLY EXAMINE BOOKCASE', I, 'HELLO', I, 'HELLO', 'LOOK'],
  'sixty times': Array(60).fill(I),
};
for (const [name, commands] of Object.entries(CASES)) test(`Side by side, a turn given up ${name}`, () => {
  for (const [seed, minutes] of [[1, 1], [137, 1], [1, null], [137, null]]) { const pair = new Lockstep(seed); pair.idleMinutes = minutes; assert.equal(pair.opening, null); for (const command of commands) assert.deepEqual([command, pair.play(command)], [command, null]); }
});

test('One reading without a key leaves the memory as three thousand do', () => {
  const play = readings => {
    const game = new OriginalGame(image, entry, { seed: 1 }); game.command('EXAMINE DOOR'); let left = readings, polls = 0;
    game.observer = (pc, cpu) => { if (pc === 0xA53A && left) { cpu.h = left >> 8; cpu.l = left & 255; left = 0; } if (pc === 0xA53A) polls++; };
    game.command(null); game.observer = null; return { m: game.m, polls, clock: game.clock().label };
  };
  const short = play(1), long = play(3000); assert.equal(long.polls - short.polls, 2999); assert.equal(short.clock, long.clock);
  assert.deepEqual([...short.m.keys()].filter(at => short.m[at] !== long.m[at]).map(at => at.toString(16)), []);
});

test('Started at 08:01 as on the Spectrum, the clock goes to 08:05', () => {
  const game = new OriginalGame(image, entry, { seed: 1, startMode: 'original' }); assert.equal(game.clock().label, 'Mon 08:01am');
  game.command(null); assert.equal(game.clock().label, 'Mon 08:05am');
});

test('With the original’s own generator nothing is missing', () => {
  for (const seed of [0, 1, 137]) {
    const session = new ClientSession(data, { npc_profile: 'world-v5', seed }), game = new OriginalGame(image, entry, { seed });
    for (let i = 0; i < 6; i++) {
      const out = session.request('command', { idle: true, minutes: null }), original = game.command(null), said = list => list.map(m => m.text).join(' ').replace(/\s+/g, '');
      assert.equal(out.state.analysis.outcome, 'ok'); assert.equal(out.state.clock.label, original.clock.label); assert.equal(said(out.messages), said(original.messages));
    }
  }
});

function terminal() {
  const t = Object.create(SpectrumTerminal.prototype), asked = [];
  Object.assign(t, { active: true, busy: false, processing: false, waiting: false, ended: false, promptVisible: true, clockVisible: true, startupPending: false, epoch: 0, delay: 0, model: new SpectrumBuffer(),
    input: { value: '', setAttribute() {} }, status: {}, prompted: false, question: false, window: new CommandWindow(), onCommand: text => asked.push(text), onIdle: () => asked.push(I), render() {}, asked,
    pause: async () => { t.wide(); t.model.more(); return true; } }); // MORE is answered at once.
  t.editor = new LineEditor(c => t.window.put(c)); t.prompt(); return t;
}
const press = (t, key, extra = {}) => t.key({ key, preventDefault() {}, ...extra });

test('The virtual screen shows the same rows with both engines', async () => {
  const one = new ClientSession(data, { npc_profile: 'world-v5', seed: 1 }), two = new OriginalSession(data, image, entry, { seed: 1 }), a = terminal(), b = terminal();
  for (const command of [I, 'LOOK', I, 'OPEN DOOR', I, 'YOUR', I, 'FROB LAMP', I, '@', I, I]) {
    for (const [session, t] of [[one, a], [two, b]]) {
      const out = session.request('command', command === I ? { idle: true } : { command }); if (command === I) t.idle(); else t.commit(command);
      await t.writeMessages(out.messages); t.prompt();
    }
    assert.deepEqual(a.window.visible(), b.window.visible(), String(command)); assert.deepEqual(a.window.visible(), one.game.world.display.lower.map(row => row.padEnd(36, ' ')), String(command));
    assert.deepEqual([a.model.lines, a.model.counter], [b.model.lines, b.model.counter], String(command));
  }
});

test('Shift+Enter gives the turn up on an empty line only', () => {
  const t = terminal(), shiftKey = true;
  press(t, 'Enter', { shiftKey }); press(t, 'Enter', { shiftKey, repeat: true }); assert.deepEqual(t.asked, [I]);
  press(t, ' '); press(t, 'Enter', { shiftKey }); assert.deepEqual(t.asked, [I, I]); t.idle(); t.prompt(); t.asked.pop(); // A space is nothing.
  for (const c of 'LOOK') press(t, c); press(t, 'Enter', { shiftKey }); assert.deepEqual(t.asked, [I, 'LOOK']);
  t.commit('LOOK'); t.prompt(); press(t, 'Enter'); assert.deepEqual(t.asked, [I, 'LOOK', '']);
});

test('The minutes go by one at a time, and the history keeps the turn', async () => {
  for (const session of [new ClientSession(data, { npc_profile: 'world-v5', seed: 1 }), new OriginalSession(data, image, entry, { seed: 1 })]) {
    const play = body => { const clocks = []; let out = session.request('start-command', body); while (out.running) { assert(!out.can_interrupt); clocks.push(out.clock.label); out = session.request('continue-command', { job: out.job }); } return [clocks, out.state.clock.label]; };
    assert.deepEqual(play({ idle: true, minutes: null }), [['01', '02', '03', '04', '05'].map(m => `Mon 08:${m}am`), 'Mon 08:05am']);
    assert.equal(play({ idle: true })[1], 'Mon 08:06am'); assert.equal(play({ idle: true })[1], 'Mon 08:07am'); // What the key does.
    const history = session.history ?? session.game.history; assert(history.format().split('\n').includes(IDLE_LINE));
    assert.equal(CommandHistory.load(history.dump(), history.meta).format(), history.format());
    if (!session.history) assert.equal(Game.load(data, JSON.parse(JSON.stringify(session.game.dump()))).world.clock().label, 'Mon 08:07am');
  }
});
