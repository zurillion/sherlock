// What the people of the game say, in balloons over their heads, and what Holmes finds out, in balloons of his own with bubbles in place of
// the tail, as of a thought: an experiment, an option of the two pages that is off at first.
// The game knows nothing of it: the words are looked for in the text that it has already printed, which stays whole in its
// place. While a balloon is there the page waits: a click anywhere, ENTER or the space bar goes on, ESC skips what is left.
import { actIn } from './acts.mjs';
import { bodyOf, headOf } from './pointing.mjs';

export const BALLOONS_KEY = 'sherlock-balloons';

// --- Who says what ---------------------------------------------------------
const SAYS = /\b(says|saying|remarks|replies|shouts|exclaims|sobbing|asks|tells|whispers|mutters)\b/i;
/** Words of a name that by themselves are nobody. */
const COMMON = ['inspector', 'chief', 'constable', 'major', 'mrs', 'old', 'man', 'china', 'local', 'police', 'german', 'agent'], PROPER = 32768;
const capital = text => text.replace(/^./, c => c.toUpperCase());
/** Whoever has a name, with all the ways in which the game calls them: WATSON, INSPECTOR LESTRADE or just LESTRADE. Two policemen, and two cabbies, share one. */
function named(entities) {
  const all = new Map(); for (const e of entities) if (e?.person && e.id) { const p = all.get(e.name) ?? { who: [], name: e.noun & PROPER ? e.name.split(' ').map(capital).join(' ') : capital(e.name), words: [e.name, ...e.name.split(' ').filter(w => !COMMON.includes(w)), ...(e.name.endsWith('police man') ? ['police man'] : [])] }; p.who.push(e.id); all.set(e.name, p); }
  return [...all.values()].map(({ words, ...p }) => ({ ...p, found: new RegExp(`\\b(?:${words.join('|')})\\b`, 'i') }));
}
const NOBODY = { who: [], name: 'Someone' };
/** Who speaks, from what comes before the quotation mark: whoever the last sentence names first, or else its paragraph. Null if those are not words said by somebody else:
 * something written, or Holmes. */
