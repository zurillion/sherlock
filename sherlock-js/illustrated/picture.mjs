// The picture of the place, for whichever page holds it. It fetches the scene,
// fades it in and dresses it with the things, doors and clocks of the moment.
import { acted } from './acts.mjs';
import { breaksDown, holdTrains, inTears, LEAVE, minutesOf, parkCabs, stageOf, stillHere, TEARS } from './stage.mjs';
import { offNow, pointAt, roadNow, thingsNow, waysNow } from './pointing.mjs';
import { speechIn } from './balloons.mjs';
import { departures, signsNow, signsOver, tipOf } from './departures.mjs';
import { createMenu, creditor, isBill, menuOf } from './menu.mjs';
import { FIGURES, fileOf, pictureOf, WHOLE } from './hours.mjs';

// All the files of images/ with the version of this module (tools/version-urls.mjs): the changes of an hour are told
// from one morning only, and an older one from the memory of the browser would make nonsense.
const { search: VERSION } = new URL(import.meta.url), urlOf = name => new URL(`./images/${name}${VERSION}`, import.meta.url);
/** The places that are drawn, with their ways out, and the lights each one is drawn in. */
export async function loadScenes() {
  const list = async name => { const r = await fetch(urlOf(name)); if (!r.ok) throw Error(`${name}: ${r.status}`); return r.json(); };
  // Without the outlines of the exits the game is whole all the same: one types.
  const [{ scenes, lights }, exits] = await Promise.all([list('scenes.json'), list('exits.json').catch(() => ({}))]); return { lights, scenes: scenes.map(s => ({ ...s, ways: exits[s.room] ?? [] })) };
}

const files = new Map();
/** A file of images/, asked for once. */
export function read(name, kind) {
  if (!files.has(name)) files.set(name, fetch(urlOf(name)).then(r => { if (!r.ok) throw Error(r.status); return r[kind](); }).catch(error => { files.delete(name); throw error; }));
  return files.get(name);
}
/** The picture of a place at an hour, made from its files. */
export const drawing = (key, light) => pictureOf(key, light, read);
/** Asks for the files of a place where one may soon be. */
const prepare = (key, light) => { for (const hour of new Set([WHOLE, light])) read(fileOf(key, hour), hour === WHOLE ? 'text' : 'json').catch(() => {}); if (light === 'gloom') read(FIGURES, 'json').catch(() => {}); };
/** Of who is in the dark one sees only the shape: every colour of the figure is one, its shadow on the ground is gone, and a thin light all around keeps it apart from what is as dark behind it.
 * The night of the picture goes over it, as over everything else. It is a filter of the drawing, and not one of the style sheet, for the browsers that put those only on a whole page element. */
