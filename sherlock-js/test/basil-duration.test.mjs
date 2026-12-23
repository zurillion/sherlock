import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { measure, variant } from '../tools/probe-basil-duration.mjs';

// The arithmetic of D2AD for a mixed byte, as the game sees it.
const valueOf = (mixed, width) => { let r = mixed; while (r > width * 2) r >>= 1; return Math.abs(r - width); };
const root = new URL('../', import.meta.url), summary = JSON.parse(readFileSync(new URL('results/basil-duration/summary.json', root)));

test('The original gives every one of the 21 values of Basil\'s duration', () => {
  assert.equal(summary.values.length, 21); assert.deepEqual(summary.missing, []);
  assert.equal(summary.results_matching_arithmetic, summary.draws);
  assert(summary.distinct_draws < summary.draws / 2, 'most draws repeat the same inputs');
  for (const v of summary.values) { assert(v.distinct_draws > 0, String(v.value)); assert.equal(valueOf(v.first_seen.mixed, 20), v.value); }
  assert.equal(summary.values.reduce((n, v) => n + v.bytes_giving_it, 0), 256);
});

// 13, 15 and 19 never came out in the 393 draws of the first measurement.
for (const value of [13, 15, 19]) test(`The original program makes Basil wait ${55 + value} minutes`, () => {
  const w = summary.values[value].first_seen, [, file, until, insert] = w.corpus.match(/^(\S+) \(until (\d+)\) \(insert (\d+)\)$/);
  const run = measure(variant(readFileSync(new URL(file, root), 'utf8'), { until: Number(until), insert: Number(insert) }), { seed: w.seed });
  assert.deepEqual(run.draws.map(d => [d.at, d.before, d.mixed, d.value]), [[w.command, w.before, w.mixed, value]]);
});
