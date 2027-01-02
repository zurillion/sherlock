// The split screen: the picture of the place above, the text and the prompt
// below. The rules are the ones of src/, through the same session as the page.
import { ClientSession } from '../src/session.mjs';
import { Game } from '../src/game.mjs';
import { isQuestion } from '../src/command-window.mjs';
import { commandWords, completeField } from '../src/completion.mjs';
import { IdleClock, IDLE_KEY, IDLE_TURN } from '../src/idle-clock.mjs';
import { lensIn } from './lens.mjs';
import { createPicture, loadScenes, read } from './picture.mjs';
import { NIGHTS, NIGHT_HINT, NIGHT_KEY, tidy } from './stage.mjs';
import { keepLine, putName } from './pointing.mjs';
import { BALLOONS_KEY, balloonsIn, rememberedBox, rememberedMenu } from './balloons.mjs';
import { HINTS_KEY, caseOf } from './inquiry.mjs';
import { timetableButton } from './timetable.mjs';
import { endingOver } from './ending.mjs';
import { waitButtons, waitCommand } from './waiting.mjs';
import { speaker } from './area/live.mjs';

const $ = id => document.getElementById(id), KEY = 'sherlock-illustrated-tab-v1', PROMPT = 'What now?';
const json = async url => { const r = await fetch(url); if (!r.ok) throw Error(`${url}: ${r.status}`); return r.json(); };
const seed = () => Math.floor(Math.random() * 256), options = { npc_profile: 'world-v5', random_model: 'substitute' }, rules = () => NIGHTS[$('night').value].rules;
const voice = speaker(); // For the models, in a window of their own.
const talk = balloonsIn($('picture'), () => $('balloons').checked, lensIn($('picture'), read), groups => draw.keep(groups), part => draw.act(part));
const ending = endingOver($('picture'), { again: () => $('restart').click(), load: () => $('load').click(), drawn: () => drawn });
let session, draw, drawn, state, rows = [], history = [], at = 0, busy = true, question = null, waiting = false, interrupt = false, words = [], theCase = null;

