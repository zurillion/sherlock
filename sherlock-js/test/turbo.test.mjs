import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ClientSession} from '../src/session.mjs';
import {UnsupportedFeature} from '../src/world.mjs';
import {splitTurbo} from '../src/turbo.mjs';
const data=JSON.parse(await readFile(new URL('../data/game.json',import.meta.url),'utf8'));
const WALK=['SAY TO WATSON "FOLLOW ME"','OPEN YOUR DOOR','WEST','DOWN','OPEN FRONT DOOR','SOUTH'];

async function play(commands,{model='substitute',prepare=()=>{}}={}){
 const s=new ClientSession(data,{npc_profile:'world-v5'}),messages=[];let answers=0;
 await s.request('reset',{seed:1,random_model:model});prepare(s);
 for(const command of commands)for(let r=s.request('start-command',{command});;r=s.request('continue-command',{job:r.job})){
  answers++;messages.push(...r.messages.map(m=>({kind:m.kind,text:m.text,screen_events:m.screen_events})));if(!r.running)break;
 }
 return {game:s.game.dump(),messages,answers,state:s.state()};
}

test('TURBO is taken off before the parser, and only when a command follows',()=>{
 assert.deepEqual(splitTurbo(' turbo  WAIT UNTIL 11:00am'),{turbo:true,command:'WAIT UNTIL 11:00am'});
 for(const command of ['WAIT UNTIL 11','TURBO','TURBOT WAIT',''])assert.deepEqual(splitTurbo(command),{turbo:false,command});
});
for(const model of ['substitute','exact'])test(`TURBO WAIT UNTIL leaves the same game and the same text (${model})`,async()=>{
 const slow=await play([...WALK,'WAIT UNTIL 1:30PM'],{model}),fast=await play([...WALK,'TURBO WAIT UNTIL 1:30PM'],{model});
 assert.equal(fast.state.clock.label,'Mon 01:30pm');assert.deepEqual(fast.game,slow.game);assert.deepEqual(fast.messages,slow.messages);
 assert(!JSON.stringify(fast.game).includes('TURBO'));assert(fast.answers<slow.answers/3,`${fast.answers} answers instead of ${slow.answers}`);
});
test('TURBO reaches the same ending, and shortens a plain WAIT too',async()=>{
 for(const wait of ['WAIT UNTIL 11PM','WAIT']){const slow=await play([...WALK,wait]),fast=await play([...WALK,'TURBO '+wait]);assert.deepEqual(fast.game,slow.game);assert.deepEqual(fast.messages,slow.messages);}
});
// What the player sees: the first stretch of TURBO lasts a real time, and with a slow computer the counter goes to zero in an empty message of its own.
const seen=messages=>[messages.filter(m=>m.text).map(({kind,text})=>({kind,text})),messages.flatMap(m=>m.screen_events??[]).filter(e=>e.op!=='word'||e.text)];
test('A minute the engine cannot run is the only one lost, with TURBO as without',async()=>{
 const prepare=s=>{const g=s.game,run=g.continueWait;g.continueWait=function(options){const r=run.call(this,options);if(this.world.clock().label==='Mon 08:40am'&&!options?.interrupt)throw new UnsupportedFeature('prova');return r;};};
 const slow=await play(['WAIT UNTIL 9AM'],{prepare}),fast=await play(['TURBO WAIT UNTIL 9AM'],{prepare});
 assert.equal(slow.state.clock.label,'Mon 08:39am');assert.deepEqual(fast.game,slow.game);assert.deepEqual(seen(fast.messages),seen(slow.messages));
});
test('The pages drop the pause between minutes only for TURBO',async()=>{
 for(const page of ['src/app.mjs','illustrated/play.mjs'])assert.match(await readFile(new URL('../'+page,import.meta.url),'utf8'),/\.turbo ?\? ?0 ?: ?100/);
});
