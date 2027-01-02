import { KEYS, keyboard } from '../illustrated/art/furniture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SCENES, LIGHTS } from '../illustrated/art/scenes.mjs';
import { PORTRAITS, catalogue } from '../illustrated/art/portraits.mjs';
import { Scene } from '../illustrated/art/kit.mjs';
import { Figure, within } from '../illustrated/art/figure.mjs';
import { BUILD, POSES, VIEW, bones } from '../illustrated/art/hands.mjs';
import { PASSENGER, RIDING, STANDING } from '../illustrated/art/bodies.mjs';
import { audit } from '../illustrated/check.mjs';
import { Stock } from '../illustrated/art/stock.mjs';
import { carriages } from '../illustrated/art/carriages.mjs';
import { metropolitan } from '../illustrated/art/metropolitan.mjs';
import { single } from '../illustrated/art/single.mjs';
import { DRESS, Interior, PEOPLE, TOWARDS, cameraOf, whereIs } from '../illustrated/art/interior.mjs';
import { uncovered, whereabouts } from '../illustrated/art/country.mjs';
import { POSTS, slots } from '../illustrated/area/cast.mjs';
import { THINGS, flowers, plants } from '../illustrated/area/garden.mjs';
import { SPOTS, WALLS, eye } from '../illustrated/area/leatherhead.mjs';
import { EYES as FLAT } from '../illustrated/area/portman.mjs';
import { changed, changes } from '../illustrated/hours.mjs';
import { BASIL, COOK, ELEVEN, GARDENER, GERMAN, HOUSES, LONDON, MAID, MAJOR, OPEN, PORTMAN, ROOMS, TRICIA, figures, image } from './helpers/pictures.mjs';

test('The check of the pictures does see a mistake: a far box painted over a near one', () => {
  const pair = order => () => { const s = new Scene({ camera: { at: [0, 0, 1.6], f: 800, hy: 360, cx: 800 }, seed: 1 }); for (const y of order) s.box([-.5, y, 0], [1, 1, 1.5], '#888888'); };
  assert.deepEqual(audit(pair([7, 4])), []); assert(audit(pair([4, 7])).some(f => f.kind === 'covers'));
});

test('The trains are solid: no piece hides another in a circle, and every axle has a wheel at each end', t => {
  const wheels = t.mock.method(Stock.prototype, 'wheel'), count = () => { const l = wheels.mock.calls.map(c => [c.arguments[0].toFixed(2), c.arguments[2]]); wheels.mock.resetCalls(); return l; };
  const TRAINS = { metropolitan: [4, 1, 4.85, metropolitan], single: [7, -1, 4.85, single], 'Metropolitan carriages': [2, 1, 8.35, (s, place) => carriages(s, place, 0, { kind: 'met', count: 1, tail: true })], 'Great Northern carriages': [3, -1, 8.35, (s, place) => carriages(s, place, 0, { kind: 'gnr', count: 1, tail: true })] };
  for (const [name, [axles, side, x, draw]] of Object.entries(TRAINS)) {
    const s = new Scene({ camera: { at: [0, 0, 1.6], f: 720, hy: 424, cx: side > 0 ? 590 : 1010 } }), { knots } = draw(s, { x: side * x, y: x > 5 ? 9 : 4.9, z: -.62, side });
    assert.deepEqual(knots, [], name); const seen = count(), at = near => seen.filter(w => w[1] === near).map(w => w[0]).sort();
    assert.equal(seen.length, 2 * axles, name); assert.deepEqual(at(true), at(false), name);
  }
});

