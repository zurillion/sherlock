// The menu of the right button: what one can do with the person, the thing or the way out that is under the mouse. Presentation
// only: every line is a command that one could type, and the game gets that text. The menu says no more than the picture and
// the text do: a door that is locked still has OPEN, and what somebody knows is for the player to ask, unless they want to be told (inquiry.mjs).
import { account, formatMoney } from '../src/cab-economy.mjs';
import { boarding, nameOf, wordOf } from './pointing.mjs';
import { questions, rides, theories } from './inquiry.mjs';
import { minutesOf } from './stage.mjs';

const PASSABLE = 32 | 8, VISIBLE = 128, WATSON = 3;
/** The actions of the game that only some things have a rule for, by their number. */
const CLOSE = 14, COUNT = 15, OPEN = 36, SIT = 40, WEAR = 51;
/** Each cabbie and his hansom; the identities of Holmes, and what he wears for each. */
const HANSOM = { 31: 30, 34: 33 }, WORN = { 1: 14, 100: 101 }, POLICE = 109;
/** Two doors that the game never recognises by their name, and the police men who stand in the way at two gates. */
const UNNAMED = [53, 56], GUARDS = [11, 12];
/** As much as one person can carry, if he has nothing else. */
const STRENGTH = 64;

// --- What is in it ---------------------------------------------------------
const can = (e, action) => e.rules?.some(r => r.action === action);
const carried = (who, entities) => entities.filter(e => e?.id && e.parent === who && !e.person), weight = (id, entities) => entities[id].weight + entities.filter(e => e?.id && e.parent === id).reduce((a, e) => a + weight(e.id, entities), 0);
/** What he has the strength to take: a lamp or a letter, always; what weighs as much as he can carry, only with empty hands. The furniture never. */
function light(id, { state, entities }) { const w = weight(id, entities); return entities[id].rooms.length === 1 && (w < STRENGTH || w <= STRENGTH - carried(state.player_id, entities).reduce((a, e) => a + weight(e.id, entities), 0)); }
const look = (name, { state }) => state.dark ? [] : [{ command: `EXAMINE ${name}` }, { command: `EXAMINE CLOSELY ${name}` }];

function thing(id, at) {
  const { state, entities } = at, e = entities[id], name = wordOf(id, entities).toUpperCase(), me = state.player_id;
  // What somebody else holds, the game wants it asked from them.
  if (e.parent !== null && e.parent !== me && entities[e.parent].person) return [{ command: `SAY TO ${nameOf(e.parent, entities).toUpperCase()} "GIVE ME THE ${name}."` }];
  const mine = e.parent === me, inside = entities[me].parent === id;
  return [
    ...(can(e, SIT) ? [{ command: inside ? `GET OUT OF ${name}` : `SIT IN ${name}` }] : []), ...(can(e, OPEN) ? [{ command: `${e.attributes & PASSABLE ? 'CLOSE' : 'OPEN'} ${name}` }] : []),
    ...(!mine && light(id, at) ? [{ command: `TAKE ${name}` }] : []), ...look(name, at), ...(can(e, WEAR) && !(me in WORN) ? [{ command: `WEAR ${name}` }] : []), ...(mine && can(e, COUNT) ? [{ command: `COUNT ${name}` }] : []), ...(mine ? [{ command: `DROP ${name}` }] : []),
  ];
}

/** Holmes himself: how he gets up, his disguise, and what he has with him, which no picture shows. */
function himself(at) {
  const { state, entities, moving } = at, me = entities[state.player_id], seat = me.parent === null ? null : entities[me.parent];
  return [
    ...(!seat ? [] : can(seat, SIT) ? [{ command: `GET OUT OF ${seat.name.toUpperCase()}` }] : moving ? [] : [{ command: 'CLIMB OUT' }]), ...(me.id in WORN ? [{ command: `TAKE OFF ${entities[WORN[me.id]].name.toUpperCase()}` }] : []),
    { command: 'INVENTORY' }, ...carried(me.id, entities).filter(e => e.id !== WORN[me.id]).map(e => ({ label: wordOf(e.id, entities).toUpperCase(), entries: thing(e.id, at) })), { command: 'WAIT' }, { label: 'WAIT UNTIL …', entries: hoursFrom(state.clock).map(time => ({ label: time, command: `WAIT UNTIL ${time}` })) },
  ];
}
/** The times that one may want to wait for: the next hour by quarters, then hour by hour for half a day. */
export function hoursFrom(clock) {
  const now = minutesOf(clock), first = (Math.floor(now / 15) + 1) * 15, hour = Math.floor((first + 45) / 60 + 1) * 60, all = [0, 15, 30, 45].map(n => first + n); for (let t = hour; t - now < 720; t += 60) all.push(t);
  return all.map(t => { const h = Math.floor(t / 60) % 24; return `${h % 12 || 12}:${String(t % 60).padStart(2, '0')}${h < 12 ? 'AM' : 'PM'}`; });
}

