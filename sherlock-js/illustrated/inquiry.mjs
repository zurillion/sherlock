// What there is to ask, and to state, about the case: lines for the menu of the right button (menu.mjs), an option of the two
// pages that is off at first, since to find them is a part of the game. Presentation only: every line is a command that one
// could type. A question is there once Holmes knows of what it is about, and for everybody who could have an answer: who has
// it, one finds by asking. What one can state is the list of what Lestrade knows how to judge, true or not: a theory is offered
// once Holmes has examined what it is about, and the menu does not say which ones are right.
export const HINTS_KEY = 'sherlock-menu-hints';
const PERSON = 64, SEEN = 128, EXAMINED = 64, LESTRADE = 2, WATSON = 3, STRAKER = 4, DAPHNE = 5, BASIL = 6, MAJOR = 7, FENDER = 13, CLOTHES = 67, MRS_JONES = 95, GERMAN = 104;

/** What the menu needs from the data of the game: the streets where a cab goes. */
export const caseOf = data => ({ streets: data.cab.streets.map(id => ({ id, name: data.rooms.find(r => r.id === id).name })) });

const say = (name, words, label) => ({ label, command: `SAY TO ${name} "${words}."` });

// --- Questions -------------------------------------------------------------
/** Who was there or lives there, the gardener, the cook and the maid with them; who works on the case, with the two police men of the gates; who knew the two ladies. */
const HOUSE = [DAPHNE, BASIL, 8, 9, 10], LAW = [STRAKER, LESTRADE, 11, 12], FRIENDS = [MAJOR, FENDER, MRS_JONES], ALL = [...HOUSE, ...LAW, ...FRIENDS];
/** What one can ask, in the order of the menu, and `whom`: everybody who could know, which is our choice. Who does know is in the table of the game (data.conversationTopics), and the
 *  others are sorry that they cannot help. That table has an answer for these eight things and for nothing else, so nothing else is here. Not Watson, who knows what Holmes
 *  knows, nor a cabbie; the German only about the one he travels with. Where one lives is for who may have a house elsewhere. */
export const TOPICS = [
  { about: 16, whom: [...HOUSE, ...FRIENDS] }, { about: 17, whom: [...HOUSE, ...FRIENDS] }, { about: 18, whom: [DAPHNE, BASIL, MAJOR, FENDER] }, { about: 15, whom: LAW },
  { about: BASIL, whom: [...ALL, GERMAN] }, { about: MAJOR, whom: ALL }, { about: FENDER, whom: ALL }, { about: CLOTHES, whom: ALL },
];
/** Where the name of Tricia is written: on the clothes, in the note of the secret drawer, on the letters. A game saved before it kept the names still knows what Holmes has read. */
const SIGNED = [CLOTHES, 65, 90];
/** If Holmes knows of a person: he has read the name, or has met them. */
const heardOf = (id, { state, entities }) => Boolean(state.named_people?.includes(id) || entities[id].status & SEEN || (id === FENDER && SIGNED.some(it => entities[it].status & EXAMINED)));
/** What happened, where one was, where one lives and the case are for anybody to ask. The clothes Holmes must have there to show: without them the game itself loses its way. */
const found = (id, at) => (id === CLOTHES ? !at.state.dark && (at.entities[id].parent === at.state.player_id || at.state.visible.some(e => e.id === id)) : !(at.entities[id].attributes & PERSON) || heardOf(id, at));
/** What one can ask this person now. */
export const questions = (who, name, at) => TOPICS.filter(({ about, whom }) => about !== who && whom.includes(who) && found(about, at)).map(({ about }) => { const it = at.entities[about].name.toUpperCase(); return say(name, `TELL ME ABOUT ${it}`, it); });

// --- Theories --------------------------------------------------------------
/** The corpse by the stream, the body in the library, and what leads to Tricia (the clothes, the note, the letters, or herself) and to Basil (himself, or the letters, that are in his house). */
const BROWN = [46], JONES = [72], TO_TRICIA = [...SIGNED, FENDER, MRS_JONES], TO_BASIL = [BASIL, 90];
/** That the Major goes to the den nobody can think before having been there: then it is a guess, and the Major proves it only at night, when he comes and confesses. To wait for
 *  that would be too late most of the times, since Lestrade is on his way: he has to hear of it before. */
