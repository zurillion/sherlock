// The victory route has four outcomes. The summary holds 128 games per
// engine; in both the outcome must follow from the same three things: how
// many times the major's departure test is drawn, whether Lestrade walks
// away from the stream in his first round of tests, whether the cab at
// Parliament Street drives away as Holmes arrives.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { route, playOriginal, playRebuilt } from '../tools/probe-victory-forks.mjs';
import { rowOf, branch } from '../tools/build-victory-forks.mjs';

const summary = JSON.parse(readFileSync(new URL('../results/victory-forks/summary.json', import.meta.url)));
const BRANCHES = ['victory', 'major too late', 'Lestrade walks away', 'cab drives away'];

for (const name of ['original', 'rebuilt']) test(`Victory forks, ${name}: three decisions give the outcome`, () => {
  const engine = summary.engines[name];
  assert.equal(engine.games, 128); assert.equal(engine.until, 350); assert.equal(engine.search, 169);
  assert.deepEqual(engine.rows.map(r => r.seed), Array.from({ length: 128 }, (_, i) => i));
  for (const r of engine.rows) {
    const at = `${name} seed ${r.seed}`, n = r.major_tests.length, b = branch(r);
    assert.ok(r.major_tests.slice(0, -1).every(p => p > 20) && r.major_tests[n - 1] <= 20, at);
    if (b === 'major too late') { assert.ok(r.ended >= 131 && r.ended <= 135, at); assert.equal(r.lestrade_first_round, 'not reached', at); continue; }
    assert.ok(n <= 3, at);
    // The gun is found at the search exactly when Lestrade has not walked away.
    assert.equal(r.gun, b === 'Lestrade walks away' ? null : 169, at);
    assert.equal(r.ended, b === 'victory' ? 350 : null, at);
    if (b !== 'victory') assert.equal(r.done, 350, at);
  }
  for (const b of BRANCHES) assert.ok(engine.branches[b]?.games > 0, `${name}: ${b}`);
  assert.equal(Object.values(engine.branches).reduce((n, b) => n + b.games, 0), 128);
});

test('Victory forks: every branch replays on the original', async () => {
  const commands = route(), { rows, search } = summary.engines.original;
  for (const b of BRANCHES) { const r = rows.find(r => branch(r) === b); const game = await playOriginal(commands, r.seed); game.draws = game.draws.filter(d => d.rule === 'F0AA' || d.at <= search); assert.deepEqual(rowOf(game, search), r, `${b}, seed ${r.seed}`); }
});

test('Victory forks: a victory replays on the rebuilt engine', async () => {
  const { rows, search } = summary.engines.rebuilt, r = rows.find(r => branch(r) === 'victory');
  const game = await playRebuilt(route(), r.seed); game.draws = game.draws.filter(d => d.rule === 'F0AA' || d.at <= search);
  assert.deepEqual(rowOf(game, search), r, `seed ${r.seed}`);
});

test('Victory forks: the cab drives away only when a wait of four turns starts at 13:51', () => {
  // The last tick of command 226 is the first one after which nobody is left in the cab; a wait drawn there
  // is counted down at commands 227, 228 and twice at 229, so only the shortest one, 4 + 0, runs out.
  for (const [name, engine] of Object.entries(summary.engines)) {
    const reached = engine.rows.filter(r => r.done >= 229); assert(reached.length > 70, name);
    for (const r of reached) assert.equal(r.cab_leaves.includes(229), r.cab_wait?.clock === 'Tue 01:51pm' && r.cab_wait.value === 0, `${name} seed ${r.seed}`);
    const there = reached.filter(r => r.cab_wait?.clock === 'Tue 01:51pm');
    assert(there.some(r => r.cab_wait.value > 0), name); assert(there.some(r => r.cab_wait.value === 0), name);
  }
});
