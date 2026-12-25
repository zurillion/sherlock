// What the picture must show for a state of the game. Presentation only: it
// reads the state and the entities, and never changes them.
const PASSABLE = 32; // The attribute that opening a door sets.

/** Night begins and ends when the rules say it gets dark (World.timeClass). */
export function lightOf({ hour, period }) {
  const h = hour % 12 + (period === 'pm' ? 12 : 0);
  return h >= 20 || h < 6 ? 'night' : 'morning';
}

/** `scenes` is the list in images/scenes.json. For the rules a street at night is
 * dark without a lamp: the place is still described, only the things in it are
 * not. So the night picture stays, without them. */
export function stageOf(state, entities, scenes) {
  const scene = scenes.find(s => s.room === state.room) ?? null;
  return {
    key: scene?.key ?? null, name: state.name, light: lightOf(state.clock),
    hour: state.clock.hour, minute: state.clock.minute,
    // A thing is in its place only while nobody carries or wears it.
    present: id => { const e = entities[id]; return Boolean(e) && !state.dark && e.parent === null && e.rooms.includes(state.room); },
    open: id => Boolean(entities[id].attributes & PASSABLE),
  };
}

/** The engine's text keeps the original's blanks inside quotation marks. */
export const tidy = text => text.replace(/\r\n?/g, '\n').replace(/\x08/g, '').replace(/ *" *([^"]*?) *"/g, (_, quote, at) => (at ? ' ' : '') + `"${quote}"`).replace(/ \?/g, '?');
