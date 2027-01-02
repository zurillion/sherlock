// The original Sherlock program driven through the same deterministic bridge
// as the offline oracle (sherlock-analisi/locazioni/native_world.py): keys are
// supplied at the editor's key routine, MORE is acknowledged at once, the idle
// poll never fires by itself and no interrupt is delivered. Only this protocol
// is reproduced here; a real keyboard and real time belong to a separate mode.
// Beyond the oracle, SAVE and LOAD work: the ROM tape routines are replaced by
// blocks of a TAP file, in the same format the game writes on a real cassette.
import { Z80 } from './z80.mjs';
import { SA_BYTES, LD_BYTES, tapBlocks, tapBytes, isSherlockSave, saveBlock, loadBlock } from './tape.mjs';
export { tapBlocks, tapBytes };

const word = (m, a) => m[a] | m[a + 1] << 8;
const put = (m, a, v) => { m[a] = v & 255; m[a + 1] = v >> 8 & 255; };
const hex4 = v => v.toString(16).toUpperCase().padStart(4, '0');
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const CPU_FIELDS = ['a', 'f', 'b', 'c', 'd', 'e', 'h', 'l', 'a2', 'f2', 'b2', 'c2', 'd2', 'e2', 'h2', 'l2', 'ix', 'iy', 'sp', 'pc', 'i', 'r', 'wz', 'iff1', 'iff2', 'im', 'halted', 'eiDelay', 't'];
const saveCpu = cpu => CPU_FIELDS.map(k => cpu[k]);
const loadCpu = (cpu, state) => CPU_FIELDS.forEach((k, i) => { cpu[k] = state[i]; });
// Printer and the ROM entry points the bridge does not serve.
const STOP = new Uint8Array(65536);
for (const pc of [0xB09D, 0xB002, 0xB00E]) STOP[pc] = 1;

export class BridgeLimit extends Error {}

// The presentation taps of native_screen.py: word packets before wrapping.
class ScreenStream {
  constructor() { this.events = []; }
  observe(pc, cpu, m) {
    if (pc === 0xD71A || pc === 0xA29C) this.events.push({ op: 'counter', value: cpu.a, source: hex4(pc) });
    else if (pc === 0xC129) this.events.push({ op: 'narrow' });
    else if (pc === 0xC142) { if (word(m, cpu.sp) !== 0xC314) this.events.push({ op: 'wide' }); }
    else if (pc === 0xA277) { if (!m[0xA027] && m[0x5C3C]) this.events.push({ op: 'picture', room: cpu.a }); }
    else if (pc === 0xA9DF && !m[0xA027] && m[0x5C3C]) {
      const end = cpu.hl; if (end < 0x5C0B || end > 0x5C8A) throw Error('Invalid original word buffer');
      let text = ''; for (let a = 0x5C0B; a < end; a++) text += m[a] === 96 ? '£' : String.fromCharCode(m[a]);
      this.events.push({ op: 'word', text, delimiter: String.fromCharCode(cpu.a), capitalize: Boolean(m[0xA026]), force: Boolean(m[0xA851]) });
    }
  }
  drain() { const events = this.events; this.events = []; return events; }
}
const SCREEN = new Uint8Array(65536);
for (const pc of [0xD71A, 0xA29C, 0xC129, 0xC142, 0xA277, 0xA9DF]) SCREEN[pc] = 1;
const tidy = text => text.replaceAll('\b', '').replace(/[ \t]+/g, ' ').trim();