test('In the houses nobody stands in the furniture, and the doors are those of the game', async () => {
  const data = JSON.parse(await readFile(new URL('../data/game.json', import.meta.url), 'utf8')), rooms = new Map(data.rooms.map(r => [r.id, r]));
  const inside = (q, p) => { let c = false; q.forEach((a, i) => { const b = q[(i + 1) % q.length]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; }); return c; };
  const far = (q, p) => inside(q, p) ? 0 : Math.min(...q.map((a, i) => { const b = q[(i + 1) % q.length], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v || 1))); return Math.hypot(p[0] - a[0] - u * t, p[1] - a[1] - v * t); }));
  for (const id of ROOMS) {
    const s = new Scene({ camera: cameraOf(id), seed: id, cull: true }), room = new Interior(s, id), who = [...new Map(PEOPLE[id].map(q => [q.at.join(), q.at])).values()]; DRESS[id](room); room.stairs(); assert.equal(who.length, (id in FLAT ? 4 : id in LONDON ? 3 + [BASIL, MAJOR, TRICIA, GERMAN].filter(rooms => rooms.includes(id)).length : 4 + [BASIL, MAJOR, GARDENER, COOK, MAID, ELEVEN, [67], [95, 98, 99, 100, 101]].filter(rooms => rooms.includes(id)).length), `room ${id}`);
    who.forEach((p, i) => {
      for (const q of room.pile.parts) assert(q.z[0] > 1.7 || far(q.foot, p) > .2, `${id}: ${p} is in ${q.name}`); assert(whereIs(id).room.rects.some(([a, b, c, d]) => p[0] > a + .2 && p[0] < c - .2 && p[1] > b + .2 && p[1] < d - .2), `${id}: ${p} is in a wall`);
      const [x, y] = s.view([...p, 0]); assert(y > .8 && (Math.abs(x) + .3) / y * s.camera.f < 800, `${id}: ${p} is not wholly in the picture`); for (const o of who.slice(0, i)) assert(Math.hypot(o[0] - p[0], o[1] - p[1]) > .5, `${id}: two people at ${p}`);
    });
    const [, gates] = HOUSES[id] ?? PORTMAN[id] ?? LONDON[id]; for (const e of rooms.get(id).exits) if (e.gate && ![20, 44].includes(e.gate)) assert(gates.includes(e.gate), `room ${id} has no door ${e.gate}`);
  }
});

test('In the library nobody hides the body on the sofa, and all look at it', () => {
  const id = 94, s = new Scene({ camera: cameraOf(id), seed: id, cull: true }), room = new Interior(s, id); DRESS[id](room); const sofa = room.pile.parts.find(q => q.name === 'couch').foot.map(p => s.view([...p, 0])), across = sofa.map(([x, y]) => x / y), [left, right] = [Math.min(...across), Math.max(...across)], bodies = PEOPLE[id];
  const [x, y] = s.view([...TOWARDS[id], 0]), there = x / y; assert(x / y > left && x / y < right, 'what they look at is the sofa'); assert.deepEqual([...new Set(bodies.map(q => q.who))].sort((a, b) => a - b), [0, 1, 2, 3, 4, 7, 11, 13, 95, 100]);
  // Half a figure is .3 m wide, with its elbows and a cane. Behind the sofa one hides nothing of it.
  const back = Math.max(...sofa.map(q => q[1]));
  for (const { who, at } of bodies) { const [x, y] = s.view([...at, 0]); assert((x - .3) / y > right || (x + .3) / y < left || y > back, `${who} stands before the sofa`); }
  // Drawn looking to the right, a figure is turned round if what it looks at is on the left.
  const svg = SCENES.find(s => s.key === 'jones-library').draw('morning'), turned = new Map([...svg.matchAll(/<g [^>]*data-who="(\d+)"[^>]*>\s*(?:<(?:path|ellipse)[^>]*\/>\s*)*<g transform="[^"]*?scale\((-?)/g)].map(m => [+m[1], m[2] === '-'])); assert(turned.size > 8);
  for (const { who, at } of bodies) if (turned.has(who)) { const [x, y] = s.view([...at, 0]); assert.equal(turned.get(who), x / y > there, `${who} looks at the sofa`); }
});

