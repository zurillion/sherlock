// One rule decides which object a phrase means and whether a command can be
// carried out. The original tries every candidate against the very check that
// later guards the execution (B191 with C929/C9BF), so a name is ambiguous,
// unusable or accepted only in relation to the requested action.
//  - `evaluate`: the check. As a preflight the attribute masks and the owner of
//    a taken object do not count (C79A); at execution they do.
//  - `resolve`: chooses the arguments, or names the reason of the failure.
//  - `refusal`/`explain`: the words of the two families of messages.
import {nodeWords} from './parser.mjs';
import {fitsContainer} from './objects.mjs';
import {RecordLists} from './record-arena.mjs';
import {UnsupportedFeature} from './world.mjs';
import {searchDescription} from './description-search.mjs';
import {balance,decodeMoney,encodeMoney,formatMoney} from './cab-economy.mjs';

const NONE=255,LITERAL=254,none=()=>({noun:0,qualifiers:[],relations:[]});
const low=id=>id&4095,wild=(typed,own)=>!typed||low(typed)===low(own);
// C471/C481: the state named by the first attribute bit that fails, for a mask
// asking the bits to be set and to be clear. Other bits have no word.
const MISSING=['UNLOCKED',null,'EMPTY',null,'OFF','CLOSED','DEAD'],PRESENT=['LOCKED',null,'FULL',null,'ON','OPEN'];
const HOLMES=0,CHINAMAN=1,OLD_MAN=100;

export class Resolution {
 constructor(game){this.game=game;this.models=game.data.actions;}
 get w(){return this.game.world;}
 model(action){return this.models.find(a=>a.id===action);}

 // B39D: first of the 54 models agreeing with the typed words. A missing word
 // agrees with everything; the two relations may come in either order.
 lookup(node){
   const [a,b]=node.groups,typed=[a?.relations[0],b?.relations[0],a?.relations[1],b?.relations[1]].filter(Boolean).slice(0,2),[first=0,second=0]=typed;
  for(const {id,wordReferences:[verb,one,two,modifier]} of this.models){
   if(!wild(node.modifier,modifier)||!wild(node.verb,verb))continue;
   if(wild(first,one)&&wild(second,two))return {action:id,relations:[first,second]};
   if(wild(first,two)&&wild(second,one))return {action:id,relations:[second,first]};
  }
  return {action:0,relations:[first,second]};
 }
 // B405: which noun phrase is the first argument. A relation belongs to the
 // phrase that follows it; without any, GIVE and PAY name the recipient first.
 arrange(node){
  const {action,relations}=this.lookup(node),model=this.model(action),groups=[node.groups[0]??none(),node.groups[1]??none()];
  if(!model)return {action,slots:[]};
  let normal;if(!relations[0])normal=Boolean(model.modelFlags[1]&32)===false;
  else{const inSecond=groups[1].relations.some(r=>r&&low(r)===low(relations[0]));normal=Boolean(model.modelFlags[0]&32)!==inSecond;}
  const order=normal?[0,1]:[1,0];return {action,slots:order.map(source=>({source,group:groups[source],typed:Boolean(groups[source].noun||groups[source].qualifiers.length)}))};
 }

