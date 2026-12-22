#!/usr/bin/env node
// Plays command files on the autonomous engine with the substitute random
// source and tallies every random decision it takes, one by one.
//   node tools/probe-substitute-coverage.mjs <commands.txt> [--seeds 0-127] [--out file.json]
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { ClientSession } from '../src/session.mjs';

const root = new URL('../', import.meta.url);
const data = JSON.parse(await readFile(new URL('data/game.json', root)));
const bump = (table, key, by = 1) => { table[key] = (table[key] || 0) + by; };

export async function play(commands, { seed = 1, model = 'substitute', start_mode = 'free' } = {}) {
  const count = {}, tally = (name, key) => bump(count[name] ??= {}, key);
  const watch = game => { game.runtimeRandom.observer = (e, operands) => {
    tally('purpose', e.purpose.replace(/:.*/, '') + ' w' + e.width);
    if (e.purpose === 'probability-predicate') {
      tally('rule:F19A:' + e.instruction, operands[1] >= e.result + 1 ? 'pass' : 'fail'); tally('rule-threshold:' + e.instruction, operands[1]); tally('rule-actor:' + e.instruction, e.actor);
    } else if (e.purpose === 'private-counter') { tally('rule:E552:' + e.instruction, e.result); tally('rule-actor:' + e.instruction, e.actor); }
    else if (e.purpose.startsWith('text:')) tally('choice:' + e.purpose.slice(5), e.width - e.result);
    else if (e.purpose.startsWith('watson-information-')) tally('watson:' + e.instruction, e.result + 1);
    else tally('site:' + e.purpose.replace(/:.*/, '') + ' w' + e.width, e.result);
  }; };
  // The opening turn runs in the constructor: its draws are read from the trace.
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed, random_model: model, start_mode });
  const opening = session.game.world.random.trace.slice(); watch(session.game);
  for (const e of opening) session.game.runtimeRandom.observer(e, [255, null, null]);
  let done = 0, refused = null, ended = null;
  for (const command of commands) {
    let out = await session.request('command', { command });
    for (let guard = 0; out.running && guard < 20000; guard++) out = await session.request('continue-command', { job: out.job, interrupt: false });
    if (out.state?.analysis?.outcome === 'not_translated') { refused = { command, at: done, notice: out.state.analysis.notice ?? out.state.analysis.feature ?? null }; break; }
    done++; if (out.state?.game_over) { ended = out.state.game_over; break; }
  }
  return { seed, done, refused, ended: ended ? 'ended' : null, draws: session.game.world.random.draws, count };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), option = name => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
  const [from, to] = (option('--seeds') ?? '0-127').split('-').map(Number), out = option('--out'), start_mode = option('--start') ?? 'free', file = args[0];
  const commands = (await readFile(file, 'utf8')).split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#'));
  const total = { format: 'sherlock-substitute-coverage-part-v1', corpus: file + (start_mode === 'original' ? ' (original start)' : ''), commands: commands.length, games: 0, done: 0, draws: 0, refused: [], crashed: [], endings: {}, count: {} };
  for (let seed = from; seed <= (to ?? from); seed++) {
    total.games++;
    let game; try { game = await play(commands, { seed, start_mode }); } catch (error) { total.crashed.push({ seed, error: String(error.message).slice(0, 160) }); continue; }
    total.done += game.done; total.draws += game.draws; bump(total.endings, game.ended === null ? 'none' : String(game.ended));
    if (game.refused) total.refused.push({ seed, ...game.refused });
    for (const [name, table] of Object.entries(game.count)) for (const [key, n] of Object.entries(table)) bump(total.count[name] ??= {}, key, n);
  }
  if (out) await writeFile(out, JSON.stringify(total)); 
  console.log(total.corpus, { games: total.games, done: total.done, draws: total.draws, refused: total.refused.length, crashed: total.crashed.length, endings: total.endings });
  for (const r of [...total.refused.slice(0, 3), ...total.crashed.slice(0, 3)]) console.log('  ', JSON.stringify(r).slice(0, 220));
}
