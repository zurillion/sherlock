import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { run } from '../tools/verify-departure-reference.mjs';

test('Visible departures publish the direction as the final dictionary reference', async () => {
  const report = await run();
  assert.equal(report.unclassified_transitions, 0);
  assert.equal(report.departures.length, 5);
  for (const d of report.departures) {
    assert.equal(d.a88c, d.model, d.tail);
    assert.equal(d.a8b5, d.model, d.tail);
    assert.equal(d.js, d.model, d.tail);
  }
  // Mrs Jones' departure at Tue 14:07 is the last store of the route through Wed 22:00.
  assert.equal(report.last_store_tick, report.departures.at(-1).tick);
  assert.deepEqual(report.reads.map(r => [r.address, r.value, r.last_store, r.agrees]), [['A022', 26, '081A', true], ['A023', 8, '081A', true]]);
  const stored = JSON.parse(await readFile(new URL('../results/departure-reference/verification.json', import.meta.url)));
  assert.deepEqual(report, stored);
});
