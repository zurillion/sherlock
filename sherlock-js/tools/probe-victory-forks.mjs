#!/usr/bin/env node
// Where the victory route (results/victory-route/victoria-full-route.txt)
// splits. For every game this records what the three forks found on the
// original need: the draws of the major's departure test F0AA, the draws of
// Lestrade's wandering tests E9A7/E9B5/E9C3/E9CF up to the search of the
// stream, the command at which the gun is found, the commands at which a
// cab drives away, every command the game refuses, and how the game ends.
//   node tools/probe-victory-forks.mjs --engine original|rebuilt [--seeds 0-127] [--until 350] --out part.json
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url), ROUTE = 'results/victory-route/victoria-full-route.txt';
const word = (m, a) => m[a] | m[a + 1] << 8, hex = n => n.toString(16).toUpperCase().padStart(4, '0');
export const route = () => readFileSync(new URL(ROUTE, root), 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
// Command 229 brings Holmes back to the cab waiting in Parliament Street.
export const RETURN = 229;
const RULES = new Set(['F0AA', 'E9A7', 'E9B5', 'E9C3', 'E9CF']), SEARCH = 'CLOSELY EXAMINE STREAM';
// F2BA is the cabbie's wait for a customer: 4 plus a draw of 0 to 4 turns.
const blank = (engine, seed) => ({ engine, seed, draws: [], cab_waits: [], gun: null, cab_leaves: [], refused: [], ended: null, ending: null, done: 0 });
const notice = (game, at, text) => {
  text = text.replace(/\s+/g, ' ').trim();
  if (game.gun === null && /pulls out a gun/.test(text)) game.gun = at;
  if (/cabbie moves on down the street/.test(text)) game.cab_leaves.push(at);
  if (/^[A-Z0-9 ,.']+$/.test(text)) game.refused.push(at);
};

export async function playOriginal(commands, seed) {
  const { OriginalGame } = await import('../original/bridge.mjs');
  const image = new Uint8Array(readFileSync(new URL('original/game-entry.bin', root))), entry = JSON.parse(readFileSync(new URL('original/game-entry.json', root)));
  const game = blank('original', seed); let pending = null;
  const original = new OriginalGame(image, entry, { seed, graphics: true });
  // 9FD9 holds the address of the NPC program instruction being executed;
  // D2EC is the exit of the random routine, with the signed result in A.
  original.observer = (pc, cpu, m) => {
    if (pc === 0xD2AD) pending = { rule: hex(word(m, 0x9FD9)), at: game.done + 1, operand: m[0xA034] };
    else if (pc === 0xD2EC && pending) { const a = cpu.a < 128 ? cpu.a : cpu.a - 256; if (RULES.has(pending.rule)) game.draws.push({ ...pending, percent: Math.abs(a) + 1 }); else if (pending.rule === 'F2BA') game.cab_waits.push({ at: pending.at, value: Math.abs(a), clock: original.clock().label }); pending = null; }
  };
  for (const command of commands) {
    const out = original.command(command); game.done++;
    notice(game, game.done, out.messages.map(m => m.text).join(' ')); if (game.done === RETURN) game.clock_at_return = original.clock().label;
    if (original.ended) { game.ended = game.done; game.ending = original.ended.text_pointer ?? null; break; }
  }
  game.clock = original.clock().label; return game;
}

export async function playRebuilt(commands, seed) {
  const { ClientSession } = await import('../src/session.mjs');
  const data = JSON.parse(readFileSync(new URL('data/game.json', root)));
  const game = blank('rebuilt', seed);
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed, random_model: 'substitute' });
  session.game.runtimeRandom.observer = (e, operands) => { if (e.instruction === 'F2BA') game.cab_waits.push({ at: game.done + 1, value: e.result, clock: session.game.world.clock().label }); if (RULES.has(e.instruction)) game.draws.push({ rule: e.instruction, at: game.done + 1, operand: operands?.[1] ?? null, percent: e.result + 1 }); };
  for (const command of commands) {
    let out = await session.request('command', { command }), text = out.messages.map(m => m.text).join(' ');
    for (let guard = 0; out.running && guard < 20000; guard++) { out = await session.request('continue-command', { job: out.job, interrupt: false }); text += ' ' + out.messages.map(m => m.text).join(' '); }
    if (out.state?.analysis?.outcome === 'not_translated') { game.untranslated = { command, at: game.done + 1, notice: String(out.state.analysis.notice ?? '').slice(0, 160) }; break; }
    game.done++; notice(game, game.done, text); if (game.done === RETURN) game.clock_at_return = session.game.world.clock().label;
    if (out.state?.game_over) { game.ended = game.done; game.ending = text.replace(/\s+/g, ' ').trim().slice(-90); break; }
  }
  game.clock = session.game.world.clock().label; return game;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = name => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1]; };
  const engine = arg('engine'), [from, to = from] = (arg('seeds') ?? '0-127').split('-').map(Number), until = Number(arg('until') ?? 350);
  const commands = route().slice(0, until), search = commands.indexOf(SEARCH) + 1, games = [];
  for (let seed = from; seed <= to; seed++) {
    let game; try { game = await (engine === 'original' ? playOriginal : playRebuilt)(commands, seed); } catch (error) { game = { ...blank(engine, seed), crashed: String(error.message).slice(0, 200) }; }
    // Lestrade's tests go on for hours when he misses the search: only those up to it are kept.
    game.draws = game.draws.filter(d => d.rule === 'F0AA' || d.at <= search); games.push(game); console.error(engine, seed, game.done, game.ended, game.clock, game.crashed ?? '');
  }
  const part = { format: 'sherlock-victory-forks-part-v1', engine, route: ROUTE, until, search, games };
  if (arg('out')) writeFileSync(arg('out'), JSON.stringify(part)); else console.log(JSON.stringify(part).slice(0, 3000));
}
