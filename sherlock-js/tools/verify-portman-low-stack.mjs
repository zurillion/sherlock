// JS twin of the Portman Street low-stack evidence (seed 137, graphics off).
// 1. The original evidence (tools/probe-portman-low-stack.py): every natural glyph entered
//    with SP=5D24 leaves scan BC (shift,1) at 5D1A/1B and its video HL at 5D1C/1D; the
//    45 controlled N commands with A019=0..14; the natural brief room sentences.
// 2. The strict comparison of the prolonged native corpus: every checkpoint before the next
//    limit must agree, and the next checkpoint must stop on the documented unknown input.
// `--write` stores results/portman-low-stack/verification.json.
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { compareNaturalHistory } from '../test/helpers/compare-natural-history.mjs';

const root = new URL('../', import.meta.url);
const hex = value => value.toString(16).toUpperCase().padStart(4, '0');

export async function evidence() {
  const raw = await readFile(new URL('results/portman-low-stack/evidence.json.gz', root));
  const data = JSON.parse(gunzipSync(raw));
  let frameChecked = 0, frameMismatches = 0;
  for (const record of data.natural.records) for (const glyph of record.frame24) {
    const expected = [glyph.bc & 255, 1, glyph.hl & 255, glyph.hl >>> 8];
    frameChecked++;
    if (JSON.stringify(glyph.cells.slice(2, 6)) !== JSON.stringify(expected)) frameMismatches++;
  }
  // Natural brief revisits: "You go X." then the bare "You are in/at/on ROOM." sentence.
  const brief = [];
  for (const record of data.natural.records) {
    const text = record.glyphs.map(g => g[0]).join('');
    const go = text.indexOf('You go '); if (go < 0) continue;
    const scene = text.indexOf('You ', go + 3), match = /\.( +)([A-Z])/.exec(text.slice(scene));
    if (!match) continue;
    const end = scene + match.index + match[0].length - 1, sentence = text.slice(scene, end).replace(/\s+/g, ' ').trim();
    const follower = text.slice(end, end + 14).replace(/\s+/g, ' ');
    if (!/^Watson enters/.test(follower)) continue;
    const lowest = Math.min(...record.glyphs.slice(go + 1, end + 1).map(g => g[5]));
    brief.push({ tick: record.tick, counter: record.counter, sentence, lowest: hex(lowest) });
  }
  const controls = data.controls.map(c => ({
    prompt: c.prompt, counter: c.counter, lowest: hex(c.lowest),
    low_cells_unchanged: JSON.stringify(c.before.slice(10, 26)) === JSON.stringify(c.after.slice(10, 26)),
    after_1A_1D: c.after.slice(10, 14),
  }));
  const read = data.natural.draws.find(d => d.reads.some(r => r.at === '5D1A'));
  return { route_sha256: data.route_sha256, frame24: { checked: frameChecked, mismatches: frameMismatches }, brief, controls,
    first_5d1a_read: read && { tick: read.tick, actor: read.actor, reads: read.reads } };
}

export async function run() {
  const data = JSON.parse(await readFile(new URL('data/game.json', root)));
  const compressed = await readFile(new URL('results/seed-and-saves/brown-prolonged-native.json.gz', root));
  const scenario = JSON.parse(gunzipSync(compressed)).cases[0];
  let last = -1, stop = null, session = null;
  try {
    await compareNaturalHistory(data, scenario, { onSession: s => { session = s; }, onCheckpoint: index => { last = index; } });
  } catch (error) { stop = String(error.message).split('\n')[0]; }
  const agreed = scenario.steps.slice(0, last + 1);
  const draws = agreed.flatMap(step => step.random);
  return {
    seed: scenario.seed,
    native_corpus_sha256: createHash('sha256').update(compressed).digest('hex'),
    checkpoints: scenario.steps.length,
    agreed_checkpoints: last + 1,
    last_agreed_clock: agreed.at(-1)?.after.clock,
    compared_post_boot_draws: draws.length,
    compared_post_boot_reads: draws.reduce((total, draw) => total + draw.reads.length, 0),
    next_limit: stop && { index: last + 1, clock: scenario.steps[last + 1]?.after.clock.label, message: stop,
      js_clock: session?.game.world.clock().label },
    evidence: await evidence(),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = await run();
  const text = JSON.stringify(report, null, 1) + '\n';
  if (process.argv.includes('--write')) await writeFile(new URL('results/portman-low-stack/verification.json', root), text);
  console.log(JSON.stringify({ ...report, evidence: { ...report.evidence, brief: report.evidence.brief.length, controls: report.evidence.controls.length } }, null, 1));
}
