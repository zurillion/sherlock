// What one can point at in a picture: the ways out, which are worth the command that takes
// there, and the people, whose name goes into the line that is being written. Presentation
// only: the game receives the same text that one could type, and knows nothing of the mouse.
const VISIBLE = 128, PASSABLE = 32 | 8;
const WORDS = { N: 'NORTH', S: 'SOUTH', E: 'EAST', W: 'WEST', NE: 'NORTHEAST', NW: 'NORTHWEST', SE: 'SOUTHEAST', SW: 'SOUTHWEST', UP: 'UP', DOWN: 'DOWN' };
/** The bookcase and the hedge do not look like a way out: they are one only once they are open. */
const SECRET = [66, 75];
/** Two doors that the game never recognises by their name: BEDROOM and SIDE are other words for it. */
const UNNAMED = [53, 56];

/** The command that a way out is worth now, or null if there is nothing to click. A closed door is opened first; the next click goes through it. */
export function commandOf(way, state, entities) {
  const exit = state.exits.find(e => e.direction === way.direction && e.target === way.target); if (!exit) return null;
  const go = WORDS[exit.direction] ?? exit.direction, gate = exit.gate ? entities[exit.gate] : null; if (!gate || gate.attributes & PASSABLE) return go;
  if (!(gate.attributes & VISIBLE) || SECRET.includes(gate.id)) return null;
  // Some doors belong to other rooms too, and from here the game does not see them: it is up to the game to say so.
  if (way.kind !== 'door' && way.kind !== 'window' || !gate.rooms.includes(state.room)) return go;
  const alone = state.exits.filter(e => e.gate && / door$/.test(entities[e.gate].name)).length === 1;
  return UNNAMED.includes(gate.id) && alone ? 'OPEN DOOR' : `OPEN ${gate.name.toUpperCase()}`;
}
/** Of the ways that a picture shows, those that one can take now, with their command. A train at the platforms hides what is across the rails. */
export const waysNow = (ways, state, entities, train = false) => ways.flatMap(way => { const command = commandOf(way, state, entities), shapes = [...way.shapes ?? [], ...train ? [] : way.beyond ?? []]; return command && shapes.length ? [{ command, shapes }] : []; });

/** What the game calls a figure now. Holmes is ME for it, until he wears a disguise: then he is only the person he pretends to be. */
export const nameOf = (who, entities) => (who === 0 ? 'me' : entities[who].name);

// --- The line ------------------------------------------------------------
const WORD = /[A-Za-z0-9]/, quotes = text => text.split('"').length - 1;
/** Words that stand by themselves, though a name could begin or end like them: GET IN, SAY TO A, OLD MAN. */
const WHOLE = ['A', 'IN', 'MAN'];
/** How much of the end of a line is the beginning of this name, or of one of its words: WATS, INSPECTOR LES, LESTR. */
function begun(before, name) {
  const words = name.split(' '); let best = null;
  for (let k = 0; k < words.length; k++) { const rest = words.slice(k).join(' '); for (let n = Math.min(rest.length, before.length); n > 0; n--) {
    const tail = before.slice(-n).toUpperCase(); if (tail !== rest.slice(0, n).toUpperCase() || !WORD.test(tail.at(-1)) || WORD.test(before.at(-n - 1) ?? '') || WHOLE.includes(tail)) continue;
    if (!best || n > best.length) best = { length: n, rest }; break; } }
  return best;
}
/** Puts a name in a line, where the cursor is or in place of what is selected. It adds the blanks that are missing and no others,
 * ends a name already begun, and follows the line in writing it in capitals or not. Null when the name does not fit in `max` letters. */
export function insertName({ value, start = value.length, end = start }, name, max = 128) {
  // Inside a word the name goes after it.
  if (start === end && WORD.test(value[start - 1] ?? '')) while (WORD.test(value[end] ?? '')) start = ++end;
  let before = value.slice(0, start), after = value.slice(end), text = /[a-z]/.test(value) ? name.toLowerCase() : name.toUpperCase();
  const typed = before.trimEnd(), already = typed.toUpperCase().endsWith(name.toUpperCase()) && !WORD.test(typed.at(-name.length - 1) ?? '');
  if (already && start === end) return { value, caret: start };
  const some = begun(before, text); if (some) { before = before.slice(0, -some.length); text = some.rest; }
  if (before && !/\s$/.test(before) && !(before.endsWith('"') && quotes(before) % 2)) before += ' ';
  if (WORD.test(after[0] ?? '') || after[0] === '"' && quotes(before) % 2 === 0) after = ' ' + after;
  const line = before + text + after; return line.length > max ? null : { value: line, caret: before.length + text.length };
}
/** The same, in a text field that is ready to be written in. */
export function putName(field, name) {
  if (field.disabled || field.readOnly) return; const line = insertName({ value: field.value, start: field.selectionStart, end: field.selectionEnd }, name, field.maxLength > 0 ? field.maxLength : undefined);
  if (line) { field.value = line.value; field.setSelectionRange(line.caret, line.caret); field.dispatchEvent(new Event('input', { bubbles: true })); } field.focus({ preventScroll: true });
}
/** Gives a command from the field without losing the line that was being written there. `send` empties the field, as it does after ENTER. */
export function keepLine(field, send) { const { value, selectionStart, selectionEnd } = field; send(); field.value = value; field.setSelectionRange(selectionStart, selectionEnd); }