export class OriginalGame {
  // image: the 65536 bytes of original/game-entry.bin; entry: original/game-entry.json.
  constructor(image, entry, { seed = null, graphics = true, startMode = 'free', nativeGraphics = false, activeNpcs = null, observer = null } = {}) {
    if (seed !== null && (!Number.isInteger(seed) || seed < 0 || seed > 255)) throw Error('Seed must be an integer from 0 to 255.');
    if (image.length !== 65536) throw Error('The entry image must hold 65536 bytes.');
    if (startMode !== 'free' && startMode !== 'original') throw Error('Unknown startup mode.');
    this.m = new Uint8Array(image); this.seed = seed; this.startMode = startMode; this.nativeGraphics = nativeGraphics;
    this.activeNpcs = activeNpcs === null ? null : new Set(activeNpcs);
    const cpu = this.cpu = new Z80(this.m, { reference: true, frame: entry.frame_tstates }), r = entry.registers;
    Object.assign(cpu, { a: r.a, f: r.f, b: r.b, c: r.c, d: r.d, e: r.e, h: r.h, l: r.l, a2: r.a2, f2: r.f2, b2: r.b2, c2: r.c2, d2: r.d2, e2: r.e2, h2: r.h2, l2: r.l2,
      ix: r.ixh << 8 | r.ixl, iy: r.iyh << 8 | r.iyl, sp: r.sp, pc: r.pc, i: r.i, r: r.r, wz: r.memptr, iff1: r.iff, iff2: r.iff, im: r.im, halted: Boolean(r.halt), t: r.t });
    this.observer = observer; this.ended = null; this.interruptWait = false; this.phaseBudget = 9000000; this.instructions = 0;
    this.tapeIn = []; this.tapeOut = []; this.reseed = null; this.explored = new Set([8]); this.listed = [];
    this.boot(graphics);
    this.inputCpu = saveCpu(cpu); this.inputStack = this.m.slice(0x5D00, 0x5D80);
    if (startMode === 'free') {
      // The page starts before the snapshot's first paid LOOK: shift the global
      // tick and the actors' deadlines, and leave Holmes ready at 08:00.
      const m = this.m; put(m, 0x9FDD, 1);
      for (let row = 0x9860; row < 0x9920; row += 8) put(m, row + 6, Math.max(0, word(m, row + 6) - 1));
      m.set([0, 8, 0, 97], 0x9FDF); put(m, 0x9866, word(m, 0x9FDD));
    }
    if (!nativeGraphics) this.m[0xA011] = 0;
  }

  // From the entry point to the first prompt. The seed replaces the value that
  // LD A,R (A05F) is about to store in A037. The opening text and its word
  // packets are recorded from Holmes's first turn, as native_screen.py does.
  boot(graphics) {
    const { cpu, m } = this, screen = new ScreenStream(); let recording = false, text = '';
    for (let n = 0; n < 3000000; n++) {
      const pc = cpu.pc;
      if (pc === 0xA536) { this.openingScreen = screen.drain(); this.openingText = tidy(text); return; }
      if (pc === 0xC415) { cpu.a = (graphics && word(m, cpu.sp) === 0xA051 ? 'Y' : 'N').charCodeAt(0); cpu.pc = 0xC41E; }
      if (pc === 0xA061 && this.seed !== null) cpu.a = this.seed;
      if (pc === 0xCC9E && m[0xA036] === 0 && cpu.ix === 0x9921) recording = true;
      if (recording) {
        if (SCREEN[pc]) screen.observe(pc, cpu, m);
        if (pc === 0xAA28) { if (cpu.a === 32 && !m[0xA027] && m[0x5C3C]) text += ' '; }
        else if (pc === 0xAA6E && !m[0xA027] && m[0x5C3C]) { const c = cpu.a; text += c === 13 ? (word(m, cpu.sp) === 0xA9F4 ? ' ' : '\n') : c >= 32 ? (c === 96 ? '£' : String.fromCharCode(c)) : ''; }
      }
      if (this.observer) this.observer(pc, cpu, m);   // only when given to the constructor: the opening turn
      cpu.step(); this.instructions++;
    }
    throw Error('The original opening did not reach the first prompt.');
  }

  get playerId() { return this.m[0x9860]; }
  record(id) { return word(this.m, 0x8B70 + 3 * id); }
  get room() { return this.m[this.record(this.playerId) + 15]; }
  clock() {
    const m = this.m, minute = m[0x9FDF], hour = m[0x9FE0], day = m[0x9FE1], period = m[0x9FE2] === 97 ? 'am' : 'pm';
    return { tick: word(m, 0x9FDD), due: word(m, 0x9866), minute, hour, day, period,
      label: `${DAYS[day % 7]} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}${period}` };
  }
  ret(a) { const { cpu, m } = this; cpu.a = a; cpu.f = 0; cpu.pc = word(m, cpu.sp); cpu.sp = cpu.sp + 2 & 65535; }
  step() { this.cpu.step(); this.instructions++; }

