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
