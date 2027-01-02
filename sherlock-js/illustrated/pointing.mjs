// What one can point at in a picture: the ways out, which are worth the command that takes
// there, the cabs and the train, to climb into, and the people and the things, whose name goes into the line that is being written.
// The right button, or a finger that stays, asks instead what one can do with them (menu.mjs), and also with the roadway where a cab can be hailed. Presentation
// only: the game receives the same text that one could type, and knows nothing of the mouse.
const VISIBLE = 128, PASSABLE = 32 | 8;
const WORDS = { N: 'NORTH', S: 'SOUTH', E: 'EAST', W: 'WEST', NE: 'NORTHEAST', NW: 'NORTHWEST', SE: 'SOUTHEAST', SW: 'SOUTHWEST', UP: 'UP', DOWN: 'DOWN' };
/** The bookcase and the hedge do not look like a way out: they are one only once they are open. */
const SECRET = [66, 75];
/** Two doors that the game never recognises by their name: BEDROOM and SIDE are other words for it. */
const UNNAMED = [53, 56];
/** Where its two doors are all that opens in a room, OPEN ALL gets round that: from the master bed room of the Browns there is no other way through the side door. */
const ONLY_DOORS = [73];

/** The command that a way out is worth now, or null if there is nothing to click. A closed door is opened first; the next click goes through it. */
export function commandOf(way, state, entities) {
  const exit = state.exits.find(e => e.direction === way.direction && e.target === way.target); if (!exit) return null;
  const go = WORDS[exit.direction] ?? exit.direction, gate = exit.gate ? entities[exit.gate] : null; if (!gate || gate.attributes & PASSABLE) return go;
  if (!(gate.attributes & VISIBLE) || SECRET.includes(gate.id)) return null;
  // Some doors belong to other rooms too, and from here the game does not see them: it is up to the game to say so.
  if (way.kind !== 'door' && way.kind !== 'window' || !gate.rooms.includes(state.room)) return go;
  const alone = state.exits.filter(e => e.gate && / door$/.test(entities[e.gate].name)).length === 1;
  return !UNNAMED.includes(gate.id) ? `OPEN ${gate.name.toUpperCase()}` : alone ? 'OPEN DOOR' : ONLY_DOORS.includes(state.room) ? 'OPEN ALL' : `OPEN ${gate.name.toUpperCase()}`;
}
/** Of the ways that a picture shows, those that one can take now, with their command. `across` is what lies over the rails: a train that stands there
 * covers a part of it, but the game lets one cross all the same. */
export const waysNow = (ways, state, entities) => ways.flatMap(way => { const command = commandOf(way, state, entities), { shapes = [], beyond } = way; return command && ('behind' in way || shapes.length || beyond) ? [{ command, way, shapes, ...(beyond ? { across: beyond } : {}), ...('behind' in way ? { behind: way.behind } : {}) }] : []; });
/** The roadway of a street where one can hail a cab, while no hansom waits there: the game brings one, and with it on the spot sees none to hail. */
export const roadNow = (ways, cabs) => cabs.some(id => id !== POLICE) ? [] : ways.find(way => way.street)?.shapes ?? [];
/** From inside a cab or a train that stands still, one gets out by its door, or by the windows of a hansom, that has none. While it goes the game lets nobody out: nothing to click. */
export const offNow = (ways, moving) => moving ? [] : ways.filter(way => way.out).map(({ shapes }) => ({ command: 'CLIMB OUT', shapes }));

/** The arrows for the ways out that the picture does not show, at the bottom of it: they lie on the floor, side by side if they are two, and point to
 * where the way is. Of the place of one, `at` is its middle, `aside` how far that is from ours, in metres, and `touch` where the mouse makes it appear. */
