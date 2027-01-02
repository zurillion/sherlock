// Draws the scenes: node illustrated/build.mjs [scene] [light]
// (the morning whole, and of every other hour only what changes from it: hours.mjs;
// "gloom" is the faithful night, of the places that it makes dark or fills with fog)
// the catalogue of the characters: node illustrated/build.mjs characters
// Holmes with his lens: node illustrated/build.mjs lens
// and the outlines of the exits that one can click: node illustrated/build.mjs exits
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { waysOut } from './area/exits.mjs';
import { DRESSES, LEVELS, drawings, reach } from './art/lens.mjs';
import { catalogue } from './art/portraits.mjs';
import { SCENES, LIGHTS } from './art/scenes.mjs';
import { audit } from './check.mjs';
import { FIGURES, WHOLE, apart, changes, fileOf } from './hours.mjs';
const out = new URL('./images/', import.meta.url), [only, one] = process.argv.slice(2); for (const name of ['characters/', 'lens/']) mkdirSync(new URL(name, out), { recursive: true });
const figures = {}; // Who has the lamp in the faithful night.
for (const scene of SCENES) {
  if (only && only !== scene.key) continue; const whole = scene.draw(WHOLE);
  // Another morning changes what the other hours are told from: then all of them are written again.
  for (const key of [...LIGHTS.map(l => l.key), ...scene.gloom ? ['gloom'] : []]) { if (one && one !== WHOLE && one !== key) continue;
    const name = fileOf(scene.key, key), body = key === WHOLE ? whole : JSON.stringify(changes(whole, apart(scene.draw(key), figures))) + '\n'; writeFileSync(new URL(name, out), body); console.log(name, Math.round(body.length / 1024) + ' KB'); }
}
if (!only) writeFileSync(new URL(FIGURES, out), JSON.stringify(figures) + '\n');
if (!only || only === 'characters') for (const [name, body] of catalogue()) { writeFileSync(new URL(name, out), body); console.log(name, Math.round(body.length / 1024) + ' KB'); }
if (!only || only === 'lens') {
  for (const dress of DRESSES) for (const level of LEVELS) { const name = `lens/${dress}-${level}.svg`, body = drawings(dress, level); writeFileSync(new URL(name, out), body); console.log(name, Math.round(body.length / 1024) + ' KB'); }
  const rows = (list, of) => `{\n${list.map(q => `"${q}": ${JSON.stringify(of(q))}`).join(',\n')}\n}`;
  writeFileSync(new URL('lens/lens.json', out), `{"glass": ${rows(DRESSES, dress => Object.fromEntries(LEVELS.map(level => [level, reach(dress, level)])))}}\n`);
}
// Where the exits are in each picture: the plans say it, and the depth of the drawing says which ones show.
const list = new URL('exits.json', out), rooms = JSON.parse(readFileSync(new URL('../data/game.json', import.meta.url), 'utf8')).rooms, all = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {};
for (const scene of SCENES) if (!only || only === 'exits' || only === scene.key) {
  const exits = rooms.find(r => r.id === scene.room)?.exits ?? [], map = {}; delete all[scene.room];
  audit(scene.draw, WHOLE, false, map); const ways = waysOut(scene.room, exits, map.depth); if (ways.length) all[scene.room] = ways;
}
writeFileSync(list, `{\n${Object.entries(all).map(([room, ways]) => `"${room}": ${JSON.stringify(ways)}`).join(',\n')}\n}\n`);
// What the preview page needs to know.
writeFileSync(new URL('scenes.json', out), JSON.stringify({ lights: LIGHTS, scenes: SCENES.map(({ draw, ...rest }) => rest) }, null, 1) + '\n');
