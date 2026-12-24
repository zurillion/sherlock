import {InputError,tokenWidth} from './lexer.mjs';
const clone=value=>structuredClone(value);
const emptyGroup=()=>({relations:[],noun:0,qualifiers:[]});
const node=()=>({verb:0,modifier:0,groups:[],subject:null,all:false,exclusion:false,quote:null});
const fail=()=>{throw new InputError('syntax_error','WHAT ?');};
const STATEMENTS=new Set(['blackmail','had','has','is','killed','visit','hated','examined','hid','owns','made']);
const CONTROLS=['quit','save','load','pause','print','noprint'];

// A functional grammar over lexical classes. There are no registers, opcodes,
// instruction addresses or simulated Z80 stacks in this parser.
export class Parser {
 constructor(lexer){this.lexer=lexer;this.dictionary=lexer.dictionary;}
 parse(raw,options={}){const lexed=this.lexer.scan(raw);return {...lexed,...this.unit(lexed.tokens,0,options)};}
 analyze(raw){
  const lexical=this.lexer.scan(raw),units=[];let index=0,mode=1;
  while(index<lexical.tokens.length&&lexical.tokens[index].type!==192){
   const unit=this.unit(lexical.tokens,index,{mode});if(unit.next<=index)fail();units.push(unit);index=unit.next;mode=unit.mode;
   for(const n of unit.nodes)for(const quote of n.quotes||(n.quote?[n.quote]:[]))try{quote.parsed=this.quoted(quote);}catch(error){if(error instanceof InputError)throw new InputError('quoted_syntax_error','WHAT ?', {units});throw error;}
  }
  return {...lexical,units,outcome:units.every(u=>u.outcome==='empty')?'empty':'ok'};
 }
 // One sentence. `wants` holds what the sentence may still receive; the rules
 // are asked in the order of the original (AAB2–AF66), because on odd input
 // the order decides whether the answer is WHAT ?, a repeated sentence or none.
 unit(tokens,start=0,{pending=null,mode=1,onNominal=null,onCount=null,onAll=null,onTokenStart=null,onPreviousClass=null,onMode=null,tokenBase=0x5B81,closeQuote=null}={}){
  onPreviousClass?.(null);
  const nodes=[],discarded=[],wants={verb:true,modifier:true,still:true,sentence:true,first:true,second:true};
  let index=start,tokenAt=start,current=null,workingMode=mode,relations=0,lastClass=null,allState=0,count=0,afterAnd=null;
  const setMode=value=>{workingMode=value;onMode?.(value);},setAll=value=>{allState=value;onAll?.(value);},setCount=value=>{count=value&255;onCount?.(count);};
  setAll(0);setCount(0);
  const fail=()=>{throw new InputError('syntax_error','WHAT ?',{partialNodes:clone(nodes)});};
  // Tokens read back from the line buffer carry their own address.
  const addressOf=i=>tokens[i]?.at??tokenBase+tokens.slice(0,i).reduce((n,t)=>n+tokenWidth(t.type),0);
  let token=null; // the token in hand and the class of the one before it
  const read=()=>{lastClass=token?token.type:null;tokenAt=index;token=tokens[index]||{type:192};if(tokens[index])onTokenStart?.(addressOf(index));index++;return token;};
  const unread=()=>{index=tokenAt;},meaning=t=>t?.word||this.dictionary.word(t?.value||0)?.stem;
  // AEEA: a new sentence follows the last one that is no exclusion; the
  // exclusions after it drop out of the chain.
  const open=()=>{while(nodes.at(-1)?.exclusion)discarded.push({before:nodes.length-1,node:clone(nodes.pop())});current=node();nodes.push(current);};
  const put=(slot,group)=>{while(current.groups.length<slot)current.groups.push(emptyGroup());current.groups[slot]=group;};
  const subjectOf=group=>({...emptyGroup(),noun:group?.noun||0,qualifiers:[...group?.qualifiers||[]]});
  const isStatement=t=>STATEMENTS.has(meaning(t));
  // AC24. `error` is the carry of the original, `found` its zero flag.
  const nominal=()=>{
   const group=emptyGroup(),publish=()=>onNominal?.(clone(group));publish();let opening=true,found=false;
   while(true){const t=read();
    if(t.type===128){if(!opening)return {group,error:true,found:true};opening=false;continue;}
    if(t.type===16||t.type===112){
     if(!opening)return {group,error:true,found:true};
     if(relations>=3||group.relations.length>=2)return {group,error:true,found:false};
     relations++;group.relations.push(t.value);publish();found=true;continue;
    }
    if(t.type===96){opening=false;found=true;if(group.qualifiers.length>=2)return {group,error:true,found:false};group.qualifiers.push(t.value);publish();continue;}
    if(t.type===80||t.type===240){group.noun=t.value;publish();read();return {group,error:false,found:true};}
    return {group,error:false,found};
   }
  };
  // AB91 and, among statements, ABF3.
  const statementVerb=()=>{read();if(token.type===128)read();if(!isStatement(token))return false;current.verb=token.value;wants.verb=false;read();return true;};
  const verb=()=>{
   if(workingMode===2)return statementVerb();
   wants.verb=wants.modifier=wants.still=true;
   while(true){const t=read();
    if(t.type===224)continue;
    if(t.type===0){if(!wants.modifier)fail();wants.modifier=false;current.modifier=t.value;continue;}
    if(t.type===32&&!wants.verb){
     if(wants.still){if(!wants.modifier)fail();wants.modifier=false;current.modifier=t.value;}
     else{/* ABDD: GO takes the place of any earlier modifier. */wants.modifier=false;wants.still=true;current.modifier=current.verb;current.verb=t.value;}
     continue;
    }
    if(t.type===48||t.type===64||t.type===32){if(t.type===64)wants.still=false;if(!wants.verb)fail();wants.verb=false;current.verb=t.value;continue;}
    return !wants.verb;
   }
  };
  const free=()=>{wants.verb=wants.modifier=wants.still=wants.first=wants.second=true;};
  const spoken=()=>{ // B049
   if(wants.verb){current.verb=this.dictionary.lookup('TALK').value;current.all=current.exclusion=false;wants.verb=false;}
   const tokenPointer=addressOf(index),from=index;let end=index;while(tokens[end]&&tokens[end].type!==192&&!(tokens[end].type===144&&tokens[end].value===0))end++;
   const inner=tokens.slice(from,end),quote={tokens:[...inner,{type:192,value:0,word:null}],source:inner.map(t=>t.source).join(' '),tokenPointer};
   // B05E stores the pointer before looking for the closing mark.
   (current.quotes??=[]).push(quote);current.quote=current.quotes[0];
   if(tokens[end]?.type===144){token=tokens[end];index=end+1;return;}
   // B085 looks for the closing mark without minding where the line ends.
   const found=closeQuote?.(tokenPointer);if(!found)fail();
   quote.closing=found.at;tokens=found.tokens;index=0;token={type:144,value:0};
  };
  const control=word=>{
   if(!wants.verb)fail();
   if(nodes.length>1||current.modifier)return {nodes:[],next:index,mode:workingMode,outcome:'control',control:word,late:true};
   if(pending&&!['quit','load'].includes(word))setCount(count+1);
   return {nodes:[],next:index,mode:workingMode,outcome:'control',control:word};
  };
  const done=result=>({tokens,mode:workingMode,...result});
  let lookahead=null,stage='sentence';
  open();
  sentences:while(true){
   if(stage==='sentence'){ // AABD–AB22
    if(pending){setMode(1);wants.sentence=false;}
    stage='predicate';
   }
   if(stage==='predicate'){
    const before=token;relations=0;
    if(workingMode===0){
     const saved=index,{group,found}=nominal();
     if(found&&!relations){setMode(2);current.subject=group;unread();}
     else{setMode(1);index=saved;}
     relations=0;token=before;
    }
    const known=verb();
    if(!known&&token.type===144&&workingMode!==2)stage='word';
    else if(!known&&token.type===160&&workingMode!==2)stage='and';
    else if(!known&&wants.sentence){
     if(count)fail();
     if(!pending){ // AB37: nothing before the full stop
      if(lastClass!==null||token.type!==176)fail();
      if(!current.subject)return done({nodes:[],next:index,outcome:'empty'});
      return done({nodes,next:index,outcome:'ok'});
     }
     stage='phrases';unread();
    }
    else if(known&&!wants.sentence){ // ACFB: a verb where none was due
     if(workingMode===2){if(!wants.first){wants.first=true;wants.sentence=true;current.subject=subjectOf(current.groups[0]);}}
     else if(pending)wants.sentence=true;
     else{
      // The new sentence has a verb of its own: the line goes back to the AND.
      // An exclusion already left the chain, and there the new one stays (AD40).
      if(!afterAnd.node.exclusion){lookahead=clone(current);nodes.pop();}
      index=afterAnd.index;setCount(afterAnd.count+1);token={type:176};break;
     }
     stage='phrases';unread();
    }
    else{stage='phrases';unread();}
   }
   if(stage==='phrases'||stage==='more'){ // AB4C, or AB52 after ALL, EXCEPT and a quotation
    while(true){
     const {group,error,found}=nominal();if(error)fail();
     if(!found)break;
     if(wants.first){wants.first=false;put(0,group);}else if(wants.second){wants.second=false;put(1,group);}else fail();
     unread();
    }
    if(token.type===176||token.type===192){setCount(count+1);break;}
    if(token.type===160)stage='and';
    else if(token.type===144)stage='word';
    else{ // AB6F: among statements a verb may begin the next one by itself
     if(workingMode!==2)fail();
     unread();if(!statementVerb())fail();unread();stage='and';
    }
   }
   if(stage==='word'){ // AFB3
    const word=token.value===0?'"':meaning(token);
    if(workingMode!==2){
     if(CONTROLS.includes(word))return done(control(word));
     if(word==='"'){spoken();stage='more';continue;}
     if(word==='all'){/* AFE8 wants the verb in this very sentence, or an answer. */if(wants.verb&&(count||!pending))fail();if(allState!==0)fail();setAll(1);current.all=true;stage='more';continue;}
     if(word==='but'){if(allState!==1)fail();setAll(2);open();current.exclusion=true;stage='more';continue;}
     if(!['he','it','they'].includes(word)||!wants.verb)fail();
     setMode(2);
    }
    else if(['because','therefore'].includes(word)){stage='and';continue;}
    else if(word==='that'){ // B0FD
     const at=nodes.indexOf(current),source=wants.sentence?current:nodes[at-1]||pending?.node;
     const subject=subjectOf(source?.groups[0]);if(wants.sentence){setCount(count+1);open();}
     current.subject=subject;free();stage='predicate';continue;
    }
    else if(!['he','it','they'].includes(word))fail();
    else if(wants.sentence)open(); // B13F
    current.subject={...current.subject||emptyGroup(),pronoun:word==='he'||current.subject?.pronoun==='he'?'he':'it'};free();stage='predicate';continue;
   }
   if(stage==='and'){ // ACCC
    wants.sentence=false;while(read().type===160);unread();
    afterAnd={index,count,node:current};
    // ACF5: once EXCEPT was read, every AND makes an exclusion of what it ends.
    if(allState===2)current.exclusion=true;else setCount(count+1);
    free();open();token={type:160};stage='sentence';
   }
  }
  // AB9F reads the separator, then AC33 rereads it in a simple WAIT.
  if(mode===1&&!pending&&start===0&&nodes.length===1&&token.type===176&&meaning({value:current.verb})==='wait'&&tokens[index]?.type===192)onPreviousClass?.(token.type);
  if(token.type===192)index=tokenAt;
  return done({...this.inherit(nodes,{pending,count,statements:workingMode===2}),next:index,outcome:'ok',...(lookahead?{lookahead}:{}),...(discarded.length?{discarded}:{})});
 }
 // AD6C–AE57. Omitted words are lent only once the whole sentence was read.
 inherit(nodes,{pending,count,statements}){
  const continuationAnswer=pending?clone(nodes[0]):null;
  // The first sentence of an answer completes the question, unless it has a verb.
  if(pending&&!nodes[0].verb&&!nodes[0].exclusion){
   const answer=nodes[0],merged=clone(pending.node);while(merged.groups.length<=pending.slot)merged.groups.push(emptyGroup());
   const target=merged.groups[pending.slot],source=answer.groups[0]||emptyGroup();
   if(!target.noun)target.noun=source.noun;for(const q of source.qualifiers)if(target.qualifiers.length<2)target.qualifiers.push(q);
   merged.all=merged.all||answer.all;if(answer.all)merged.allSlot=pending.slot;nodes[0]=merged;
  }
  const hasRelation=group=>Boolean(group?.relations.length),isEmpty=group=>!group||!group.noun&&!group.relations.length&&!group.qualifiers.length;
  const chain=nodes.filter(n=>!n.exclusion);
  for(let i=1;i<Math.min(count,chain.length);i++){
   const own=chain[i],previous=nodes[nodes.indexOf(own)-1];
   if(statements&&!own.subject?.pronoun&&isEmpty(own.subject)&&previous.subject)own.subject=clone(previous.subject);
   if(own.verb)continue;
   own.verb=previous.verb;if(previous.exclusion)own.exclusion=true;
   // AF04: a relation before the first noun belongs to the repeated sentence.
   // The new noun moves to the second place, unless that is taken.
   if(!hasRelation(previous.groups[0])||!isEmpty(own.groups[1]))continue;
   own.groups[1]={...clone(own.groups[0]||emptyGroup()),relations:[]};own.groups[0]=clone(previous.groups[0]);if(!own.modifier)own.modifier=previous.modifier;
  }
  // AE1F: the way back lends a second noun phrase to the sentence before. It
  // starts one pair too early, so the last sentence never lends its own.
  let overrun=false;
  for(let i=chain.length-2,left=count-1;i>=0&&left>0;i--,left--){const own=chain[i-1],next=chain[i];
   if(!hasRelation(next.groups[1]))continue;
   // For the same reason it goes one step past the first sentence: there it
   // would write over the system variables (A000–A009).
   if(!own){overrun=!next.verb&&!next.all;continue;}
   if(own.groups[1]?.noun||own.verb!==next.verb||own.all!==next.all)continue;
   own.groups[0]??=emptyGroup();own.groups[1]=clone(next.groups[1]);if(!own.modifier)own.modifier=next.modifier;
  }
  return {nodes,...(overrun?{overrun}:{}),...(continuationAnswer?{continuationAnswer}:{})};
 }
 // B8AA: one unit after another up to the C0 that stands for the closing mark.
 quoted(quote,{closeQuote=null,...options}={}){
  const units=[],readings=[];let tokens=quote.tokens,index=0,mode=0;options.onMode?.(0);
  try{do{
   const out=this.unit(tokens,index,{...options,mode,closeQuote,tokenBase:quote.tokenPointer});
   if(out.tokens===tokens&&out.next<=index&&out.outcome!=='empty')fail();
   const read=out.outcome==='empty'?[node()]:out.nodes;readings.push({nodes:read,lookahead:out.lookahead,discarded:out.discarded});units.push(...read);tokens=out.tokens;index=out.next;mode=out.mode;
  }while(index<tokens.length&&tokens[index].type!==192);}
  catch(error){if(error instanceof InputError)error.detail.partialNodes=[...units,...(error.detail.partialNodes||[])];throw error;}
  return {nodes:units,readings,mode,end:tokens[index]?.at};
 }
}

export function nodeWords(n){
 const words=Array(15).fill(0);words[0]=n.verb|(n.all?32768:0)|(n.exclusion?16384:0);words[1]=n.modifier;
 for(let i=0;i<n.groups.length;i++){const g=n.groups[i],p=2+5*i;words[p]=g.relations[0]||0;words[p+1]=g.relations[1]||0;words[p+2]=g.noun;words[p+3]=g.qualifiers[0]||0;words[p+4]=g.qualifiers[1]||0;}
 if(n.subject){words[12]=n.subject.noun||0;words[12]|=n.subject.pronoun==='he'?32768:n.subject.pronoun==='it'?16384:0;words[13]=n.subject.qualifiers[0]||0;words[14]=n.subject.qualifiers[1]||0;}
 return words;
}
