import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { run, evidence } from '../tools/verify-relocation-scan.mjs';

const report = JSON.parse(await readFile(new URL('../results/relocation-scan/verification.json', import.meta.url)));

test('Original evidence: departure frames 5D38/5D3A, derived cells 5D2C..5D35, Thursday reads of Tuesday 14:06', async () => {
  const e = await evidence();
  const inScope = e.departures.filter(d => d.js_scope);
  assert.deepEqual(inScope.map(d => d.sentence), ['Inspector Lestrade goes south.', 'Mrs Jones goes south.']);
  for (const d of inScope) {
    assert.equal(d.noun_frame, '5D38', d.sentence);
    assert.equal(d.verb_frame, '5D3A', d.sentence);
    assert.equal(d.tail_lowest, '5D36', d.sentence);
    assert.equal(d.matches, true, d.sentence);
  }
  // Three-word names are outside the JS departure trace; Straker's frames are four bytes deeper.
  assert.deepEqual(e.departures.filter(d => !d.js_scope).map(d => [d.sentence, d.noun_frame, d.verb_frame]),
    [['Chief Constable Straker goes west.', '5D3C', '5D3E'], ['Major Percival Ffoulkes goes north.', '5D38', '5D3A']]);
  assert.equal(e.reads.length, 9);
  assert(e.reads.every(r => r.writer_tick === 1807), JSON.stringify(e.reads));
  assert.equal(e.controls.length, 30);
  for (const c of e.controls.filter(c => c.input === 'I')) assert.deepEqual(c.cells, inScope[0].expected, String(c.counter));
  assert.deepEqual(e, report.evidence);
});

test('Seed 137 graphics off: Portman Street through Thursday 13:00', async () => {
  const result = await run();
  assert.equal(result.native_corpus_sha256, report.native_corpus_sha256);
  assert.equal(result.checkpoints, 663);
  assert.equal(result.agreed_checkpoints, 663);
  assert.equal(result.last_agreed_clock.label, 'Thu 01:00pm');
  assert.equal(result.terminal, null);
  assert.equal(result.next_limit, null);
  assert.deepEqual(result, report);
});
