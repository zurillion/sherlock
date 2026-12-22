#!/usr/bin/env node
// Merges the parts written by probe-substitute-coverage.mjs and sets them
// beside the original's checklist (results/random-statistics/summary.json).
//   node tools/build-substitute-coverage.mjs <parts dir> [--out results/substitute-random/summary.json]
import { readFile, readdir, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url), args = process.argv.slice(2);
const outAt = args.indexOf('--out'), out = outAt < 0 ? new URL('results/substitute-random/summary.json', root) : args.splice(outAt, 2)[1], dir = args[0];
const original = JSON.parse(await readFile(new URL('results/random-statistics/summary.json', root)));
const count = {}, corpora = {}, refused = [], crashed = [];
let games = 0, done = 0, draws = 0;
for (const name of (await readdir(dir)).filter(n => n.endsWith('.json')).sort()) {
  const part = JSON.parse(await readFile(`${dir}/${name}`)); if (part.format !== 'sherlock-substitute-coverage-part-v1') throw Error('Unknown part: ' + name);
  games += part.games; done += part.done; draws += part.draws;
  // The autonomous engine always plays the opening turn: pair it with the original series that observed it.
  const twin = original.corpora[part.corpus] ?? original.corpora[part.corpus + ' (with the opening turn)'];
  const c = corpora[part.corpus] ??= { games: 0, commands_done: 0, draws: 0, endings: {}, refused: 0, crashed: 0, original_games: twin?.games ?? null, original_draws: twin?.draws ?? null, original_endings: twin?.endings ?? null };
  c.games += part.games; c.commands_done += part.done; c.draws += part.draws; c.refused += part.refused.length; c.crashed += part.crashed.length;
  for (const [k, n] of Object.entries(part.endings)) { const key = k === 'none' ? 'none' : 'ended'; c.endings[key] = (c.endings[key] || 0) + n; }
  refused.push(...part.refused.map(r => ({ corpus: part.corpus, ...r }))); crashed.push(...part.crashed.map(r => ({ corpus: part.corpus, ...r })));
  for (const [table, values] of Object.entries(part.count)) for (const [key, n] of Object.entries(values)) (count[table] ??= {})[key] = (count[table][key] || 0) + n;
}
const numbers = table => Object.keys(table ?? {}).map(Number).sort((a, b) => a - b), sum = table => Object.values(table ?? {}).reduce((a, b) => a + b, 0), round = x => Math.round(x * 1e4) / 1e4;
const probability = original.rules.probability.map(o => {
  const mine = count['rule:F19A:' + o.instruction] ?? {}, passed = mine.pass || 0, failed = mine.fail || 0, thresholds = numbers(count['rule-threshold:' + o.instruction]);
  return { instruction: o.instruction, operand: o.operand, draws: passed + failed, passed, failed, passed_share: passed + failed ? round(passed / (passed + failed)) : null,
    original_draws: o.draws, original_passed_share: round(o.passed / o.draws), thresholds, original_thresholds: o.thresholds, thresholds_missing: o.thresholds.filter(t => !thresholds.includes(t)), thresholds_new: thresholds.filter(t => !o.thresholds.includes(t)),
    actors: numbers(count['rule-actor:' + o.instruction]), original_actors: o.actors, covered: passed > 0 && failed > 0 };
});
const durations = original.rules.durations.map(o => {
  const seen = numbers(count['rule:E552:' + o.instruction]), possible = Array.from({ length: o.width + 1 }, (_, i) => i);
  return { instruction: o.instruction, base: o.base, width: o.width, draws: sum(count['rule:E552:' + o.instruction]), values_possible: possible.length, values_seen: seen.length, missing: possible.filter(v => !seen.includes(v)),
    original_missing: o.missing, new_against_original: seen.filter(v => o.missing.includes(v)), actors: numbers(count['rule-actor:' + o.instruction]), original_actors: o.actors, drawn: o.width > 0, covered: possible.every(v => seen.includes(v)) };
});
const known = new Set([...probability.map(r => 'rule:F19A:' + r.instruction), ...durations.map(r => 'rule:E552:' + r.instruction)]);
const choices = Object.keys(count).filter(k => k.startsWith('choice:')).sort().map(k => ({ text: k.slice(7), draws: sum(count[k]), picks: count[k], alternatives_seen: Object.keys(count[k]).length }));
const watson = Object.fromEntries(['BA92', 'BA9D', 'BB1D'].map(site => { const table = count['watson:' + site] ?? {}, limit = { BA92: 50, BA9D: 70, BB1D: 25 }[site], total = sum(table), below = Object.entries(table).filter(([v]) => Number(v) < limit).reduce((a, [, n]) => a + n, 0);
  return [site, { draws: total, limit, below, not_below: total - below, below_share: total ? round(below / total) : null, both_outcomes_seen: below > 0 && below < total }]; }));
const turn = Object.keys(count).filter(k => k.startsWith('site:')).sort().map(k => { const width = Number(k.split(' w')[1]); return { site: k.slice(5), draws: sum(count[k]), values_possible: width + 1, values_seen: Object.keys(count[k]).length }; });
const drawnDurations = durations.filter(r => r.drawn);
const summary = { format: 'sherlock-substitute-coverage-v1', model: 'substitute', games, commands_done: done, draws, original_games_on_these_corpora: Object.keys(corpora).reduce((n, c) => n + (original.corpora[c]?.games ?? 0), 0),
  refused: { games: refused.length, list: refused.slice(0, 50) }, crashed: { games: crashed.length, list: crashed.slice(0, 50) }, corpora,
  rules: { probability, durations, unlisted: Object.keys(count).filter(k => k.startsWith('rule:') && !known.has(k)),
    summary: { probability: probability.length, probability_with_both_outcomes: probability.filter(r => r.covered).length, durations_drawn: drawnDurations.length, durations_with_every_value: drawnDurations.filter(r => r.covered).length, durations_fixed: durations.length - drawnDurations.length } },
  choices, watson, turn };
await writeFile(out, JSON.stringify(summary, null, 1) + '\n');
console.log({ games, done, draws, refused: refused.length, crashed: crashed.length, ...summary.rules.summary, choices: choices.length });
