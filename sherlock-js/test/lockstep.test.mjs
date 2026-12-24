// The original program and the rebuilt engine side by side, on the same random
// bytes: text, draws, world, facts, records and failure count must agree after
// every command (tools/lockstep.mjs says what is compared and what is not).
import test from 'node:test';
import assert from 'node:assert/strict';
import { Lockstep, commandsOf } from '../tools/lockstep.mjs';
import { chooser, randomCommand, oddCommand, playGame } from '../tools/fuzz-lockstep.mjs';
import { sweep, beside, theories } from '../tools/sweep-lockstep.mjs';
import { RARE, playRare } from '../tools/rare-lockstep.mjs';

const STREET = ['OPEN YOUR DOOR', 'W', 'D', 'OPEN DOOR', 'S'];
function same(commands, seed = 1, pair = new Lockstep(seed)) {
  assert.equal(pair.opening, null);
  for (const command of commands) assert.deepEqual([command, pair.play(command)], [command, null]);
  return pair;
}
const said = pair => pair.last.original.map(m => m.text).join('\n');

// One line per rule of the original that the comparison brought to light.
const CASES = {
  'lists, exceptions and pronouns': ['LOOK', 'TAKE ALL', 'TAKE EVERYTHING EXCEPT THE CHRONICLE', 'DROP IT', 'EXAMINE THE CHRONICLE AND THE LAMP', 'TAKE THEM', 'DROP ALL EXCEPT IT', 'INVENTORY'],
  'names in question': ['OPEN DOOR', 'EXAMINE ROOM', 'EXAMINE THE OLD BOOK', 'TAKE', 'WATSON', 'PUT IT', 'EXAMINE ME', 'EXAMINE WATSON', 'COUNT THE CHRONICLE', 'EXAMINE CABBIE'],
  'sentences that start with a full stop': ['. LOOK', 'LOOK. . WAIT', 'AND', 'AND LOOK', 'THEN WAIT', 'LOOK AND', 'LOOK AND THEN WAIT'],
  'verbs and names left out': ['TAKE CHRONICLE AND LAMP. DROP', 'GO W AND OPEN DOOR', 'OPEN DOOR AND W', 'SIT AND WAIT', 'PUT CHRONICLE AND IN', 'EXAMINE EXCEPT LAMP', 'BECAUSE LOOK', 'THAT CHRONICLE'],
  'orders to oneself': ['SAY TO ME "LOOK"', 'SAY TO ME "TAKE CHRONICLE. EXAMINE IT"', 'WAIT', 'SAY TO ME "GO NOWHERE"', 'SAY TO ME "E"', 'INVENTORY'],
  'requests to Watson': ['SAY TO WATSON "TAKE CHRONICLE"', 'WAIT', 'SAY TO WATSON "GIVE CHRONICLE TO ME AND LOOK"', 'WAIT', 'SAY TO WATSON "TAKE ALL EXCEPT CHRONICLE"', 'WAIT', 'WAIT', 'SAY TO WATSON "FOLLOW ME"', 'OPEN YOUR DOOR', 'W', 'SAY TO WATSON "TELL ME ABOUT WATSON"', 'WAIT'],
  'quotations': ['SAY "HELLO" TO WATSON', 'SAY "HELLO', 'LOOK "HELLO"', 'EXAMINE 6D', 'WAIT. LOOK "HELLO"', 'SAY TO WATSON ""', 'SAY TO WATSON "HELLO" "LOOK"', 'WAIT'],
  'giving, paying and entering': ['GIVE CHRONICLE TO WATSON', 'TAKE CHRONICLE', 'GIVE WATSON TO CHRONICLE', 'GIVE CHRONICLE TO WATSON', 'PAY £1 TO WATSON', 'PAY 6D TO ME', 'ENTER ALL', 'ENTER WATSON', 'SIT ON WATSON', 'KILL WATSON'],
  'the last person addressed, when ALL repeats the talk': ['SAY TO SOLID DOOR "SIDE DOOR IS BED"', 'SAY TO WATSON "WATSON TALK" ALL AND', 'WAIT'],
  'refused directions': ['N', 'GO UP', 'RUN SOUTHEAST', 'E', 'GO THROUGH YOUR DOOR', 'LOOK THROUGH YOUR DOOR', 'CLIMB THROUGH CHRONICLE', 'GO TO BAKER STREET', 'FOLLOW LAMP'],
  'several orders waiting at once': ['SAY TO WATSON "GET MONEY AND WAIT"', 'SAY TO WATSON "N AND S"', 'SAY TO WATSON "DROP ALL"', 'SAY TO WATSON "W. E"', 'WAIT', 'SAY TO WATSON "FOLLOW ME AND WAIT"', 'SAY TO WATSON "HAIL CAB"', 'WAIT', 'WAIT', 'WAIT'],
  'orders to oneself while following': ['SAY TO ME "FOLLOW WATSON AND LOOK"', 'WAIT', 'LOOK', 'SAY TO ME "GET ALL AND DROP ALL AND LOOK"', 'WAIT'],
  'the word a silent answer leaves waiting': ['OPEN BOOKCASE', 'CAREFULLY EXAMINE BOOKCASE', 'LOOK', 'CAREFULLY EXAMINE BOOKCASE', 'INVENTORY', 'WAIT'],
  'HELLO sends what follows to the command window': ['HELLO', 'HELLO', 'LOOK', 'SAY TO WATSON "HELLO"', 'HELLO', 'WAIT'],
  'a stop where the street has no description': [...STREET, 'HAIL CAB', 'CLIMB INTO CAB', 'LOOK', 'EXAMINE CABBIE', 'EXAMINE CAB', 'INVENTORY', 'SAY TO CABBIE "GO TO KINGS CROSS ROAD"', 'WAIT', 'LOOK', 'WAIT', 'WAIT', 'PAY 2/- TO CABBIE', 'WAIT', 'PAY 6D TO CABBIE', 'CLIMB OUT OF CAB', 'LOOK'],
};
for (const [name, commands] of Object.entries(CASES)) test(`Side by side: ${name}`, () => { same(commands); });

