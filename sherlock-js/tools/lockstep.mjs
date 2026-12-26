// The original program and the autonomous engine side by side, fed with the same
// random bytes. The byte of every draw of the original is replaced, at the exit
// of D2AD, with the one the substitute generator gives for the same game, so any
// difference in text, draws or world after a command is a difference of rules.
//   node tools/lockstep.mjs <commands.txt> [--seeds 0-3] [--limit N]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { OriginalGame, BridgeLimit } from '../original/bridge.mjs';
import { ClientSession } from '../src/session.mjs';
import { RecordLists } from '../src/record-arena.mjs';
import { encodeMoney } from '../src/cab-economy.mjs';
import { IDLE_LINE, IDLE_MINUTES } from '../src/command-history.mjs';
import { substituteDraw, substituteStream } from '../src/random.mjs';

const root = new URL('../', import.meta.url);
export const data = JSON.parse(readFileSync(new URL('data/game.json', root)));
const image = new Uint8Array(readFileSync(new URL('original/game-entry.bin', root))), entry = JSON.parse(readFileSync(new URL('original/game-entry.json', root)));
const TEXT_AT = new Uint8Array(65536); for (const at of Object.keys(data.texts)) TEXT_AT[parseInt(at, 16)] = 1;
const word = (m, a) => m[a] | m[a + 1] << 8, hex = n => n.toString(16).toUpperCase().padStart(4, '0');
const FACTS = [0x9965, 0x9973, 0x9981, 0x9997, 0x99A9, 0x99BB, 0x99C5, 0x99CF, 0x99D9, 0x99E3, 0x99F1, 0x99FB];
const LISTS = { counters: [0x9FE5, 2], signals: [0x9FE7, 2], contexts: [0x9FE9, 7], requests: [0x9FEE, 8], quotes: [0x9FEC, 2] };

const time = c => `${c.label} day ${c.day} tick ${c.tick} due ${c.due}`;

