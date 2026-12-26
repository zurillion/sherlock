// The thread between a game and the model of Leatherhead, which may be in the same page or in
// another window of the same browser. The game tells where everybody and everything is each time
// something moves; nothing here changes a rule, and nothing leaves the browser.
import { lightOf } from '../stage.mjs';

const VISIBLE = 128, OPEN = 32 | 8, CHANNEL = 'sherlock-live';

/** The game as the model needs it: only plain data, taken from the state and the entities. */
export function snapshot(state, entities) {
  const by = new Map(entities.map(e => [e.id, e])), above = e => { const up = []; while (e.parent !== null && !up.includes(e.parent)) { up.push(e.parent); e = by.get(e.parent); } return up; }, places = e => e.rooms.filter(r => r > 0), people = new Set(entities.filter(e => e.person).map(e => e.id));
  const things = entities.filter(e => !e.person).map(e => {
    // What somebody carries, and what is in a piece of furniture, is where they are: its own room can be an old one.
    const up = above(e), holder = up.find(id => people.has(id)), root = by.get(holder ?? up.at(-1) ?? e.id), within = up.slice(0, holder === undefined ? up.length : up.indexOf(holder)).map(id => by.get(id));
    return { id: e.id, rooms: places(root), up, holder: holder ?? null, hidden: [e, ...within].some(x => !(x.attributes & VISIBLE)), shut: within.some(x => !(x.attributes & OPEN)), open: Boolean(e.attributes & OPEN) };
  }).filter(t => t.rooms.length);
  return {
    clock: state.clock, night: lightOf(state.clock) === 'night', room: state.room, name: state.name, over: Boolean(state.game_over),
    who: state.characters.filter(c => c.rooms.length).map(c => ({ id: c.id, me: c.is_player, badge: c.badge, name: c.name, room: c.rooms[0], parent: c.parent_id })), things,
    trains: state.trains.filter(t => t.rooms.length).map(t => ({ id: t.id, room: t.rooms[0] })),
  };
}

/**
 * The name of a game for the models. A page that is loaded again takes back the name it left when it
 * went away, so a model open in another window finds it again. The name is there only between one
 * load and the next: a copy of the tab does not get it, and stays another game.
 */
export function gameId(store) {
  const KEY = 'sherlock-live-game', use = f => { try { return f(store ?? globalThis.sessionStorage); } catch { return null; } }; // No storage: a new name each time.
  const id = use(s => s.getItem(KEY)) || Math.random().toString(36).slice(2, 10), take = () => use(s => s.removeItem(KEY)); take();
  return { id, take, leave: () => use(s => s.setItem(KEY, id)) };
}

/** The side of the game. `go` takes Holmes to a place, where the page has a way to do it. */
export function speaker({ go } = {}) {
  const { id, take, leave } = gameId(), air = new BroadcastChannel(CHANNEL); let last = null, sent = '', word = null, timer = 0;
  const say = () => { timer = 0; const shot = snapshot(...last), text = JSON.stringify(shot); if (text === sent) return false; sent = text; word = { game: id, at: Date.now(), can: Boolean(go), shot }; air.postMessage(word); return true; };
  air.onmessage = ({ data }) => { if (data.hello && (!data.game || data.game === id) && last) { clearTimeout(timer); if (!say()) air.postMessage(word); } else if (data.to === id && Number.isInteger(data.go)) go?.(data.go); };
  globalThis.addEventListener?.('pagehide', () => { leave(); air.postMessage({ game: id, gone: true }); }); globalThis.addEventListener?.('pageshow', e => { if (!e.persisted) return; take(); if (word) air.postMessage(word); });
  // A WAIT changes the state many times a second: a few words a second are enough.
  return { id, close() { clearTimeout(timer); air.close(); }, tell(state, entities) { last = [state, entities]; timer ||= setTimeout(say, 120); } };
}

/** The side of the model: the game asked for, or else the one that spoke last. */
export function listener(game, hear) {
  const air = new BroadcastChannel(CHANNEL); let now = null;
  air.onmessage = ({ data }) => {
    if (!data.game || data.hello || game && data.game !== game) return; if (data.gone) { if (now?.game === data.game) hear({ ...now, gone: true }); return; }
    if (now && now.game !== data.game && data.at < now.at) return; now = data; hear(now);
  };
  air.postMessage({ hello: true, game }); return { close: () => air.close(), go: room => now && air.postMessage({ to: now.game, go: room }) };
}
