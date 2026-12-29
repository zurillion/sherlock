import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ClientSession } from '../src/session.mjs';
import { balloonsIn, speeches } from '../illustrated/balloons.mjs';
import { aim } from '../illustrated/lens.mjs';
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

test('In every place Holmes can walk from where he stands, and he does it in the dress that he has there', async () => {
  for (const { key } of scenes) {
    const svg = await read(`../illustrated/images/${key}-morning.svg`), at = svg.indexOf('<g data-who="0" data-at="standing"'); if (at < 0) { assert(!sheet.walks[key], key); continue; }
    const piece = svg.slice(at, at + 1500), dress = piece.match(/^[^>]*data-dress="([^"]+)"/)?.[1] ?? 'street', x = +piece.match(/translate\(([-\d.]+) /)[1], [from, to] = sheet.walks[key] ?? [x, x];
    assert.equal(dress, { 'baker-street-room': 'home', 'baker-street-closet': 'home', 'baker-street-landing': 'indoors' }[key] ?? 'street', key); assert(from <= x + 1 && x - 1 <= to && from >= -20 && to <= 1620, `${key}: ${from} ${x} ${to}`);
  }
});

test('He goes beside the thing, turns to it and bends as low as it is', () => {
  const glass = sheet.glass.street, me = { x: 800, y: 700, k: 2 }, walk = [300, 1300], look = (left, top, right, bottom, ...more) => aim(me, { left, top, right, bottom }, glass, walk, ...more), lens = ({ x, side, pose }) => x + side * glass[pose][0] * me.k;
  for (const [thing, pose] of [[[1000, 380, 1060, 430], 'high'], [[1000, 500, 1100, 560], 'mid'], [[1000, 640, 1100, 690], 'low'], [[1000, 300, 1100, 700], 'mid']]) {
    const right = look(...thing), left = look(1600 - thing[2], thing[1], 1600 - thing[0], thing[3]); assert.equal(right.pose, pose); assert.equal(left.pose, pose); assert.equal(right.side, 1); assert.equal(left.side, -1); assert.equal(Math.round(right.x + left.x), 1600);
    assert(lens(right) >= thing[0] && lens(right) <= thing[2], 'the glass is over it'); assert(right.x < thing[0], 'and he is not');
  }
  // Somebody stands on that side: he goes to the other one.
  assert.equal(look(1000, 500, 1100, 560, [{ left: 840, top: 300, right: 960, bottom: 700 }]).side, -1);
  // He goes no farther than he can, and what is out of reach he looks at without bending; and he stays whole in the picture.
  const stuck = aim(me, { left: 1400, top: 640, right: 1500, bottom: 690 }, glass, [780, 820]); assert.deepEqual(stuck, { x: 820, side: 1, pose: 'high' });
  assert.deepEqual(aim(me, { left: 200, top: 640, right: 260, bottom: 690 }, glass), { x: 800, side: -1, pose: 'high' }, 'he does not walk where nobody has said how far');
  const edge = aim(me, { left: 1540, top: 640, right: 1600, bottom: 700 }, glass, [300, 1600]); assert(edge.x + edge.side * glass[edge.pose][0] * me.k <= 1600);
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

test('Both pages give the balloons the lens', async () => { for (const page of ['play', 'page']) assert.match(await read(`../illustrated/${page}.mjs`), /balloonsIn\([^;]*lensIn\([^;]*, read\)\)/); });
