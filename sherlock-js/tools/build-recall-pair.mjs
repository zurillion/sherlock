#!/usr/bin/env node
// Merges the parts of probe-recall-pair.mjs (both engines) and reads from the
// case files of the generator statistics how often, on all the recorded
// games of the original, the second draw of the pair is the one value that
// picks a fact.
//   node tools/build-recall-pair.mjs <directory of pair parts> <directory of case parts> [--out results/recall-pair/summary.json]
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url), [pairs, cases] = process.argv.slice(2), outAt = process.argv.indexOf('--out'), out = outAt < 0 ? null : process.argv[outAt + 1];
const round = (x, d = 5) => Math.round(x * 10 ** d) / 10 ** d;
// The percent of D29D: halve the byte until it is at most 198, distance from 99, plus 1.
const percent = byte => { let v = byte; while (v > 198) v >>= 1; return Math.abs(v - 99) + 1; };
const bytes = Array.from({ length: 256 }, (_, b) => b), passing = bytes.filter(b => percent(b) >= 50), picking = bytes.filter(b => percent(b) === 1);

const engines = {};
for (const file of readdirSync(pairs).filter(f => f.endsWith('.json')).sort()) {
  const part = JSON.parse(readFileSync(join(pairs, file))); if (part.format !== 'sherlock-recall-pair-part-v1') throw Error('Not a part: ' + file);
  const e = engines[part.engine || 'original'] ??= { games: 0, first: 0, second: 0, picked: 0, printed: 0, corpora: {} }, c = e.corpora[part.corpus] ??= { games: 0, first: 0, second: 0, picked: 0, printed: 0, first_print: null };
  for (const run of part.runs) { for (const t of [e, c]) { t.games++; for (const k of ['first', 'second', 'picked', 'printed']) t[k] += run.count[k]; } if (!c.first_print && run.prints.length) c.first_print = { seed: run.seed, ...run.prints[0] }; }
}
for (const e of Object.values(engines)) Object.assign(e, { second_per_first: round(e.second / e.first), picked_per_second: round(e.picked / e.second) });

// All the recorded games of the original: the case id of an E695 draw holds
// the state byte before it, which is the byte E686 has just mixed.
const table = new Map();
for (const file of readdirSync(cases).filter(f => f.endsWith('.json'))) { const flat = JSON.parse(readFileSync(join(cases, file))).cases['E695 w99|'] || []; for (let i = 0; i < flat.length; i += 2) table.set(flat[i], (table.get(flat[i]) || 0) + flat[i + 1]); }
const all = { draws: 0, distinct: table.size, picking_draws: 0, picking_distinct: 0, after_a_failing_first_byte: 0 }, before = new Set();
for (const [id, n] of table) { const second = id % 256, first = Math.floor(id / 2 ** 45); all.draws += n; if (percent(first) < 50) all.after_a_failing_first_byte += n; if (percent(second) === 1) { all.picking_draws += n; all.picking_distinct++; before.add(first); } }
Object.assign(all, { picking_share: { draws: round(all.picking_draws / all.draws), distinct: round(all.picking_distinct / all.distinct), model: round(picking.length / 256) }, first_bytes_that_pass: passing.length, first_bytes_seen_before_a_pick: before.size });

const report = { format: 'sherlock-recall-pair-v1', rule: 'E686 percent >= 50, then E695 percent = 1 prints the first remembered fact (6F80); any other value prints nothing',
  bytes: { passing_the_first: passing.length, picking_at_the_second: picking }, model: { second_per_first: round(passing.length / 256), picked_per_second: round(picking.length / 256) }, original_all_recorded_games: all, engines };
if (out) { const at = fileURLToPath(new URL(out, root)); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, JSON.stringify(report, null, 1) + '\n'); }
console.log(JSON.stringify(report, null, 1));
