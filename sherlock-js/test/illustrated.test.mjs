import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SCENES, LIGHTS } from '../illustrated/art/scenes.mjs';

const image = (scene, light) => readFile(new URL(`../illustrated/images/${scene.key}-${light.key}.svg`, import.meta.url), 'utf8');
const marks = (svg, name) => [...new Set([...svg.matchAll(new RegExp(`data-${name}="(\\d+)"`, 'g'))].map(m => +m[1]))].sort((a, b) => a - b);
// Things and doors of the game that each picture must keep apart from its background.
const LAYERS = { 8: { object: [22, 23, 24], gate: [21] }, 9: { object: [14, 101], gate: [] }, 7: { object: [], gate: [21] }, 6: { object: [], gate: [] }, 5: { object: [], gate: [19] } };

for (const scene of SCENES) test(`${scene.name}: the published pictures are the ones the drawing makes`, async () => {
  for (const light of LIGHTS) {
    const svg = scene.draw(light.key);
    assert(svg === await image(scene, light), `run node illustrated/build.mjs ${scene.key} ${light.key}`);
    assert(!/NaN|undefined|Infinity/.test(svg), 'every coordinate is a number');
    assert(!/<script|<image|<foreignObject|(?:href|src)="(?!#)/.test(svg), 'the picture stands alone');
    for (const kind of ['object', 'gate']) assert.deepEqual(marks(svg, kind), LAYERS[scene.room][kind]);
    for (const id of LAYERS[scene.room].gate) for (const state of ['closed', 'open']) assert(svg.includes(`data-gate="${id}" data-state="${state}"`));
  }
});

test('The preview knows every scene and light', async () => {
  const list = JSON.parse(await readFile(new URL('../illustrated/images/scenes.json', import.meta.url), 'utf8'));
  assert.deepEqual(list.scenes.map(s => s.key), SCENES.map(s => s.key)); assert.deepEqual(list.lights, LIGHTS);
});
