// What the tests of the pictures share. The checks of the single places are many and slow: each of the files
// illustrated-pictures-*.test.mjs takes a part of them, and they run side by side.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SCENES, LIGHTS } from '../../illustrated/art/scenes.mjs';
import { KNOTS } from '../../illustrated/art/pile.mjs';
import { audit } from '../../illustrated/check.mjs';
import { waysOut } from '../../illustrated/area/exits.mjs';
import { WHOLE, pictureOf } from '../../illustrated/hours.mjs';

const file = async (name, kind) => { const text = await readFile(new URL(`../../illustrated/images/${name}`, import.meta.url), 'utf8'); return kind === 'json' ? JSON.parse(text) : text; };
/** The published picture of a place, as a page makes it: the one of the morning, or of another hour. */
export const image = (scene, light = WHOLE) => pictureOf(scene.key, light, file);
const marks = (svg, name) => [...new Set([...svg.matchAll(new RegExp(`data-${name}="(\\d+)"`, 'g'))].map(m => +m[1]))].sort((a, b) => a - b);
// Things and doors of the game that each picture must keep apart from its background.
const LAYERS = { 8: { object: [22, 23, 24], gate: [21] }, 9: { object: [14, 101], gate: [] }, 7: { object: [], gate: [21] }, 6: { object: [], gate: [] }, 5: { object: [], gate: [19] }, 1: { object: [], gate: [] }, ...Object.fromEntries([2, 3, 18, 19, 20, 21, 22, 23, 50, 53, 54, 55, 104].map(room => [room, { object: [], gate: [] }])), 105: { object: [6, 104], gate: [] } };
// The houses of Leatherhead: also what shows through a door, an opening or the hole of the stairs.
export const HOUSES = { 56: [[76, 77], [19, 69]], 57: [[90], [50, 69, 89]], 58: [[90], [89]], 59: [[], [50, 74]], 61: [[76, 77, 78], [102]], 64: [[60], [45, 48]], 65: [[], [50]], 66: [[], []], 67: [[60], [48, 49]], 68: [[60], [49, 50]], 69: [[61], [52, 54]], 70: [[], [51, 53, 55]], 71: [[], [55]], 72: [[61, 64, 65], [54, 56, 62]], 73: [[61], [51, 56]], 74: [[], [52]], 75: [[], [53]], 94: [[67, 71, 72], [66, 68]], 95: [[67, 71], [66]], 96: [[], [19, 49, 69]], 97: [[71, 72], [68, 69]], 98: [[], [50]], 99: [[], [49, 50]], 100: [[], [70]], 101: [[], [70]] };
// The places in the open air of Leatherhead: only what is seen from there has a layer.
export const OPEN = { 51: [[], [19]], 52: [[], [73, 75]], 60: [[], [73, 74]], 62: [[], []], 63: [[], [45]], ...Object.fromEntries(Array.from({ length: 18 }, (_, i) => [76 + i, [[], []]])), 81: [[], [75]], 88: [[46, 47], []], 93: [[], [19]] };
// Portman Street, and the rooms of Tricia Fender.
export const PORTMAN = { 45: [[], [103]], 46: [[], [55, 103]], 47: [[87, 88], [50, 51, 55, 86]], 48: [[], [50]], 49: [[], [51]] };
// The other streets and stations of London, and the houses that open on them.
export const LONDON = { 32: [[], [91]], 33: [[], [45, 91]], 34: [[82], [49, 50, 55]], 35: [[85], [45, 79]], 36: [[], [50, 74]], 37: [[], [49]], 38: [[82, 83], [55]], 39: [[80, 81], [74]], 102: [[], [79]], 40: [[], [48]], 41: [[], [48, 55]], 42: [[], [55]], 43: [[], [48]], 44: [[], [48]], 10: [[], []], 11: [[], []], 12: [[], [29]], 13: [[], [29]], 14: [[], []], 15: [[], []], 16: [[], []], 17: [[], []], 24: [[], []], 25: [[], []], 26: [[], []], 27: [[], []], 28: [[], []], 29: [[], []], 30: [[], []], 31: [[], []], 103: [[], []] }, CITY = [103, 10, 11, 12, 14, 16, 17, 24, 26, 27, 28, 30, 31, 32, 39, 40, 45, 102], RANKS = [5, 10, 12, 14, 18, 24, 28, 32, 40, 45], POLICE = [18, 50, 103]; // Where hansoms wait, and where the cab of the police does.
export const ROOMS = Object.keys({ ...HOUSES, ...PORTMAN, ...LONDON }).map(Number).filter(id => !CITY.includes(id));
for (const [room, [object, gate]] of Object.entries({ ...HOUSES, ...OPEN, ...PORTMAN, ...LONDON })) LAYERS[room] = { object, gate };

