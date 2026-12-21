import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { evidence, LIMITS } from '../tools/verify-graphics-off-victory.mjs';

const report = JSON.parse(await readFile(new URL('../results/graphics-off-victory/verification.json', import.meta.url)));

test('Original evidence: each graphics-off Victoria limit has the proven last writer', () => {
  const e = evidence();
  assert.deepEqual(e.ending, { entry: '9E74', reason: 'story', text_pointer: '6AF3' });
  assert.equal(e.final_clock, 'Wed 08:12pm');
  assert.equal(e.limits.length, LIMITS.length);
  for (const limit of e.limits) assert.equal(limit.ok, true, `${limit.checkpoint} ${limit.label}`);
  // B969: a failed single request never reaches B973/B976; a successful one always does.
  assert.equal(e.request_rule.single_failures_storing, 0);
  assert.equal(e.request_rule.single_successes_not_storing, 0);
  assert(e.request_rule.single_failures > 0);
  assert.deepEqual({ ...e, corpus: report.corpus }, report);
});