  // The game verifies what it has just written: the blocks go back in the queue.
  tapeSave() { const block = saveBlock(this.cpu, this.m); this.tapeOut.push(block); this.tapeIn.push(block); }
  tapeLoad() {
    if (loadBlock(this.cpu, this.m, this.tapeIn) === null) throw new BridgeLimit('Nessun nastro: usa «Carica partita» e scegli un file TAP salvato dal gioco.');
  }

  // Runs one typed line. Yields { complete: false } once per game minute and
  // finally { complete: true }. Pass true to next() to interrupt a WAIT.
  // A text of null is nobody at the keyboard: the editor counts its 3000
  // readings without a key (A536) and the game waits by itself (9948). The
  // bridge shortens the count to one reading; everything after is the game's,
  // unless `minutes` gives that wait another cost than its own five.
  *run(text, { resume = false, minutes = null } = {}) {
    let idle = text === null, cost = idle ? minutes : null; text = (text ?? '').replaceAll('£', '`');
    if ([...text].some(c => c.charCodeAt(0) < 32 || c.charCodeAt(0) > 126) || text.length > 70) throw new BridgeLimit('Input limit: 70 printable ASCII characters (or £).');
    if (this.ended && !resume) { yield { complete: true, messages: [], gameOver: this.ended }; return; }
    const { cpu, m } = this, backup = { memory: m.slice(), cpu: saveCpu(cpu), inputCpu: this.inputCpu, inputStack: this.inputStack, explored: new Set(this.explored) };
    this.interruptWait = false; this.tapeOut = [];
    // resume: continue from where an ending or QUIT stopped, at B0AC (at A0EB when
    // the records ran out of memory), which
    // asks for a saved game exactly as the cassette version does.
    if (!resume) { loadCpu(cpu, this.inputCpu); m.set(this.inputStack, 0x5D00); m[0xA027] = 1; }
    const line = text.trim().toUpperCase().replace(/\.$/, ''), loading = resume || line === 'LOAD';
    const keys = resume || idle ? [] : text.trim() === '@' && !m[0xA01B] ? [64] : [...text.toUpperCase()].map(c => c.charCodeAt(0)).concat(13);
    const screen = new ScreenStream(), actions = [], explored = this.explored;
    let messages = [], buffer = '', channel = null, editing = true, terminal = null, phase = 0, outcome = 'ok', scene = false, listed = [];
    const flush = () => {
      const value = tidy(buffer), display = screen.drain();
      // The command window needs the characters as sent: spaces, CRs, and no CR
      // after a question, whose prompt continues the same row.
      const lower = channel === 'error' ? { lower_text: buffer.replaceAll('\n', '\r') } : {};
      if (value || display.length || lower.lower_text) messages.push({ kind: channel ?? 'narrative', text: value, screen_events: display, ...lower });
      buffer = '';
    };
    const emit = (kind, c) => {
      if (channel !== kind) { flush(); channel = kind; }
      if (c === 13) buffer += '\n'; else if (c >= 32) buffer += c === 96 ? '£' : String.fromCharCode(c);
    };
    const done = extra => ({ complete: true, messages, actions, outcome, scene, listed, ...extra });
    try {
      for (;;) {
        if (++phase > this.phaseBudget) throw new BridgeLimit(`The original code made no clock or input progress (PC ${hex4(cpu.pc)}).`);
        const pc = cpu.pc;
        if (this.observer) this.observer(pc, cpu, m);
        if (pc >= 0x9E74) {
          if (pc === 0xB0A6) { if (!loading) terminal = { entry: 'B0A6', reason: 'quit' }; }
          else if (pc === 0x9E74) terminal = { entry: '9E74', reason: 'story', text_pointer: hex4(cpu.hl) };
          else if (pc === 0xC1D8) terminal = { entry: 'C1D8', reason: 'memory' };
          else if (pc === 0xB0AC || pc === 0xA0EB) { if (terminal) { flush(); this.ended = terminal; yield done({ gameOver: terminal }); return; } }
          else if (pc === 0xA074) {
            flush(); const batch = messages; messages = []; phase = 0;
            if ((yield { complete: false, messages: batch, clock: this.clock() }) === true) this.interruptWait = true;
          } else if (pc === 0xC41F && m[0x9863] === 50) {
            // A07F polls ENTER once per minute; the bridge supplies the answer.
            this.ret(this.interruptWait ? 0x8D : 0); this.interruptWait = false; continue;
          } else if (pc === 0xC41F && word(m, cpu.sp) === 0xA53D) { this.ret(0); continue; }
          else if (pc === 0xD6C4) editing = false;
          // A0B3 reads the cost of the turn; at 994A the row has gone past the WAIT.
          else if (pc === 0xA0B3 && cost !== null && m[0xA036] === m[0x9860] && word(m, 0x9861) === 0x994A) { put(m, 0xA01F, cost); cost = null; }
          else if (pc === 0xA536 && idle) { idle = false; put(m, 0xA03B, 1); }
          else if (pc === 0xA536) {
            if (!keys.length) {
              flush(); this.inputCpu = saveCpu(cpu); this.inputStack = m.slice(0x5D00, 0x5D80);
              if (scene) this.listed = listed;
              yield done({ clarification: m[0xA01B] !== 0, outcome: m[0xA01B] ? 'clarification' : outcome }); return;
            }
            this.ret(keys.shift()); continue;
          } else if (pc === 0xC415) {
            // After a tape LOAD the game asks again whether to draw pictures (A04E).
            const picturesQuestion = word(m, cpu.sp) === 0xA051;
            this.ret(picturesQuestion ? (this.nativeGraphics ? 89 : 78) : 32); continue;
          }
          else if (pc === 0xA061) { if (this.reseed !== null) cpu.a = this.reseed; this.seed = cpu.a; this.reseed = null; }
          else if (pc === 0xD6C1) editing = true;
          else if (pc === 0xD6CE) editing = false;
          else if (pc === 0xD6E5) outcome = 'lexical_error';
          else if (pc === 0xD791) { if (cpu.a === 1) outcome = 'syntax_error'; }
          else if (pc === 0xC1FD) { if (!editing) { const c = cpu.a; emit('error', c >= 97 && c <= 122 ? c - 32 : c); } }
          else if (pc === 0xAA28) { if (cpu.a === 32 && !editing && !m[0xA027] && m[0x5C3C]) emit('narrative', 32); }
          else if (pc === 0xAA6E) { if (!editing && !m[0xA027] && m[0x5C3C]) { const c = cpu.a; emit('narrative', c === 13 && word(m, cpu.sp) === 0xA9F4 ? 32 : c); } }
          else if (pc === 0xD102 || pc === 0xD1B2) {
            if (!m[0xD0DC]) {
              const room = this.room; scene = true; listed = [];
              if (pc === 0xD102 && (!explored.has(room) || m[0xA033] === 34)) { flush(); messages.push({ kind: 'narrative', text: '', image_room: room, screen_events: [] }); }
              explored.add(room);
            }
          }
          else if (pc === 0xD531) listed.push(m[cpu.ix]);
          else if (pc === 0xC4D1) actions.push({ actor: m[0xA036], id: m[0xA033], arguments: [m[0xA034], m[0xA035]] });
          else if (pc === 0xA097) {
            const row = cpu.iy;
            if (row !== 0x9860 && m[row] !== 255 && this.activeNpcs && !this.activeNpcs.has(m[row])) { cpu.pc = 0xA0D1; continue; }
          }
          if (SCREEN[pc]) screen.observe(pc, cpu, m);
          if (STOP[pc]) throw new BridgeLimit('Printing and pause commands are not available through the bridge.');
        } else if (pc === SA_BYTES) { this.tapeSave(); continue; }
        else if (pc === LD_BYTES) { this.tapeLoad(); continue; }
        this.step();
      }
    } catch (error) {
      if (!(error instanceof BridgeLimit)) throw error;
      m.set(backup.memory); loadCpu(cpu, backup.cpu); this.inputCpu = backup.inputCpu; this.inputStack = backup.inputStack; this.explored = backup.explored; this.tapeOut = [];
      yield { complete: true, messages: [{ kind: 'system', text: error.message }], actions: [], outcome: 'tool_limit', limit: true };
    }
  }