 // C929: the actor's own rule, then the first object's, then the general one.
 header(action,args,actor){
  const c=this.game.data.argumentChecks,w=this.w;let at=null;
  if(args[0]<LITERAL){
   if(w.entity(actor).attributes&64)at=c.entities[actor]?.[action];
   if(!at&&this.model(action)?.classes[0]>=7)at=c.entities[args[0]]?.[action];
  }
  at??=this.model(action)?.rule;return at?c.headers[at]:null;
 }
 // C7A6. `soft` marks the one condition that only counts at execution.
 belongs(kind,id,actor){
  const w=this.w,e=w.entities[id];if(kind===7)return true;
  if(kind===12)return Boolean(e.attributes&64);
  if(!w.perceived(id,actor))return false;
  if(kind===8)return true;
  if(kind===9){if(e.rooms.length!==1||e.attributes&64||w.weight(id)>w.remainingCapacity(actor))return false;return this.carrier(id)===null||'soft';}
  if(kind===10)return w.owns(actor,id);
  if(kind===11)return e.rooms.length!==1;
  return Boolean(e.attributes&64);
 }
 carrier(id){const w=this.w;for(let p=w.entity(id).parent;p!==null;p=w.entity(p).parent)if(w.entity(p).attributes&64)return p;return null;}
 // C9BF. Returns null when the action is allowed, otherwise the reason.
 evaluate(action,args,actor,{execution=false,literals=[],restricted=false}={}){
  const meta=this.header(action,args,actor),w=this.w;if(!meta)return {reason:'plain'};
  if(meta.requiresLight&&w.dark(actor))return {reason:'dark'};
  for(let slot=0;slot<2;slot++){
   const kind=meta.classes[slot],id=args[slot];if(!kind)continue;
   if(kind<=4){
    if(kind<=2&&!(w.rooms[id].flags&128)||kind&1&&!w.rooms[w.roomOf(actor)].exits.some(e=>e.target===id))return {reason:'plain'};
    continue;
   }
   if(kind<=6){if(id!==LITERAL||Boolean(literals[slot]&128)!==(kind===6))return {reason:'plain'};continue;}
   if(id>=LITERAL)return {reason:'plain'};
   const member=this.belongs(kind,id,actor);if(!member||member==='soft'&&execution)return {reason:'plain'};
   if(execution)for(const {mode,mask}of meta.masks.find(m=>m.argument===slot+1)?.tests??[]){
    const bits=w.entity(id).attributes&mask;if([bits===mask,!mask||bits!==0,bits===0,bits!==mask][mode])continue;
    const failed=mode===0?mask&~bits:mode===1?0:bits,words=mode<2?MISSING:PRESENT,at=[0,1,2,3,4,5,6].find(i=>failed>>i&1);
    return words[at]?{reason:'state',id,word:words[at]}:{reason:'plain'};
   }
  }
  return this.condition(meta.predicate,action,args,actor,{literals,restricted});
 }
 condition(name,action,[first,second],actor,{literals,restricted}){
  const w=this.w,plain={reason:'plain'},refused=()=>restricted?{reason:'plain',refused:true}:null,when=ok=>ok?null:plain;
  switch(name){
   case null:case undefined:return null;
   case 'unrestricted':return refused();
   case 'never':return {reason:'never'};
   case 'exitOpen':case 'passageOpen':{
    const exits=w.rooms[w.roomOf(actor)].exits,edge=name==='exitOpen'?exits.find(e=>e.direction_id===action&&e.target):w.passage(w.roomOf(actor),first);
    if(!edge)return plain;if(restricted)return refused();
    if(w.entity(actor).parent!==null||!edge.target)return plain;
    const gate=edge.gate?w.entity(edge.gate):null;return when(!gate||gate.attributes&40&&gate.size>=w.entity(actor).size);
   }
   case 'notAroundActor':return when(!w.owns(first,actor)&&!w.owns(actor,first));
   case 'notCarriedByOthers':{const p=this.carrier(first);return when(p===null||p===actor);}
   case 'recipientCanCarry':return when(w.weight(first)<=w.remainingCapacity(second));
   case 'anotherPerson':return refused()??when(first!==actor);
   case 'fundsSuffice':{const funds=balance(w,actor);return when(funds!==null&&(funds&65535)>=decodeMoney(literals[0]&32767));}
   case 'fitsInside':return when(fitsContainer(w,w.entity(first),w.entity(second)));
   case 'actorIsHolmes':return when(actor===HOLMES);
   case 'actorIsChinaman':return when(actor===CHINAMAN);
   case 'actorIsOldMan':return when(actor===OLD_MAN);
   case 'aroundActor':return refused()??when(w.owns(first,actor));
   case 'canEnter':case 'canEnterCab':{
    if(restricted)return refused();
    if(w.owns(first,actor)||!(w.entity(first).properties&7))return plain;
    // DEE4 leaves HL at A034 when there is no room left, and CB6E calls it.
    if(!fitsContainer(w,w.entity(actor),w.entity(first)))return [HOLMES,CHINAMAN,OLD_MAN].includes(actor)?{reason:'crash'}:plain;
    if(name==='canEnter'||!w.npcs)return null;
    const customer=this.game.npcRuntime.serviceCustomer(first);
    return when(customer===null||w.entity(customer).properties&w.entity(actor).properties&0x70);
   }
   case 'isMoney':return when(w.entity(first).status&32);
   case 'canHail':return when(this.game.cab.available(w.entity(first),actor));
  }
  throw Error('Unknown argument condition '+name);
 }

