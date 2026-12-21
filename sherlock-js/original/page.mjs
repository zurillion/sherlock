// Entry point of the page when ?engine=original: loads the emulator, the
// memory image and the entry registers, hands the page a session factory and
// only then starts the shared interface in src/app.mjs.
import { OriginalSession, originalStatus } from './session.mjs';

const load = async (url, read) => { const response = await fetch(url); if (!response.ok) throw Error('File del programma originale non disponibile: ' + url); return read(response); };
try {
  const [image, entry] = await Promise.all([
    load(new URL('./game-entry.bin', import.meta.url), async r => new Uint8Array(await r.arrayBuffer())),
    load(new URL('./game-entry.json', import.meta.url), r => r.json()),
  ]);
  globalThis.sherlockEngine = { name: 'original', status: originalStatus, create: data => new OriginalSession(data, image, entry, { seed: 1 }) };
  await import('../src/app.mjs');
} catch (error) {
  document.getElementById('engine-hint').textContent = 'Impossibile avviare il programma originale: ' + error.message;
  throw error;
}
