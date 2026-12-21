// Z80 CPU core for running the original Sherlock program in the browser.
// Written from the documented behaviour of the processor (including the
// undocumented flags and MEMPTR); it shares no code with the offline oracle.
// The autonomous engine in src/ never imports this module.

const SZ53 = new Uint8Array(256), SZ53P = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
  let p = i; p ^= p >> 4; p ^= p >> 2; p ^= p >> 1;
  SZ53[i] = (i & 0xA8) | (i ? 0 : 0x40);
  SZ53P[i] = SZ53[i] | (p & 1 ? 0 : 4);
}
const CC_MASK = [0x40, 0x40, 1, 1, 4, 4, 0x80, 0x80];
// Opcodes whose meaning an index prefix changes (they name HL, H, L or (HL)).
// Before any other opcode the prefix is a separate 4T no-op.
const INDEXED = new Uint8Array(256);
for (let op = 0; op < 256; op++) {
  const x = op >> 6, y = op >> 3 & 7, z = op & 7, hl = v => v >= 4 && v <= 6;
  if (x === 1) INDEXED[op] = op !== 0x76 && (hl(y) || hl(z)) ? 1 : 0;
  else if (x === 2) INDEXED[op] = hl(z) ? 1 : 0;
  else if (x === 0) INDEXED[op] = (z === 1 && (y & 1 || y === 4)) || ((z === 2 || z === 3) && y >> 1 === 2) || (z >= 4 && z <= 6 && hl(y)) ? 1 : 0;
  else INDEXED[op] = [0xE1, 0xE3, 0xE5, 0xE9, 0xF9, 0xCB].includes(op) ? 1 : 0;
}

export class Z80 {
  // reference: reproduce the offline oracle where it departs from hardware.
  // BIT n,(HL) then takes flags 3 and 5 from the operand instead of MEMPTR,
  // and with frame > 0 an enabled interrupt in the first 32 T-states of a
  // frame releases HALT and clears P/V in LD A,I and LD A,R.
  constructor(memory, { romTop = 0x4000, reference = false, frame = 0 } = {}) {
    this.reference = reference; this.frame = frame;
    if (!(memory instanceof Uint8Array) || memory.length !== 65536) throw Error('Z80 needs a 64K Uint8Array');
    this.m = memory; this.romTop = romTop;
    this.a = this.f = this.b = this.c = this.d = this.e = this.h = this.l = 0;
    this.a2 = this.f2 = this.b2 = this.c2 = this.d2 = this.e2 = this.h2 = this.l2 = 0;
    this.ix = this.iy = this.sp = this.pc = this.i = this.r = this.wz = 0;
    this.iff1 = this.iff2 = this.im = 0; this.halted = false; this.eiDelay = false; this.t = 0;
    this.readPort = () => 255; this.writePort = () => {};
  }
  get bc() { return this.b << 8 | this.c; } set bc(v) { this.b = v >> 8 & 255; this.c = v & 255; }
  get de() { return this.d << 8 | this.e; } set de(v) { this.d = v >> 8 & 255; this.e = v & 255; }
  get hl() { return this.h << 8 | this.l; } set hl(v) { this.h = v >> 8 & 255; this.l = v & 255; }
  wb(addr, v) { if (addr >= this.romTop) this.m[addr] = v; }
  rw(addr) { return this.m[addr] | this.m[addr + 1 & 65535] << 8; }
  ww(addr, v) { this.wb(addr, v & 255); this.wb(addr + 1 & 65535, v >> 8); }
  fetch() { const v = this.m[this.pc]; this.pc = this.pc + 1 & 65535; return v; }
  fetch16() { const v = this.rw(this.pc); this.pc = this.pc + 2 & 65535; return v; }
  push(v) { this.sp = this.sp - 2 & 65535; this.ww(this.sp, v); }
  pop() { const v = this.rw(this.sp); this.sp = this.sp + 2 & 65535; return v; }
  inIntWindow() { return this.frame > 0 && this.iff1 === 1 && this.t % this.frame < 32; }
  bumpR() { this.r = this.r & 0x80 | this.r + 1 & 0x7F; }
  getR(i) {
    switch (i) { case 0: return this.b; case 1: return this.c; case 2: return this.d; case 3: return this.e;
      case 4: return this.h; case 5: return this.l; case 6: return this.m[this.hl]; default: return this.a; }
  }
  setR(i, v) {
    switch (i) { case 0: this.b = v; break; case 1: this.c = v; break; case 2: this.d = v; break; case 3: this.e = v; break;
      case 4: this.h = v; break; case 5: this.l = v; break; case 6: this.wb(this.hl, v); break; default: this.a = v; }
  }
  // Index-aware views: mode 0 = HL, 1 = IX, 2 = IY.
  getHLx(mode) { return mode === 0 ? this.hl : mode === 1 ? this.ix : this.iy; }
  setHLx(mode, v) { v &= 65535; if (mode === 0) this.hl = v; else if (mode === 1) this.ix = v; else this.iy = v; }
  getRx(i, mode) {
    if (mode && i === 4) return (mode === 1 ? this.ix : this.iy) >> 8;
    if (mode && i === 5) return (mode === 1 ? this.ix : this.iy) & 255;
    return this.getR(i);
  }
  setRx(i, v, mode) {
    if (mode && i === 4) { if (mode === 1) this.ix = this.ix & 255 | v << 8; else this.iy = this.iy & 255 | v << 8; }
    else if (mode && i === 5) { if (mode === 1) this.ix = this.ix & 0xFF00 | v; else this.iy = this.iy & 0xFF00 | v; }
    else this.setR(i, v);
  }
  // Address of the (HL) operand; with an index prefix it reads the displacement.
  addrM(mode, cost = 8) {
    if (mode === 0) return this.hl;
    let d = this.fetch(); if (d > 127) d -= 256;
    const a = (mode === 1 ? this.ix : this.iy) + d & 65535; this.wz = a; this.t += cost; return a;
  }
  getRP(p, mode) { return p === 0 ? this.bc : p === 1 ? this.de : p === 2 ? this.getHLx(mode) : this.sp; }
  setRP(p, v, mode) { v &= 65535; if (p === 0) this.bc = v; else if (p === 1) this.de = v; else if (p === 2) this.setHLx(mode, v); else this.sp = v; }
  cond(y) { return ((this.f & CC_MASK[y]) !== 0) === ((y & 1) === 1); }

