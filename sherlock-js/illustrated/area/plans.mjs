// The areas that have a plan of their own. The game never says how far one is from another, so
// each keeps its own measures and its own origin; the numbers of the places tell them apart.
// Only measures here: what the model shows of an area is in areas.mjs.
import * as aldersgate from './aldersgate.mjs';
import * as baker from './baker.mjs';
import * as camden from './camden.mjs';
import * as kingscross from './kingscross.mjs';
import * as leatherhead from './leatherhead.mjs';
import * as oldmill from './oldmill.mjs';
import * as paddington from './paddington.mjs';
import * as victoria from './victoria.mjs';
import * as parliament from './parliament.mjs';
import * as slater from './slater.mjs';
import * as portman from './portman.mjs';
import * as sidmouth from './sidmouth.mjs';

export const PLANS = { baker, portman, parliament, slater, kingscross, aldersgate, paddington, victoria, camden, sidmouth, leatherhead, oldmill };
const PLACES = Object.fromEntries(Object.entries(PLANS).map(([key, plan]) => [key, plan.places()]));
/** Every place of every plan, and the key of the plan it is in; null for a place that has none yet. */
export const PLACE = Object.assign({}, ...Object.values(PLACES)), areaOf = id => Object.keys(PLACES).find(key => id in PLACES[key]) ?? null;

export const HOUSES = Object.assign({}, ...Object.values(PLANS).map(p => p.HOUSES));
const plan = id => PLANS[areaOf(id)], AT = Object.fromEntries(Object.values(PLANS).flatMap(p => Object.keys(p.HOUSES).map(house => [house, p.place(house)])));
export const eye = id => plan(id).eye(id), foot = id => plan(id).foot(id);
/** From the plan of a house to that of its area; and how high the ground is in the area of a place. */
export const place = house => AT[house], groundAt = (id, x, y) => plan(id).ground(x, y);

/** Why one cannot stand on a point of the open air of an area; null if one can. */
export const barred = (id, p) => { const q = plan(id); return (q.closed ?? q.barred)(p); };
