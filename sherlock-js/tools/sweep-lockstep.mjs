// A systematic round, where random commands seldom ask the right question: every
// room and the words of its description, every object, every person and every
// subject. Holmes is put on the spot in both worlds (Lockstep.place), so these
// situations are constructed; the comparison is the usual one, on everything.
// node tools/sweep-lockstep.mjs --what rooms|objects|held|pairs|people|beside|theories --part 0..5 [--after FILE --lead N --seed S] [--first COMMAND]
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Lockstep, commandsOf, data } from './lockstep.mjs';
import { chooser } from './fuzz-lockstep.mjs';

const upper = s => s.replace(/^(the|a|an|some) /i, '').toUpperCase();
const fits = c => c.length <= 70;
const FORMS = [y => `EXAMINE ${y}`, y => `CAREFULLY EXAMINE ${y}`, y => `READ ${y}`, y => `OPEN ${y}`, y => `EXAMINE ${y}`, y => `LOOK THROUGH ${y}`, y => `COUNT ${y}`, y => `TAKE ${y}`, y => `EXAMINE ${y}`, y => `PUT ON ${y}`, y => `DROP ${y}`, y => `CLOSE ${y}`];

// [room to stand in, commands to give there]; the room is looked up when its turn comes.
export function plan(what, name) {
  if (what === 'rooms') return data.rooms.filter(r => r.id).map(r => ({ room: () => r.id, words: true, commands: ['LOOK'] }));
  const beside = id => world => { let e = world.entities[id]; while (e.parent !== null) e = world.entities[e.parent]; return e.rooms[0]; };
  if (what === 'objects') return data.entities.filter(e => e.id && !e.person).map(e => ({ room: beside(e.id), commands: FORMS.map(f => f(name(e.id))) }));
  // Letters and tools are locked away for most of the story: put into his hands.
  if (what === 'held') return data.entities.filter(e => e.id && !e.person && e.rooms.length === 1 && e.size < 64).map(e => ({ room: () => 8, hold: e.id, commands: ['INVENTORY', ...FORMS.map(f => f(name(e.id)))] }));
  // Two names in one sentence, by Holmes and by Watson's hand.
  if (what === 'pairs') return data.entities.filter(e => e.id && !e.person && e.rooms.length === 1 && e.size < 64).map(e => { const x = name(e.id); return { room: () => 8, hold: e.id, company: 3, commands: ['LAMP', 'YOUR ARMCHAIR', 'CHRONICLE'].flatMap(y => [`PUT ${x} IN ${y}`, `TAKE ${x} OUT OF ${y}`, `PUT ${x} ON ${y}`, `TAKE ${x} FROM ${y}`, `DROP ${x} IN ${y}`, `SAY TO WATSON "TAKE ${x} OUT OF ${y}"`, `SAY TO WATSON "PUT ${x} IN ${y}"`, `GET ${x}`, `GIVE ${x} TO WATSON`, `TAKE ${x} FROM WATSON`, `GIVE ${x} TO WATSON`, 'SAY TO WATSON "GIVE ALL TO ME"']) }; });
  return data.entities.filter(e => e.id && e.person).flatMap(e => [
    { room: beside(e.id), commands: ['HELLO', `SAY TO ${name(e.id)} "HELLO"`, `EXAMINE ${name(e.id)}`, `SAY TO ${name(e.id)} "FOLLOW ME"`] },
    ...data.entities.filter(t => t.id !== e.id).map(t => ({ room: beside(e.id), commands: [`SAY TO ${name(e.id)} "TELL ME ABOUT ${t.id ? name(t.id) : 'ME'}"`] }))]);
}

// Holmes at somebody's side for as long as the story lasts, wherever they go:
// into the vehicle too, but not into room 0, which is nowhere.
export function beside(id, { seed = 0, after = [], turns = 1500 } = {}) {
  const pair = new Lockstep(seed), { world } = pair.rebuilt; for (const c of after) { const d = pair.play(c); if (d || pair.ended) throw Error(`the way there: ${c} ${JSON.stringify(d)}`); }
  const speech = `SAY TO ${upper(world.name(id, { indefinite: true, proper: false }))} "HELLO"`, found = []; let commands = 0;
  while (commands < turns && !pair.ended && !found.length) {
    const other = world.entity(id), me = world.entity(world.player), [room] = other.rooms;
    if (room && (room !== world.roomOf() || other.parent !== me.parent)) pair.place(room, world.player, other.parent);
    const command = ++commands % 6 ? 'WAIT' : speech, d = pair.play(command); if (d) found.push({ room: world.roomOf(), command, d });
  }
  return { what: 'beside', person: id, seed, clock: world.clock().label, commands, found, ended: Boolean(pair.ended), declared: pair.declared ? { [pair.declared]: 1 } : {}, outside: pair.outside.length, texts: [...pair.seen.texts].sort(), actions: [...pair.seen.actions].sort() };
}