  add8(v, carry) { const a = this.a, r = a + v + carry; this.f = SZ53[r & 255] | (a ^ v ^ r) & 0x10 | ((a ^ r) & (v ^ r) & 0x80) >> 5 | r >> 8; this.a = r & 255; }
  sub8(v, carry) { const a = this.a, r = a - v - carry; this.f = SZ53[r & 255] | (a ^ v ^ r) & 0x10 | ((a ^ v) & (a ^ r) & 0x80) >> 5 | 2 | r >> 8 & 1; this.a = r & 255; }
  cp8(v) { const a = this.a, r = a - v; this.f = SZ53[r & 255] & 0xD7 | v & 0x28 | (a ^ v ^ r) & 0x10 | ((a ^ v) & (a ^ r) & 0x80) >> 5 | 2 | r >> 8 & 1; }
  alu(y, v) {
    switch (y) {
      case 0: this.add8(v, 0); break; case 1: this.add8(v, this.f & 1); break;
      case 2: this.sub8(v, 0); break; case 3: this.sub8(v, this.f & 1); break;
      case 4: this.a &= v; this.f = SZ53P[this.a] | 0x10; break;
      case 5: this.a ^= v; this.f = SZ53P[this.a]; break;
      case 6: this.a |= v; this.f = SZ53P[this.a]; break;
      default: this.cp8(v);
    }
  }
  inc8(v) { const r = v + 1 & 255; this.f = this.f & 1 | SZ53[r] | (r & 15 ? 0 : 0x10) | (r === 0x80 ? 4 : 0); return r; }
  dec8(v) { const r = v - 1 & 255; this.f = this.f & 1 | SZ53[r] | ((r & 15) === 15 ? 0x10 : 0) | (r === 0x7F ? 4 : 0) | 2; return r; }
  rot(y, v) {
    let r, c;
    switch (y) {
      case 0: c = v >> 7; r = (v << 1 | c) & 255; break;
      case 1: c = v & 1; r = v >> 1 | c << 7; break;
      case 2: c = v >> 7; r = (v << 1 | this.f & 1) & 255; break;
      case 3: c = v & 1; r = v >> 1 | (this.f & 1) << 7; break;
      case 4: c = v >> 7; r = v << 1 & 255; break;
      case 5: c = v & 1; r = v >> 1 | v & 0x80; break;
      case 6: c = v >> 7; r = (v << 1 | 1) & 255; break;
      default: c = v & 1; r = v >> 1;
    }
    this.f = SZ53P[r] | c; return r;
  }
  bit(y, v, xy) { this.f = this.f & 1 | 0x10 | (v & 1 << y ? (y === 7 ? 0x80 : 0) : 0x44) | xy & 0x28; }

