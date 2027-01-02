// What the picture must show for a state of the game. Presentation only: it
// reads the state and the entities, and never changes them.
import { World } from '../src/world.mjs';
import { entersAt, shotAt } from './ending.mjs';

/** The two nights that one can choose from, each with the rule of the original that goes with it. `darkness: false` is the modern one: one sees
 * everywhere, also without the lamp. In the faithful one the houses are dark and the streets full of fog, and one sees by the light that is there. */
export const NIGHTS = { modern: { name: 'moderna', rules: { darkness: false } }, faithful: { name: 'fedele', rules: { darkness: true } } }, RULES = NIGHTS.modern.rules, NIGHT_KEY = 'sherlock-illustrated-night';
/** What the menu says of the two nights, on both pages. */
export const NIGHT_HINT = 'Com’è la notte, dalle otto di sera alle sei del mattino. Moderna: case e strade illuminate, e ci si vede sempre. Fedele: come nel gioco originale, le case sono al buio e le strade piene di nebbia; senza la lampada a olio, o un cab con le sue lanterne, non si vede niente e non si può camminare. Si può cambiare anche durante la partita';

const PASSABLE = 32, VISIBLE = 128, REACHED = 32 | 8; // The attribute that opening a door sets; what can be seen; what lets see inside itself.
const FURNITURE = [60, 61, 71, 76, 77, 78]; // Too large to go away in the dark: sofas, desk, bed, piano and gramophone.
const WATSON = 3, LESTRADE = 2, STRAKER = 4, DAPHNE = 5, BASIL = 6, MAJOR = 7, GARDENER = 8, COOK = 9, MAID = 10, ELEVEN = 11, TWELVE = 12, TRICIA = 13, JONES = 95, GERMAN = 104, CHRONICLE = 25, ARMCHAIRS = [23, 24];
const BED = { [BASIL]: 76, [DAPHNE]: 'bed' }, SOFA = { [DAPHNE]: 60 }; // Where each one sleeps, and sits: her bed is not a thing of the game.
const OTHERS = [LESTRADE, STRAKER, DAPHNE, BASIL, MAJOR, GARDENER, COOK, MAID, ELEVEN, TWELVE, TRICIA, JONES, GERMAN], RIDERS = { cab: [TRICIA, JONES, LESTRADE, BASIL, MAJOR, GERMAN], train: [LESTRADE, BASIL, TRICIA, JONES, GERMAN, STRAKER] }; // Who is drawn, and who also sitting.
/** The Major strikes on Monday, between twenty and twenty-five past two in the afternoon, and Straker comes towards three. The state keeps
 * nothing of it afterwards: a policeman on his feet later than this has had the blow. */
const BLOW = 14 * 60 + 30;
/** The dead whom each policeman takes away in the afternoon: then he has them in his arms. */
const BODIES = { [ELEVEN]: 72, [TWELVE]: 46 };
const CABS = [30, 33], TRAVELLING = 1; // The two hansoms, and the room they are in on the way.
/** The cab of the police, the room it travels through, the three places where it waits, and the one of them that goes by its windows when it stops there. */
const POLICE = 109, CHASE = 105, MILL = 103, STANDS = [18, 50, MILL];
/** The oil lamp, which is always lit: there is no command that puts it out. */
const LAMP = 22;
// The trains, by the line they run on, and the room each line travels through; the ones for
// Leatherhead also have a room where they are shunted from one platform to the other.
const UNDERGROUND = 2, COUNTRY = 3, SHUNTED = 4, lineOf = id => id >= 36 && id <= 41 ? UNDERGROUND : id === 42 || id === 43 ? COUNTRY : null;

const ACROSS = { 16: 17, 17: 16, 20: 21, 21: 20, 22: 23, 23: 22, 26: 27, 27: 26, 30: 31, 31: 30, 54: 55, 55: 54 }; // The platforms of the stations, in pairs with the rails between.

