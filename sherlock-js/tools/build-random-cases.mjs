// Recounts the statistics of the original generator by distinct cases. The
// original repeats itself: two draws that start from the same state byte,
// read the same two addresses and mix to the same byte are the same draw, and
// many games share them. This merges the case files written by
// probe-random-statistics.mjs --cases and, for every decision, gives the
// draws next to the distinct cases behind them.
//   node tools/build-random-cases.mjs <directory of case parts> [--out results/random-statistics/cases.json]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../', import.meta.url), dir = process.argv[2], outAt = process.argv.indexOf('--out'), out = outAt < 0 ? null : process.argv[outAt + 1];
// D2AD after the mix: halve the byte until it is at most twice the width, then
// subtract the width; every caller takes the absolute value.
const shape = (byte, width) => { const ceiling = Math.min(width * 2, 255); let v = byte; while (v > ceiling) v >>= 1; return Math.abs(v - width); };
const model = width => { const p = {}; for (let b = 0; b < 256; b++) { const r = shape(b, width); p[r] = (p[r] || 0) + 1 / 256; } return p; };
const round = (x, d = 4) => Math.round(x * 10 ** d) / 10 ** d;

// decision -> case id -> [draws, bit mask of the series that gave it]
const decisions = new Map(), series = [], parts = new Map();
for (const file of readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
  const part = JSON.parse(readFileSync(join(dir, file)));
  if (part.format !== 'sherlock-random-cases-part-v1') throw Error('Not a case part: ' + file);
  const name = part.corpus + (part.graphics ? '' : ' (graphics off)');
  let index = series.indexOf(name); if (index < 0) { index = series.length; series.push(name); if (series.length > 31) throw Error('More than 31 series'); }
  parts.set(name, (parts.get(name) || 0) + part.seeds[1] - part.seeds[0] + 1);
  const bit = 1 << index;
  for (const [decision, flat] of Object.entries(part.cases)) {
    let table = decisions.get(decision); if (!table) decisions.set(decision, table = new Map());
    for (let i = 0; i < flat.length; i += 2) { const seen = table.get(flat[i]); if (seen) { seen[0] += flat[i + 1]; seen[1] |= bit; } else table.set(flat[i], [flat[i + 1], bit]); }
  }
}

// Tally of one group of decisions by outcome: draws and distinct cases.
const tally = (names, outcome) => {
  const rows = {}; let draws = 0, distinct = 0;
  for (const name of names) { const width = Number(/ w(\d+)\|/.exec(name)[1]); for (const [id, [n]] of decisions.get(name)) { const o = outcome(shape(id % 256, width)), r = rows[o] ??= { draws: 0, distinct: 0 }; r.draws += n; r.distinct++; draws += n; distinct++; } }
  return { draws, distinct, rows };
};
const all = [...decisions.keys()].sort(), field = (name, i) => name.split('|')[i];

const corpora = Object.fromEntries(series.map(name => [name, { games: parts.get(name), draws: 0, distinct: 0, only_here: 0 }]));
let draws = 0, distinct = 0, repeatedMost = 0;
for (const table of decisions.values()) for (const [n, mask] of table.values()) {
  draws += n; distinct++; if (n > repeatedMost) repeatedMost = n;
  for (let i = 0; i < series.length; i++) if (mask & 1 << i) { const c = corpora[series[i]]; c.distinct++; if (mask === 1 << i) c.only_here++; }
}
// Draws per series are not kept in the merged table; count them from the parts again.
for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) { const part = JSON.parse(readFileSync(join(dir, file))), c = corpora[part.corpus + (part.graphics ? '' : ' (graphics off)')]; for (const flat of Object.values(part.cases)) for (let i = 1; i < flat.length; i += 2) c.draws += flat[i]; }

