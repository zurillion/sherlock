// Measurements on the faithful Spectrum: which seeds the real start-up can
// give, how fast keys can be typed, the idle timeout and the cassette path.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { Spectrum, hostKey } from '../original/spectrum.mjs';
const root = new URL('../', import.meta.url);
const image = new Uint8Array(await readFile(new URL('original/game-entry.bin', root))), entry = JSON.parse(await readFile(new URL('original/game-entry.json', root)));
const run = (sp, frames) => { for (let i = 0; i < frames; i++) sp.frame(); };
const type = (sp, text, settle = 300) => { sp.queueText(text); while (sp.queue.length || sp.feeding) sp.frame(); run(sp, settle); };
const clock = sp => { const s = sp.status(); return `${s.hour}:${String(s.minute).padStart(2, '0')}`; };
const start = () => { const sp = new Spectrum(image, entry); run(sp, 37); type(sp, 'y', 450); type(sp, ' '); return sp; };

// The seed is LD A,R at A05F, after the key that answers the pictures
// question: press it after 1..N frames and see what A061 stores.
const WAITS = 1024, counts = new Map(), first = [];
for (let wait = 1; wait <= WAITS; wait++) {
  const sp = new Spectrum(image, entry); run(sp, wait); sp.press('k', hostKey(wait % 2 ? 'y' : 'n'));
  for (let n = 0; sp.seed === null && n < 50; n++) sp.frame();
  counts.set(sp.seed, (counts.get(sp.seed) || 0) + 1); if (wait <= 16) first.push(sp.seed);
}
const values = [...counts.keys()].sort((a, b) => a - b), tallies = [...counts.values()];
const seeds = { key_pressed_after_frames: `1..${WAITS}`, distinct: values.length, lowest: values[0], highest: values.at(-1), above_127: values.filter(v => v > 127).length, fewest_per_seed: Math.min(...tallies), most_per_seed: Math.max(...tallies), first_sixteen: first, entry_r: entry.registers.r };

const typing = [];
for (const [hold, gap] of [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [3, 10], [1, 15]]) {
  const sp = start();
  for (const c of 'open your door') { sp.press('k', hostKey(c)); run(sp, hold); sp.release('k'); run(sp, gap); }
  let text = ''; for (let a = 0x5B00; sp.m[a] >= 32 && sp.m[a] < 127; a++) text += String.fromCharCode(sp.m[a]);
  typing.push({ frames_down: hold, frames_up: gap, characters_per_second: +(50 / (hold + gap)).toFixed(1), received: text, complete: text === 'OPEN YOUR DOOR' });
}

const idle = start(), from = clock(idle), changes = []; let frames = 0;
while (changes.length < 4 && frames < 6000) { idle.frame(); frames++; if (clock(idle) !== (changes.at(-1)?.clock ?? from)) changes.push({ frames, clock: clock(idle) }); }

const sp = start(); let tap = null; sp.onSave = bytes => { tap = bytes; };
type(sp, 'open door\n'); type(sp, 'your\n'); type(sp, 'w\n', 500); type(sp, 'save\n'); type(sp, ' '); type(sp, ' ');
const saved = { clock: clock(sp), room: sp.status().room, tap_bytes: tap.length };
type(sp, 'd\n', 600); const moved = sp.status().room; type(sp, 'load\n', 400); type(sp, 'n', 500); type(sp, ' ');
const tape = { saved, room_before_load: moved, after_load: { clock: clock(sp), room: sp.status().room, seed_samples: sp.seeds, new_seed: sp.seed } };
sp.ejectTape(); sp.queueText('load\n'); run(sp, 600); tape.without_cassette = { machine_stopped: sp.waitingTape, pc: sp.cpu.pc.toString(16).toUpperCase() };

const report = { format: 1, image_sha256: createHash('sha256').update(image).digest('hex'), frame_tstates: 69888, seeds, typing, idle: { from, changes }, tape };
if (process.argv.includes('--write')) { await mkdir(new URL('results/original-spectrum/', root), { recursive: true }); await writeFile(new URL('results/original-spectrum/verification.json', root), JSON.stringify(report, null, 1) + '\n'); }
console.log(JSON.stringify(report, null, 1));
