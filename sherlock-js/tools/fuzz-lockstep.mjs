// Random commands in random situations, on both engines side by side
// (tools/lockstep.mjs). Commands are drawn from every action of the game and
// from what is present, elsewhere or absent, so that each world state meets
// requests nobody wrote down. Stops a game at its first difference.
//   node tools/fuzz-lockstep.mjs --games 0-19 [--turns 60] [--odd 0] [--orders 0] [--after commands.txt] [--out file.json]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Lockstep, commandsOf, data } from './lockstep.mjs';

// Choices of the test itself: its own generator, never the game's.
export function chooser(seed) {
  let x = (Math.imul(seed + 1, 0x9E3779B1) ^ 0x1D872B41) >>> 0 || 1;
  const next = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x; };
  const below = n => next() % n;
  return { below, chance: percent => below(100) < percent, pick: list => list[below(list.length)] };
}
const DIRECTIONS = ['NORTH', 'SOUTH', 'EAST', 'WEST', 'NORTHEAST', 'NORTHWEST', 'SOUTHEAST', 'SOUTHWEST', 'UP', 'DOWN'];
const PLACES = ['KINGS CROSS STATION', 'VICTORIA STATION', 'PADDINGTON STATION', 'PARLIAMENT STREET', 'BAKER STREET', 'BUCKINGHAM PALACE ROAD', 'OLD MILL ROAD', 'PORTMAN STREET', 'SLATER STREET', 'SCOTLAND YARD', 'THE MAIN HALL', 'THE LIBRARY', 'THE KITCHEN'];
const STATEMENTS = ['KILLED', 'HAS', 'IS', 'HATED', 'VISITED', 'BLACKMAILED', 'OWNS', 'MADE', 'HID', 'EXAMINED', 'IS IN', 'HAD'];
// The name a player would type: qualifiers and noun of the record, no article.
const nameOf = (world, id, r) => { const e = world.entities[id], words = world.name(id, { indefinite: true, proper: false }).replace(/^(the|a|an|some) /, '').toUpperCase().split(' '); return e.id === 0 ? 'ME' : r.chance(30) ? words.at(-1) : words.join(' '); };