function speaker(before, people) {
  const paragraph = before.trim().split('\n').at(-1), last = paragraph.split(/[.!?]\s+/).at(-1); if (!SAYS.test(last) || /^you\b/i.test(last)) return null;
  const first = text => people.map(p => ({ p, at: text.search(p.found) })).filter(q => q.at >= 0).sort((a, b) => a.at - b.at)[0]?.p; return first(last) ?? first(paragraph) ?? NOBODY;
}
const clean = text => text.replace(/\s+/g, ' ').replace(/ ([.,!?’])/g, '$1').replace(/‘ /g, '‘').trim();
/** Holmes, whatever he wears: of these entities the picture shows one. */
const HOLMES = [0, 1, 100];
/** What Holmes does to know something: what comes after it is what he finds, that no picture shows. And what he has on him. */
const FINDS = /^You (?:closely )?(?:examine|look through|count) .*\.(?:\n|$)/, HAS = /^You are carrying /, LOOKS = /^You (?:closely )?examine (?:the |an? )?(.*)\.\s*$/;
/** The answers that a thing cannot be done; not those to words that the game does not know, which are for who has written them. */
const REFUSED = /^(?:YOU CANNOT|I SEE NO|SORRY IT IS TOO DARK)|\b(?:IS|ARE) (?:OPEN|CLOSED|LOCKED|UNLOCKED|EMPTY)\W*$/;
/** The words of the game as a thought: what he sees, without saying that he sees it. */
const thought = (text, seen) => {
  const words = clean(text.split(/\n\s*\n/)[0]).replace(/" *([^"]*?) *"\.?/g, '“$1”').replace(/(^|[.!?] )You (?:can )?see (\w)/g, (_, end, first) => end + first.toUpperCase());
  return { who: HOLMES, name: 'Sherlock Holmes', text: /\w$/.test(words) ? `${words}.` : words, thought: true, ...(seen && { seen }) };
};
/** What is said in the messages of the game, in order: { who, name, text }, `who` being the entities that have that name; and, with `thought`, what Holmes finds out, `seen` being the thing that he has examined. */
export const speeches = (messages, entities) => told(messages, entities).filter(s => !s.act);
/** The same, and in its place, as { act }, what happens in parts (acts.mjs). */
function told(messages, entities) {
  const people = named(entities), out = []; let open = null, looking = false, seen = null;
  // The full stop of the last sentence is after the marks: here it goes with the words.
  const add = (by, text) => { text = clean(text); if (by && /\w/.test(text)) out.push({ who: by.who, name: by.name, text: /[.!?]’?$/.test(text) ? text : `${text}.` }); };
  for (const m of messages) {
    if (m.kind === 'error' && REFUSED.test(m.text?.trim())) out.push(thought(m.text)); if (m.kind !== 'narrative' || !m.text?.trim()) continue;
    const text = m.text.replace(/\r\n?/g, '\n').replace(/\x08/g, '').trimStart(), act = actIn(text); if (act) out.push({ act }); const parts = text.split('"'), done = text.match(FINDS)?.[0], found = done ? text.slice(done.length) : looking || HAS.test(text) ? text : '';
    // Of a close look what he finds is in the next message. If somebody then says something about it, that is theirs.
    looking = Boolean(done) && !found.trim(); if (done) seen = done.match(LOOKS)?.[1] ?? null; if (found.trim()) { const at = parts.findIndex((_, i) => i % 2 && speaker(parts[i - 1], people)), own = at < 0 ? found : parts.slice(0, at).join('"').slice(text.length - found.length).replace(/,?(?: and)? \w+\s*$/, ''); if (own.trim()) out.push(thought(own, seen)); seen = null; }
    // The game may open the marks at the end of a message: the words are in the next one.
    if (open) { add(open, parts[0]); open = null; if (parts.length < 3) continue; }
    for (let i = 1; i < parts.length; i += 2) {
      const by = speaker(parts[i - 1], people); let said = parts[i];
      // Somebody who reads a note aloud has marks inside their own.
      while (i + 2 < parts.length && /[^.!?,\s]\s*$/.test(said) && /^\s*[a-z]/i.test(parts[i + 1])) { said = `${said.trimEnd()} ‘${parts[i + 1].trim()}’${parts[i + 2]}`; i += 2; }
      if (i === parts.length - 1 && !said.trim()) open = by; else add(by, said);
    }
  }
  return out;
}

