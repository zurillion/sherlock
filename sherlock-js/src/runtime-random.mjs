import {OriginalRandom,RandomInputsUnavailable,substituteDraw,substituteStream} from './random.mjs';
const compiled=new WeakMap();
function constants(data){
 if(compiled.has(data))return compiled.get(data);
 const source=data.randomInputs;if(source?.version!==1||source.source_sha256!==data.source_sha256)throw new RandomInputsUnavailable('Dati costanti della sorgente originale non disponibili.');
 const fixed=new Map(source.constants);for(const a of source.excludedWrites)fixed.delete(a);
 const value={source,fixed,npcBytes:new Map([...source.npcBytes,...source.ruleBytes])};compiled.set(data,value);return value;
}
// Functional input resolver. There is no CPU, full RAM array or snapshot
// fallback. Only immutable asset values are currently owned by this resolver.
// Each future mutable region must have an explicit logical-state projection.
export class RuntimeRandom {
 constructor(data,world){this.data=data;this.world=world;this.inputs=constants(data);}
 initialize(){const initial=this.inputs.source.historicalPrompt;this.world.random={version:1,profile:initial.profile,seed:initial.seed,cursor:initial.cursor,draws:0,trace:[]};}
 get available(){return Boolean(this.world.random);}
 read(address){
  if(!Number.isInteger(address)||address<0||address>65535)throw Error('Invalid random source address');
  // F4AE/F4CD/F4EC write the two scanline flags when a picture was drawn.
  if(this.world.display?.pictureWindow?.drawn&&(address===0xF48E||address===0xF48F))
   throw new RandomInputsUnavailable('Residuo del riempimento grafico non ancora ricostruito.',{address});
  if(this.projector){const projected=this.projector(address);if(projected!==null)return projected;}
  for(const range of this.inputs.source.ranges)if(address>=range.start&&address<range.start+range.values.length)return range.values[address-range.start];
  if(address>=0x4000&&address<0x5D80&&this.display){const value=this.display.read(address);if(value!==null)return value;}
  // The historical Watson host consumes quotations eagerly. In world-v5 the
  // domain projector owns this list: failed recipient resolution can retain
  // nodes, so an unknown head must never fall back to an invented zero.
  if(!this.world.npcs&&(address===0x9FEC||address===0x9FED))return 0;
  if(this.inputs.npcBytes.has(address)){
   if(this.world.scheduler.actors.some(a=>a.enabled&&![0,3].includes(a.id)))throw new RandomInputsUnavailable('Proiezione dei programmi degli altri NPC ancora da collegare.');
   return this.inputs.npcBytes.get(address);
  }
  if(this.inputs.fixed.has(address))return this.inputs.fixed.get(address);
  throw new RandomInputsUnavailable('Ingresso casuale originale non ancora ricostruito: $'+address.toString(16).toUpperCase().padStart(4,'0')+'. Il comando non è stato applicato.',{address});
 }
 chooseIndex(count,context){return count-1-this.absolute(count-1,context);}
 absolute(width,{mixOffset,actor=3,purpose='npc',operands=null,afterReadPair=null,textReturn=null,instruction=null}={}){
  const state=this.world.random;if(!state)throw new RandomInputsUnavailable('Stato casuale originale assente in questa partita precedente: salva e usa Riavvia.');
  if(state.model==='substitute'){
   // No memory is read: the outcome cannot depend on a projection that is
   // still missing, so a command is never refused for the random source.
   const seed=state.seed,result=substituteDraw(state,width);afterReadPair?.();
   const entry={actor,purpose,width,mixOffset,seed,cursor:0,reads:[],result,next_seed:state.seed,next_cursor:0,...(instruction?{instruction}:{})};
   state.trace.push(entry);if(state.trace.length>256)state.trace.shift();state.draws++;this.observer?.(entry,operands);return result;
  }
  const generator=new OriginalRandom(state),reads=[];
  const readInput=address=>{
   if(textReturn){
    if(address===textReturn.address)return textReturn.pointer&255;
    if(address===textReturn.address+1)return textReturn.pointer>>>8;
   }
   return this.read(address);
  };
  let result;try{result=generator.absolute(width,{mixOffset,inputs:({cursor,mixOffset})=>{
   this.inFlight={actor,cursor,operands,purpose};
   const second=(cursor+mixOffset+1)&65535,firstValue=readInput(cursor),secondValue=readInput(second);
   reads.push({address:cursor,value:firstValue},{address:second,value:secondValue});afterReadPair?.();return {first:firstValue,second:secondValue};
  }});}finally{this.inFlight=null;}
  state.trace.push({actor,purpose,width,mixOffset,seed:state.seed,cursor:state.cursor,reads,result,next_seed:generator.seed,next_cursor:generator.cursor});
  if(state.trace.length>256)state.trace.shift();state.seed=generator.seed;state.cursor=generator.cursor;state.draws++;return result;
 }
 static substituteState(seed){return {model:'substitute',stream:substituteStream(seed)};}
 percent(context){return this.absolute(99,context)+1;}
 static validate(state){
  if(state===null||state===undefined)return;
  if(state.model!==undefined&&(state.model!=='substitute'||state.profile!=='world-v5'||!Number.isInteger(state.stream)||state.stream<1||state.stream>0xFFFFFFFF))throw Error('Stato casuale JS non valido.');
  if(state.model===undefined&&state.stream!==undefined)throw Error('Stato casuale JS non valido.');
  if(state.version!==1||!['historical-prompt-watson-v4','world-v5'].includes(state.profile)||!Number.isInteger(state.seed)||state.seed<0||state.seed>255||!Number.isInteger(state.cursor)||state.cursor<0||state.cursor>65535||!Number.isSafeInteger(state.draws)||state.draws<0||!Array.isArray(state.trace)||state.trace.length>256)throw Error('Stato casuale JS non valido.');
 }
}
