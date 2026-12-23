#!/usr/bin/env node
// Merges the parts written by probe-basil-duration.mjs: which of the 21
// values of Basil's duration the original gives, counted on the draws
// that really differ (same seed byte and same memory bytes = same draw).
//   node tools/build-basil-duration.mjs <parts dir> [--out results/basil-duration/summary.json]
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const args = process.argv.slice(2), outAt = args.indexOf('--out');
const out = outAt < 0 ? fileURLToPath(new URL('../results/basil-duration/summary.json', import.meta.url)) : args.splice(outAt, 2)[1], dir = args[0];
const key = d => d.before + '|' + d.attempts.map(a => a.first + ':' + a.first_byte + ':' + a.second + ':' + a.second_byte).join(',');
// The arithmetic of D2AD for a mixed byte, as the game sees it.
const valueOf = (mixed, width) => { let r = mixed; while (r > Math.min(width * 2, 255)) r >>= 1; return Math.abs(r - width); };
const corpora = {}, seen = new Map(), all = {}, distinct = {}, witness = {};
let games = 0, draws = 0, arithmetic = 0;
for (const name of readdirSync(dir).filter(n => n.endsWith('.json')).sort()) {
  const part = JSON.parse(readFileSync(`${dir}/${name}`)); if (part.format !== 'sherlock-basil-duration-part-v1') throw Error('Unknown part: ' + name);
  const c = corpora[part.corpus] = { games: part.games, draws: part.draws.length, distinct: new Set(part.draws.map(key)).size, new_distinct: 0 }; games += part.games;
  for (const d of part.draws) {
    if (d.width !== 20 || d.base !== 55 || d.actor !== 6) throw Error('Not Basil: ' + JSON.stringify(d));
    draws++; all[d.value] = (all[d.value] || 0) + 1; if (valueOf(d.mixed, d.width) === d.value) arithmetic++;
    if (seen.has(key(d))) { if (seen.get(key(d)) !== d.value) throw Error('Same inputs, different value'); continue; }
    seen.set(key(d), d.value); c.new_distinct++; distinct[d.value] = (distinct[d.value] || 0) + 1;
    witness[d.value] ??= { corpus: part.corpus, seed: d.seed, command: d.at, before: d.before, mixed: d.mixed, attempts: d.attempts };
  }
}
const values = Array.from({ length: 21 }, (_, v) => ({ value: v, minutes: 55 + v, draws: all[v] || 0, distinct_draws: distinct[v] || 0, bytes_giving_it: Array.from({ length: 256 }, (_, m) => m).filter(m => valueOf(m, 20) === v).length, first_seen: witness[v] ?? null }));
const summary = { format: 'sherlock-basil-duration-v1', instruction: 'EEAA', base: 55, width: 20, games, draws, distinct_draws: seen.size, results_matching_arithmetic: arithmetic, values_seen: values.filter(v => v.draws).length, missing: values.filter(v => !v.draws).map(v => v.value), values, corpora };
mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, JSON.stringify(summary, null, 1) + '\n');
console.log({ games, draws, distinct: seen.size, arithmetic, seen: summary.values_seen, missing: summary.missing });
