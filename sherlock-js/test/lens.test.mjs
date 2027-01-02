import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { balloonsIn, speeches } from '../illustrated/balloons.mjs';
import { BEHIND, HEIGHTS, besides, choose, inTheWay, poseFor } from '../illustrated/lens.mjs';
import { pictureOf } from '../illustrated/hours.mjs';
import { showCast } from '../illustrated/picture.mjs';
import { DRESSES, LEVELS, drawings, reach } from '../illustrated/art/lens.mjs';

const read = path => readFile(new URL(path, import.meta.url), 'utf8'), data = JSON.parse(await read('../data/game.json')), sheet = JSON.parse(await read('../illustrated/images/lens/lens.json')), { scenes } = JSON.parse(await read('../illustrated/images/scenes.json'));
const game = () => new ClientSession(data, { npc_profile: 'world-v5', seed: 1, random_model: 'substitute' }), { entities } = game().game.world;

test('Holmes with his lens is drawn in every dress and at every height, with the lens in the same hand whichever way he turns', async () => {
  assert.deepEqual(DRESSES, ['home', 'indoors', 'street', 'china-man', 'old-man']); assert.deepEqual(LEVELS, ['high', 'mid', 'low', 'paper', 'hand']);
  for (const dress of DRESSES) for (const level of LEVELS) {
    const name = `${dress}-${level}`, svg = drawings(dress, level); assert.equal(await read(`../illustrated/images/lens/${name}.svg`), svg, `${name}: node illustrated/build.mjs lens`); assert(!/NaN|undefined/.test(svg), name);
    // Turned to the left the drawing is mirrored: the right hand is then the one that is farther from us.
    const [near, far] = ['near', 'far'].map(hand => svg.slice(svg.indexOf(`data-lens="${hand}"`)).split('\n')[0]); assert(near.length > 9000 && far.length > 9000 && near !== far, name);
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length); assert(ids.every(id => id.startsWith(`lens-${dress}-`)), 'nothing that the picture has too');
    const [x, y] = reach(dress, level); assert.deepEqual(sheet.glass[dress][level], [x, y]); assert(x > 30 && x < 80 && y > 50 && y < 160);
  }
});

/** The places beside the things of a picture, as they are written in it. */
const places = svg => [...svg.matchAll(/<g data-spot="(\d+|train)"(?: data-slot="(\w+)")? data-put="([^"]+)"\/>/g)].map(m => { const [x, y, k, side, pose, cost] = m[3].split(' '); return { id: m[1] === 'train' ? m[1] : +m[1], slot: m[2], x: +x, y: +y, k: +k, side: +side, pose, cost: +cost, at: m.index }; });
const pictures = new Map(await Promise.all(scenes.map(async s => [s.room, { ...s, svg: await read(`../illustrated/images/${s.key}-morning.svg`) }])));