test('Neither Holmes nor Watson stands before a thing that one has to look at closely', () => {
  // The window of Basil, the clothes in the secret room, the drawer of the desk, the bookcase that opens, and the passage through the hedge.
  for (const [key, thing] of [['basil-bedroom', 'data-thing="102"'], ['jones-secret-room', 'data-object="67"'], ['brown-study', 'data-gate="62"'], ['jones-library', 'data-gate="66" data-state="closed">\n<path'], ['garden-hedge', 'data-gate="75"']]) {
    const svg = SCENES.find(s => s.key === key).draw('morning'), from = svg.indexOf(`<g ${thing}`); assert(from > 0, key); let to = from, deep = 0; for (const tag of svg.slice(from).matchAll(/<(\/?)g\b/g)) if (!(deep += tag[1] ? -1 : 1)) { to += tag.index; break; } // Its own end, after those of its parts.
    const across = [...svg.slice(from, to).matchAll(/ d="([^"]+)"/g)].flatMap(([, d]) => [...d.matchAll(/[ML](-?[\d.]+) /g)].map(m => +m[1])), [left, right] = [Math.min(...across), Math.max(...across)];
    for (const who of [0, 3]) {
      const [, x, k] = svg.slice(svg.indexOf(`<g data-who="${who}" data-at="standing"`)).match(/translate\((-?[\d.]+) [^)]*\) scale\(-?([\d.]+)/), half = 25 * k, hidden = Math.min(right, +x + half) - Math.max(left, x - half); // Half a metre of a figure, as its scale has it.
      assert(hidden < (right - left) / 3, `${key}: ${who} hides ${Math.round(hidden)} of ${Math.round(right - left)}`);
    }
  }
});

test('Of who sleeps the drawing says what is theirs and what are the covers: in the dark only they become a shape', async () => {
  for (const [key, who] of [['basil-bedroom', 6], ['brown-daphnes-room', 5]]) for (const light of ['morning', 'gloom']) {
    const svg = await image({ key }, light), from = svg.indexOf(`data-who="${who}"`, svg.indexOf('data-pose="asleep"') - 80), body = svg.slice(from).split('data-body=""').length - 1; assert.equal(body, 2, `${key} ${light}: the head and the shoulders, and then the arm over the covers`);
  }
});

test('The windows that have a name can be looked at, and clicked, at every hour: nothing is drawn across them', () => {
  // Basil’s two bedrooms. By night the curtains of the other windows are drawn; these stay tied back.
  for (const [key, id] of [['basil-bedroom', 102], ['camden-bedroom', 79]]) {
    const scene = SCENES.find(s => s.key === key), left = light => {
      const out = scene.draw(light).split('\n'), at = out.findIndex(l => l.startsWith(`<g data-thing="${id}"`)), [, d] = out.slice(at).join('\n').match(/ d="M([^"]+)Z"/); assert(at > 0, key);
      const l = d.split('L').map(p => p.split(' ').map(Number)), [x0, x1, y0, y1] = [0, 1].flatMap(i => [Math.min(...l.map(p => p[i])), Math.max(...l.map(p => p[i]))]), points = Array.from({ length: 49 }, (_, i) => [x0 + (x1 - x0) * (i % 7 + .5) / 7, y0 + (y1 - y0) * (Math.floor(i / 7) + .5) / 7]);
      const window = { from: at + 3, points }; uncovered({ out, width: 1600, height: 720 }, [window]); return window.seen;
    };
    const morning = left('morning'); assert(morning > .5, `${key}: ${morning}`); for (const light of ['evening', 'night', 'gloom']) assert(left(light) > morning * .8, `${key} ${light}: ${left(light)} of ${morning}`);
  }
});

test('The forty-eight places of Leatherhead are all drawn', async () => {
  const data = JSON.parse(await readFile(new URL('../data/game.json', import.meta.url), 'utf8')), here = data.rooms.map(r => r.id).filter(id => id >= 50 && id <= 101), drawn = new Set(SCENES.map(s => s.room));
  assert.deepEqual(here.filter(id => !drawn.has(id)), []); assert.equal(Object.keys({ ...HOUSES, ...OPEN }).length, 48);
});

