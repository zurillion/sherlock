// Entry point of the general page when ?engine=illustrated: the same engine and
// the same game as the JavaScript one, with the picture of the place above the
// text in the left panel. The interface, the map and the saves are src/app.mjs.
import { lensIn } from './lens.mjs';
import { createPicture, loadScenes, read } from './picture.mjs';
import { waitButtons, waitCommand } from './waiting.mjs';
import { NIGHTS, NIGHT_HINT, NIGHT_KEY, tidy } from './stage.mjs';
import { keepLine, putName } from './pointing.mjs';
import { BALLOONS_KEY, balloonsIn, rememberedBox, rememberedMenu } from './balloons.mjs';
import { HINTS_KEY, caseOf } from './inquiry.mjs';
import { timetableButton } from './timetable.mjs';
import { endingOver } from './ending.mjs';
import { speaker } from './area/live.mjs';
import { completeField } from '../src/completion.mjs';
import { TOUCH } from '../src/idle-clock.mjs';

const $ = id => document.getElementById(id), make = (tag, props) => Object.assign(document.createElement(tag), props);
const sheet = name => new Promise((done, fail) => document.head.append(make('link', { rel: 'stylesheet', href: new URL(name, import.meta.url).href, onload: done, onerror: () => fail(Error(name)) })));

/** Picture, bar with place and clock, then the text with its prompt at the end. */
function arrange() {
  const game = document.querySelector('.game'), bar = game.querySelector('.location-heading');
  const picture = make('div', { id: 'picture', className: 'picture' }); picture.setAttribute('role', 'img'); picture.setAttribute('aria-label', 'Caricamento');
  bar.before(picture); bar.append(game.querySelector('.clock'));
  const text = make('div', { id: 'stage-text' }), more = make('button', { id: 'stage-more', type: 'button', textContent: 'More', hidden: true });
  $('transcript').before(text); text.append($('transcript'), $('command-form'), more);
  document.title = 'Sherlock illustrato'; document.body.classList.add('illustrated');
  // The note goes below, so that picture and text fit the window together.
  const note = document.querySelector('.engine-contract'); document.querySelector('main').after(note);
  note.innerHTML = '<strong>Versione illustrata, in costruzione.</strong> È il motore JavaScript autonomo, con la stessa partita: passando dall’uno all’altra nel menu si continua da dove si era. Sono disegnati tutti i luoghi del gioco, ciascuno in cinque luci: alba, mattina, pomeriggio, sera e notte. Nelle immagini si può cliccare su porte, scale, strade e sentieri per prenderli (se una porta è chiusa, il primo clic la apre), sui cab e sui treni per salirci, da dentro sulla porta del treno o sui finestrini del cab per scendere, e sulle persone e sugli oggetti per scriverne il nome nel comando; in basso al centro una freccia porta alle uscite che non si vedono. Il tasto destro (o un dito tenuto premuto) apre un menu con quello che si può fare con una persona, un oggetto, una porta, e sulla strada per chiamare un cab. Con «Fumetti» quello che i personaggi dicono compare sopra la loro testa. Con «Notte: fedele» le notti sono quelle del gioco originale: case al buio, strade piene di nebbia, e la lampada a olio per vederci.';
  return picture;
}

/** For whoever checks the pictures: every place in the light that one chooses, whatever the hour. It has a row of
 *  its own under the options. The clock and the rules stay as they are. The choice lasts as long as the tab. */
function lightMenu(show, lights) {
  const KEY = 'sherlock-debug-light', label = make('label', { title: 'Mostra le immagini nella luce scelta, a qualunque ora. Ora e regole del gioco non cambiano. La notte è quella scelta in «Notte».' }), menu = make('select', { id: 'debug-light' });
  menu.append(new Option('quella dell’ora', ''), ...lights.map(l => new Option(l.name, l.key))); label.append('Debug, luce: ', menu);
  const set = key => { menu.dataset.on = Boolean(key); try { sessionStorage.setItem(KEY, key); } catch { /* It just will not survive a reload. */ } return show.light(key || null); };
  let kept = ''; try { kept = sessionStorage.getItem(KEY) ?? ''; } catch { /* No storage. */ } menu.value = lights.some(l => l.key === kept) ? kept : '';
  menu.onchange = () => { set(menu.value); $('command').focus({ preventScroll: true }); };
  const row = make('div', { id: 'debug-tools', className: 'session-tools' }); row.append(label); [...document.querySelectorAll('.session-tools')].at(-1).after(row); set(menu.value);
}