test('In every place there is somewhere beside each thing that one sees there, as large as he is at that distance', () => {
  const missing = [], uneven = /^(?:bridge|footbridge|garden)-|^(?:brown|jones)-(?:door|gate)$/, byId = new Map(entities.filter(Boolean).map(e => [e.id, e])), stairs = [20, 44], CABS = [30, 33, 109]; let n = 0;
  for (const { room, key, svg } of pictures.values()) {
    const marks = places(svg); if (!svg.includes('<g data-who="0" data-at="standing"')) { assert.equal(marks.length, 0, `${key}: he sits there`); continue; }
    // What is there: things and doors of this room, not of the one that is seen through a door.
    for (const e of byId.values()) if (!e.person && e.rooms.includes(room) && (svg.includes(` data-object="${e.id}"`) || svg.includes(` data-gate="${e.id}"`) || svg.includes(` data-thing="${e.id}"`) || stairs.includes(e.id) || [57, 58, 59].includes(e.id)) && !marks.some(m => m.id === e.id)) missing.push(`${room} ${e.name}`);
    for (const slot of new Set([...svg.matchAll(/ data-cab="\d+" data-slot="(\w+)"|data-slot="(\w+)" data-cab="\d+"/g)].map(m => m[1] ?? m[2]))) if (slot !== 'inside') assert(marks.some(m => m.slot === slot && CABS.includes(m.id)), `${key}: the cab at the ${slot}`);
    // The trains come and go: at every platform there is a place beside the one that stands there.
    assert.equal(marks.filter(m => m.id === 'train').length, svg.includes(' data-train="near"') ? 1 : 0, key);
    // How high the eye is, from two people who stand there; his feet are then on the same floor, or on the step of a door.
    const people = [...svg.matchAll(/<g data-who="\d+" data-at="standing"[^>]*>\s*(?:<(?:path|ellipse)[^>]*>\s*)*<g transform="translate\([-\d.]+ ([-\d.]+)\) scale\(([-\d.]+)/g)].map(m => ({ y: +m[1], k: Math.abs(m[2]) })).sort((a, b) => a.k - b.k), [far, near] = [people[0], people.at(-1)], eye = (near.y - far.y) / (near.k - far.k);
    for (const m of marks) {
      const what = `${key} ${JSON.stringify(m)}`; n++; assert(m.id === 'train' || byId.has(m.id) && !byId.get(m.id).person, what); assert(m.x > 0 && m.x < 1600 && m.k > .2 && m.k <= 3.9 && Math.abs(m.side) === 1 && m.pose in HEIGHTS && m.cost >= 0 && m.cost <= 16, what);
      if (near.k > far.k * 1.2 && !uneven.test(key)) assert(Math.abs(eye - (m.y - (far.y - far.k * eye)) / m.k) < 25, what);
    }
  }
  // The one is in the hands of Watson; the others are behind who looks at the picture, and he thinks of them where he is.
  assert.deepEqual(missing.sort(), ['61 stairway', '65 plain door', '8 daily chronicle']); assert(n > 500, `${n}`);
});

test('The places are the same at every hour, and before the light', async () => {
  const load = (name, kind) => read(`../illustrated/images/${name}`).then(t => kind === 'json' ? JSON.parse(t) : t);
  for (const key of ['baker-street', 'basil-bedroom', 'bridge-east', 'jones-library', 'kings-cross-road']) { const morning = places(await pictureOf(key, 'morning', load)).map(({ at, ...m }) => m); assert(morning.length); for (const light of ['afternoon', 'evening', 'night', 'dawn']) assert.deepEqual(places(await pictureOf(key, light, load)).map(({ at, ...m }) => m), morning, `${key} ${light}`); }
});

test('He turns to the thing and holds the glass over it: the bed, the piano and the window of Basil', () => {
  const { svg } = pictures.get(61), glass = sheet.glass.street, best = id => choose(places(svg).filter(m => m.id === id), [], glass), lens = p => [p.x + p.side * glass[p.pose][0] * p.k, p.y - glass[p.pose][1] * p.k];
  const [bed, piano, pane] = [76, 77, 102].map(best); for (const [p, side, [l, r, t, b]] of [[bed, 1, [960, 1600, 330, 720]], [piano, -1, [130, 640, 290, 720]], [pane, 1, [730, 990, 260, 520]]]) { assert.equal(p.side, side); const [x, y] = lens(p); assert(x > l - 40 && x < r + 40 && y > t && y < b, `${x} ${y}`); }
  assert(pane.k < piano.k && piano.k < bed.k, 'the window is the farthest and the bed is the nearest'); assert.equal(pane.pose, 'high');
});

test('He bends as low as the thing is, and goes where nobody is in his way', () => {
  assert.deepEqual([[140, 170], [80, 100], [0, 20], [0, 200], [60, 75], [-5, 0]].map(q => poseFor(...q)), ['high', 'mid', 'low', 'mid', 'mid', 'low']);
  const glass = sheet.glass.street, a = { x: 600, y: 600, k: 1.5, side: 1, pose: 'mid', cost: .2 }, b = { ...a, x: 900, side: -1, cost: .6 }, watson = { x: 700, k: 2 }; assert.equal(choose([a, b], [], glass), a); assert.equal(choose([a, b], [watson], glass), b, 'he is behind Watson there'); assert.equal(choose([a, b], [{ ...watson, x: 1300 }], glass), a); assert.equal(choose([], [], glass), null);
  assert(inTheWay(a, { x: 600, k: 2 }, glass.mid[0]) > 3 && inTheWay(a, { x: 600, k: 1 }, glass.mid[0]) < 1, 'who is nearer to us hides him, who is farther does not');
  // What somebody has in their hands he looks at beside them, as far away as they are.
  const who = { x: 800, y: 700, k: 2 }, two = besides(who, { left: 780, right: 840, top: 380, bottom: 440 }, glass); assert.deepEqual(two.map(p => p.side), [1, -1]); for (const p of two) { assert.equal(p.k, 2); assert.equal(p.y, 700); assert.equal(p.pose, 'high'); assert((p.x - who.x) * p.side <= -46 * 2 && p.cost === 0); }
  assert(besides({ ...who, x: 60 }, { left: 40, right: 100, top: 380, bottom: 440 }, glass)[0].cost > 0, 'out of the picture'); assert.deepEqual(Object.keys(BEHIND), Object.keys(HEIGHTS));
});

test('What he looks at is what the game says that he has examined, and only that', () => {
  const seen = (...texts) => speeches(texts.map(t => typeof t === 'string' ? { kind: 'narrative', text: t } : t), entities).map(s => s.seen ?? null);
  assert.deepEqual(seen('You examine the oil lamp.\nYou see an oil lamp.'), ['oil lamp']); assert.deepEqual(seen('You closely examine the window.', 'You see the window. A very small piece of cloth is caught on the window frame.', 'Watson enters.'), ['window']);
  assert.deepEqual(seen('You closely examine the deep stream.', 'As you search the river Lestrade comes over to help. Reaching in he pulls out a gun and exclaims " Excellent Holmes, excellent. ".', 'You see a deep stream.'), ['deep stream', null]);
  for (const text of ['You count your money.\nIt totals £5 4/-', 'You are carrying your money.', 'You look through the plain door.\nYou can see a small closet.']) assert.deepEqual(seen(text), [null], text);
  assert.deepEqual(seen({ kind: 'error', text: 'YOU CANNOT EXAMINE WATSON.' }), [null]); assert.deepEqual(seen('You closely examine the window.', { kind: 'error', text: 'YOU CANNOT GO NORTH.' }), [null]);
  // In the game itself: the name is that of the thing.
  const session = game(); for (const [room, command, name] of [[8, 'EXAMINE YOUR DOOR', 'your door'], [8, 'EXAMINE MONEY', 'your money'], [61, 'EXAMINE CLOSELY BASILS BED', 'basils bed'], [88, 'EXAMINE FEMALE CORPSE', 'female corpse'], [94, 'EXAMINE CLOSELY BODY', 'body']]) {
    session.game.teleport(room); const { world } = session.game, list = speeches(session.request('start-command', { command: `TURBO ${command}` }).messages, world.entities).filter(s => s.thought); assert.deepEqual(list.map(s => s.seen), [name]); assert(world.entities.some(e => e?.name === name && !e.person)); }
});

test('While he looks the picture keeps him bent, and the others as they are', () => {
  const figure = (who, pose, at = 'standing') => ({ dataset: { who, at, pose }, setAttribute(k, v) { this[k] = v; } }), all = [figure('0', 'alone'), figure('0', 'lens'), figure('3', 'alone'), figure('2', 'alone')], root = { querySelectorAll: () => all }, cast = [{ who: 0, at: 'standing', pose: 'alone' }, { who: 3, at: 'standing', pose: 'alone' }];
  showCast(root, cast); assert.deepEqual(all.map(g => g.display), ['none', 'inline', 'inline', 'none']); all.splice(1, 1); showCast(root, cast); assert.deepEqual(all.map(g => g.display), ['inline', 'inline', 'none']);
});

test('Who is in the dark becomes a shape, and has his own colours again as soon as there is a light; of who is in bed the covers stay as they are', () => {
  const part = () => ({ filter: null, setAttribute(k, v) { this[k] = v; }, removeAttribute(k) { this[k] = null; } }), figure = (who, pose, at = 'standing', body = []) => ({ ...part(), dataset: { who, at, pose }, querySelectorAll: () => body }), head = part(), holmes = figure('0', 'alone'), watson = figure('3', 'alone'), basil = figure('6', 'asleep', '76', [head]);
  const root = { querySelectorAll: () => [holmes, watson, basil], querySelector: () => ({ id: 'place-gloom-shape' }) }, cast = [{ who: 0, at: 'standing', pose: 'alone' }, { who: 3, at: 'standing', pose: 'alone' }, { who: 6, at: 76, pose: 'asleep' }], SHAPE = 'url(#place-gloom-shape)';
  for (let twice = 0; twice < 2; twice++) { showCast(root, cast.map(c => c.who ? { ...c, dim: true } : c)); assert.deepEqual([holmes, watson, basil, head].map(e => e.filter), [null, SHAPE, null, SHAPE]); assert.deepEqual([holmes, watson, basil].map(g => 'dim' in g.dataset), [false, true, true]); }
  showCast(root, cast); assert.deepEqual([holmes, watson, basil, head].map(e => e.filter), [null, null, null, null]); assert.deepEqual([holmes, watson, basil].map(g => 'dim' in g.dataset), [false, false, false]);
  root.querySelector = () => null; showCast(root, cast.map(c => c.who ? { ...c, dim: true } : c)); assert.deepEqual([holmes, watson, basil].map(g => g.display), ['inline', 'none', 'none'], 'a picture that is never dark has no shapes');
});

test('He takes out the lens with the balloon and puts it away with it, also when one skips it or there is no drawing', async () => {
  const names = ['document', 'addEventListener', 'removeEventListener', 'getComputedStyle'], before = names.map(k => globalThis[k]), events = new Map();
  const element = () => ({ children: [], style: {}, classList: { add() {}, remove() {} }, append(...l) { this.children.push(...l); for (const c of l) c.parent = this; }, setAttribute() {}, remove() { this.parent.children = this.parent.children.filter(c => c !== this); }, offsetWidth: 200, offsetHeight: 50 });
  const box = Object.assign(element(), { clientWidth: 800, clientHeight: 360, clientLeft: 0, clientTop: 0, getBoundingClientRect: () => ({ left: 0, top: 0, width: 800 }), querySelectorAll: () => [] }), turn = () => new Promise(done => setImmediate(done));
  const press = async key => { for (const f of [...events.get('keydown') ?? []]) f({ key, preventDefault() {}, stopImmediatePropagation() {} }); await turn(); };
  globalThis.document = { createElement: element, createElementNS: element, body: element() }; globalThis.getComputedStyle = () => ({ lineHeight: '10px' }); globalThis.addEventListener = (kind, f) => events.set(kind, [...events.get(kind) ?? [], f]); globalThis.removeEventListener = (kind, f) => events.set(kind, events.get(kind).filter(g => g !== f));
  try {
    const log = [], look = async (name, all) => { assert.equal(all, entities); log.push(name); if (name === 'folder') throw Error('404'); return name === 'case' ? null : { thing: { left: 10, right: 60, top: 100, bottom: 200 }, back: () => log.push('back') }; }, talk = balloonsIn(box, () => true, look);
    const say = text => ({ kind: 'narrative', text }), messages = [say('You examine the oil lamp.\nYou see an oil lamp.'), say('You count your money.\nIt totals £5 4/-'), say('You examine the folder.\nYou see a folder.'), say('You examine the case.\nYou see a case.'), say('You examine the note.\nYou see a note.'), say('You see nothing.')];
    let over = false; talk.after(messages, entities).then(() => { over = true; }); await turn(); assert.deepEqual(log, ['oil lamp']); assert.equal(box.children.length, 2); await press('Enter'); assert.deepEqual(log, ['oil lamp', 'back'], 'as before for what he counts'); assert.equal(box.children.length, 2);
    await press('Enter'); assert.equal(box.children.length, 2, 'the balloon is there without the drawing'); await press('Enter'); await press('Enter'); assert.deepEqual(log.slice(2), ['folder', 'case', 'note']); await press('Escape'); assert.equal(log.at(-1), 'back'); assert(over); assert.equal(box.children.length, 0);
  } finally { names.forEach((k, i) => { if (before[i] === undefined) delete globalThis[k]; else globalThis[k] = before[i]; }); }
});

test('Both pages give the balloons the lens', async () => { for (const page of ['play', 'page']) assert.match(await read(`../illustrated/${page}.mjs`), /balloonsIn\([^;]*lensIn\([^;]*, read\), /); });