  // Runs a line (or null: a turn without one) to completion, collecting every message.
  command(text, options) {
    const messages = []; let last;
    for (const part of this.run(text, options)) { messages.push(...part.messages); last = part; }
    return { ...last, messages, clock: this.clock() };
  }

  // SAVE through the game's own routine: returns the TAP file it would record.
  // It is Holmes's action, so the turn passes as it does on the Spectrum.
  saveTape() {
    if (this.ended) throw Error('La partita è terminata: non c’è nulla da salvare.');
    if (this.m[0xA01B]) throw Error('Rispondi prima alla domanda del gioco, poi salva.');
    const out = this.command('SAVE');
    if (out.limit || this.tapeOut.length !== 2) throw Error(out.messages.at(-1)?.text || 'Il gioco non ha scritto il nastro.');
    return { ...out, tap: this.takeTape() };
  }
  // The TAP file written by the last command, if it was a SAVE.
  takeTape() { const blocks = this.tapeOut; this.tapeOut = []; this.tapeIn = []; return blocks.length === 2 ? tapBytes(blocks) : null; }
  // LOAD through the game's own routine, from the bytes of a TAP file. The
  // cassette block does not hold the generator: the game samples a new seed
  // from R, here replaced by `seed` when one is given.
  loadTape(bytes, { seed = null } = {}) {
    const blocks = tapBlocks(bytes);
    if (!isSherlockSave(blocks)) throw Error('Il file TAP non contiene una partita salvata di Sherlock.');
    if (this.m[0xA01B]) throw Error('Rispondi prima alla domanda del gioco, poi carica.');
    const ended = this.ended, messages = []; let last; this.tapeIn = blocks; this.reseed = seed;
    for (const part of this.run('LOAD', { resume: Boolean(ended) })) { messages.push(...part.messages); last = part; }
    this.tapeIn = []; this.reseed = null;
    if (last.limit) throw Error(last.messages.at(-1)?.text || 'Caricamento non riuscito.');
    this.ended = null; if (!this.nativeGraphics) this.m[0xA011] = 0;
    this.explored = new Set([this.room]); this.listed = [];
    return { ...last, messages, clock: this.clock() };
  }