// --- Text ----------------------------------------------------------------
function print(kind, text, keep = true) {
  if (!text?.trim()) return; const row = document.createElement('p'); row.className = kind; row.textContent = text; $('log').append(row);
  if (keep) rows = [...rows, { kind, text }].slice(-200); return row;
}
function ask(row) { question = row; $('prompt').textContent = row ?? PROMPT; }
function show(messages) {
  for (const m of messages) {
    // The question of an incomplete command becomes the prompt of its answer.
    if (isQuestion(m)) ask(tidy(m.text).trim()); else { print(m.kind, m.kind === 'system' ? m.text : tidy(m.text)); draw.hear(m.text); }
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
  state = next; $('place').textContent = state.name; $('clock').textContent = state.clock.label; drawn = draw(state, session.game.world.entities); voice.tell(state, session.game.world.entities);
}
function setBusy(value) {
  busy = value; const ended = Boolean(state?.game_over); ending(value || !ended ? null : state.game_over);
  // While a WAIT runs the field stays alive: Enter interrupts it.
  $('command').disabled = !state || ended; $('command').readOnly = value; $('form').hidden = ended || value;
  $('save').disabled = $('load').disabled = value || !state; $('restart').disabled = value; $('night').disabled = value || !state; canWait(Boolean(state) && !value && !ended);
}
function remember() {
  try { sessionStorage.setItem(KEY, JSON.stringify({ game: session.game.dump(), rows, history, question })); }
  catch { /* The game goes on; it just will not survive a reload. */ }
}
/** The balloons, once the picture is there. */
async function tell(messages) { waiting = false; await drawn; await talk.after(messages, session.game.world.entities); }
/** Plays a command, or gives the turn up without one (null): a question then goes on waiting for its answer. */
async function run(command, turn = { idle: true }) {
  if (busy || state.game_over) return; const idle = command === null, last = $('log').lastElementChild;
  let first = idle ? null : print('command', `${question ?? PROMPT} ${command}`); if (command) history = [...history, command].slice(-200); at = history.length;
  if (!idle) { ask(null); $('command').value = ''; } interrupt = false; setBusy(true); draw.begin(); if (first) reveal(first);
  try {
    let r = await session.request('start-command', idle ? turn : { command });
    for (;;) {
      // In a hurry nobody talks: TURBO is for what one does not want to follow.
      if (r.state && !r.turbo) { await drawn; await talk.before(r.messages, r.state, session.game.world.entities); }
      if (r.state) update(r.state); else if (r.clock) { state = { ...state, clock: r.clock }; update(state); }
      show(r.messages); first ??= last ? last.nextElementSibling : $('log').firstElementChild; if (first) reveal(first); if (!r.running) remember(); if (!r.turbo) { await tell(r.messages); draw.left(r.messages); } if (!r.running) break;
      waiting = Boolean(r.can_interrupt); await new Promise(done => setTimeout(done, r.turbo ? 0 : 100));
      const stop = interrupt; interrupt = false; r = await session.request('continue-command', { job: r.job, interrupt: stop });
    }
    if (state.game_over) print('system', 'Partita terminata. Premi Ricomincia per una nuova partita.');
  } catch (error) { print('system', error.message); }
  waiting = false; setBusy(false); if (first) reveal(first); remember(); focus();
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
$('model').onclick = () => { open(`./model-3d.html?game=${voice.id}`, 'sherlock-model'); }; $('save').onclick = save; $('load').onclick = choose; timetableButton($('times'), focus); const canWait = waitButtons($('clock'), minutes => point.exit(waitCommand(minutes, state.clock)));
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
  const r = await session.request('reset', { ...options, seed: seed() }); begin(r.messages); update(r.state); remember(); reveal(); await tell(r.messages); setBusy(false); focus();
};
$('form').onsubmit = event => {
  event.preventDefault(); const command = $('command').value.trim();
  if (!command && !question) { if (!atEnd()) page(); return; }
  run(command);
};
$('command').onkeydown = event => {
  if (event.key === 'Enter' && event.shiftKey && !event.isComposing && !$('command').value.trim()) { event.preventDefault(); if (!event.repeat) run(null); return; }
  if ($('tab').checked) completeField(event, words, { first: ['turbo'] });
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return; event.preventDefault();
  at = Math.max(0, Math.min(history.length, at + (event.key === 'ArrowUp' ? -1 : 1))); $('command').value = history[at] ?? '';
};
addEventListener('keydown', event => { if (event.key === 'Enter' && !event.repeat && waiting) { event.preventDefault(); interrupt = true; } }, true);
// The same choice as in the general page.
const TAB = 'sherlock-tab-completion'; try { $('tab').checked = localStorage.getItem(TAB) !== 'false'; } catch { /* No storage. */ }
$('tab').onchange = () => { try { localStorage.setItem(TAB, String($('tab').checked)); } catch { /* It just will not be remembered. */ } focus(); };
// A minute without touching anything, if the option is on: a line half written stays. Not while there is text to read.
const clock = new IdleClock({ elapsed: () => run(null, IDLE_TURN), ready: () => $('idle').checked && Boolean(state) && !busy && !state.game_over && $('more').hidden && document.hasFocus() && !document.querySelector('dialog[open]') }).start();
try { $('idle').checked = localStorage.getItem(IDLE_KEY) === 'true'; } catch { /* No storage. */ }
rememberedBox($('balloons'), BALLOONS_KEY, focus); rememberedBox($('hints'), HINTS_KEY, focus);
// Which of the two nights it is: the picture and the rule of the lamp go together.
$('night').append(...Object.entries(NIGHTS).map(([key, { name }]) => new Option(name, key))); $('night').closest('label').title = NIGHT_HINT;
rememberedMenu($('night'), NIGHT_KEY, () => { update(session.request('rules', rules()).state); remember(); focus(); });
$('idle').onchange = () => { try { localStorage.setItem(IDLE_KEY, String($('idle').checked)); } catch { /* It just will not be remembered. */ } clock.touch(); focus(); };
// A click on a way out, a cab or a train is worth a command, and one on a person or on a thing writes the name; the right button opens a menu.
const point = { ready: () => Boolean(state) && !busy && !state.game_over, exit: command => keepLine($('command'), () => run(command)), person: (name, field) => putName(field ?? $('command'), name), complete: event => { if ($('tab').checked) completeField(event, words); }, hints: () => ($('hints').checked ? theCase : null) };
text.addEventListener('click', () => { if (!getSelection().toString()) focus(); });

try {
  const [data, { scenes }] = await Promise.all([json('../data/game.json'), loadScenes()]); draw = createPicture($('picture'), scenes, { point, night: () => $('night').value }); words = commandWords(data.dictionary); theCase = caseOf(data);
  session = new ClientSession(data, { ...options, ...rules(), seed: seed() }); let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(KEY)); if (saved) session.game = Game.load(data, saved.game, rules()); } catch { saved = null; sessionStorage.removeItem(KEY); }
  const now = await session.request('state');
  if (saved) { for (const { kind, text } of saved.rows) { print(kind, text); draw.hear(text); } history = saved.history; at = history.length; ask(saved.question); }
  const start = saved ? [] : [{ kind: 'narrative', text: now.opening || now.initial }]; show(start);
  update(now); if (start.length) { setBusy(true); reveal(); await tell(start); } setBusy(false); if (saved) { text.scrollTop = text.scrollHeight; more(); } else reveal(); focus();
} catch (error) { print('system', 'Impossibile avviare il gioco: ' + error.message); }
