// What one can point at in a picture: the ways out, which are worth the command that takes
// there, the cabs and the train, to climb into, and the people, whose name goes into the line that is being written. Presentation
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
export const waysNow = (ways, state, entities, train = false) => ways.flatMap(way => { const command = commandOf(way, state, entities), shapes = [...way.shapes ?? [], ...train ? [] : way.beyond ?? []]; return command && ('behind' in way || shapes.length) ? [{ command, shapes, ...('behind' in way ? { behind: way.behind } : {}) }] : []; });
/** From inside a cab or a train that stands still, one gets out by its door, or by the windows of a hansom, that has none. While it goes the game lets nobody out: nothing to click. */
export const offNow = (ways, moving) => moving ? [] : ways.filter(way => way.out).map(({ shapes }) => ({ command: 'CLIMB OUT', shapes }));

/** The arrow for the way out that is behind us, at the bottom of the picture: it lies on the floor and points to where the way is,
 * never into the picture. `touch` is where the mouse makes it appear. */
export const BEHIND = { touch: [[600, 560], [1000, 560], [1000, 720], [600, 720]], top: 570 };
export function arrow(degrees) {
  const a = (degrees < 0 ? -1 : 1) * Math.max(90, Math.abs(degrees)) * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
  return [[-.2, -.75], [.2, -.75], [.2, .05], [.52, .05], [0, .75], [-.52, .05], [-.2, .05]].map(([u, v]) => { const x = u * cos + v * sin, near = 2.6 + v * cos - u * sin; return [Math.round(800 + 300 * x / near), Math.round(431 + 480 / near)]; });
}
/** What a figure is made of, without mere lines and what is blurred: a whip and the smoke of a pipe go higher than the head, and steam than the chimney. */
export const bodyOf = g => [...g.querySelectorAll('path, ellipse, circle, rect, polygon')].filter(e => e.getAttribute('fill') !== 'none' && !e.getAttribute('filter') && !e.closest('defs, clipPath, mask'));
/** The top of the head of a figure, from the boxes of what it is made of: the middle of what is highest. Who lies down has it in the middle. */
export function headOf(boxes) {
  const l = boxes.filter(b => b.right > b.left && b.bottom > b.top); if (!l.length) return null; const span = q => [Math.min(...q.map(b => b.left)), Math.max(...q.map(b => b.right))];
  const top = Math.min(...l.map(b => b.top)), high = Math.max(...l.map(b => b.bottom)) - top, [a, b] = span(l), [c, d] = b - a > high * 1.3 ? [a, b] : span(l.filter(b => b.top < top + high * .06)); return { x: (c + d) / 2, y: top };
}

/** What a click on a cab is worth, `cabs` being those that wait here, and which one Holmes gets into: with two hansoms the
 * game always takes the first of its list. The cab of the police needs its whole name only beside a hansom. */
const POLICE = 109;
export function boarding(id, cabs) { const hansoms = cabs.filter(c => c !== POLICE); return id === POLICE ? { cab: id, command: hansoms.length ? 'CLIMB INTO POLICE CAB' : 'CLIMB INTO CAB' } : { cab: Math.min(id, ...hansoms), command: 'CLIMB INTO CAB' }; }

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
/** Makes a picture answer to the mouse. `ready` says if the game takes a command; `exit` gets the command of a way out, of a cab or of a train, `person` the name of
 * a figure. The result is to be called whenever the picture changes, with the ways of the moment, the entities, the cabs that wait
 * and if there is a train that takes passengers at this platform. */
