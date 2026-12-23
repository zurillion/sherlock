#!/usr/bin/env node
// Every draw of Basil's duration (NPC program instruction EEAA, 55 + 0…20)
// on the original program, with the bytes it read: the seed byte before,
// the two memory bytes of each attempt, the mixed byte and the result.
//   node tools/probe-basil-duration.mjs --corpus results/x.txt [--seeds 0-127] [--graphics off] [--lead N] --out part.json
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { OriginalGame } from '../original/bridge.mjs';

const root = new URL('../', import.meta.url), arg = name => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1]; };
const image = new Uint8Array(readFileSync(new URL('original/game-entry.bin', root))), entry = JSON.parse(readFileSync(new URL('original/game-entry.json', root)));
const word = (m, a) => m[a] | m[a + 1] << 8, hex = n => n.toString(16).toUpperCase().padStart(4, '0');
export const RULE = 0xEEAA;

export function measure(commands, { seed, graphics = true }) {
  const draws = []; let pending = null, done = 0, game;
  const observer = (pc, cpu, m) => {
    if (pc < 0xD2AD || pc > 0xD2EC) return;
    if (pc === 0xD2AD) { let back = word(m, cpu.sp + 2); if (back === 0xD2A2) back = word(m, cpu.sp + 4); pending = back === 0xE555 && word(m, 0x9FD9) === RULE ? { seed, at: done + 1, width: cpu.a, base: m[0xA034], actor: m[0xA036], offset: hex(cpu.de), before: m[0xA037], attempts: [] } : null; }
    else if (!pending) return;
    else if (pc === 0xD2CB) pending.attempts.push({ first: hex(cpu.ix), first_byte: m[cpu.ix] });
    else if (pc === 0xD2D0) { const a = cpu.ix + 1 & 65535, t = pending.attempts.at(-1); t.second = hex(a); t.second_byte = m[a]; }
    else if (pc === 0xD2EC) { const r = cpu.a < 128 ? cpu.a : cpu.a - 256; draws.push({ ...pending, mixed: m[0xA037], value: Math.abs(r) }); pending = null; }
  };
  game = new OriginalGame(image, entry, { seed, graphics }); game.observer = observer;
  for (const command of commands) { game.command(command); done++; if (game.ended) break; }
  return { seed, done, draws };
}

// --until N keeps the first N commands; --insert K puts K harmless commands
// (LOOK and INVENTORY in turn) before the last one, so that the same evening
// is reached with a different history of draws and a different screen.
export function variant(text, { until = null, insert = 0 } = {}) {
  const all = text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')), base = until ? all.slice(0, until) : all;
  return [...base.slice(0, -1), ...Array.from({ length: insert }, (_, i) => (i + insert) % 2 ? 'LOOK' : 'INVENTORY'), base.at(-1)];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const corpus = arg('corpus'), graphics = arg('graphics') !== 'off', lead = Number(arg('lead') ?? 0), until = arg('until') ? Number(arg('until')) : null, insert = Number(arg('insert') ?? 0);
  const [from, to = from] = (arg('seeds') ?? '0-127').split('-').map(Number), seeds = arg('seed-list') ? arg('seed-list').split(',').map(Number) : Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const commands = [...Array(lead).fill('LOOK'), ...variant(readFileSync(new URL(corpus, root), 'utf8'), { until, insert })];
  const draws = []; let games = 0;
  for (const seed of seeds) { const run = measure(commands, { seed, graphics }); games++; draws.push(...run.draws); }
  const part = { format: 'sherlock-basil-duration-part-v1', corpus: corpus + (graphics ? '' : ' (graphics off)') + (lead ? ` (lead ${lead})` : '') + (until ? ` (until ${until})` : '') + (insert ? ` (insert ${insert})` : ''), games, draws };
  if (arg('out')) writeFileSync(arg('out'), JSON.stringify(part)); console.log(part.corpus, games, draws.length);
}
