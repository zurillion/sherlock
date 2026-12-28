// The mason: builds the models that are asked for, one after the other, away from the page, which
// goes on with the game in the meantime. The viewer keeps them until somebody wants to see them.
import { AREAS } from './areas.mjs';
import { pack } from './pack.mjs';

onmessage = ({ data }) => { for (const key of data) { const made = pack(AREAS[key].solids()); postMessage({ key, made }, [made.faces, made.lines.buffer]); } close(); };
