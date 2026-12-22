// Merges the parts written by probe-random-statistics.mjs and compares what
// the original generator did with a model that keeps the arithmetic of D2AD
// and replaces the mixed byte with a uniform one.
//   node tools/build-random-statistics.mjs part.json... [--write]
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), files = process.argv.slice(2).filter(a => !a.startsWith('--'));
const total = {}, corpora = {};
for (const file of files) {
  const part = JSON.parse(readFileSync(file)), name = part.corpus + (part.graphics ? '' : ' (graphics off)'), c = corpora[name] ??= { games: 0, draws: 0, commands: 0, instructions: 0, endings: {}, seeds: [] };
  for (const run of part.runs) {
    c.games++; c.draws += run.count.draws?.total || 0; c.commands += run.commands; c.instructions += run.instructions; c.seeds.push(run.seed);
    const e = run.ending === null ? 'none' : String(run.ending); c.endings[e] = (c.endings[e] || 0) + 1;
    for (const [table, rows] of Object.entries(run.count)) { const t = total[table] ??= {}; for (const [k, n] of Object.entries(rows)) t[k] = (t[k] || 0) + n; }
  }
}
for (const c of Object.values(corpora)) { c.seeds.sort((a, b) => a - b); c.seeds = `${c.seeds[0]}-${c.seeds.at(-1)} (${c.seeds.length})`; }

// D2AD after the mix: halve the byte until it is at most twice the width, then subtract the width.
const shape = (byte, width) => { const ceiling = Math.min(width * 2, 255); let v = byte; while (v > ceiling) v >>= 1; const r = v - width & 255; return r < 128 ? r : r - 256; };
const model = width => { const p = {}; for (let b = 0; b < 256; b++) { const r = shape(b, width); p[r] = (p[r] || 0) + 1 / 256; } return p; };
const sum = t => Object.values(t).reduce((a, b) => a + b, 0), round = (x, d = 4) => Math.round(x * 10 ** d) / 10 ** d;
// Chi-square against expected counts; cells are pooled until each expects at least 5.
function chi(observed, expected) {
  let x = 0, cells = 0, po = 0, pe = 0;
  for (const k of Object.keys(expected).sort((a, b) => expected[b] - expected[a])) { po += observed[k] || 0; pe += expected[k]; if (pe >= 5) { x += (po - pe) ** 2 / pe; cells++; po = pe = 0; } }
  if (pe > 0 && cells) { x += (po - pe) ** 2 / pe; cells++; }
  const df = cells - 1; if (df < 1) return { chi2: 0, df: 0, z: 0 };
  return { chi2: round(x, 1), df, z: round((x - df) / Math.sqrt(2 * df), 2) };   // z: distance from the mean in standard deviations
}

const draws = total.draws.total, bytes = total.byte;
const uniform = n => Object.fromEntries(Array.from({ length: 256 }, (_, b) => [b, n / 256]));
const byteReport = { ...chi(bytes, uniform(draws)), values_seen: Object.keys(bytes).length, least: Math.min(...Object.values(bytes)), most: Math.max(...Object.values(bytes)), expected_each: round(draws / 256, 1) };