 // C55A: the preflight of arguments chosen by a character's own program. A
 // missing second argument is acceptable when some object can fill it.
 passes(action,[first,second],actor){
  if(!this.model(action)?.classes[1]||second!==NONE)return !this.evaluate(action,[first,second],actor);
  return this.w.entities.some(e=>!this.evaluate(action,[first,e.id],actor));
 }

 // A4E0: the noun must be the noun; the qualifiers agree in either order. The
 // first qualifier cell of money holds its amount.
 matches(own,group){
  const [noun,a=0,b=0]=own,[p=0,q=0]=group.qualifiers;return wild(group.noun,noun)&&(wild(p,a)&&wild(q,b)||wild(p,b)&&wild(q,a));
 }
 entityMatches(e,group){return this.matches([e.noun,e.status&32?encodeMoney(e.pence):e.qualifiers[0],e.qualifiers[1]],group);}
 // B4C1/B568: what a noun phrase can stand for, in the order of the original.
 *candidates(model,slot,group,actor,after=null){
  const kind=model.classes[slot],w=this.w,anywhere=model.modelFlags[0]&1;
  if(kind===5){if(group.noun&0x8000&&after===null)yield LITERAL;return;}
  if(group.noun&0x8000)return;
  if(kind===4){for(let id=(after??0)+1;id<w.rooms.length;id++)if(this.matches(w.rooms[id].nameWords,group)&&(anywhere||w.rooms[w.roomOf(actor)].exits.some(e=>e.target===id)))yield id;return;}
  for(let id=(after??-1)+1;id<w.entities.length;id++)if(this.entityMatches(w.entities[id],group)&&(anywhere||w.perceived(id,actor)))yield id;
 }
 // B191. With `after` the search goes on past that argument, as ALL does.
 resolve(node,actor=this.game.actor,{restricted=false,collective=false,after=null}={}){
  const {action,slots}=this.arrange(node),model=this.model(action);if(!action)return {action,failure:'unknownVerb'};
  let [one,two]=slots;const [kind,other]=model.classes,literals=slots.map(s=>s.group.noun&0x8000?s.group.noun:0),out={action,slots,literals};
  let refused=0;const allowed=(a,b)=>{const r=this.evaluate(action,[a,b],actor,{literals,restricted});if(r?.refused)refused++;return !r;};
  if(!kind&&!other){const check=this.evaluate(action,[NONE,NONE],actor,{restricted});return check?{...out,failure:'refused',check,refused:Number(Boolean(check.refused))}:{...out,args:[NONE,NONE]};}
  // B1C6: TALK without a name continues with the last person addressed.
  const talk=action===46;if(talk&&!one.typed)one={...one,group:this.game.npcRuntime?.lastAddressee?.()??none()};
  const pair=Boolean(other),partners=a=>{const found=[];for(const b of this.candidates(model,1,two.group,actor))if(allowed(a,b)){found.push(b);if(model.singleSelection)break;}return found;};
  const search=()=>{
   if(!collective){
    if(this.candidates(model,0,one.group,actor).next().done)return {failure:'none',slot:0};
    if(pair&&this.candidates(model,1,two.group,actor).next().done)return {failure:'none',slot:1};
   }
   const found=[];for(const a of this.candidates(model,0,one.group,actor,after)){
    if(pair?partners(a).length!==1:!allowed(a,NONE))continue;
    found.push(a);if(collective||model.singleSelection)break;
   }
   if(!found.length)return {failure:'none',slot:0};if(found.length>1)return {failure:'which',slot:0};
   return {args:[found[0],pair?partners(found[0])[0]:NONE]};
  };
  let result=search();
  // B26D: nobody by that remembered name, so anybody present will do.
  if(result.failure==='none'&&talk&&!collective&&!slots[0].typed){one={...one,group:none()};result=search();}
  return {...out,...result,refused};
 }

