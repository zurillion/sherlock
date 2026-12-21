// Evidence for the cassette path: runs SAVE and LOAD in the JavaScript Z80 with
// the ROM tape routines served from a TAP file, and records which instructions
// of the tape code executed, the header written and what the block restores.
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { OriginalGame, tapBlocks, tapBytes } from '../original/bridge.mjs';
const root = new URL('../', import.meta.url), hex4 = v => v.toString(16).toUpperCase().padStart(4, '0');
const image = await readFile(new URL('original/game-entry.bin', root)), entry = JSON.parse(await readFile(new URL('original/game-entry.json', root)));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const REGIONS = [[0xB0D7, 0xB0FD], [0xC040, 0xC0A5], [0xC0DF, 0xC0FE], [0xA0E7, 0xA0F7]];
function watch(game) {
  const seen = new Set(), calls = [];
  game.observer = (pc, cpu, m) => {
    if (REGIONS.some(([a, b]) => pc >= a && pc < b)) seen.add(pc);
    if (pc === 0x04C2 || pc === 0x0556) calls.push({ rom: hex4(pc), flag: cpu.a, carry: cpu.f & 1, ix: hex4(cpu.ix), de: hex4(cpu.de) });
  };
  return { seen, calls };
}
const text = out => out.messages.map(m => m.text).filter(Boolean).join(' ').replace(/\s+/g, ' ');
const game = new OriginalGame(image, entry, { seed: 7 });
for (const line of ['OPEN DOOR', 'YOUR', 'W', 'D']) game.command(line);
const before = { clock: game.clock().label, room: game.room, iy: null };
let w = watch(game); const saved = game.saveTape(), blocks = tapBlocks(saved.tap);
const save = { clock_before: before.clock, clock_after: game.clock().label, messages: text(saved), rom_calls: w.calls, executed: [...w.seen].sort((a, b) => a - b).map(hex4),
  header: [...blocks[0].data].map(v => v.toString(16).padStart(2, '0')).join(' '), data_bytes: blocks[1].data.length, saved_iy: hex4(blocks[1].data[0x9FD4 - 0x840B] | blocks[1].data[0x9FD5 - 0x840B] << 8), tap_bytes: saved.tap.length, tap_sha256: sha(saved.tap) };
// A verify that reads something else: the TAPE ERROR path at C098.
const failing = new OriginalGame(image, entry, { seed: 7 }); for (const line of ['OPEN DOOR', 'YOUR', 'W', 'D']) failing.command(line);
w = watch(failing); const sa = failing.tapeSave.bind(failing); failing.tapeSave = () => { sa(); failing.tapeIn = [{ flag: 0, data: new Uint8Array(17) }]; };
const bad = failing.command('SAVE');
const error = { messages: text(bad), executed_error_path: [...w.seen].filter(pc => pc >= 0xC098 && pc < 0xC0A5).map(hex4), rom_calls: w.calls, game_continues: failing.command('LOOK').outcome };
// LOAD in the same game after playing on, and in a fresh machine.
for (const line of ['S', 'WAIT', 'WAIT']) game.command(line);
w = watch(game); const loaded = game.loadTape(saved.tap, { seed: 9 });
const other = new OriginalGame(image, entry, { seed: 200 }); other.loadTape(saved.tap, { seed: 9 });
const same = Buffer.compare(Buffer.from(other.m), Buffer.from(game.m)) === 0;
const load = { messages: text(loaded), rom_calls: [...w.calls], executed: [...w.seen].sort((a, b) => a - b).map(hex4), clock: game.clock().label, room: game.room, seed_after: game.seed,
  cursor_after: hex4(game.m[0xA039] | game.m[0xA03A] << 8), fresh_machine_block_identical: Buffer.compare(Buffer.from(other.m.slice(0x840B, 0xA01F)), Buffer.from(game.m.slice(0x840B, 0xA01F))) === 0, fresh_machine_whole_memory_identical: same,
  next_commands_identical: ['LOOK', 'S', 'WAIT'].every(line => JSON.stringify(other.command(line)) === JSON.stringify(game.command(line))) };
game.command('QUIT'); const ended = game.ended; game.loadTape(saved.tap, { seed: 9 });
const report = { format: 1, image_sha256: sha(image), save, tape_error: error, load, after_quit: { ended, resumed_clock: game.clock().label, ended_after_load: game.ended }, tap_roundtrip: Buffer.compare(Buffer.from(tapBytes(blocks)), Buffer.from(saved.tap)) === 0 };
if (process.argv.includes('--write')) await writeFile(new URL('results/original-tape/verification.json', root), JSON.stringify(report, null, 1) + '\n');
console.log(JSON.stringify(report, null, 1));
