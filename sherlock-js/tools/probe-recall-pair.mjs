#!/usr/bin/env node
// Watson's spontaneous recall is decided by two draws in a row: E686
// (percent >= 50 to go on) and E695 (percent 1 picks the first remembered
// fact; any other value picks nothing). On the original program this notes
// every such pair, whether the list of remembered facts was empty and
// whether the text 6F80 was printed (E6B1).
// With --engine substitute the same pairs are counted on the autonomous
// engine with the substitute random source.
//   node tools/probe-recall-pair.mjs --corpus results/x.txt [--seeds 0-127] [--engine substitute] --out part.json
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { OriginalGame } from '../original/bridge.mjs';

const root = new URL('../', import.meta.url), arg = name => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1]; };
const image = new Uint8Array(readFileSync(new URL('original/game-entry.bin', root))), entry = JSON.parse(readFileSync(new URL('original/game-entry.json', root)));
const word = (m, a) => m[a] | m[a + 1] << 8;

export function measure(commands, { seed, graphics = true }) {
  const count = { first: 0, second: 0, picked: 0, printed: 0 }, prints = []; let site = null, first = null, pair = null, done = 0;
  const observer = (pc, cpu, m) => {
    if (pc === 0xD2AD) { let back = word(m, cpu.sp + 2); if (back === 0xD2A2) back = word(m, cpu.sp + 4); site = back === 0xE689 ? 'first' : back === 0xE698 ? 'second' : null; if (site !== 'second') first = site ? { before: m[0xA037] } : null; }
    else if (pc === 0xD2EC && site) {
      const percent = Math.abs(cpu.a < 128 ? cpu.a : cpu.a - 256) + 1, mixed = m[0xA037]; count[site]++;
      if (site === 'first') Object.assign(first, { percent, mixed });
      else { if (!first || first.percent < 50) throw Error('E695 without a passing E686 before it'); pair = { command: done + 1, first: first.percent, first_byte: first.mixed, second: percent, second_byte: mixed }; if (percent === 1) count.picked++; first = null; }
      site = null;
    } else if (pc === 0xE6B1) { if (!pair || pair.second !== 1) throw Error('6F80 printed without a second draw of 1'); count.printed++; prints.push(pair); }
  };
  const game = new OriginalGame(image, entry, { seed, graphics }); game.observer = observer;
  for (const command of commands) { game.command(command); done++; if (game.ended) break; }
  return { seed, done, count, prints };
}

// The autonomous engine draws both with the purpose watson-information; the
// text 6F80 holds a choice, drawn once for every print.
export async function play(commands, { seed }) {
  const { ClientSession } = await import('../src/session.mjs'), data = JSON.parse(readFileSync(new URL('data/game.json', root)));
  const count = { first: 0, second: 0, picked: 0, printed: 0 }, prints = []; let waiting = false, pair = null, done = 0;
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed, random_model: 'substitute', start_mode: 'free' });
  session.game.runtimeRandom.observer = e => {
    if (e.purpose === 'watson-information') { const percent = e.result + 1;
      if (!waiting) { count.first++; waiting = percent >= 50; pair = { command: done + 1, first: percent }; }
      else { count.second++; waiting = false; pair.second = percent; if (percent === 1) count.picked++; } }
    else if (e.purpose === 'text:6F80') { if (!pair || pair.second !== 1) throw Error('6F80 printed without a second draw of 1'); count.printed++; prints.push(pair); }
  };
  for (const command of commands) {
    let out = await session.request('command', { command });
    for (let guard = 0; out.running && guard < 20000; guard++) out = await session.request('continue-command', { job: out.job, interrupt: false });
    if (out.state?.analysis?.outcome === 'not_translated') throw Error('Refused: ' + command);
    done++; if (out.state?.game_over) break;
  }
  return { seed, done, count, prints };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const corpus = arg('corpus'), [from, to = from] = (arg('seeds') || '0').split('-').map(Number), engine = arg('engine') || 'original';
  const commands = readFileSync(new URL(corpus, root), 'utf8').split('\n').filter(line => line && !line.startsWith('#')), runs = [];
  for (let seed = from; seed <= to; seed++) { runs.push(engine === 'substitute' ? await play(commands, { seed }) : measure(commands, { seed })); console.error(corpus, seed, JSON.stringify(runs.at(-1).count)); }
  const report = { format: 'sherlock-recall-pair-part-v1', corpus, engine, runs };
  if (arg('out')) writeFileSync(arg('out'), JSON.stringify(report)); else console.log(JSON.stringify(report, null, 1));
}