 word(id){return this.game.word(low(id)).toUpperCase();}
 // B633/B62F: the model says which relation belongs to which argument.
 relations(action,slot){const [,one,two,modifier]=this.model(action).wordReferences;return [Boolean(one&0x2000)!==(slot===1)&&low(one),Boolean(modifier&0x8000)!==(slot===1)&&low(two)].filter(Boolean).map(r=>this.word(r));}
 typedName(group){return [...group.qualifiers,group.noun].filter(Boolean).map(n=>this.word(n)).join(' ');}
 described(group,actor){const w=this.w;return searchDescription(this.game.data,w,w.npcs?RecordLists.load(w.npcs.records):new RecordLists(),group,actor);}
 // The handlers B5D3–B84C, in the words of the lower window.
 explain(node,result,{found=false}={}){
  const {action,failure,slot,slots}=result,verb=this.word(node.verb),join=list=>list.filter(Boolean).join(' ');
  if(failure==='unknownVerb'){const words=nodeWords(node);return `I DO NOT KNOW THE VERB"${[words[1],words[0]&0x3FFF,...this.lookup(node).relations].filter(Boolean).map(id=>' '+this.word(id)).join('')}"`;}
  const phrase=slots[slot],relations=this.relations(action,slot),name=this.typedName(phrase.group);
  if(failure==='which')return phrase.typed?`WHICH ${name} ?`:join([verb,...relations])+' WHAT ?';
  const kind=this.model(action).classes[slot];if(kind===5||phrase.group.noun&0x8000)return "DON'T BE SILLY.";
  if(phrase.typed&&found)return `YOU CANNOT ${join([verb,...relations,'THE',name])}`;
  return `I SEE ${phrase.typed?'NO '+name:'NOTHING'} THAT YOU CAN ${join([verb,...relations])}`;
 }
 // CB43: the reason of a refused execution. Null when the original says nothing.
 refusal(action,args,check,{literals=[]}={}){
  const w=this.w,model=this.model(action);
  if(check.reason==='dark')return 'SORRY IT IS TOO DARK.';
  if(check.reason==='crash')throw new UnsupportedFeature('entrare dove non c’è più posto, come fa chi segue qualcuno: qui il programma originale esegue le proprie variabili come istruzioni, e si blocca o riparte');
  if(check.reason==='never')return this.game.text.render('680B').toUpperCase();
  if(check.reason==='state')return `${w.name(check.id).toUpperCase()} IS ${check.word}`;
  const actor=w.player;if(w.dark(actor,w.roomOf(actor),HOLMES))return 'SORRY IT IS TOO DARK.';
  if(model.modelFlags[0]&16)return null;
  const [verb,one,two,modifier]=model.wordReferences,[flags,modes]=model.modelFlags;
  const name=(slot)=>{const id=args[slot];if(!model.classes[slot]||id===undefined||id===NONE)return '';if(id===LITERAL)return formatMoney(decodeMoney(literals[slot]&32767)).toUpperCase();/* CB4A prints it as Holmes, whoever Holmes is dressed as. */if(id===HOLMES)return 'ME';return (model.classes[slot]<5?w.roomName(id):w.name(id)).toUpperCase();};
  const before=[flags&32&&one,modes&128&&two],after=[!(flags&32)&&one,!(modes&128)&&two],words=list=>list.filter(id=>id&&low(id)).map(id=>this.word(id));
  return `YOU CANNOT ${[low(modifier)&&this.word(modifier),this.word(verb),...(flags&8?[...words(before),name(0)]:[]),...(flags&4&&args[1]!==NONE&&args[1]!==undefined?[...words(after),name(1)]:[])].filter(Boolean).join(' ')}.`;
 }
}
