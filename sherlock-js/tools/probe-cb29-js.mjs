// JS counterpart of probe-cb29-producer.py: replay from the autonomous JS SAVE at checkpoint 3203
// and log every RuleResults transition (write, invalidate, predicate, ordinaryAction, begin,
// finish) with actor, tick, rule name and the published pair. Diagnostic only: prints a JSON
// summary on stdout and writes nothing unless --out is given.
import {readFile,writeFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {ClientSession} from '../src/session.mjs';
const read=async p=>JSON.parse(await readFile(new URL('../'+p,import.meta.url)));
const data=await read('data/game.json');
const trace=JSON.parse(gunzipSync(await readFile(new URL('../results/victory-route/victoria-extra-look-native-seed1.json.gz',import.meta.url))));
const save=JSON.parse(gunzipSync(await readFile(new URL('../results/train-countryside-font/pre-wait-js-save.json.gz',import.meta.url))));
const session=new ClientSession(data);await session.request('load',{save});
const game=session.game,rt=game.npcRuntime,rr=rt.ruleResults,log=[];
const hex=v=>v==null?null:v.toString(16).toUpperCase().padStart(4,'0');
const pair=()=>rr.values.map(hex);
let stack=[];
const wrap=(name,fn)=>function(...args){const before=pair(),out=fn.apply(this,args);
 log.push({op:name,tick:game.world.tick,actor:rt.state?.currentActor??null,rule:name==='begin'||name==='predicate'?args[0]:undefined,before,after:pair()});return out;};
for(const k of ['write','invalidate','ordinaryAction','finish'])rr[k]=wrap(k,rr[k].bind(rr));
const begin=rr.begin.bind(rr);rr.begin=(name,actor)=>{const out=begin(name,actor);log.push({op:'begin',tick:game.world.tick,actor,rule:name,kind:out?.kind??null,after:pair()});return out;};
const predicate=rr.predicate.bind(rr);rr.predicate=(name,meta,actor,args)=>{predicate(name,meta,actor,args);log.push({op:'predicate',tick:game.world.tick,actor,rule:name,args,after:pair()});};
let job;const limit=Number(process.argv[2]??3281);
for(let index=3204;index<=limit;index++){const row=trace.steps[index];
 const operation=row.command===null?'continue-command':row.command.startsWith('WAIT UNTIL')?'start-command':'command';
 const out=session.request(operation,row.command===null?{job}:{command:row.command});job=out.job;
 if(out.state.analysis.outcome==='not_translated'){console.log(JSON.stringify({stopped:index,missing:hex(out.state.analysis.missing_address),clock:out.state.clock.label,tail:log.slice(-40)},null,1));process.exit(0);}
}
console.log(JSON.stringify({completed:limit,pair:pair(),tail:log.slice(-40)},null,1));
