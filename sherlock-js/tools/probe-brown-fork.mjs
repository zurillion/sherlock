#!/usr/bin/env node
// Where the long Brown route splits: it either ends at command 120 with the
// arrest of Major Ffoulkes or goes on. For every game this records the draws
// of the major's night program (duration F080, probability F0AA), the command
// at which he enters the opium den, the command of his confession and the
// command at which the game ends. Nothing is assumed: the fork is read off
// the games.
//   node tools/probe-brown-fork.mjs --engine original|rebuilt [--seeds 0-127] [--until 120] --out part.json
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url), ROUTE = 'results/seed-and-saves/brown-prolonged-route.txt';
const word = (m, a) => m[a] | m[a + 1] << 8, hex = n => n.toString(16).toUpperCase().padStart(4, '0');
export const route = () => readFileSync(new URL(ROUTE, root), 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
const RULES = new Set(['F080', 'F0AA']);
const notice = (game, at, text) => {
  if (game.enters === null && /Ffoulkes enters/.test(text)) game.enters = at;
  if (game.confesses === null && /my shameful secret/.test(text)) game.confesses = at;
};
const blank = (engine, seed) => ({ engine, seed, draws: [], door_open: null, enters: null, confesses: null, ended: null, done: 0 });

export async function playOriginal(commands, seed) {
  const { OriginalGame } = await import('../original/bridge.mjs');
  const image = new Uint8Array(readFileSync(new URL('original/game-entry.bin', root))), entry = JSON.parse(readFileSync(new URL('original/game-entry.json', root)));
  const game = blank('original', seed); let pending = null;
  const original = new OriginalGame(image, entry, { seed, graphics: true });
  // 9FD9 holds the address of the NPC program instruction being executed;
  // D2EC is the exit of the random routine, with the signed result in A.
  original.observer = (pc, cpu, m) => {
    if (pc === 0xD2AD) pending = { rule: hex(word(m, 0x9FD9)), at: game.done + 1, actor: m[0xA036], operand: m[0xA034], width: cpu.a };
    // For a duration the operand is its fixed part: only the drawn part is kept, as in the rebuilt engine.
    else if (pc === 0xD2EC && pending) { const a = cpu.a < 128 ? cpu.a : cpu.a - 256; if (RULES.has(pending.rule)) game.draws.push({ ...pending, operand: pending.rule === 'F0AA' ? pending.operand : null, result: Math.abs(a) });
      // Entity 48, the heavy oak door on the major's way out: bit 5 of its attribute byte (record + 5) is "open".
      if (pending.rule === 'F0AA') game.door_open = (m[word(m, 0x8B70 + 3 * 48) + 5] & 32) !== 0; pending = null; }
  };
  for (const command of commands) {
    const out = original.command(command); game.done++;
    notice(game, game.done, out.messages.map(m => m.text).join(' '));
    if (original.ended) { game.ended = game.done; game.ending = original.ended.text_pointer ?? null; break; }
  }
  game.clock = original.clock().label; return game;
}

export async function playRebuilt(commands, seed) {
  const { ClientSession } = await import('../src/session.mjs');
  const data = JSON.parse(readFileSync(new URL('data/game.json', root)));
  const game = blank('rebuilt', seed);
  const session = new ClientSession(data, { npc_profile: 'world-v5', seed, random_model: 'substitute' });
  session.game.runtimeRandom.observer = (e, operands) => {
    if (!RULES.has(e.instruction)) return;
    game.draws.push({ rule: e.instruction, at: game.done + 1, actor: e.actor, operand: operands?.[1] ?? null, width: e.width, result: e.result });
    if (e.instruction === 'F0AA') game.door_open = (session.game.world.entities[48].attributes & 32) !== 0;
  };
  for (const command of commands) {
    let out = await session.request('command', { command }), text = out.messages.map(m => m.text).join(' ');
    for (let guard = 0; out.running && guard < 20000; guard++) { out = await session.request('continue-command', { job: out.job, interrupt: false }); text += ' ' + out.messages.map(m => m.text).join(' '); }
    if (out.state?.analysis?.outcome === 'not_translated') { game.refused = command; break; }
    game.done++; notice(game, game.done, text);
    if (out.state?.game_over) { game.ended = game.done; break; }
  }
  game.clock = session.game.world.clock().label; return game;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = name => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1]; };
  const engine = arg('engine'), [from, to = from] = (arg('seeds') ?? '0-127').split('-').map(Number), until = Number(arg('until') ?? 120);
  const commands = route().slice(0, until), games = [];
  for (let seed = from; seed <= to; seed++) { const game = await (engine === 'original' ? playOriginal : playRebuilt)(commands, seed); games.push(game); console.error(engine, seed, game.done, game.ended, game.clock); }
  const part = { format: 'sherlock-brown-fork-part-v1', engine, route: ROUTE, until, games };
  if (arg('out')) writeFileSync(arg('out'), JSON.stringify(part)); else console.log(JSON.stringify(part).slice(0, 2000));
}