/** The light of the moment: the five parts of the day that the rules know (World.timeClass),
 * with their own bounds. Only at night, for them, it is dark. */
export function lightOf({ hour, period }) {
  const h = hour % 12 + (period === 'pm' ? 12 : 0);
  return h >= 20 || h < 6 ? 'night' : h === 6 ? 'dawn' : h <= 12 ? 'morning' : h < 19 ? 'afternoon' : 'evening';
}

/** Who is in the picture, and how: Holmes under the identity of the moment, Watson, and the others
 * who have a drawing. An armchair of the game holds two people, and forgets who sat down first: then
 * Watson is always the one on the other's knees. In a cab or a train there are only the people who sit
 * in that one: two can be in the same room; a cab has one place more, beside Holmes if Watson is not there, or else between them, the
 * cab of the police four, face to face on benches as in a train. Whoever
 * is inside something that has no drawing, or in a cab or a train while Holmes is outside, stays in
 * the text. At night the rules make of Basil and of Daphne, in their bedrooms, things called "sleeping".
 * In the evening, before that, she is in her wrapper: `light` says so, and the rules know nothing of it.
 * They make a thing also of the policeman of Mrs Jones' gate, when the Major knocks him out: he lies on the
 * ground until Straker brings him round, and from then on he has a bandage, which is ours.
 * When Tricia Fender confesses that she is Mrs Jones, the rules put another entity in her place: so does the picture. */
function castOf(state, entities, vehicle, at, light) {
  const player = entities[state.player_id], watson = entities[WATSON];
  // Who sits in the same cab or train is there, also in the minute in which the rules have moved only some of them to the place where it arrives.
  const place = e => vehicle !== null ? e.parent === vehicle ? at : null : e.parent === null ? 'standing' : ARMCHAIRS.includes(e.parent) ? e.parent : null;
  const here = place(player), there = vehicle !== null || watson.rooms.includes(state.room) ? place(watson) : null, together = ARMCHAIRS.includes(here) && here === there, cast = [];
  if (here !== null) cast.push({ who: state.player_id, at: here, pose: together ? 'under' : 'alone' });
  if (there !== null) cast.push({ who: WATSON, at: there, pose: together ? 'lap' : 'alone', paper: entities[CHRONICLE].parent === WATSON });
  for (const who of OTHERS) {
    const e = entities[who], there = vehicle === null && !e.rooms.includes(state.room) ? null : vehicle === null && e.parent !== null && e.parent === SOFA[who] ? e.parent : place(e); if (there === null) continue;
    const pose = who === DAPHNE && light === 'night' ? 'night' : entities[BODIES[who]]?.parent === who ? 'carrying' : 'alone';
    if (who === ELEVEN) { if (there === 'standing') cast.push(e.person ? { who, at: there, pose: pose === 'alone' && minutesOf(state.clock) > BLOW ? 'hurt' : pose } : { who, at: 'ground', pose: 'out' }); }
    else if (there === 'standing' || there === SOFA[who]) cast.push(e.person || !BED[who] ? { who, at: there, pose } : { who, at: BED[who], pose: 'asleep' });
    else if (RIDERS[there]?.includes(who) && !(there === 'cab' && cast.some(c => OTHERS.includes(c.who)))) cast.push({ who, at: there, pose: there === 'cab' && !cast.some(c => c.who === WATSON) ? 'beside' : 'alone' });
  }
  return cast;
}

/** Where each cab waits in a street: the first to come in front, the other behind it.
 * `before` is where they were, so that a cab stays put when the other one leaves. The cab of the police has its own place. */