test('Outside, everybody stands on the same side of the walls as the place itself, in the picture and in the model, and in front of the two gates there is room', () => {
  const cross = (p, q, a, b) => { const side = ([a, b], [c, d], [x, y]) => (c - a) * (y - b) - (d - b) * (x - a); return side(p, q, a) * side(p, q, b) < 0 && side(a, b, p) * side(a, b, q) < 0; };
  for (const id of Object.keys(OPEN).map(Number)) {
    const all = Object.entries(whereabouts(id)), here = SPOTS[id]; assert(!WALLS.some(w => cross(here, eye(id).at, w.a, w.b)), `${id}: the eye`);
    for (const [who, p] of all) for (const w of WALLS) assert(!cross(here, p, w.a, w.b), `${id}: ${who} is across a wall`); for (const { at } of slots(id)) for (const w of WALLS) assert(!cross(here, at, w.a, w.b), `${id}: a place across a wall`);
    for (const [i, [who, p]] of all.entries()) for (const [other, q] of all.slice(0, i)) assert(Math.hypot(p[0] - q[0], p[1] - q[1]) > .5, `${id}: ${who} is on ${other}`);
    // Nobody treads on the policeman who lies there, whole and in the frame.
    const { room, down } = POSTS[11]; if (id !== room) continue; for (const [who, p] of all) if (who !== 'eleven') assert(Math.hypot(Math.max(0, Math.abs(p[0] - down[0]) - 1), p[1] - down[1]) > .5, `${who} is on the policeman`);
    const s = new Scene({ camera: eye(id) }); for (const m of [-1.1, 1.1]) { const [x, y] = s.project([down[0] + m, down[1], 0]); assert(x > 0 && x < s.width && y < s.height - 40, 'he is in the picture'); }
  }
});

test('The gardens are the same in the model and in the pictures: every kind of tree, flower and thing has a body in both', async () => {
  const art = Object.fromEntries(await Promise.all(['plants', 'garden-things', 'country'].map(async f => [f, await readFile(new URL(`../illustrated/art/${f}.mjs`, import.meta.url), 'utf8')]))), { solids } = await import('../illustrated/area/solids.mjs'), who = new Set(solids().faces.map(f => f.who));
  for (const kind of new Set([...plants(), ...flowers()].map(p => p.kind))) assert.match(art.plants, new RegExp(`\\b${kind}\\(g`), kind); for (const { name } of [...plants().filter(p => p.name), ...Object.values(THINGS)]) assert(who.has(name), name);
  const { MAKE } = await import('../illustrated/art/garden-things.mjs'); assert.deepEqual(Object.keys(THINGS).filter(k => !MAKE[k]), []); assert.match(art.country, /from '\.\.\/area\/garden\.mjs'/);
});

test('Holmes and Basil have two ways to hold a cane, on their feet and in a train, and a picture starts with the hand over the knob', async () => {
  const ways = async key => { const svg = await image({ key }); let who; const found = {};
    for (const [, tag] of svg.matchAll(/<g ([^>]*data-(?:who|grip)=[^>]*)>/g)) { const grip = tag.match(/data-grip="([^"]*)"/)?.[1]; if (!grip) { who = tag.match(/data-who="([^"]*)"/)[1]; continue; } assert.equal(/display="none"/.test(tag), grip === 'shaft', key); (found[who] ??= new Set()).add(grip); }
    return Object.fromEntries(Object.entries(found).map(([who, set]) => [who, [...set].sort()])); };
  const both = ['knob', 'shaft']; for (const key of ['leatherhead-main-street', 'country-train']) assert.deepEqual(await ways(key), { 0: both, 6: both }, key);
  assert.deepEqual(await ways('baker-street-room'), {});
});

