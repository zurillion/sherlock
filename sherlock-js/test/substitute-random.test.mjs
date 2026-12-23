import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { substituteDraw, substituteStream } from '../src/random.mjs';
import { RuntimeRandom } from '../src/runtime-random.mjs';
import { ClientSession } from '../src/session.mjs';

const root = new URL('../', import.meta.url);
const data = JSON.parse(await readFile(new URL('data/game.json', root)));
const lines = async path => (await readFile(new URL(path, root), 'utf8')).split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#'));
const play = async (session, commands) => {
  const seen = [];
  for (const command of commands) {
    let out = await session.request('command', { command });
    while (out.running) out = await session.request('continue-command', { job: out.job, interrupt: false });
    seen.push(out.state.analysis?.outcome); if (out.state.analysis?.outcome === 'not_translated') break;
  }
  return seen;
};
// D2AD after its mixing step, fed with every byte once.
const model = width => { const share = {}, ceiling = Math.min(width * 2, 255); for (let b = 0; b < 256; b++) { let r = b; while (r > ceiling) r >>= 1; const s = (r - width) & 255, v = Math.abs(s >= 128 ? s - 256 : s); share[v] = (share[v] || 0) + 1 / 256; } return share; };

test('The substitute source keeps the arithmetic of D2AD on a uniform byte', () => {
  for (const width of [0, 1, 2, 3, 4, 5, 10, 15, 20, 30, 99]) {
    const state = { seed: 1, stream: substituteStream(1) }, seen = {}, expected = model(width), draws = 200000;
    for (let i = 0, previous = state.seed; i < draws; i++, previous = state.seed) {
      const value = substituteDraw(state, width); seen[value] = (seen[value] || 0) + 1;
      assert.notEqual(state.seed, previous); assert(Number.isInteger(value) && value >= 0 && value <= width);
    }
    assert.deepEqual(Object.keys(seen).sort(), Object.keys(expected).sort(), `width ${width}`);
    for (const [value, share] of Object.entries(expected)) assert(Math.abs(seen[value] / draws - share) < 0.006, `width ${width} value ${value}`);
  }
  assert.throws(() => substituteDraw({ seed: 1, stream: 0 }, 5)); assert.throws(() => substituteDraw({ seed: 1, stream: 7 }, 256));
  assert.equal(new Set(Array.from({ length: 256 }, (_, seed) => substituteStream(seed))).size, 256);
});

test('A game with the substitute source is decided by its seed and survives a save', async () => {
  const commands = (await lines('results/random-statistics/greetings.txt')).slice(0, 20), run = async seed => { const s = new ClientSession(data, { npc_profile: 'world-v5', seed, random_model: 'substitute' }); await play(s, commands); return s; };
  const a = await run(5), b = await run(5), c = await run(6);
  assert.deepEqual(a.game.dump(), b.game.dump()); assert.notDeepEqual(a.game.world.random.trace, c.game.world.random.trace);
  assert.equal(a.game.state().random_model, 'substitute'); assert(a.game.world.random.trace.every(e => e.reads.length === 0));
  const saved = (await a.request('save')).save, loaded = new ClientSession(data); await loaded.request('load', { save: saved });
  assert.deepEqual(loaded.game.dump(), a.game.dump());
  await play(a, ['WAIT', 'SAY TO WATSON "HELLO"']); await play(loaded, ['WAIT', 'SAY TO WATSON "HELLO"']); assert.deepEqual(loaded.game.dump(), a.game.dump());
  const reset = await loaded.request('reset', { seed: 5 }); assert.equal(reset.state.random_model, 'exact');
  assert.equal((await a.request('reset', { seed: 5 })).state.random_model, 'substitute');
  const bad = structuredClone(a.game.world.random);
  assert.throws(() => RuntimeRandom.validate({ ...bad, stream: 0 })); assert.throws(() => RuntimeRandom.validate({ ...bad, model: 'other' })); const { model: _, ...mixed } = bad; assert.throws(() => RuntimeRandom.validate(mixed));
});

test('Where the exact source stops for a missing input, the substitute one goes on', async () => {
  const commands = await lines('results/random-statistics/statements.txt');
  const exact = await play(new ClientSession(data, { npc_profile: 'world-v5', seed: 16 }), commands);
  assert.equal(exact.at(-1), 'not_translated'); assert(exact.length < commands.length);
  const substitute = await play(new ClientSession(data, { npc_profile: 'world-v5', seed: 16, random_model: 'substitute' }), commands);
  assert.equal(substitute.length, commands.length); assert(!substitute.includes('not_translated'));
});

test('The recorded coverage: no command refused and the same decisions as the original', async () => {
  const summary = JSON.parse(await readFile(new URL('results/substitute-random/summary.json', root))), original = JSON.parse(await readFile(new URL('results/random-statistics/summary.json', root)));
  assert.equal(summary.refused.games, 0); assert.equal(summary.crashed.games, 0); assert.equal(summary.games, 19 * 128);
  assert.equal(Object.keys(summary.corpora).length, 19);
  for (const [name, corpus] of Object.entries(summary.corpora)) { assert.equal(corpus.games, 128, name); assert(corpus.original_draws > 0, name); if (corpus.games === 128 && !corpus.endings.ended) assert(Math.abs(corpus.draws / corpus.original_draws - 1) < 0.07, name); }
  const { probability, durations, unlisted } = summary.rules;
  assert.deepEqual(unlisted, []); assert.equal(probability.length, 17); assert.equal(durations.length, 12);
  for (const rule of probability) {
    assert(rule.covered, rule.instruction); assert.deepEqual(rule.thresholds, rule.original_thresholds, rule.instruction); assert.deepEqual(rule.actors, rule.original_actors, rule.instruction);
    if (rule.draws > 20000) assert(Math.abs(rule.passed_share - rule.original_passed_share) < 0.02, rule.instruction);
  }
  for (const rule of durations) {
    assert.deepEqual(rule.actors, rule.original_actors, rule.instruction);
    if (!rule.drawn) assert.equal(rule.draws > 0 && rule.covered, true, rule.instruction); else if (rule.instruction !== 'EEAA') assert(rule.covered, rule.instruction);
  }
  assert.deepEqual(summary.choices.map(c => c.alternatives_seen), [2, 2, 2, 2, 2]); assert.equal(original.choices.operands, 5);
  for (const site of ['BA92', 'BA9D', 'BB1D']) assert(summary.watson[site].both_outcomes_seen, site);
  for (const site of summary.turn) assert.equal(site.values_seen, site.values_possible, site.site);
});
