// The command window against the original program: the five bottom rows are read
// from its video memory, character cell by character cell, and compared with
// the rows drawn by the page's terminal after every key and every command.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { OriginalGame } from '../original/bridge.mjs';
import { ClientSession } from '../src/session.mjs';
import { normalizeInput } from '../src/lexer.mjs';
import { spectrumGlyph } from '../src/text-window.mjs';
import { SpectrumTerminal, SpectrumBuffer } from '../src/spectrum.mjs';
import { CommandWindow, LineEditor, KEY, typedLine, enteredLine, isQuestion, lowerText } from '../src/command-window.mjs';

const file = path => readFile(new URL(path, import.meta.url));
const data = JSON.parse(await file('../data/game.json'));
const image = new Uint8Array(await file('../original/game-entry.bin')), entry = JSON.parse(await file('../original/game-entry.json'));

const glyphs = new Map();
for (let code = 32; code < 128; code++) glyphs.set(spectrumGlyph(data.spectrum, code).map(b => b & 254).join(), code === 96 ? '£' : String.fromCharCode(code));
function videoRows(m) {
  const rows = [];
  for (let row = 19; row < 24; row++) {
    let text = '';
    for (let column = 0; column < 36; column++) {
      const cell = [];
      for (let y = row * 8; y < row * 8 + 8; y++) {
        let byte = 0;
        for (let dx = 0; dx < 7; dx++) { const x = 2 + column * 7 + dx; byte |= (m[0x4000 | (y & 0xC0) << 5 | (y & 7) << 8 | (y & 0x38) << 2 | x >> 3] >> 7 - (x & 7) & 1) << 7 - dx; }
        cell.push(byte);
      }
      const character = glyphs.get(cell.join()); assert(character !== undefined, 'Unreadable cell'); text += character;
    }
    rows.push(text);
  }
  return rows;
}

// A terminal without a browser: only the parts that write the command window.
function terminal(onCommand) {
  const t = Object.create(SpectrumTerminal.prototype);
  Object.assign(t, { active: true, busy: false, processing: false, waiting: false, ended: false, promptVisible: true, clockVisible: true, startupPending: false, epoch: 0, delay: 0,
    model: new SpectrumBuffer(), input: { value: '', setAttribute() {} }, status: {}, prompted: false, question: false, window: new CommandWindow(), onCommand, render() {} });
  t.editor = new LineEditor(c => t.window.put(c)); t.prompt(); return t;
}

// Types `keys` (characters, or codes) on both sides, checking the window at
// each key, then lets the original answer and shows its messages.
async function play(game, t, keys) {
  let sent = null, at = 0; t.onCommand = text => { sent = text; };
  const codes = [...keys].map(k => typeof k === 'number' ? k : k === '£' ? 96 : k.charCodeAt(0));
  // The bridge accepts printable text only; the real codes are put in the
  // accumulator where the editor receives them, after CALL A536.
  const line = codes.map(() => 'X').join('');
  game.observer = (pc, cpu, m) => {
    if (pc !== 0xD8C6) return;
    if (at < codes.length) cpu.a = codes[at++]; else if (cpu.a === 13) at = Infinity;
    if (cpu.a === 13 || sent !== null) return;
    assert.deepEqual(t.window.visible(), videoRows(m), `${keys} before key ${at}`);
    t.press(cpu.a);
  };
  const out = game.command(line); game.observer = null;
  const direction = sent !== null; if (!direction) t.press(KEY.enter);
  t.commit(sent); await t.writeMessages(out.messages.filter(m => m.kind === 'error')); t.prompt();
  // A cursor key has already entered its command: the bridge's own ENTER, always
  // sent at the end, then gives an empty line.
  if (direction) { t.commit(''); t.prompt(); }
  assert.deepEqual(t.window.visible(), videoRows(game.m), `${keys}: after the answer`);
  return { sent, out };
}

const LINES = ['LOOK', 'SAY "HELLO" TO WATSON', 'SAY TO WATSON "HELLO', 'OPEN DOOR', '', 'YOUR', 'OPEN', 'OPEN DOOR', 'ALL', 'FROB LAMP', 'A"B', 'HELLO?!;(', 'GET £1/2', 'LOOK..',
  'EXAMINE THE FIREPLACE AND THEN TAKE THE LAMP AND GO WEST', 'GET ALL BUT LAMP', 'SAY "HI." "NO" TO WATSON', '1234567890123456789012345678901234', 'EXAMINE [\\]^{|}~'];

test('Every key and every answer leave the same five rows as the original', async () => {
  const game = new OriginalGame(image, entry, { seed: 1, graphics: false }), t = terminal();
  assert.deepEqual(t.window.visible(), videoRows(game.m), 'first prompt');
  for (const line of LINES) await play(game, t, line);
});

