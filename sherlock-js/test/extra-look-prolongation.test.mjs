import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {ClientSession} from '../src/session.mjs';
import {run} from '../tools/verify-carried-noun-decode-controls.mjs';
import {run as trainAnnouncements} from '../tools/verify-train-announcement.mjs';
const raw=async p=>readFile(new URL('../'+p,import.meta.url));
const data=JSON.parse(await raw('data/game.json'));
const corpusBytes=await raw('results/victory-route/victoria-extra-look-native-seed1.json.gz');
const corpus=JSON.parse(gunzipSync(corpusBytes));
const extra=JSON.parse(gunzipSync(await raw('results/extra-look-prolongation/prolongation-seed1.json.gz')));
const controls=JSON.parse(gunzipSync(await raw('results/extra-look-prolongation/carried-noun-decode-controls.json.gz')));
const save=JSON.parse(gunzipSync(await raw('results/train-countryside-font/pre-wait-js-save.json.gz')));
const steps=[...corpus.steps,...extra.steps];
const NIGHT_TRAIN=3639;

test('The original prolongation waits at Victoria until the plans are sold: 6A33 on Thursday at 10:00',()=>{
 assert.equal(extra.source_sha256,createHash('sha256').update(corpusBytes).digest('hex'));
 assert.equal(extra.first_index,3312);assert.equal(extra.steps.length,831);
 assert.deepEqual(extra.prolongation_commands,['LOOK','WAIT UNTIL 8:30PM','LOOK','WAIT UNTIL 11:00PM','LOOK','WAIT UNTIL 6:00AM','LOOK','WAIT UNTIL 10:30AM']);
 const last=extra.steps.at(-1);assert.equal(last.clock.label,'Thu 10:00am');assert.equal(last.room,30);
 assert.deepEqual(last.ending,{entry:'9E74',reason:'story',text_pointer:'6A33'});
 assert(extra.steps.slice(0,-1).every(s=>s.ending===null));
 // At 01:39 the gardener reads the night train's arrival frame at the MORE threshold.
 const draw=steps[NIGHT_TRAIN].draws.find(d=>d.actor===8);assert.deepEqual(draw.reads.map(r=>[r.address,r.value]),[[0x5D26,10],[0x5D2C,6]]);assert.equal(draw.counter,15);
});

test('A LOOK ending with the carried chronicle leaves the whole A8FB..A9C0 decode frame in any room',async()=>{
 assert.equal(controls.cases.length,210);assert.deepEqual(controls.watson_load,[25]);
 const decode=controls.cases.filter(c=>c.watson&&c.writers['5D24']?.pc==='A97C');assert.equal(decode.length,33);
 for(const c of decode){assert(c.text.trimEnd().endsWith('daily chronicle.'));assert.deepEqual(c.values,[0x6A,0x5F,0x7F,0xA9,0xBF,0x5D,0xFE,0xA8,0x49,0x5C]);assert.deepEqual(c.dictionary,[0xAB,0x51]);}
 assert(decode.some(c=>c.narrow===1)&&decode.some(c=>c.narrow===0),'pictured and unpictured rooms');
 const results=await run();let owned=0;const trains=[];
 for(const r of results){
  if(r.outcome==='not_translated'){assert.equal(r.room,11);continue;}
  assert.equal(r.clock,r.clockExpected);
  r.values.forEach((v,i)=>{if(v!==null&&v!==undefined){owned++;assert.equal(v,r.expected[i],`room ${r.room} watson ${r.watson} byte ${i}`);}});
  const original=controls.cases.find(c=>c.room===r.room&&c.watson===r.watson);
  // A train entering during the LOOK's minute replaces 5D2A with its noun's final scan (C3B8).
  const train=original.text.trimEnd().endsWith('A steam train enters.');if(train)trains.push(r.room);
  if(r.values[8]!=null)assert.equal(original.writers['5D2A'].pc,train?'C3B8':'A9C0');
 }
 assert.deepEqual([...new Set(trains)].sort((a,b)=>a-b),[21,26],'Kings cross platform two and Paddington platform one');
 assert(owned>=300);assert.equal(results.filter(r=>r.outcome!=='not_translated'&&r.values[2]!=null&&r.watson).length,24,'22 chronicle frames and two train arrivals');
});

function scan(game){const output=Buffer.alloc(144*32+18*32),d=game.sourceDisplay;
 for(let y=0;y<144;y++){const start=0x4000|((y&192)<<5)|((y&7)<<8)|((y&56)<<2);for(let x=0;x<32;x++)output[y*32+x]=d.read(start+x);}
 for(let i=0;i<18*32;i++)output[144*32+i]=d.read(0x5800+i);
 return {video:createHash('sha256').update(output).digest('hex'),counter:game.world.display.counter,narrow:game.world.display.windowMode};}

