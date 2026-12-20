import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { run, evidence } from '../tools/verify-portman-low-stack.mjs';

const report = JSON.parse(await readFile(new URL('../results/portman-low-stack/verification.json', import.meta.url)));

test('Original evidence: SP5D24 glyph scan and video, brief room sentences, controlled counters', async () => {
  const e = await evidence();
  assert.deepEqual(e.frame24, { checked: 319, mismatches: 0 });
  assert.equal(e.brief.length, 11);
  assert(e.brief.every(b => b.lowest === '5D2A'), JSON.stringify(e.brief));
  assert.equal(e.controls.length, 45);
  for (const c of e.controls) {
    assert.deepEqual(c.after_1A_1D, [2, 1, 46, 80], `${c.prompt} ${c.counter}`);
    if (c.prompt !== 'lounge') assert.equal(c.lowest, '5D2A', `${c.prompt} ${c.counter}`);
    if (c.prompt !== 'lounge') assert(c.low_cells_unchanged, `${c.prompt} ${c.counter}`);
  }
  // Actor 9's draw at Tue 16:50 reads the "s" of "Mrs" printed at 11:37.
  assert.equal(e.first_5d1a_read.tick, 1964);
  assert.deepEqual(e.first_5d1a_read.reads.map(r => [r.at, r.value, r.writer.tick, r.writer.pc]), [['5D14', 7, 1658, 'C3B7'], ['5D1A', 2, 1658, 'C3B7']]);
  assert.deepEqual(e, report.evidence);
});

test('Seed 137 graphics off: Portman Street until Wednesday 19:20, then the $CB2A limit', async () => {
  const result = await run();
  assert.equal(result.native_corpus_sha256, report.native_corpus_sha256);
  assert.equal(result.checkpoints, 567);
  assert.equal(result.agreed_checkpoints, 550);
  assert.equal(result.last_agreed_clock.label, 'Wed 07:20pm');
  assert.equal(result.compared_post_boot_draws, report.compared_post_boot_draws);
  assert.equal(result.compared_post_boot_reads, report.compared_post_boot_reads);
  assert.match(result.next_limit.message, /^550 .*\$CB2A/);
  assert.deepEqual(result, report);
});
