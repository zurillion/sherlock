// JS twin of the night train announcements at Victoria platform one.
// 1. The 16 controlled re-executions of CBC2 (A019=0..15) against the arrival frame
//    that RandomDisplay.ruleArrivalVehicle derives from the glyphs and their columns.
// 2. The 83 natural arrivals and 82 natural departures (7611) of the night, last write
//    per cell, against ruleArrivalVehicle and trainDeparture; departures write nothing below 5D2E.
// 3. With --replay: the autonomous JS SAVE at 3203 is replayed to the 6A33 ending and every
//    owned cell 5D1C..5D3F is compared, after the last step of every tick, with the original cell.
// Writes results/train-announcement/verification.json when run as a script.
import {readFile,writeFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {ClientSession} from '../src/session.mjs';
const load=async p=>JSON.parse(gunzipSync(await readFile(new URL('../'+p,import.meta.url))));
const hex=a=>a.toString(16).toUpperCase().padStart(4,'0');
const ARRIVAL='A steam train enters.',DEPARTURE='The train pulls out of the station.';
async function fresh(){
 const data=JSON.parse(await readFile(new URL('../data/game.json',import.meta.url)));
 const session=new ClientSession(data);await session.request('load',{save:await load('results/train-countryside-font/pre-wait-js-save.json.gz')});
 return {data,session,game:session.game};
}
function frame(game,write){const s=game.world.display.scratch;for(const k of Object.keys(s))delete s[k];write(game.sourceDisplay);
 const out={};for(let a=0x5D10;a<0x5D40;a++)if(s[a]!==undefined)out[hex(a)]=s[a];return out;}
const lastWrites=t=>{const last={};for(const w of t.writes)last[w.at]=w.value;return last;};
export async function run({replay=false}={}){
 const {data,session,game}=await fresh();
 const arrival=frame(game,d=>d.ruleArrivalVehicle(ARRIVAL,{qualifierEnd:7,nounEnd:13}));
 const departure=frame(game,d=>d.trainDeparture(DEPARTURE));
 const controls=await load('results/train-announcement/announcement-controls.json.gz');
 const controlled=controls.cases.map(c=>({counter:c.counter,frames:[...new Set(c.c388.map(e=>e[1]))],clear_calls:c.clear_calls,
  mismatches:Object.entries(arrival).filter(([a,v])=>c.cells[a]!==v).map(([a])=>a)}));
 const night=await load('results/train-announcement/night-frames.json.gz');
 const text=t=>t.chars.filter(c=>typeof c==='string').join('');
 const natural={arrivals:0,departures:0,mismatches:[],departure_below_5D2E:0};
 for(const t of night.ticks){const s=text(t);if(s.includes('>'))continue;
  const kind=s.includes('enters.')?'arrival':s.includes('pulls out')?'departure':null;if(!kind)continue;
  const last=lastWrites(t),expected=kind==='arrival'?arrival:departure;natural[kind+'s']++;
  for(const [a,v] of Object.entries(expected))if(last[a]!==v)natural.mismatches.push({tick:t.tick,kind,at:a,expected:last[a]??null,actual:v});
  if(kind==='departure')natural.departure_below_5D2E+=Object.keys(last).filter(a=>parseInt(a,16)<0x5D2E).length;}
 const result={arrival_cells:Object.keys(arrival).length,departure_cells:Object.keys(departure).length,arrival,departure,controlled,natural};
 if(replay){
  const steps=[...(await load('results/victory-route/victoria-extra-look-native-seed1.json.gz')).steps,...(await load('results/extra-look-prolongation/prolongation-seed1.json.gz')).steps];
  const replaySession=new ClientSession(data);await replaySession.request('load',{save:await load('results/train-countryside-font/pre-wait-js-save.json.gz')});
  // The probe keeps a tick's cells after its last original step: compare only there.
  const lastOfTick=new Map(steps.map((row,i)=>[row.clock.tick,i]));
  const g=replaySession.game,byTick=new Map(night.ticks.filter(t=>t.cells).map(t=>[t.tick,t]));let job,owned=0,compared=0;const wrong=[];
  for(let i=3204;i<steps.length;i++){const row=steps[i];const op=row.command===null?'continue-command':row.command.startsWith('WAIT UNTIL')?'start-command':'command';
   job=replaySession.request(op,row.command===null?{job}:{command:row.command}).job;const t=byTick.get(g.world.tick);if(!t||lastOfTick.get(row.clock.tick)!==i)continue;compared++;
   for(let a=0x5D1C;a<0x5D40;a++){const v=g.sourceDisplay.read(a);if(v==null)continue;owned++;if(v!==t.cells[a-0x5D10])wrong.push({index:i,tick:g.world.tick,at:hex(a),js:v,original:t.cells[a-0x5D10]});}}
  result.replay={steps_compared:compared,owned_cell_values:owned,mismatches:wrong.slice(0,20),mismatch_count:wrong.length,ended:g.ended};
 }
 return result;
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const result=await run({replay:process.argv.includes('--replay')});
 const report={protocol:'JS twin of the night train announcements: controlled CBC2 re-executions, natural night frames and the replay to the 6A33 ending.',...result};
 await writeFile(new URL('../results/train-announcement/verification.json',import.meta.url),JSON.stringify(report,null,1)+'\n');
 console.log(JSON.stringify({arrival_cells:result.arrival_cells,departure_cells:result.departure_cells,controlled_mismatches:result.controlled.reduce((n,c)=>n+c.mismatches.length,0),natural:{...result.natural,mismatches:result.natural.mismatches.length},replay:result.replay&&{...result.replay,mismatches:undefined}}));
}