test('Holmes keeps his cane in the left hand, whichever way he looks', async () => {
  const sides = { right: 0, left: 0 };
  for (const scene of SCENES) for (const [, layer] of (await image(scene)).matchAll(/<g data-who="0" data-at="standing"([\s\S]*?)(?=<g data-who=|$)/g)) {
    // Seen three quarters from in front, his left is on the right of the picture: there goes the whole cane, down to the ferrule.
    const turned = +layer.match(/<g transform="translate\([^)]*\) scale\((-?[\d.]+) [\d.]+\)">/)[1] < 0, moved = layer.match(/<g transform="translate\((-?[\d.]+) [^)]*\) scale\((-?[\d.]+) [\d.]+\)"><g data-grip="knob"/), [x, k] = moved ? moved.slice(1).map(Number) : [0, 1];
    for (const [, grip, stick] of layer.matchAll(/<g data-grip="(\w+)"[^>]*><path d="M([^"]*)" fill="none"/g)) {
      for (const [, at] of ` ${stick}`.matchAll(/[ C](-?[\d.]+) -?[\d.]+(?=C|$)/g)) assert((turned ? -1 : 1) * (x + k * at) > 20, `${scene.key}, ${grip}`); sides[turned ? 'left' : 'right']++;
    }
  }
  assert(sides.left && sides.right, JSON.stringify(sides));
});

test('No sleeve covers the collar, the lapels or the apron of the one who wears it', () => {
  // For each cloth, what is sewn or pinned over it, and for how many centimetres from its top no arm may hide it. Lower down, a forearm raised before the chest may.
  const OVER = { '#6f7f96': { '#27305a': 26 }, '#2b2831': { '#1c1a22': 26 }, '#8a5e3a': { '#9a6b43': 26 }, '#2b3654': { '#1d2438': 26 }, '#c3ad87': { '#d2be9a': 26, '#b59d75': 26 }, '#1f4e58': { '#163942': 26 }, '#23263a': { '#6a4428': 25 }, '#a4532b': { '#8a4222': 26 }, '#b79cba': { '#cbb88f': 10 }, '#6f86a6': { '#f6f0e2': 16 } };
// On the armchairs the figures take their measures from the scene: they are left out.
  const poses = Object.entries({ STANDING, RIDING, PASSENGER }).flatMap(([set, group]) => Object.entries(group).flatMap(([who, all]) => typeof all === 'function' ? [[`${set} ${who}`, all]] : Object.entries(all).map(([pose, draw]) => [`${set} ${who} ${pose}`, draw])));
  const seen = new Set(), wrong = [];
  for (const [name, draw] of poses) {
    const f = new Figure('test'); draw(f);
    f.pieces.forEach(({ fill, poly }, i) => {
      const top = Math.max(...poly.map(p => p[1])), cloth = Object.keys(OVER).find(c => OVER[c][fill] && f.pieces.slice(0, i).some(p => p.fill === c)); if (!cloth || top - Math.min(...poly.map(p => p[1])) < 8) return;
      const edge = poly.filter(p => p[1] > top - OVER[cloth][fill]); seen.add(name.split(' ')[1]);
      if (f.pieces.slice(i + 1).some(p => p.fill === cloth && edge.some(q => within(p.poly, q)))) wrong.push(`${name}: ${fill} under ${cloth}`);
    });
  }
  assert.deepEqual(wrong, []); assert.deepEqual([...seen].sort(), ['basil', 'cook', 'holmes', 'lestrade', 'maid', 'major', 'watson']);
});

test('Every hand has four fingers and a thumb on its own side, and its bones keep their length however it closes', () => {
  const far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), long = h => [...h.fingers, h.thumb].map(({ joints }) => joints.slice(1).map((p, i) => far(p, joints[i])));
  for (const [who, build] of Object.entries(BUILD)) {
    const own = long(bones({ build, point: [0, 1, 0], back: [0, 0, 1] }));
    for (const [view, spec] of Object.entries(VIEW)) for (const pose of Object.keys(POSES)) {
      const h = bones({ build, ...spec, pose }), name = `${who} ${view} ${pose}`; assert.equal(h.fingers.length, 4, name);
      long(h).forEach((l, i) => l.forEach((v, k) => assert.ok(Math.abs(v - own[i][k]) < 1e-6, name)));
      // With the back towards us and the fingers up, the thumb of a right hand is on our left.
      const [x] = bones({ build, side: spec.side, pose, point: [0, 1, 0], back: [0, 0, 1] }).thumb.joints[1]; assert.equal(Math.sign(x), spec.side === 'right' ? -1 : 1, name);
    }
    // Over a knob of any size no finger goes into it.
    for (const r of [1.6, 2.4, 3.2]) { const c = [0, 0], h = bones({ build, side: 'left', round: { c, r }, point: [.72, -.34, .6], back: [.2, .9, .4] }); for (const { joints } of h.fingers) assert.ok(joints.slice(1).every(p => far(p, h.C) > r * .96), `${who} ${r}`); }
  }
  assert.ok(new Set(Object.values(BUILD).map(b => JSON.stringify(b))).size === Object.keys(BUILD).length, 'two people have the same hands');
});
test('Every way of holding a cane belongs to somebody the page can ask for', async () => {
  for (const scene of SCENES) { const open = []; for (const [tag] of (await image(scene)).matchAll(/<g\b[^>]*>|<\/g>/g)) { if (tag === '</g>') { open.pop(); continue; } if (!tag.endsWith('/>')) open.push(tag); if (tag.includes('data-grip=')) assert(open.some(t => t.includes('data-who=')), `${scene.key}: a cane of nobody`); } }
});

