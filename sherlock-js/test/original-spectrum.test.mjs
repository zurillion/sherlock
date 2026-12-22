// The faithful Spectrum: the original program with the ROM's own keyboard
// interrupt, real frames and the cassette as TAP blocks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Spectrum, hostKey, KEY, WIDTH, HEIGHT } from '../original/spectrum.mjs';
import { OriginalGame } from '../original/bridge.mjs';
import { tapBlocks } from '../original/tape.mjs';

const root = new URL('../', import.meta.url);
const image = new Uint8Array(await readFile(new URL('original/game-entry.bin', root))), entry = JSON.parse(await readFile(new URL('original/game-entry.json', root)));
const run = (sp, frames) => { for (let i = 0; i < frames; i++) sp.frame(); };
const type = (sp, text, settle = 300) => { sp.queueText(text); let guard = 0; while ((sp.queue.length || sp.feeding) && guard++ < 5000) sp.frame(); assert(guard < 5000, 'keys were not taken'); run(sp, settle); };
const clock = sp => { const s = sp.status(); return `${s.hour}:${String(s.minute).padStart(2, '0')}`; };
const start = () => { const sp = new Spectrum(image, entry); run(sp, 37); type(sp, 'y', 450); type(sp, ' '); return sp; };

test('Host keys reach the matrix as the Spectrum combinations', () => {
  const sp = new Spectrum(image, entry);
  sp.press('KeyA', hostKey('a')); assert.equal(sp.readPort(0xFDFE) & 0x1F, 0x1E); assert.equal(sp.readPort(0xFEFE) & 0x1F, 0x1F);
  sp.release('KeyA'); assert.equal(sp.readPort(0x00FE) & 0x1F, 0x1F);
  // A quote typed as Shift+2: SYMBOL SHIFT + P, and CAPS SHIFT is not passed on.
  sp.press('ShiftLeft', hostKey('Shift')); sp.press('Digit2', hostKey('"'));
  assert.equal(sp.readPort(0xDFFE) & 1, 0); assert.equal(sp.readPort(0x7FFE) & 2, 0); assert.equal(sp.readPort(0xFEFE) & 1, 1);
  assert.deepEqual(sp.pressed().sort(), ['P', 'SYM']);
  sp.release('Digit2'); assert.equal(sp.readPort(0xFEFE) & 1, 0); assert.deepEqual(sp.pressed(), ['SHIFT']);
  assert.deepEqual(hostKey('Backspace').keys, ['SHIFT', '0']); assert.equal(hostKey('F5'), null); assert.equal(Object.keys(KEY).length, 40);
});

test('The drawn keyboard has one group for each of the forty keys and no script', async () => {
  const svg = await readFile(new URL('original/zx-spectrum-48k.svg', root), 'utf8'), page = await readFile(new URL('original/spectrum-page.mjs', root), 'utf8');
  const alias = Object.fromEntries([...page.match(/const PAD = \{([^}]*)\}/)[1].matchAll(/(\w+): '(\w+)'/g)].map(m => [m[1], m[2]]));
  const names = [...svg.matchAll(/<g id="key-([a-z0-9]+)"/g)].map(m => alias[m[1]] ?? m[1].toUpperCase());
  assert.deepEqual(names.sort(), Object.keys(KEY).sort());
  assert.doesNotMatch(svg, /<script|<foreignObject|\son[a-z]+=|href=/i);
});

test('The machine waits for a key, samples the seed from R and plays through the real keyboard', () => {
  const sp = new Spectrum(image, entry); run(sp, 200);
  assert.equal(sp.seed, null); assert.equal(sp.cpu.pc, 0xC42B);  // halted in the key poll of the pictures question
  type(sp, 'y', 450); assert(sp.seed >= 0 && sp.seed < 128); assert.equal(clock(sp), '8:00');
  type(sp, ' ');
  type(sp, 'open door\n'); type(sp, 'your\n'); type(sp, 'w\n', 500);
  assert.equal(sp.status().room, 7); assert.equal(clock(sp), '8:03');
  const pixels = new Uint32Array(WIDTH * HEIGHT); sp.render(pixels);
  assert.equal(pixels[0], pixels[WIDTH * HEIGHT - 1]); assert(new Set(pixels).size >= 2);
});

test('Keys typed by hand: a fast typist loses letters, as on the machine', () => {
  const typed = (hold, gap) => {
    const sp = start();
    for (const c of 'look around') { sp.press('k', hostKey(c)); run(sp, hold); sp.release('k'); run(sp, gap); }
    let text = ''; for (let a = 0x5B00; sp.m[a] >= 32 && sp.m[a] < 127; a++) text += String.fromCharCode(sp.m[a]);
    return text;
  };
  assert.equal(typed(5, 5), 'LOOK AROUND');
  assert.notEqual(typed(2, 2), 'LOOK AROUND');
});

test('With no key the game waits about a minute, then lets time pass by itself', () => {
  const sp = start(); let frames = 0;
  while (clock(sp) === '8:01' && frames < 4000) { sp.frame(); frames++; }
  assert(frames > 2500 && frames < 3200, String(frames));
});

test('SAVE writes a TAP, LOAD stops for the cassette and the block resumes the game', () => {
  const sp = start(); let tap = null; sp.onSave = bytes => { tap = bytes; };
  type(sp, 'open door\n'); type(sp, 'your\n'); type(sp, 'w\n', 500);
  type(sp, 'save\n'); assert.equal(tap, null); type(sp, ' '); assert.equal(tap.length, 7213); type(sp, ' ');
  assert.deepEqual(tapBlocks(tap).map(b => [b.flag, b.data.length]), [[0, 17], [255, 7188]]);
  const at = clock(sp); type(sp, 'd\n', 600); assert.equal(sp.status().room, 6);
  // The cassette is still in the deck: rewound, it loads; the game then asks about pictures again.
  type(sp, 'load\n', 400); assert.equal(sp.waitingTape, false); type(sp, 'n', 500); type(sp, ' ');
  assert.equal(sp.status().room, 7); assert.equal(clock(sp), at); assert.equal(sp.seeds, 2);
  // Without a cassette the machine stops at LD-BYTES until one is inserted.
  sp.ejectTape(); sp.queueText('load\n'); run(sp, 600); assert.equal(sp.waitingTape, true); assert.equal(sp.frame(), false);
  assert.throws(() => sp.insertTape(Uint8Array.from([3, 0, 0, 1, 1])), /non contiene/);
  sp.insertTape(tap); assert.equal(sp.frame(), true);
  // The same file is a saved game for the bridge too.
  const bridge = new OriginalGame(image, entry, { seed: 1 }); bridge.loadTape(tap, { seed: 5 });
  assert.equal(bridge.room, 7); assert.equal(bridge.clock().label, 'Mon 08:04am');
});

test('A snapshot resumes the machine frame for frame', () => {
  const sp = start(); type(sp, 'look\n', 100);
  const copy = new Spectrum(image, entry); copy.restore(sp.snapshot());
  sp.queueText('wait\n'); copy.queueText('wait\n'); run(sp, 600); run(copy, 600);
  assert.deepEqual(copy.m, sp.m); assert.equal(copy.cpu.t, sp.cpu.t); assert.equal(copy.cpu.pc, sp.cpu.pc);
});
