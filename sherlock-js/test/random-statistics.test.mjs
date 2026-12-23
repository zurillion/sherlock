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
  assert.equal(summary.games, 3968); assert(summary.draws > 7700000);
  for (const corpus of Object.values(summary.corpora)) assert.equal(corpus.seeds, '0-127 (128)');
  assert.deepEqual(summary.sites_never_called, []);
  assert.equal(summary.byte.values_seen, 256); assert.equal(summary.consecutive.equal_bytes, 0);
  for (const [site, s] of Object.entries(summary.sites)) for (const [width, w] of Object.entries(s.widths)) {
    assert.deepEqual(w.outside_model, [], site);
    if (w.draws > 100000) assert(w.largest_share_difference < 0.006, `${site} w${width}`);
    if (!(site === 'E552' && width === '20')) assert.equal(w.outcomes_seen, w.outcomes_possible, `${site} w${width}`);
  }
  assert.equal(summary.choices.operands, 5); assert.equal(summary.choices.with_every_alternative_seen, 5);
  for (const t of summary.thresholds) { assert(t.both_outcomes_seen); assert(Math.abs(t.passed - t.model) < 0.012); }
});

test('Coverage rule by rule: every random instruction of the NPC programs was reached', async () => {
  const programs = JSON.parse(await readFile(new URL('data/game.json', root))).npcPrograms.instructions, rules = summary.rules;
  const listed = rule => Object.values(programs).filter(i => i.rule === rule).map(i => i.source).sort();
  assert.deepEqual(rules.probability.map(r => r.instruction).sort(), listed('unimplemented.F198'));
  assert.deepEqual(rules.durations.map(r => r.instruction).sort(), listed('counter.create'));
  assert.equal(rules.probability.length, 17); assert.equal(rules.durations.length, 12);
  for (const r of rules.probability) { assert(r.passed > 0 && r.failed > 0, r.instruction); if (r.operand < 100) assert.deepEqual(r.thresholds, [r.operand]); }
  // No draw came from a program instruction outside the exported list.
  assert.deepEqual(rules.unlisted, []);
  const open = rules.durations.filter(r => !r.covered);
  assert.deepEqual(open.map(r => [r.instruction, r.missing]), [['EEAA', [13, 15, 19]]]);
  for (const r of rules.durations) assert(r.draws > 0, r.instruction);
});

test('The statement that reaches BA92 and the opening turn are seen by the probe', async () => {
  const hypothesis = measure((await lines('results/random-statistics/watson-hypothesis.txt')).slice(0, 4), { seed: 9 });
  assert.equal(hypothesis.count.site['BA92 w99'], 4);
  const opening = measure(['WAIT'], { seed: 9, opening: true }), plain = measure(['WAIT'], { seed: 9 });
  assert.equal(Object.values(opening.count['rule:E552:E732']).reduce((a, b) => a + b, 0), 1); assert.equal(plain.count['rule:E552:E732'], undefined);
});

test('Counted by distinct cases the recorded statistics keep every claim', async () => {
  const cases = JSON.parse(await readFile(new URL('results/random-statistics/cases.json', root)));
  // The second measurement is the first one again, series by series.
  assert.equal(cases.games, summary.games); assert.equal(cases.draws, summary.draws);
  for (const [name, corpus] of Object.entries(summary.corpora)) assert.equal(cases.corpora[name].draws, corpus.draws, name);
  assert(cases.distinct < cases.draws / 5);
  for (const [key, site] of Object.entries(cases.sites)) {
    const [name, width] = key.split(' w'), first = summary.sites[name].widths[width];
    assert.equal(site.draws, first.draws, key); assert.equal(site.outcomes_seen, first.outcomes_seen, key);
    if (key !== 'E552 w20') assert(site.fewest_distinct_cases_of_an_outcome >= 18, key);
    if (site.distinct > 1000) assert(site.largest_share_difference.distinct < 0.02, key);
  }
  for (const rule of cases.rules.probability) assert(rule.passed.distinct >= 74 && rule.failed.distinct >= 74, rule.instruction);
  for (const rule of cases.rules.durations) if (rule.instruction !== 'EEAA') assert(rule.fewest_distinct_cases_of_a_value >= 8, rule.instruction);
  assert.equal(cases.rules.durations.find(r => r.instruction === 'EEAA').distinct, 78);
  for (const choice of cases.choices) for (const pick of Object.values(choice.picks)) assert(pick.distinct >= 20, choice.operand);
  for (const t of cases.thresholds) assert(Math.abs(t.passed_share.distinct - t.passed_share.model) < 0.01, String(t.threshold));
  // Graphics off repeats the draws of graphics on.
  for (const [name, corpus] of Object.entries(cases.corpora)) if (name.endsWith('(graphics off)')) assert.equal(corpus.only_here, 0, name);
});

test('The probe gives the same case to the same draw', async () => {
  const commands = (await lines('results/random-statistics/greetings.txt')).slice(0, 12), a = new Map(), b = new Map();
  const run = measure(commands, { seed: 5, cases: a }); measure(commands, { seed: 5, cases: b }); measure(commands, { seed: 5, graphics: false, cases: b });
  const count = m => [...m.values()].reduce((n, t) => n + [...t.values()].reduce((x, y) => x + y, 0), 0), distinct = m => [...m.values()].reduce((n, t) => n + t.size, 0);
  assert.equal(count(a), run.count.draws.total); assert.equal(count(b), 2 * count(a)); assert.equal(distinct(b), distinct(a));
});
