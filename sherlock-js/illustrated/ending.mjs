// How a game ends, over the picture: whether it was won, and what one can do then. The rules stop on the last words, and the page used to
// stop with them: who had just spoken went away, and nothing said that it was over. Presentation only: the engine says which text it has ended with.
import { peopleIn } from './departures.mjs';

const LESTRADE = 2, BASIL = 6, MAJOR = 7;
/** The only text of the original that is a victory: all the others end with "Perhaps you should try again", also the one of who has solved the case and lost the plans. */
const WON = '6AF3';
/** Two of them say that somebody enters, wherever Holmes is, also in a cab on its way: the rules print it and move nobody. */
const ENTERS = { '6A26': LESTRADE, '759C': BASIL };
/** Who comes in for the last words, or null. `over` is the `game_over` of the state. */
export const entersAt = over => ENTERS[over?.text_pointer] ?? null;
/** Four of them say that somebody is shot dead there, and by whom: the rules leave them all as they were. One who dies is the Major, the others are Holmes, whoever he is that day. */
const SHOTS = { '69BF': { dies: MAJOR, by: LESTRADE }, '75D2': { by: BASIL }, '759C': { by: BASIL }, '6B79': { by: BASIL } };
/** Who is shot at the end and who has fired, { dies, by }, or null; `holmes` is the entity of the player. */
export const shotAt = (over, holmes) => { const shot = SHOTS[over?.text_pointer]; return shot ? { dies: holmes, ...shot } : null; };
/** What is written at the end: { won, title, words, again }. */
export function verdict(over) {
  if (over.text_pointer === WON) return { won: true, title: 'Congratulazioni!', words: 'Hai risolto il caso', again: 'Gioca ancora' };
  return { won: false, title: 'Game over', words: over.reason === 'quit' ? 'Hai abbandonato il caso' : over.reason === 'memory' ? 'La memoria del gioco è finita' : 'Hai fallito', again: 'Riprova' };
}

const EDGE = 8;
/** What of a figure is its face: the top quarter of who stands, or half of who shows only down to the waist, as in a cab; who lies there has it on the left. */
const face = o => { const w = o.right - o.left, h = o.bottom - o.top; return w > 1.5 * h ? { ...o, right: o.left + w * .25 } : { ...o, bottom: o.top + Math.max(h * .25, Math.min(w, h) * .5) }; };
/** Where the card goes, in points of the screen: off the faces first, then off the rest of the people, and as near the middle as that lets it. */
export function cardPlace({ width, height }, { w, h }, people = []) {
  const over = (l, t, o) => Math.max(0, Math.min(l + w, o.right) - Math.max(l, o.left)) * Math.max(0, Math.min(t + h, o.bottom) - Math.max(t, o.top)), wide = Math.max(EDGE, width - w - EDGE), high = Math.max(EDGE, height - h - EDGE); let best = null;
  for (let i = 0; i <= 16; i++) for (let j = 0; j <= 6; j++) {
    const left = EDGE + (wide - EDGE) * i / 16, top = EDGE + (high - EDGE) * j / 6, cost = people.reduce((a, o) => a + over(left, top, o) + 6 * over(left, top, face(o)), 0) + .04 * w * h * (Math.abs(left + w / 2 - width / 2) / width + Math.abs(top + h / 2 - height / 2) / height);
    if (!best || cost < best.cost) best = { cost, left, top };
  }
  return { left: best.left, top: best.top };
}

/** Puts the card over a picture, with its two buttons: `again` begins a new game, `load` asks for a saved one. It waits for the picture, `drawn`, to know where the faces are. The result takes the `game_over` of the state, or null when the game goes on. */
export function endingOver(box, { again, load, drawn = () => null }) {
  const make = (tag, props) => Object.assign(document.createElement(tag), props); let card = null, asked = 0; // It may cover a cabbie on his box.
  const put = () => { if (!card) return; const { left, top } = cardPlace({ width: box.clientWidth, height: box.clientHeight }, { w: card.offsetWidth, h: card.offsetHeight }, peopleIn(box, '[data-who]')); card.style.left = `${left}px`; card.style.top = `${top}px`; };
  globalThis.ResizeObserver && new ResizeObserver(put).observe(box);
  return async over => {
    const mine = ++asked; if (over) { try { await drawn(); } catch { /* Then it is over a plate. */ } if (mine !== asked) return; }
    if (!over) { card?.remove(); card = null; return; }
    if (!card) {
      const { won, title, words, again: once } = verdict(over), row = make('div', { className: 'choices' }), button = (textContent, onclick) => make('button', { type: 'button', textContent, onclick });
      card = make('div', { className: won ? 'ending won' : 'ending' }); card.setAttribute('role', 'group'); card.setAttribute('aria-label', 'Fine della partita'); row.append(button(once, again), button('Carica una partita', load)); card.append(make('strong', { textContent: title }), make('p', { textContent: words }), row); box.append(card);
    }
    put();
  };
}
