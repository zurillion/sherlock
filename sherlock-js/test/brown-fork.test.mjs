// The long Brown route either ends at command 120 or goes on. The summary
// holds 128 games per engine; the fork must be the same single decision in
// both: the first draw of the major's departure test at F0AA.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { route, playOriginal, playRebuilt } from '../tools/probe-brown-fork.mjs';

const summary = JSON.parse(readFileSync(new URL('../results/brown-fork/summary.json', import.meta.url)));
const row = g => ({ percents: g.draws.filter(d => d.rule === 'F0AA').map(d => d.result + 1), enters: g.enters, confesses: g.confesses, ended: g.ended });
const pick = r => ({ percents: r.percents, enters: r.enters, confesses: r.confesses, ended: r.ended });

for (const name of ['original', 'rebuilt']) test(`Brown fork, ${name}: the first departure test decides the ending`, () => {
  const engine = summary.engines[name];
  assert.equal(engine.games, 128); assert.equal(engine.until, 120);
  assert.deepEqual(engine.rows.map(r => r.seed), Array.from({ length: 128 }, (_, i) => i));
  for (const r of engine.rows) {
    const n = r.percents.length, at = `${name} seed ${r.seed}`;
    assert.deepEqual(r.threshold, [20], at); assert.deepEqual(r.test_command, [110], at); assert.equal(r.stay_extra.length, 1, at);
    // Every draw but the last fails, the last one passes: the test is repeated until it passes.
    assert.ok(r.percents.slice(0, -1).every(p => p > 20) && r.percents[n - 1] <= 20, at);
    if (n === 1) assert.deepEqual([r.enters, r.confesses, r.ended], [115, 118, null], at);
    else { assert.equal(r.confesses, null, at); assert.equal(r.ended, 120, at); }
    // One more failed test, one command later in the den, while Holmes is still there.
    if (n <= 3) assert.equal(r.enters, 114 + n, at);
  }
  assert.equal(engine.ended, engine.rows.filter(r => r.percents.length > 1).length);
  assert.ok(engine.first_test_passed > 0 && engine.ended > 0);
});

test('Brown fork: both branches replay on the original', async () => {
  const commands = route().slice(0, 120), rows = summary.engines.original.rows;
  for (const r of [rows.find(r => r.ended), rows.find(r => !r.ended)]) assert.deepEqual(row(await playOriginal(commands, r.seed)), pick(r), `seed ${r.seed}`);
});

test('Brown fork: a game that goes on replays on the rebuilt engine', async () => {
  const r = summary.engines.rebuilt.rows.find(r => !r.ended);
  assert.deepEqual(row(await playRebuilt(route().slice(0, 120), r.seed)), pick(r), `seed ${r.seed}`);
});

test('The major reaches the den a minute earlier when the heavy oak door is already open', () => {
  // He leaves at 23:00 plus one minute per test and enters at 23:49 plus the tests, one less with the door open;
  // commands 115 to 118 end at 23:50 to 23:53, and after that Holmes has left and sees him only at command 120.
  const expected = (tests, open) => { const minute = 49 + tests - (open ? 1 : 0); return minute <= 53 ? 115 + minute - 50 : 120; };
  for (const [name, engine] of Object.entries(summary.engines)) {
    for (const row of engine.rows) assert.equal(row.enters, expected(row.percents.length, row.door_open), `${name} seed ${row.seed}`);
    assert(engine.door_found_open.length > 0, name);
    assert(engine.door_found_open.some(g => g.enters < expected(g.tests, false)), name);
  }
});
