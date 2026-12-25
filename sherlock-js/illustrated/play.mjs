// The split screen: the picture of the place above, the text and the prompt
// below. The rules are the ones of src/, through the same session as the page.
import { ClientSession } from '../src/session.mjs';
import { Game } from '../src/game.mjs';
import { isQuestion } from '../src/command-window.mjs';
import { stageOf, tidy } from './stage.mjs';

const $ = id => document.getElementById(id), KEY = 'sherlock-illustrated-tab-v1', PROMPT = 'What now?';
const json = async url => { const r = await fetch(url); if (!r.ok) throw Error(`${url}: ${r.status}`); return r.json(); };
const seed = () => Math.floor(Math.random() * 256), options = { npc_profile: 'world-v5', random_model: 'substitute' };
let session, scenes = [], state, rows = [], history = [], at = 0, busy = true, question = null, waiting = false, interrupt = false;

// --- Picture -------------------------------------------------------------
const files = new Map();
function picture(key, light) {
  const name = `${key}-${light}`;
  if (!files.has(name)) files.set(name, fetch(`images/${name}.svg`).then(r => { if (!r.ok) throw Error(r.status); return r.text(); })
    // Two pictures share the page while one fades into the other: keep their gradients apart.
    .then(svg => svg.replace(/\bid="/g, `id="${name}-`).replace(/url\(#/g, `url(#${name}-`).replace(/href="#/g, `href="#${name}-`))
    .catch(error => { files.delete(name); throw error; }));
  return files.get(name);
}
function plate({ name, light }, note) {
  const box = document.createElement('div'); box.className = `scene plate ${light}`;
  box.innerHTML = '<svg aria-hidden="true"><defs><pattern id="waves" width="48" height="26" patternUnits="userSpaceOnUse"><path d="M0 13Q12-5 24 13T48 13" fill="none" stroke="#2b1610" stroke-width="4" opacity=".55"/></pattern></defs><rect width="100%" height="100%" fill="url(#waves)"/></svg><div></div>';
  box.lastChild.append(name[0].toUpperCase() + name.slice(1)); const small = document.createElement('small'); small.textContent = note; box.lastChild.append(small); return box;
}
let shown = '', turn = 0;
function dress(stage) {
  const root = [...$('picture').querySelectorAll('.scene')].at(-1); if (!root) return;
  for (const g of root.querySelectorAll('[data-object]')) g.style.display = stage.present(+g.dataset.object) ? '' : 'none';
  for (const g of root.querySelectorAll('[data-gate]')) g.setAttribute('display', (g.dataset.state === 'open') === stage.open(+g.dataset.gate) ? 'inline' : 'none');
  for (const g of root.querySelectorAll('[data-hand]')) g.setAttribute('transform', `rotate(${g.dataset.hand === 'hour' ? (stage.hour % 12) * 30 + stage.minute / 2 : stage.minute * 6})`);
}
async function draw() {
  const stage = stageOf(state, session.game.world.entities, scenes), want = stage.key ? `${stage.key}-${stage.light}` : `plate-${state.room}-${stage.light}`;
  $('picture').setAttribute('aria-label', stage.name);
  if (want === shown) { dress(stage); return; }
  const mine = ++turn; shown = want; let layer;
  if (stage.key) {
    try { const svg = await picture(stage.key, stage.light); layer = document.createElement('div'); layer.className = 'scene'; layer.innerHTML = svg; }
    catch { layer = plate(stage, 'L’immagine non si è caricata.'); if (mine === turn) shown = ''; }
  } else layer = plate(stage, 'Immagine non ancora disegnata');
  if (mine !== turn) return;
  const old = [...$('picture').querySelectorAll('.scene')]; $('picture').append(layer);
  // The state may have moved on while the file was loading.
  dress(stageOf(state, session.game.world.entities, scenes)); setTimeout(() => old.forEach(o => o.remove()), 500);
  for (const e of state.exits) { const next = scenes.find(s => s.room === e.target); if (next) picture(next.key, stage.light).catch(() => {}); }
}

// --- Text ----------------------------------------------------------------
function print(kind, text, keep = true) {
  if (!text?.trim()) return; const row = document.createElement('p'); row.className = kind; row.textContent = text; $('log').append(row);
  if (keep) rows = [...rows, { kind, text }].slice(-200); return row;
}
function ask(row) { question = row; $('prompt').textContent = row ?? PROMPT; }
function show(messages) {
  for (const m of messages) {
    // The question of an incomplete command becomes the prompt of its answer.
    if (isQuestion(m)) ask(tidy(m.text).trim()); else print(m.kind, m.kind === 'system' ? m.text : tidy(m.text));
  }
}
const text = $('text'), atEnd = () => text.scrollHeight - text.scrollTop - text.clientHeight < 12;
const more = () => { $('more').hidden = atEnd(); };
/** Shows an answer from its beginning, or down to the prompt when it fits. */
function reveal(from) {
  const top = from ? from.offsetTop - 10 : 0; text.scrollTop = Math.min(top, text.scrollHeight); more();
}
const page = () => { text.scrollBy({ top: text.clientHeight - 50 }); more(); };
text.addEventListener('scroll', more); addEventListener('resize', more); $('more').onclick = () => { page(); focus(); };
function focus() { if (!$('command').disabled) $('command').focus({ preventScroll: true }); }

// --- Game ----------------------------------------------------------------
function update(next) {
  state = next; $('place').textContent = state.name; $('clock').textContent = state.clock.label; draw();
}
function setBusy(value) {
  busy = value; const ended = Boolean(state?.game_over);
  // While a WAIT runs the field stays alive: Enter interrupts it.
  $('command').disabled = !state || ended; $('command').readOnly = value; $('form').hidden = ended || value;
  $('save').disabled = $('load').disabled = value || !state; $('restart').disabled = value;
}
function remember() {
  try { sessionStorage.setItem(KEY, JSON.stringify({ game: session.game.dump(), rows, history, question })); }
  catch { /* The game goes on; it just will not survive a reload. */ }
}
async function run(command) {
  if (busy || state.game_over) return;
  const first = print('command', `${question ?? PROMPT} ${command}`); if (command) history = [...history, command].slice(-200); at = history.length;
  ask(null); $('command').value = ''; interrupt = false; setBusy(true); reveal(first);
  try {
    let r = await session.request('start-command', { command });
    for (;;) {
      if (r.state) update(r.state); else if (r.clock) { state = { ...state, clock: r.clock }; update(state); }
      show(r.messages); reveal(first); if (!r.running) break;
      waiting = Boolean(r.can_interrupt); await new Promise(done => setTimeout(done, 100));
      const stop = interrupt; interrupt = false; r = await session.request('continue-command', { job: r.job, interrupt: stop });
    }
    if (state.game_over) print('system', 'Partita terminata. Premi Ricomincia per una nuova partita.');
  } catch (error) { print('system', error.message); }
  waiting = false; setBusy(false); reveal(first); remember(); focus();
  const controls = state.analysis?.outcome === 'not_translated' ? [] : state.analysis?.controls ?? [];
  if (controls.includes('save')) await save(); if (controls.includes('load')) choose();
}
function begin(messages) { $('log').replaceChildren(); rows = []; history = []; at = 0; ask(null); $('command').value = ''; show(messages); }

async function save() {
  if (busy) return; setBusy(true);
  try {
    const { save: file } = await session.request('save', { presentation: null }), link = document.createElement('a'), c = state.clock;
    link.href = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2) + '\n'], { type: 'application/json' })); link.download = `sherlock-js-${c.day}-${c.hour}-${c.minute}${c.period}.json`;
    link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000); print('system', 'Partita salvata nel file scaricato.');
  } catch (error) { print('system', error.message); }
  setBusy(false); text.scrollTop = text.scrollHeight; focus();
}
const choose = () => { if (!busy) { $('file').value = ''; $('file').click(); } };
$('save').onclick = save; $('load').onclick = choose;
$('file').onchange = async () => {
  const file = $('file').files[0]; if (!file || busy) return; setBusy(true);
  try {
    if (file.size > 20000000) throw Error('File di salvataggio troppo grande.');
    const r = await session.request('load', { save: JSON.parse(await file.text()) });
    begin(r.state.game_over ? r.state.ending_messages ?? [] : [{ kind: 'narrative', text: r.state.opening || r.state.initial }]); update(r.state); remember(); reveal();
  } catch (error) { print('system', 'Non posso caricare questo file: ' + error.message); text.scrollTop = text.scrollHeight; }
  setBusy(false); more(); focus();
};
$('restart').onclick = async () => {
  if (busy || state && !state.game_over && !confirm('Ricominciare? La partita in corso andrà persa.')) return; setBusy(true);
  const r = await session.request('reset', { ...options, seed: seed() }); begin(r.messages); update(r.state); setBusy(false); remember(); reveal(); focus();
};
$('form').onsubmit = event => {
  event.preventDefault(); const command = $('command').value.trim();
  if (!command && !question) { if (!atEnd()) page(); return; }
  run(command);
};
$('command').onkeydown = event => {
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return; event.preventDefault();
  at = Math.max(0, Math.min(history.length, at + (event.key === 'ArrowUp' ? -1 : 1))); $('command').value = history[at] ?? '';
};
addEventListener('keydown', event => { if (event.key === 'Enter' && !event.repeat && waiting) { event.preventDefault(); interrupt = true; } }, true);
text.addEventListener('click', () => { if (!getSelection().toString()) focus(); });

try {
  const [data, list] = await Promise.all([json('../data/game.json'), json('images/scenes.json')]); scenes = list.scenes;
  session = new ClientSession(data, { ...options, seed: seed() }); let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(KEY)); if (saved) session.game = Game.load(data, saved.game); } catch { saved = null; sessionStorage.removeItem(KEY); }
  const now = await session.request('state');
  if (saved) { for (const { kind, text } of saved.rows) print(kind, text); history = saved.history; at = history.length; ask(saved.question); }
  else show([{ kind: 'narrative', text: now.opening || now.initial }]);
  update(now); setBusy(false); if (saved) { text.scrollTop = text.scrollHeight; more(); } else reveal(); focus();
} catch (error) { print('system', 'Impossibile avviare il gioco: ' + error.message); }