export function randomCommand(world, r, { spoken = 22 } = {}) {
  const here = world.entities.filter(e => e.id && world.perceived(e.id)).map(e => e.id), held = world.entities.filter(e => e.parent === world.player).map(e => e.id);
  const people = here.filter(id => world.entities[id].person), doors = here.filter(id => !world.entities[id].person && world.entities[id].rooms.length > 1);
  const some = list => list.length ? r.pick(list) : r.below(110);
  const any = () => r.chance(75) ? some(here) : r.chance(50) ? some(held) : r.below(110);
  const thing = () => { const roll = r.below(100); return roll < 4 ? 'IT' : roll < 6 ? 'ALL' : roll < 8 ? 'EVERYTHING EXCEPT THE ' + nameOf(world, any(), r) : roll < 12 ? `THE ${nameOf(world, any(), r)} AND THE ${nameOf(world, any(), r)}` : (r.chance(60) ? 'THE ' : '') + nameOf(world, any(), r); };
  const person = () => r.chance(6) ? r.pick(['HIM', 'HER']) : nameOf(world, r.chance(85) ? some(people) : r.below(110), r);
  const door = () => (r.chance(70) ? 'THE ' : '') + nameOf(world, some(doors), r);
  const exits = world.rooms[world.roomOf()].exits.map(e => DIRECTIONS[e.direction_id - 1]);
  const move = () => { const d = exits.length && r.chance(85) ? r.pick(exits) : r.pick(DIRECTIONS); return r.pick(['', '', 'GO ', 'QUICKLY GO ']) + d; };
  const simple = () => {
    const kind = r.below(100);
    if (kind < 26) return move();
    if (kind < 32) return `${r.pick(['OPEN', 'CLOSE', 'UNLOCK', 'LOCK'])} ${door()}`;
    if (kind < 35) return `${r.pick(['GO THROUGH', 'LOOK THROUGH', 'GO INTO'])} ${door()}`;
    if (kind < 47) return `${r.pick(['EXAMINE', 'EXAMINE', 'LOOK AT', 'CAREFULLY EXAMINE', 'READ', 'COUNT', 'CLOSELY EXAMINE'])} ${thing()}`;
    if (kind < 57) return `${r.pick(['TAKE', 'GET', 'PUT ON', 'DROP', 'CARRY', 'WEAR', 'TAKE OFF', 'OPEN', 'CLOSE', 'LOCK'])} ${thing()}`;
    if (kind < 64) return `${r.pick(['PUT', 'PUT', 'DROP'])} ${thing()} ${r.pick(['IN', 'IN', 'ON'])} ${thing()}`;
    if (kind < 68) return `TAKE ${thing()} ${r.pick(['FROM', 'OUT OF'])} ${thing()}`;
    if (kind < 73) return `GIVE ${thing()} TO ${person()}`;
    if (kind < 76) return `${r.pick(['SIT IN', 'SIT ON', 'CLIMB INTO', 'GET INTO', 'GET OUT OF', 'CLIMB OUT OF', 'ENTER', 'BREAK', 'LIGHT', 'BURN'])} ${thing()}`;
    if (kind < 79) return `${r.pick(['FOLLOW', 'HAIL', 'KILL', 'TALK TO'])} ${person()}`;
    if (kind < 81) return `PAY ${r.pick(['6D', '10D', '2/-', '4/6'])} TO ${person()}`;
    if (kind < 84) return `GO TO ${r.pick(PLACES)}`;
    if (kind < 87) return r.pick(['LOOK', 'INVENTORY', 'HELLO', 'WAIT HERE', 'FURIOUSLY GO NORTH', 'QUIETLY LOOK']);
    if (kind < 93) return 'WAIT';
    // Most waits stop within four hours, some reach any time of the day.
    const at = (r.chance(85) ? world.minutes + 5 + r.below(240) : r.below(1440)) % 1440, hour = Math.floor(at / 60);
    return `WAIT UNTIL ${hour % 12 || 12}:${String(at % 60).padStart(2, '0')}${hour < 12 ? 'AM' : 'PM'}`;
  };
  const quote = () => {
    const kind = r.below(100), who = nameOf(world, r.chance(80) ? some(people) : r.below(110), r), name = () => nameOf(world, r.chance(30) ? any() : r.below(110), r);
    const words = kind < 10 ? 'HELLO' : kind < 30 ? `TELL ME ABOUT ${name()}` : kind < 35 ? `TELL ${person()} ABOUT ${name()}` : kind < 65 ? `${name()} ${r.pick(STATEMENTS)} ${name()}` : kind < 72 ? r.pick(['FOLLOW ME', 'COME WITH ME', 'WAIT HERE', 'LOOK', 'INVENTORY']) : simple();
    return r.chance(70) ? `SAY TO ${who} "${words}"` : `SAY "${words}" TO ${who}`;
  };
  // The bridge types at most 70 characters.
  for (;;) {
    const roll = r.below(100), command = roll < spoken ? quote() : roll < spoken + 5 ? `${simple()} ${r.pick(['AND', 'THEN'])} ${simple()}` : simple();
    if (command.length <= 70) return command;
  }
}

// Words of the game's own dictionary in no particular order, for the parser.
// Session controls are left out: they stop the pair or ask for a file.
const CONTROLS = ['quit', 'save', 'load', 'pause', 'print', 'noprint'];
const WORDS = {}; for (const w of data.dictionary) if (w.stem && /^[a-z]+$/.test(w.stem) && !CONTROLS.includes(w.stem)) (WORDS[w.type] ??= []).push(w.stem.toUpperCase());
export function oddCommand(world, r) {
  const here = world.entities.filter(e => e.id && world.perceived(e.id)).map(e => e.id), near = () => nameOf(world, r.pick(here.length ? here : [3]), r);
  const part = () => { const k = r.below(100); return k < 22 ? r.pick(WORDS[48]) : k < 44 ? near() : k < 55 ? r.pick(WORDS[112]) : k < 63 ? 'AND' : k < 74 ? r.pick(WORDS[144]) : k < 79 ? r.pick(['.', 'THEN', ',']) : k < 83 ? r.pick(WORDS[0]) : k < 87 ? r.pick(WORDS[32]) : k < 90 ? r.pick(WORDS[80]) : k < 93 ? r.pick(WORDS[96]) : k < 97 ? r.pick(WORDS[128]) : r.pick(WORDS[224]); };
  const salad = () => Array.from({ length: 1 + r.below(6) }, part).join(' ');
  for (;;) { const command = r.chance(25) ? `SAY TO WATSON "${salad()}"${r.chance(15) ? ' ' + salad() : ''}` : salad(); if (command.length <= 70) return command; }
}