const SHAPE = '<filter data-shape="" id="shape" x="-.2" y="-.1" width="1.4" height="1.2" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" values="0 0 0 0 .1 0 0 0 0 .11 0 0 0 0 .17 0 0 0 4 -1.9" result="body"/><feMorphology in="body" operator="dilate" radius="1" result="wide"/><feGaussianBlur in="wide" stdDeviation="1.6" result="soft"/><feColorMatrix in="soft" values="0 0 0 0 .8 0 0 0 0 .86 0 0 0 0 1 0 0 0 .95 0" result="edge"/><feMerge><feMergeNode in="edge"/><feMergeNode in="body"/></feMerge></filter>';
async function picture(key, light) {
  const all = await drawing(key, light), svg = light === 'gloom' ? all.replace(/^<svg[^>]*>/, head => head + SHAPE) : all, name = `${key}-${light}`;
  // Two pictures share the page while one fades into the other: keep their gradients apart.
  return svg.replace(/\bid="/g, `id="${name}-`).replace(/url\(#/g, `url(#${name}-`).replace(/href="#/g, `href="#${name}-`);
}
function plate({ name, light }, note) {
  const box = document.createElement('div'); box.className = `scene plate ${light}`;
  box.innerHTML = '<svg aria-hidden="true"><defs><pattern id="waves" width="48" height="26" patternUnits="userSpaceOnUse"><path d="M0 13Q12-5 24 13T48 13" fill="none" stroke="#2b1610" stroke-width="4" opacity=".55"/></pattern></defs><rect width="100%" height="100%" fill="url(#waves)"/></svg><div></div>';
  box.lastChild.append(name[0].toUpperCase() + name.slice(1)); const small = document.createElement('small'); small.textContent = note; box.lastChild.append(small); return box;
}

/** Shows, of all the figures drawn in a scene, the ones of this cast; of those that are `dim` only the shape, which does not answer to the mouse; where the picture has no such night, nothing. */
export function showCast(root, cast) {
  const all = [...root.querySelectorAll('[data-who]')], bent = all.find(g => g.dataset.pose === 'lens'); // He who looks through his lens stays so until he has finished (lens.mjs).
  const shape = cast.some(c => c.dim) ? root.querySelector('filter[data-shape]')?.id : null;
  for (const g of all) {
    const { who, at, pose, paper } = g.dataset, one = cast.find(c => String(c.who) === who && String(c.at) === at && c.pose === pose && (!paper || (paper === 'yes') === Boolean(c.paper))), dim = Boolean(one?.dim && shape), on = bent?.dataset.who === who ? g === bent : Boolean(one) && (dim || !one.dim);
    g.setAttribute('display', on ? 'inline' : 'none'); if (dim === 'dim' in g.dataset) continue;
    // Of who is in bed the covers stay as they are.
    const body = [...g.querySelectorAll('[data-body]')]; if (dim) g.dataset.dim = ''; else delete g.dataset.dim;
    for (const e of body.length ? body : [g]) if (dim) e.setAttribute('filter', `url(#${shape})`); else e.removeAttribute('filter');
  }
}

/** How often a cane is held under its knob, like a weapon, and not with the palm over it: one time in five. */
export const SHAFT = .2;
/** Shows the canes as each one holds theirs: `gripOf` turns an entity into "knob" or "shaft". */
export function showGrips(root, gripOf) {
  for (const g of root.querySelectorAll('[data-grip]')) g.setAttribute('display', g.dataset.grip === gripOf(g.closest('[data-who]').dataset.who) ? 'inline' : 'none');
}

/** Shows the cabs where they are: `at` says which one is in "front", at the "back" or
 *  drawn from "inside", and if the one of the "police" is there. */
export function showCabs(root, at) {
  for (const g of root.querySelectorAll('[data-cab]')) g.setAttribute('display', at[g.dataset.slot] === +g.dataset.cab ? 'inline' : 'none');
}

/** Shows what is behind the windows of the cab or the train we are in: "still", "moving", "shunting" or, from the cab of the police, "mill". */
export function showRide(root, ride) {
  const views = [...root.querySelectorAll('[data-ride]')], known = views.some(g => g.dataset.ride === ride) ? ride : 'still';
  for (const g of views) g.setAttribute('display', g.dataset.ride === known ? 'inline' : 'none');
}

/** Of a room with the lamps lit or put out, shows the one the game describes. */
export function showDark(root, dark) {
  for (const g of root.querySelectorAll('[data-dark]')) g.setAttribute('display', (g.dataset.dark === 'yes') === dark ? 'inline' : 'none');
}

/** Shows the trains that stand at the platform, `near`, and at the one across, `far`. */
export function showTrains(root, trains) {
  for (const g of root.querySelectorAll('[data-train]')) g.setAttribute('display', trains[g.dataset.train] ? 'inline' : 'none');
}

/** In the faithful night, shows the light of the lamp where it is: in whose hands, or on the ground. Those of the cabs go with the cabs.
 *  While Holmes looks through his lens it is on the ground beside him (lens.mjs). */
export function showLamp(root, lamp) {
  const all = [...root.querySelectorAll('[data-light]')], at = all.some(g => g.hasAttribute('transform')) ? 'floor' : lamp; for (const g of all) g.setAttribute('display', g.dataset.light === at ? 'inline' : 'none');
}

/** `box` is an element of class "picture"; the result draws a state of the game in it.
 *  Its `light('dawn')` shows every place in that light, whatever the clock says, until `light(null)`; the game does not know. Nor does it
 *  know of the canes: `chance` is drawn here, once for each person in each place we come to. Its `hear(text)`
 *  is for what the text tells and the state does not keep: that Daphne has broken down. With `point`, the ways
 *  out, the people and the things answer to the mouse (pointing.mjs says what it holds), and the right button opens a menu for them.
 *  `night` says which of the two nights it is when it is night (NIGHTS in stage.mjs). */
export function createPicture(box, scenes, { chance = Math.random, point = null, night = () => 'modern' } = {}) {
  // What is said to somebody is written in a balloon: then a click writes a name there, and not in the line.
  const speech = point && speechIn(box, { ...point, say: point.exit }), menu = point && createMenu(entry => { if (entry.say) speech.open(entry.say, now.state); else point.exit(entry.command); });
  const pointed = point && pointAt(box, { ...point, person: name => point.person(name, speech.field), ask: (found, at, after) => { const { moving, cabs } = stageNow(); for (const bill of bills.splice(0)) fare = creditor(bill, now.state, now.entities, fare); menu.open(menuOf(found, { ...now, moving, cabs, fare, hints: point.hints?.() }), at, after); } });
  let grips = {}, place; const gripOf = who => grips[who] ??= chance() < SHAFT ? 'shaft' : 'knob';
  let shown = '', turn = 0, now, parked = {}, street = null, held = {}, later, light = null, tears = null, acting = null, fare = null, bills = [], passing = [], gone = [], left = null; const signs = signsOver(box);
  const stageNow = () => stageOf(now.state, passing.length ? stillHere(now.state, now.entities, passing) : now.entities, scenes, light ?? undefined, night()), weeping = () => { const gone = tears === null ? NaN : minutesOf(now.state.clock) - tears; return gone >= 0 && gone < TEARS; };
  function dress() {
    const stage = stageNow(), root = [...box.querySelectorAll('.scene')].at(-1); if (!root) return;
    for (const g of root.querySelectorAll('[data-object]')) if (!g.closest('[data-light]')) g.style.display = stage.present(+g.dataset.object, +(g.closest('[data-in]')?.dataset.in ?? now.state.room)) ? '' : 'none';
    for (const g of root.querySelectorAll('[data-gate]')) g.setAttribute('display', (g.dataset.state === 'open') === stage.open(+g.dataset.gate) ? 'inline' : 'none');
    showCast(root, acted(weeping() ? inTears(stage.cast) : stage.cast, acting)); showGrips(root, gripOf); showCabs(root, stage.cab === null ? parked : { inside: stage.cab }); showRide(root, stage.ride); showDark(root, stage.dark); showLamp(root, stage.lamp); dressTrains(root, stage.trains);
    for (const g of root.querySelectorAll('[data-hand]')) g.setAttribute('transform', `rotate(${g.dataset.hand === 'hour' ? (stage.hour % 12) * 30 + stage.minute / 2 : stage.minute * 6})`);
    // From inside a cab or a train one can only get out; where the lamps are out, no way shows.
    const { room, ways = [] } = scenes.find(s => s.key === stage.key) ?? {}, blind = now.state.dark && stage.dark && (stage.light === 'gloom' || root.querySelector('[data-dark]'));
    speech?.again(now.state);
    pointed?.(blind ? [] : room !== now.state.room ? offNow(ways, stage.moving) : waysNow(ways, now.state, now.entities), now.entities, { cabs: stage.cabs, train: stage.trains.near, things: thingsNow(now.state, now.entities), room: now.state.room, road: room === now.state.room ? roadNow(ways, stage.cabs) : [] });
    signs(gone, tip);
  }
  /** The end of the arrow for who has gone away: over the cab or the train they are in, or over the way they took. */
  function tip(sign) {
    const root = [...box.querySelectorAll('.scene')].at(-1), stage = stageNow(), { ways = [], room } = scenes.find(s => s.key === stage.key) ?? {}; if (!root || root.dataset.key !== stage.key) return null;
    if (sign.into === undefined) return sign.out || room === now.state.room ? tipOf(sign, ways) : null;
    const g = [...root.querySelectorAll(`[data-cab="${sign.into}"], [data-train="near"]`)].find(g => g.getAttribute('display') !== 'none' && (g.dataset.cab ? g.querySelector('path') : stage.trains.near && !stage.cabs.includes(sign.into))), r = g?.getBoundingClientRect(), b = box.getBoundingClientRect(), k = 1600 / box.clientWidth;
    return r?.width ? { x: Math.max(60, Math.min(1540, ((Math.max(r.left, b.left) + Math.min(r.right, b.right)) / 2 - b.left) * k)), y: Math.max(150, (r.top - b.top + r.height * .25) * k) } : null;
  }
  function dressTrains(root, trains) {
    const time = Date.now(); held = holdTrains(trains, held, time); showTrains(root, held); clearTimeout(later);
    for (const g of root.querySelectorAll('[data-train]')) { const until = held[g.dataset.train]?.until; g.style.animation = until ? `train-leaves ${LEAVE}ms ${until - time - LEAVE}ms ease-in both` : ''; }
    const next = Math.min(...Object.values(held).map(t => t.until ?? Infinity)); if (next < Infinity) later = setTimeout(dress, next - time);
  }
  async function draw(state, entities) {
    now = { state, entities }; passing = []; acting = null; gone = left === state.room ? signsNow(gone, [], state, entities) : []; left = state.room; menu?.close(false); if (fare !== null) fare = creditor('', state, entities, fare); // Its commands were for the moment before.
    const stage = stageNow();
    if (stage.cab === null) { parked = parkCabs(stage.cabs, street === state.room ? parked : {}); street = state.room; }
    const want = stage.key ? `${stage.key}-${stage.light}` : `plate-${state.room}-${stage.light}`;
    box.setAttribute('aria-label', stage.name);
    if (want === shown) { dress(); return; }
    const mine = ++turn; shown = want; let layer;
    if (stage.key) {
      try { const svg = await picture(stage.key, stage.light); layer = document.createElement('div'); layer.className = 'scene'; layer.setAttribute('data-key', stage.key); layer.innerHTML = svg; }
      catch { layer = plate(stage, 'L’immagine non si è caricata.'); if (mine === turn) shown = ''; }
    } else layer = plate(stage, 'Immagine non ancora disegnata');
    if (mine !== turn) return;
    // The state may have moved on while the file was loading: dress it as it is now.
    const old = [...box.querySelectorAll('.scene')]; box.append(layer); held = {}; if (place !== now.state.room) { place = now.state.room; grips = {}; } dress(); setTimeout(() => old.forEach(o => o.remove()), 500);
    // What may come next: the places beyond the exits, and the inside of a cab or a train that waits.
    for (const room of [...state.exits.map(e => e.target), ...new Set(stage.cabs.map(id => id === 109 ? 105 : 1)), ...(stage.trains.near ? [state.room >= 22 && ![26, 27, 30, 31].includes(state.room) ? 3 : 2] : [])]) { const next = scenes.find(s => s.room === room); if (next) prepare(next.key, next.gloom && night() === 'faithful' && stage.hours === 'night' ? 'gloom' : stage.hours); }
  }
  // The text may come before the state that goes with it, or before any picture when a game is taken up again: whose bill it is, the menu looks when it opens.
  draw.hear = text => { if (isBill(text)) bills.push(text); if (now && breaksDown(text)) { tears = minutesOf(now.state.clock); dress(); } };
  // Who has already gone away stays as long as his balloons: `groups` are the entities that share each name.
  draw.keep = groups => { passing = groups; if (!now) return; const { cab, cabs } = stageNow(); if (cab === null) parked = parkCabs(cabs, parked); dress(); };
  // One part of what happens at a gate, until the next, or none with null; it says if this picture has its figures.
  draw.act = part => {
    const root = [...box.querySelectorAll('.scene')].at(-1); if (!now || part && !(root && !stageNow().dark && part.cast.every(c => root.querySelector(`[data-who="${c.who}"][data-at="${c.at}"][data-pose="${c.pose}"]`)))) return false;
    acting = part; dress(); return true;
  };
  // Who goes away in this turn has a sign where they went; a new command takes the old ones away.
  draw.left = messages => { if (!now) return; gone = signsNow(gone, departures(messages, now.state, now.entities), now.state, now.entities); signs(gone, tip); };
  draw.begin = () => { gone = []; signs(gone, tip); };
  draw.light = key => { light = key; return now && draw(now.state, now.entities); };
  return draw;
}
