// The light on the models: the five hours of the pictures, with the same sun (../art/light.mjs).
// Here are the colours that the shader of the viewer needs, for each of them.
import { LIGHTS, hourOf } from '../art/light.mjs';

const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), NONE = [0, 0, 0, 0];

/** `low`, `high`: the light in the shade, on what faces down and up; `beam`: that of the sun, or of the moon; `soft`: under 1 a low sun
 * still shows on the ground, which it only grazes. `pane`, `water`: what the sky puts on them, and how much; `fire`: the sun in a pane that
 * faces it. `lamp`: how strong it is in a room, where there is one lit. `table`: what is round the model. For who stands in it, `sky`: from
 * above to the horizon; `disc`: the sun, and its glow; `air`: the colour of what is far. */
const COLOURS = {
  dawn: { low: [.53, .47, .52], high: [.68, .63, .69], beam: [.56, .37, .28], soft: .5, pane: [...rgb('#dcc5ca'), .3], water: [...rgb('#dcc5ca'), .35], fire: [...rgb('#ffc9a8'), .6], lamp: 0, table: [.93, .82, .78], sky: ['#8ea2c4', '#dcc5ca', '#ffdcc2'], disc: ['#fff1dc', '#ffcfb0'], air: rgb('#ecd0c8') },
  morning: { low: [.6, .57, .56], high: [.68, .69, .67], beam: [.52, .46, .34], soft: 1, pane: NONE, water: NONE, fire: NONE, lamp: 0, table: [.9, .85, .7], sky: ['#9fbccb', '#d3dccb', '#f8ecc6'], disc: null, air: [.83, .86, .8] },
  afternoon: { low: [.61, .55, .5], high: [.71, .67, .59], beam: [.6, .47, .24], soft: 1, pane: [...rgb('#f7e6b4'), .12], water: [...rgb('#c9d6c6'), .15], fire: NONE, lamp: 0, table: [.95, .85, .62], sky: ['#7fa8c2', '#c9d6c6', '#fbe4ac'], disc: ['#fff6d2', '#ffe2a0'], air: rgb('#e6dcb8') },
  evening: { low: [.42, .34, .43], high: [.54, .45, .55], beam: [.78, .44, .2], soft: .5, pane: [...rgb('#6d74a2'), .35], water: [...rgb('#dba08c'), .4], fire: [...rgb('#ffa354'), .75], lamp: .7, table: [.8, .6, .56], sky: ['#6d74a2', '#dba08c', '#ffd08a'], disc: ['#ffe09a', '#ffa262'], air: rgb('#c99a92') },
  night: { low: [.2, .24, .42], high: [.33, .39, .61], beam: [.34, .4, .56], soft: 1, pane: [.17, .21, .38, 1], water: [.16, .26, .46, 1], fire: NONE, lamp: 1, table: [.1, .14, .28], sky: ['#101c58', '#1c2f7c', '#4a5fae'], disc: ['#f4efd2', '#8196d6'], air: [.1, .14, .28] },
};
/** By its name: all of the above, with where the sun is, whether the lamps are lit, and how much nearer the fog comes. */
export const LIGHT = Object.fromEntries(LIGHTS.map(({ key }) => { const { sun, lamps, haze } = hourOf(key), c = COLOURS[key]; return [key, { key, sun, lamps, haze, ...c, sky: c.sky.map(rgb), disc: c.disc?.map(rgb) ?? null }]; }));
export { LIGHTS };
