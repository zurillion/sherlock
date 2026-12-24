// The texts and rules that neither the known routes nor chance ever reach, each
// in the situation that calls for it. Holmes, the people and what he knows are
// put in place in both worlds (Lockstep.place and know): constructed situations.
//   node tools/rare-lockstep.mjs [NAME]
import { fileURLToPath } from 'node:url';
import { Lockstep, commandsOf } from './lockstep.mjs';

const ROUTE = commandsOf(new URL('../results/victory-route/victoria-full-route.txt', import.meta.url));
const HOLMES = 0, LESTRADE = 2, STRAKER = 4;
class Found extends Error { constructor(at) { super('differs'); this.at = at; } }
const start = (seed, lead) => {
  const pair = new Lockstep(seed), { world } = pair.rebuilt;
  const go = command => { const d = pair.ended ? { ended: command } : pair.play(command); if (d) throw new Found({ command, d }); };
  const beside = id => { const e = world.entity(id); if (e.rooms[0] && (e.rooms[0] !== world.roomOf() || e.parent !== world.entity(HOLMES).parent)) pair.place(e.rooms[0], HOLMES, e.parent); };
  const until = (text, step, most = 900) => { for (let n = 0; n < most && !pair.ended && !pair.seen.texts.has(text); n++) step(n); };
  for (const command of ROUTE.slice(0, lead)) go(command);
  return { pair, world, go, beside, until };
};
const proofs = (pair, world) => { for (const id of new Set(world.npcs.facts.flatMap(f => f.terms.map(t => t & 255)))) if (id < world.entities.length) pair.know(id, 192); };

export const RARE = {
  'Lestrade introduces Holmes to the chief constable': { texts: ['7224'], play() { const s = start(0, 0); s.pair.place(8, LESTRADE); s.pair.place(8, STRAKER); s.go('WAIT'); s.go('WAIT'); return s; } },
  'The cabbie wants a passenger before an address': { texts: ['6B9E'], play() { const s = start(3, ROUTE.indexOf('CLIMB INTO CAB')); s.go('SAY TO CABBIE "TAKE ME TO KINGS CROSS ROAD"'); s.go('WAIT'); s.go('WAIT'); return s; } },
  'Lestrade cannot accept a theory': { texts: ['72E1', '72D6'], play() {
    const s = start(4, 0); proofs(s.pair, s.world); s.pair.place(8, LESTRADE); s.go('WAIT');
    for (const said of ['TRICIA KILLED MRS BROWN', 'TRICIA KILLED MRS BROWN AND BASIL KILLED MRS JONES']) { if (s.world.roomOf(LESTRADE) !== 8) s.pair.place(8, LESTRADE); s.go(`SAY TO LESTRADE "${said}"`); }
    s.go('WAIT'); return s; } },
  'A messenger calls on Basil': { texts: ['75E8'], play() { const s = start(3, 150); s.until('75E8', () => { if (s.world.roomOf() !== 32) s.pair.place(32); s.go('WAIT'); }); return s; } },
  'Baker Street at sunrise and at sunset': { texts: ['7D05', '7D3B'], play() {
    const s = start(3, 150); for (const text of ['7D05', '7D3B']) s.until(text, n => { if (s.world.roomOf() !== 8 || s.world.entity(HOLMES).parent !== null) s.pair.place(8); s.go(n % 2 ? 'LOOK' : 'WAIT'); }); return s; } },
  'Lestrade asks where the sale is': { texts: ['70C0'], play() {
    const s = start(3, 150); proofs(s.pair, s.world);
    for (const [said, address] of [['MRS BROWN KILLED HERSELF', 0x9973], ['MRS JONES KILLED TRICIA', 0x9981], ['BASIL HAS PLANS', 0x9997]]) {
      const accepted = () => s.world.npcs.facts.find(f => f.start === address).flags & 2;
      for (let n = 0; n < 200 && !s.pair.ended && !accepted(); n++) { if (!s.world.entity(LESTRADE).rooms[0]) { s.go('WAIT'); continue; } s.beside(LESTRADE); s.go(`SAY TO LESTRADE "${said}"`); }
    }
    s.until('70C0', n => { if (n % 6 < 3) s.pair.place(8); else s.beside(LESTRADE); s.go('WAIT'); }); return s; } },
  // 64 less the load, in eight bits: with a load of 65 nothing is too heavy.
  'A train in the pocket': { texts: [], play() {
    const s = start(0, 0), trains = [38, 39, 40, 41, 42]; s.pair.place(9, 27); for (const id of [14, 67, 26]) s.pair.place(8, id, HOLMES); s.go('WAIT UNTIL 9:35AM');
    const taken = () => s.world.entities.some(e => trains.includes(e.id) && e.parent === HOLMES);
    for (let n = 0; n < 60 && !taken(); n++) { const train = trains.map(id => s.world.entity(id)).find(e => e.attributes & 128 && e.parent === null && e.rooms[0] > 4); if (train && s.world.roomOf() !== train.rooms[0]) s.pair.place(train.rooms[0]); s.go('TAKE STEAM TRAIN'); }
    if (!taken()) throw Error('no train was taken');
    for (const command of ['INVENTORY', 'WAIT', 'LOOK', 'WAIT', 'WAIT', 'WAIT', 'INVENTORY', 'DROP STEAM TRAIN', 'LOOK', 'TAKE STEAM TRAIN', 'E', 'W', 'WAIT']) s.go(command); return s; } },
  'A search for the closing mark that ends on the screen': { texts: [], play() { const s = start(238, 0); s.go('SAY TO SOLID DOOR "SIDE DOOR IS BED"'); s.go('SAY TO WATSON "WATSON TALK" ALL AND'); if (!s.pair.outside.length) throw Error('the search stayed in the line'); s.go('WAIT'); return s; } },
};

export function playRare(name) {
  const { texts, play } = RARE[name]; let state = null, found = null;
  try { state = play(); } catch (error) { if (!(error instanceof Found)) throw error; found = error.at; }
  const pair = state?.pair;
  return { name, commands: pair?.commands.length ?? 0, clock: state?.world.clock().label, found, missing: found ? [] : texts.filter(t => !pair.seen.texts.has(t)), ended: Boolean(pair?.ended), outside: pair?.outside.length ?? 0, texts: pair ? [...pair.seen.texts].sort() : [], actions: pair ? [...pair.seen.actions].sort() : [], ...(pair?.declared ? { declared: pair.declared } : {}) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(RARE)) {
  const row = playRare(name); console.log(name, '·', row.commands, 'commands', row.clock ?? '', row.found ? 'DIFFERS ' + JSON.stringify(row.found).slice(0, 800) : row.missing.length ? 'NOT REACHED ' + row.missing : 'same');
}