/** The balloons over the heads of who speaks: an option beside those of the page, off at first. */
function balloonsSwitch(picture, keep, act) {
  const label = make('label', { title: 'Esperimento: quello che i personaggi dicono compare anche in un fumetto sopra la loro testa, e quello che Holmes scopre in un fumetto di pensiero. Per andare avanti fai clic dove vuoi o premi Invio; Esc salta quelli che restano' }), box = make('input', { id: 'balloons', type: 'checkbox' });
  label.append(box, ' Fumetti'); $('idle-time').closest('label').after(label); rememberedBox(box, BALLOONS_KEY, () => $('command').focus({ preventScroll: true })); return balloonsIn(picture, () => box.checked, lensIn(picture, read), keep, act);
}

/** Which of the two nights it is: the picture and the rule of the lamp go together. One chooses between a command and the next. */
function nightSwitch() {
  const label = make('label', { title: NIGHT_HINT }), menu = make('select', { id: 'night' }), command = $('command'); menu.append(...Object.entries(NIGHTS).map(([key, { name }]) => new Option(name, key))); label.append('Notte: ', menu); $('idle-time').closest('label').after(label);
  rememberedMenu(menu, NIGHT_KEY, () => { globalThis.sherlockStage.change?.(NIGHTS[menu.value].rules); command.focus({ preventScroll: true }); });
  const map = $('map'), able = () => { menu.disabled = map.getAttribute('aria-busy') !== 'false'; }; new MutationObserver(able).observe(map, { attributes: true, attributeFilter: ['aria-busy'] }); able(); return () => menu.value;
}

/** What to ask and to state, in the menu of the right button: off at first too. The answer is what inquiry.mjs needs, or nothing. */
function hintsSwitch() {
  const label = make('label', { title: 'Il menu del pulsante destro offre anche che cosa chiedere e che cosa sostenere: le domande a cui ciascuno sa rispondere, le tesi per Lestrade e per Watson man mano che Holmes trova gli indizi (giuste e sbagliate insieme), le strade per il vetturino. Toglie un po’ del gusto di arrivarci da soli' }), box = make('input', { id: 'menu-hints', type: 'checkbox' });
  label.append(box, ' Suggerimenti nel menu'); $('balloons').closest('label').after(label); rememberedBox(box, HINTS_KEY, () => $('command').focus({ preventScroll: true })); let theCase = null;
  return () => { const { data } = globalThis.sherlockStage; return box.checked && data ? theCase ??= caseOf(data) : null; };
}

/** The sheet that came with the manual, beside the history of the game. */
function timetable() {
  const button = make('button', { id: 'show-times', type: 'button', textContent: 'Orari dei treni', title: 'Il foglio che stava nella scatola del gioco: gli orari dei treni e le strade delle stazioni' });
  $('show-history').after(button); timetableButton(button, () => $('command').focus({ preventScroll: true }));
}

/** The right panel shows the graph of the game or the model of the area where Holmes is, which follows
 *  the same game and has a menu for the other areas; the choice is remembered. The model is loaded, out of sight, as soon as the page has
 *  nothing else to do: gives back what does it. */
function modelSwitch(game) {
  const KEY = 'sherlock-illustrated-map', atlas = document.querySelector('.atlas'), title = atlas.querySelector('.panel-title'), group = make('div', { className: 'map-choice' }); group.setAttribute('role', 'group'); group.setAttribute('aria-label', 'Mappa'); let frame = null;
  const link = make('a', { className: 'model-window', href: './illustrated/model-3d.html', target: 'sherlock-model', textContent: 'In un’altra finestra', title: 'Il plastico in una finestra sua, sempre collegato a questa partita' });
  const load = () => {
    if (frame) return; frame = make('iframe', { id: 'model-frame', title: 'Plastico', src: `./illustrated/model-3d.html?embed&game=${game}` }); title.after(frame);
    // Whoever turns the model is here: the time that goes by itself starts again.
    frame.onload = () => { for (const kind of ['keydown', 'pointerdown', 'wheel']) frame.contentWindow.addEventListener(kind, () => dispatchEvent(new Event(TOUCH)), { capture: true, passive: true }); };
  };
  const set = model => {
    const was = atlas.classList.contains('model'); if (model) load(); atlas.classList.toggle('model', model); for (const b of group.children) b.setAttribute('aria-pressed', (b.dataset.map === 'model') === model); try { localStorage.setItem(KEY, model ? 'model' : ''); } catch { /* It just will not be remembered. */ } 
    // The graph has moved while nobody saw it: it comes back on the place where Holmes is.
    if (!model && was) { dispatchEvent(new Event('resize')); $('center')?.click(); }
  };
  for (const [map, text, hint] of [['graph', 'Grafo', 'Tutte le locazioni del gioco'], ['model', 'Plastico', 'L’area dove si trova Holmes in tre dimensioni, con i personaggi e gli oggetti dove sono adesso; un menu mostra le altre']]) { const b = make('button', { type: 'button', textContent: text, title: hint, onclick: () => set(map === 'model') }); b.dataset.map = map; group.append(b); }
  title.firstElementChild.after(group); group.after(link); let kept = false; try { kept = localStorage.getItem(KEY) === 'model'; } catch { /* No storage. */ } set(kept); return load;
}
/** What a key on a place of the graph does. */
const go = room => document.querySelector(`#nodes [data-room="${room}"]`)?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));

