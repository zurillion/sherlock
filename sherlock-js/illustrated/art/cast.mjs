// Puts the characters in a scene: hidden layers, one for each person, place and
// pose, that the page shows when the state of the game says so.
//   data-who   the entity: 0 Holmes, 1 the Chinese man, 100 the old man, 3 Watson,
//              2 Lestrade, 4 Straker, 5 Daphne Strachan, 6 Basil Phipps, 7 Major Ffoulkes,
//              8, 9 and 10 the gardener, the cook and the maid of the Browns, 11 and 12 the local
//              policemen, of Mrs Jones' gate and of the Browns', 13 Tricia Fender, 95 the same woman,
//              when the game has found out that she is Mrs Jones, and 104 the German agent
//   data-at    "standing", the entity of the armchair, of the sofa or of the bed, "bed" where the game
//              has none, "ground", "gate" for the blow at the gate of Mrs Jones, "cab" or "train"
//   data-pose  "alone", "beside" (in a cab, in the place of Watson), "under" (somebody on the knees), "lap" (on somebody's knees), "asleep",
//              for Daphne "sobbing" and, in the evening, "night"; for the policeman 11 "out", on
//              the ground, and "hurt", when he is on his feet again; for both of them "carrying", with one of
//              the dead in their arms. Two people are in one drawing, under the name of who does it, while the Major,
//              "raised" and then "struck", hits the policeman, and Straker, "reviving", brings him round (acts.mjs)
//   data-paper Watson with the Daily Chronicle in his hands, or without
//   data-dress what Holmes wears on his feet, "home" or "indoors", where it is not the coat of the street:
//              the page needs it to put in his place who looks through the lens (lens.mjs)
import { elevenOut } from './constables.mjs';
import { Figure } from './figure.mjs';
import { ASLEEP, LOUNGING, PASSENGER, RIDING, STANDING, SITTING } from './bodies.mjs';
import { ring } from './kit.mjs';
import { APART, revived, struck } from './relief.mjs';

const WHO = { 0: 'holmes', 1: 'china-man', 100: 'old-man', 3: 'watson', 2: 'lestrade', 4: 'straker', 5: 'daphne', 6: 'basil', 7: 'major', 8: 'gardener', 9: 'cook', 10: 'maid', 11: 'eleven', 12: 'twelve', 13: 'tricia', 95: 'jones', 104: 'german' }, HOLMES = [0, 1, 100], WATSON = 3, MIDDLE = [2, 6, 7, 13, 95, 104];
/** Who has more than one pose on their feet, besides "alone": each is a figure of its own. */
const MOODS = { 5: ['sobbing', 'night'], 11: ['hurt', 'carrying'], 12: ['carrying'] };

