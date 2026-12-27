// All the houses whose rooms are drawn from a plan, wherever they are: each place keeps its own.
import * as leatherhead from './leatherhead.mjs';
import * as portman from './portman.mjs';

export const HOUSES = { ...leatherhead.HOUSES, ...portman.HOUSES };
export const eye = id => (id in portman.EYES ? portman : leatherhead).eye(id);
