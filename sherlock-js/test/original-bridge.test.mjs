import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { Z80 } from '../original/z80.mjs';
import { replay } from '../tools/verify-original-bridge.mjs';

const root = new URL('../', import.meta.url);
const report = JSON.parse(await readFile(new URL('results/original-bridge/verification.json', root)));

test('The entry image is the recorded ROM and game payload', async () => {
  const image = await readFile(new URL('original/game-entry.bin', root)), entry = JSON.parse(await readFile(new URL('original/game-entry.json', root)));
  assert.equal(image.length, 65536);
  assert.equal(createHash('sha256').update(image).digest('hex'), entry.memory_sha256);
  assert.equal(createHash('sha256').update(image.subarray(0x5D80)).digest('hex'), entry.payload_sha256);
});

test('Z80 core: single instructions agree with the reference CPU, undocumented flags included', async () => {
  const { cases } = JSON.parse(gunzipSync(await readFile(new URL('results/original-bridge/z80-cases.json.gz', root))));
  const base = new Uint8Array(65536); let x = 1;
  for (let i = 0; i < 65536; i++) { x = Math.imul(x, 1103515245) + 12345 & 0x7fffffff; base[i] = x >> 16 & 255; }
  const memory = new Uint8Array(base), cpu = new Z80(memory, { reference: true, frame: 69888 });
  assert.equal(cases.length, 20000);
  for (const [regs, code, expected, changes] of cases) {
    Object.assign(cpu, { a: regs[0], f: regs[1], b: regs[2], c: regs[3], d: regs[4], e: regs[5], h: regs[6], l: regs[7], ix: regs[8] << 8 | regs[9], iy: regs[10] << 8 | regs[11],
      sp: regs[12], i: regs[14], r: regs[15], a2: regs[16], f2: regs[17], b2: regs[18], c2: regs[19], d2: regs[20], e2: regs[21], h2: regs[22], l2: regs[23],
      pc: regs[24], t: regs[25], iff1: regs[26], iff2: regs[26], im: regs[27], halted: false, wz: regs[29] });
    code.forEach((byte, i) => { memory[regs[24] + i] = byte; });
    const touched = new Set(code.map((_, i) => regs[24] + i));
    cpu.step();
    // MEMPTR (index 29) is not maintained by the reference; SP2 (13) is unused.
    const got = [cpu.a, cpu.f, cpu.b, cpu.c, cpu.d, cpu.e, cpu.h, cpu.l, cpu.ix >> 8, cpu.ix & 255, cpu.iy >> 8, cpu.iy & 255, cpu.sp, expected[13], cpu.i, cpu.r,
      cpu.a2, cpu.f2, cpu.b2, cpu.c2, cpu.d2, cpu.e2, cpu.h2, cpu.l2, cpu.pc, cpu.t, cpu.iff1, cpu.im, Number(cpu.halted), expected[29]];
    const label = code.map(b => b.toString(16).padStart(2, '0')).join(' ');
    assert.deepEqual(got, expected, label);
    for (const [address, value] of changes) { assert.equal(memory[address], value, label); touched.add(address); }
    for (const address of touched) memory[address] = base[address];
  }
  assert.deepEqual(memory, base, 'a case wrote outside its recorded changes');
});