  // Executes one instruction (a HALT repeats itself until an interrupt).
  step() {
    this.eiDelay = false;
    const op = this.fetch(); this.bumpR();
    this.exec(op, 0);
  }
  interrupt(bus = 0xFF) {
    if (!this.iff1 || this.eiDelay) return false;
    if (this.halted) { this.halted = false; this.pc = this.pc + 1 & 65535; }
    this.iff1 = this.iff2 = 0; this.bumpR(); this.push(this.pc);
    if (this.im === 2) { this.pc = this.rw(this.i << 8 | bus); this.t += 19; } else { this.pc = 0x38; this.t += 13; }
    this.wz = this.pc; return true;
  }

  exec(op, mode) {
    const x = op >> 6, y = op >> 3 & 7, z = op & 7, p = y >> 1, q = y & 1;
    if (x === 1) {
      if (op === 0x76) {
        this.t += 4;
        if (this.inIntWindow()) this.halted = false; else { this.halted = true; this.pc = this.pc - 1 & 65535; }
        return;
      }
      if (z === 6) { this.setR(y, this.m[this.addrM(mode)]); this.t += 7; }
      else if (y === 6) { this.wb(this.addrM(mode), this.getR(z)); this.t += 7; }
      else { this.setRx(y, this.getRx(z, mode), mode); this.t += 4; }
      return;
    }
    if (x === 2) {
      if (z === 6) { this.alu(y, this.m[this.addrM(mode)]); this.t += 7; } else { this.alu(y, this.getRx(z, mode)); this.t += 4; }
      return;
    }
    if (x === 0) {
      switch (z) {
        case 0:
          if (y === 0) { this.t += 4; }
          else if (y === 1) { let v = this.a; this.a = this.a2; this.a2 = v; v = this.f; this.f = this.f2; this.f2 = v; this.t += 4; }
          else {
            let d = this.fetch(); if (d > 127) d -= 256;
            let taken;
            if (y === 2) { this.b = this.b - 1 & 255; taken = this.b !== 0; this.t += taken ? 13 : 8; }
            else { taken = y === 3 || this.cond(y - 4); this.t += taken ? 12 : 7; }
            if (taken) { this.pc = this.pc + d & 65535; this.wz = this.pc; }
          }
          return;
        case 1:
          if (q === 0) { this.setRP(p, this.fetch16(), mode); this.t += 10; }
          else {
            const hl = this.getHLx(mode), v = this.getRP(p, mode), r = hl + v;
            this.f = this.f & 0xC4 | r >> 16 & 1 | r >> 8 & 0x28 | (hl ^ v ^ r) >> 8 & 0x10;
            this.wz = hl + 1 & 65535; this.setHLx(mode, r); this.t += 11;
          }
          return;
        case 2:
          if (q === 0) {
            if (p === 0) { this.wb(this.bc, this.a); this.wz = this.a << 8 | this.c + 1 & 255; this.t += 7; }
            else if (p === 1) { this.wb(this.de, this.a); this.wz = this.a << 8 | this.e + 1 & 255; this.t += 7; }
            else if (p === 2) { const a = this.fetch16(); this.ww(a, this.getHLx(mode)); this.wz = a + 1 & 65535; this.t += 16; }
            else { const a = this.fetch16(); this.wb(a, this.a); this.wz = this.a << 8 | a + 1 & 255; this.t += 13; }
          } else {
            if (p === 0) { this.a = this.m[this.bc]; this.wz = this.bc + 1 & 65535; this.t += 7; }
            else if (p === 1) { this.a = this.m[this.de]; this.wz = this.de + 1 & 65535; this.t += 7; }
            else if (p === 2) { const a = this.fetch16(); this.setHLx(mode, this.rw(a)); this.wz = a + 1 & 65535; this.t += 16; }
            else { const a = this.fetch16(); this.a = this.m[a]; this.wz = a + 1 & 65535; this.t += 13; }
          }
          return;
        case 3: this.setRP(p, this.getRP(p, mode) + (q ? -1 : 1), mode); this.t += 6; return;
        case 4:
          if (y === 6) { const a = this.addrM(mode); this.wb(a, this.inc8(this.m[a])); this.t += 11; }
          else { this.setRx(y, this.inc8(this.getRx(y, mode)), mode); this.t += 4; }
          return;
        case 5:
          if (y === 6) { const a = this.addrM(mode); this.wb(a, this.dec8(this.m[a])); this.t += 11; }
          else { this.setRx(y, this.dec8(this.getRx(y, mode)), mode); this.t += 4; }
          return;
        case 6:
          if (y === 6) { const a = this.addrM(mode, 5); this.wb(a, this.fetch()); this.t += 10; }
          else { this.setRx(y, this.fetch(), mode); this.t += 7; }
          return;
        default: {
          const a = this.a; this.t += 4;
          switch (y) {
            case 0: this.a = (a << 1 | a >> 7) & 255; this.f = this.f & 0xC4 | this.a & 0x29; return;
            case 1: this.f = this.f & 0xC4 | a & 1; this.a = a >> 1 | (a & 1) << 7; this.f |= this.a & 0x28; return;
            case 2: this.a = (a << 1 | this.f & 1) & 255; this.f = this.f & 0xC4 | a >> 7 | this.a & 0x28; return;
            case 3: this.a = a >> 1 | (this.f & 1) << 7; this.f = this.f & 0xC4 | a & 1 | this.a & 0x28; return;
            case 4: {
              let corr = 0, c = this.f & 1; const n = this.f & 2;
              if (this.f & 0x10 || (a & 15) > 9) corr = 6;
              if (c || a > 0x99) { corr |= 0x60; c = 1; }
              const h = n ? (this.f & 0x10 && (a & 15) < 6 ? 0x10 : 0) : ((a & 15) > 9 ? 0x10 : 0);
              this.a = (n ? a - corr : a + corr) & 255; this.f = SZ53P[this.a] | h | n | c; return;
            }
            case 5: this.a = a ^ 255; this.f = this.f & 0xC5 | this.a & 0x28 | 0x12; return;
            case 6: this.f = this.f & 0xC4 | a & 0x28 | 1; return;
            default: this.f = this.f & 0xC4 | a & 0x28 | (this.f & 1 ? 0x10 : 1); return;
          }
        }
      }
    }
    // x === 3
    switch (z) {
      case 0:
        if (this.cond(y)) { this.pc = this.pop(); this.wz = this.pc; this.t += 11; } else this.t += 5;
        return;
      case 1:
        if (q === 0) {
          const v = this.pop();
          if (p === 3) { this.a = v >> 8; this.f = v & 255; } else this.setRP(p, v, mode);
          this.t += 10;
        } else if (p === 0) { this.pc = this.pop(); this.wz = this.pc; this.t += 10; }
        else if (p === 1) {
          let v;
          v = this.b; this.b = this.b2; this.b2 = v; v = this.c; this.c = this.c2; this.c2 = v;
          v = this.d; this.d = this.d2; this.d2 = v; v = this.e; this.e = this.e2; this.e2 = v;
          v = this.h; this.h = this.h2; this.h2 = v; v = this.l; this.l = this.l2; this.l2 = v; this.t += 4;
        } else if (p === 2) { this.pc = this.getHLx(mode); this.t += 4; }
        else { this.sp = this.getHLx(mode); this.t += 6; }
        return;
      case 2: { const a = this.fetch16(); this.wz = a; if (this.cond(y)) this.pc = a; this.t += 10; return; }
      case 3:
        switch (y) {
          case 0: this.pc = this.wz = this.fetch16(); this.t += 10; return;
          case 1: this.execCB(mode); return;
          case 2: { const n = this.fetch(); this.writePort(this.a << 8 | n, this.a); this.wz = this.a << 8 | n + 1 & 255; this.t += 11; return; }
          case 3: { const port = this.a << 8 | this.fetch(); this.wz = port + 1 & 65535; this.a = this.readPort(port) & 255; this.t += 11; return; }
          case 4: { const v = this.rw(this.sp); this.ww(this.sp, this.getHLx(mode)); this.setHLx(mode, v); this.wz = v; this.t += 19; return; }
          case 5: { let v = this.d; this.d = this.h; this.h = v; v = this.e; this.e = this.l; this.l = v; this.t += 4; return; }
          case 6: this.iff1 = this.iff2 = 0; this.t += 4; return;
          default: this.iff1 = this.iff2 = 1; this.eiDelay = true; this.t += 4; return;
        }
      case 4: {
        const a = this.fetch16(); this.wz = a;
        if (this.cond(y)) { this.push(this.pc); this.pc = a; this.t += 17; } else this.t += 10;
        return;
      }
      case 5:
        if (q === 0) { this.push(p === 3 ? this.a << 8 | this.f : this.getRP(p, mode)); this.t += 11; return; }
        if (p === 0) { const a = this.fetch16(); this.wz = a; this.push(this.pc); this.pc = a; this.t += 17; return; }
        if (p === 2) { this.execED(); return; }
        {
          // DD / FD: an index prefix. Before another prefix it is a 4T no-op.
          const next = this.m[this.pc]; this.t += 4;
          if (!INDEXED[next]) return;
          this.pc = this.pc + 1 & 65535; this.bumpR();
          this.exec(next, p === 1 ? 1 : 2);
          return;
        }
      case 6: this.alu(y, this.fetch()); this.t += 7; return;
      default: this.push(this.pc); this.pc = this.wz = y << 3; this.t += 11;
    }
  }