const DEN = 99, ROOM = 13;
/** What Lestrade can judge, and where the game keeps it: `fact` is its address. Of each list in `after` Holmes must have examined one thing, or know of one person: that P. F. is the Major the note does not say. */
export const THEORIES = [
  { fact: 0x996B, words: 'MAJOR FFOULKES VISIT OPIUM DEN', after: [[DEN], [MAJOR]] }, { fact: 0x9965, words: 'MAJOR FFOULKES IS INNOCENT', after: [[MAJOR]] },
  { fact: 0x9973, words: 'MRS BROWN KILLED HERSELF', after: [BROWN] }, { fact: 0x99CF, words: 'BASIL KILLED MRS BROWN', after: [BROWN, TO_BASIL] }, { fact: 0x99BB, words: 'TRICIA KILLED MRS BROWN', after: [BROWN, TO_TRICIA] },
  { fact: 0x99D9, words: 'BASIL KILLED MRS JONES', after: [JONES, TO_BASIL] }, { fact: 0x99C5, words: 'TRICIA KILLED MRS JONES', after: [JONES, TO_TRICIA] }, { fact: 0x9981, words: 'MRS JONES KILLED TRICIA', after: [JONES, [CLOTHES]] },
  { fact: 0x99F1, words: 'TRICIA BLACKMAIL MRS BROWN', after: [[90, 65]] }, { fact: 0x99E3, words: 'TRICIA HAD PLANS', after: [[88], TO_TRICIA] }, { fact: 0x9997, words: 'BASIL HAS PLANS', after: [[88], TO_BASIL] },
  { fact: 0x99A9, words: 'SALE LOCATION IS OLD MILL ROAD', after: [[85]] },
];
/** What else one can point out to Watson, who has an opinion on everything: Lestrade would only think about it. Our choice, with the verbs that the game knows. */
export const REMARKS = [
  { words: 'MAJOR FFOULKES KILLED MRS BROWN', after: [[47], [MAJOR]] }, { words: 'BASIL HATED MRS BROWN', after: [BROWN, TO_BASIL] }, { words: 'MAJOR FFOULKES HATED MRS JONES', after: [JONES, [MAJOR]] },
  { words: 'BOOKCASE HID CLOTHES', after: [[CLOTHES]] }, { words: 'TRICIA OWNS CLOTHES', after: [[CLOTHES]] }, { words: 'BASIL OWNS GRAMAPHONE', after: [[78], TO_BASIL] }, { words: 'BASIL HID LETTERS', after: [[90], TO_BASIL] }, { words: 'TRICIA HID FOLDER', after: [[88], TO_TRICIA] },
];
/** If Holmes knows of it. Of people the name is enough, and in the den he must have been. */
const known = (id, at) => (id === DEN ? at.state.visited.includes(ROOM) : at.entities[id].attributes & PERSON ? heardOf(id, at) : Boolean(at.entities[id].status & EXAMINED));
const ready = ({ after }, at) => after.every(list => list.some(id => known(id, at)));
export const theories = (who, name, at) => (![LESTRADE, WATSON].includes(who) ? [] : [...THEORIES, ...(who === WATSON ? REMARKS : [])].filter(t => ready(t, at)).map(({ words }) => say(name, words, `“${words}”`)));

// --- Streets ---------------------------------------------------------------
/** Where Tricia, Basil and the Major live in London: these the menu offers only once the text has named them, or Holmes has been there. The others,
 *  with the stations, Baker Street and Scotland Yard, are how one goes about London. To whoever types the name a cabbie answers in any case. */
const ADDRESSES = [45, 32, 40], named = (id, { heard_streets: heard = [], visited = [] }) => !ADDRESSES.includes(id) || heard.includes(id) || visited.includes(id);
/** Where a cabbie can go from here; `how` is GO TO, or FURIOUSLY GO TO for who is in a hurry and pays three times as much. */
export const rides = (name, cab, how, { state, entities, hints }) => hints.streets.filter(({ id }) => named(id, state) && !entities[cab].rooms.includes(id)).map(street => say(name, `${how} ${street.name.toUpperCase()}`, street.name.toUpperCase()));
