// Strict JS comparison of the extra-LOOK route from the autonomous JS SAVE at checkpoint 3203
// through the original corpus and its prolongation. Same fields as test/native-picture-window:
// clock, room, running, outcome, ending, counter, window mode, video+attribute hash before every
// draw and after every step, every draw (purpose excluded). Reports the first divergence.
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {isDeepStrictEqual as same} from 'node:util';
import {ClientSession} from '../src/session.mjs';
const load=async p=>JSON.parse(gunzipSync(await readFile(new URL('../'+p,import.meta.url))));
const data=JSON.parse(await readFile(new URL('../data/game.json',import.meta.url)));
const corpus=await load('results/victory-route/victoria-extra-look-native-seed1.json.gz');
const extra=await load('results/extra-look-prolongation/prolongation-seed1.json.gz');
const save=await load('results/train-countryside-font/pre-wait-js-save.json.gz');
const steps=[...corpus.steps,...extra.steps];
function scan(game){const output=Buffer.alloc(144*32+18*32),d=game.sourceDisplay;
 for(let y=0;y<144;y++){const start=0x4000|((y&192)<<5)|((y&7)<<8)|((y&56)<<2);for(let x=0;x<32;x++)output[y*32+x]=d.read(start+x);}
 for(let i=0;i<18*32;i++)output[144*32+i]=d.read(0x5800+i);
 return {video:createHash('sha256').update(output).digest('hex'),counter:game.world.display.counter,narrow:game.world.display.windowMode};}
const session=new ClientSession(data);await session.request('load',{save});const game=session.game;
let scans=[],job;const absolute=game.runtimeRandom.absolute.bind(game.runtimeRandom);
game.runtimeRandom.absolute=(...a)=>{scans.push(scan(game));return absolute(...a);};
const fail=(index,row,field,expected,actual,extraInfo={})=>{console.log(JSON.stringify({first_divergence:index,command:row.command,clock:row.clock.label,field,expected,actual,...extraInfo},null,1));process.exit(1);};
let draws=0;
for(let index=3204;index<steps.length;index++){const row=steps[index];scans=[];const before=game.world.random.draws;
 const operation=row.command===null?'continue-command':row.command.startsWith('WAIT UNTIL')?'start-command':'command';
 const out=session.request(operation,row.command===null?{job}:{command:row.command});job=out.job;
 const a=out.state.analysis;if(a.outcome==='not_translated')fail(index,row,'not_translated',null,a.missing_address?.toString(16),{notice:out.state.prototype_notice});
 const count=game.world.random.draws-before,trace=count?game.world.random.trace.slice(-count):[];
 for(let i=0;i<Math.max(count,row.draws.length);i++){const {video,counter,narrow,...draw}=row.draws[i]??{};const {purpose,...actual}=trace[i]??{};
  if(!same(scans[i],{video,counter,narrow}))fail(index,row,'draw '+i+' video',{video,counter,narrow},scans[i]);
  if(!same(actual,draw))fail(index,row,'draw '+i,draw,{...actual,purpose});}
 draws+=count;
 if(row.outcome&&a.outcome!==row.outcome)fail(index,row,'outcome',row.outcome,a.outcome);
 if(Boolean(out.running)!==Boolean(row.running))fail(index,row,'running',row.running,out.running);
 if(out.state.room!==row.room)fail(index,row,'room',row.room,out.state.room);
 if(!same(out.state.clock,row.clock))fail(index,row,'clock',row.clock,out.state.clock);
 if(!same(game.ended,row.ending??null))fail(index,row,'ending',row.ending,game.ended);
 if(!same(scan(game),{video:row.video,counter:row.counter,narrow:row.narrow}))fail(index,row,'video',{video:row.video,counter:row.counter,narrow:row.narrow},scan(game));
}
console.log(JSON.stringify({all_equal:true,steps:steps.length,compared_from:3204,draws,last:steps.at(-1).clock.label,ending:game.ended}));
