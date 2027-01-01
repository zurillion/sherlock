// What happens at the gate of Mrs Jones while one looks, in parts that go on with the mouse: the Major knocks the policeman out, and
// Chief Constable Straker brings him round. The state of the game has only what comes of it, all in one minute, and the text says it in a line:
// without this one would see him on his feet, and never how it went. Presentation only: it is looked for in the text that the game has printed,
// whose words are also the captions, and nothing of it is kept. Drawings: art/relief.mjs.
const STRAKER = 4, MAJOR = 7, ELEVEN = 11, feet = (who, pose = 'alone') => ({ who, at: 'standing', pose }), DOWN = { who: ELEVEN, at: 'ground', pose: 'out' };

/** What is found in the text, and its parts: who is in the picture, in place of the same people as the state has them, and the words. Of the last one `said` tells that
 * somebody speaks: where there are balloons it has no caption, for it is the one of who comes to his senses. */
const ACTS = [
  { found: /(Major Percival Ffoulkes) (knocks the police man unconscious from behind\.)/i, parts: ([, who, does]) => [
    { cast: [{ who: MAJOR, at: 'gate', pose: 'raised' }], text: `${who}…` }, { cast: [{ who: MAJOR, at: 'gate', pose: 'struck' }], text: `…${does}` }, { cast: [feet(MAJOR), DOWN], text: '' }] },
  { found: /(Seeing the unconscious police man), (Chief Constable Straker attempts to revive him\.)\s*(As he comes to he says)\s*"([^"]*)"/i, parts: ([, seeing, does, says, words]) => [
    { cast: [feet(STRAKER), DOWN], text: `${seeing}…` }, { cast: [{ who: STRAKER, at: 'ground', pose: 'reviving' }], text: `…${does}` }, { cast: [feet(STRAKER), feet(ELEVEN, 'hurt')], text: `${says} “${words.trim()}”`, said: true }] },
];
/** The act that a text of the game tells, as its parts, or null. Who is in one of them is in `who` of all. */
export function actIn(text) {
  for (const { found, parts } of ACTS) { const m = text.replace(/\s+/g, ' ').match(found); if (m) { const list = parts(m), who = [...new Set(list.flatMap(p => p.cast.map(c => c.who)))]; return list.map(p => ({ ...p, who: [...new Set([...who, ELEVEN])] })); } }
  return null;
}
/** The cast of a picture in one part of an act, or as it is without one. */
export const acted = (cast, part) => part ? [...cast.filter(c => !part.who.includes(c.who)), ...part.cast] : cast;