const say = (name, words) => ({ command: `SAY TO ${name} "${words}"` }), behind = (label, entries) => (entries.length ? [{ label, entries }] : []);
function person(who, at) {
  const { state, entities, moving, fare, hints } = at, name = nameOf(who, entities).toUpperCase(), speak = (text = '') => ({ label: `SAY TO ${name} ${text ? `"${text}…"` : '…'}`, say: { who, name, text } });
  if (who === state.player_id) return himself(at);
  // Whoever sleeps, or is knocked out, is a thing for the game: one can even try to take them.
  if (!entities[who].person) return thing(who, at);
  if (who in HANSOM) return [
    ...(fare === who && owed(who, entities) ? [{ command: `PAY ${owed(who, entities)} TO ${name}` }] : []),
    ...(entities[state.player_id].parent !== HANSOM[who] || moving ? [] : hints ? ['GO TO', 'FURIOUSLY GO TO'].flatMap(how => behind(`SAY TO ${name} "${how} …"`, rides(name, HANSOM[who], how, at))) : [speak('GO TO ')]), say(name, 'HELLO.'), say(name, 'WAIT HERE.'), speak(),
  ];
  // Of two that have one name, the game always asks which one to go after, also when the other is far away.
  const shared = entities.some(e => e?.person && e.id !== who && e.name === entities[who].name); return [say(name, 'HELLO.'), say(name, 'FOLLOW ME.'), ...(who === WATSON ? [say(name, 'WAIT HERE.')] : []), ...(hints ? [...behind(`SAY TO ${name} "TELL ME ABOUT …"`, questions(who, name, at)), ...behind(`SAY TO ${name} WHAT YOU THINK …`, theories(who, name, at))] : []), speak(), ...(shared ? [] : [{ command: `FOLLOW ${name}` }])];
}

/** The door, the stairs or the bridge that a way out goes by, if one sees it. */
const gateOf = (way, { state, entities }) => { const e = way.gate && !GUARDS.includes(way.gate) ? entities[way.gate] : null; return e && e.attributes & VISIBLE && e.rooms.includes(state.room) ? e : null; };
function wayOut({ command, way }, at) {
  const gate = gateOf(way, at); if (!gate || UNNAMED.includes(gate.id)) return [{ command }];
  const name = gate.name.toUpperCase(), open = gate.attributes & PASSABLE; return [{ command }, ...(open && can(gate, CLOSE) ? [{ command: `LOOK THROUGH ${name}` }, { command: `CLOSE ${name}` }] : []), ...look(name, at)];
}

/** What is owed to a cabbie, as the game writes it; null if nothing is. */
export const owed = (who, entities) => { const { pence } = account({ entities }, who) ?? {}; return pence < 0 ? formatMoney(-pence).toUpperCase() : null; };
/** A cabbie asks Holmes for his money, by whatever name. */
export const isBill = text => /\bto\s+(?:you|an old man|the china man)\s+"\s*Right\s+guv'nor\s+that\s+will\s+be\b/i.test(text);
/** The state keeps what a ride has cost, but not that the cabbie has asked Holmes for it, and not somebody else: the text says so. `before` is what this function gave the last time. */
export function creditor(text, state, entities, before = null) {
  const still = who => who !== null && owed(who, entities) ? who : null; if (!isBill(text)) return still(before);
  const here = Object.keys(HANSOM).map(Number).filter(who => still(who) && entities[HANSOM[who]].rooms.includes(state.room)); return here.find(who => entities[state.player_id].parent === HANSOM[who]) ?? (here.includes(before) ? before : here[0] ?? null);
}

/** The menu for what pointing.mjs finds under the mouse: `{ title, entries }`. An entry is a command, or has more entries behind its label, or something to say to
 * somebody, still to be written. `at` is `{ state, entities, moving, cabs, fare, hints }`: the cabs that wait here, if the one he is in is on its way, which cabbie has asked for his money, and,
 * for who wants also what there is to ask and to state, what inquiry.mjs needs. */
export function menuOf(found, at) {
  const { state, entities, cabs = [] } = at, name = id => nameOf(id, entities).toUpperCase();
  if (found.street) return { title: state.name.toUpperCase(), entries: [{ command: 'HAIL CAB' }] };
  const who = found.who ?? (entities[found.id]?.person ? found.id : undefined); if (who !== undefined) return { title: name(who), entries: person(who, at) };
  if (found.id !== undefined) return { title: name(found.id), entries: thing(found.id, at) };
  // With two hansoms the game asks which one, and has no word for either.
  if (found.cab !== undefined) return { title: name(found.cab), entries: [{ command: boarding(found.cab, cabs).command }, ...(found.cab === POLICE || cabs.filter(id => id !== POLICE).length < 2 ? look(name(found.cab), at) : [])] };
  if (found.train) return { title: 'STEAM TRAIN', entries: [{ command: found.command }, ...look('STEAM TRAIN', at)] };
  if (!found.way) return { title: name(entities[state.player_id].parent), entries: [{ command: found.command }] };
  const gate = gateOf(found.way, at); return { title: gate ? name(gate.id) : 'WAY OUT', entries: wayOut(found, at) };
}

