// What there is to ask, and to state, about the case: lines for the menu of the right button (menu.mjs), an option of the two
// pages that is off at first, since to find them is a part of the game. Presentation only: every line is a command that one
// could type. The questions are those that the game has an answer for, person by person, and come from its own table. What one
// can state is the list of what Lestrade knows how to judge, true or not: a theory is offered once Holmes has examined what it
// is about, and the menu does not say which ones are right.
export const HINTS_KEY = 'sherlock-menu-hints';
const PERSON = 64, SEEN = 128, EXAMINED = 64, LESTRADE = 2, WATSON = 3, CLOTHES = 67, MAJOR = 7;

/** What the menu needs from the data of the game: who can say something about what, and the streets where a cab goes. */
export const caseOf = data => ({ topics: data.conversationTopics, streets: data.cab.streets.map(id => ({ id, name: data.rooms.find(r => r.id === id).name })) });

const say = (name, words, label) => ({ label, command: `SAY TO ${name} "${words}."` });

// --- Questions -------------------------------------------------------------
/** What happened, the alibi, the address and the case come before the people and the things. */
const GENERAL = [16, 17, 18, 15];
/** What this person has something to say about. Of the clothes only while they are there to be shown: without them the game itself loses its way. */
export function questions(who, name, { state, entities, hints }) {
  const here = id => !state.dark && (entities[id].parent === state.player_id || state.visible.some(e => e.id === id)), order = id => (GENERAL.indexOf(id) + 1 || 9);
  return Object.keys(hints.topics[who] ?? {}).map(Number).filter(id => id !== CLOTHES || here(id)).sort((a, b) => order(a) - order(b) || b - a).map(id => { const about = entities[id].name.toUpperCase(); return say(name, `TELL ME ABOUT ${about}`, about); });
}

// --- Theories --------------------------------------------------------------
/** The corpse by the stream, the body in the library, and what leads to Tricia (the clothes, the note, the letters, or herself) and to Basil (himself, or the letters, that are in his house). */
const BROWN = [46], JONES = [72], TRICIA = [CLOTHES, 65, 90, 13, 95], BASIL = [6, 90];
/** That the Major goes to the den nobody can think before having been there: then it is a guess, and the Major proves it only at night, when he comes and confesses. To wait for
 *  that would be too late most of the times, since Lestrade is on his way: he has to hear of it before. */
const DEN = 99, ROOM = 13;
/** What Lestrade can judge, and where the game keeps it: `fact` is its address. Of each list in `after` Holmes must have examined one thing, or met one person. */
export const THEORIES = [
  { fact: 0x996B, words: 'MAJOR FFOULKES VISIT OPIUM DEN', after: [[DEN]] }, { fact: 0x9965, words: 'MAJOR FFOULKES IS INNOCENT', after: [[MAJOR, DEN, 47]] },
  { fact: 0x9973, words: 'MRS BROWN KILLED HERSELF', after: [BROWN] }, { fact: 0x99CF, words: 'BASIL KILLED MRS BROWN', after: [BROWN, BASIL] }, { fact: 0x99BB, words: 'TRICIA KILLED MRS BROWN', after: [BROWN, TRICIA] },
  { fact: 0x99D9, words: 'BASIL KILLED MRS JONES', after: [JONES, BASIL] }, { fact: 0x99C5, words: 'TRICIA KILLED MRS JONES', after: [JONES, TRICIA] }, { fact: 0x9981, words: 'MRS JONES KILLED TRICIA', after: [JONES, [CLOTHES]] },
  { fact: 0x99F1, words: 'TRICIA BLACKMAIL MRS BROWN', after: [[90, 65]] }, { fact: 0x99E3, words: 'TRICIA HAD PLANS', after: [[88], TRICIA] }, { fact: 0x9997, words: 'BASIL HAS PLANS', after: [[88], BASIL] },
  { fact: 0x99A9, words: 'SALE LOCATION IS OLD MILL ROAD', after: [[85]] },
];
/** What else one can point out to Watson, who has an opinion on everything: Lestrade would only think about it. Our choice, with the verbs that the game knows. */
export const REMARKS = [
  { words: 'MAJOR FFOULKES KILLED MRS BROWN', after: [[47]] }, { words: 'BASIL HATED MRS BROWN', after: [BROWN, BASIL] }, { words: 'MAJOR FFOULKES HATED MRS JONES', after: [JONES, [MAJOR]] },
  { words: 'BOOKCASE HID CLOTHES', after: [[CLOTHES]] }, { words: 'TRICIA OWNS CLOTHES', after: [[CLOTHES]] }, { words: 'BASIL OWNS GRAMAPHONE', after: [[78], BASIL] }, { words: 'BASIL HID LETTERS', after: [[90], BASIL] }, { words: 'TRICIA HID FOLDER', after: [[88], TRICIA] },
];
/** If Holmes knows of it. People it is enough to have seen, and the den to have been in. */
const known = (id, { state, entities }) => (id === DEN ? state.visited.includes(ROOM) : Boolean(entities[id].status & (entities[id].attributes & PERSON ? SEEN : EXAMINED)));
const ready = ({ after }, at) => after.every(list => list.some(id => known(id, at)));
export const theories = (who, name, at) => (![LESTRADE, WATSON].includes(who) ? [] : [...THEORIES, ...(who === WATSON ? REMARKS : [])].filter(t => ready(t, at)).map(({ words }) => say(name, words, `“${words}”`)));

// --- Streets ---------------------------------------------------------------
/** Where Tricia, Basil and the Major live in London: these the menu offers only once the text has named them, or Holmes has been there. The others,
 *  with the stations, Baker Street and Scotland Yard, are how one goes about London. To whoever types the name a cabbie answers in any case. */
const ADDRESSES = [45, 32, 40], named = (id, { heard_streets: heard = [], visited = [] }) => !ADDRESSES.includes(id) || heard.includes(id) || visited.includes(id);
/** Where a cabbie can go from here; `how` is GO TO, or FURIOUSLY GO TO for who is in a hurry and pays three times as much. */
export const rides = (name, cab, how, { state, entities, hints }) => hints.streets.filter(({ id }) => named(id, state) && !entities[cab].rooms.includes(id)).map(street => say(name, `${how} ${street.name.toUpperCase()}`, street.name.toUpperCase()));