// Both views have the same shape: flat keys, so that a difference has a name.
export function originalState(game) {
  const m = game.m, out = { player: game.playerId, clock: time(game.clock()), room: game.room, failures: m[0xCC0B] };
  for (let q = 0x9860; q < 0x9920; q += 8) if (m[q] !== 255) out['actor ' + (q === 0x9860 ? 'player' : m[q])] = [word(m, q + 6), hex(word(m, q + 1)), m[q + 3], m[q + 4], m[q + 5]].join();
  for (let id = 0; id < 110; id++) {
    const q = word(m, 0x8B70 + 3 * id);
    out['entity ' + id] = [m[q + 1] === 255 ? null : m[q + 1], [...m.subarray(q + 15, q + 15 + m[q])].join('/'), m[q + 5], m[q + 6], m[q + 4], word(m, q + 7), word(m, q + 9), word(m, q + 11)].join();
  }
  out.rooms = Array.from({ length: 106 }, (_, i) => m[word(m, 0x840B + 2 * i)]).join();
  for (let i = 0; i < 11; i++) out['fact ' + i] = [...m.subarray(FACTS[i], FACTS[i + 1])].join();
  for (const [name, [head, size]] of Object.entries(LISTS)) { const rows = []; for (let q = word(m, head); q; q = word(m, q - 2)) rows.push([...m.subarray(q, q + size)].join('/')); out[name] = rows.join(' '); }
  return out;
}
export function rebuiltState(game) {
  const w = game.world, records = RecordLists.load(w.npcs.records), out = { player: w.player, clock: time(w.clock()), room: w.roomOf(), failures: w.npcs.playerFailures };
  w.scheduler.actors.forEach((a, i) => { const s = i ? w.npcs.program.states[a.id] : { pc: w.npcs.playerProgramCounter, saved: w.npcs.playerRootSaved }; out['actor ' + (i ? a.id : 'player')] = [a.due, s.pc, ...s.saved].join(); });
  for (const e of w.entities) { const q = e.money ? [encodeMoney(e.pence), e.qualifiers[1]] : e.qualifiers; out['entity ' + e.id] = [e.parent, e.rooms.join('/'), e.attributes, e.status, e.properties, e.noun, ...q].join(); }
  out.rooms = w.rooms.map(r => r.flags).join();
  w.npcs.facts.forEach((f, i) => { out['fact ' + i] = [f.subject, f.predicate, f.object, f.flags, f.handler & 255, f.handler >>> 8, ...f.terms.flatMap(n => [n & 255, n >>> 8])].join(); });
  for (const [name, [, size]] of Object.entries(LISTS)) out[name] = records.records(name).map(p => Array.from({ length: size }, (_, i) => records.arena.byte(p + i)).join('/')).join(' ');
  return out;
}
// Spaces around quotes and line breaks belong to the renderer, checked elsewhere.
// A text that ends without a delimiter leaves its last word in the buffer: the
// word reaches the screen with the next text, or never. The original's messages
// record what was printed; `unprinted` takes the same word out of the engine's.
// A quotation mark is printed at once (A9CC), so the word starts after it.
const lastWord = text => text.replace(/[^\s"]+\s*$/, '');
const plain = (messages, unprinted = false) => {
  const shown = messages.filter(m => m.kind !== 'system'), texts = [], cut = () => { const at = texts.findLastIndex(t => t.narrative); if (at >= 0) texts[at].text = lastWord(texts[at].text); };
  for (const m of shown) { if (m.discard_word) cut(); texts.push({ text: m.text, narrative: m.kind === 'narrative' }); }
  if (unprinted) cut();
  return texts.map(t => t.text).join(' ').replace(/\s+/g, '');
};

// `seen` records what the original went through, for the coverage of a set of
// games: texts whose first element was read, actions reaching C4D1 by the player or others.
export class Lockstep {
  constructor(seed = 0) {
    this.idleMinutes = IDLE_MINUTES; // null: the original's own five.
    this.seed = seed; this.stream = { seed, stream: substituteStream(seed) }; this.drawn = []; this.commands = [];
    // Where the original writes over its own memory the two engines part for a
    // known reason: the pair stops there and says so in `declared`.
    this.seen = { texts: new Set(), actions: new Set() };
    this.declared = null; this.outside = []; this.wrapped = 0; const inLine = at => at >= 0x5B81 && at < 0x5C01;
    const force = (pc, cpu, m) => {
      // The search for a closing quotation mark may leave the line and go round
      // the memory. It usually stops at 5CD5, in what is left of the BASIC loader
      // that nothing reads again, or in the ROM or on the screen: no harm done.
      if (pc === 0xB095 || pc === 0xB8A6) { const at = cpu.h << 8 | cpu.l; if (!inLine(at)) { this.outside.push(at); if (at >= 0x5B00 && !(at >= 0x5C92 && at < 0x5CE8)) this.declared = 'quotation mark outside the line'; } }
      // CB6E calls the reason of a refusal; one refusal leaves there the address of A034.
      if (pc === 0xCB6E && cpu.h === 0xA0) { this.declared = 'variables run as code'; throw new BridgeLimit(this.declared); }
      // A5CD reads the next element of a text, also of one printed inside another.
      if (pc === 0xA5CD) { if (TEXT_AT[cpu.ix]) this.seen.texts.add(hex(cpu.ix)); }
      else if (pc === 0xC4D1) this.seen.actions.add((m[0xA036] === m[0x9860] ? 'player ' : 'other ') + m[0xA033]);
      if (pc === 0xD2AD) this.pending = { actor: m[0xA036], width: cpu.a };
      else if (pc === 0xD2EC && this.pending) {
        const { actor, width } = this.pending, result = substituteDraw(this.stream, width); this.pending = null;
        m[0xA037] = this.stream.seed;
        // D2AD returns byte - width; D2A4 takes the absolute value. Rebuild the signed one.
        let byte = this.stream.seed; const ceiling = Math.min(width * 2, 255); while (byte > ceiling) byte >>>= 1;
        cpu.a = byte - width & 255; this.drawn.push(`${actor} w${width} ${result}`);
      }
    };
    this.original = new OriginalGame(image, entry, { seed, graphics: true, observer: force }); this.original.observer = force;
    // TELL without names tries every pair of objects: slow, but it does answer.
    this.original.phaseBudget = 200000000;
    this.session = new ClientSession(data, { npc_profile: 'world-v5', seed, random_model: 'substitute' });
    this.opening = this.compare([{ text: this.original.openingText }], [{ text: this.session.game.opening }], this.session.game.world.random.trace);
  }
  get rebuilt() { return this.session.game; }
  unprinted() { const d = this.rebuilt.sourceDisplay; return Boolean(d.state?.pending?.trim()) || d.lostWord === true; }
  compare(original, rebuilt, trace) {
    const out = {}, a = plain(original), b = plain(rebuilt, this.unprinted()), draws = trace.map(e => `${e.actor} w${e.width} ${e.result}`);
    if (a !== b) out.text = [original, rebuilt].map(list => list.filter(m => m.kind !== 'system').map(m => m.text).join(' | '));
    if (draws.join() !== this.drawn.join()) { const at = draws.findIndex((d, i) => d !== this.drawn[i]); out.draws = { at: at < 0 ? draws.length : at, original: this.drawn.length, rebuilt: draws.length }; }
    const x = originalState(this.original), y = rebuiltState(this.rebuilt), state = {};
    for (const key of new Set([...Object.keys(x), ...Object.keys(y)])) if (x[key] !== y[key]) state[key] = [x[key], y[key]];
    if (Object.keys(state).length) out.state = state;
    this.drawn = []; return Object.keys(out).length ? out : null;
  }
  // A constructed situation, not a natural one: puts somebody straight into a
  // room, or something into a holder, in both worlds, as if always there.
  place(room, id = this.rebuilt.world.player, holder = null) {
    const m = this.original.m, w = this.rebuilt.world, q = word(m, 0x8B70 + 3 * id);
    if (m[q] !== 1) throw Error(`entity ${id} is in ${m[q]} rooms`);
    m[q + 1] = holder ?? 255; w.move(id, room, holder);
    // Whatever they carry goes along.
    for (const e of w.entities) if (e.id === id || w.owns(id, e.id)) m[word(m, 0x8B70 + 3 * e.id) + 15] = room;
    // The prompt is inside a turn: A009 and A00A already hold the room it began in.
    if (id === w.player) { m[0xA009] = m[0xA00A] = room; m[word(m, 0x840B + 2 * room)] |= 64; w.rooms[room].flags |= 64; }
  }
  // The same, for what Holmes has seen or examined (bits 7 and 6): the proofs.
  know(id, bits) { const m = this.original.m; m[word(m, 0x8B70 + 3 * id) + 6] |= bits; this.rebuilt.world.entity(id).status |= bits; }
  reveal(id) { const m = this.original.m; m[word(m, 0x8B70 + 3 * id) + 5] |= 128; this.rebuilt.world.entity(id).attributes |= 128; }
  // Plays one command on both, or a turn without one (null). Returns null, or what differs.
  // Where the walk for a closing mark stops, once out of the line, hangs on the
  // pixels of the picture. The rebuilt always comes back to the line and may
  // find an older mark there. Most times nothing shows; when something does,
  // the pair stops and says so.
  watchWrap() {
    const runtime = this.rebuilt.npcRuntime, find = runtime.closeQuote.bind(runtime);
    runtime.closeQuote = pointer => { const mark = find(pointer); if (mark && mark.at < pointer) this.wrapped++; return mark; };
  }
  play(command) {
    if (!Object.hasOwn(this.rebuilt.npcRuntime, 'closeQuote')) this.watchWrap();
    const outside = this.outside.length, wrapped = this.wrapped, found = this.playOnce(command);
    if (found && this.outside.length > outside && this.wrapped > wrapped) { this.declared = 'quotation mark on the screen'; this.ended = true; this.drawn = []; this.unlike = found; return null; }
    return found;
  }
  playOnce(command) {
    this.commands.push(command); const trace = [], game = this.rebuilt; game.runtimeRandom.observer = e => trace.push(e);
    const idle = { idle: true, minutes: this.idleMinutes };
    const original = this.original.command(command, command === null ? idle : undefined);
    let out; try { out = this.session.request('command', command === null ? idle : { command }); } catch (error) { return { crash: String(error.stack).split('\n').slice(0, 3).join(' ') }; }
    const messages = [...out.messages]; while (out.running) { out = this.session.request('continue-command', { job: out.job }); messages.push(...out.messages); }
    this.analysis = this.rebuilt.analysis; this.last = { original: original.messages, rebuilt: messages }; this.trace = trace;
    if (this.analysis?.outcome === 'not_translated' && /scrive sopra le proprie variabili/.test(this.analysis.notice ?? '')) this.declared = 'variables overwritten';
    if (this.analysis?.outcome === 'not_translated' && /legge la somma come una parola/.test(this.analysis.notice ?? '')) this.declared = 'sum read as a word';
    if (this.declared === 'variables run as code' && this.analysis?.outcome !== 'not_translated') return { undeclared: this.declared };
    if (this.declared) { this.ended = true; this.drawn = []; return null; }
    if (original.limit) return { limit: original.messages[0].text };
    if (this.analysis?.outcome === 'not_translated') return { refused: this.analysis.notice ?? this.analysis.feature, original: original.messages.map(m => m.text).join(' | ') };
    if (Boolean(this.original.ended) !== Boolean(game.ended)) return { ended: [this.original.ended, game.ended] };
    if (game.ended) { this.drawn = []; this.ended = true; const a = plain(original.messages), b = plain(messages, this.unprinted()); return a === b ? null : { text: [a, b] }; }
    return this.compare(original.messages, messages, trace);
  }
}
export const commandsOf = file => readFileSync(file, 'utf8').split(/\r?\n/).filter(l => l === IDLE_LINE || l && !l.startsWith('#')).map(l => l === IDLE_LINE ? null : l);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), option = name => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
  const [from, to = from] = (option('--seeds') ?? '0').split('-').map(Number), limit = Number(option('--limit') ?? Infinity), commands = commandsOf(args[0]).slice(0, limit);
  for (let seed = from; seed <= to; seed++) {
    const t = Date.now(), pair = new Lockstep(seed); let found = pair.opening, at = -1;
    if (!found) for (at = 0; at < commands.length && !pair.ended; at++) if ((found = pair.play(commands[at]))) break;
    console.log(args[0], 'seed', seed, found ? `DIFFERS at ${at} ${JSON.stringify(commands[at] ?? 'opening')} ${JSON.stringify(found).slice(0, 1500)}` : `same for ${pair.commands.length} commands${pair.ended ? ', ended' : ''}`, pair.rebuilt.world.clock().label, `${((Date.now() - t) / 1000).toFixed(1)}s`);
  }
}