test('Side by side: the company in a cab is named also where the place has no description', () => {
  const pair = same([...STREET, 'HAIL CAB', 'CLIMB INTO CAB', 'LOOK']);
  assert.match(said(pair), /You are in a hansom cab with the cabbie\. The hansom cab is on Baker Street\./);
});

test('Side by side: TELL without names is slow, not endless', () => { same(['TELL']); });

test('What the original does to its own memory is refused, not imitated', () => {
  const overrun = new Lockstep(1); assert.equal(overrun.play('AND BOOK UNTIL AND'), null);
  assert.equal(overrun.declared, 'variables overwritten'); assert.equal(overrun.analysis.outcome, 'not_translated');
});

test('Side by side: the memory for orders runs out and the game is lost', () => {
  const pair = new Lockstep(1);
  for (let i = 0; i < 4; i++) assert.equal(pair.play('SAY TO WATSON "TAKE ALL EXCEPT MONEY AND WAIT AND LOOK"'), null);
  assert.equal(pair.original.ended.reason, 'memory'); assert.deepEqual(pair.rebuilt.ended, pair.original.ended); assert.match(said(pair), /OUT OF MEMORY/);
  assert.equal(pair.rebuilt.submit('LOOK').messages.length, 0);
});

test('Following someone where no room is left runs the variables as code: declared', () => {
  const pair = same(['PUT LAMP ON WATSONS ARMCHAIR', 'TAKE LAMP', 'PUT LAMP ON WATSONS ARMCHAIR', 'SAY TO WATSON "CLIMB INTO WATSONS ARMCHAIR"']);
  const before = pair.rebuilt.dump().world; assert.equal(pair.play('FOLLOW WATSON'), null);
  assert.equal(pair.declared, 'variables run as code'); assert.equal(pair.analysis.outcome, 'not_translated'); assert.equal(pair.rebuilt.world.minutes, before.minutes);
});

