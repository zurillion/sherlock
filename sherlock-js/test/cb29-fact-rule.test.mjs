import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {Game} from '../src/game.mjs';
import {ClientSession} from '../src/session.mjs';
import {FACT_RULE_RECORDS} from '../src/rule-results.mjs';
const read=async p=>JSON.parse(await readFile(new URL('../'+p,import.meta.url)));
const data=await read('data/game.json');
const packed=await readFile(new URL('../results/victory-route/victoria-extra-look-native-seed1.json.gz',import.meta.url));
const trace=JSON.parse(gunzipSync(packed));
const save=JSON.parse(gunzipSync(await readFile(new URL('../results/train-countryside-font/pre-wait-js-save.json.gz',import.meta.url))));

test('The original CB29 read comes from Lestrade’s EB19 body, then two E5AA waits republish it',async()=>{
 const chain=await read('results/cb29-producer/chain.json');
 assert.equal(chain.source_sha256,createHash('sha256').update(packed).digest('hex'));
 assert.deepEqual(chain.read,{tick:3581,actor:8,address:'CB29',value:153,command:'SW'});
 assert.deepEqual(chain.unclassified_transitions,[]);assert.equal(chain.returns_without_recorded_entry,1);
 assert.deepEqual(chain.provenance_chain.map(e=>[e.tick,e.actor,e.entry,e.header,e.handler,e.stored_before,e.stored]),[
  [3581,2,'CB2C','EB19','EB1B','ff84bedd','9799bedd'],
  [3581,6,'CB2C','E5A8','E5AA','9799bedd','9799bedd'],
  [3581,104,'CB2C','E5A8','E5AA','9799bedd','9799bedd']]);
 // IY DDBE is the header left by the trains' DDB8 predicate; the gardener reads only CB29.
 assert.equal(chain.provenance_chain[0].loaded.iy,'DDBE');
});

test('144 controlled EB19/EB11 bodies publish the fact record and keep the entering IY',async()=>{
 const proof=await read('results/cb29-producer/fact-rule-controls.json');assert.equal(proof.cases.length,144);assert(proof.natural_calls.length>=80);
 const g=new Game(data,{npc_profile:'world-v5',seed:1}),h=g.npcRuntime;const results=new Set();
 for(const c of proof.cases){
  const fact=h.state.facts.find(f=>f.start===parseInt(c.fact,16)),flags=fact.flags;fact.flags=c.flags;
  h.state.ruleResultPointers=c.entering.map(v=>parseInt(v,16));
  const out=h.use(()=>h.ruleBody('unimplemented.'+c.header,[255,255],{actor:c.actor,saved:[255,255,255],isolated:true},[],[]));
  assert.equal(out.success,c.success,JSON.stringify(c));assert.deepEqual(h.ruleResults.values,c.stored.map(v=>parseInt(v,16)),JSON.stringify(c));
  fact.flags=flags;results.add(c.success);
 }
 assert.deepEqual([...results].sort(),[false,true]);
 assert.deepEqual(FACT_RULE_RECORDS,{'unimplemented.EB19':0x9997,'unimplemented.EB11':0x99A9});
});

test('An unknown entering IY stays unknown, and unrelated unprojected bodies still revoke ownership',()=>{
 const g=new Game(data,{npc_profile:'world-v5',seed:1}),h=g.npcRuntime;
 h.ruleResults.invalidate();h.use(()=>h.ruleBody('unimplemented.EB19',[255,255],{actor:2,saved:[255,255,255],isolated:true},[],[]));
 assert.deepEqual(h.ruleResults.values,[0x9997,null]);
 assert.equal(h.read(0xCB28),0x97);assert.equal(h.read(0xCB29),0x99);assert.equal(h.read(0xCB2A),null);assert.equal(h.read(0xCB2B),null);
 h.state.ruleResultPointers=[0x2468,0x1357];h.use(()=>h.ruleBody('unimplemented.F1F6',[30,255],{actor:11,saved:[255,30,255],isolated:true},[],[]));
 assert.deepEqual(h.ruleResults.values,[null,null]);
});