// --- On the page -----------------------------------------------------------
const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text }), EDGE = 6;
/** The click that takes the menu away does nothing else in the picture. */
function spend() {
  const over = () => { removeEventListener('click', stop, true); removeEventListener('pointerdown', over, true); }, stop = e => { e.stopPropagation(); e.preventDefault(); over(); };
  addEventListener('click', stop, true); setTimeout(() => addEventListener('pointerdown', over, true));
}
/** The menu itself. It stands over the whole page, since a picture may be lower than it. `choose` gets the entry; `open` shows a menu at a point
 * of the window, and calls `after` once it has gone, whatever closed it. */
export function createMenu(choose) {
  let now = null;
  function close(back = true) {
    if (!now) return; const { root, before, after, stop } = now; now = null; stop(); root.remove(); if (back) before?.focus?.({ preventScroll: true }); after();
  }
  // One line at a time is lit, the one that has the focus: the arrows move it, and so does the mouse.
  const lineOf = target => { const line = target?.closest?.('button'); return line && now.root.contains(line) ? line : null; }, light = line => { const it = line ?? now.root; if (document.activeElement !== it) it.focus({ preventScroll: true }); };
  /** What is lit in a menu that has just come: the first line for who uses the keys, the one below the mouse for who clicked, none for a finger. */
  const start = e => light(!e?.detail ? now.root.querySelector('button') : e.pointerType === 'touch' ? null : lineOf(document.elementFromPoint(e.clientX, e.clientY)));
  function fill({ title, entries }, from = null) {
    const { root, x, y } = now, head = make('div', 'title', title); if (from) { head.className = 'title back'; head.onclick = e => { from(); start(e); }; }
    const lines = entries.map(entry => { const b = make('button', entry.entries ? 'more' : '', entry.label ?? entry.command); b.type = 'button'; b.setAttribute('role', 'menuitem'); if (entry.entries) b.setAttribute('aria-haspopup', 'menu'); b.onclick = e => { if (entry.entries) { fill({ title: entry.label, entries: entry.entries }, () => fill({ title, entries }, from)); start(e); } else { close(); choose(entry); } }; return b; });
    root.setAttribute('aria-label', title); root.replaceChildren(head, ...lines); now.from = from; root.style.left = root.style.top = '0'; const { width, height } = root.getBoundingClientRect(), w = document.documentElement.clientWidth, h = innerHeight;
    root.style.left = `${Math.max(EDGE, Math.min(x + 2, w - width - EDGE))}px`; root.style.top = `${Math.max(EDGE, y + 2 + height + EDGE > h && y - 2 - height >= EDGE ? y - 2 - height : Math.min(y + 2, h - height - EDGE))}px`; root.scrollTop = 0;
  }
  function key(e) {
    const { root, from } = now, all = [...root.querySelectorAll('button')], i = all.indexOf(document.activeElement), to = { ArrowDown: (i + 1) % all.length, ArrowUp: i <= 0 ? all.length - 1 : i - 1, Home: 0, End: all.length - 1 }[e.key]; e.stopPropagation(); if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (to !== undefined) { e.preventDefault(); all[to].focus(); } else if (e.key === 'ArrowRight' && all[i]?.classList.contains('more')) { e.preventDefault(); all[i].click(); } else if (from && ['ArrowLeft', 'Backspace'].includes(e.key)) { e.preventDefault(); from(); start(); } else if (['Escape', 'Tab'].includes(e.key)) { e.preventDefault(); close(); }
  }
  return {
    get isOpen() { return now !== null; }, close,
    open(menu, { x, y }, after = () => {}) {
      close(); const root = make('div', 'picture-menu'); root.setAttribute('role', 'menu'); root.tabIndex = -1;
      const away = e => { if (root.contains(e.target)) return; if (e.type === 'pointerdown' && e.button === 0 && e.target.closest?.('.picture')) spend(); close(e.type === 'pointerdown'); }, gone = () => close(false), all = [['pointerdown', away], ['wheel', away], ['resize', gone], ['blur', e => { if (e.target === window) gone(); }]]; for (const [kind, f] of all) addEventListener(kind, f, { capture: true, passive: true });
      now = { root, x, y, before: document.activeElement, after, from: null, stop: () => { for (const [kind, f] of all) removeEventListener(kind, f, true); } };
      root.addEventListener('keydown', key); root.addEventListener('contextmenu', e => e.preventDefault()); root.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') light(lineOf(e.target)); }); root.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch' && now?.root === root) light(null); }); document.body.append(root); fill(menu); root.focus({ preventScroll: true });
    },
  };
}