// Lestrade hears every theory of the story, one or two at a time, with any part
// of the proofs in hand: each thing in them seen, examined, or neither.
export const THEORIES = ['MAJOR IS INNOCENT', 'MRS BROWN KILLED HERSELF', 'MRS JONES KILLED TRICIA', 'BASIL HAS PLANS', 'SALE LOCATION IS OLD MILL ROAD', 'TRICIA KILLED MRS BROWN', 'TRICIA KILLED MRS JONES', 'BASIL KILLED MRS BROWN', 'BASIL KILLED MRS JONES', 'TRICIA HAD PLANS', 'TRICIA BLACKMAILED MRS BROWN', 'MAJOR HAS PLANS'];
export function theories(id, { turns = 14 } = {}) {
  const pair = new Lockstep(id & 255), r = chooser(id), { world } = pair.rebuilt, found = [], proofs = [...new Set(world.npcs.facts.flatMap(f => f.terms.map(t => t & 255)))].filter(e => e && e < world.entities.length), share = r.pick([0, 50, 100]);
  for (const e of proofs) if (r.chance(share)) pair.know(e, r.pick([64, 128, 192, 192]));
  let commands = 0;
  while (commands < turns && !pair.ended && !found.length) {
    if (world.roomOf(2) !== world.roomOf()) pair.place(world.roomOf(), 2);
    const said = r.chance(30) ? `${r.pick(THEORIES)} AND ${r.pick(THEORIES)}` : r.pick(THEORIES), command = `SAY TO LESTRADE "${fits(said + ' '.repeat(18)) ? said : r.pick(THEORIES)}"`; commands++;
    const d = pair.play(command); if (d) found.push({ room: world.roomOf(), command, d });
  }
  return { what: 'theories', id, share, commands, found, ended: Boolean(pair.ended), declared: pair.declared ? { [pair.declared]: 1 } : {}, outside: pair.outside.length, texts: [...pair.seen.texts].sort(), actions: [...pair.seen.actions].sort() };
}

export function sweep(what, { seed = 0, part = 0, parts = 1, after = [], first = [] } = {}) {
  const start = () => { const pair = new Lockstep(seed); for (const c of [...after, ...first]) { const d = pair.play(c); if (d || pair.ended) throw Error(`the way there: ${c} ${JSON.stringify(d)}`); } return pair; };
  let pair = start(); const texts = new Set(), actions = new Set(), found = [], declared = {}, name = id => upper(pair.rebuilt.world.name(id, { indefinite: true, proper: false }));
  let commands = 0, restarts = 0, outside = 0;
  const gather = () => { for (const t of pair.seen.texts) texts.add(t); for (const a of pair.seen.actions) actions.add(a); outside += pair.outside.length; };
  const steps = plan(what, name).filter((_, i) => i % parts === part);
  for (const step of steps) {
    let list = step.commands;
    for (let i = 0; i < list.length; i++) {
      if (!fits(list[i])) continue;
      if (pair.ended || pair.spoiled) { gather(); pair = start(); restarts++; }
      const room = step.room(pair.rebuilt.world); if (!room) break;
      if (pair.rebuilt.world.roomOf() !== room || pair.rebuilt.world.entities[pair.rebuilt.world.player].parent !== null) pair.place(room);
      if (step.company && pair.rebuilt.world.roomOf(step.company) !== room) pair.place(room, step.company);
      if (step.hold && (step.company ? !i : i < 9)) { pair.place(room, step.hold, pair.rebuilt.world.player); if (step.company) pair.reveal(step.hold); }
      const d = pair.play(list[i]); commands++;
      if (d) { pair.spoiled = true; found.push({ room, command: list[i], d }); }
      if (pair.declared) declared[pair.declared] = (declared[pair.declared] ?? 0) + 1;
      if (step.hold && i === list.length - 1 && !pair.ended) pair.place(1, step.hold);
      if (step.words && i === 0 && !d) list = [...list, ...[...new Set((pair.last.rebuilt.map(m => m.text).join(' ').match(/[A-Za-z]{3,}/g) ?? []).map(t => t.toUpperCase()))].flatMap(t => [`EXAMINE ${t}`, `LOOK AT THE ${t}`])];
    }
  }
  gather();
  return { what, seed, part, clock: pair.rebuilt.world.clock().label, commands, restarts, found, declared, outside, texts: [...texts].sort(), actions: [...actions].sort() };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = name => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1]; };
  const after = arg('after') ? commandsOf(arg('after')).slice(0, Number(arg('lead') ?? Infinity)) : [];
  if (arg('what') === 'theories') {
    const rows = []; for (let id = Number(arg('part') ?? 0); id < Number(arg('games') ?? 120); id += Number(arg('parts') ?? 6)) rows.push(theories(id));
    for (const r of rows) for (const f of r.found) console.log(r.id, JSON.stringify(f).slice(0, 700));
    console.log('theories', rows.length, 'games', rows.reduce((n, r) => n + r.commands, 0), 'commands', rows.filter(r => r.found.length).length, 'differ', rows.filter(r => Object.keys(r.declared).length).length, 'declared');
    if (arg('out')) writeFileSync(arg('out'), JSON.stringify(rows)); process.exit(0);
  }
  if (arg('what') === 'beside') {
    const people = data.entities.filter(e => e.id && e.person).map(e => e.id).filter((_, i) => i % Number(arg('parts') ?? 6) === Number(arg('part') ?? 0));
    const rows = people.map(id => beside(id, { seed: Number(arg('seed') ?? 0), after }));
    for (const r of rows) console.log(r.person, 'seed', r.seed, r.commands, 'commands', r.clock, r.ended ? 'ended' : '', JSON.stringify(r.declared), r.found.length ? 'DIFFERS ' + JSON.stringify(r.found[0]).slice(0, 700) : 'same');
    if (arg('out')) writeFileSync(arg('out'), JSON.stringify(rows)); process.exit(0);
  }
  const row = sweep(arg('what') ?? 'rooms', { seed: Number(arg('seed') ?? 0), part: Number(arg('part') ?? 0), parts: Number(arg('parts') ?? 6), after, first: arg('first') ? [arg('first')] : [] });
  for (const f of row.found) console.log(f.room, JSON.stringify(f.command), JSON.stringify(f.d).slice(0, 500));
  console.log(row.what, 'part', row.part, row.commands, 'commands', row.restarts, 'restarts', row.found.length, 'differ', JSON.stringify(row.declared), row.clock);
  if (arg('out')) writeFileSync(arg('out'), JSON.stringify(row));
}
