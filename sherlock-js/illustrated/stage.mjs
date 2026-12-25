// What the picture must show for a state of the game. Presentation only: it
// reads the state and the entities, and never changes them.
const PASSABLE = 32; // The attribute that opening a door sets.
const WATSON = 3, CHRONICLE = 25, ARMCHAIRS = [23, 24];

/** Night begins and ends when the rules say it gets dark (World.timeClass). */
export function lightOf({ hour, period }) {
  const h = hour % 12 + (period === 'pm' ? 12 : 0);
  return h >= 20 || h < 6 ? 'night' : 'morning';
}

/** Who is in the picture, and how: Holmes under the identity of the moment, and Watson.
 * An armchair of the game holds two people, and forgets who sat down first: then
 * Watson is always the one on the other's knees. In the dark Holmes still knows where
 * he is himself, and who is sitting on him. Whoever is inside something that has no
 * drawing, such as a cab, stays in the text. */
function castOf(state, entities) {
  const player = entities[state.player_id], watson = entities[WATSON], place = e => e.parent === null ? 'standing' : ARMCHAIRS.includes(e.parent) ? e.parent : null;
  const here = place(player), there = watson.rooms.includes(state.room) ? place(watson) : null, together = here !== 'standing' && here !== null && here === there, cast = [];
  if (here !== null) cast.push({ who: state.player_id, at: here, pose: together ? 'under' : 'alone' });
  if (there !== null && (together || !state.dark)) cast.push({ who: WATSON, at: there, pose: together ? 'lap' : 'alone', paper: entities[CHRONICLE].parent === WATSON });
  return cast;
}

/** `scenes` is the list in images/scenes.json. For the rules a street at night is
 * dark without a lamp: the place is still described, only the things in it are
 * not. So the night picture stays, without them. */
export function stageOf(state, entities, scenes) {
  const scene = scenes.find(s => s.room === state.room) ?? null, cast = castOf(state, entities);
  return {
    key: scene?.key ?? null, name: state.name, light: lightOf(state.clock),
    hour: state.clock.hour, minute: state.clock.minute,
    cast,
    // A thing is in its place only while nobody carries or wears it. A chair can be felt in the dark by who sits in it.
    present: id => { const e = entities[id]; return Boolean(e) && (!state.dark || cast.some(c => c.at === id)) && e.parent === null && e.rooms.includes(state.room); },
    open: id => Boolean(entities[id].attributes & PASSABLE),
  };
}

/** The engine's text keeps the original's blanks inside quotation marks. */
export const tidy = text => text.replace(/\r\n?/g, '\n').replace(/\x08/g, '').replace(/ *" *([^"]*?) *"/g, (_, quote, at) => (at ? ' ' : '') + `"${quote}"`).replace(/ \?/g, '?');
