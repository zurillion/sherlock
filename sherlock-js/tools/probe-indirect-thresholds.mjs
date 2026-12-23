#!/usr/bin/env node
// Where the thresholds of EDE1 and EDF0 come from. Both test "percent <=
// operand 252", and 252 is the second argument of the instruction that
// called their sub-rule (EDDD or EDE9). On the original program this notes,
// for every draw at the two instructions, which call the actor made last and
// the threshold the generator's caller found in A034.
//   node tools/probe-indirect-thresholds.mjs --corpus results/x.txt [--seeds 0-127] [--graphics off] --out part.json
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { OriginalGame } from '../original/bridge.mjs';

const root = new URL('../', import.meta.url), arg = name => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1]; };
const image = new Uint8Array(readFileSync(new URL('original/game-entry.bin', root))), entry = JSON.parse(readFileSync(new URL('original/game-entry.json', root)));
const word = (m, a) => m[a] | m[a + 1] << 8, hex = n => n.toString(16).toUpperCase().padStart(4, '0');
// The calls, from the exported programs: instruction -> [sub-rule, second argument].
export const SUBRULES = { 'unimplemented.EDDD': 'EDE1', 'unimplemented.EDE9': 'EDF0' };
export const calls = () => Object.fromEntries(Object.values(JSON.parse(readFileSync(new URL('data/game.json', root))).npcPrograms.instructions).filter(i => SUBRULES[i.rule]).map(i => [i.source, { test: SUBRULES[i.rule], threshold: i.args[1] }]));

export function measure(commands, { seed, graphics = true }) {
  const known = calls(), last = {}, count = {}; let current = 0, done = 0;
  const observer = (pc, cpu, m) => {
    // 9FD9 holds the address of the NPC program instruction being executed, A036 the actor.
    const now = word(m, 0x9FD9); if (now !== current) { current = now; const at = hex(now); if (known[at]) last[m[0xA036]] = at; }
    if (pc !== 0xD2AD) return;
    let back = word(m, cpu.sp + 2); if (back === 0xD2A2) back = word(m, cpu.sp + 4); if (back !== 0xF19D) return;
    const test = hex(now); if (test !== 'EDE1' && test !== 'EDF0') return;
    const key = `${last[m[0xA036]] ?? 'none'} ${test} ${m[0xA034]} actor ${m[0xA036]}`; count[key] = (count[key] || 0) + 1;
  };
  const game = new OriginalGame(image, entry, { seed, graphics }); game.observer = observer;
  for (const command of commands) { game.command(command); done++; if (game.ended) break; }
  return { seed, done, count };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const corpus = arg('corpus'), [from, to = from] = (arg('seeds') || '0').split('-').map(Number), graphics = arg('graphics') !== 'off';
  const commands = readFileSync(new URL(corpus, root), 'utf8').split('\n').filter(line => line && !line.startsWith('#')), runs = [];
  for (let seed = from; seed <= to; seed++) { runs.push(measure(commands, { seed, graphics })); console.error(corpus, seed, runs.at(-1).done); }
  const report = { format: 'sherlock-indirect-thresholds-part-v1', corpus, graphics, runs };
  if (arg('out')) writeFileSync(arg('out'), JSON.stringify(report)); else console.log(JSON.stringify(report, null, 1));
}