test('Side by side: QUIT inside a line ends the game before the sentence already begun', () => {
  for (const line of ['LOOK. QUIT', 'LOOK AND QUIT', 'QUICKLY LOOK AND QUIT']) {
    const pair = new Lockstep(1); assert.deepEqual([line, pair.play(line)], [line, null]); assert.equal(pair.original.ended.reason, 'quit');
  }
  const other = new Lockstep(1).play('LOOK AND SAVE'); assert.match(other.refused, /dentro una frase già iniziata/)
});

const games = (from, to, turns, odd) => { for (let id = from; id <= to; id++) test(`Side by side: random game ${id}${odd ? ', words in no order' : ''}`, () => {
  const r = chooser(id), pair = new Lockstep(id & 255);
  for (let i = 0; i < turns && !pair.ended; i++) {
    const world = pair.rebuilt.world, command = odd && r.chance(odd) ? oddCommand(world, r) : randomCommand(world, r);
    assert.deepEqual([i, command, pair.play(command)], [i, command, null]);
  }
}); };
// The search for a closing mark leaves the line and stops wherever a byte happens
// to look like one. In ordinary memory it writes there: the pair stops. On the
// screen it is a pixel, and the pair stops only if the answer comes out different.
for (const [id, options, reason] of [[3098, { turns: 40 }, 'quotation mark outside the line'], [8516, { turns: 50, odd: 70 }, 'quotation mark on the screen']]) test(`A search for the closing mark that leaves the line, declared: ${reason}`, () => {
  const row = playGame(id, options); assert.equal(row.found, null); assert.equal(row.declared, reason); assert.ok(row.outside);
});
games(500, 507, 30, 0);
games(1000, 1007, 25, 70);
// Orders thick and fast, from somewhere along a known route.
for (const [id, route] of [[5000, 'victory-route/victoria-full-route'], [5200, 'murder-ending/to-tricia-full'], [6000, 'lestrade/natural-prefix'], [6200, 'natural-loss/meet-straker-inputs']]) test(`Side by side: orders ${id}, after ${route}`, () => {
  const row = playGame(id, { turns: 25, orders: 85, after: commandsOf(new URL(`../results/${route}.txt`, import.meta.url)) }); assert.deepEqual([row.command, row.found], [undefined, null]);
});

// Constructed situations: Holmes and the others are put in place in both worlds.
for (const name of Object.keys(RARE)) test(`Side by side: ${name}`, () => { const row = playRare(name); assert.deepEqual([row.found, row.missing], [null, []]); });
for (const what of ['rooms', 'objects', 'held', 'pairs', 'people']) test(`Side by side: part of the round of ${what}`, () => { assert.deepEqual(sweep(what, { part: 5, parts: what === 'people' ? 40 : 12 }).found, []); });
test('Side by side: at the side of Mrs Jones until the end', () => { const row = beside(95); assert.deepEqual(row.found, []); assert.ok(row.ended); });
test('Side by side: Lestrade hears the theories of the case', () => { for (const id of [1, 7, 20]) assert.deepEqual(theories(id).found, []); });
test('INVENTORY goes on into what is carried', () => {
  const pair = new Lockstep(3); pair.place(8, 89, 0); assert.equal(pair.play('INVENTORY'), null); assert.match(said(pair), /You are carrying .*safe/);
});
test('The burning note is taken out of what holds it, in so many words', () => {
  const pair = new Lockstep(0); pair.place(8, 85); pair.reveal(85); assert.equal(pair.play('TAKE NOTE OUT OF LAMP'), null); assert.match(said(pair), /You take the burning note out of the oil lamp\./);
});
// Somebody else's program keeps a context of Holmes open on that Thursday: the
// words of his command stay there, and his own row is left as it was (D008/D026).
test('Side by side: an object with a program of its own, while someone else holds a context of Holmes', () => {
  const pair = new Lockstep(6); for (const c of commandsOf(new URL('../results/seed-and-saves/brown-thursday-route.txt', import.meta.url))) assert.equal(pair.play(c), null);
  assert.ok(pair.rebuilt.world.npcs.foreignContexts[0]?.length); pair.place(88);
  assert.equal(pair.play('CAREFULLY EXAMINE DEEP STREAM'), null); assert.deepEqual(pair.rebuilt.world.npcs.playerRootSaved, [49, 255, 255]);
});
