// The statistics of the original generator: the probe on one short game, and
// the claims of the recorded summary.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { measure } from '../tools/probe-random-statistics.mjs';
import { OriginalRandom } from '../src/random.mjs';

const root = new URL('../', import.meta.url);
const summary = JSON.parse(await readFile(new URL('results/random-statistics/summary.json', root)));
const lines = async name => (await readFile(new URL(name, root), 'utf8')).split('\n').filter(line => line && !line.startsWith('#'));

test('The probe names the caller of every draw of a game', async () => {
  const run = measure(await lines('results/random-statistics/greetings.txt'), { seed: 5 }), count = run.count;
  const total = count.draws.total, sum = t => Object.values(t).reduce((a, b) => a + b, 0);
  assert(total > 200); assert.equal(sum(count.site), total); assert.equal(sum(count.byte), total); assert.equal(sum(count.attempts), total);
  assert.equal(count.site['A6DC w1'], 64);
  assert.deepEqual(Object.keys(count['result:A6DC w1']).every(r => Math.abs(r) <= 1), true);
  assert.equal(count.delta[0], undefined);                       // the same byte never comes twice in a row
});

test('The model of the summary is the arithmetic the autonomous engine already has', () => {
  // A uniform byte through OriginalRandom gives the shares the summary calls "model".
  const share = (width, accept) => { let n = 0; for (let b = 0; b < 256; b++) { const random = new OriginalRandom({ seed: b === 0 ? 1 : 0 }); if (accept(random.absolute(width, { inputs: () => ({ first: b - random.seed & 255, second: 0 }) }))) n++; } return n / 256; };
  assert.equal(Math.round(share(99, a => a + 1 < 50) * 10000) / 10000, summary.percent.E686.model);
  assert.equal(share(1, a => a === 0) + share(1, a => a === 1), 1);
  for (const t of summary.thresholds) assert.equal(Math.round(share(99, a => a + 1 <= t.threshold) * 10000) / 10000, t.model, String(t.threshold));
});

test('The recorded statistics: every real seed, no outcome outside the model, known gaps named', () => {
  assert.equal(summary.games, 2304); assert(summary.draws > 4600000);
  for (const corpus of Object.values(summary.corpora)) assert.equal(corpus.seeds, '0-127 (128)');
  assert.deepEqual(summary.sites_never_called, ['BA92']);
  assert.equal(summary.byte.values_seen, 256); assert.equal(summary.consecutive.equal_bytes, 0);
  for (const [site, s] of Object.entries(summary.sites)) for (const [width, w] of Object.entries(s.widths)) {
    assert.deepEqual(w.outside_model, [], site);
    if (w.draws > 100000) assert(w.largest_share_difference < 0.006, `${site} w${width}`);
    if (!(site === 'E552' && width === '20')) assert.equal(w.outcomes_seen, w.outcomes_possible, `${site} w${width}`);
  }
  assert.deepEqual(summary.sites.E552.widths[20].never_seen.map(x => x.result), [13, 15, 17, 18, 19]);
  assert.equal(summary.choices.operands, 5); assert.equal(summary.choices.with_every_alternative_seen, 5);
  for (const t of summary.thresholds) { assert(t.both_outcomes_seen); assert(Math.abs(t.passed - t.model) < 0.012); }
});