export function pointAt(box, { ready = () => true, exit = () => {}, person = () => {} }) {
  const label = document.createElement('div'); label.className = 'pointed-name'; label.hidden = true; box.append(label);
  let ways = [], entities = [], cabs = [], train = false, mouse = null, lit = [], frame = 0, head = null;
  const top = () => [...box.querySelectorAll('.scene')].at(-1);
  /** What is under the mouse: the arrow once it is there, though it covers somebody's feet; then a person, though a door is behind; then a cab; then the smallest way out; then the train. */
  function under({ x, y }) {
    const scene = top(); if (!scene || !ready()) return null; const here = document.elementsFromPoint(x, y).filter(e => scene.contains(e)), way = g => ({ command: ways[g.dataset.way].command, behind: 'behind' in ways[g.dataset.way], marks: [g] });
    const back = here.find(e => e.matches('.behind .show'))?.closest('[data-way]'); if (back && ways[back.dataset.way] && (lit[0] === back || matchMedia('(hover: none)').matches)) return way(back);
    for (const e of here) { const g = e.closest('[data-who], [data-driver]'); if (g) { const who = +(g.dataset.who ?? g.dataset.driver); return { name: nameOf(who, entities), figure: true, marks: g.dataset.who ? [...scene.querySelectorAll(`[data-who="${who}"]`)] : [g] }; } }
    // The light of its lamps is a group of its own: the cab is the one with somebody on the box.
    for (const e of here) { const g = e.closest('[data-cab]'); if (g?.querySelector('[data-driver]') && cabs.includes(+g.dataset.cab)) { const { cab, command } = boarding(+g.dataset.cab, cabs); return { command, figure: true, marks: [...scene.querySelectorAll(`[data-cab="${cab}"]`)].filter(q => q.querySelector('[data-driver]') && q.getAttribute('display') !== 'none') }; } }
    for (const e of here) { const g = e.closest('[data-way]'); if (g && ways[g.dataset.way]) return way(g); }
    // Neither its steam nor the light of its lamps, a group of its own, is the train.
    if (train) for (const e of here) { const g = e.closest('[data-train="near"]'); if (g?.querySelector('path') && !e.getAttribute('filter')) return { command: 'CLIMB INTO TRAIN', figure: true, marks: [g] }; }
    return null;
  }
  /** Where the label goes: over the head of a person, over a cab or a train, over the arrow, or by the mouse for the other ways out. */
  function spot(found, r) {
    if (found.behind) return { x: box.clientWidth / 2, y: box.clientHeight * BEHIND.top / 720, over: 8 };
    const at = !found.figure ? null : head ??= headOf(found.marks.flatMap(bodyOf).map(e => e.getBoundingClientRect()));
    return at ? { x: at.x - r.left, y: at.y - r.top, over: 8 } : { x: mouse.x - r.left, y: mouse.y - r.top, over: 12 };
  }
  function light() {
    frame = 0; const found = mouse && under(mouse); if (found?.marks[0] !== lit[0]) head = null; for (const g of lit) g.classList.remove('pointed'); lit = found?.marks ?? []; for (const g of lit) g.classList.add('pointed');
    box.style.cursor = found ? 'pointer' : ''; label.hidden = !found; if (!found) return;
    label.textContent = found.command ?? found.name.toUpperCase(); const r = box.getBoundingClientRect(), w = label.offsetWidth, h = label.offsetHeight, { x, y, over } = spot(found, { left: r.left + box.clientLeft, top: r.top + box.clientTop });
    label.style.left = `${Math.max(4, Math.min(box.clientWidth - w - 4, x - w / 2))}px`; label.style.top = `${y > h + over + 6 ? y - h - over : over > 8 ? y + 24 : 4}px`;
  }
  const soon = () => { frame ||= requestAnimationFrame(light); };
  // A finger has no place until it touches: it points and clicks at once.
  for (const kind of ['pointermove', 'pointerdown']) box.addEventListener(kind, e => { mouse = e.pointerType === 'touch' ? null : { x: e.clientX, y: e.clientY }; soon(); });
  box.addEventListener('pointerleave', () => { mouse = null; soon(); });
  box.addEventListener('mousedown', e => { if (e.button === 0) e.preventDefault(); }); // The cursor stays in the line.
  box.addEventListener('click', e => { const found = under({ x: e.clientX, y: e.clientY }); if (!found) return; if (found.command) exit(found.command); else person(found.name); soon(); });
  return (next, people, waiting = {}) => {
    ways = next; entities = people; ({ cabs = [], train = false } = waiting); head = null; const scene = top(); if (!scene) return; scene.querySelector('.ways')?.remove();
    const svg = document.createElementNS(SVG, 'svg'); svg.setAttribute('class', 'ways'); svg.setAttribute('viewBox', '0 0 1600 720'); svg.setAttribute('aria-hidden', 'true');
    // Two outlines: one takes the mouse and never changes, the other is what one sees.
    const line = shapes => shapes.map(l => `M${l.map(p => p.join(' ')).join('L')}Z`).join('');
    ways.forEach((way, i) => { const g = document.createElementNS(SVG, 'g'), back = 'behind' in way; g.dataset.way = i; if (back) g.setAttribute('class', 'behind');
      for (const [name, d] of [['touch', line(back ? [BEHIND.touch] : way.shapes)], ['show', line(back ? [arrow(way.behind)] : way.shapes)]]) { const p = document.createElementNS(SVG, 'path'); p.setAttribute('class', name); p.setAttribute('d', d); g.append(p); } svg.append(g); });
    scene.append(svg); soon();
  };
}
