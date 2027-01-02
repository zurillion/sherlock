// The hours. The game divides the day in five (World.timeClass), and has words for each at the windows
// of the sitting room: the first rays at six, the sun that streams in from seven, the windows that
// illuminate from one in the afternoon, the sunlight that fades at seven, the gas lamp from eight.
// The drawing is the same at every hour: what changes is where the sun stands, the sky, the air and
// what shines. The morning and the night were drawn first, and every colour is written for them, as a
// pair; at the other hours `hue` makes it from the two.
import { GLOOM } from './gloom.mjs';
import { byNight, inFog, mix } from './kit.mjs';

/** `sun`: towards it, x to the east and y to the north; by night it is the moon. `toward`: how far a colour goes from the day to the night,
 * then the tint it takes, and how much. `lamps`: they are lit, and so are the windows. `sky`: from above to the horizon. `clouds`: three
 * colours for them; without, there are stars. `disc`: the sun in the sky, with its glow. `haze`: how much nearer the fog comes. `beam`: the colour the sun gives to what it touches, and how much. */
const HOURS = {
  dawn: { sun: [.985, -.12, .13], toward: .3, tint: ['#efbfb4', .3], lamps: false, sky: ['#8ea2c4', '#dcc5ca', '#ffdcc2'], clouds: ['#ffdccf', '#9a9fbb', '#f2bfb6'], disc: ['#fff1dc', '#ffcfb0'], haze: 1.9, beam: ['#ffb79a', .2] },
  morning: { sun: [.676, -.568, .469], lamps: false, haze: 1 },
  afternoon: { sun: [-.735, -.485, .474], toward: 0, tint: ['#f2b765', .13], lamps: false, sky: ['#7fa8c2', '#c9d6c6', '#fbe4ac'], clouds: ['#fff4d2', '#b4b4aa', '#f8dca4'], disc: ['#fff6d2', '#ffe2a0'], haze: .8, beam: ['#ffcf7c', .1] },
  evening: { sun: [-.985, .02, .13], toward: .34, tint: ['#e59a6c', .3], lamps: true, sky: ['#6d74a2', '#dba08c', '#ffd08a'], clouds: ['#ffbf92', '#8d6f8e', '#ffd49a'], disc: ['#ffe09a', '#ffa262'], haze: 1.25, beam: ['#ff9450', .26] },
  night: { sun: [.676, -.568, .469], lamps: true, haze: 1 },
};
/** The fog of the other night, and the sky that is full of it. */
export const FOG = '#8d8f9c';
// The night as the rules of the original have it: the same colours, but thick fog outside and, in the houses, every light out (gloom.mjs).
HOURS.gloom = { ...HOURS.night, as: 'night', gloom: true, sky: ['#5d6078', '#7c7f90', FOG], clouds: ['#8a8c9a', '#6d7084', '#7f8292'] };
// The same fog, in the few places out of doors that for the rules are never dark: a station, the yard of the police. There the lamps are strong, or near enough.
HOURS.fog = { ...HOURS.gloom, lit: true };
export const LIGHTS = [['dawn', 'Alba'], ['morning', 'Mattina'], ['afternoon', 'Pomeriggio'], ['evening', 'Sera'], ['night', 'Notte']].map(([key, name]) => ({ key, name }));

/** An hour as it is written above: the models take their sun from here (../area/lights.mjs). */
export const hourOf = key => HOURS[key];

/** The hour of the picture that is being drawn, and its sun: whoever imports them reads them as they are now. */
export let NOW = { key: 'morning', ...HOURS.morning }, SUN = NOW.sun;
/** Draws at an hour. `draw` is given the one of the two first pictures it starts from: with the lamps lit, or not. */
export function within(key, draw) { const old = NOW; NOW = { ...HOURS[key], key: HOURS[key].as ?? key }; SUN = NOW.sun; try { return byNight(NOW.gloom ? GLOOM : null, () => outdoors(() => draw(NOW.lamps ? 'night' : 'morning'))); } finally { NOW = old; SUN = old.sun; } }
/** The colour, now, of what is `day` in the morning and `night` by night: for whatever is lit by the sky. */
export function hue(day, night) { const { key, toward, tint } = NOW; return NOW.gloom ? mix(mix(day, night, .5), FOG, .45) : key === 'morning' ? day : key === 'night' ? night : mix(mix(day, night, toward), ...tint); }
/** The same colour on something the sun reaches: `facing` is how squarely, from nothing to 1. */
export const sunlit = (c, facing) => NOW.beam && facing > 0 ? mix(c, NOW.beam[0], NOW.beam[1] * facing) : c;
/** How much of what is so many metres away is lost in the fog of the night without lamps: nothing in every other light. */
const fogged = d => .97 * (1 - Math.exp(-Math.max(0, d - 2) / 9)), MIST = { into: FOG, of: fogged };
/** Draws what is out of doors, or in a house: there the fog does not come. */
export const outdoors = draw => inFog(NOW.gloom ? MIST : null, draw), indoors = draw => inFog(null, draw);
/** One of five, for what no rule can make. */
export const at = hours => hours[NOW.key] ?? (NOW.lamps ? hours.night : hours.morning);
/** The sky from above to the horizon: where the three colours stand, and what they are in the morning and by night. */
export const heavens = (stops, day, night) => stops.map((t, i) => [t, (NOW.sky ?? (NOW.lamps ? night : day))[i]]);
/** The same for a sky that has stops of its own in the morning and by night. */
export const air = (day, night, stops = [0, .6, .85]) => NOW.sky ? NOW.sky.map((c, i) => [stops[i], c]) : NOW.lamps ? night : day;
/** The sun in the measures of something that is turned from the compass. */
export const turned = turn => { const a = -turn * Math.PI / 180, [x, y, z] = SUN; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]; };
/** The glass of a great roof seen from under it: in the middle, and lower down at the sides. */
export const roofGlass = () => ({ dawn: ['#f2d6cc', '#b9a3b0'], morning: ['#f6ecc8', '#cdbd90'], afternoon: ['#ffeab2', '#dcbc7c'], evening: ['#fbc79c', '#b08090'], night: ['#141d4a', '#141d4a'] })[NOW.key];
/** What the sky puts on a pane without a lamp behind it. By night, nothing. */
export const skyGlass = morning => ({ dawn: '#f3cdbe', morning, afternoon: '#f7e6b4', evening: '#f2a878' })[NOW.key];
/** How far a shadow goes, for each metre of height. */
export const stretch = () => +(Math.hypot(SUN[0], SUN[1]) / SUN[2]).toFixed(2);
