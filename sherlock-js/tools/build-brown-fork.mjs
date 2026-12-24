#!/usr/bin/env node
// Gathers the parts written by probe-brown-fork.mjs into one summary: one
// row per game and, for each engine, the games grouped by how many times the
// major's departure test at F0AA was drawn.
//   node tools/build-brown-fork.mjs <parts dir> [--out results/brown-fork/summary.json]
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = process.argv[2], at = process.argv.indexOf('--out'), out = at < 0 ? fileURLToPath(new URL('../results/brown-fork/summary.json', import.meta.url)) : process.argv[at + 1];
const engines = {};
for (const name of readdirSync(dir).filter(n => n.endsWith('.json')).sort()) {
  const part = JSON.parse(readFileSync(join(dir, name))); if (part.format !== 'sherlock-brown-fork-part-v1') continue;
  const engine = engines[part.engine] ??= { route: part.route, until: part.until, games: [] };
  if (engine.until !== part.until) throw Error('Parts played to different commands');
  for (const g of part.games) {
    if (g.refused) throw Error(`${part.engine} seed ${g.seed} refused ${g.refused}`);
    const tests = g.draws.filter(d => d.rule === 'F0AA'), stay = g.draws.filter(d => d.rule === 'F080');
    engine.games.push({ seed: g.seed, stay_extra: stay.map(d => d.result), threshold: [...new Set(tests.map(d => d.operand))], percents: tests.map(d => d.result + 1), test_command: [...new Set(tests.map(d => d.at))], door_open: g.door_open ?? null, enters: g.enters, confesses: g.confesses, ended: g.ended, ending: g.ending ?? null, clock: g.clock });
  }
}
const summary = { format: 'sherlock-brown-fork-v1', engines: {} };
for (const [name, engine] of Object.entries(engines)) {
  engine.games.sort((a, b) => a.seed - b.seed);
  const by = {};
  for (const g of engine.games) { const row = by[g.percents.length] ??= { tests: g.percents.length, games: 0, ended: 0, confessed: 0, enters: new Set() }; row.games++; if (g.ended) row.ended++; if (g.confesses) row.confessed++; row.enters.add(g.enters); }
  const groups = Object.values(by).sort((a, b) => a.tests - b.tests).map(r => ({ ...r, enters: [...r.enters].sort((a, b) => a - b) }));
  summary.engines[name] = { route: engine.route, until: engine.until, games: engine.games.length, ended: engine.games.filter(g => g.ended).length, first_test_passed: engine.games.filter(g => g.percents.length === 1).length, tests: engine.games.reduce((n, g) => n + g.percents.length, 0), groups,
    // The heavy oak door found open when he leaves saves him the turn he spends opening it.
    door_found_open: engine.games.filter(g => g.door_open).map(g => ({ seed: g.seed, tests: g.percents.length, enters: g.enters })), rows: engine.games };
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(summary, null, 1).replace(/\n\s+(?=[\d"\]\}][^:\n]*$)/gm, ' ').replace(/\[\s+/g, '[').replace(/\s+\]/g, ']') + '\n');
for (const [name, e] of Object.entries(summary.engines)) { console.log(name, { games: e.games, ended: e.ended, first_test_passed: e.first_test_passed, tests: e.tests }); for (const g of e.groups) console.log('  ', JSON.stringify(g)); }
