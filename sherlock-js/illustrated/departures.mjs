// Who has just gone away, and where: a sign over the way out that they took, with their name. The picture shows a place as it is at the end of a turn,
// so that somebody who leaves is simply not there any more, and only the text said where they went. Presentation only: it is read in that text,
// and nothing of it is kept in the game. The signs stay until the next command, or as long as a WAIT lasts, if Holmes does not move.
import { around, bodyOf } from './pointing.mjs';

const TOWARDS = { north: 'N', south: 'S', east: 'E', west: 'W', northeast: 'NE', northwest: 'NW', southeast: 'SE', southwest: 'SW', up: 'UP', down: 'DOWN' };
const LEAVES = /^(?:the )?(.+?) (?:goes (?:through (?:the )?(.+)|(\w+))|climbs (into|out of) (?:the )?(.*\b(?:cab|train)))$/i, MOVES = /(?:^|\n)\s*You (?:go|climb) /i;

/** Who goes away in the messages of a turn: { who, name, word } and the `exit` they take, or the cab or the train, `into`, they get into;
 * `out` for who gets off while Holmes stays inside. What came before he arrived himself is of another place, and whoever is here again has not gone. */
export function departures(messages, state, entities) {
  const all = messages.filter(m => m.kind === 'narrative' && m.text).map(m => m.text).join('\n').replace(/\r\n?/g, '\n').replace(/\x08/g, ''), here = all.split(MOVES).at(-1), out = [], holmes = entities[state.player_id].parent;
  // What is between the marks somebody has said.
  for (const sentence of here.split('"').filter((_, i) => i % 2 === 0).join('\n').split(/[.\n]/)) {
    const m = sentence.trim().match(LEAVES); if (!m) continue; const [, name, door, towards, way, vehicle] = m, people = entities.filter(e => e?.person && e.name === name.toLowerCase() && e.id !== state.player_id);
    const gone = people.find(e => (way ? e.parent !== holmes : !e.rooms.includes(state.room))); if (!gone) continue; const sign = { who: gone.id, name: gone.name.toUpperCase() };
    if (way === 'into') { if (gone.parent !== null) out.push({ ...sign, word: vehicle.toUpperCase(), into: gone.parent }); continue; }
    if (way) { if (holmes !== null) out.push({ ...sign, word: 'OUT', out: true }); continue; }
    const exit = door ? state.exits.find(e => e.gate && entities[e.gate].name === door.toLowerCase()) : state.exits.find(e => e.direction === TOWARDS[towards.toLowerCase()]);
    if (exit || towards) out.push({ ...sign, word: exit ? Object.keys(TOWARDS).find(k => TOWARDS[k] === exit.direction)?.toUpperCase() ?? exit.direction : towards.toUpperCase(), exit: exit ?? null });
  }
  // Who goes and comes back and goes again has one sign, the last.
  return out.filter((s, i) => !out.slice(i + 1).some(t => t.who === s.who));
}
/** The signs of before with the new ones: one each, and none for who is back. */
export const signsNow = (old, fresh, state, entities) => [...old.filter(s => !fresh.some(f => f.who === s.who) && (s.into !== undefined ? entities[s.who].parent === s.into : s.out || !entities[s.who].rooms.includes(state.room))), ...fresh];

/** Where the arrow of a sign ends, in the 1600 x 720 points of a picture: on a door, in the middle of a path. From `y`, that is the best place, it can go
 * down as far as `low`. Of a way that the picture does not show one sees only which way it is, `turn` degrees from straight ahead, like the arrow on the floor: the sign is
 * at the bottom, wherever there is room. Null if it is not drawn at all. */
export function tipOf({ exit, out }, ways) {
  const way = ways.find(w => (out ? w.out : exit && w.direction === exit.direction && w.target === exit.target)); if (!way) return null; if ('behind' in way) return { x: 800, y: 712, low: 712, free: true, turn: way.behind };
  const points = (way.shapes?.length ? way.shapes : way.beyond ?? []).flat(); if (!points.length) return null; const xs = points.map(p => p[0]), ys = points.map(p => p[1]), top = Math.min(...ys), high = Math.max(...ys) - top, flat = way.kind === 'path' || way.kind === 'street';
  const y = Math.min(690, flat ? top + high / 2 : top + Math.min(high * .3, 70)); return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y, low: Math.max(y, Math.min(690, top + high * (flat ? .5 : .7))) };
}
/** Where a sign of this size goes, in the points of the screen: over the end of its arrow, higher up or to one side if somebody stands there. `people` are their rectangles, `taken` those of
 * the other signs. The result has the length of the arrow, and how far from the left side of the sign it starts; without a `tip`, or with one that is `free`, there is no arrow, and the sign stays at the bottom. */
