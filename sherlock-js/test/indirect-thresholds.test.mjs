// The thresholds of EDE1 and EDF0 (operand 252) are the second arguments of
// the calls to their sub-rules: the exported programs list them all, and the
// original used exactly those.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { measure, calls } from '../tools/probe-indirect-thresholds.mjs';

const root = new URL('../', import.meta.url);
const summary = JSON.parse(await readFile(new URL('results/indirect-thresholds/summary.json', root)));
const cases = JSON.parse(await readFile(new URL('results/random-statistics/cases.json', root)));

test('The calls in the exported programs give six thresholds, the ones the statistics saw', () => {
  const list = Object.values(calls()), of = t => [...new Set(list.filter(c => c.test === t).map(c => c.threshold))].sort((a, b) => a - b);
  assert.equal(list.length, 30); assert.deepEqual(of('EDE1'), [20, 40, 60]); assert.deepEqual(of('EDF0'), [20, 30, 80]);
  for (const t of ['EDE1', 'EDF0']) assert.deepEqual(cases.rules.probability.find(r => r.instruction === t).thresholds, of(t));
});

test('The recorded games reached every call and never used another threshold', () => {
  assert.equal(summary.games, 256); assert.equal(summary.calls, 30); assert.equal(summary.calls_reached, 30);
  assert.deepEqual(summary.calls_with_another_threshold, []); assert.deepEqual(summary.draws_without_a_listed_call, {});
  for (const row of summary.list) { assert.deepEqual(row.thresholds_used, [row.threshold_in_program], row.instruction); assert(row.draws > 5000, row.instruction); }
});

test('On the original the threshold at the draw is the argument of the last call', async () => {
  const commands = (await readFile(new URL('results/seed-and-saves/brown-thursday-route.txt', root), 'utf8')).split('\n').filter(line => line && !line.startsWith('#'));
  const run = measure(commands, { seed: 3 }), known = calls(), keys = Object.keys(run.count);
  assert(keys.length > 5);
  for (const key of keys) { const [call, t, threshold] = key.split(' '); assert.equal(known[call].test, t, key); assert.equal(known[call].threshold, Number(threshold), key); }
});
