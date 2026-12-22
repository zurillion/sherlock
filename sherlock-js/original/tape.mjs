// Cassette blocks for the two ROM routines the game calls: SA-BYTES (04C2)
// and LD-BYTES (0556). Shared by the deterministic bridge and the Spectrum.
export const SA_BYTES = 0x04C2, LD_BYTES = 0x0556;

// TAP container: each block is a two-byte length, the flag byte, the data and
// the XOR checksum of flag and data.
export function tapBlocks(bytes) {
  const blocks = [];
  for (let at = 0; at + 2 <= bytes.length;) {
    const size = bytes[at] | bytes[at + 1] << 8; at += 2;
    if (size < 2 || at + size > bytes.length) throw Error('File TAP non valido.');
    const body = bytes.subarray(at, at + size); at += size;
    let sum = 0; for (const b of body) sum ^= b;
    if (sum) throw Error('File TAP con checksum errato.');
    blocks.push({ flag: body[0], data: body.slice(1, -1) });
  }
  return blocks;
}
export function tapBytes(blocks) {
  const out = [];
  for (const { flag, data } of blocks) {
    let sum = flag; for (const b of data) sum ^= b;
    out.push(data.length + 2 & 255, data.length + 2 >> 8, flag, ...data, sum);
  }
  return Uint8Array.from(out);
}
export function isSherlockSave(blocks) {
  const header = blocks.find(b => b.flag === 0 && b.data.length === 17);
  return Boolean(header) && header.data[0] === 3 && String.fromCharCode(...header.data.subarray(1, 11)) === 'SHD V2.0  ';
}

// Both routines return to their caller with interrupts enabled (SA/LD-RET)
// and the carry flag as the result.
function leave(cpu, m, ok) {
  cpu.iff1 = cpu.iff2 = 1; cpu.a = 0; cpu.f = ok ? 1 : 0;
  cpu.pc = m[cpu.sp] | m[cpu.sp + 1 & 65535] << 8; cpu.sp = cpu.sp + 2 & 65535;
}
// SA-BYTES: A = flag, IX = start, DE = length. Returns the block written.
export function saveBlock(cpu, m) {
  const block = { flag: cpu.a, data: m.slice(cpu.ix, cpu.ix + cpu.de) };
  cpu.ix = cpu.ix + cpu.de & 65535; cpu.de = 0; leave(cpu, m, true); return block;
}
// LD-BYTES: A = flag, IX = address, DE = length, carry = LOAD, no carry =
// VERIFY. Takes blocks from the queue, skipping other flags as the ROM does
// while it searches the tape. Returns null when the tape has run out (the
// machine state is then untouched), otherwise whether the block matched.
export function loadBlock(cpu, m, queue) {
  const flag = cpu.a, load = cpu.f & 1, length = cpu.de;
  let block; do block = queue.shift(); while (block && block.flag !== flag);
  if (!block) return null;
  let ok = block.data.length === length;
  if (ok && load) m.set(block.data, cpu.ix);
  else if (ok) for (let i = 0; i < length; i++) if (m[cpu.ix + i & 65535] !== block.data[i]) { ok = false; break; }
  if (ok) { cpu.ix = cpu.ix + length & 65535; cpu.de = 0; }
  leave(cpu, m, ok); return ok;
}
