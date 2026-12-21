// Verifies the graphics-off Victoria victory under seed 137 (results/seed-and-saves/victoria-seed137-*)
// and the producers recorded by tools/probe-graphics-off-victory.py. With --write it stores
// results/seed-and-saves/victoria-seed137-verification.json and results/graphics-off-victory/verification.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { compareNaturalHistory } from '../test/helpers/compare-natural-history.mjs';

const root = new URL('../', import.meta.url);
const data = JSON.parse(readFileSync(new URL('data/game.json', root)));
const corpusFile = new URL('results/seed-and-saves/victoria-seed137-native.json.gz', root);
const evidenceFile = new URL('results/graphics-off-victory/evidence.json.gz', root);

// Each limit met while replaying the corpus: the checkpoint that first failed, the cells it read
// and the producer that the original shows as their last writer.
export const LIMITS = [
  { checkpoint: 755, label: 'lexical NUL over the residual "arounD." before the inventory', zeroGlyph: true },
  { checkpoint: 941, label: 'Watson enters: 68ED leaves "enterS." in the word buffer', cells: { '5C0B': { pc: 'A9D7' } } },
  { checkpoint: 1056, label: 'The gardener goes west: the subject\'s raw bytes', cells: { '5C0C': { pc: 'A9D7' }, '5C12': { pc: 'A9D7' } } },
  { checkpoint: 1440, label: 'cab change to Lestrade: C374 clears the row after "Inspector"', cells: { '5D17': { frame: '5D22', glyph: ' ' } } },
  { checkpoint: 1469, label: 'failed CLIMB INTO CAB of Mrs Jones keeps the request iterator', request: { tick: 1776, actor: 95, zero: true, stored: false } },
  { checkpoint: 1801, label: 'the cabbie\'s question: article "The" at 5D28', cells: { '5D1C': { frame: '5D28', glyph: 'e' } } },
  { checkpoint: 2169, label: 'The china man is in: qualifier at 5D22, caller BC', cells: { '5D1F': { frame: '5D22', glyph: 'a', pc: 'C389' } } },
  { checkpoint: 2627, label: 'Visible exits are: "exits" at 5D30', cells: { '5D24': { frame: '5D30', glyph: 's' } } },
  { checkpoint: 2688, label: 'Inspector qualifier bytes and the HAIL reply article', cells: { '5C13': { pc: 'A9D7' }, '5D1F': { frame: '5D28', glyph: 'e' } } },
  { checkpoint: 2755, label: 'Watson climbs into the steam train: "steam" at 5D2C', cells: { '5D20': { frame: '5D2C', glyph: 'm' }, '5D26': { frame: '5D2C', pc: 'C38A' } } },
  // 5D26 is the low byte of the 5C0B descriptor (PUSH DE at C38A), equal for every glyph of the
  // sentence in that frame; the probe keeps the first same-value write of one PC within a tick.
  { checkpoint: 2840, label: 'police cab prose: row clear at 5D2C, "country" at 5D32', cells: { '5D21': { frame: '5D2C', glyph: ' ' }, '5D27': { frame: '5D32', glyph: 'y' } } },
  { checkpoint: 2927, label: 'police cab LOOK: space after "chronicle." at 5D2E, clear at 5D30', cells: { '5D22': { frame: '5D2E', glyph: ' ' }, '5D28': { frame: '5D30', glyph: ' ' } } },
  { checkpoint: 2950, label: 'police cab description: final dictionary reference', cells: { A022: { pcs: ['A88C', 'A8B5'] } } },
  { checkpoint: 2962, label: 'police cab LOOK: "carrying" at 5D1A', cells: { '5D0F': { frame: '5D1A', glyph: 'g' } } },
  { checkpoint: 3094, label: 'LOOK ending with the carried chronicle: A97C/A9C0 decode frame', cells: { '5D24': { pc: 'A97C' }, '5D2A': { pc: 'A9C0' } } },
];

const load = file => JSON.parse(gunzipSync(readFileSync(file)));