function scan(game){const output=Buffer.alloc(144*32+18*32),display=game.sourceDisplay;
 for(let y=0;y<144;y++){const start=0x4000|((y&192)<<5)|((y&7)<<8)|((y&56)<<2);for(let x=0;x<32;x++)output[y*32+x]=display.read(start+x);}
 for(let i=0;i<18*32;i++)output[144*32+i]=display.read(0x5800+i);
 return {video:createHash('sha256').update(output).digest('hex'),counter:game.world.display.counter,narrow:game.world.display.windowMode};}

test('From the JS SAVE at 3203 the route reaches the corpus end, with a SAVE/LOAD after the old CB29 limit',async()=>{
 const session=new ClientSession(data);await session.request('load',{save:structuredClone(save)});const game=session.game;
 let scans=[],job,mirror=null,mirrorJob;const absolute=game.runtimeRandom.absolute.bind(game.runtimeRandom);
 game.runtimeRandom.absolute=(...args)=>{scans.push(scan(game));return absolute(...args);};
 let owned=0;
 for(let index=3204;index<trace.steps.length;index++){const row=trace.steps[index];scans=[];const before=game.world.random.draws;
  const operation=row.command===null?'continue-command':row.command.startsWith('WAIT UNTIL')?'start-command':'command';
  const input=row.command===null?{job}:{command:row.command};const out=session.request(operation,input);job=out.job;
  const label=(row.command??'WAIT UNTIL')+' · '+row.clock.label;
  assert.notEqual(out.state.analysis.outcome,'not_translated',label+' '+out.state.prototype_notice);
  if(row.outcome)assert.equal(out.state.analysis.outcome,row.outcome,label);
  assert.equal(Boolean(out.running),Boolean(row.running),label);assert.equal(out.state.room,row.room,label);assert.deepEqual(out.state.clock,row.clock,label);
  assert.deepEqual(game.ended,row.ending??null,label);assert.deepEqual(scan(game),{video:row.video,counter:row.counter,narrow:row.narrow},label);
  const count=game.world.random.draws-before;assert.equal(count,row.draws.length,label);assert.equal(scans.length,count,label);
  const draws=count?game.world.random.trace.slice(-count):[];
  for(const [i,{video,counter,narrow,...draw}] of row.draws.entries()){assert.deepEqual(scans[i],{video,counter,narrow},label+' draw '+i);const {purpose,...actual}=draws[i];assert.deepEqual(actual,draw,label+' draw '+i);
   owned+=draw.reads.filter(r=>r.address===0xCB29).length;}
  if(mirror){const m=mirror.request(operation,row.command===null?{job:mirrorJob}:input);mirrorJob=m.job;
   const {job:a,state:{job:b,...sourceState},...sourceReply}=out,{job:c,state:{job:d,...loadedState},...loadedReply}=m;
   assert.deepEqual({...loadedReply,state:loadedState},{...sourceReply,state:sourceState},label+' after load');assert.deepEqual(mirror.game.world.dump(),game.world.dump(),label+' after load');}
  if(index===3281){assert.equal(Boolean(out.running),false);const {save:saved}=await session.request('save');
   mirror=new ClientSession(data);await mirror.request('load',{save:JSON.parse(JSON.stringify(saved))});assert.deepEqual(mirror.game.dump(),game.dump());
   assert.deepEqual(saved.world?.npcs?.ruleResultPointers??game.dump().world.npcs.ruleResultPointers,game.npcRuntime.ruleResults.values);}
 }
 assert(owned>=1,'the formerly missing CB29 read must be compared');
 assert.equal(game.world.clock().label,'Wed 08:13pm');assert.equal(game.world.roomOf(),30);assert.equal(game.ended,null);
});