test('Night trains at Victoria: CBC2 arrival and 7611 departure frames, controlled and natural',async()=>{
 const r=await trainAnnouncements();
 assert.equal(r.arrival_cells,36);assert.equal(r.departure_cells,18);
 assert.deepEqual(r.controlled.map(c=>c.counter),[...Array(16).keys()],'A019=0..15, MORE included');
 for(const c of r.controlled){assert.deepEqual(c.frames,['5D28','5D34','5D36','5D42','5D3C'],`counter ${c.counter}`);assert.equal(c.clear_calls,36);assert.deepEqual(c.mismatches,[],`counter ${c.counter}`);}
 assert.equal(r.natural.arrivals,83);assert.equal(r.natural.departures,82);
 assert.deepEqual(r.natural.mismatches,[]);assert.equal(r.natural.departure_below_5D2E,0,'7611 never saves below 5D2E');
 // The cells read at 01:39: caller F of the qualifier's last glyph and the noun's final shift.
 assert.equal(r.arrival['5D26'],10);assert.equal(r.arrival['5D2C'],6);
});

test('From the JS SAVE at 3203 the prolongation matches through the 6A33 ending, with SAVE/LOAD after the 20:31 and 06:00 LOOKs',async()=>{
 // The 06:00 LOOK is the first prompt after the night trains.
 const dawn=steps.findIndex((r,i)=>i>3330&&r.command==='WAIT UNTIL 10:30AM')-1;assert.equal(steps[dawn].command,'LOOK');
 const session=new ClientSession(data);await session.request('load',{save:structuredClone(save)});const game=session.game;
 let scans=[],job,mirror=null,mirrorJob,seen=0,night=0;const absolute=game.runtimeRandom.absolute.bind(game.runtimeRandom);
 game.runtimeRandom.absolute=(...a)=>{scans.push(scan(game));return absolute(...a);};
 for(let index=3204;index<steps.length;index++){const row=steps[index];scans=[];const before=game.world.random.draws;
  const operation=row.command===null?'continue-command':row.command.startsWith('WAIT UNTIL')?'start-command':'command';
  const input=row.command===null?{job}:{command:row.command};const out=session.request(operation,input);job=out.job;const label=(row.command??'WAIT UNTIL')+' · '+row.clock.label;
  assert.notEqual(out.state.analysis.outcome,'not_translated',label);
  assert.equal(Boolean(out.running),Boolean(row.running),label);assert.equal(out.state.room,row.room,label);assert.deepEqual(out.state.clock,row.clock,label);
  assert.deepEqual(game.ended,row.ending??null,label);assert.deepEqual(scan(game),{video:row.video,counter:row.counter,narrow:row.narrow},label);
  const count=game.world.random.draws-before;assert.equal(count,row.draws.length,label);const draws=count?game.world.random.trace.slice(-count):[];
  for(const [i,{video,counter,narrow,...draw}] of row.draws.entries()){assert.deepEqual(scans[i],{video,counter,narrow},label+' draw '+i);const {purpose,...actual}=draws[i];assert.deepEqual(actual,draw,label+' draw '+i);
   seen+=draw.reads.filter(r=>r.address===0x5D24||r.address===0x5D2A).length;night+=draw.reads.filter(r=>r.address===0x5D26||r.address===0x5D2C).length;}
  if(mirror){const m=mirror.request(operation,row.command===null?{job:mirrorJob}:input);mirrorJob=m.job;
   const {job:a,state:{job:b,...x},...rx}=out,{job:c,state:{job:d,...y},...ry}=m;assert.deepEqual({...ry,state:y},{...rx,state:x},label+' after load');assert.deepEqual(mirror.game.world.dump(),game.world.dump(),label+' after load');}
  if(index===3330||index===dawn){const {save:saved}=await session.request('save');mirror=new ClientSession(data);await mirror.request('load',{save:JSON.parse(JSON.stringify(saved))});assert.deepEqual(mirror.game.dump(),game.dump());}
 }
 assert(seen>=2,'the 20:34 gardener reads of 5D24/5D2A are compared');
 assert(night>=2,'the 01:39 gardener reads of 5D26/5D2C are compared');
 assert.equal(game.world.clock().label,'Thu 10:00am');
 assert.deepEqual(game.ended,{entry:'9E74',reason:'story',text_pointer:'6A33'});
 assert.deepEqual(Object.keys(game.world.display.scratch).filter(a=>a>=0x5D10&&a<0x5D40),[],'the ending revokes the unprojected frames');
});
