// A 48K ZX Spectrum around the original program: the ROM's own 50 Hz
// interrupt scans a real keyboard matrix, time is the machine's, and the
// picture is whatever the game wrote in video memory. Nothing is supplied to
// the game from outside except the two ROM cassette routines, which read and
// write the blocks of a TAP file instead of pulses.
import { Z80 } from './z80.mjs';
import { SA_BYTES, LD_BYTES, tapBlocks, tapBytes, isSherlockSave, saveBlock, loadBlock } from './tape.mjs';

export const FRAME_TSTATES = 69888, WIDTH = 320, HEIGHT = 256, BORDER = 32;
const CPU_FIELDS = ['a', 'f', 'b', 'c', 'd', 'e', 'h', 'l', 'a2', 'f2', 'b2', 'c2', 'd2', 'e2', 'h2', 'l2', 'ix', 'iy', 'sp', 'pc', 'i', 'r', 'wz', 'iff1', 'iff2', 'im', 'halted', 'eiDelay', 't'];

// The keyboard matrix: eight half-rows selected by the high byte of port FE.
const ROWS = ['SHIFT Z X C V', 'A S D F G', 'Q W E R T', '1 2 3 4 5', '0 9 8 7 6', 'P O I U Y', 'ENTER L K J H', 'SPACE SYM M N B'];
export const KEY = {}; ROWS.forEach((row, r) => row.split(' ').forEach((name, bit) => { KEY[name] = r << 3 | bit; }));
// Characters a modern keyboard types directly: SYMBOL SHIFT plus a key.
const SYMBOLS = { ',': 'N', '.': 'M', '"': 'P', ';': 'O', ':': 'Z', '?': 'C', '/': 'V', '-': 'J', '+': 'K', '=': 'L', '*': 'B', '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '&': '6', "'": '7', '(': '8', ')': '9', '_': '0', '<': 'R', '>': 'T', '£': 'X' };
const CAPS = { Backspace: '0', ArrowLeft: '5', ArrowDown: '6', ArrowUp: '7', ArrowRight: '8', Escape: 'SPACE', CapsLock: '2' };
// The Spectrum keys behind one key of the host keyboard, from KeyboardEvent.key.
// `plain` asks for CAPS SHIFT to be released while the symbol is held.
export function hostKey(key) {
  if (key === 'Shift') return { keys: ['SHIFT'] };
  if (key === 'Control' || key === 'Alt' || key === 'Meta') return { keys: ['SYM'] };
  if (key === 'Enter') return { keys: ['ENTER'] };
  if (key === ' ') return { keys: ['SPACE'] };
  if (CAPS[key]) return { keys: ['SHIFT', CAPS[key]] };
  if (SYMBOLS[key]) return { keys: ['SYM', SYMBOLS[key]], plain: true };
  if (/^[a-zA-Z0-9]$/.test(key)) return { keys: [key.toUpperCase()] };
  return null;
}

const PALETTE = new Uint32Array(16);
{
  const view = new DataView(new ArrayBuffer(4));
  for (let i = 0; i < 16; i++) { const v = i & 8 ? 0xFF : 0xD7; view.setUint32(0, ((i & 2 ? v : 0) << 24 | (i & 4 ? v : 0) << 16 | (i & 1 ? v : 0) << 8 | 0xFF) >>> 0); PALETTE[i] = new Uint32Array(view.buffer)[0]; }
}

export class Spectrum {
  // image: the 65536 bytes of game-entry.bin; entry: game-entry.json.
  constructor(image, entry) {
    if (image.length !== 65536) throw Error('The entry image must hold 65536 bytes.');
    this.image = image; this.entry = entry; this.m = new Uint8Array(65536); this.cpu = new Z80(this.m);
    this.cpu.readPort = port => this.readPort(port); this.cpu.writePort = (port, value) => { if (!(port & 1)) this.border = value & 7; };
    this.onSave = null; this.reset();
  }
  reset() {
    const { cpu, m } = this, r = this.entry.registers; m.set(this.image);
    Object.assign(cpu, { a: r.a, f: r.f, b: r.b, c: r.c, d: r.d, e: r.e, h: r.h, l: r.l, a2: r.a2, f2: r.f2, b2: r.b2, c2: r.c2, d2: r.d2, e2: r.e2, h2: r.h2, l2: r.l2,
      ix: r.ixh << 8 | r.ixl, iy: r.iyh << 8 | r.iyl, sp: r.sp, pc: r.pc, i: r.i, r: r.r, wz: r.memptr, iff1: r.iff, iff2: r.iff, im: r.im, halted: Boolean(r.halt), eiDelay: false, t: r.t });
    this.frameEnd = FRAME_TSTATES; this.frameStart = 0; this.frames = 0; this.border = 7; this.interruptPending = false;
    this.rows = new Uint8Array(8).fill(0x1F); this.held = new Map();
    this.tape = []; this.tapePosition = 0; this.tapeOut = []; this.waitingTape = false; this.seed = null; this.seeds = 0;
    this.queue = []; this.feeding = null;
  }

  // Port FE: a zero bit in the high byte selects a half-row; pressed keys read 0.
  readPort(port) {
    if (port & 1) return (port & 0xFF) === 0x1F ? 0 : 0xFF;
    let value = 0x1F; const high = port >> 8;
    for (let row = 0; row < 8; row++) if (!(high >> row & 1)) value &= this.rows[row];
    return 0xE0 | value;
  }
  matrix() {
    const rows = this.rows.fill(0x1F); let plain = false;
    for (const entry of this.held.values()) if (entry.plain) plain = true;
    for (const entry of this.held.values()) for (const name of entry.keys) { if (plain && name === 'SHIFT') continue; const k = KEY[name]; rows[k >> 3] &= ~(1 << (k & 7)); }
  }
  // The names of the Spectrum keys that are down in the matrix right now.
  pressed() { const names = []; for (const name in KEY) { const k = KEY[name]; if (!(this.rows[k >> 3] & 1 << (k & 7))) names.push(name); } return names; }
  // id: any stable name for the host key (KeyboardEvent.code); entry from hostKey().
  press(id, entry) { this.held.set(id, entry); this.matrix(); }
  release(id) { this.held.delete(id); this.matrix(); }
  releaseAll() { this.held.clear(); this.queue = []; this.feeding = null; this.matrix(); }

  // Assisted typing, not part of the machine: queued keys are pressed one at a
  // time and held until the ROM's scan has taken them (KSTATE at 5C00/5C04 is
  // FF while free), then released until it is free again. The game enables
  // interrupts only while it polls the keyboard, so nothing is lost while it
  // prints. A person at the real keyboard has no such help.
  queueKey(entry) { this.queue.push(entry); }
  queueText(text) { for (const c of text) { const entry = hostKey(c === '\n' ? 'Enter' : c); if (entry) this.queue.push(entry); } }
  feed() {
    const m = this.m, free = m[0x5C00] === 0xFF && m[0x5C04] === 0xFF;
    if (this.feeding === 'down') { if (!free) { this.release('assist'); this.feeding = 'up'; } }
    else if (this.feeding === 'up') { if (free) this.feeding = null; }
    else if (this.queue.length && free) { this.press('assist', this.queue.shift()); this.feeding = 'down'; }
  }

  // A cassette for the next LOAD (or to answer one that is waiting).
  insertTape(bytes) {
    const blocks = tapBlocks(bytes);
    if (!isSherlockSave(blocks)) throw Error('Il file TAP non contiene una partita salvata di Sherlock.');
    this.tape = blocks; this.tapePosition = 0; this.waitingTape = false;
  }
  ejectTape() { this.tape = []; this.tapePosition = 0; }
  // LD-BYTES from the cassette in the deck. At the end of the tape it is
  // rewound once, which a person does by hand; null when nothing on it fits.
  loadFromTape() {
    for (const start of this.tapePosition ? [this.tapePosition, 0] : [0]) {
      const queue = this.tape.slice(start), result = loadBlock(this.cpu, this.m, queue);
      if (result !== null) { this.tapePosition = this.tape.length - queue.length; return result; }
    }
    return null;
  }

  // One video frame: 69888 T-states, then the interrupt. The INT line stays
  // low for 32 T-states: an interrupt masked for longer than that is lost.
  frame() {
    const { cpu, m } = this;
    if (this.waitingTape) return false;
    while (cpu.t < this.frameEnd) {
      if (this.interruptPending) { if (cpu.t - this.frameStart >= 32 || cpu.interrupt()) this.interruptPending = false; }
      const pc = cpu.pc;
      if (pc === 0xA061) { this.seed = cpu.a; this.seeds++; }
      else if (pc === SA_BYTES) {
        const block = saveBlock(cpu, m); this.tapeOut.push(block);
        if (block.flag === 0xFF) { this.tape = this.tapeOut.splice(0).slice(-2); this.tapePosition = 0; if (this.onSave) this.onSave(tapBytes(this.tape)); }
        continue;
      } else if (pc === LD_BYTES) {
        // No cassette: the machine stops here, as a real one sits waiting for the tape.
        if (this.loadFromTape() === null) { this.waitingTape = true; return false; }
        continue;
      }
      cpu.step();
    }
    this.frameStart = this.frameEnd; this.frameEnd += FRAME_TSTATES; this.frames++; this.interruptPending = true;
    if (this.feeding || this.queue.length) this.feed();
    return true;
  }

  // Paints border and screen into a Uint32Array of WIDTH x HEIGHT pixels.
  render(pixels) {
    const m = this.m, flash = this.frames & 16, border = PALETTE[this.border];
    pixels.fill(border);
    for (let y = 0; y < 192; y++) {
      const line = 0x4000 | (y & 0xC0) << 5 | (y & 7) << 8 | (y & 0x38) << 2, attrs = 0x5800 + (y >> 3) * 32; let out = (y + BORDER) * WIDTH + BORDER;
      for (let x = 0; x < 32; x++) {
        const attr = m[attrs + x], bright = attr & 0x40 ? 8 : 0; let ink = PALETTE[attr & 7 | bright], paper = PALETTE[attr >> 3 & 7 | bright], bits = m[line + x];
        if (attr & 0x80 && flash) { const swap = ink; ink = paper; paper = swap; }
        for (let bit = 0; bit < 8; bit++, bits <<= 1) pixels[out++] = bits & 0x80 ? ink : paper;
      }
    }
  }
  // The game's own clock and Holmes's room, read from memory for the page.
  status() {
    const m = this.m, player = m[0x9860], record = m[0x8B70 + 3 * player] | m[0x8B71 + 3 * player] << 8;
    return { minute: m[0x9FDF], hour: m[0x9FE0], day: m[0x9FE1], period: m[0x9FE2] === 97 ? 'am' : 'pm', room: m[record + 15], seed: this.seed, generator: m[0xA037], frames: this.frames };
  }

  snapshot() { return { ram: this.m.slice(0x4000), cpu: CPU_FIELDS.map(k => this.cpu[k]), frameEnd: this.frameEnd, frameStart: this.frameStart ?? 0, frames: this.frames, border: this.border, interruptPending: this.interruptPending, seed: this.seed, tape: tapBytes(this.tape), tapePosition: this.tapePosition, waitingTape: this.waitingTape }; }
  restore(s) {
    if (s.ram.length !== 0xC000 || s.cpu.length !== CPU_FIELDS.length) throw Error('Istantanea della macchina non valida.');
    this.reset(); this.m.set(s.ram, 0x4000); CPU_FIELDS.forEach((k, i) => { this.cpu[k] = s.cpu[i]; });
    this.frameEnd = s.frameEnd; this.frameStart = s.frameStart; this.frames = s.frames; this.border = s.border; this.interruptPending = Boolean(s.interruptPending); this.seed = s.seed ?? null;
    this.tape = tapBlocks(s.tape); this.tapePosition = s.tapePosition ?? 0; this.waitingTape = Boolean(s.waitingTape);
  }
}