export function placeOf({ width, height }, { w, h }, tip, people = [], taken = []) {
  const across = x => Math.max(EDGE, Math.min(Math.max(EDGE, width - w - EDGE), x)), over = (r, o) => Math.max(0, Math.min(r.right, o.right) - Math.max(r.left, o.left)) * Math.max(0, Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top));
  const cost = (left, top, arrow, x) => { const sign = { left, top, right: left + w, bottom: top + h }, stem = { left: x - WIDE / 2, right: x + WIDE / 2, top: top + h, bottom: top + h + arrow };
    // A face counts more than the rest, and another sign more than everything.
    return people.reduce((a, o) => a + over(sign, o) + 4 * over(sign, { ...o, bottom: o.top + (o.bottom - o.top) * .2 }) + .6 * over(stem, o), 0) + taken.reduce((a, o) => a + 40 * (over(sign, o) + over(stem, o)), 0); };
  let best = null; const offer = (left, top, arrow, x, far) => { const c = cost(left, top, arrow, x) + far; if (!best || c < best.c - .5) best = { c, left, top, arrow, at: x - left }; };
  if (!tip || tip.free) { const top = height - EDGE - h; for (let i = 0; i <= 20; i++) { const left = across((width - w) * i / 20); offer(left, top, 0, left + w / 2, Math.abs(left + w / 2 - (tip?.x ?? width / 2)) * .5); } }
  else {
    const x = Math.max(EDGE + WIDE, Math.min(width - EDGE - WIDE, tip.x));
    for (const y of [tip.y, (tip.y + tip.low) / 2, tip.low]) for (let arrow = ARROW; y - arrow - h >= EDGE; arrow += 8) for (const k of [.5, .35, .65, .2, .8, .08, .92]) { const left = across(x - k * w); if (x - left >= WIDE / 2 + 2 && left + w - x >= WIDE / 2 + 2) offer(left, y - arrow - h, arrow, x, (arrow - ARROW) * 2 + Math.abs(k - .5) * w * .5 + (y - tip.y)); }
    // No room over it: as high as it can be.
    if (!best) { const left = across(x - w / 2); offer(left, EDGE, Math.max(SHORT, tip.low - EDGE - h), x, 0); }
  }
  const { left, top, arrow, at } = best; return { left, top, arrow, at };
}
/** In points of the screen: how long an arrow is at least, the same where there is little room, how wide it is, and how near a sign comes to the side of the picture. */
const ARROW = 26, SHORT = 16, WIDE = 24, EDGE = 4;

/** The rectangles of who is in the picture, in its own points. */
export function peopleIn(box, which = '[data-who], [data-driver]') {
  const scene = [...box.querySelectorAll('.scene')].at(-1), r = box.getBoundingClientRect(), x = r.left + box.clientLeft, y = r.top + box.clientTop; if (!scene) return [];
  return [...scene.querySelectorAll(which)].map(g => around(bodyOf(g).map(e => e.getBoundingClientRect()), { left: x, top: y, right: x + box.clientWidth, bottom: y + box.clientHeight })).filter(Boolean).map(b => ({ left: b.left - x, right: b.right - x, top: b.top - y, bottom: b.bottom - y }));
}
/** Puts the signs over a picture. `tip` turns one into the end of its arrow, or into null. Who takes the same way shares one. */
export function signsOver(box) {
  let signs = [], tip = () => null, shown = [], before = '';
  function put() {
    // What is the same stays as it is: the picture is dressed again at every minute.
    const k = box.clientWidth / 1600, ends = signs.map(s => tip(s)), now = signs.length ? JSON.stringify([signs, ends, k]) : ''; if (now === before) return; before = now;
    for (const e of shown.splice(0)) e.remove(); const groups = new Map(), taken = [], people = signs.length ? peopleIn(box) : [];
    for (const s of signs) { const key = s.into ?? (s.out ? 'out' : s.word); groups.set(key, [...groups.get(key) ?? [], s]); }
    for (const group of groups.values()) {
      const end = ends[signs.indexOf(group[0])], sign = document.createElement('div'), to = document.createElement('b'); sign.className = !end ? 'gone plain' : end.free ? 'gone turned' : 'gone'; if (end?.free) sign.style.setProperty('--turn', `${end.turn}deg`); sign.setAttribute('aria-hidden', 'true'); // The text says it already.
      for (const { name } of group) { const row = document.createElement('span'); row.textContent = name; sign.append(row); } to.textContent = `${group[0].into !== undefined ? 'INTO ' : ''}${group[0].word}`; sign.append(to); box.append(sign); shown.push(sign);
      const w = sign.offsetWidth, h = sign.offsetHeight, { left, top, arrow, at } = placeOf({ width: box.clientWidth, height: box.clientHeight }, { w, h }, end && { ...end, x: end.x * k, y: end.y * k, low: (end.low ?? end.y) * k }, people, taken);
      taken.push({ left, right: left + w, top, bottom: top + h + arrow }); sign.style.left = `${left}px`; sign.style.top = `${top}px`; sign.style.setProperty('--tip', `${at}px`); sign.style.setProperty('--long', `${arrow}px`);
    }
  }
  globalThis.ResizeObserver && new ResizeObserver(put).observe(box);
  return (next, where) => { signs = next; tip = where; put(); };
}