export const ARROWS = { top: 570, places: n => Array.from({ length: n }, (_, i) => { const wide = n > 1 ? 280 : 400, at = 800 + (i - (n - 1) / 2) * wide; return { at, aside: (at - 800) * 2.6 / 300, touch: [[at - wide / 2, 560], [at + wide / 2, 560], [at + wide / 2, 720], [at - wide / 2, 720]] }; }) };
export function arrow(degrees, aside = 0) {
  const a = degrees * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
  return [[-.2, -.75], [.2, -.75], [.2, .05], [.52, .05], [0, .75], [-.52, .05], [-.2, .05]].map(([u, v]) => { const x = u * cos + v * sin, near = 2.6 + v * cos - u * sin; return [Math.round(800 + 300 * (x + aside) / near), Math.round(431 + 480 / near)]; });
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

/** The things of the game that one can point at now: those that it would know here by their name, and says it can see. A door, a stair or a
 * bridge is a way out, with a command of its own, also the hidden door, that is no gate for who leaves the den; the bookcase and the hedge are things until they are open. In the dark there is nothing. */
export const thingsNow = (state, entities) => state.dark ? [] : state.visible.map(e => e.id).filter(id => !state.exits.some(e => e.gate === id && e.target) && !/ door$/.test(entities[id].name) || SECRET.includes(id) && !(entities[id].attributes & PASSABLE));
/** The game does not understand BURNING NOTE, though it is the name that it gives it: NOTE, yes. */
const SPOKEN = { 'burning note': 'note' };
/** The word that a click on a thing, or on a person, writes. */
export const wordOf = (id, entities) => SPOKEN[nameOf(id, entities)] ?? nameOf(id, entities);

/** What the game calls a figure now. Holmes is ME for it, until he wears a disguise: then he is only the person he pretends to be. */
export const nameOf = (who, entities) => (who === 0 ? 'me' : entities[who].name);

// --- The line ------------------------------------------------------------
const WORD = /[A-Za-z0-9]/, quotes = text => text.split('"').length - 1;
/** Words that stand by themselves, though a name could begin or end like them: GET IN, SAY TO A, OLD MAN; and TO is not the beginning of TORN. */
const WHOLE = ['A', 'IN', 'MAN', 'TO'];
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
/** How a picture marks its things: what can go away, what opens and shuts, and what is always there. */
const THING = '[data-object], [data-gate], [data-thing]', idOf = g => +(g.dataset.thing ?? g.dataset.object ?? g.dataset.gate);
/** Neither a mere line, nor light, shade or what is seen through: what hides the things behind it. */
export const solid = e => e.getAttribute('fill') !== 'none' && !e.getAttribute('filter') && +(e.getAttribute('opacity') ?? 1) >= .6 && !e.closest('[style*="mix-blend"]');
/** What is smaller than this, in points of the screen, answers also from a little way off. */
const SMALL = 32;
/** How long a finger stays on something to ask, in milliseconds: a little less than what the phones take for themselves. */
const STAYS = 450;
/** The rectangle round these, and what of it is inside `frame`; null if nothing is. */
export function around(boxes, frame = { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity }) {
  const l = boxes.filter(b => b.right > b.left && b.bottom > b.top); if (!l.length) return null; const out = (f, g, k) => g(frame[k], f(...l.map(b => b[k])));
  const r = { left: out(Math.min, Math.max, 'left'), top: out(Math.min, Math.max, 'top'), right: out(Math.max, Math.min, 'right'), bottom: out(Math.max, Math.min, 'bottom') }; return r.right > r.left && r.bottom > r.top ? r : null;
}
/** How far a point is from the middle of a small thing, if it is near enough to mean it; null for the large ones. */
export function near({ left, top, right, bottom }, { x, y }) {
  const w = right - left, h = bottom - top; if (Math.min(w, h) >= SMALL) return null;
  const dx = Math.abs(x - (left + right) / 2), dy = Math.abs(y - (top + bottom) / 2); return dx <= Math.max(w, SMALL) / 2 && dy <= Math.max(h, SMALL) / 2 ? Math.hypot(dx, dy) : null;
}

/** Makes a picture answer to the mouse. `ready` says if the game takes a command; `exit` gets the command of a way out, of a cab or of a train, `person` the name of
 * a figure or of a thing. The result is to be called whenever the picture changes, with the ways of the moment, the entities, the cabs that wait,
 * if there is a train that takes passengers at this platform, the things that the game sees in this `room`, and the outlines of its `road`.
 * `ask` is for the right button, and gets what `under` finds, where the mouse is, and what to call when its menu has gone: until then the picture keeps still. */
export function pointAt(box, { ready = () => true, exit = () => {}, person = () => {}, ask = null }) {
  const label = document.createElement('div'); label.className = 'pointed-name'; label.hidden = true; box.append(label);
  let ways = [], behind = [], spots = [], entities = [], cabs = [], train = false, things = [], room = null, mouse = null, lit = [], frame = 0, head = null, sizes = null, asking = false, finger = null, spent = false;
  const top = () => [...box.querySelectorAll('.scene')].at(-1), bodies = g => bodyOf(g).filter(solid).map(e => e.getBoundingClientRect()), inRoom = g => +(g.closest('[data-in]')?.dataset.in ?? room) === room;
  /** The pieces of the picture that are this thing, less its mere shadow. */
  const pieces = (scene, id) => [...scene.querySelectorAll(`[data-object="${id}"], [data-gate="${id}"], [data-thing="${id}"]`)].filter(g => inRoom(g) && around(bodies(g)));
  const thing = (scene, id, holder = null) => ({ id, holder, name: nameOf(id, entities), word: wordOf(id, entities), thing: true, marks: pieces(scene, id) });
  /** Where the small things are. It is a long sum, and good until the picture changes or moves. */
  function smallOnes(scene) {
    const { left, top, width } = box.getBoundingClientRect(), at = [left, top, width].join(' '); if (sizes?.at !== at || sizes.scene !== scene) sizes = { at, scene, list: things.map(id => ({ id, r: around(pieces(scene, id).flatMap(bodies)) })).filter(({ r }) => r && near(r, { x: r.left, y: r.top }) !== null) };
    return sizes.list;
  }
  /** The thing that an element of the picture is part of: the smallest one, as the drawer of the desk. */
  const partOf = e => { for (let g = e.closest(THING); g; g = g.parentElement.closest(THING)) if (things.includes(idOf(g)) && inRoom(g)) return g; return null; };
  /** What is under the mouse: the arrow once it is there, though it covers somebody's feet; then a person, though a door is behind, or what they hold, but not who is only a shape in the dark; then a cab; then
   * a thing, if nothing hides it, and the small ones from a little way off; then the smallest way out; then what is always there, as the stream; then the train, and the road. */
  function under({ x, y }) {
    const scene = top(); if (!scene || !ready()) return null; const here = document.elementsFromPoint(x, y).filter(e => scene.contains(e)), way = g => ({ command: ways[g.dataset.way].command, way: ways[g.dataset.way].way, behind: spots[g.dataset.way], marks: [g, ...behind[g.dataset.way] ?? []] });
    const back = here.find(e => e.matches('.behind .show'))?.closest('[data-way]'); if (back && ways[back.dataset.way] && (lit[0] === back || matchMedia('(hover: none)').matches)) return way(back);
    for (const e of here) { const g = e.closest('[data-who]:not([data-dim]), [data-driver]'); if (g) { const held = partOf(e); if (held && g.contains(held)) return thing(scene, idOf(held), g); const who = +(g.dataset.who ?? g.dataset.driver); return { who, name: nameOf(who, entities), figure: true, marks: g.dataset.who ? [...scene.querySelectorAll(`[data-who="${who}"]`)] : [g] }; } }
    // The light of its lamps is a group of its own: the cab is the one with somebody on the box.
    for (const e of here) { const g = e.closest('[data-cab]'); if (g?.querySelector('[data-driver]') && cabs.includes(+g.dataset.cab)) { const { cab, command } = boarding(+g.dataset.cab, cabs); return { cab, command, figure: true, marks: [...scene.querySelectorAll(`[data-cab="${cab}"]`)].filter(q => q.querySelector('[data-driver]') && q.getAttribute('display') !== 'none') }; } }
    const first = here.find(e => !e.closest('.ways') && solid(e)), part = first && partOf(first), small = smallOnes(scene).flatMap(({ id, r }) => { const d = near(r, { x, y }); return d === null ? [] : [{ id, d, on: part !== null && idOf(part) === id }]; }).sort((a, b) => b.on - a.on || a.d - b.d)[0];
    if (small) return thing(scene, small.id); if (part && part.dataset.thing === undefined) return thing(scene, idOf(part));
    // Our train hides what is across the rails, the one over there stands at that platform: who points at it wants to go there. Neither its steam nor the light of its lamps, a group of its own, is the train.
    const [ours, theirs] = ['near', 'far'].map(at => here.map(e => (e.getAttribute('filter') ? null : e.closest(`[data-train="${at}"]`))).find(g => g?.querySelector('path')));
    for (const e of here) { const g = e.closest('[data-way]'); if (g && ways[g.dataset.way] && !(ours && e.matches('.across'))) return way(g); }
    if (theirs && !ours && first?.closest('[data-train="far"]')) { const g = scene.querySelector('.ways .across')?.closest('[data-way]'); if (g) return way(g); }
    if (part) return thing(scene, idOf(part));
    if (train && ours) return { train, command: 'CLIMB INTO TRAIN', figure: true, marks: [ours] };
    return ask && here.some(e => e.matches('.road')) ? { street: true, marks: [] } : null;
  }
  /** Where the label goes: over the head of a person, also for what they hold, over a cab, a train or a thing, over the arrow, or by the mouse for the other ways out and for what takes half of the picture. */
  function spot(found, r) {
    if (found.behind) return { x: box.clientWidth * found.behind.at / 1600, y: box.clientHeight * ARROWS.top / 720, over: 8 };
    if (found.thing && !found.holder) { const b = around(found.marks.flatMap(bodies), box.getBoundingClientRect()); if (b && b.right - b.left < box.clientWidth * .45 && b.bottom - b.top < box.clientHeight * .55) return { x: (b.left + b.right) / 2 - r.left, y: b.top - r.top, over: 8 }; }
    const at = !found.figure && !found.holder ? null : head ??= headOf((found.holder ? [found.holder] : found.marks).flatMap(bodyOf).map(e => e.getBoundingClientRect()));
    return at ? { x: at.x - r.left, y: at.y - r.top, over: 8 } : { x: mouse.x - r.left, y: mouse.y - r.top, over: 12 };
  }
  function light() {
    frame = 0; if (asking) return; const found = mouse && under(mouse); if (found?.marks[0] !== lit[0]) head = null; for (const g of lit) g.classList.remove('pointed'); lit = found?.marks ?? []; for (const g of lit) g.classList.add('pointed');
    // The road takes half of the picture: only the cursor says that there is something to ask it.
    box.style.cursor = !found ? '' : found.street ? 'context-menu' : 'pointer'; label.hidden = !found || Boolean(found.street); if (label.hidden) return;
    label.textContent = found.command ?? found.name.toUpperCase(); const r = box.getBoundingClientRect(), w = label.offsetWidth, h = label.offsetHeight, { x, y, over } = spot(found, { left: r.left + box.clientLeft, top: r.top + box.clientTop });
    label.style.left = `${Math.max(4, Math.min(box.clientWidth - w - 4, x - w / 2))}px`; label.style.top = `${y > h + over + 6 ? y - h - over : over > 8 ? y + 24 : 4}px`;
  }
  const soon = () => { frame ||= requestAnimationFrame(light); };
  /** Asks what one can do there. False if there is nothing, or nobody to ask. */
  function askAt(at) {
    const found = ask && under(at); if (!found) return false; mouse = at; asking = false; light(); asking = true; label.hidden = true; ask(found, at, () => { asking = false; soon(); }); return true;
  }
  /** What is written over the picture is not a part of it. */
  const written = e => Boolean(e.target?.closest?.('.speech')), lift = () => { clearTimeout(finger?.timer); finger = null; };
  // A finger has no place until it touches: it points and clicks at once, and if it stays it asks.
  for (const kind of ['pointermove', 'pointerdown']) box.addEventListener(kind, e => {
    const at = { x: e.clientX, y: e.clientY }, touch = e.pointerType === 'touch'; mouse = touch || written(e) ? null : at; soon(); if (!touch || written(e)) return;
    if (kind === 'pointerdown') { lift(); spent = false; finger = { ...at, timer: setTimeout(() => { finger = null; spent = askAt(at); }, STAYS) }; } else if (finger && Math.hypot(at.x - finger.x, at.y - finger.y) > 10) lift();
  });
  for (const kind of ['pointerup', 'pointercancel']) box.addEventListener(kind, lift);
  box.addEventListener('pointerleave', () => { lift(); mouse = null; soon(); });
  box.addEventListener('mousedown', e => { if (e.button !== 1 && !written(e)) e.preventDefault(); }); // The cursor stays in the line.
  box.addEventListener('contextmenu', e => { if (!ask || written(e)) return; e.preventDefault(); if (!spent && !finger && !asking) askAt({ x: e.clientX, y: e.clientY }); });
  box.addEventListener('click', e => {
    if (spent || written(e)) { spent = false; return; } const at = { x: e.clientX, y: e.clientY }, found = under(at); if (!found) return;
    if (found.street) askAt(at); else if (found.command) exit(found.command); else person(found.word ?? found.name); soon();
  });
  return (next, people, waiting = {}) => {
    ways = next; entities = people; ({ cabs = [], train = false, things = [], room = null } = waiting); const { road = [] } = waiting; head = sizes = null; const scene = top(); if (!scene) return; for (const g of scene.querySelectorAll('.ways')) g.remove();
    const svg = document.createElementNS(SVG, 'svg'); svg.setAttribute('class', 'ways'); svg.setAttribute('viewBox', '0 0 1600 720'); svg.setAttribute('aria-hidden', 'true');
    // Two outlines: one takes the mouse and never changes, the other is what one sees. Of what is across the rails the second is drawn behind the trains, and the one over there lights up with it.
    const make = (into, name, shapes) => { const p = document.createElementNS(SVG, 'path'); p.setAttribute('class', name); p.setAttribute('d', line(shapes)); into.append(p); }, group = i => { const g = document.createElementNS(SVG, 'g'); g.dataset.way = i; return g; }, far = scene.querySelector('[data-train="far"]'); behind = [];
    const line = shapes => shapes.map(l => `M${l.map(p => p.join(' ')).join('L')}Z`).join(''); if (road.length) make(svg, 'road', road);
    const hidden = ways.flatMap((way, i) => ('behind' in way ? [i] : [])), places = ARROWS.places(hidden.length); spots = []; hidden.forEach((i, k) => { spots[i] = places[k]; });
    ways.forEach((way, i) => { const g = group(i), back = spots[i]; if (back) g.setAttribute('class', 'behind'); make(g, 'touch', back ? [back.touch] : way.shapes); make(g, 'show', back ? [arrow(way.behind, back.aside)] : way.shapes); svg.append(g);
      if (way.across) { make(g, 'touch across', way.across); const under = document.createElementNS(SVG, 'g'), low = group(i); under.setAttribute('class', 'ways rails'); make(low, 'show', way.across); under.append(low); far.before(under); behind[i] = [low, far]; } });
    scene.append(svg); soon();
  };
}