const sites = {};
for (const key of Object.keys(total.site).sort()) {
  const [site, w] = key.split(' w'), width = Number(w), n = total.site[key], observed = total['result:' + key], p = model(width);
  const expected = Object.fromEntries(Object.entries(p).map(([r, q]) => [r, q * n]));
  const never = Object.keys(p).filter(r => !observed[r]).map(r => ({ result: Number(r), expected: round(p[r] * n, 2) }));
  const absolute = {}; for (const [r, c] of Object.entries(observed)) absolute[Math.abs(r)] = (absolute[Math.abs(r)] || 0) + c;
  const absModel = {}; for (const [r, q] of Object.entries(p)) absModel[Math.abs(r)] = (absModel[Math.abs(r)] || 0) + q;
  // Every caller goes through the absolute-value wrapper D2A4, so the sign is never seen by the game.
  const absExpected = Object.fromEntries(Object.entries(absModel).map(([a, q]) => [a, q * n]));
  const deviation = Math.max(...Object.keys(absModel).map(a => Math.abs((absolute[a] || 0) / n - absModel[a])));
  (sites[site] ??= { draws: 0, widths: {} }).draws += n;
  sites[site].widths[width] = { draws: n, fit: chi(absolute, absExpected), largest_share_difference: round(deviation), outcomes_possible: Object.keys(absModel).length, outcomes_seen: Object.keys(absolute).length,
    never_seen: Object.keys(absModel).filter(a => !absolute[a]).map(a => ({ result: Number(a), expected: round(absModel[a] * n, 2) })), outside_model: Object.keys(observed).filter(r => !(r in p)).map(Number),
    ...(Object.keys(absModel).length <= 12 ? { absolute: Object.fromEntries(Object.keys(absModel).map(a => [a, { seen: absolute[a] || 0, share: round((absolute[a] || 0) / n), model: round(absModel[a]) }])) } : {}) };
}
for (const site of Object.keys(sites)) {
  const b = total['byte:' + site], n = sum(b);
  Object.assign(sites[site], { byte_fit: chi(b, uniform(n)), byte_values_seen: Object.keys(b).length, offsets: total['offset:' + site], actors: Object.keys(total['actor:' + site]).length,
    retries: round(1 - (total['attempts:' + site][1] || 0) / n) });
}
// Percent sites: the share below the fixed thresholds of the program.
const percent = {};
for (const [site, limit] of [['BA92', 50], ['BA9D', 70], ['BB1D', 25], ['E686', 50]]) {
  const observed = total[`result:${site} w99`]; if (!observed) continue;
  const n = sum(observed), below = Object.entries(observed).filter(([r]) => Math.abs(r) + 1 < limit).reduce((a, [, c]) => a + c, 0), p = Object.entries(model(99)).filter(([r]) => Math.abs(r) + 1 < limit).reduce((a, [, q]) => a + q, 0);
  percent[site] = { below: limit, draws: n, seen: round(below / n), model: round(p), z: round((below - n * p) / Math.sqrt(n * p * (1 - p)), 2) };
}
// F19A compares the percent with a threshold taken from the rule: it passes when percent <= threshold.
const thresholds = [];
for (const [table, rows] of Object.entries(total)) {
  const match = /^detail:F19A w99:threshold (\d+)$/.exec(table); if (!match) continue;
  const limit = Number(match[1]), n = sum(rows), pass = Object.entries(rows).filter(([a]) => Number(a) + 1 <= limit).reduce((x, [, c]) => x + c, 0), p = Object.entries(model(99)).filter(([r]) => Math.abs(r) + 1 <= limit).reduce((x, [, q]) => x + q, 0);
  thresholds.push({ threshold: limit, draws: n, passed: round(pass / n), model: round(p), both_outcomes_seen: pass > 0 && pass < n || p === 0 || p === 1 });
}
thresholds.sort((a, b) => a.threshold - b.threshold);
const bases = Object.keys(total).filter(t => t.startsWith('detail:E552')).map(t => { const m = /w(\d+):base (\d+)/.exec(t); return { width: Number(m[1]), base: Number(m[2]), draws: sum(total[t]), seen: Object.keys(total[t]).length }; }).sort((a, b) => a.width - b.width || a.base - b.base);
// Coverage rule by rule: every instruction of the NPC programs that draws, from the
// exported program data, against what the games reached.
const programs = JSON.parse(readFileSync(new URL('data/game.json', root))).npcPrograms, entries = programs.actors.map(a => ({ id: a.id, entry: parseInt(a.entry, 16) })).sort((a, b) => a.entry - b.entry);
const owner = address => { const at = parseInt(address, 16), starts = [...new Set(entries.map(e => e.entry))].filter(e => e <= at); const start = starts.at(-1); return start === undefined ? [] : entries.filter(e => e.entry === start).map(e => e.id); };
const rules = { probability: [], durations: [] };
for (const i of Object.values(programs.instructions)) {
  if (i.rule === 'unimplemented.F198') {
    const seen = total['rule:F19A:' + i.source] || {}, pass = seen.pass || 0, fail = seen.fail || 0;
    rules.probability.push({ instruction: i.source, operand: i.args[0], program_of: owner(i.source), draws: pass + fail, passed: pass, failed: fail, thresholds: Object.keys(total['rule-threshold:' + i.source] || {}).map(Number), actors: Object.keys(total['rule-actor:' + i.source] || {}).map(Number),
      covered: pass > 0 && fail > 0 });
  } else if (i.rule === 'counter.create') {
    const seen = total['rule:E552:' + i.source] || {}, values = Object.keys(seen).map(k => Number(k.split('+')[1])), bases = [...new Set(Object.keys(seen).map(k => Number(k.split('+')[0])))];
    const fixed = i.args[1] === 255;   // operand FF: the games show width 0, a single value
    if (fixed) { rules.durations.push({ instruction: i.source, base: i.args[0], width: 0, operand: 255, program_of: owner(i.source), draws: sum(seen), bases_seen: bases, values_possible: 1, values_seen: new Set(values).size, missing: [], actors: Object.keys(total['rule-actor:' + i.source] || {}).map(Number), covered: sum(seen) > 0 }); continue; }
    rules.durations.push({ instruction: i.source, base: i.args[0], width: i.args[1], program_of: owner(i.source), draws: sum(seen), bases_seen: bases, values_possible: i.args[1] + 1, values_seen: new Set(values).size,
      missing: Array.from({ length: i.args[1] + 1 }, (_, v) => v).filter(v => !values.includes(v)), actors: Object.keys(total['rule-actor:' + i.source] || {}).map(Number), covered: new Set(values).size === i.args[1] + 1 });
  }
}
const known = new Set([...rules.probability, ...rules.durations].map(r => r.instruction));
rules.unlisted = Object.keys(total).filter(t => /^rule:(F19A|E552):/.test(t)).map(t => ({ instruction: t.split(':')[2], site: t.split(':')[1], draws: sum(total[t]), seen: total[t] })).filter(r => !known.has(r.instruction));
rules.summary = { probability_rules: rules.probability.length, probability_covered: rules.probability.filter(r => r.covered).length, probability_never_reached: rules.probability.filter(r => !r.draws).map(r => r.instruction),
  duration_rules: rules.durations.length, duration_covered: rules.durations.filter(r => r.covered).length, duration_never_reached: rules.durations.filter(r => !r.draws).map(r => r.instruction) };
