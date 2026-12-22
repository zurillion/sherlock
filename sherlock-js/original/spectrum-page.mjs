// The page of the faithful Spectrum: runs the machine in real time, paints
// its video memory, passes the host keyboard to the matrix and turns the
// cassette into TAP files.
import { Spectrum, hostKey, WIDTH, HEIGHT } from './spectrum.mjs';

const $ = id => document.getElementById(id), KEY = 'sherlock-spectrum-tab-v1', DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const base64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
const bytesOf = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
const notice = text => { $('notice').textContent = text; };

$('engine-select').addEventListener('change', () => {
  const engine = $('engine-select').value; if (engine === 'spectrum') return;
  const target = new URL('./', window.location.href); if (engine === 'original') target.searchParams.set('engine', 'original');
  window.location.assign(target.href);
});
window.addEventListener('pageshow', () => { $('engine-select').value = 'spectrum'; });

const load = async (url, read) => { const response = await fetch(url); if (!response.ok) throw Error('File del programma originale non disponibile.'); return read(response); };
let machine, rooms = null;
try {
  const [image, entry] = await Promise.all([load(new URL('./game-entry.bin', import.meta.url), async r => new Uint8Array(await r.arrayBuffer())), load(new URL('./game-entry.json', import.meta.url), r => r.json())]);
  machine = new Spectrum(image, entry);
} catch (error) { notice('Impossibile avviare lo Spectrum: ' + error.message); throw error; }
// Room names are only a caption under the screen; the game does not need them.
fetch(new URL('../data/game.json', import.meta.url)).then(r => r.ok ? r.json() : null).then(data => { if (data) rooms = new Map(data.rooms.map(r => [r.id, r.name])); }).catch(() => {});

try {
  const saved = sessionStorage.getItem(KEY);
  if (saved) { const s = JSON.parse(saved); machine.restore({ ...s, ram: bytesOf(s.ram), tape: bytesOf(s.tape) }); notice('Ripresa la macchina di questa scheda.'); }
} catch (error) { machine.reset(); notice('Macchina della scheda non ripristinata: ' + error.message); }
const remember = () => { try { const s = machine.snapshot(); sessionStorage.setItem(KEY, JSON.stringify({ ...s, ram: base64(s.ram), tape: base64(s.tape) })); } catch {} };
window.addEventListener('pagehide', remember);

