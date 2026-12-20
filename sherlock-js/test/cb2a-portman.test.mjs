import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { run } from '../tools/verify-cb2a-portman.mjs';

test("The cook reads the IY that the gardener's OPEN body returned unchanged", async () => {
  const report = await run();
  assert.equal(report.unclassified_transitions, 0);
  assert.equal(report.returns_without_recorded_entry, 0);
  assert.deepEqual(report.read, { tick: 3562, actor: 9, address: 'CB2A', value: 0xD8, command: 'WAIT UNTIL 10PM' });
  // E5DF publishes IY=E5D8; the waits and F198 republish it; DEA4 keeps it and replaces IX.
  assert.deepEqual(report.chain.map(e => e.handler), ['E5DF', 'E5AA', 'E5AA', 'F19A', 'DEA4']);
  assert.equal(report.chain[0].stored, 'dc8cd8e5');
  assert.equal(report.chain.at(-1).loaded.iy, 'E5D8');
  assert.equal(report.chain.at(-1).stored, '9890d8e5');
  assert.equal(report.open_close_bodies, 116);
  assert.equal(report.open_close_keep_entering_iy, 116);
  const stored = JSON.parse(await readFile(new URL('../results/cb2a-portman/verification.json', import.meta.url)));
  assert.deepEqual(report, stored);
});
