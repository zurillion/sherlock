// What the picture must show for a state of the game. Presentation only: it
// reads the state and the entities, and never changes them.
const PASSABLE = 32; // The attribute that opening a door sets.
const WATSON = 3, CHRONICLE = 25, ARMCHAIRS = [23, 24];
const CABS = [30, 33], TRAVELLING = 1; // The two hansoms, and the room they are in on the way.

const ACROSS = { 20: 21, 21: 20, 22: 23, 23: 22 }; // The platforms of King's Cross, in pairs with the rails between.

/** Night begins and ends when the rules say it gets dark (World.timeClass). */
export function lightOf({ hour, period }) {
  const h = hour % 12 + (period === 'pm' ? 12 : 0);
  return h >= 20 || h < 6 ? 'night' : 'morning';
}

/** Who is in the picture, and how: Holmes under the identity of the moment, and Watson.
 * An armchair of the game holds two people, and forgets who sat down first: then
 * Watson is always the one on the other's knees. In the dark Holmes still knows where
 * he is himself, and who is sitting on him. In a cab there are only the people who sit
 * in that one: two cabs can be in the same room. Whoever is inside something that has
 * no drawing, or in a cab while Holmes is in the street, stays in the text. */
function castOf(state, entities, cab) {
  const player = entities[state.player_id], watson = entities[WATSON];
  const place = e => cab !== null ? e.parent === cab ? 'cab' : null : e.parent === null ? 'standing' : ARMCHAIRS.includes(e.parent) ? e.parent : null;
  const here = place(player), there = watson.rooms.includes(state.room) ? place(watson) : null, together = ARMCHAIRS.includes(here) && here === there, cast = [];
  if (here !== null) cast.push({ who: state.player_id, at: here, pose: together ? 'under' : 'alone' });
  if (there !== null && (together || !state.dark)) cast.push({ who: WATSON, at: there, pose: together ? 'lap' : 'alone', paper: entities[CHRONICLE].parent === WATSON });
  return cast;
}

/** Where each cab waits in a street: the first to come in front, the other behind it.
 * `before` is where they were, so that a cab stays put when the other one leaves. */
export function parkCabs(ids, before = {}) {
  const at = {}; for (const slot of ['front', 'back']) if (ids.includes(before[slot])) at[slot] = before[slot];
  for (const id of ids) if (!Object.values(at).includes(id)) at['front' in at ? 'back' : 'front'] = id;
  return at;
}

/** Which trains stand in the picture: at this platform, and at the one across the rails.
 * The state lists a train at a platform only while it takes passengers. */
function trainsOf({ room, trains = [] }) {
  const stands = at => trains.some(t => t.rooms.includes(at)); return { near: room in ACROSS && stands(room), far: room in ACROSS && stands(ACROSS[room]) };
}

/** A WAIT goes through its minutes in a moment, and a train can come and go inside one:
 * in the picture it stays long enough to be seen, and takes its time to leave. `held`
 * is what this function gave before; `until` is there when the train has gone. */
export const STAY = 3000, LEAVE = 1200;
export function holdTrains(trains, held, time) {
  const next = {};
  for (const at of ['near', 'far']) {
    const train = held[at]; if (trains[at]) next[at] = train && !train.until ? train : { since: time };
    else if (train) { const until = train.until ?? Math.max(train.since + STAY, time + LEAVE); if (until > time) next[at] = { since: train.since, until }; }
  }
  return next;
}

/** `scenes` is the list in images/scenes.json. For the rules a street at night is
 * dark without a lamp: the place is still described, only the things in it are
 * not. So the night picture stays, without them. */
export function stageOf(state, entities, scenes) {
  // Whoever has got into a cab sees its inside, also while it stands in the street.
  const { parent } = entities[state.player_id], cab = CABS.includes(parent) ? parent : null;
  const scene = scenes.find(s => s.room === (cab === null ? state.room : TRAVELLING)) ?? null, cast = castOf(state, entities, cab);
  return {
    key: scene?.key ?? null, name: state.name, light: lightOf(state.clock),
    hour: state.clock.hour, minute: state.clock.minute,
    cast,
    // The cab Holmes is in, whether it is on its way, and the ones that wait in this street.
    cab, moving: state.room === TRAVELLING, cabs: cab === null ? CABS.filter(id => entities[id].parent === null && entities[id].rooms.includes(state.room)) : [],
    trains: trainsOf(state),
    // A thing is in its place only while nobody carries or wears it. A chair can be felt in the dark by who sits in it.
    present: id => { const e = entities[id]; return Boolean(e) && (!state.dark || cast.some(c => c.at === id)) && e.parent === null && e.rooms.includes(state.room); },
    open: id => Boolean(entities[id].attributes & PASSABLE),
  };
}

/** The engine's text keeps the original's blanks inside quotation marks. */
export const tidy = text => text.replace(/\r\n?/g, '\n').replace(/\x08/g, '').replace(/ *" *([^"]*?) *"/g, (_, quote, at) => (at ? ' ' : '') + `"${quote}"`).replace(/ \?/g, '?');
