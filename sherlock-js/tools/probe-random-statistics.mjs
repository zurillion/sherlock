// Statistics of the original random generator, measured on the original
// program run by the JavaScript Z80 bridge. For every draw at D2AD it
// records which of the ten call sites asked, with which width, the mixed
// byte, how many attempts it took and the result; only counts are kept.
// With --cases it also writes, for every decision, the distinct draws: two
// draws that start from the same state byte, read the same two addresses and
// mix to the same byte in the same number of attempts are one case, however
// many games repeat it.
//   node tools/probe-random-statistics.mjs --corpus results/x.txt --seeds 0-127 [--graphics off] [--start original] [--opening] [--lead N] --out part.json [--cases cases.json]
import { readFileSync, writeFileSync } from 'node:fs';
import { OriginalGame } from '../original/bridge.mjs';

const root = new URL('../', import.meta.url), arg = name => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1]; };
const image = new Uint8Array(readFileSync(new URL('original/game-entry.bin', root))), entry = JSON.parse(readFileSync(new URL('original/game-entry.json', root)));
const word = (m, a) => m[a] | m[a + 1] << 8, hex = n => n.toString(16).toUpperCase().padStart(4, '0');
// The return addresses that identify the caller: D2AD is only called from the
// absolute-value wrapper D2A4, and D2A4 from four sites and from the percent
// wrapper D29D, which six more sites call.
const SITES = { 0x9D0B: '9D08', 0x9F06: '9F03', 0xA6DF: 'A6DC', 0xE555: 'E552', 0xBA95: 'BA92', 0xBAA0: 'BA9D', 0xBB20: 'BB1D', 0xE689: 'E686', 0xE698: 'E695', 0xF19D: 'F19A' };
const region = a => a < 0x4000 ? 'rom' : a < 0x5800 ? 'bitmap' : a < 0x5B00 ? 'attributes' : a < 0x5CCB ? 'system' : a < 0x5D80 ? 'stack' : a < 0x840B ? 'program-low' : a < 0xA01F ? 'saved-world' : 'program-high';

export function measure(commands, { seed, graphics = true, startMode = 'free', opening = false, cases = null }) {
  const count = {}, bump = (table, key, n = 1) => { const t = count[table] ??= {}; t[key] = (t[key] || 0) + n; };
  let pending = null, previous = null;
  const observer = (pc, cpu, m) => {
    if (pc < 0xD2AD || pc > 0xD2EC) return;
    if (pc === 0xD2AD) {
      const sp = cpu.sp; if (word(m, sp) !== 0xD2A7) throw Error('D2AD called from ' + hex(word(m, sp)));
      let back = word(m, sp + 2); if (back === 0xD2A2) back = word(m, sp + 4);
      const site = SITES[back]; if (!site) throw Error('Unknown call site, returning to ' + hex(back));
      let detail = '';
      if (site === 'A6DC') detail = hex(cpu.ix);                      // the choice operand in the text stream
      else if (site === 'E552') detail = `base ${m[0xA034]}`;          // result is added to A034
      else if (site === 'F19A') detail = `threshold ${m[0xA034]}`;     // percent compared with A034
      // 9FD9 holds the address of the NPC program instruction being executed.
      const rule = site === 'E552' || site === 'F19A' ? hex(word(m, 0x9FD9)) : null;
      pending = { site, width: cpu.a, offset: cpu.de, actor: m[0xA036], detail, rule, threshold: m[0xA034], attempts: 0, before: m[0xA037] };
    } else if (!pending) return;
    else if (pc === 0xD2CB) { pending.attempts++; pending.first = cpu.ix; }
    else if (pc === 0xD2D0) pending.second = cpu.ix + 1 & 65535;
    else if (pc === 0xD2EC) {
      const p = pending, mixed = m[0xA037], result = cpu.a < 128 ? cpu.a : cpu.a - 256, key = `${p.site} w${p.width}`;
      bump('draws', 'total'); bump('site', key); bump('byte', mixed); bump('byte:' + p.site, mixed);
      bump('result:' + key, result); bump('attempts', p.attempts); bump('attempts:' + p.site, p.attempts);
      bump('offset:' + p.site, hex(p.offset)); bump('actor:' + p.site, p.actor);
      bump('first-read', region(p.first)); bump('second-read', region(p.second));
      if (p.detail) bump(`detail:${key}:${p.detail}`, Math.abs(result));
      if (p.site === 'F19A') { bump('rule:F19A:' + p.rule, Math.abs(result) + 1 <= p.threshold ? 'pass' : 'fail'); bump('rule-threshold:' + p.rule, p.threshold); bump('rule-actor:' + p.rule, p.actor); }
      if (p.site === 'E552') { bump('rule:E552:' + p.rule, `${p.threshold}+${Math.abs(result)}`); bump('rule-actor:' + p.rule, p.actor); }
      // Dependence between consecutive draws, in sixteenths of the byte range.
      if (previous !== null) { bump('pair', (previous >> 4) + ',' + (mixed >> 4)); bump('delta', mixed - previous & 255); }
      if (cases) {
        // 53 bits: state byte, the two addresses of the last attempt, attempts (at most 31), mixed byte.
        const decision = `${key}|${p.rule ?? p.detail}${p.site === 'F19A' ? '|' + p.threshold : ''}`, id = (((p.before * 65536 + p.first) * 65536 + p.second) * 32 + Math.min(p.attempts, 31)) * 256 + mixed;
        let table = cases.get(decision); if (!table) cases.set(decision, table = new Map()); table.set(id, (table.get(id) || 0) + 1);
      }
      previous = mixed; pending = null;
    }
  };
  // With `opening` the draws of the start-up turn, before the first command, are counted too.
  const game = new OriginalGame(image, entry, { seed, graphics, startMode, observer: opening ? observer : null }); game.observer = observer;
  let done = 0;
  for (const command of commands) { game.command(command); done++; if (game.ended) break; }
  return { seed, graphics, commands: done, ending: game.ended ? game.ended.entry ?? true : null, clock: game.clock().label, instructions: game.instructions, count };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const corpus = arg('corpus'), [from, to = from] = (arg('seeds') || '0').split('-').map(Number), graphics = arg('graphics') !== 'off', startMode = arg('start') || 'free', lead = Number(arg('lead') || 0), opening = process.argv.includes('--opening');
  // --lead N puts N LOOK commands in front: the same route with every later draw shifted.
  const commands = [...Array(lead).fill('LOOK'), ...readFileSync(new URL(corpus, root), 'utf8').split('\n').filter(line => line && !line.startsWith('#'))];
  const runs = [], cases = arg('cases') ? new Map() : null;
  for (let seed = from; seed <= to; seed++) { const t = Date.now(), run = measure(commands, { seed, graphics, startMode, opening, cases }); run.seconds = (Date.now() - t) / 1000; runs.push(run); console.error(corpus, seed, run.commands, run.clock, run.count.draws?.total, run.seconds); }
  const report = { corpus: corpus + (startMode === 'free' ? '' : ' (original start)') + (opening ? ' (with the opening turn)' : '') + (lead ? ` (lead ${lead})` : ''), graphics, runs }; if (cases) writeFileSync(arg('cases'), JSON.stringify({ format: 'sherlock-random-cases-part-v1', corpus: report.corpus, graphics, seeds: [from, to], cases: Object.fromEntries([...cases].map(([d, t]) => [d, [...t].flat()])) }));
  if (arg('out')) writeFileSync(arg('out'), JSON.stringify(report)); else console.log(JSON.stringify(report).slice(0, 2000));
}
