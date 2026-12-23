// Watson's spontaneous recall: two draws in a row, the same rule and the
// same shares in the original and with the substitute source.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { measure, play } from '../tools/probe-recall-pair.mjs';

const root = new URL('../', import.meta.url);
const summary = JSON.parse(await readFile(new URL('results/recall-pair/summary.json', root)));
const lines = async name => (await readFile(new URL(name, root), 'utf8')).split('\n').filter(line => line && !line.startsWith('#'));

test('The second draw picks a fact as often as the model says, after every passing first byte', () => {
  const all = summary.original_all_recorded_games;
  assert(all.draws > 1100000); assert.equal(all.after_a_failing_first_byte, 0);
  assert(Math.abs(all.picking_share.distinct - all.picking_share.model) < 0.001); assert(Math.abs(all.picking_share.draws - all.picking_share.model) < 0.001);
  assert.equal(all.first_bytes_seen_before_a_pick, all.first_bytes_that_pass); assert.deepEqual(summary.bytes.picking_at_the_second, [99, 199]);
});

test('Both engines print the recall only with facts to recall, and about as often', () => {
  const { original, substitute } = summary.engines;
  assert.equal(original.first, substitute.first);
  for (const e of [original, substitute]) {
    assert.equal(e.games, 384); assert(Math.abs(e.second_per_first - summary.model.second_per_first) < 0.02); assert(Math.abs(e.picked_per_second - summary.model.picked_per_second) < 0.002);
    const greetings = e.corpora['results/random-statistics/greetings.txt']; assert(greetings.picked > 0); assert.equal(greetings.printed, 0);
    assert(e.corpora['results/random-statistics/statements.txt'].printed > 20); assert(e.printed <= e.picked);
  }
});

test('The recorded recall happens again on the original and on the autonomous engine', async () => {
  const commands = await lines('results/random-statistics/statements.txt');
  for (const [engine, run] of [['original', measure], ['substitute', play]]) {
    const first = summary.engines[engine].corpora['results/random-statistics/statements.txt'].first_print, game = await run(commands, { seed: first.seed });
    assert.equal(game.prints[0].command, first.command, engine); assert.equal(game.prints[0].second, 1); assert(game.prints[0].first >= 50);
    assert.equal(game.count.printed, game.count.picked, engine);
  }
});
