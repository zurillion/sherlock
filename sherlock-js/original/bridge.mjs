// The original Sherlock program driven through the same deterministic bridge
// as the offline oracle (sherlock-analisi/locazioni/native_world.py): keys are
// supplied at the editor's key routine, MORE is acknowledged at once, the idle
// poll never fires by itself and no interrupt is delivered. Only this protocol
// is reproduced here; a real keyboard and real time belong to a separate mode.
import { Z80 } from './z80.mjs';

const word = (m, a) => m[a] | m[a + 1] << 8;
const put = (m, a, v) => { m[a] = v & 255; m[a + 1] = v >> 8 & 255; };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const CPU_FIELDS = ['a', 'f', 'b', 'c', 'd', 'e', 'h', 'l', 'a2', 'f2', 'b2', 'c2', 'd2', 'e2', 'h2', 'l2', 'ix', 'iy', 'sp', 'pc', 'i', 'r', 'wz', 'iff1', 'iff2', 'im', 'halted', 'eiDelay', 't'];
const saveCpu = cpu => CPU_FIELDS.map(k => cpu[k]);
const loadCpu = (cpu, state) => CPU_FIELDS.forEach((k, i) => { cpu[k] = state[i]; });
const STOP = new Uint8Array(65536);
for (const pc of [0xB0AC, 0xB0C9, 0xB09D, 0xB002, 0xB00E, 0xC040, 0xC0DF, 0x04C2, 0x0556]) STOP[pc] = 1;

export class BridgeLimit extends Error {}

export class OriginalGame {
  // image: the 65536 bytes of original/game-entry.bin; entry: original/game-entry.json.
  constructor(image, entry, { seed = null, graphics = true, startMode = 'free', nativeGraphics = false, activeNpcs = null } = {}) {
    if (seed !== null && (!Number.isInteger(seed) || seed < 0 || seed > 255)) throw Error('Seed must be an integer from 0 to 255.');
    if (image.length !== 65536) throw Error('The entry image must hold 65536 bytes.');
    this.m = new Uint8Array(image); this.seed = seed; this.activeNpcs = activeNpcs === null ? null : new Set(activeNpcs);
    const cpu = this.cpu = new Z80(this.m, { reference: true, frame: entry.frame_tstates }), r = entry.registers;
    Object.assign(cpu, { a: r.a, f: r.f, b: r.b, c: r.c, d: r.d, e: r.e, h: r.h, l: r.l, a2: r.a2, f2: r.f2, b2: r.b2, c2: r.c2, d2: r.d2, e2: r.e2, h2: r.h2, l2: r.l2,
      ix: r.ixh << 8 | r.ixl, iy: r.iyh << 8 | r.iyl, sp: r.sp, pc: r.pc, i: r.i, r: r.r, wz: r.memptr, iff1: r.iff, iff2: r.iff, im: r.im, halted: Boolean(r.halt), t: r.t });
    this.observer = null; this.ended = null; this.interruptWait = false; this.phaseBudget = 9000000; this.instructions = 0;
    this.boot(graphics);
    this.inputCpu = saveCpu(cpu); this.inputStack = this.m.slice(0x5D00, 0x5D80);
    if (startMode === 'free') {
      // The page starts before the snapshot's first paid LOOK: shift the global
      // tick and the actors' deadlines, and leave Holmes ready at 08:00.
      const m = this.m; put(m, 0x9FDD, 1);
      for (let row = 0x9860; row < 0x9920; row += 8) put(m, row + 6, Math.max(0, word(m, row + 6) - 1));
      m.set([0, 8, 0, 97], 0x9FDF); put(m, 0x9866, word(m, 0x9FDD));
    } else if (startMode !== 'original') throw Error('Unknown startup mode.');
    if (!nativeGraphics) this.m[0xA011] = 0;
  }

  // From the entry point to the first prompt. The seed replaces the value that
  // LD A,R (A05F) is about to store in A037.
  boot(graphics) {
    const { cpu, m } = this;
    for (let n = 0; n < 3000000; n++) {
      const pc = cpu.pc;
      if (pc === 0xA536) return;
      if (pc === 0xC415) { cpu.a = (graphics && word(m, cpu.sp) === 0xA051 ? 'Y' : 'N').charCodeAt(0); cpu.pc = 0xC41E; }
      if (pc === 0xA061 && this.seed !== null) cpu.a = this.seed;
      cpu.step(); this.instructions++;
    }
    throw Error('The original opening did not reach the first prompt.');
  }

  get playerId() { return this.m[0x9860]; }
  get room() { return this.m[word(this.m, 0x8B70 + 3 * this.playerId) + 15]; }
  clock() {
    const m = this.m, minute = m[0x9FDF], hour = m[0x9FE0], day = m[0x9FE1], period = m[0x9FE2] === 97 ? 'am' : 'pm';
    return { tick: word(m, 0x9FDD), due: word(m, 0x9866), minute, hour, day, period,
      label: `${DAYS[day % 7]} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}${period}` };
  }
  ret(a) { const { cpu, m } = this; cpu.a = a; cpu.f = 0; cpu.pc = word(m, cpu.sp); cpu.sp = cpu.sp + 2 & 65535; }

