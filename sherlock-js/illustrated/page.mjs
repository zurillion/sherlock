// Entry point of the general page when ?engine=illustrated: the same engine and
// the same game as the JavaScript one, with the picture of the place above the
// text in the left panel. The interface, the map and the saves are src/app.mjs.
import { createPicture, loadScenes } from './picture.mjs';
import { tidy } from './stage.mjs';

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
  note.innerHTML = '<strong>Versione illustrata, in costruzione.</strong> È il motore JavaScript autonomo, con la stessa partita: passando dall’uno all’altra nel menu si continua da dove si era. Per ora sono disegnati Baker Street, la stazione di King’s Cross, Leatherhead e l’interno del cab e dei treni; gli altri luoghi mostrano un cartello col nome.';
  return picture;
}

/** For whoever checks the pictures: the night one of every place, also by day. It has a row of
 *  its own under the options. The clock and the rules stay as they are. The choice lasts as long as the tab. */
function nightSwitch(show) {
  const KEY = 'sherlock-debug-night', button = make('button', { id: 'debug-night', type: 'button', textContent: 'Debug: notte', title: 'Mostra le immagini notturne anche di giorno. Ora e regole del gioco non cambiano.' });
  const set = on => { button.setAttribute('aria-pressed', on); try { sessionStorage.setItem(KEY, on ? '1' : ''); } catch { /* It just will not survive a reload. */ } return show.night(on); };
  let kept = false; try { kept = Boolean(sessionStorage.getItem(KEY)); } catch { /* No storage. */ }
  button.onclick = () => { set(button.getAttribute('aria-pressed') !== 'true'); $('command').focus({ preventScroll: true }); };
  const row = make('div', { id: 'debug-tools', className: 'session-tools' }); row.append(button); [...document.querySelectorAll('.session-tools')].at(-1).after(row); set(kept);
}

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
  // The text takes what the window has left under the picture, prompt included.
  const fit = () => {
    const end = atEnd(); text.style.height = `${Math.max(200, Math.min(620, innerHeight - text.getBoundingClientRect().top - scrollY - 14))}px`;
    if (end) text.scrollTop = text.scrollHeight; more();
  };
  const above = new ResizeObserver(fit); for (const e of document.querySelectorAll('.session-tools, #picture, #game-status')) above.observe(e); addEventListener('resize', fit);
  button.onclick = () => { page(); command.focus({ preventScroll: true }); };
  // Enter on an empty line turns the page.
  $('command-form').addEventListener('submit', () => { if (!command.value.trim() && !atEnd()) page(); });
  text.addEventListener('click', () => { if (!getSelection().toString()) command.focus({ preventScroll: true }); });
}

try {
  const [scenes] = await Promise.all([loadScenes(), sheet('./picture.css'), sheet('./page.css')]);
  const show = createPicture(arrange(), scenes); nightSwitch(show); follow();
  globalThis.sherlockStage = { show, text: tidy };
  await import('../src/app.mjs');
} catch (error) {
  $('engine-hint').textContent = 'Impossibile avviare la versione illustrata: ' + error.message; throw error;
}