// Orders to whoever is there, thick enough to leave several waiting at once:
// refusals, orders of more than one sentence, ALL, orders left halfway.
const ORDERS = [...DIRECTIONS.slice(0, 4), 'NE', 'UP', 'GO NORTH', 'N AND S', 'W. E', 'ENTER THE HOUSE', 'GO THROUGH DOOR', 'OPEN DOOR', 'CLOSE DOOR', 'OPEN DOOR THEN GO THROUGH IT', 'FOLLOW ME', 'FOLLOW ME AND WAIT', 'FOLLOW WATSON', 'WAIT', 'WAIT UNTIL 11AM', 'CLIMB OUT', 'CLIMB OUT AND WEST', 'CLIMB INTO SOFA', 'SIT ON SOFA', 'CLIMB INTO TRAIN', 'CLIMB INTO CAB', 'HAIL CAB', 'GO TO VICTORIA STATION', 'GO TO BAKER STREET AND WAIT', 'GET ALL', 'GET ALL AND WAIT', 'DROP ALL', 'DROP ALL THEN GET ALL', 'GIVE ME ALL', 'GIVE ALL TO WATSON', 'GET MONEY AND WAIT', 'GIVE MONEY TO ME', 'PAY 6D TO ME', 'LOOK', 'INVENTORY', 'HELLO', 'EXAMINE WATSON', 'EXAMINE ALL', 'SAY TO ME HELLO', 'KILL WATSON', 'TAKE ALL EXCEPT MONEY AND WAIT'];
export function orderCommand(world, r) {
  const people = world.entities.filter(e => e.person && e.id !== world.player && world.perceived(e.id)).map(e => e.id);
  return people.length && r.chance(65) ? `SAY TO ${r.chance(8) ? 'ME' : world.name(r.pick(people)).toUpperCase()} "${r.pick(ORDERS)}"` : randomCommand(world, r, { spoken: 50 });
}

// One game: `lead` commands of a known route, then `turns` random ones.
export function playGame(id, { turns = 60, odd = 0, orders = 0, after = [], whole = false, from = 0 } = {}) {
  const r = chooser(id), pair = new Lockstep(id & 255), row = { id, commands: 0, found: pair.opening }; let command = null;
  // Start anywhere along the route (or anywhere past `from`), then wander from there.
  const lead = whole ? after.length : after.length ? from + r.below(after.length - from) : 0;
  for (let i = 0; i < lead && !pair.ended && !row.found; i++) row.found = pair.play(command = after[i]);
  for (let i = 0; i < turns && !pair.ended && !row.found; i++) row.found = pair.play(command = odd && r.chance(odd) ? oddCommand(pair.rebuilt.world, r) : orders && r.chance(orders) ? orderCommand(pair.rebuilt.world, r) : randomCommand(pair.rebuilt.world, r));
  row.commands = pair.commands.length; row.lead = lead; row.clock = pair.rebuilt.world.clock().label; row.room = pair.original.room; row.ended = Boolean(pair.ended); if (pair.declared) row.declared = pair.declared; if (pair.outside.length) row.outside = pair.outside.length; if (pair.wrapped) row.wrapped = pair.wrapped;
  row.texts = [...pair.seen.texts].sort(); row.actions = [...pair.seen.actions].sort();
  if (row.found) { row.command = command; row.history = pair.commands; }
  return row;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = name => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1]; };
  const [from, to = from] = (arg('games') ?? '0').split('-').map(Number), turns = Number(arg('turns') ?? 60), odd = Number(arg('odd') ?? 0), orders = Number(arg('orders') ?? 0), after = arg('after') ? commandsOf(arg('after')) : [], report = [];
  for (let id = from; id <= to; id++) {
    const row = playGame(id, { turns, odd, orders, after }); report.push(row);
    console.log(id, row.commands, row.clock, row.found ? `${JSON.stringify(row.command)} ${JSON.stringify(row.found).slice(0, 700)}` : 'same');
  }
  if (arg('out')) writeFileSync(arg('out'), JSON.stringify(report));
}