  execCB(mode) {
    if (mode) {
      let d = this.fetch(); if (d > 127) d -= 256;
      const addr = (mode === 1 ? this.ix : this.iy) + d & 65535, op = this.fetch(); this.wz = addr;
      const x = op >> 6, y = op >> 3 & 7, z = op & 7, v = this.m[addr];
      if (x === 1) { this.bit(y, v, addr >> 8); this.t += 16; return; }
      const r = x === 0 ? this.rot(y, v) : x === 2 ? v & ~(1 << y) : v | 1 << y;
      this.wb(addr, r); if (z !== 6) this.setR(z, r); this.t += 19; return;
    }
    const op = this.fetch(); this.bumpR();
    const x = op >> 6, y = op >> 3 & 7, z = op & 7, v = this.getR(z);
    if (x === 1) { this.bit(y, v, z === 6 && !this.reference ? this.wz >> 8 : v); this.t += z === 6 ? 12 : 8; return; }
    this.setR(z, x === 0 ? this.rot(y, v) : x === 2 ? v & ~(1 << y) : v | 1 << y); this.t += z === 6 ? 15 : 8;
  }

  execED() {
    const op = this.fetch(); this.bumpR();
    const x = op >> 6, y = op >> 3 & 7, z = op & 7, p = y >> 1, q = y & 1;
    if (x === 1) {
      switch (z) {
        case 0: { const v = this.readPort(this.bc) & 255; this.wz = this.bc + 1 & 65535; if (y !== 6) this.setR(y, v); this.f = this.f & 1 | SZ53P[v]; this.t += 12; return; }
        case 1: this.writePort(this.bc, y === 6 ? 0 : this.getR(y)); this.wz = this.bc + 1 & 65535; this.t += 12; return;
        case 2: {
          const hl = this.hl, v = this.getRP(p, 0), c = this.f & 1; this.wz = hl + 1 & 65535;
          if (q === 0) {
            const r = hl - v - c;
            this.f = r >> 16 & 1 | 2 | r >> 8 & 0xA8 | (hl ^ v ^ r) >> 8 & 0x10 | (r & 65535 ? 0 : 0x40) | ((hl ^ v) & (hl ^ r) & 0x8000) >> 13;
            this.hl = r & 65535;
          } else {
            const r = hl + v + c;
            this.f = r >> 16 & 1 | r >> 8 & 0xA8 | (hl ^ v ^ r) >> 8 & 0x10 | (r & 65535 ? 0 : 0x40) | ((hl ^ r) & (v ^ r) & 0x8000) >> 13;
            this.hl = r & 65535;
          }
          this.t += 15; return;
        }
        case 3: {
          const a = this.fetch16(); this.wz = a + 1 & 65535;
          if (q === 0) this.ww(a, this.getRP(p, 0)); else this.setRP(p, this.rw(a), 0);
          this.t += 20; return;
        }
        case 4: { const v = this.a; this.a = 0; this.sub8(v, 0); this.t += 8; return; }
        case 5: this.pc = this.pop(); this.wz = this.pc; this.iff1 = this.iff2; this.t += 14; return;
        case 6: this.im = [0, 0, 1, 2][y & 3]; this.t += 8; return;
        default:
          switch (y) {
            case 0: this.i = this.a; this.t += 9; return;
            case 1: this.r = this.a; this.t += 9; return;
            case 2: this.a = this.i; this.t += 9; this.f = this.f & 1 | SZ53[this.a] | (this.iff2 && !this.inIntWindow() ? 4 : 0); return;
            case 3: this.a = this.r; this.t += 9; this.f = this.f & 1 | SZ53[this.a] | (this.iff2 && !this.inIntWindow() ? 4 : 0); return;
            case 4: { const hl = this.hl, v = this.m[hl]; this.wb(hl, (this.a << 4 | v >> 4) & 255); this.a = this.a & 0xF0 | v & 15; this.f = this.f & 1 | SZ53P[this.a]; this.wz = hl + 1 & 65535; this.t += 18; return; }
            case 5: { const hl = this.hl, v = this.m[hl]; this.wb(hl, (v << 4 | this.a & 15) & 255); this.a = this.a & 0xF0 | v >> 4; this.f = this.f & 1 | SZ53P[this.a]; this.wz = hl + 1 & 65535; this.t += 18; return; }
            default: this.t += 8; return;
          }
      }
    }
    if (x === 2 && z <= 3 && y >= 4) { this.block(y, z); return; }
    this.t += 8;
  }