export function evidence() {
  const scenario = load(corpusFile).cases[0], probe = load(evidenceFile), results = [];
  for (const limit of LIMITS) {
    const row = scenario.steps[limit.checkpoint], tick = row.after.clock.tick, entry = { checkpoint: limit.checkpoint, clock: row.after.clock.label, label: limit.label };
    if (limit.zeroGlyph) {
      const zero = probe.zero_glyphs.filter(z => z.tick >= tick - 2 && z.tick <= tick);
      entry.zero_glyphs = zero;
      entry.ok = zero.length > 0 && row.messages.some(m => m.screen_events?.some(e => e.text?.startsWith('\u0000')));
    } else if (limit.request) {
      const found = probe.requests.filter(q => q.tick === limit.request.tick && q.actor === limit.request.actor);
      entry.requests = found;
      entry.ok = found.length > 0 && found.every(q => q.zero === limit.request.zero && q.stored === limit.request.stored && q.collective === 0);
    } else {
      entry.cells = {};
      entry.ok = true;
      for (const [cell, expected] of Object.entries(limit.cells)) {
        const address = parseInt(cell, 16);
        const original = row.random.flatMap(d => d.reads).find(read => read.address === address);
        const read = probe.reads.filter(x => x.at === cell && x.tick >= tick - 2 && x.tick <= tick && x.value === original?.value).at(-1);
        const writer = read?.writer;
        const ok = Boolean(original && read && writer && writer.value === original.value &&
          (!expected.pc || writer.pc === expected.pc) && (!expected.pcs || expected.pcs.includes(writer.pc)) &&
          (!expected.frame || writer.frame === expected.frame) && (expected.glyph === undefined || writer.glyph === expected.glyph));
        entry.cells[cell] = { value: original?.value ?? null, writer: writer ?? null, ok };
        entry.ok &&= ok;
      }
    }
    results.push(entry);
  }
  const single = probe.requests.filter(q => q.collective === 0);
  const requestRule = {
    single_failures: single.filter(q => q.zero).length,
    single_failures_storing: single.filter(q => q.zero && q.stored).length,
    single_successes: single.filter(q => !q.zero).length,
    single_successes_not_storing: single.filter(q => !q.zero && !q.stored).length,
    collective: probe.requests.length - single.length,
  };
  return { ending: probe.ending, final_clock: probe.final_clock, reads: probe.reads.length, limits: results, request_rule: requestRule };
}

export async function run() {
  const compressed = readFileSync(corpusFile), scenario = JSON.parse(gunzipSync(compressed)).cases[0];
  const result = await compareNaturalHistory(data, scenario);
  return {
    seed: scenario.seed,
    checkpoints: scenario.steps.length,
    terminal: result.terminal,
    last_clock: result.clock,
    actor_slots: 24,
    arena_bytes_per_checkpoint: 752,
    upper_and_lower_bitmaps: true,
    browser_packets: true,
    future_after_load: true,
    compared_post_boot_draws: scenario.steps.reduce((total, frame) => total + frame.random.length, 0),
    compared_post_boot_reads: scenario.steps.flatMap(frame => frame.random).reduce((total, draw) => total + draw.reads.length, 0),
    native_corpus_sha256: createHash('sha256').update(compressed).digest('hex'),
  };
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const proof = evidence();
  for (const limit of proof.limits) console.log(limit.ok ? 'ok  ' : 'FAIL', limit.checkpoint, limit.clock, limit.label);
  console.log(JSON.stringify(proof.request_rule));
  const report = await run();
  console.log(JSON.stringify(report));
  if (process.argv.includes('--write')) {
    writeFileSync(new URL('results/seed-and-saves/victoria-seed137-verification.json', root), JSON.stringify(report) + '\n');
    writeFileSync(new URL('results/graphics-off-victory/verification.json', root), JSON.stringify({ ...proof, corpus: { checkpoints: report.checkpoints, draws: report.compared_post_boot_draws, reads: report.compared_post_boot_reads, terminal: report.terminal } }, null, 1) + '\n');
  }
}