export function parkCabs(ids, before = {}) {
  const at = {}; for (const slot of ['front', 'back']) if (ids.includes(before[slot])) at[slot] = before[slot];
  for (const id of ids) if (id === POLICE) at.police = id; else if (!Object.values(at).includes(id)) at['front' in at ? 'back' : 'front'] = id;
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

/** What Holmes sits in that goes from a place to another, or null. */
const rideOf = ({ parent }) => (carries(parent) ? parent : null), carries = id => id === POLICE || CABS.includes(id) || Boolean(lineOf(id));
/** Whoever is found in a place, says something and goes away, all in the same turn, is in no picture: not in the one of before, when Holmes was
 * elsewhere, nor in the one of now. These are the people of the game with them still here; of two with the same name, in `groups`, it is the one who is just
 * beyond an exit. Whoever is here already, but without a drawing, is not added. Who speaks from a cab that goes away is not on the pavement: it is the cab that is still here,
 * with them inside, if one can tell which; and from a train one hears only a voice. */
export function stillHere(state, entities, groups) {
  const inside = rideOf(entities[state.player_id]), all = [...entities], here = [state.room];
  for (const ids of groups) {
    if (!ids.length || ids.some(id => entities[id].rooms.includes(state.room))) continue;
    const id = ids.find(id => state.exits.some(e => entities[id].rooms.includes(e.target))) ?? ids[0], { parent } = entities[id];
    if (inside !== null || !carries(parent)) all[id] = { ...entities[id], rooms: here, parent: inside };
    else if (ids.length === 1 && !lineOf(parent)) { all[id] = { ...entities[id], rooms: here }; all[parent] = { ...entities[parent], rooms: here }; }
  }
  return all;
}
/** The people of the game with who comes in for its last words, where Holmes is: the text says so, and the rules move nobody (ending.mjs). */
function atTheEnd(state, entities) {
  const who = entersAt(state.game_over); if (who === null) return entities;
  const all = [...entities]; all[who] = { ...entities[who], person: true, rooms: [state.room], parent: rideOf(entities[state.player_id]) }; return all;
}
/** In the faithful night Holmes and Watson have the lamp in their hand, if it is theirs; the others have it only in the text, and the light is where they are. */
const withLamp = (cast, lights) => cast.map(c => c.at === 'standing' && c.pose === 'alone' && String(c.who) === lights?.lamp && [0, 1, 100, WATSON].includes(c.who) ? { ...c, pose: 'lamp' } : c);
/** Four of the endings are a shot: who is dead is on the ground, who has fired still has the gun in his hand, and Watson is on his knees beside Holmes. */
function afterTheShot(cast, { game_over: over, player_id: holmes }) {
  const shot = shotAt(over, holmes); if (!shot) return cast;
  return cast.map(c => c.who === shot.dies ? { who: c.who, at: 'ground', pose: 'shot' } : c.who === shot.by ? { who: c.who, at: 'standing', pose: 'armed' } : c.who === WATSON && shot.dies === holmes ? { who: WATSON, at: 'ground', pose: 'kneeling' } : c);
}

/** In the dark the rules name nobody, though one can talk with who is there: of the others the picture shows the shape, and nothing else. This is ours, and so is that one still makes Holmes out. */
const inTheDark = (cast, { player_id: holmes }) => cast.map(c => c.who === holmes ? c : { ...c, dim: true });

/** The lights that the rules count in a place at night, for who is there: the oil lamp, wherever it is if one sees it, and the lanterns of the cabs. Of the lamp
 * it says who has it in their hands, or "floor". It is their own question (World.dark), asked also for a night that there is only in the picture. */
function lightsOf(state, entities) {
  const eyes = Object.assign(Object.create(World.prototype), { entities, player: state.player_id }), lit = entities.filter(e => e?.properties & 128 && ((e.attributes ^ 183) & 92) === 0 && e.rooms.length === 1 && eyes.perceived(e.id)).map(e => e.id);
  const holder = entities[LAMP].parent; return { lit: lit.length > 0, lamp: !lit.includes(LAMP) ? null : entities[holder]?.person ? String(holder) : 'floor' };
}

/** `scenes` is the list in images/scenes.json. For the rules a street at night is
 * dark without a lamp: the place is still described, only the things and the people in it are
 * not. So the night picture stays, without the things, and with the shapes of the people. `light` is another one when the page is asked for it, and
 * `night` which of the two nights it is: of the faithful one there is a picture of its own, "gloom", where the rules can find it dark. */
export function stageOf(state, entities, scenes, light = lightOf(state.clock), night = 'modern') {
  entities = atTheEnd(state, entities);
  // Whoever has got into a cab or a train sees its inside, also while it stands still.
  const { parent } = entities[state.player_id], police = parent === POLICE, cab = police || CABS.includes(parent) ? parent : null, line = lineOf(parent), moving = [TRAVELLING, UNDERGROUND, COUNTRY, SHUNTED, CHASE].includes(state.room);
  const scene = scenes.find(s => s.room === (police ? CHASE : cab !== null ? TRAVELLING : line ?? state.room)) ?? null;
  // In the picture it can be night while for the rules it is day, or the other way round: then it is dark, or not, as it would be.
  const gloom = night === 'faithful' && light === 'night' && Boolean(scene?.gloom), lights = gloom ? lightsOf(state, entities) : null, dark = gloom ? scene.gloom === 'dark' && !lights.lit : Boolean(state.dark) && light === lightOf(state.clock);
  const all = afterTheShot(withLamp(castOf(state, entities, cab ?? (line && parent), cab === null || police ? 'train' : 'cab', light), lights), state), cast = dark ? inTheDark(all, state) : all;
  return {
    key: scene?.key ?? null, name: state.name, light: gloom ? 'gloom' : light, hours: light, // The picture, and the part of the day.
    hour: state.clock.hour, minute: state.clock.minute,
    cast,
    // The cab Holmes is in, whether it is on its way, and the ones that wait in this street.
    cab, moving, cabs: cab === null && line === null ? [...CABS, ...STANDS.includes(state.room) ? [POLICE] : []].filter(id => entities[id].parent === null && entities[id].rooms.includes(state.room)) : [],
    trains: trainsOf(state),
    // What goes past the windows of the cab or the train he is in.
    ride: state.room === SHUNTED ? 'shunting' : moving ? 'moving' : police && state.room === MILL ? 'mill' : 'still',
    // If one sees nothing there; and, in the faithful night, who has the lamp: an entity, or "floor".
    dark, lamp: lights?.lamp ?? null,
    // A thing is in its place only while nobody carries or wears it: in the room, or on or in
    // something of the room that lets see it. `room` is another one when it shows through a door. A chair can be felt in the dark by who sits in it.
    present: (id, room = state.room) => {
      let e = entities[id]; if (!e || dark && !FURNITURE.includes(id) && !cast.some(c => c.at === id)) return false;
      while (e.parent !== null) { if (!(e.attributes & VISIBLE)) return false; e = entities[e.parent]; if (e.person || !(e.attributes & REACHED)) return false; }
      return e.rooms.includes(room);
    },
    open: id => Boolean(entities[id].attributes & PASSABLE),
  };
}

/** When she is asked what happened, the text says that Daphne breaks down and cries: the state does not keep it.
 * The picture hears it from the text, and shows it for as many minutes of the game. */
export const TEARS = 5, breaksDown = text => /\bDaphne breaks down and starts to cry\b/.test(text), minutesOf = ({ day = 0, hour, minute, period }) => day * 1440 + (hour % 12 + (period === 'pm' ? 12 : 0)) * 60 + minute;
export const inTears = cast => cast.map(c => c.who === DAPHNE && c.at === 'standing' && c.pose === 'alone' ? { ...c, pose: 'sobbing' } : c);

/** The engine's text keeps the original's blanks inside quotation marks. */
export const tidy = text => text.replace(/\r\n?/g, '\n').replace(/\x08/g, '').replace(/ *" *([^"]*?) *"/g, (_, quote, at) => (at ? ' ' : '') + `"${quote}"`).replace(/ \?/g, '?');