const sites = {};
for (const key of [...new Set(all.map(n => field(n, 0)))].sort()) {
  const width = Number(key.split(' w')[1]), t = tally(all.filter(n => field(n, 0) === key), o => o), p = model(width);
  const difference = by => Math.max(...Object.keys(p).map(o => Math.abs((t.rows[o]?.[by] || 0) / t[by] - p[o])));
  sites[key] = { draws: t.draws, distinct: t.distinct, outcomes_possible: Object.keys(p).length, outcomes_seen: Object.keys(t.rows).length, fewest_distinct_cases_of_an_outcome: Math.min(...Object.keys(p).map(o => t.rows[o]?.distinct || 0)),
    largest_share_difference: { draws: round(difference('draws')), distinct: round(difference('distinct')) },
    ...(Object.keys(p).length <= 31 ? { outcomes: Object.fromEntries(Object.keys(p).map(o => [o, { draws: t.rows[o]?.draws || 0, distinct: t.rows[o]?.distinct || 0, model: round(p[o]) }])) } : {}) };
}
// Fixed-threshold percent sites (percent < limit) and the rule F19A (percent <= threshold).
const share = (names, passes) => { const t = tally(names, o => passes(o) ? 'pass' : 'fail'), pass = t.rows.pass || { draws: 0, distinct: 0 }, fail = t.rows.fail || { draws: 0, distinct: 0 }; const p = Object.entries(model(99)).filter(([o]) => passes(Number(o))).reduce((a, [, q]) => a + q, 0);
  return { draws: t.draws, distinct: t.distinct, passed: { draws: pass.draws, distinct: pass.distinct }, failed: { draws: fail.draws, distinct: fail.distinct }, passed_share: { draws: round(pass.draws / t.draws), distinct: round(pass.distinct / t.distinct), model: round(p) } }; };
const percent = {};
for (const [site, limit] of [['BA92', 50], ['BA9D', 70], ['BB1D', 25], ['E686', 50]]) { const names = all.filter(n => field(n, 0) === site + ' w99'); if (names.length) percent[site] = { below: limit, ...share(names, o => o + 1 < limit) }; }
const f19a = all.filter(n => field(n, 0) === 'F19A w99'), thresholds = [...new Set(f19a.map(n => Number(field(n, 2))))].sort((a, b) => a - b).map(limit => ({ threshold: limit, ...share(f19a.filter(n => Number(field(n, 2)) === limit), o => o + 1 <= limit) }));
const probability = [...new Set(f19a.map(n => field(n, 1)))].sort().map(rule => { const names = f19a.filter(n => field(n, 1) === rule), limits = names.map(n => Number(field(n, 2))).sort((a, b) => a - b);
  const sum = { draws: 0, distinct: 0, passed: { draws: 0, distinct: 0 }, failed: { draws: 0, distinct: 0 } };
  for (const name of names) { const limit = Number(field(name, 2)), s = share([name], o => o + 1 <= limit); sum.draws += s.draws; sum.distinct += s.distinct; for (const k of ['passed', 'failed']) { sum[k].draws += s[k].draws; sum[k].distinct += s[k].distinct; } }
  return { instruction: rule, thresholds: limits, ...sum }; });
const durations = all.filter(n => field(n, 0).startsWith('E552 w')).map(name => { const width = Number(/ w(\d+)\|/.exec(name)[1]), t = tally([name], o => o);
  const values = Object.fromEntries(Array.from({ length: width + 1 }, (_, v) => [v, { draws: t.rows[v]?.draws || 0, distinct: t.rows[v]?.distinct || 0 }]));
  return { instruction: field(name, 1), width, draws: t.draws, distinct: t.distinct, values_possible: width + 1, values_seen: Object.keys(t.rows).length, fewest_distinct_cases_of_a_value: Math.min(...Object.values(values).map(v => v.distinct)), values }; }).sort((a, b) => a.instruction.localeCompare(b.instruction) || a.width - b.width);
const choices = all.filter(n => field(n, 0).startsWith('A6DC w')).map(name => { const width = Number(/ w(\d+)\|/.exec(name)[1]), t = tally([name], o => o);
  return { operand: field(name, 1), alternatives: width + 1, draws: t.draws, distinct: t.distinct, picks: Object.fromEntries(Array.from({ length: width + 1 }, (_, v) => [v, { draws: t.rows[v]?.draws || 0, distinct: t.rows[v]?.distinct || 0 }])) }; });

const report = { format: 'sherlock-random-cases-v1',
  case: 'one decision, one state byte before the draw, the two addresses read by the last attempt, the number of attempts and the mixed byte',
  games: [...parts.values()].reduce((a, b) => a + b, 0), draws, distinct, draws_per_distinct_case: round(draws / distinct, 2), most_repeated_case: repeatedMost, decisions: all.length,
  corpora, sites, percent, thresholds, rules: { probability, durations }, choices };
if (out) writeFileSync(new URL(out, root), JSON.stringify(report, null, 1) + '\n');
console.log(JSON.stringify({ ...report, sites: undefined, rules: undefined, choices: undefined, corpora: undefined }, null, 1));
