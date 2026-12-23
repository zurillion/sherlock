import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Game} from '../src/game.mjs';

// The NPC host keeps the program state and the record lists loaded between
// actor steps. A save, a load and a rollback must still see and install the
// same saved form as when every step copied them.
const data=JSON.parse(await readFile(new URL('../data/game.json',import.meta.url),'utf8'));
const commands=['WAIT','OPEN DOOR','WAIT','SAY TO WATSON "HELLO"','WAIT UNTIL 8:30AM','LOOK','WAIT','WAIT'];
const start=()=>new Game(data,{npc_profile:'world-v5',seed:9,random_model:'substitute'});
const play=(g,list)=>list.map(c=>g.submit(c).messages.map(m=>m.text));

test('A save taken mid-game holds plain saved records and reloads to the same game',()=>{
 const a=start();play(a,commands.slice(0,4));const save=a.dump();
 assert.ok(Array.isArray(save.world.npcs.records.arena.bytes));
 assert.deepEqual(JSON.parse(JSON.stringify(save)),save);
 const b=Game.load(data,JSON.parse(JSON.stringify(save)));
 assert.deepEqual(play(b,commands.slice(4)),play(a,commands.slice(4)));
 assert.deepEqual(b.dump().world,a.dump().world);
});

test('A save is a copy: later turns do not change it',()=>{
 const a=start();play(a,commands.slice(0,4));const save=a.dump(),frozen=JSON.stringify(save);
 play(a,commands.slice(4));assert.equal(JSON.stringify(save),frozen);
});

test('A world rollback discards the NPC steps made after it',()=>{
 const a=start(),b=start();play(a,commands.slice(0,4));play(b,commands.slice(0,4));
 const checkpoint=a.world.dump();play(a,['WAIT','WAIT','WAIT']);a.world.restore(checkpoint);
 assert.deepEqual(a.world.dump(),b.world.dump());
 assert.deepEqual(play(a,commands.slice(4)),play(b,commands.slice(4)));
 assert.deepEqual(a.world.dump(),b.world.dump());
});

test('The running programs read the saved program state itself, not a copy',()=>{
 const a=start();play(a,['WAIT']);const states=a.world.npcs.program.states;
 a.npcRuntime.use(({vm})=>assert.equal(vm.states,states));
 a.world.restore(a.world.dump());
 a.npcRuntime.use(({vm})=>{assert.notEqual(vm.states,states);assert.equal(vm.states,a.world.npcs.program.states);});
});
