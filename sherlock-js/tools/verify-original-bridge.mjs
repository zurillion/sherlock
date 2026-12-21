// Replays a native corpus through the JavaScript Z80 bridge (original/) and compares every
// checkpoint with what the offline oracle recorded: each generator draw with its reads, the
// clock, the record arena, the generator state, the upper bitmap and the ending.
//   node tools/verify-original-bridge.mjs [corpus.json.gz] [--write report.json]
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { OriginalGame, recordDraws } from '../original/bridge.mjs';

const root = new URL('../', import.meta.url);
const image = new Uint8Array(readFileSync(new URL('original/game-entry.bin', root)));
const entry = JSON.parse(readFileSync(new URL('original/game-entry.json', root)));
const word = (m, a) => m[a] | m[a + 1] << 8;

function upperSha(m) {
  const bitmap = new Uint8Array(144 * 32);
  for (let y = 0; y < 144; y++) for (let x = 0; x < 32; x++) bitmap[y * 32 + x] = m[0x4000 + ((y & 192) << 5) + ((y & 7) << 8) + ((y & 56) << 2) + x];
  return createHash('sha256').update(bitmap).digest('hex');
}

export function replay(corpusUrl) {
  const compressed = readFileSync(corpusUrl), scenario = JSON.parse(gunzipSync(compressed)).cases[0];
  const commands = readFileSync(new URL('results/' + scenario.history.replace(/^results\//, ''), root), 'utf8').split('\n').filter(line => line && !line.startsWith('#'));
  const started = Date.now(), game = new OriginalGame(image, entry, { seed: scenario.seed ?? 1 }), draws = recordDraws(game);
  let index = 0, reads = 0, total = 0;
  const check = (input, running) => {
    const expected = scenario.steps[index], m = game.m, fail = what => { throw Error(`checkpoint ${index} (${expected?.after.clock.label}): ${what}`); };
    if (!expected) fail('the corpus has no such step');
    if (expected.input !== input) fail(`input ${JSON.stringify(input)} instead of ${JSON.stringify(expected.input)}`);
    if (JSON.stringify(draws) !== JSON.stringify(expected.random)) {
      const at = draws.findIndex((d, i) => JSON.stringify(d) !== JSON.stringify(expected.random[i]));
      fail(`draw ${at} differs: ${JSON.stringify(draws[at])} instead of ${JSON.stringify(expected.random[at])}`);
    }
    if (JSON.stringify(game.clock()) !== JSON.stringify(expected.after.clock)) fail('clock ' + JSON.stringify(game.clock()));
    for (let i = 0; i < expected.after.arena.length; i++) if (m[0x9570 + i] !== expected.after.arena[i]) fail('arena byte ' + (0x9570 + i).toString(16));
    if (m[0xA037] !== expected.after.random_state.seed || word(m, 0xA039) !== expected.after.random_state.cursor) fail('generator state');
    if (upperSha(m) !== expected.after.upper_sha256) fail('upper bitmap');
    if (JSON.stringify(game.ended) !== JSON.stringify(expected.ending)) fail('ending ' + JSON.stringify(game.ended));
    if (Boolean(expected.running) !== running) fail('running flag');
    total += draws.length; for (const d of draws) reads += d.reads.length;
    draws.length = 0; index++;
  };
  for (const command of commands) {
    if (command.startsWith('WAIT UNTIL')) {
      let first = true;
      // A corpus recorded without --every-minute keeps only some minutes of a wait: a minute
      // is compared when its tick is the next recorded one, and its draws accumulate otherwise.
      for (const part of game.run(command)) {
        const next = scenario.steps[index];
        if (!first && !part.complete && next && (!next.running || game.clock().tick < next.after.clock.tick)) continue;
        check(first ? command : null, !part.complete); first = false;
      }
    } else { game.command(command); check(command, false); }
    if (game.ended) break;
  }
  if (index !== scenario.steps.length) throw Error(`only ${index} of ${scenario.steps.length} checkpoints were reached`);
  return { corpus: scenario.history, seed: scenario.seed, checkpoints: index, draws: total, reads, ending: game.ended, last_clock: game.clock(),
    instructions: game.instructions, seconds: Math.round((Date.now() - started) / 100) / 10, native_corpus_sha256: createHash('sha256').update(compressed).digest('hex') };
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2), write = args.indexOf('--write');
  const target = write >= 0 ? args.splice(write, 2)[1] : null;
  const report = replay(new URL(args[0] ?? 'results/seed-and-saves/victoria-seed137-native.json.gz', root));
  console.log(JSON.stringify(report));
  if (target) { const { seconds, ...stable } = report; writeFileSync(new URL(target, root), JSON.stringify(stable, null, 1) + '\n'); }
}
