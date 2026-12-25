// Draws the scenes: node illustrated/build.mjs [scene] [light]
import { mkdirSync, writeFileSync } from 'node:fs';
import { SCENES, LIGHTS } from './art/scenes.mjs';
const out = new URL('./images/', import.meta.url), [only, one] = process.argv.slice(2); mkdirSync(out, { recursive: true });
for (const scene of SCENES) for (const light of LIGHTS) {
  if (only && only !== scene.key || one && one !== light.key) continue;
  const svg = scene.draw(light.key), name = `${scene.key}-${light.key}.svg`;
  writeFileSync(new URL(name, out), svg); console.log(name, Math.round(svg.length / 1024) + ' KB');
}
// What the preview page needs to know.
writeFileSync(new URL('scenes.json', out), JSON.stringify({ lights: LIGHTS, scenes: SCENES.map(({ draw, ...rest }) => rest) }, null, 1) + '\n');
