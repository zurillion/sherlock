#!/usr/bin/env node
// Merges the parts of probe-indirect-thresholds.mjs: for every call of the
// sub-rules EDDD and EDE9 in the exported programs, the threshold the
// original used at EDE1 or EDF0 after that call.
//   node tools/build-indirect-thresholds.mjs <directory of parts> [--out results/indirect-thresholds/summary.json]
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { calls } from './probe-indirect-thresholds.mjs';

const root = new URL('../', import.meta.url), dir = process.argv[2], outAt = process.argv.indexOf('--out'), out = outAt < 0 ? null : process.argv[outAt + 1];
const known = calls(), rows = Object.fromEntries(Object.entries(known).map(([at, c]) => [at, { instruction: at, test: c.test, threshold_in_program: c.threshold, draws: 0, thresholds_used: [], actors: [] }]));
const corpora = {}, other = {}; let games = 0, draws = 0;
for (const file of readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
  const part = JSON.parse(readFileSync(join(dir, file))); if (part.format !== 'sherlock-indirect-thresholds-part-v1') throw Error('Not a part: ' + file);
  const c = corpora[part.corpus + (part.graphics ? '' : ' (graphics off)')] ??= { games: 0, draws: 0 };
  for (const run of part.runs) { games++; c.games++;
    for (const [key, n] of Object.entries(run.count)) { const [call, test, threshold, , actor] = key.split(' '), row = rows[call]; draws += n; c.draws += n;
      if (!row || row.test !== test) { other[key] = (other[key] || 0) + n; continue; }
      row.draws += n; if (!row.thresholds_used.includes(Number(threshold))) row.thresholds_used.push(Number(threshold)); if (!row.actors.includes(Number(actor))) row.actors.push(Number(actor)); } }
}
const list = Object.values(rows).sort((a, b) => a.instruction.localeCompare(b.instruction)), per = test => [...new Set(list.filter(r => r.test === test).map(r => r.threshold_in_program))].sort((a, b) => a - b);
const report = { format: 'sherlock-indirect-thresholds-v1', games, draws, corpora,
  thresholds_possible: { EDE1: per('EDE1'), EDF0: per('EDF0') }, calls: list.length, calls_reached: list.filter(r => r.draws).length, calls_never_reached: list.filter(r => !r.draws).map(r => r.instruction),
  calls_with_another_threshold: list.filter(r => r.thresholds_used.some(t => t !== r.threshold_in_program)).map(r => r.instruction), draws_without_a_listed_call: other, list };
if (out) { const at = fileURLToPath(new URL(out, root)); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, JSON.stringify(report, null, 1) + '\n'); }
console.log(JSON.stringify({ ...report, list: undefined }, null, 1));