  // The whole machine at a prompt, for the page's own checkpoint.
  snapshot() {
    return { ram: this.m.slice(0x4000), cpu: saveCpu(this.cpu), inputCpu: [...this.inputCpu], inputStack: this.inputStack.slice(), ended: this.ended, explored: [...this.explored], listed: [...this.listed], seed: this.seed, startMode: this.startMode, nativeGraphics: this.nativeGraphics };
  }
  restore(s) {
    if (s.ram.length !== 0xC000 || s.cpu.length !== CPU_FIELDS.length || s.inputCpu.length !== CPU_FIELDS.length || s.inputStack.length !== 0x80) throw Error('Istantanea della macchina non valida.');
    this.m.set(s.ram, 0x4000); loadCpu(this.cpu, s.cpu); this.inputCpu = [...s.inputCpu]; this.inputStack = Uint8Array.from(s.inputStack);
    this.ended = s.ended ?? null; this.explored = new Set(s.explored); this.listed = [...s.listed]; this.seed = s.seed; this.startMode = s.startMode; this.nativeGraphics = Boolean(s.nativeGraphics);
  }

  // Calls one routine of the game and returns at once; used only for views
  // that are discarded afterwards (scene, darkness) and for the map's teleport.
  call(address, { a = null, b = null, budget = 6000000 } = {}) {
    const { cpu, m } = this, screen = new ScreenStream(), listed = []; let text = '';
    cpu.sp = 0x5D7E; cpu.pc = address; put(m, 0x5D7E, 8);
    if (a !== null) cpu.a = a; if (b !== null) cpu.b = b;
    for (let n = 0; n < budget; n++) {
      const pc = cpu.pc;
      if (pc === 8) return { text: tidy(text), screen_events: screen.drain(), a: cpu.a, z: Boolean(cpu.f & 64), carry: Boolean(cpu.f & 1), listed };
      if ([0xA536, 0xB191, 0xC040, 0xC0DF, SA_BYTES, LD_BYTES].includes(pc)) throw Error('Routine fuori ambito: ' + hex4(pc));
      if (pc === 0xC415) { this.ret(32); continue; }
      if (pc === 0xAA28) { if (cpu.a === 32) text += ' '; }
      else if (pc === 0xAA6E) { const c = cpu.a; text += c === 13 ? (word(m, cpu.sp) === 0xA9F4 ? ' ' : '\n') : c >= 32 ? (c === 96 ? '£' : String.fromCharCode(c)) : ''; }
      else if (pc === 0xD531) listed.push(m[cpu.ix]);
      if (SCREEN[pc]) screen.observe(pc, cpu, m);
      this.step();
    }
    throw Error('Budget esaurito a ' + hex4(cpu.pc));
  }
  prepare() { const m = this.m; m[0xA036] = this.playerId; this.call(0xCC29); this.call(0xD045); m[0x5C3C] = 1; m[0xA027] = 0; put(m, 0xA01F, 0); }
  // Runs fn and then restores the whole machine: rendering a scene can consume
  // random choices and mention flags, which an inspection must not keep.
  discarded(fn) {
    const memory = this.m.slice(), cpu = saveCpu(this.cpu), observer = this.observer, count = this.instructions; this.observer = null;
    try { return fn(); } finally { this.m.set(memory); loadCpu(this.cpu, cpu); this.observer = observer; this.instructions = count; }
  }
  scene(full = true) { return this.discarded(() => { this.m[0xA011] = 0; this.prepare(); return this.call(full ? 0xD102 : 0xD1B2, { a: this.room }); }); }
  dark() { return this.discarded(() => this.call(0xD078).carry); }
  // Map travel: an explorer extension, as in the oracle. It detaches the
  // player from a chair or vehicle and consumes no game time. `watson` brings
  // him along in the same way, with what he holds.
  teleport(room, { watson = false } = {}) {
    const m = this.m;
    if (m[0xA01B]) { this.call(0xD87D); this.call(0xD88A); m[0xA01B] = 0; m[0xD7E0] = 0; m[0xD6B8] = 0; }
    this.prepare(); for (const id of watson ? [3, this.playerId] : [this.playerId]) { m.set([128, id, room], 0xA033); this.call(0xC4D1); } this.prepare();
    const first = !this.explored.has(room), out = this.call(0xCA9E); this.explored.add(room); this.listed = out.listed;
    return { ...out, first };
  }
  // Whether the player perceives an entity (containment barriers and rooms).
  perceived(id, actor = this.playerId) {
    const m = this.m, barrier = i => {
      let p = this.record(i); const seen = new Set();
      while (m[p + 1] !== 255) {
        i = m[p + 1]; if (seen.has(i)) throw Error('Ciclo nel contenimento'); seen.add(i); p = this.record(i);
        if (!(m[p + 5] & 128) || !(m[p + 5] & 40)) return i;
      }
      return 255;
    };
    const a = barrier(actor); if (a === id) return true;
    const p = this.record(id); if (!(m[p + 5] & 128)) return false;
    const b = barrier(id); if (b === actor) return true; if (b !== a) return false; if (b !== 255) return true;
    const room = m[this.record(actor) + 15];
    for (let i = 0; i < m[p]; i++) if (m[p + 15 + i] === room) return true;
    return false;
  }
}

// Records every draw of the generator at D2AD exactly as the offline probes do.
export function recordDraws(game) {
  const draws = []; let pending = null;
  game.observer = (pc, cpu, m) => {
    if (pc < 0xD2AD || pc > 0xD2EC) return;
    if (pc === 0xD2AD) { pending = { actor: m[0xA036], width: cpu.a, mixOffset: cpu.de, seed: m[0xA037], cursor: word(m, 0xA039), reads: [] }; draws.push(pending); }
    else if (pending && (pc === 0xD2CB || pc === 0xD2D0)) { const at = cpu.ix + (pc === 0xD2D0 ? 1 : 0) & 65535; pending.reads.push({ address: at, value: m[at] }); }
    else if (pending && pc === 0xD2EC) { const v = cpu.a; pending.result = Math.abs(v < 128 ? v : v - 256); pending.next_seed = m[0xA037]; pending.next_cursor = word(m, 0xA039); pending = null; }
  };
  return draws;
}