test('Deleting crosses quotes and rows, and the underline key empties the line', async () => {
  const game = new OriginalGame(image, entry, { seed: 1, graphics: false }), t = terminal(), D = KEY.left;
  await play(game, t, ['A', '"', 'B', '"', D, D, D, 'C', '"', D, D, D, D, D, D, 'I']);
  await play(game, t, [...'EXAMINE THE FIREPLACE AND THEN TAKE', D, D, D, D, 'X']);
  await play(game, t, [...'OPEN DOOR', KEY.clear, ...'"HELLO', KEY.clear, 'I']);
});

test('On an untouched line the cursor keys are whole commands', async () => {
  for (const [key, sent] of [[KEY.up, 'N'], [KEY.down, 'S'], [KEY.right, 'E'], [KEY.left, 'W']]) {
    const game = new OriginalGame(image, entry, { seed: 1, graphics: false }), t = terminal();
    assert.equal((await play(game, t, [key])).sent, sent);
    // Once something was typed they are not: deleting it does not bring them back.
    await play(game, t, ['A', KEY.left, KEY.right, KEY.down, KEY.left, 'I']);
  }
});

test('@ repeats at once and erases its prompt; a question ignores it', async () => {
  const check = async (game, t, text) => { const out = game.command(text); t.commit(text); await t.writeMessages(out.messages.filter(m => m.kind === 'error')); t.prompt(); assert.deepEqual(t.window.visible(), videoRows(game.m), text); };
  const game = new OriginalGame(image, entry, { seed: 1, graphics: false }), t = terminal();
  for (const text of ['FROB LAMP', '@', '@', 'OPEN DOOR', '@', 'PLAIN DOOR']) await check(game, t, text);
  let sent = null; t.onCommand = text => { sent = text; }; t.press(64); assert.equal(sent, '@');
});

test('The autonomous engine sends the same window as the original and as its own projection', async () => {
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed: 1 }), game = new OriginalGame(image, entry, { seed: 1, graphics: false }), t = terminal();
  for (const command of ['OPEN DOOR', '', 'YOUR', 'OPEN DOOR', '@', 'YOUR', 'FROB LAMP', '@', 'EXAMINE STREAM', 'GET', 'SAY "HELLO" TO WATSON', 'EXAMINE THE FIREPLACE AND THEN TAKE THE LAMP AND GO WEST']) {
    const out = session.request('command', { command }), original = game.command(command);
    assert.notEqual(out.state.analysis.outcome, 'not_translated', command);
    t.commit(command); await t.writeMessages(out.messages.filter(m => m.kind === 'error')); t.prompt();
    assert.deepEqual(t.window.visible(), videoRows(game.m), command);
    assert.deepEqual(t.window.visible(), session.game.world.display.lower.map(row => row.padEnd(36, ' ')), command);
    const errors = messages => messages.filter(m => m.kind === 'error').map(m => m.lower_text).join('');
    assert.equal(errors(out.messages), errors(original.messages), command);
  }
});

test('The text field completes a line exactly as the engine does', () => {
  for (const text of [...LINES, 'x'.repeat(140), 'a"' + 'b'.repeat(126) + '"c'])
    if (text) assert.equal(enteredLine(text).replaceAll('£', '`'), normalizeInput(text), text);
  assert.equal(typedLine('say "hello"'), 'SAY "HELLO."');
  assert.equal(typedLine('say “hello” to watson'), 'SAY "HELLO." TO WATSON');
  assert.equal(typedLine(typedLine('say "hello" to')), 'SAY "HELLO." TO');
  assert.equal(typedLine('open_ door?è'), 'OPEN DOOR');
  assert.equal(enteredLine('open door'), 'OPEN DOOR.');
  assert.equal(enteredLine('@'), '@'); assert.equal(enteredLine('@', { question: true }), '.');
});

test('Questions are recognised, and screens saved before this window still open', () => {
  assert(isQuestion({ kind: 'error', text: 'WHICH DOOR ?', lower_text: ' WHICH DOOR ?' }));
  assert(!isQuestion({ kind: 'error', text: 'WHAT ?', lower_text: ' WHAT ?\r' })); assert(!isQuestion({ kind: 'error', text: 'WHAT ?' }));
  assert.equal(lowerText({ kind: 'error', text: 'What ?' }), ' WHAT ?\r');
  const t = terminal(); Object.assign(t, { pictureTop: 0, pictureNarrow: false, pictureMode: 'svg', pictures: true, picture: null });
  t.press(65); const snapshot = JSON.parse(JSON.stringify(t.snapshot())); SpectrumTerminal.validateSnapshot(snapshot);
  const { window, editor, prompted, question, ...rest } = snapshot;
  SpectrumTerminal.validateSnapshot({ ...rest, lowerHistory: ['OPEN DOOR', 'WHICH DOOR ?'], lowerLine: '', draft: 'YO' });
  assert.throws(() => SpectrumTerminal.validateSnapshot({ ...snapshot, window: { ...window, column: 36 } }));
  assert.throws(() => SpectrumTerminal.validateSnapshot(rest));
});