  // Runs one typed line. Yields { complete: false } once per game minute and
  // finally { complete: true }. Pass true to next() to interrupt a WAIT.
  *run(text) {
    text = text.replaceAll('£', '`');
    if ([...text].some(c => c.charCodeAt(0) < 32 || c.charCodeAt(0) > 126) || text.length > 70) throw new BridgeLimit('Input limit: 70 printable ASCII characters (or £).');
    if (this.ended) { yield { complete: true, messages: [], gameOver: this.ended }; return; }
    const { cpu, m } = this, backup = { memory: m.slice(), cpu: saveCpu(cpu), inputCpu: this.inputCpu, inputStack: this.inputStack };
    this.interruptWait = false;
    loadCpu(cpu, this.inputCpu); m.set(this.inputStack, 0x5D00); m[0xA027] = 1;
    const keys = text.trim() === '@' && !m[0xA01B] ? [64] : [...text.toUpperCase()].map(c => c.charCodeAt(0)).concat(13);
    let messages = [], buffer = '', channel = null, editing = true, terminal = null, phase = 0;
    const flush = () => {
      const value = buffer.replaceAll('\b', '').replace(/[ \t]+/g, ' ').trim();
      if (value) messages.push({ kind: channel ?? 'narrative', text: value });
      buffer = '';
    };
    const emit = (kind, c) => {
      if (channel !== kind) { flush(); channel = kind; }
      if (c === 13) buffer += '\n'; else if (c >= 32) buffer += c === 96 ? '£' : String.fromCharCode(c);
    };
    try {
      for (;;) {
        if (++phase > this.phaseBudget) throw new BridgeLimit(`The original code made no clock or input progress (PC ${cpu.pc.toString(16)}).`);
        const pc = cpu.pc;
        if (this.observer) this.observer(pc, cpu, m);
        if (pc >= 0x9E74) {
          if (pc === 0xB0A6) terminal = { entry: 'B0A6', reason: 'quit' };
          else if (pc === 0x9E74) terminal = { entry: '9E74', reason: 'story', text_pointer: cpu.hl.toString(16).toUpperCase().padStart(4, '0') };
          else if (pc === 0xB0AC && terminal) { flush(); this.ended = terminal; yield { complete: true, messages, gameOver: terminal }; return; }
          else if (pc === 0xA074) {
            flush(); const batch = messages; messages = []; phase = 0;
            if ((yield { complete: false, messages: batch, clock: this.clock() }) === true) this.interruptWait = true;
          } else if (pc === 0xC41F && m[0x9863] === 50) {
            // A07F polls ENTER once per minute; the bridge supplies the answer.
            this.ret(this.interruptWait ? 0x8D : 0); this.interruptWait = false; continue;
          } else if (pc === 0xA536) {
            if (!keys.length) {
              flush(); this.inputCpu = saveCpu(cpu); this.inputStack = m.slice(0x5D00, 0x5D80);
              yield { complete: true, messages, clarification: m[0xA01B] !== 0 }; return;
            }
            this.ret(keys.shift()); continue;
          } else if (pc === 0xC415) { this.ret(32); continue; }
          else if (pc === 0xD6C1) editing = true;
          else if (pc === 0xD6CE) editing = false;
          else if (pc === 0xC1FD) { if (!editing) { const c = cpu.a; emit('error', c >= 97 && c <= 122 ? c - 32 : c); } }
          else if (pc === 0xAA28) { if (cpu.a === 32 && !editing && !m[0xA027] && m[0x5C3C]) emit('narrative', 32); }
          else if (pc === 0xAA6E) { if (!editing && !m[0xA027] && m[0x5C3C]) { const c = cpu.a; emit('narrative', c === 13 && word(m, cpu.sp) === 0xA9F4 ? 32 : c); } }
          else if (pc === 0xA097) {
            const row = cpu.iy;
            if (row !== 0x9860 && m[row] !== 255 && this.activeNpcs && !this.activeNpcs.has(m[row])) { cpu.pc = 0xA0D1; continue; }
          }
        }
        if (STOP[pc]) throw new BridgeLimit('Tape, printing and control commands are not available through the bridge.');
        cpu.step(); this.instructions++;
      }
    } catch (error) {
      if (!(error instanceof BridgeLimit)) throw error;
      m.set(backup.memory); loadCpu(cpu, backup.cpu); this.inputCpu = backup.inputCpu; this.inputStack = backup.inputStack;
      yield { complete: true, messages: [{ kind: 'system', text: error.message }], limit: true };
    }
  }

  // Runs a line to completion, collecting every message.
  command(text) {
    const messages = []; let last;
    for (const part of this.run(text)) { messages.push(...part.messages); last = part; }
    return { ...last, messages, clock: this.clock() };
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