function place(s, id, at, flip, attributes, draw, under = () => {}, frame) {
  const [x, y] = s.project(at), k = s.scale(at) / 100, f = new Figure(id); f.back = flip; if (frame) f.at = (...p) => { const q = s.project(frame(...p)); return [(q[0] - x) / (flip ? -k : k), (y - q[1]) / k]; }; draw(f); if (!f.out.length) return;
  s.group({ ...attributes, display: 'none' }, () => { under(); s.raw(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(flip ? -k : k).toFixed(4)} ${k.toFixed(4)})">${f.svg()}</g>`); });
}
const papers = (who, draw) => who === WATSON ? [true, false].forEach(draw) : draw(undefined);
const sheet = paper => paper === undefined ? {} : { 'data-paper': paper ? 'yes' : 'no' };

/** The place of each in a list by name: Holmes keeps his whoever he is today, and Tricia Fender hers when she becomes Mrs Jones. */
export const spotOf = spots => who => spots[HOLMES.includes(who) ? 'holmes' : WHO[who] === 'jones' ? 'tricia' : WHO[who]];
const people = spots => Object.keys(WHO).map(Number).filter(spotOf(spots));

/** Holmes, whoever he is today, Watson and, where they can come, the others on their feet: [x, y, turned to the left]. */
export function standing(s, dress, { z = 0, ...spots }) {
  const spot = spotOf(spots), far = who => s.view([...spot(who).slice(0, 2), z])[1];
  for (const who of people(spots).sort((a, b) => far(b) - far(a))) person(s, dress, who, spot(who), z);
}
/** One of them, on their feet at a point: [x, y, turned to the left]. */
export function person(s, dress, who, [x, y, flip = false], z = 0) {
  for (const pose of ['alone', ...MOODS[who] ?? []]) papers(who, paper => {
    const set = STANDING[WHO[who]]; place(s, `w${who}${pose === 'alone' ? '' : pose[0]}${paper ? 'p' : ''}`, [x, y, z], flip, { 'data-who': who, 'data-at': 'standing', 'data-pose': pose, ...sheet(paper), ...(who === 0 && dress !== 'street' && { 'data-dress': dress }) }, f => (set[pose] ?? set[dress] ?? set.home)(f, paper),
      () => s.poly(ring(x, y, .34, .2, 28).map(p => [...p, z + .003]), { fill: '#100a0c', op: .42 }));
  });
}

/** The policeman of Mrs Jones' gate after the blow of the Major: on his back, along the picture, the middle of him at a point. */
export function fallen(s, [x, y], z = 0) {
  place(s, 'w11o', [x, y, z], false, { 'data-who': 11, 'data-at': 'ground', 'data-pose': 'out' }, elevenOut, () => s.poly(ring(x, y, 1.02, .3, 36).map(p => [...p, z + .003]), { fill: '#100a0c', op: .42 }));
}

/** The same, with Straker on his knees behind him, who brings him round. */
export function reviving(s, [x, y], z = 0) {
  place(s, 'w4r', [x, y, z], false, { 'data-who': 4, 'data-at': 'ground', 'data-pose': 'reviving' }, revived, () => s.poly(ring(x - .2 * s.cos, y + .2 * s.sin, 1.28, .32, 36).map(p => [...p, z + .003]), { fill: '#100a0c', op: .42 }));
}
/** How far from each other they are while the Major strikes: he stands there also before and after. */
export const BLOW = APART / 100;
/** The Major behind the policeman, who is on his feet at this point: the stick in the air, and then on the helmet. */
export function blow(s, [x, y], z = 0) {
  const at = u => [x + u * s.cos, y - u * s.sin]; for (const pose of ['raised', 'struck']) place(s, `w7${pose[0]}`, [...at(-.5), z], false, { 'data-who': 7, 'data-at': 'gate', 'data-pose': pose }, f => struck(f, pose === 'struck'),
    () => { for (const u of [-BLOW, 0]) s.poly(ring(...at(u), pose === 'struck' && u ? .28 : .34, .2, 28).map(p => [...p, z + .003]), { fill: '#100a0c', op: .42 }); });
}

/** Everybody who can sit in an armchair. `frame` turns a point of the chair, (towards its near
 *  arm, from the front to the back, up), into one of the scene. `part` is "base", between its back and its
 *  near arm, or "front", over the whole of it. */
export function sitters(s, chair, [x, y], flip, part, frame) {
  const at = [x, y, 0], layer = (who, pose, set, options, paper) => place(s, `c${chair}${part[0]}${pose[0]}${who}${paper ? 'p' : ''}`, at, flip, { 'data-who': who, 'data-at': chair, 'data-pose': pose, ...sheet(paper) }, f => set[part]?.(f, options), undefined, frame);
  for (const who of HOLMES) { layer(who, 'alone', SITTING[WHO[who]]); layer(who, 'under', SITTING.under[WHO[who]]); }
  for (const [pose, set] of [['alone', SITTING.watson], ['lap', SITTING.lap]]) if (part === 'base') layer(WATSON, pose, set); else papers(WATSON, paper => layer(WATSON, pose, set, { paper }, paper));
}

/** Side by side in a cab: where each neck is, in the scene. Watson looks at Holmes; a third
 *  person squeezes in between them, a little behind, or sits "beside" Holmes, in the place of Watson, when he is not there. */
export function riders(s, spots) {
  const [x, y] = spots.watson;
  const spot = spotOf(spots); for (const who of [...MIDDLE, ...HOLMES, WATSON]) if (spot(who)) papers(who, paper => place(s, `r${who}${paper ? 'p' : ''}`, spot(who), who === WATSON, { 'data-who': who, 'data-at': 'cab', 'data-pose': 'alone', ...sheet(paper) }, f => RIDING[WHO[who]](f, paper)));
  for (const who of MIDDLE) if (spot(who)) place(s, `b${who}`, [x, y, spot(who)[2]], true, { 'data-who': who, 'data-at': 'cab', 'data-pose': 'beside' }, f => RIDING[WHO[who]](f));
}

/** On the benches of a train, or of the cab of the police, the farthest first: [x, y, turned to the left]. */
export function passengers(s, spots) {
  const spot = spotOf(spots); for (const who of people(spots).sort((a, b) => spot(b)[1] - spot(a)[1])) papers(who, paper => {
    const [x, y, flip = false] = spot(who); place(s, `t${who}${paper ? 'p' : ''}`, [x, y, 0], flip, { 'data-who': who, 'data-at': 'train', 'data-pose': 'alone', ...sheet(paper) }, f => PASSENGER[WHO[who]](f, paper));
  });
}

/** Somebody sitting sideways on a sofa that we see from behind, with the arms on the top of its back, at a point. */
export function lounging(s, who, sofa, at) { for (const [pose, draw] of Object.entries(LOUNGING[WHO[who]])) place(s, `s${who}${pose[0]}`, at, false, { 'data-who': who, 'data-at': sofa, 'data-pose': pose }, draw); }

/** Somebody in bed, the head on the pillow at a point: `covers` draws what is pulled over them, `under` what they lie on. */
export function asleep(s, who, bed, at, turn, covers, under = () => {}) {
  s.group({ 'data-who': who, 'data-at': bed, 'data-pose': 'asleep', display: 'none' }, () => {
    const [x, y] = s.project(at), k = s.scale(at) / 100, part = (name, options) => { const f = new Figure(`b${who}${name}`); ASLEEP[WHO[who]](f, options); s.raw(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn}) scale(${k.toFixed(4)})">${f.svg()}</g>`); };
    under(); part('u', { over: false }); covers(); part('o', { over: true });
  });
}