test('The autonomous engine never imports the emulator', async () => {
  const { readdir } = await import('node:fs/promises');
  for (const file of await readdir(new URL('src/', root))) {
    if (!file.endsWith('.mjs')) continue;
    assert.doesNotMatch(await readFile(new URL('src/' + file, root), 'utf8'), /original\/(z80|bridge)/, file);
    assert.doesNotMatch(await readFile(new URL('src/' + file, root), 'utf8'), /original\//, file);
  }
});

for (const [name, corpus] of [
  ['seed 255 to the alternate ending 6A26', 'results/seed-and-saves/victoria-seed255-native.json.gz'],
  ['seed 137 to the victory 6AF3', 'results/seed-and-saves/victoria-seed137-native.json.gz'],
]) {
  test(`Original program in the JavaScript Z80 bridge: ${name}`, () => {
    const { seconds, ...result } = replay(new URL(corpus, root));
    assert.deepEqual(result, report.replays.find(r => r.native_corpus_sha256 === result.native_corpus_sha256));
  });
}

test('SAVE and LOAD go through the original tape routines and a standard TAP file', async () => {
  const { OriginalGame, tapBlocks, tapBytes } = await import('../original/bridge.mjs');
  const image = await readFile(new URL('original/game-entry.bin', root)), entry = JSON.parse(await readFile(new URL('original/game-entry.json', root)));
  const game = new OriginalGame(image, entry, { seed: 7 });
  for (const line of ['OPEN DOOR', 'YOUR', 'W']) game.command(line);
  const saved = game.saveTape(), blocks = tapBlocks(saved.tap), at = game.clock();
  // The header the game writes: CODE "SHD V2.0  ", 7188 bytes from 840B (B0EE), then the data block.
  assert.deepEqual(blocks.map(b => [b.flag, b.data.length]), [[0, 17], [255, 7188]]);
  assert.deepEqual([...blocks[0].data], [3, ...Buffer.from('SHD V2.0  '), 0x14, 0x1C, 0x0B, 0x84, 0x00, 0x80]);
  assert.match(saved.messages.map(m => m.text).join(' '), /START TAPE, THEN PRESS ANY KEY/);
  assert.deepEqual(tapBytes(blocks), saved.tap);
  game.command('D'); game.command('WAIT');
  assert.notEqual(game.clock().label, at.label);
  const loaded = game.loadTape(saved.tap, { seed: 9 });
  assert.match(loaded.messages.map(m => m.text).join(' '), /PLAY SAVED GAME TAPE TO BE LOADED/);
  assert.equal(game.clock().label, at.label); assert.equal(game.room, 7); assert.equal(game.seed, 9);
  // The block replaces 840B-A01E; a second machine that loads it plays on identically.
  const other = new OriginalGame(image, entry, { seed: 200 }); other.loadTape(saved.tap, { seed: 9 });
  assert.deepEqual(other.m.slice(0x840B, 0xA01F), game.m.slice(0x840B, 0xA01F));
  for (const line of ['LOOK', 'D', 'WAIT']) assert.deepEqual(other.command(line), game.command(line));
  // QUIT ends at B0AC, where the cassette version asks for a tape: the same file resumes the game.
  assert.equal(game.command('QUIT').gameOver.reason, 'quit');
  game.loadTape(saved.tap, { seed: 9 }); assert.equal(game.ended, null); assert.equal(game.clock().label, at.label);
  const broken = saved.tap.slice(); broken[100] ^= 1;
  assert.throws(() => game.loadTape(broken), /checksum/);
  assert.throws(() => game.loadTape(tapBytes([{ flag: 0, data: new Uint8Array(17) }])), /non contiene/);
  assert.equal(game.clock().label, at.label);
});

test('The page session of the original engine: commands, TAP controls and tab checkpoint', async () => {
  const { OriginalSession } = await import('../original/session.mjs');
  const image = new Uint8Array(await readFile(new URL('original/game-entry.bin', root))), entry = JSON.parse(await readFile(new URL('original/game-entry.json', root)));
  const data = JSON.parse(await readFile(new URL('data/game.json', root))), session = new OriginalSession(data, image, entry, { seed: 7 });
  const first = session.request('state');
  assert.equal(first.room, 8); assert.equal(first.clock.label, 'Mon 08:00am'); assert.match(first.opening, /Good morning Holmes/);
  assert.deepEqual(first.exits.map(e => e.status), ['chiusa / ostacolo', 'chiusa / ostacolo']); assert(first.visible.some(e => e.name === 'watson'));
  assert.equal(session.request('command', { command: 'OPEN DOOR' }).state.analysis.outcome, 'clarification');
  session.request('command', { command: 'YOUR' });
  let reply = session.request('start-command', { command: 'WAIT UNTIL 8:10' }), minutes = 0;
  while (reply.running) { assert.equal(reply.can_interrupt, true); minutes++; reply = session.request('continue-command', { job: reply.job }); }
  assert.equal(reply.state.clock.label, 'Mon 08:10am'); assert(minutes >= 8);
  const typed = session.request('command', { command: 'SAVE' }); assert.deepEqual(typed.state.analysis.controls, ['save']);
  const file = session.request('save').file; assert.match(file.name, /\.tap$/); assert.equal(file.bytes.length, 7213);
  assert.deepEqual(session.request('command', { command: 'LOAD' }).state.analysis.controls, ['load']);
  const tab = new Map(), storage = { setItem: (k, v) => tab.set(k, v), getItem: k => tab.get(k) ?? null, removeItem: k => tab.delete(k) };
  session.remember(storage, null);
  const copy = new OriginalSession(data, image, entry, { seed: 1 }); copy.recall(storage, () => {});
  assert.deepEqual(copy.game.m, session.game.m);
  assert.deepEqual(copy.request('command', { command: 'W' }).messages, session.request('command', { command: 'W' }).messages);
  const back = session.request('load', { tape: file.bytes, seed: 3 });
  assert.equal(back.state.clock.label, 'Mon 08:11am'); assert.equal(back.state.seed, 3); assert.equal(back.state.room, 8);
});
