// The map's way of travelling, which the original game has not: Holmes alone, or with Watson.
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {ClientSession} from '../src/session.mjs';
import {OriginalSession} from '../original/session.mjs';
const data=JSON.parse(await readFile(new URL('../data/game.json',import.meta.url),'utf8')),WATSON=3;
const start=(options={})=>new ClientSession(data,{npc_profile:'world-v5',seed:1,...options}),say=(s,command)=>s.request('command',{command}).messages.map(m=>m.text).join('\n');

test('Holmes leaves Watson where he is, unless one asks to bring him',()=>{
 const s=start(),w=s.game.world,home=w.roomOf(WATSON);assert.equal(w.roomOf(w.player),home);
 s.request('teleport',{room:5});assert.equal(w.roomOf(w.player),5);assert.equal(w.roomOf(WATSON),home);
 const tick=w.tick,text=s.request('teleport',{room:60,watson:true}).messages.map(m=>m.text).join('\n');
 assert.equal(w.roomOf(w.player),60);assert.equal(w.roomOf(WATSON),60);assert.equal(w.tick,tick);assert.match(text,/Watson/);
 assert.deepEqual(s.game.history.entries.filter(e=>e.kind==='teleport').map(e=>/ · con Watson$/.test(e.text)),[false,true]);
});

test('What Watson holds comes with him, and he gets out of the cab he was in',()=>{
 const s=start(),w=s.game.world;s.request('teleport',{room:5,watson:true});w.move(22,5,WATSON);
 say(s,'HAIL CAB');const cab=w.entities.find(e=>e.name==='hansom cab'&&e.rooms.includes(5)).id;w.move(WATSON,5,cab);
 s.request('teleport',{room:61,watson:true});assert.equal(w.entity(WATSON).parent,null);assert.equal(w.entity(22).parent,WATSON);assert.deepEqual([WATSON,22].map(id=>w.roomOf(id)),[61,61]);assert.equal(w.roomOf(cab),5);
});

test('After it the game goes on: Watson listens, follows, and is the same when it is loaded',async()=>{
 const a=start();a.request('teleport',{room:60,watson:true});
 const b=start();await b.request('load',{save:JSON.parse(JSON.stringify((await a.request('save')).save))});
 for(const command of ['HELLO','SAY TO WATSON "FOLLOW ME"','WAIT','LOOK','WAIT FOR 20 MINUTES']){assert.deepEqual(a.request('command',{command}),b.request('command',{command}),command);assert.notEqual(a.game.analysis?.outcome,'not_translated',command);}
 assert.deepEqual(a.game.dump(),b.game.dump());
});

test('The original program does the same: its own routine moves them both',async()=>{
 const [image,entry]=await Promise.all([readFile(new URL('../original/game-entry.bin',import.meta.url)),readFile(new URL('../original/game-entry.json',import.meta.url),'utf8').then(JSON.parse)]);
 const js=start(),z80=new OriginalSession(data,image,entry,{seed:1}),where=id=>{const m=z80.game.m,p=z80.game.record(id);return {parent:m[p+1]===255?null:m[p+1],room:m[p+15]};},both=(room,watson)=>[js,z80].map(s=>s.request('teleport',{room,watson}).messages.map(m=>m.text).join('\n'));
 const same=label=>{for(const id of [js.game.world.player,WATSON,...js.game.world.entities.filter(e=>e.parent===WATSON).map(e=>e.id)])assert.deepEqual(where(id),{parent:js.game.world.entity(id).parent,room:js.game.world.roomOf(id)},`${label}: ${id}`);};
 both(5,false);same('alone');assert.notEqual(where(WATSON).room,5);
 const [,text]=both(60,true);same('together');assert.equal(where(WATSON).room,60);assert.match(text,/Watson/);
 for(const command of ['WAIT','SAY TO WATSON "FOLLOW ME"','LOOK']){const [a,b]=[js,z80].map(s=>s.request('command',{command}));assert.equal(a.state.clock.label,b.state.clock.label,command);same(command);}
 both(5,true);same('again');for(const s of [js,z80])s.request('command',{command:'HAIL CAB'});
 assert.match(z80.history.entries.findLast(e=>e.kind==='teleport').text,/ · con Watson$/);
});
