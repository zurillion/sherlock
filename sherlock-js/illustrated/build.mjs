// Draws the scenes: node illustrated/build.mjs [scene] [light]
// the catalogue of the characters: node illustrated/build.mjs characters
// and the outlines of the exits that one can click: node illustrated/build.mjs exits
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { waysOut } from './area/exits.mjs';
import { catalogue } from './art/portraits.mjs';
import { SCENES, LIGHTS } from './art/scenes.mjs';
import { audit } from './check.mjs';
const out = new URL('./images/', import.meta.url), [only, one] = process.argv.slice(2); mkdirSync(new URL('characters/', out), { recursive: true });
for (const scene of SCENES) for (const light of LIGHTS) {
  if (only && only !== scene.key || one && one !== light.key) continue;
  const svg = scene.draw(light.key), name = `${scene.key}-${light.key}.svg`;
  writeFileSync(new URL(name, out), svg); console.log(name, Math.round(svg.length / 1024) + ' KB');
}
if (!only || only === 'characters') for (const [name, body] of catalogue()) { writeFileSync(new URL(name, out), body); console.log(name, Math.round(body.length / 1024) + ' KB'); }
// Where the exits are in each picture: the plans say it, and the depth of the drawing says which ones show.
const list = new URL('exits.json', out), rooms = JSON.parse(readFileSync(new URL('../data/game.json', import.meta.url), 'utf8')).rooms, all = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {};
for (const scene of SCENES) if (!only || only === 'exits' || only === scene.key) {
  const exits = rooms.find(r => r.id === scene.room)?.exits ?? [], map = {}; delete all[scene.room]; if (!exits.length) continue;
  audit(scene.draw, 'morning', false, map); const ways = waysOut(scene.room, exits, map.depth); if (ways.length) all[scene.room] = ways;
}
writeFileSync(list, `{\n${Object.entries(all).map(([room, ways]) => `"${room}": ${JSON.stringify(ways)}`).join(',\n')}\n}\n`);
// What the preview page needs to know.
writeFileSync(new URL('scenes.json', out), JSON.stringify({ lights: LIGHTS, scenes: SCENES.map(({ draw, ...rest }) => rest) }, null, 1) + '\n');