/** An answer is shown from its beginning; what does not fit waits for More. */
function follow() {
  const text = $('stage-text'), log = $('transcript'), command = $('command'), button = $('stage-more'); let from = null;
  const atEnd = () => text.scrollHeight - text.scrollTop - text.clientHeight < 12, more = () => { button.hidden = atEnd(); };
  const page = () => { text.scrollBy({ top: text.clientHeight - 50 }); more(); };
  new MutationObserver(records => {
    const added = records.flatMap(r => [...r.addedNodes]).map(n => n.parentElement === log ? n : n.parentElement?.closest('.entry')).filter(n => n?.isConnected);
    // The last command given, or the first line of what came without one.
    from = added.findLast(n => n.matches('.command, .question:has(span)')) ?? (from?.isConnected ? from : added[0]);
    if (from && added.length) text.scrollTop = from === log.firstElementChild ? 0 : from.offsetTop - 10;
    if (!command.disabled) from = null; more();
  }).observe(log, { childList: true, subtree: true });
  new MutationObserver(() => { if (!command.disabled) from = null; more(); }).observe(command, { attributes: true, attributeFilter: ['disabled'] });
  text.addEventListener('scroll', more); new ResizeObserver(more).observe(text);
  // The text takes what the window has left under the picture, prompt included,
  // and goes on for another 30% below the window's edge.
  const fit = () => {
    const end = atEnd(); text.style.height = `${Math.round(1.3 * Math.max(200, Math.min(620, innerHeight - text.getBoundingClientRect().top - scrollY - 14)))}px`;
    if (end) text.scrollTop = text.scrollHeight; more();
  };
  const above = new ResizeObserver(fit); for (const e of document.querySelectorAll('.session-tools, #picture, #game-status')) above.observe(e); addEventListener('resize', fit);
  // So a command brings its lower edge, with More and the prompt, into the window.
  command.addEventListener('keydown', e => { const below = text.getBoundingClientRect().bottom + 14 - innerHeight; if (e.key === 'Enter' && below > 0) scrollBy({ top: below }); });
  button.onclick = () => { page(); command.focus({ preventScroll: true }); };
  // Enter on an empty line turns the page.
  $('command-form').addEventListener('submit', () => { if (!command.value.trim() && !atEnd()) page(); });
  text.addEventListener('click', () => { if (!getSelection().toString()) command.focus({ preventScroll: true }); });
}

try {
  const [{ scenes, lights }] = await Promise.all([loadScenes(), sheet('./picture.css'), sheet('./page.css')]);
  // A click on a way out, a cab or a train is worth a command, and one on a person or on a thing writes the name; the right button opens a menu.
  const point = { ready: () => !$('command').disabled, exit: command => keepLine($('command'), () => { $('command').value = command; $('command-form').requestSubmit(); }), person: (name, field) => putName(field ?? $('command'), name), complete: event => { if ($('tab-completion').checked) completeField(event, globalThis.sherlockStage.words ?? []); } };
  const picture = arrange(), night = nightSwitch(), show = createPicture(picture, scenes, { point, night }), talk = balloonsSwitch(picture, show.keep, show.act); point.hints = hintsSwitch(); let drawn; lightMenu(show, lights); timetable(); follow();
  const voice = speaker({ go }), load = modelSwitch(voice.id), idle = globalThis.requestIdleCallback ?? (act => setTimeout(act, 400)); let first = true;
  let clock = null; const canWait = waitButtons(picture.parentElement.querySelector('.location-heading .clock'), minutes => { if (clock && point.ready()) point.exit(waitCommand(minutes, clock)); }), able = () => canWait(point.ready()); new MutationObserver(able).observe($('command'), { attributes: true, attributeFilter: ['disabled'] }); able();
  globalThis.sherlockStage = { rules: NIGHTS[night()].rules, show: (state, entities) => { clock = state.clock; voice.tell(state, entities); drawn = show(state, entities); if (first) { first = false; Promise.resolve(drawn).finally(() => idle(load)); } return drawn; }, before: async (...turn) => { await drawn; await talk.before(...turn); }, say: async (messages, entities) => { await drawn; await talk.after(messages, entities); show.left(messages); }, begin: show.begin, over: endingOver(picture, { again: () => $('reset').click(), load: () => $('load-game').click(), drawn: () => drawn }), text: text => { show.hear(text); return tidy(text); } };
  await import('../src/app.mjs');
} catch (error) {
  $('engine-hint').textContent = 'Impossibile avviare la versione illustrata: ' + error.message; throw error;
}