/** The figures of a picture, as who/at/pose with the newspaper; all of them must start hidden. */
export const figures = svg => [...new Set([...svg.matchAll(/<g ([^>]*data-who=[^>]*)>/g)].map(([, tag]) => {
  const get = name => tag.match(new RegExp(`data-${name}="([^"]*)"`))?.[1]; assert.match(tag, /display="none"/); return [get('who'), get('at'), get('pose'), get('paper')].filter(Boolean).join('/'); }))].sort();
const STANDING = ['0/standing/alone', '1/standing/alone', '100/standing/alone', '3/standing/alone/no', '3/standing/alone/yes'];
// Where the timetable of the game takes the others, and where Basil comes in for the last words of a game: Lestrade does it anywhere.
export const BASIL = [1, 3, 10, 11, 18, 19, 20, 21, 22, 23, 28, 29, 30, 32, 33, 34, 35, 36, 37, 38, 39, 102, 50, 51, 53, 54, 55, 56, 58, 61, 67, 92, 103], MAJOR = [1, 10, 11, 12, 13, 40, 41, 42, 43, 44, 50, 51, 52, 92, 93, 94, 96, 97], ELEVEN = [50, 92, 93, 94, 96, 97, 104], TWELVE = [50, 62, 76, 77, 78, 88, 89, 104];
export const GARDENER = [63, 64, 65, 67, 68, ...Array.from({ length: 16 }, (_, i) => 76 + i)], COOK = [65, 66, 68], MAID = [65], GERMAN = [1, 3, 18, 19, 20, 21, 22, 23, 28, 29, 30, 50, 53, 54, 55, 103];
// Her own rooms, and where Holmes can take Tricia Fender, also when she is Mrs Jones.
export const TRICIA = [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 102, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 104, ...Array.from({ length: 10 }, (_, i) => 92 + i)];
// Where a game can end with a shot, of Basil at Holmes or of Lestrade at the Major.
export const SHOTS = [30, 33, 34, 35, 36, 37, 38, 39, 58];
const LESTRADE = '2/standing/alone', STRAKER = '4/standing/alone', LEATHERHEAD = [50, 53, 54, 55, 103, 104, ...Object.keys({ ...HOUSES, ...OPEN }).map(Number)], aboard = at => [...STANDING, LESTRADE].map(figure => figure.replace('standing', at));
const SEATED = [23, 24].flatMap(chair => [...[0, 1, 100].flatMap(who => [`${who}/${chair}/alone`, `${who}/${chair}/under`]), ...['alone', 'lap'].flatMap(pose => ['', '/no', '/yes'].map(paper => `3/${chair}/${pose}${paper}`))]);


/** Holmes under each identity, Watson and the others wherever the game takes them, hidden until it needs them. */
function people(scene, svg, more = []) {
  const at = { 1: 'cab', 2: 'train', 3: 'train', 105: 'train' }[scene.room] ?? 'standing', guests = [[6, BASIL], [7, MAJOR], [8, GARDENER], [9, COOK], [10, MAID], [11, ELEVEN], [12, TWELVE], [13, TRICIA], [95, TRICIA], [104, GERMAN]].filter(([, rooms]) => rooms.includes(scene.room)).map(([who]) => `${who}/${at}/alone`);
  assert.deepEqual(figures(svg), [...more, ...guests, ...(ELEVEN.includes(scene.room) ? ['11/standing/hurt', '11/standing/carrying'] : []), ...(TWELVE.includes(scene.room) ? ['12/standing/carrying'] : []), ...(scene.room === 92 ? ['11/ground/out', '4/ground/reviving', '7/gate/raised', '7/gate/struck'] : []), ...(scene.room === 61 ? ['6/76/asleep'] : []), ...(scene.room === 12 ? ['7/ground/shot', '2/standing/armed'] : []), ...(SHOTS.includes(scene.room) ? ['6/standing/armed', '3/ground/kneeling', ...[0, 1, 100].map(who => `${who}/ground/shot`)] : []), ...(scene.room === 67 ? ['5/standing/alone', '5/standing/sobbing', '5/standing/night', '5/60/alone', '5/60/night'] : []), ...(scene.room === 74 ? ['5/bed/asleep'] : []), ...(scene.room === 1 ? [...aboard('cab'), ...[2, 6, 7, 13, 95, 104].map(who => `${who}/cab/beside`)] : scene.room < 4 ? aboard('train') : scene.room === 105 ? [...aboard('train'), '4/train/alone'] : [...STANDING, ...(scene.room === 8 ? SEATED : []), LESTRADE, ...(LEATHERHEAD.includes(scene.room) ? [STRAKER] : [])])].sort(), scene.key);
  const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length, 'no two layers share a clip');
}