// --- The picture ---------------------------------------------------------
const SVG = 'http://www.w3.org/2000/svg';
/** Makes a picture answer to the mouse. `ready` says if the game takes a command; `exit` gets the command of a way out, `person` the name of
 * a figure. The result is to be called whenever the picture changes, with the ways of the moment and the entities. */
export function pointAt(box, { ready = () => true, exit = () => {}, person = () => {} }) {
  const label = document.createElement('div'); label.className = 'pointed-name'; label.hidden = true; box.append(label);
  let ways = [], entities = [], mouse = null, lit = [], frame = 0;
  const top = () => [...box.querySelectorAll('.scene')].at(-1);
  /** What is under the mouse: a person first, though a door is behind; then the smallest way out. */
  function under({ x, y }) {
    const scene = top(); if (!scene || !ready()) return null; const here = document.elementsFromPoint(x, y).filter(e => scene.contains(e));
    for (const e of here) { const g = e.closest('[data-who], [data-driver]'); if (g) { const who = +(g.dataset.who ?? g.dataset.driver); return { name: nameOf(who, entities), who, marks: g.dataset.who ? [...scene.querySelectorAll(`[data-who="${who}"]`)] : [g] }; } }
    for (const e of here) { const g = e.closest('[data-way]'), way = ways[g?.dataset.way]; if (way) return { command: way.command, marks: [g] }; }
    return null;
  }
  function light() {
    frame = 0; const found = mouse && under(mouse); for (const g of lit) g.classList.remove('pointed'); lit = found?.marks ?? []; for (const g of lit) g.classList.add('pointed');
    box.style.cursor = found ? 'pointer' : ''; label.hidden = !found; if (!found) return;
    label.textContent = found.command ?? found.name.toUpperCase(); const r = box.getBoundingClientRect(), x = mouse.x - r.left - box.clientLeft, y = mouse.y - r.top - box.clientTop, w = label.offsetWidth, h = label.offsetHeight;
    label.style.left = `${Math.max(4, Math.min(box.clientWidth - w - 4, x - w / 2))}px`; label.style.top = `${y > h + 18 ? y - h - 12 : y + 24}px`;
  }
  const soon = () => { frame ||= requestAnimationFrame(light); };
  // A finger has no place until it touches: it points and clicks at once.
  for (const kind of ['pointermove', 'pointerdown']) box.addEventListener(kind, e => { mouse = e.pointerType === 'touch' ? null : { x: e.clientX, y: e.clientY }; soon(); });
  box.addEventListener('pointerleave', () => { mouse = null; soon(); });
  box.addEventListener('mousedown', e => { if (e.button === 0) e.preventDefault(); }); // The cursor stays in the line.
  box.addEventListener('click', e => { const found = under({ x: e.clientX, y: e.clientY }); if (!found) return; if (found.command) exit(found.command); else person(found.name); soon(); });
  return (next, people) => {
    ways = next; entities = people; const scene = top(); if (!scene) return; scene.querySelector('.ways')?.remove();
    const svg = document.createElementNS(SVG, 'svg'); svg.setAttribute('class', 'ways'); svg.setAttribute('viewBox', '0 0 1600 720'); svg.setAttribute('aria-hidden', 'true');
    // Two outlines: one takes the mouse and never changes, the other is what one sees.
    ways.forEach((way, i) => { const g = document.createElementNS(SVG, 'g'), d = way.shapes.map(l => `M${l.map(p => p.join(' ')).join('L')}Z`).join(''); g.dataset.way = i; for (const name of ['touch', 'show']) { const p = document.createElementNS(SVG, 'path'); p.setAttribute('class', name); p.setAttribute('d', d); g.append(p); } svg.append(g); });
    scene.append(svg); soon();
  };
}