/** Cuts a speech into what fits in one balloon: at the end of a sentence, if it is not too far back, or after a comma, or between two words. */
export function split(text, fits) {
  const pages = []; let rest = text.trim();
  while (rest && !fits(rest)) {
    const cuts = [...rest.matchAll(/\s+/g)].map(m => m.index); if (!cuts.length) break; let a = 0, b = cuts.length - 1; while (a < b) { const m = Math.ceil((a + b) / 2); if (fits(rest.slice(0, cuts[m]) + ' …')) a = m; else b = m - 1; }
    const most = rest.slice(0, cuts[a]), end = (mark, least) => { const m = [...most.matchAll(mark)].at(-1), at = m ? m.index + m[0].length : 0; return at >= most.length * least ? at : 0; };
    const at = end(/[.!?][’']?(?=\s|$)/g, .4) || end(/[,;:](?=\s|$)/g, .6); pages.push(at ? rest.slice(0, at) : `${most} …`); rest = rest.slice(at || most.length).trim();
  }
  return rest ? [...pages, rest] : pages;
}

// --- Where it goes ---------------------------------------------------------
const TAIL = 26, BUBBLES = 46, EDGE = 8, NARROW = 220, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Where a balloon of this size goes in a picture: over the head of who speaks, or beside it when there is no room, off the heads of the others; at the bottom
 * for a voice whose owner one does not see. `head` is { x, y, half }: the middle of its top, and half its width. The result has the point of the tail too, and `tail` is how long that is, or less where there is not so much room. */
export function placeOf({ width, height }, { w, h }, head, others = [], tail = TAIL) {
  if (!head) return { x: (width - w) / 2, y: height - h - 3 * EDGE, tip: null };
  const over = (x, y, o) => Math.max(0, Math.min(x + w, o.right) - Math.max(x, o.left)) * Math.max(0, Math.min(y + h, o.bottom) - Math.max(y, o.top)), own = { left: head.x - head.half, right: head.x + head.half, top: head.y, bottom: head.y + head.half * 2.6 };
  const covered = ({ x, y }) => others.reduce((a, o) => a + over(x, y, o), 9 * over(x, y, own)), least = list => list.reduce((a, b) => (covered(b) < covered(a) - 1 ? b : a)), across = x => clamp(x, EDGE, Math.max(EDGE, width - w - EDGE)), down = y => clamp(y, EDGE, Math.max(EDGE, height - h - EDGE));
  const up = Math.min(tail, head.y - h - EDGE); if (up >= TAIL) return { ...least([-.5, -.35, -.65, -.2, -.8].map(k => ({ x: across(head.x + k * w), y: head.y - up - h }))), tip: { x: clamp(head.x, EDGE, width - EDGE), y: Math.max(head.y - 5, EDGE) } };
  const sides = width - head.x > head.x ? [1, -1] : [-1, 1], at = side => ({ x: head.x + side * (head.half + 3), y: clamp(head.y + head.half * 1.3, EDGE, height - EDGE) });
  const { side, ...place } = least(sides.flatMap(side => [-.2, -.5, .1, -.8].map(k => ({ side, x: across(side > 0 ? at(side).x + tail : at(side).x - tail - w), y: down(head.y + k * h) })))); return { ...place, tip: at(side) };
}
/** The outline of a balloon: a rectangle with round corners, and a tail to its point if it has one; or three bubbles, always smaller, if it is a thought; two where they are too near. */
export function outline({ x, y, tip }, { w, h }, thought = false) {
  if (thought && tip) {
    const X = x + w, Y = y + h; if (tip.x >= x && tip.x <= X && tip.y >= y && tip.y <= Y) return outline({ x, y, tip: null }, { w, h }, true); const from = [clamp(tip.x, x + Math.min(24, w / 3), X - Math.min(24, w / 3)), clamp(tip.y, y + Math.min(24, h / 3), Y - Math.min(24, h / 3))]; if (tip.y > Y) from[1] = Y; else if (tip.y < y) from[1] = y; else from[0] = tip.x < x ? x : X;
    const [dx, dy] = [tip.x - from[0], tip.y - from[1]], long = Math.hypot(dx, dy) || 1, n = v => Math.round(v * 10) / 10, sizes = long < 34 ? [7, 4.5] : [8, 5.5, 3.8], room = q => q.reduce((a, r) => a + 2 * r, -q.at(-1)), all = sizes.map(q => q * Math.min(1.2, long / (room(sizes) + 10))), gap = (long - room(all)) / all.length; let at = 0;
    return outline({ x, y, tip: null }, { w, h }, true) + all.map(q => { at += gap + q; const cx = from[0] + dx * at / long, cy = from[1] + dy * at / long; at += q; return `M${n(cx - q)} ${n(cy)}A${n(q)} ${n(q)} 0 1 1 ${n(cx + q)} ${n(cy)}A${n(q)} ${n(q)} 0 1 1 ${n(cx - q)} ${n(cy)}Z`; }).join('');
  }
  const r = Math.min(thought ? 26 : 16, w / 4, h / (thought ? 2.5 : 4)), base = Math.min(11, w / 4 - 1, h / 4 - 1), X = x + w, Y = y + h, n = v => Math.round(v * 10) / 10, side = !tip ? '' : tip.y > Y ? 'bottom' : tip.y < y ? 'top' : tip.x < x ? 'left' : tip.x > X ? 'right' : '';
  // The tail starts on the side that faces the head, as near as the corners let it.
  const u = side === 'bottom' || side === 'top' ? clamp(tip.x, x + r + base, X - r - base) : side ? clamp(tip.y, y + r + base, Y - r - base) : 0, to = side && `L${n(tip.x)} ${n(tip.y)}`, corner = (a, b) => `A${n(r)} ${n(r)} 0 0 1 ${n(a)} ${n(b)}`;
  return `M${n(x + r)} ${n(y)}${side === 'top' ? `H${n(u - base)}${to}L${n(u + base)} ${n(y)}` : ''}H${n(X - r)}${corner(X, y + r)}${side === 'right' ? `V${n(u - base)}${to}L${n(X)} ${n(u + base)}` : ''}V${n(Y - r)}${corner(X - r, Y)}${side === 'bottom' ? `H${n(u + base)}${to}L${n(u - base)} ${n(Y)}` : ''}H${n(x + r)}${corner(x, Y - r)}${side === 'left' ? `V${n(u + base)}${to}L${n(x)} ${n(u - base)}` : ''}V${n(y + r)}${corner(x + r, y)}Z`;
}

// --- On the page -----------------------------------------------------------
const SVG = 'http://www.w3.org/2000/svg', make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
/** Waits for whoever plays: true to go on, false to skip the rest. Meanwhile nothing else in the page takes a click. */
function turned() {
  return new Promise(done => {
    const stop = e => { e.preventDefault(); e.stopImmediatePropagation(); }, over = go => { for (const [kind, f] of all) removeEventListener(kind, f, true); document.body.classList.remove('talking'); done(go); };
    const click = e => { stop(e); over(true); }, key = e => { if (e.ctrlKey || e.metaKey || e.altKey || !['Enter', ' ', 'Escape'].includes(e.key)) return; stop(e); if (!e.repeat) over(e.key !== 'Escape'); };
    const all = [...['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'dblclick'].map(kind => [kind, stop]), ['click', click], ['keydown', key]]; for (const [kind, f] of all) addEventListener(kind, f, { capture: true, passive: false }); document.body.classList.add('talking');
  });
}
/** Where one sees a piece of the drawing: of a driver who looks in through the trap of a cab, only what is in the trap. */
function seen(e) {
  const b = e.getBoundingClientRect(), g = e.closest('[clip-path]'), hole = g?.ownerDocument.getElementById(g.getAttribute('clip-path').slice(5, -1))?.firstElementChild?.getBBox(); if (!hole) return b;
  const m = g.getScreenCTM(), l = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => new DOMPoint(hole.x + u * hole.width, hole.y + v * hole.height).matrixTransform(m)), xs = l.map(p => p.x), ys = l.map(p => p.y);
  return { left: Math.max(b.left, Math.min(...xs)), right: Math.min(b.right, Math.max(...xs)), top: Math.max(b.top, Math.min(...ys)), bottom: Math.min(b.bottom, Math.max(...ys)) };
}
const boxes = g => bodyOf(g).map(seen).filter(b => b.right > b.left && b.bottom > b.top);
/** How long a tail may be that goes over the roof of a cab, and no less than it must. */
const LONG = 120;
/** The head of who speaks, in points of the picture, and those of the others. Of two that have the same name it is the one that one sees. Who sits in a cab that one sees from outside, in
 * these `entities`, has no figure there: then it is the opening over its doors, or the window, `inside`, and `over` says how far its tail has to come down. Who is in the dark is only a shape, `dim`: then the balloon says the name, as the text does. */
function headsIn(box, who, entities = []) {
  const scene = [...box.querySelectorAll('.scene')].at(-1), r = box.getBoundingClientRect(), left = r.left + box.clientLeft, top = r.top + box.clientTop, all = new Map(); if (!scene) return { head: null, others: [] };
  const shapes = new Set(); for (const g of scene.querySelectorAll('[data-who], [data-driver]')) { const l = boxes(g), id = +(g.dataset.who ?? g.dataset.driver); if (l.length) all.set(id, [...all.get(id) ?? [], ...l]); if ('dim' in g.dataset) shapes.add(id); }
  const found = [...all].map(([id, l]) => { const h = headOf(l), a = Math.min(...l.map(b => b.left)), b = Math.max(...l.map(b => b.right)), high = Math.max(...l.map(b => b.bottom)) - h.y; return { id, dim: shapes.has(id), x: h.x - left, y: h.y - top, half: Math.min((b - a) / 2, Math.max(high * .08, (b - a) * .35)) }; }).filter(h => h.x > 0 && h.x < box.clientWidth && h.y < box.clientHeight);
  const head = found.find(h => who.includes(h.id)) ?? who.map(id => seatIn(scene, entities[id]?.parent, { left, top })).find(Boolean) ?? null; return { head, others: found.filter(h => h !== head).map(h => ({ left: h.x - h.half, right: h.x + h.half, top: h.y, bottom: h.y + h.half * 2.6 })) };
}
/** Where one sits in a cab that stands in the picture, or null: what one sees of its seat from outside. */
function seatIn(scene, cab, { left, top }) {
  const g = cab && [...scene.querySelectorAll(`[data-cab="${cab}"]`)].find(g => g.getAttribute('display') !== 'none' && g.querySelector('[data-seat]')), e = g?.querySelector('[data-seat] path'), b = e && seen(e); if (!b || b.right <= b.left || b.bottom <= b.top) return null;
  const driver = g.querySelector('[data-driver]'), h = b.bottom - b.top, y = b.top + h * .4, roof = driver ? Math.min(...boxes(driver).map(b => b.top)) : b.top;
  return { id: null, inside: true, x: (b.left + b.right) / 2 - left, y: y - top, half: Math.min((b.right - b.left) / 2, h / 3), over: Math.min(LONG, y - roof + 6) };
}
/** Makes the people in a picture talk, if `on` says so: one balloon after the other, until the last one has been read. `after` is for when the picture shows the new state of the
 * game. `before` comes first, while it still shows the old one: who speaks and then goes away has a balloon there, with whatever is said before that. `look` is what Holmes does with the thing
 * that he examines, as long as its balloon is there: from the name of it to { thing, back }, the rectangle round it on the screen and what puts him as he was, or to null (lens.mjs).
 * `keep` is for who was found here, has spoken and is already gone, all in one turn, and is in neither picture: with the entities of each name it shows them in the new one, and with an empty list no longer (picture.mjs).
 * `act` shows a part of what happens in more than one, or nothing of it any more, and says if the picture has it: that comes also without the balloons, with the words of the game in a corner. */
export function balloonsIn(box, on = () => true, look = null, keep = () => {}, act = () => false) {
  let people = []; const heads = who => headsIn(box, who, people), room = () => ({ width: box.clientWidth, height: box.clientHeight });
  async function say(speech, entities) {
    // Without its drawing, he stands and thinks.
    const lens = speech.seen && look ? await look(speech.seen, entities).catch(() => null) : null; try { return await balloon(speech, lens?.thing); } finally { lens?.back(); }
  }
  /** What he looks at stays in sight, unless it is as large as the picture. */
  function seenIn(r) { const b = box.getBoundingClientRect(), left = b.left + box.clientLeft, top = b.top + box.clientTop; return r && r.right - r.left < b.width * .45 ? [{ left: r.left - left, right: r.right - left, top: r.top - top, bottom: r.bottom - top }] : []; }
  async function balloon({ who, name, text, thought = false }, thing) {
    const line = document.createElementNS(SVG, 'svg'), path = document.createElementNS(SVG, 'path'), paper = make('div', thought ? 'balloon thought' : 'balloon'), words = make('p', 'said'), by = make('strong', 'by', name), size = () => ({ w: paper.offsetWidth, h: paper.offsetHeight });
    line.setAttribute('class', 'balloon-line'); line.append(path); paper.append(by, words, make('span', 'on', 'continue ▸')); for (const e of [line, paper]) e.setAttribute('aria-hidden', 'true'); box.append(line, paper); // The text of the game already says it.
    let at; const find = () => { at = heads(who); at.others.push(...seenIn(thing)); by.hidden = thought || !!at.head && !at.head.inside && !at.head.dim; }, tail = thought ? BUBBLES : TAIL, put = () => { const s = size(), place = placeOf(room(), s, at.head, at.others, tail); paper.style.left = `${place.x}px`; paper.style.top = `${place.y}px`; path.setAttribute('d', outline(place, s, thought)); };
    // As high as there is over the head, if at least three lines fit there; otherwise it goes beside it, as wide as there is on the larger side, unless that is
    // too narrow, as on a telephone: then over the head again, even one line at a time.
    find(); words.textContent = 'M'; const one = size().h, least = one + 2 * parseFloat(getComputedStyle(words).lineHeight), over = at.head ? at.head.y - TAIL - EDGE : 0, beside = at.head ? Math.max(at.head.x, room().width - at.head.x) - at.head.half - 3 - tail - EDGE : Infinity, above = over >= least || beside < NARROW && over >= one, high = above ? Math.min(Math.max(least, room().height * .42), over) : room().height * .6; if (!above && at.head) paper.style.maxWidth = `min(${Math.max(beside, NARROW / 2)}px, 31em, 78cqw)`;
    const again = () => { find(); put(); };
    addEventListener('resize', again); try { for (const page of split(text, t => { words.textContent = t; return size().h <= high; })) { words.textContent = page; put(); if (!await turned()) return false; } return true; } finally { removeEventListener('resize', again); line.remove(); paper.remove(); }
  }
  /** One part after the other: of the last one the picture stays, for who speaks then. */
  async function play(parts) {
    for (const part of parts) {
      if (!act(part)) return true; if (part.said && on()) continue;
      const paper = make('div', 'caption'), words = make('p', 'said', part.text); words.hidden = !part.text; paper.append(words, make('span', 'on', 'continue ▸')); paper.setAttribute('aria-hidden', 'true'); box.append(paper);
      try { if (!await turned()) return false; } finally { paper.remove(); }
    }
    return true;
  }
  let left = null; const all = async (list, entities) => { for (const speech of list) if (speech.act ? !await play(speech.act) : on() && !await say(speech, entities)) return false; return true; }, quiet = list => !on() && !list.some(s => s.act);
  return {
    async before(messages, state, entities) {
      left = null; people = entities; if (!state || state.dark) return; const list = told(messages, entities); if (quiet(list)) return; const here = new Set(state.visible.map(e => e.id)), gone = list.findLastIndex(({ who, thought }) => !thought && who?.length && !who.some(id => here.has(id)) && heads(who).head);
      left = { messages, list: [] }; if (await all(list.slice(0, gone + 1), entities)) left.list = list.slice(gone + 1);
    },
    async after(messages, entities) {
      const list = left?.messages === messages ? left.list : told(messages, entities); left = null; people = entities; if (quiet(list)) return;
      const gone = on() ? list.filter(({ who, thought }) => !thought && who?.length && !heads(who).head).map(({ who }) => who) : []; if (gone.length) keep(gone);
      try { await all(list, entities); } finally { if (gone.length) keep([]); if (list.some(s => s.act)) act(null); }
    },
  };
}
/** What Holmes says to somebody, as the game takes it: one speech in its marks, that are the only ones, with a full stop at the end. Null if there is nothing in it. */
export function spoken(name, text) {
  const words = text.replace(/[‘’]/g, "'").replace(/["“”]/g, '').replace(/…/g, '...').replace(/\s+/g, ' ').trim().toUpperCase(); return /\w/.test(words) ? `SAY TO ${name} "${words}${/[.!?]$/.test(words) ? '' : '.'}"` : null;
}
/** The line of the game holds so many letters. */
const LINE = 128;
/** How wide is the space to write in when it is empty, in points: it grows with the words. */
const LEAST = 190;
/** A balloon over the head of Holmes, where one writes what he says: ENTER says it, ESC gives it up. `say` gets the command, if `ready` lets it; `complete` is for the keys, as in the line. */
export function speechIn(box, { say = () => {}, ready = () => true, complete = () => {} } = {}) {
  let now = null; const room = () => ({ width: box.clientWidth, height: box.clientHeight });
  function put() {
    if (!now) return; const { form, path, field } = now; field.style.width = '0'; field.style.width = `${Math.max(LEAST, field.scrollWidth + 8)}px`; const at = headsIn(box, [now.me]), s = { w: form.offsetWidth, h: form.offsetHeight }, place = placeOf(room(), s, at.head, at.others);
    form.style.left = `${place.x}px`; form.style.top = `${place.y}px`; path.setAttribute('d', outline(place, s));
  }
  function close(back = true) { if (!now) return; const { form, line, before } = now, mine = form.contains(document.activeElement); now = null; removeEventListener('resize', put); form.remove(); line.remove(); if (back && mine) before?.focus?.({ preventScroll: true }); }
  return {
    /** Where one is writing, if one is. */
    get field() { return now?.field ?? null; }, close,
    open({ who, name, text = '' }, state) {
      close(); const line = document.createElementNS(SVG, 'svg'), path = document.createElementNS(SVG, 'path'), form = make('form', 'balloon speech'), by = make('label', 'by', `Say to ${name.toLowerCase()}`), row = make('div', 'words'), field = make('input', ''), send = make('button', 'send', 'say ▸'), no = make('button', 'no', '×'); line.setAttribute('class', 'balloon-line'); line.setAttribute('aria-hidden', 'true'); line.append(path);
      by.htmlFor = field.id = 'speech'; Object.assign(field, { type: 'text', value: text, maxLength: LINE - `SAY TO ${name} "."`.length, autocomplete: 'off', spellcheck: false, enterKeyHint: 'send' }); for (const [k, v] of [['autocapitalize', 'none'], ['autocorrect', 'off']]) field.setAttribute(k, v); send.type = 'submit'; no.type = 'button'; no.setAttribute('aria-label', 'Cancel');
      row.append('“', field, '”'); form.append(by, no, row, send); box.append(line, form); now = { who, room: state.room, me: state.player_id, form, line, path, field, before: document.activeElement }; put(); addEventListener('resize', put);
      form.onsubmit = e => { e.preventDefault(); const command = spoken(name, field.value); if (!command || !ready()) return; close(); say(command); }; no.onclick = () => close();
      field.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); close(); } else complete(e); }); field.addEventListener('input', put); field.focus({ preventScroll: true }); field.setSelectionRange(text.length, text.length);
    },
    /** The game has gone on: who has written something keeps it, as long as the other is there to hear it. */
    again(state) { if (!now) return; if (now.room !== state.room || !now.field.value.trim() || !state.dark && !state.visible.some(e => e.id === now.who)) close(); else { now.me = state.player_id; put(); } },
  };
}
/** A box to tick, off at first, whose choice is remembered. */
/** The same for a menu: `after` is given the choice, and not for the one that is remembered. */
export function rememberedMenu(menu, key, after = () => {}) {
  try { const kept = localStorage.getItem(key); if ([...menu.options].some(o => o.value === kept)) menu.value = kept; } catch { /* No storage. */ }
  menu.addEventListener('change', () => { try { localStorage.setItem(key, menu.value); } catch { /* It just will not be remembered. */ } after(menu.value); });
}
export function rememberedBox(box, key, after = () => {}) {
  try { box.checked = localStorage.getItem(key) === 'true'; } catch { /* No storage. */ }
  box.addEventListener('change', () => { try { localStorage.setItem(key, String(box.checked)); } catch { /* It just will not be remembered. */ } after(); });
}
