// JS side of probe-carried-noun-decode-controls.py: same base (JS SAVE 3203 replayed through
// index 3329), same controlled room moves, one LOOK, then 5D22..5D25 as the random source sees
// them. Known bytes must equal the original; unknown (null) bytes are counted, never filled.
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {ClientSession} from '../src/session.mjs';
import {pathToFileURL} from 'node:url';
const load=async p=>JSON.parse(gunzipSync(await readFile(new URL('../'+p,import.meta.url))));
const data=JSON.parse(await readFile(new URL('../data/game.json',import.meta.url)));
const corpus=await load('results/victory-route/victoria-extra-look-native-seed1.json.gz');
const extra=await load('results/extra-look-prolongation/prolongation-seed1.json.gz');
const controls=await load('results/extra-look-prolongation/carried-noun-decode-controls.json.gz');
const steps=[...corpus.steps,...extra.steps];
const session=new ClientSession(data);await session.request('load',{save:await load('results/train-countryside-font/pre-wait-js-save.json.gz')});
let job;for(let i=3204;i<=3329;i++){const row=steps[i];const op=row.command===null?'continue-command':row.command.startsWith('WAIT UNTIL')?'start-command':'command';job=session.request(op,row.command===null?{job}:{command:row.command}).job;}
const {save}=await session.request('save');
export async function run(){const results=[];
 for(const c of controls.cases){const s=new ClientSession(data);await s.request('load',{save:structuredClone(save)});const g=s.game;
  g.world.entity(0).rooms=[c.room];if(c.watson)for(const e of [3,...controls.watson_load])g.world.entity(e).rooms=[c.room];
  const out=s.request('command',{command:'LOOK'});
  const values=Array.from({length:10},(_,i)=>0x5D22+i).map(a=>g.sourceDisplay.read(a)),dictionary=[0xA022,0xA023].map(a=>g.npcRuntime.read(a));
  results.push({room:c.room,watson:c.watson,outcome:out.state.analysis.outcome,clock:out.state.clock.label,expected:[...c.values,...c.dictionary],clockExpected:c.clock,values:[...values,...dictionary]});}
 return results;}
if(import.meta.url===pathToFileURL(process.argv[1]).href){const results=await run();let known=0,unknown=0,bad=[];
 const refused=results.filter(r=>r.outcome==='not_translated');
 for(const r of results.filter(r=>r.outcome!=='not_translated'))r.values.forEach((v,i)=>{if(v===null||v===undefined)unknown++;else{known++;if(v!==r.expected[i])bad.push({room:r.room,watson:r.watson,byte:i<10?(0x5D22+i).toString(16):['A022','A023'][i-10],js:v,original:r.expected[i]});}});
 const clocks=results.filter(r=>r.outcome!=='not_translated'&&r.clock!==r.clockExpected).length;
 console.log(JSON.stringify({cases:results.length,refused:refused.map(r=>[r.room,r.watson]),known,unknown,mismatches:bad.length,clockMismatches:clocks,first:bad.slice(0,10),own24:results.filter(r=>r.values[2]!==null&&r.values[2]!==undefined).map(r=>[r.room,r.watson])},null,1));}