/** Either cab can wait in front or behind, and either driver looks in through the roof. */
function cabs(scene, svg) {
  const found = new Set([...svg.matchAll(/<g ([^>]*data-cab=[^>]*)>/g)].map(([, tag]) => { assert.match(tag, /display="none"/); return tag.match(/data-cab="(\d+)" data-slot="(\w+)"/).slice(1).join('/'); }));
  assert.deepEqual([...found].sort(), scene.room === 1 ? ['30/inside', '33/inside'] : [...POLICE.includes(scene.room) ? ['109/police'] : [], ...RANKS.includes(scene.room) ? ['30/back', '30/front', '33/back', '33/front'] : []], scene.key);
  const drivers = [...svg.matchAll(/data-driver="(\d+)"/g)].map(m => m[1]).sort(); assert.deepEqual(drivers, scene.room === 1 ? ['31', '34'] : [...POLICE.includes(scene.room) ? ['11'] : [], ...RANKS.includes(scene.room) ? ['31', '31', '34', '34'] : []]);
  assert.deepEqual([...new Set([...svg.matchAll(/data-ride="(\w+)"/g)].map(m => m[1]))].sort(), { 1: ['moving', 'still'], 2: ['moving', 'still'], 3: ['moving', 'shunting', 'still'], 105: ['mill', 'moving', 'still'] }[scene.room] ?? [], scene.key);
}

/** Only the platforms have trains, near and far, and none shows before the game says so. */
function trains(scene, svg) {
  const found = [...svg.matchAll(/<g ([^>]*data-train=[^>]*)>/g)].map(([, tag]) => { assert.match(tag, /display="none"/); return tag.match(/data-train="(\w+)"/)[1]; });
  assert.deepEqual([...new Set(found)].sort(), [16, 17, 20, 21, 22, 23, 26, 27, 30, 31, 54, 55].includes(scene.room) ? ['far', 'near'] : [], scene.key);
}

const EXITS = JSON.parse(await readFile(new URL('../../illustrated/images/exits.json', import.meta.url), 'utf8')), ROOM_EXITS = Object.fromEntries(JSON.parse(await readFile(new URL('../../data/game.json', import.meta.url), 'utf8')).rooms.map(r => [r.id, r.exits]));
const LAMP = 22, LAMPS = ['0', '1', '100'].map(who => `${who}/standing/lamp`).concat('3/standing/lamp/no', '3/standing/lamp/yes');
/** In the faithful night there is the light of whoever can have the lamp, and of the lamp on the ground, with the lamp itself: each twice, and hidden until the game says where it is. */
function lights(scene, svg, light) {
  const found = [...svg.matchAll(/<g ([^>]*data-light=[^>]*)>/g)].map(([, tag]) => { assert.match(tag, /display="none"/); return tag.match(/data-light="(\w+)"/)[1]; }), count = who => found.filter(w => w === who).length;
  if (light !== 'gloom') return assert.deepEqual(found, []); for (const who of ['0', '1', '100', '3']) assert.equal(count(who), 2, `${scene.key} ${who}`); assert.equal(count('floor'), 3); assert.equal(marks(svg, 'object').includes(LAMP), true);
}

/** The tests of a part of the places, one place in every `of`. The structure and the comparison come from the same drawing. */
export function check(part, of) {
  for (const scene of SCENES.filter((_, i) => i % of === part)) test(`${scene.name}: the published pictures are the ones the drawing makes, and possible: nothing covers what stands nearer, no hidden edge shows`, async () => {
    const map = {};
    for (const light of [...LIGHTS.map(l => l.key), ...scene.gloom ? ['gloom'] : []]) {
      let svg; KNOTS.length = 0; const faults = audit(light => { svg = scene.draw(light); }, light, false, light === WHOLE ? map : {}); assert.deepEqual(KNOTS, [], 'nothing hides another in a circle');
      assert.deepEqual(faults.filter(f => f.cells > 20), [], `run node illustrated/check.mjs ${scene.key} (${light})`); svg = svg.replace(/<!--.*?-->/g, ''); assert(svg === await image(scene, light), `run node illustrated/build.mjs ${scene.key} ${light}`);
      assert(!/NaN|undefined|Infinity/.test(svg), 'every coordinate is a number');
      assert(!/<script|<image|<foreignObject|(?:href|src)="(?!#)/.test(svg), 'the picture stands alone');
      for (const kind of ['object', 'gate']) assert.deepEqual(marks(svg, kind).filter(id => light !== 'gloom' || id !== LAMP || kind !== 'object'), LAYERS[scene.room][kind]);
      for (const id of LAYERS[scene.room].gate) for (const state of ['closed', 'open']) assert(svg.includes(`data-gate="${id}" data-state="${state}"`));
      people(scene, svg, light === 'gloom' ? LAMPS : []); cabs(scene, svg); trains(scene, svg); lights(scene, svg, light);
    }
    // The same measure says which exits show, and where one clicks them.
    assert.deepEqual(EXITS[scene.room] ?? [], waysOut(scene.room, ROOM_EXITS[scene.room] ?? [], map.depth), 'run node illustrated/build.mjs exits');
  });
}