// Text choices: one entry per choice operand in the text stream.
const choices = [];
for (const [table, rows] of Object.entries(total)) {
  const match = /^detail:A6DC w(\d+):(.+)$/.exec(table); if (!match) continue;
  const width = Number(match[1]), n = sum(rows), p = model(width), absModel = {}; for (const [r, q] of Object.entries(p)) absModel[Math.abs(r)] = (absModel[Math.abs(r)] || 0) + q;
  choices.push({ operand: match[2], alternatives: width + 1, draws: n, seen: Object.keys(rows).length, picks: Object.fromEntries(Object.keys(absModel).map(a => [a, rows[a] || 0])), model: Object.fromEntries(Object.entries(absModel).map(([a, q]) => [a, round(q)])) });
}
choices.sort((a, b) => b.draws - a.draws);
const complete = choices.filter(c => c.seen === c.alternatives), enough = choices.filter(c => c.draws >= 40 * c.alternatives);
const attempts = total.attempts, retried = draws - attempts[1];
const pairExpected = {}; { const rowsum = {}, colsum = {}, n = sum(total.pair); for (const [k, c] of Object.entries(total.pair)) { const [a, b] = k.split(','); rowsum[a] = (rowsum[a] || 0) + c; colsum[b] = (colsum[b] || 0) + c; } for (const a in rowsum) for (const b in colsum) pairExpected[a + ',' + b] = rowsum[a] * colsum[b] / n; }
const pairRatio = Object.entries(total.pair).map(([k, c]) => c / pairExpected[k]);
const delta = total.delta, deltaN = sum(delta), deltaExpected = Object.fromEntries(Array.from({ length: 255 }, (_, i) => [i + 1, deltaN / 255]));

const report = { format: 1, model: 'the arithmetic of D2AD with a uniform byte in place of the mixed byte', games: Object.values(corpora).reduce((a, c) => a + c.games, 0), draws, corpora,
  byte: byteReport, attempts: { one: attempts[1], more: retried, share_retried: round(retried / draws, 5), model_share: round(1 / 256, 5), longest: Math.max(...Object.keys(attempts).map(Number)), histogram: attempts },
  consecutive: { equal_bytes: delta[0] || 0, difference_fit: chi(delta, deltaExpected), difference_share_range: [round(Math.min(...Object.values(delta)) / deltaN * 255, 3), round(Math.max(...Object.values(delta)) / deltaN * 255, 3)],
    sixteenths_independence: chi(total.pair, pairExpected), sixteenths_ratio_range: [round(Math.min(...pairRatio), 3), round(Math.max(...pairRatio), 3)] },
  byte_share_range: [round(byteReport.least / draws * 256, 3), round(byteReport.most / draws * 256, 3)],
  sites_never_called: ['9D08', '9F03', 'A6DC', 'E552', 'BA92', 'BA9D', 'BB1D', 'E686', 'E695', 'F19A'].filter(s => !sites[s]), thresholds, delays: bases,
  reads: { first: total['first-read'], second: total['second-read'] }, sites, percent, rules,
  choices: { operands: choices.length, with_every_alternative_seen: complete.length, well_sampled: enough.length, well_sampled_with_every_alternative: enough.filter(c => c.seen === c.alternatives).length, incomplete: choices.filter(c => c.seen < c.alternatives).map(c => ({ operand: c.operand, alternatives: c.alternatives, draws: c.draws, picks: c.picks })), list: choices } };
if (process.argv.includes('--write')) writeFileSync(new URL('results/random-statistics/summary.json', root), JSON.stringify(report, null, 1) + '\n');
const brief = { ...report, choices: { ...report.choices, list: report.choices.list.slice(0, 6) } }; delete brief.attempts.histogram;
console.log(JSON.stringify(brief, null, 1));