globalThis.sherlockSpectrum = machine;  // for inspection from the console
const canvas = $('screen'), context = canvas.getContext('2d'), picture = context.createImageData(WIDTH, HEIGHT), pixels = new Uint32Array(picture.data.buffer);
let paused = false, last = null, owed = 0;
function show() {
  const s = machine.status();
  machine.render(pixels); context.putImageData(picture, 0, 0);
  $('clock').textContent = `${DAYS[s.day % 7]} ${String(s.hour).padStart(2, '0')}:${String(s.minute).padStart(2, '0')}${s.period}`;
  $('room').textContent = String(s.room).padStart(3, '0') + (rooms?.get(s.room) ? ' · ' + rooms.get(s.room) : '');
  $('seed').textContent = s.seed === null ? 'non ancora: premi un tasto' : String(s.seed); $('generator').textContent = String(s.generator); $('frames').textContent = String(s.frames);
  paintKeys();
  $('tape').textContent = machine.tape.length ? 'inserito' : 'nessuno'; $('eject-tape').hidden = !machine.tape.length; $('tape-wait').hidden = !machine.waitingTape;
}
// Real time: one frame every 20 ms, times the chosen speed. A tab that was
// hidden does not replay the time it missed.
// Deferred key releases are applied frame by frame, so that a burst of frames
// after a slow repaint cannot stretch a tap into an auto-repeat.
function settle() { for (const code of releases) if (machine.frames - pressedAt.get(code) >= MIN_HOLD) { releases.delete(code); letGo(code); } }
function tick(now) {
  if (last !== null && !paused) {
    owed = Math.min(owed + (now - last) / 20 * Number($('speed').value), 40);
    while (owed >= 1) { owed -= 1; if (!machine.frame()) { owed = 0; break; } settle(); }
  }
  settle(); last = now; show(); requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// The host keyboard. Keys are tracked by physical key, so a release always
// matches its press even when Shift changed the character in between.
const MIN_HOLD = 3, pressedAt = new Map(), releases = new Set();
const typing = event => document.activeElement === canvas || document.activeElement === document.body;
document.addEventListener('keydown', event => {
  if (!typing(event) || event.metaKey) return;
  const entry = hostKey(event.key); if (!entry) return;
  event.preventDefault(); if (event.repeat) return;
  if ($('assist').checked) { if (!['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) machine.queueKey(entry); return; }
  releases.delete(event.code); pressedAt.set(event.code, machine.frames); machine.press(event.code, entry);
});
// The ROM looks at the keyboard once per frame: a key released sooner than
// that would never be seen, so every press lasts at least three frames.
document.addEventListener('keyup', event => {
  if (!pressedAt.has(event.code)) return;
  if (machine.frames - pressedAt.get(event.code) >= MIN_HOLD) letGo(event.code); else releases.add(event.code);
});
function letGo(code) { pressedAt.delete(code); machine.release(code); if (code.startsWith('pad:')) unlatch(); }

// The drawn keyboard. Each key group of the picture (id="key-...") is a key
// of the matrix: the mouse presses it, and whatever is down in the matrix,
// from any source, is shown pressed. The two shift keys latch on a click,
// because a mouse cannot hold two keys, and let go after the next key.
const PAD = { caps: 'SHIFT', symbol: 'SYM', enter: 'ENTER', space: 'SPACE' }, LATCHING = ['SHIFT', 'SYM'];
const pads = new Map(), latched = new Set(); let shown = '';
function unlatch() { for (const name of latched) machine.release('latch:' + name); latched.clear(); }
function paintKeys() {
  if (!pads.size) return;
  const down = new Set([...machine.pressed(), ...latched]), key = [...down].sort().join(' ');
  if (key === shown) return; shown = key;
  for (const [name, group] of pads) group.classList.toggle('down', down.has(name));
}
function padDown(name, event) {
  event.preventDefault(); canvas.focus({ preventScroll: true });
  const assist = $('assist').checked;
  if (LATCHING.includes(name)) {
    if (latched.has(name)) { latched.delete(name); machine.release('latch:' + name); }
    else { latched.add(name); if (!assist) machine.press('latch:' + name, { keys: [name] }); }
    return;
  }
  if (assist) { machine.queueKey({ keys: [...latched, name] }); latched.clear(); return; }
  const code = 'pad:' + name; releases.delete(code); pressedAt.set(code, machine.frames); machine.press(code, { keys: [name] });
  try { event.currentTarget.setPointerCapture(event.pointerId); } catch {}
}
function padUp(name) {
  const code = 'pad:' + name; if (!pressedAt.has(code)) return;
  if (machine.frames - pressedAt.get(code) >= MIN_HOLD) letGo(code); else releases.add(code);
}
fetch(new URL('./zx-spectrum-48k.svg', import.meta.url)).then(r => r.ok ? r.text() : Promise.reject(Error('disegno non disponibile'))).then(text => {
  const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
  if (svg.localName !== 'svg' || svg.querySelector('script, foreignObject')) throw Error('disegno non valido');
  svg.removeAttribute('width'); svg.removeAttribute('height');
  $('keyboard').replaceChildren(document.importNode(svg, true));
  for (const group of $('keyboard').querySelectorAll('g[id^="key-"]')) {
    const id = group.id.slice(4), name = PAD[id] ?? id.toUpperCase();
    group.classList.add('key'); pads.set(name, group);
    // A rim around the key's well, lit while the key is down.
    const rim = group.querySelector('rect').cloneNode(); rim.setAttribute('class', 'rim'); rim.setAttribute('fill', 'none'); group.append(rim);
    group.addEventListener('pointerdown', event => padDown(name, event));
    for (const type of ['pointerup', 'pointercancel']) group.addEventListener(type, () => padUp(name));
  }
}).catch(error => { $('keyboard').textContent = 'Tastiera non disegnata: ' + error.message; });
$('assist').addEventListener('change', () => { unlatch(); canvas.focus(); });
window.addEventListener('blur', () => { releases.clear(); pressedAt.clear(); latched.clear(); machine.releaseAll(); });
canvas.addEventListener('click', () => canvas.focus());

machine.onSave = tap => {
  const s = machine.status(), url = URL.createObjectURL(new Blob([tap], { type: 'application/octet-stream' })), link = document.createElement('a');
  link.href = url; link.download = `sherlock-${DAYS[s.day % 7]}-${String(s.hour).padStart(2, '0')}-${String(s.minute).padStart(2, '0')}${s.period}.tap`; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  notice('Il gioco ha scritto il nastro: file TAP scaricato. Resta inserito per la verifica.');
};
const chooseTape = () => { $('tape-file').value = ''; $('tape-file').click(); };
$('load-tape').onclick = chooseTape; $('tape-wait-load').onclick = chooseTape;
$('tape-file').onchange = async () => {
  const file = $('tape-file').files[0]; if (!file) return;
  try { if (file.size > 1000000) throw Error('File troppo grande.'); const waiting = machine.waitingTape; machine.insertTape(new Uint8Array(await file.arrayBuffer())); notice(`Nastro inserito: ${file.name}.` + (waiting ? ' Il gioco lo sta caricando.' : ' Scrivi LOAD per caricarlo.')); }
  catch (error) { notice(error.message); }
  canvas.focus();
};
$('eject-tape').onclick = () => { machine.ejectTape(); notice('Nastro tolto.'); canvas.focus(); };
$('reset').onclick = () => { machine.reset(); try { sessionStorage.removeItem(KEY); } catch {} notice('Macchina riavviata: premi un tasto (N = senza immagini).'); canvas.focus(); };
$('pause').onclick = () => { paused = !paused; $('pause').setAttribute('aria-pressed', String(paused)); $('pause').textContent = paused ? 'Riprendi' : 'Pausa'; canvas.focus(); };
$('speed').onchange = () => canvas.focus();
canvas.focus();