test('The preview has a name for everything that can be hidden or opened', async () => {
  const page = await readFile(new URL('../illustrated/gallery.html', import.meta.url), 'utf8'), names = list => new Set([...page.match(new RegExp(`const ${list} = \\{([^}]*)\\}`))[1].matchAll(/(\d+): '/g)].map(m => m[1])), found = { OBJECTS: new Set(), GATES: new Set() };
  for (const scene of SCENES) { const svg = await image(scene); for (const [list, name] of [['OBJECTS', 'object'], ['GATES', 'gate']]) for (const [, id] of svg.matchAll(new RegExp(`data-${name}="(\\d+)"`, 'g'))) found[list].add(id); }
  for (const [list, ids] of Object.entries(found)) assert.deepEqual([...ids].filter(id => !names(list).has(id)), [], list);
});

test('From the morning and a list of changes comes the other hour, letter by letter', () => {
  const day = '<svg fill="#fff"><path d="M0 0H10" stroke="#111"/><g id="sun"><path d="M1 1"/></g><path d="M0 0H10"/></svg>';
  for (const other of [day, day.replace('#fff', '#224'), day.replace(/<g id.*g>/, ''), day.replace('<g id', '<g id="moon"><circle r="4"/></g><g id'), day.replaceAll('H10', 'V7'), '<svg/>', '']) { assert.equal(changed(day, JSON.parse(JSON.stringify(changes(day, other)))), other); assert.equal(changed(other, changes(other, day)), day); }
  assert.deepEqual(changes(day, day), []); assert.deepEqual(changes(day, day.replace('#111', '#222')), [5, 1, ['#222']]);
});

test('The preview knows every scene and light', async () => {
  const list = JSON.parse(await readFile(new URL('../illustrated/images/scenes.json', import.meta.url), 'utf8'));
  assert.deepEqual(list.scenes.map(s => s.key), SCENES.map(s => s.key)); assert.deepEqual(list.lights, LIGHTS);
  // The faithful night has pictures of its own where the rules of the game make it dark, and in the four places out of doors that are always lit, which have the fog.
  const { rooms } = JSON.parse(await readFile(new URL('../data/game.json', import.meta.url), 'utf8')), lit = id => Boolean(rooms.find(r => r?.id === id).flags & 128);
  for (const { key, room, gloom } of list.scenes) assert.equal(gloom, lit(room) ? [11, 53, 54, 55].includes(room) ? 'fog' : undefined : 'dark', key); assert.equal(list.scenes.filter(s => s.gloom === 'dark').length, 68);
});

test('The catalogue shows every character of the pictures in each of its poses, and sends to a place that has it', async () => {
  const file = name => readFile(new URL(`../illustrated/images/${name}`, import.meta.url), 'utf8'), listed = new Set(), drawn = new Set();
  for (const [name, body] of catalogue()) { assert(body === await file(name), `run node illustrated/build.mjs characters (${name})`); if (name.endsWith('.svg')) { assert(!/NaN|undefined|Infinity|display="none"/.test(body), name); const ids = [...body.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length, name); } }
  for (const { key, who, poses } of PORTRAITS) for (const { key: name, see } of poses) {
    const [pose, grip] = name.split('-'), svg = await image({ key: see.scene }, see.light === 'gloom' ? 'gloom' : undefined); assert.equal(grip, see.cane); if (grip) assert(svg.includes(`data-grip="${grip}"`), `${key} has no cane in ${see.scene}`); const at = { cab: 'cab', beside: 'cab', train: 'train', chair: see.at ?? see.watson, lap: see.at, asleep: who === 5 ? 'bed' : '76', sofa: '60', sofanight: '60', out: 'ground', reviving: 'ground', raised: 'gate', struck: 'gate', shot: 'ground', shotseated: 'ground', kneeling: 'ground', kneelingseated: 'ground' }[pose] ?? 'standing', how = { lap: 'lap', beside: 'beside', asleep: 'asleep', sobbing: 'sobbing', night: 'night', sofanight: 'night', out: 'out', hurt: 'hurt', carrying: 'carrying', reviving: 'reviving', raised: 'raised', struck: 'struck', shot: 'shot', shotseated: 'shot', kneeling: 'kneeling', kneelingseated: 'kneeling', armed: 'armed', armedstreet: 'armed', lamp: 'lamp' }[pose] ?? 'alone';
    if (typeof see.lens === 'number') assert(new RegExp(`data-(?:object|gate|thing)="${see.lens}"`).test(svg), `${key} ${pose}: nothing to look at in ${see.scene}`); assert.equal(Boolean(see.lens), pose.startsWith('lens'));
    if (pose === 'box') { assert(svg.includes(`data-driver="${who}"`), key); continue; }
    assert(figures(svg).some(f => f.startsWith(`${who}/${at}/${how}`)), `${key} ${pose} is not in ${see.scene}`); listed.add(`${who}/${typeof at === 'number' ? 'chair' : at}/${how}`);
  }
  for (const scene of SCENES) for (const f of [...figures(await image(scene)), ...scene.gloom ? figures(await image(scene, 'gloom')) : []]) { const [who, at, how] = f.split('/'); if (how !== 'under') drawn.add(`${who}/${at === '23' || at === '24' ? 'chair' : at}/${how}`); }
  assert.deepEqual([...listed].sort(), [...drawn].sort());
});

test('The keys of a piano have the true measures, with the black ones in twos and threes', () => {
  const polys = [], strokes = [], plane = { rect: (a, b, w, h) => { plane.size ??= [w, h]; return plane; }, lines: list => { strokes.push(list.length); return plane; } };
  const pile = { add: (foot, z, draw) => { draw({ camera: { at: [2, 1, 1.5] }, plane: () => plane, poly: (points, style) => polys.push({ points, fill: style.fill }) }); return foot; } };
  const foot = keyboard(pile, [0, 0, .7]), tops = polys.filter(p => p.fill === '#2b2529').map(p => p.points), at = tops.map(p => (p[0][0] + p[1][0]) / 2).sort((a, b) => a - b), { step } = KEYS;
  assert.ok(Math.abs(foot[2] - 50 * .0234) < 1e-9); assert.ok(Math.abs(foot[3] - .15) < 1e-9); assert.deepEqual(strokes, [49]); assert.equal(tops.length, 35);
  for (const p of tops) { const y = p.map(q => q[1]); assert.ok(Math.abs(Math.max(...y) - .15) < 1e-9); assert.ok(Math.min(...y) > .05 && Math.min(...y) < .07); }
  // From A: one, then two and three over and over; between two groups there are two white keys side by side.
  const groups = [1]; at.slice(1).forEach((x, i) => { if (x - at[i] > 1.5 * step) groups.push(1); else groups[groups.length - 1]++; });
  assert.deepEqual(groups, [1, ...Array.from({ length: 13 }, (_, i) => i % 2 ? 3 : 2), 2].slice(0, groups.length)); assert.equal(groups.reduce((a, b) => a + b), 35);
});
