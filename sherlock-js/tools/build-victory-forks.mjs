#!/usr/bin/env node
// Gathers the parts written by probe-victory-forks.mjs: one row per game
// with what decides its outcome, and the games of each engine grouped by
// branch.
//   node tools/build-victory-forks.mjs <parts dir> [--out results/victory-forks/summary.json]
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = process.argv[2], at = process.argv.indexOf('--out'), out = at < 0 ? fileURLToPath(new URL('../results/victory-forks/summary.json', import.meta.url)) : process.argv[at + 1];
// Lestrade's tests come in rounds of up to four; a round stops at the first test that passes.
export const firstRound = draws => { for (const d of draws) { if (d.percent <= d.operand) return d.rule; if (d.rule === 'E9CF') return null; } return null; };
// The cabbie's last wait for a customer (F2BA, 4 plus the draw) started before Holmes comes back at command 229.
const cabWait = g => { const last = (g.cab_waits || []).filter(d => d.at > 200 && d.at <= 229).at(-1); return last ? { command: last.at, clock: last.clock, value: last.value } : null; };
export const rowOf = (g, search) => {
  const major = g.draws.filter(d => d.rule === 'F0AA'), lestrade = g.draws.filter(d => d.rule !== 'F0AA');
  return { seed: g.seed, major_tests: major.map(d => d.percent), lestrade_tests: lestrade.length, lestrade_first_round: lestrade.length ? firstRound(lestrade) ?? 'none passed' : 'not reached', gun: g.gun, cab_wait: cabWait(g), cab_leaves: g.cab_leaves, ended: g.ended, done: g.done, clock: g.clock };
};
export const branch = r => r.major_tests.length >= 4 ? 'major too late' : r.lestrade_first_round === 'E9C3' ? 'Lestrade walks away' : r.cab_leaves.includes(229) ? 'cab drives away' : 'victory';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const engines = {};
  for (const name of readdirSync(dir).filter(n => n.endsWith('.json')).sort()) {
    const part = JSON.parse(readFileSync(join(dir, name))); if (part.format !== 'sherlock-victory-forks-part-v1') continue;
    const engine = engines[part.engine] ??= { route: part.route, until: part.until, search: part.search, rows: [] };
    for (const g of part.games) { if (g.crashed || g.untranslated) throw Error(`${part.engine} seed ${g.seed}: ${JSON.stringify(g.crashed ?? g.untranslated)}`); engine.rows.push(rowOf(g, part.search)); }
  }
  const summary = { format: 'sherlock-victory-forks-v1', engines: {} };
  for (const [name, e] of Object.entries(engines)) {
    e.rows.sort((a, b) => a.seed - b.seed); const branches = {};
    for (const r of e.rows) { const b = branches[branch(r)] ??= { games: 0, ended_at: {} }; b.games++; const k = r.ended ?? 'not ended'; b.ended_at[k] = (b.ended_at[k] || 0) + 1; }
    summary.engines[name] = { route: e.route, until: e.until, search: e.search, games: e.rows.length, branches, rows: e.rows };
  }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(summary, (k, v) => k === 'rows' ? v.map(r => JSON.stringify(r)) : v, 1).replace(/"(\{.*\})"/g, m => JSON.parse(m)) + '\n');
  for (const [name, e] of Object.entries(summary.engines)) console.log(name, e.games, JSON.stringify(e.branches));
}
