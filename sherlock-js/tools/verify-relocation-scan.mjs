// JS twin of the visible-departure scan evidence (seed 137, graphics off).
// 1. The original evidence (tools/probe-relocation-scan.py): for every "<Qualifier Name> goes <dir>."
//    the surname's final glyph enters C388 at 5D38 and the verb's final glyph at 5D3A. The JS
//    derivation RandomDisplay.savedGlyphFrame (glyph, column, frame) must give the original cells
//    5D2C..5D35 both after the verb and at the end of the sentence; the direction and the period
//    must not write below 5D36; the later reads must name the departure as their last writer.
// 2. The strict comparison of the Thursday native corpus through its last checkpoint.
// `--write` stores results/relocation-scan/verification.json.
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { compareNaturalHistory } from '../test/helpers/compare-natural-history.mjs';
import { RandomDisplay } from '../src/random-display.mjs';

const root = new URL('../', import.meta.url);
const hex = value => value.toString(16).toUpperCase().padStart(4, '0');
const CELLS = 0x5D2C, OWNED = 0x5D36 - 0x5D2C;

function predicted(data, name, column) {
  const display = new RandomDisplay(data, { display: { scratch: {} } });
  // Surname frame first, then the verb frame that partly overwrites it.
  display.savedGlyphFrame(name.at(-1), column - 5, 0x5D38, { to: 0x5D2D });
  display.savedGlyphFrame('s', column, 0x5D3A, { to: 0x5D35 });
  return Array.from({ length: OWNED }, (_, i) => display.state.scratch[CELLS + i] ?? null);
}

export async function evidence() {
  const data = JSON.parse(await readFile(new URL('data/game.json', root)));
  const raw = await readFile(new URL('results/relocation-scan/evidence.json.gz', root));
  const e = JSON.parse(gunzipSync(raw));
  // The probe's pattern keeps only the last two words; the announcement line names the mover in full.
  const departures = e.natural.departures.map(d => {
    const glyphs = e.natural.departure_glyphs[String(d.step)];
    const text = glyphs.map(g => g.c).join('');
    const line = d.message.split('\n').map(l => l.trim()).find(l => l.endsWith(d.sentence));
    const name = line.slice(0, line.indexOf(' goes ')), sentence = line;
    const start = text.indexOf(sentence);
    const noun = start + name.length - 1, verb = start + name.length + 4, end = start + sentence.length;
    // Column of a glyph: C388 is not called for CR, so a row starts at the last video byte 5020.
    let rowStart = verb; while (glyphs[rowStart].hl !== 0x5020) rowStart--;
    const column = verb - rowStart;
    // RandomDisplay's departure frames apply only to a two-word name (TextEngine.directionalMovement).
    const inScope = name.split(' ').length === 2;
    const afterVerb = glyphs[verb + 1].cells.slice(0, OWNED);
    const afterSentence = (glyphs[end] && glyphs[end].step === glyphs[start].step ? glyphs[end].cells : null)?.slice(0, OWNED) ?? null;
    const expected = inScope ? predicted(data, name, column) : null;
    const tail = glyphs.slice(verb + 2, end + 1).map(g => g.gap);
    return {
      tick: d.tick, clock: d.clock, kind: d.kind, input: d.input, sentence, js_scope: inScope, verb_column: column,
      noun_frame: hex(glyphs[noun].sp), verb_frame: hex(glyphs[verb].sp),
      tail_lowest: tail.length ? hex(Math.min(...tail)) : null,
      expected, after_verb: afterVerb, after_sentence: afterSentence,
      matches: inScope ? JSON.stringify(afterVerb) === JSON.stringify(expected) &&
        (afterSentence === null || JSON.stringify(afterSentence) === JSON.stringify(expected)) : null,
    };
  });
  const finalTick = Math.max(...departures.map(d => d.tick));
  const reads = e.natural.draws.filter(d => d.tick > finalTick).flatMap(d => d.reads
    .filter(r => r.at >= '5D2C' && r.at <= '5D35')
    .map(r => ({ tick: d.tick, actor: d.actor, at: r.at, value: r.value, writer_tick: r.writer?.tick ?? null, writer_pc: r.writer?.pc ?? null })));
  const controls = e.controls.map(c => ({ step: c.step, input: c.input, counter: c.counter, cells: c.after.slice(0, OWNED) }));
  return { route_sha256: e.route_sha256, payload_sha256: e.payload_sha256, final_clock: e.natural.final_clock.label,
    glyphs: e.natural.glyph_count, departures, reads, controls };
}

export async function run() {
  const data = JSON.parse(await readFile(new URL('data/game.json', root)));
  const compressed = await readFile(new URL('results/seed-and-saves/brown-thursday-native.json.gz', root));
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
    terminal: agreed.at(-1)?.ending ?? null,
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
  if (process.argv.includes('--write')) await writeFile(new URL('results/relocation-scan/verification.json', root), text);
  console.log(JSON.stringify({ ...report, evidence: { ...report.evidence, controls: report.evidence.controls.length } }, null, 1));
}