  block(y, z) {
    const inc = y & 1 ? -1 : 1, repeat = y >= 6;
    let again = false; this.t += 16;
    if (z === 0) {
      const v = this.m[this.hl]; this.wb(this.de, v);
      this.hl = this.hl + inc & 65535; this.de = this.de + inc & 65535; this.bc = this.bc - 1 & 65535;
      const n = v + this.a & 255;
      this.f = this.f & 0xC1 | (this.bc ? 4 : 0) | n & 8 | (n & 2) << 4;
      again = repeat && this.bc !== 0;
    } else if (z === 1) {
      const v = this.m[this.hl], r = this.a - v & 255, h = (this.a ^ v ^ r) & 0x10;
      this.hl = this.hl + inc & 65535; this.bc = this.bc - 1 & 65535;
      const n = r - (h ? 1 : 0) & 255;
      this.f = this.f & 1 | 2 | h | SZ53[r] & 0xC0 | (this.bc ? 4 : 0) | n & 8 | (n & 2) << 4;
      this.wz = this.wz + inc & 65535;
      again = repeat && this.bc !== 0 && r !== 0;
    } else if (z === 2) {
      const v = this.readPort(this.bc) & 255; this.wz = this.bc + inc & 65535;
      this.wb(this.hl, v); this.b = this.b - 1 & 255; this.hl = this.hl + inc & 65535;
      const k = v + (this.c + inc & 255); this.blockSum = k;
      this.f = SZ53[this.b] | (v & 0x80 ? 2 : 0) | (k > 255 ? 0x11 : 0) | SZ53P[k & 7 ^ this.b] & 4;
      again = repeat && this.b !== 0;
    } else {
      const v = this.m[this.hl]; this.b = this.b - 1 & 255;
      this.writePort(this.bc, v); this.hl = this.hl + inc & 65535; this.wz = this.bc + inc & 65535;
      const k = v + this.l; this.blockSum = k;
      this.f = SZ53[this.b] | (v & 0x80 ? 2 : 0) | (k > 255 ? 0x11 : 0) | SZ53P[k & 7 ^ this.b] & 4;
      again = repeat && this.b !== 0;
    }
    if (again) {
      this.pc = this.pc - 2 & 65535; this.t += 5;
      if (z <= 1) { this.wz = this.pc + 1 & 65535; this.f = this.f & 0xD7 | this.pc >> 8 & 0x28; }
      else {
        // A repeating block I/O instruction leaves these flags while it loops.
        const b = this.b, n = this.f & 2, c = this.f & 1, j = this.blockSum;
        let h = 0, par;
        if (c) {
          if (n) { h = (b & 15) === 0 ? 0x10 : 0; par = j & 7 ^ b ^ (b - 1 & 7); }
          else { h = (b & 15) === 15 ? 0x10 : 0; par = j & 7 ^ b ^ (b + 1 & 7); }
        } else par = j & 7 ^ b ^ b & 7;
        this.f = b & 0x80 | this.pc >> 8 & 0x28 | h | SZ53P[par & 255] & 4 | n | c;
      }
    }
  }
}
