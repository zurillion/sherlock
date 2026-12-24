import {nameCapital} from './output-capitalization.mjs';
import {encodeMoney} from './cab-economy.mjs';
import {UnsupportedFeature,joinList,DIRECTION_NAMES} from './world.mjs';

// Compressed prose has been decoded to JSON data by the offline build step.
// This renderer interprets semantic text operations, not CPU instructions.
export class Text {
 constructor(data,dictionary,world,{chooseIndex}={}){this.data=data;this.dictionary=dictionary;this.world=world;this.chooseIndex=chooseIndex;}
 // A88C/A8B5 retain the last emitted dictionary descriptor, including its
 // context nibble. Suppressed dictionary output and literal characters keep it.
 setQualifierMode(value){if(this.world.npcs)this.world.npcs.nameQualifierMode=value;}
 roomName(id,{reset=true}={}){if(reset)this.setQualifierMode(0);const mode=this.world.npcs?.nameQualifierMode;if(!reset&&this.world.npcs&&mode==null)throw new UnsupportedFeature('modo dei qualificatori del nome locazione');return this.world.roomName(id,{short:mode!=null&&mode!==0});}
 rememberDictionaryReference(value){if(this.world.npcs)this.world.npcs.dictionaryReference=value;}
 // B633/B62F select the two trailing model words of the6894 rejection.
 // Missing slots are real zero descriptors: A887 stores them before testing
 // the offset. Preserve the raw mode/metadata bits of selected model words.
 rejectionDictionaryWords(action,slot=0){
  const model=this.data.actions.find(a=>a.id===action),refs=model?.wordReferences;
  if(!refs||refs.length!==4||![0,1].includes(slot))return null;
  const invert=slot===1;
  return [Boolean(refs[1]&0x2000)!==invert?refs[1]:0,Boolean(refs[3]&0x8000)!==invert?refs[2]:0];
 }

 // A37D emits the modifier first and the main model word last. With
 // a direction's no-argument model, A3E2 goes straight to the terminator.
 // A880 strips model metadata before A887 stores the descriptor.
 directionRejectionReference(action){
  if(!Number.isInteger(action)||action<1||action>10)return null;
  const model=this.data.actions.find(a=>a.id===action),reference=model?.wordReferences?.[0],flags=model?.modelFlags?.[0];
  if(!Number.isInteger(flags)||flags<0||flags>255||flags&12||!Number.isInteger(reference)||reference<0||reference>65535)return null;
  return reference&4095;
 }

 // D3D5/D3E8 names: qualifier descriptors use context4 (inflected),
 // noun context5 uses the stem. The raw suffix bytes precede AA14 case conversion.
 rawEntityName(id,{indefinite=false}={}){
  const e=this.world.entity(id),parts=[];
  if(!(e.noun&32768))parts.push((indefinite?['the','a','an','some']:['the','the','the','some'])[(e.noun>>>12)&3]);
  for(const [i,ref]of e.qualifiers.entries())if(ref&&!(ref&32768)&&!(i===0&&(e.status&32))){const word=this.dictionary.word(ref);if(!word)return null;parts.push(word.stem+(['S','ES','IES','\bIES','D','ING','ED','\bING','LY'][word.suffix]||''));}
  const noun=this.dictionary.word(e.noun);if(!noun)return null;parts.push(noun.stem);
  return ' '+parts.join(' ');
 }
 // Scene lists use the same name formatter as D3D5. Record its raw
 // dictionary operations separately from displayed capitalization/inflection.
 traceNameBuffer(trace,id,name,start,{indefinite=false}={}){
  if(trace)this.traceRawName(trace,this.rawEntityName(id,{indefinite}),name,start);
 }
 traceRawName(trace,raw,name,start){
  if(raw===null)return;
  let normalized='';for(const c of raw.trimStart()){if(c==='\b')normalized=normalized.slice(0,-1);else normalized+=c;}
  // Dynamic or shortened names without a matching contract stay unknown.
  if(normalized.toLowerCase()!==name.toLowerCase())return;
  trace.push({kind:'raw-text-buffer',start,end:start+name.length,events:Array.from(raw,c=>({c,known:true}))});
 }
 directionalMovement(name,direction,{relocatingActor=null}={}){
  const word=DIRECTION_NAMES[direction],prefix=name[0].toUpperCase()+name.slice(1)+' goes ';
  const text=prefix+word+'.';
  // CA76/A323 buffers the dictionary direction before printing the period.
  const scene_trace=[{kind:'raw-text-buffer',start:prefix.length,end:text.length,affectsStack:false,
   events:Array.from(' '+word+'.',c=>({c,known:true}))}];
  // A3A5 passes the direction's model word last: A88C stores it, then
  // A8B5 stores the same descriptor while the word is flushed. Nothing
  // later in the sentence (the period) is a dictionary word.
  const reference=this.directionRejectionReference(direction);
  if(reference!==null)scene_trace.push({kind:'final-dictionary-reference',value:reference});
  // In the relocation announcement, CA76 formats the qualified subject
  // before the verb. C388's frame for the first word is 5D2A.
  const mover=relocatingActor===null?null:this.world.entity(relocatingActor);
  if(mover?.person&&(mover.noun&32768)&&name.split(' ').length===2){
   this.traceNameBuffer(scene_trace,relocatingActor,name,0);
   const raw=scene_trace.find(e=>e.kind==='raw-text-buffer'&&e.start===0);
   if(!raw)return {kind:'narrative',text,scene_trace};
   raw.affectsStack=false;
   const split=name.indexOf(' ');
   scene_trace.push({kind:'relocation-person-prefix',parent:relocatingActor,start:0,end:split,frame:0x5D2A,spaceAfter:true});
   scene_trace.push({kind:'relocation-person-noun',start:split+1,end:name.length,frame:0x5D38});
   scene_trace.push({kind:'relocation-person-verb',start:name.length+1,end:name.length+5,frame:0x5D3A});
  }else if(mover){
   // D3D5 still writes the subject's raw dictionary bytes through A9D7.
   // Only the buffer is projected here: these subjects' C388 frames are
   // not reconstructed.
   this.traceNameBuffer(scene_trace,relocatingActor,name,0,{indefinite:Boolean(mover.person)});
   const raw=scene_trace.find(e=>e.kind==='raw-text-buffer'&&e.start===0);
   if(raw)raw.affectsStack=false;
  }
  return {kind:'narrative',text,scene_trace};
 }
 greeting(actor,context={}){return this.render('6920',{...context,actor});}
 examinePreservesLowScratch(description){
  // DF49/DF5B's ordinary inspection stays above $5D1E at its deepest
  // announcement glyph. Flat description text is shallower; each nested
  // text invocation adds at most six bytes. Up to two such levels still
  // stay above the low renderer cells through $5D15.
  // Unknown token contracts or deeper invocations remain conservative.
  const flat=new Set(['word','literal','end','endLine','endSentence','newline','backspace','toggleUpper','noop']);
  const visit=(id,depth,seen)=>{if(depth>2||seen.has(id)||!this.data.texts[id])return false;const next=new Set([...seen,id]);return this.data.texts[id].every(t=>flat.has(t.op)||['call','jump'].includes(t.op)&&visit(t.text,depth+1,next));};
  return !description||visit(description,0,new Set());
 }
 render(id,context={}){
  const w=this.world,actor=context.actor??w.player,object=context.object??actor,other=context.other??actor;
  const sourceCase=(context.bufferSink||context.captureBuffer||context.sink)?w.display:null;
  let result='',capitalize=context.continued!==true,force=sourceCase?.forceUppercase===1,depth=0,argumentsUsed=0,mixOffset=context.mixOffset??null,inChoice=false,pending='',pendingCap=true;const fragments=[];
  const remember=value=>{if(context.bufferVisible!==false)this.rememberDictionaryReference(value);};
  const properCapital=(proper=true)=>{if(w.display&&(context.bufferSink||context.sink))w.display.capitalizationFlag=nameCapital(w.display.capitalizationFlag,proper);};
  const dictionaryCapital=()=>{if(w.display&&context.bufferVisible!==false&&context.sink)w.display.capitalizationFlag=1;};
  let nameBuffer=false;
  const feed=(text,{raw=text,dict=false,buffer=true,rawNameKnown=false}={})=>{if(buffer&&(context.bufferSink||context.captureBuffer)&&(!(dict||nameBuffer)||context.bufferVisible!==false))for(const c of String(nameBuffer?String(raw).toLowerCase():raw))(context.bufferSink||context.captureBuffer)(c,{known:!nameBuffer||rawNameKnown});for(let c of String(text)){
   if(c==='\b'){result=result.slice(0,-1);pending=pending.slice(0,-1);context.sink?.(c);continue;}
   if([' ','\n','\r','"'].includes(c))pending='';
   else{if(!pending)pendingCap=capitalize;pending+=c;}
   if(/[A-Z]/.test(c))c=c.toLowerCase();
   if(c==='"'){result+=' ';context.sink?.(' ');}
   if(c==='.'||c==='"')capitalize=true;
   else if(/[a-z]/.test(c)&&(capitalize||force)){c=c.toUpperCase();capitalize=false;}
   result+=c;context.sink?.(c);
  }};
  const name=(id,be=false)=>w.name(id,{indefinite:Boolean(w.entity(id).person)})+(be?(id===0?' are':' is'):'');
  // Outside an announcement (A2E4) A7EB takes the indefinite table. D3F3
  // keeps the capital for people; D405 (a name in the text's own data) does not.
  const feedName=(id,be=false,actorToken=false,{indefinite=false,direct=false}={})=>{const previousNameBuffer=nameBuffer;nameBuffer=true;try{
   feed(' ');const e=w.entity(id);
   if((e.person||direct)&&(e.noun&32768)&&id!==0){const parts=w.name(id).split(' ');
    // D442/A815 decode the proper noun's dictionary stem before case
    // conversion. Leave unresolved qualifiers on the conservative path.
    const emitNoun=()=>{const last=parts.at(-1),stem=this.dictionary.word(e.noun)?.stem;
     feed(last,{rawNameKnown:stem===last.toLowerCase()});};
    // The qualifiers (Inspector, Mrs, Major Percival) are dictionary stems
    // too: A9D7 stores them lowercase, with no suffix, before AA14.
    const qualifierWords=e.qualifiers.filter((ref,i)=>ref&&!(ref&32768)&&!(i===0&&(e.status&32)));
    const emitQualifier=(part,i)=>{const word=qualifierWords.length===parts.length-1?this.dictionary.word(qualifierWords[i]):null;
     feed(part,{rawNameKnown:Boolean(word)&&!['S','ES','IES','\bIES','D','ING','ED','\bING','LY'][word.suffix]&&word.stem===part.toLowerCase()});};
    // In the prefab TELL path, the actor-name prefix flushes while the
    // nested name call is active. Its last noun is flushed after return.
    if(actorToken&&context.actorNamePrefix&&parts.length>1){context.actorNamePrefix(()=>{for(const[i,part]of parts.slice(0,-1).entries()){if(i)feed(' ');capitalize=true;emitQualifier(part,i);properCapital(Boolean(e.attributes&64));}feed(' ');});capitalize=true;emitNoun();properCapital(Boolean(e.attributes&64));}
    else for(const [i,part] of parts.entries()){if(i)feed(' ');capitalize=true;
     if(i===parts.length-1)emitNoun();else emitQualifier(part,i);properCapital(Boolean(e.attributes&64));}if(be)feed(' is');}
   else if(actorToken&&context.actorNamePrefix&&id!==w.player){const parts=w.name(id,{indefinite:Boolean(e.person)}).split(' ');context.actorNamePrefix(()=>{feed(parts.slice(0,-1).join(' '));feed(' ');});feed(parts.at(-1)+(be?' is':''));}
   else{
    const visibleName=indefinite?w.name(id,{indefinite:true}):name(id),trace=[];
    this.traceNameBuffer(trace,id,visibleName,0,{indefinite:indefinite||Boolean(e.person)});
    const raw=trace[0]?.events.map(event=>event.c).join('').trimStart();
    feed(visibleName,{raw:raw??visibleName,rawNameKnown:raw!==undefined});
    if(be)feed(id===0?' are':' is');
   }if(e.noun&4095)remember(0x5000|(e.noun&4095));if(be)remember(id===0?0x007A:0x0485);}finally{nameBuffer=previousNameBuffer;}
  };
  const emit=t=>{
   switch(t.op){
    case 'word':{mixOffset=t.randomContext??null;remember(t.randomContext??null);if(t.id){const delimiter=()=>feed(' ',{dict:true});if(context.refusalWord&&[611,1504].includes(t.id))context.refusalWord(delimiter);else delimiter();if(t.capitalized){capitalize=true;dictionaryCapital();}const word=this.dictionary.word(t.id);if(!word)throw Error('Invalid text word');const inflected=t.form==='inflected'||(t.form==='actor'&&actor!==0)||(t.form==='object'&&object!==0);feed(inflected?word.form:word.stem,{dict:true,raw:word.stem+(inflected?(['S','ES','IES','\bIES','D','ING','ED','\bING','LY'][word.suffix]||''):'')});}if(t.end==='sentence')feed('.\n');if(t.end==='line')feed('\n');break;}
    case 'literal':feed(t.text);break;
    case 'call':case 'jump':{
     const jump=t.op==='jump';
     mixOffset=t.relativeOffset===undefined?null:(t.relativeOffset-Number(jump))&65535;
     walk(t.text);
     return jump;
    }
    case 'choice':{
     if(typeof this.chooseIndex!=='function')throw new UnsupportedFeature('selezione casuale del testo: sorgente originale e stato globale non ancora ricostruiti');
     // A6D1/A6D2 are shared scratch fields. Nested selections overwrite the
     // enclosing loop; a conventional recursive choice is not equivalent.
     if(inChoice)throw new UnsupportedFeature('selettore di testo annidato e contatori condivisi');
     if(mixOffset===null)throw new UnsupportedFeature('contesto originale della selezione del testo');
     const index=this.chooseIndex(t.options.length,{actor,object,other,mixOffset,fragment:fragments.at(-1),token:t,context});
     if(!Number.isInteger(index)||index<0||index>=t.options.length)throw Error('Invalid original text choice');
     inChoice=true;const jump=emit(t.options[index]);inChoice=false;return jump;
    }
    case 'nameArgument':{const id=context.nameArguments?.[argumentsUsed++];if(!Number.isInteger(id))throw new UnsupportedFeature('nome nella memoria delle informazioni');
     // D405 does not look at the money flag that D3FD honours: it takes the sum
     // for the first qualifier and prints whatever the dictionary holds there.
     {const e=this.world.entity(id),sum=e.money?encodeMoney(e.pence):0;if(!(sum&0x8000)&&(sum&0x0FFF))throw new UnsupportedFeature('nome dei soldi: l’originale legge la somma come una parola del dizionario');}
     if(t.nameMode==='full')this.setQualifierMode(0);feedName(id,false,false,{indefinite:true,direct:true});break;}
    case 'argumentIs':{const id=context.nameArguments?.[argumentsUsed++];if(!Number.isInteger(id))throw new UnsupportedFeature('nome con copula nell’argomento di testo');this.setQualifierMode(1);feedName(id,true);mixOffset=id===0?0x007A:0x0485;remember(mixOffset);break;}
    case 'relationArgument':{const f=context.fact;if(!f)throw new UnsupportedFeature('relazione nella memoria delle informazioni');feedName(f.subject,false,false,{indefinite:true});const id=this.data.informationRules.predicates[f.predicate-1];feed(' ');const word=this.dictionary.word(id??93);if(!word)throw new UnsupportedFeature('predicato delle informazioni');feed(actor===0?word.stem:word.form);feedName(f.object,false,false,{indefinite:true});mixOffset=id;break;}
    case 'textArgument':{
     mixOffset=context.argumentContexts?.[argumentsUsed]??null;
     const id=context.textArguments?.[argumentsUsed++];
     if(typeof id!=='string')throw new UnsupportedFeature('argomento di testo della conversazione');
     walk(id);break;
    }
    case 'compose':{
     this.setQualifierMode(0); // A37D/A37E, before any model words or arguments.
     remember(null); // Model-only words without a resolved argument remain unowned.
     const action=context.action,model=this.data.actions.find(a=>a.id===action),args=context.args||[255,255];
     if(!model)throw new UnsupportedFeature('testo dell’ordine NPC '+action);
     if(w.npcs)w.npcs.modelFlags=model.modelFlags?[...model.modelFlags]:[null,null]; // A38B, no restore on return.
     const roomName=id=>{const r=w.rooms[id],proper=Boolean(r.nameWords[0]&32768),parts=[];if(!proper)parts.push({text:({0:'the',4096:'a',8192:'an',12288:'some'})[r.nameWords[0]&12288]});for(const v of r.nameWords.slice(1).filter(Boolean)){const word=this.dictionary.word(v);parts.push({text:word.form,raw:word.stem+(['S','ES','IES','\bIES','D','ING','ED','\bING','LY'][word.suffix]||'')});}parts.push({text:this.dictionary.word(r.nameWords[0]).stem});
      const word=part=>{if(proper)capitalize=true;feed(part.text,{dict:true,raw:part.raw??part.text});if(proper)properCapital();};
      // A3DE/A745/A7BA/D405: the qualified proper room prefix is flushed
      // inside the name call (frame5D32 in the verified CE13 order).
      // The final noun remains buffered and flushes after that call returns.
      if(context.roomNamePrefix&&proper&&parts.length>1){context.roomNamePrefix(()=>{for(const part of parts.slice(0,-1)){feed(' ',{dict:true});word(part);}feed(' ',{dict:true});});word(parts.at(-1));}
      else{context.unknownRoomName?.();for(const part of parts){feed(' ',{dict:true});word(part);}}
      remember(0x5000|(r.nameWords[0]&4095));};
     const argument=(id,slot)=>{if(id===255)return;if([18,27,29,30].includes(action)||action===45&&slot===1)roomName(id);else feedName(id);};
     // A3A9/A3EF puts TELL ABOUT's relation between its two arguments;
     // A3C8/A3CE prints "me" when the first argument is the speaker.
     if(action===47||action===48){feed(' tell',{dict:true});if(args[0]===actor)feed(' me',{dict:true});else argument(args[0],0);if(action===48)feed(' about',{dict:true});argument(args[1],1);feed('.');break;}
     if(model.words[3]){feed(' ',{dict:true});feed(model.words[3],{dict:true});}feed(' ',{dict:true});feed(model.words[0],{dict:true});if(model.words[1]){feed(' ',{dict:true});feed(model.words[1],{dict:true});}if(args[0]===actor)feed(' me',{dict:true});else argument(args[0],0);if(model.words[2]){feed(' ',{dict:true});feed(model.words[2],{dict:true});}argument(args[1],1);feed('.');break;
    }
    case 'time':return w.timeClass()===t.value&&emit(t.token);
    case 'actorName':this.setQualifierMode(0);feedName(actor,false,true);break;
    case 'objectName':this.setQualifierMode(1);if(context.objectNameEntry)context.objectNameEntry(()=>feedName(object));else feedName(object);break;
    case 'otherName':this.setQualifierMode(1);feedName(other);break;
    case 'actorIs':this.setQualifierMode(0);feedName(actor,true);mixOffset=actor===0?0x007A:0x0485;remember(mixOffset);break;
    case 'objectIs':this.setQualifierMode(1);feedName(object,true);mixOffset=object===0?0x007A:0x0485;remember(mixOffset);break;
    case 'actorPossessive':feed(actor===0?'your':'his',{dict:true});mixOffset=actor===0?0x09F2:0x0414;remember(mixOffset);break;
    case 'objectPossessive':feed(object===0?'your':'his',{dict:true});mixOffset=object===0?0x09F2:0x0414;remember(mixOffset);break;
    case 'newline':feed('\n');break;
    case 'endLine':mixOffset=mixOffset===null?null:0x6000|(mixOffset&255);feed('\n');break;
    case 'endSentence':mixOffset=mixOffset===null?null:0x3000|(mixOffset&255);feed('.\n');break;
    case 'backspace':feed('\b');break;
    case 'toggleUpper':{
     force=!force;
     // Token 1B changes a shared latch, even when the output is hidden.
     if(sourceCase?.forceUppercase!=null)sourceCase.forceUppercase^=1;
     // A9B7 buffers a whole word, including punctuation. AA59 reads the
     // case mode only when its following delimiter flushes that buffer.
     // A toggle before that delimiter therefore also affects this suffix.
     const buffered=pending;if(buffered){for(let i=0;i<buffered.length;i++){result=result.slice(0,-1);context.sink?.('\b');}capitalize=pendingCap;pending='';feed(buffered,{buffer:false});}break;
    }
    case 'end':case 'noop':break;
    default:throw new UnsupportedFeature('operazione di testo '+t.op);
   }
  };
  const walk=key=>{if(++depth>24)throw Error('Text recursion');const tokens=this.data.texts[key];if(!tokens)throw Error('Unknown text fragment '+key);fragments.push(key);for(const t of tokens)if(emit(t))break;fragments.pop();depth--;};
  walk(id);return result.replace(/[ \t]+/g,' ').replace(/ *\n */g,'\n').trim();
 }
 scene({full=true,room=this.world.roomOf(),remote=false,mark=true,trace=null,source='look',perceptionRoom,ordinaryLook=true}={}){
  const w=this.world,r=w.rooms[room],text=[],actorName=remote&&w.entity(w.player).parent!==null?w.name(w.entity(w.player).parent).replace(/^./,c=>c.toUpperCase()):w.player===0?'You':w.name(w.player,{indefinite:true}).replace(/^./,c=>c.toUpperCase()),actorIs=actorName+(w.player===0?' are':' is');w.lastListed=[];
  // D1A3 gives the subject back before the list of the room (D4A7).
  const lister=remote?w.player===0?'You':w.name(w.player,{indefinite:true}).replace(/^./,c=>c.toUpperCase()):actorName;
  // A cab describes the new place while A00A still holds the one it left; a
  // train has already changed it.
  const seenFrom=source.startsWith('cab-')?perceptionRoom:undefined;
  const briefDark=!full&&w.dark(w.player,seenFrom);
  const parent=remote?null:w.entity(w.player).parent;
  if(trace&&source==='look'&&parent!==null&&this.data.pictures[room]&&w.entity(parent).name.includes('train'))trace.push({kind:'train-platform-look'});
  // D526's recursive list frame adds six bytes per level. A LOOK enters
  // D102 four bytes shallower than CA9E's movement notification; describing
  // fellow passengers in D113 adds two bytes relative to the room list.
  // D1B2's brief scene skips D102's three pushes and D113's call (8 bytes).
  const entryOffset=['look','cab-departure','cab-departure-urgent'].includes(source)?4:full?0:8;
  const listFrame=depth=>0x5D18+entryOffset-(parent!==null?2:0)-6*depth;
  const list=parent=>w.entities.filter(e=>e.parent===parent&&e.id!==w.player&&e.rooms.length<2&&!w.owns(e.id,w.player)&&w.perceived(e.id,w.player,seenFrom));
  const renderChildren=(parent,depth=0)=>{
   const children=list(parent);if(!children.length)return;
   const names=children.map(e=>{this.setQualifierMode(0);return w.name(e.id,{indefinite:true});});
   let prefix;
   // A414 leaves the final exit/passage noun buffered. The room-list
   // introduction provides its delimiter, then SEE flushes in the first
   // object's naming call. AND is a separate dictionary invocation.
   if(parent===null){const previous=text.join(' '),tail=previous.match(/\S+$/);if(trace&&tail&&/^(Visible exits are |To the |Above |Below )/.test(text.at(-1)))trace.push({kind:'room-list-delimits-exits',start:previous.length-tail[0].length,end:previous.length,frame:listFrame(depth)-(w.player!==0&&source==='arrival'&&full?4:2)});prefix=lister+' can see ';const start=text.join(' ').length+(text.length?1:0);text.push(prefix+joinList(names)+'.');
    if(trace)trace.push({kind:'room-list-see',start:start+prefix.length-4,end:start+prefix.length-1,frame:listFrame(depth)+((children[0].noun&32768)?4:2)});
    if(trace){let offset=0;const inventory=joinList(names),conjunction=inventory.lastIndexOf(' and ');if(conjunction>=0)trace.push({kind:'root-list-conjunction',start:start+prefix.length+conjunction+1,end:start+prefix.length+conjunction+4,frame:listFrame(depth)+((children.at(-1).noun&0x8000)?4:2)});for(const [i,item] of names.entries()){offset=inventory.indexOf(item,offset);const length=item.lastIndexOf(' ');if(length>0)trace.push({kind:'root-object-prefix',parent:children[i].id,start:start+prefix.length+offset,end:start+prefix.length+offset+length,frame:listFrame(depth)+4,spaceAfter:true,spaceClearFrame:listFrame(depth)+8});this.traceNameBuffer(trace,children[i].id,item,start+prefix.length+offset,{indefinite:true});offset+=item.length;}}
   }
   else{const container=w.entity(parent);if(container.person){
    const start=text.join(" ").length+(text.length?1:0),name=w.name(parent,{indefinite:true}); // A2AA and A027 are clear: A7EB takes the indefinite table
    // The last noun of the preceding list is still buffered. The first
    // literal name argument of this carrying phrase flushes it, including
    // its trailing space, before the carrier's own name is printed.
    const previous=text.join(' '),tail=previous.match(/\S+$/);
    if(trace&&tail)trace.push({start:previous.length-tail[0].length,end:previous.length,kind:'list-tail-delimited-by-carrier',parent,frame:listFrame(depth)-20,spaceAfter:true});
    if(trace)trace.push({start,end:start+name.length,kind:'carrying-name',parent,depth,frame:listFrame(depth)});
    if(trace)trace.push({start:start+name.length+1,end:start+name.length+3,kind:'carrying-is',parent,depth,frame:listFrame(depth)});
    const policeLookCarrying=Boolean(w.display)&&source==='look'&&w.entity(w.player).parent===109&&parent===3&&depth===1;
    if(trace)trace.push({start:start+name.length+4,end:start+name.length+12,
      kind:policeLookCarrying?'police-cab-look-carrying':'carrying-verb',parent,depth,
      frame:policeLookCarrying?0x5D1A:listFrame(depth)+2});
    // D526 names the carried objects after the carrying verb. Their article
    // and qualifiers flush through D3E8/A815; a wrapped article can reach
    // working fields that the verb itself never touches.
    let offset=0;const inventory=joinList(names),conjunction=inventory.lastIndexOf(' and ');
    if(trace&&conjunction>=0)trace.push({kind:'contents-list-conjunction',start:start+name.length+13+conjunction+1,end:start+name.length+13+conjunction+4,frame:listFrame(depth)+2});
    if(trace)for(const [i,item] of names.entries()){offset=inventory.indexOf(item,offset);const prefix=item.lastIndexOf(' ');if(prefix>0)trace.push({start:start+name.length+13+offset,end:start+name.length+13+offset+prefix,kind:'carried-object-prefix',parent:children[i].id,frame:listFrame(depth)+4,spaceClearFrame:listFrame(depth)+8,spaceAfter:true});this.traceNameBuffer(trace,children[i].id,item,start+name.length+13+offset,{indefinite:true});offset+=item.length;}
    text.push(name+' is carrying '+joinList(names)+'.');
    // A97C/A990 decode the final carried noun; 105 controlled rooms, pictured or not, keep the same frame.
    if(trace&&w.display&&source==='look'&&children.at(-1).id===25)
     trace.push({kind:'last-carried-dictionary-reference',end:text.join(' ').length,value:0x5000|(children.at(-1).noun&4095),word:names.at(-1).split(' ').at(-1)});
   }else{const relation=({1:'In',2:'On',3:'Behind',4:'Under',5:'Tied to'})[container.properties&7]||'In',name=w.name(parent),start=text.join(' ').length+(text.length?1:0);
    prefix=`${relation} ${name} there ${children.length===1?'is':'are'} `;
    if(trace){const nameEnd=start+relation.length+1+name.length;trace.push({kind:'container-relation',start,end:start+relation.length+1,frame:listFrame(depth)-2});trace.push({kind:'container-name',parent,start:start+relation.length+1,end:nameEnd,frame:listFrame(depth)});
     // D5C1/68D9 flushes THERE at the name's depth; the copula is two
     // bytes shallower. A wrapped THERE can reach the low working cells.
     trace.push({kind:'container-there',start:nameEnd+1,end:nameEnd+6,frame:listFrame(depth)});
     trace.push({kind:'container-copula',start:nameEnd+7,end:start+prefix.length-1,frame:listFrame(depth)+2});
     let offset=0;const inventory=joinList(names),conjunction=inventory.lastIndexOf(' and ');if(conjunction>=0)trace.push({kind:'contents-list-conjunction',start:start+prefix.length+conjunction+1,end:start+prefix.length+conjunction+4,frame:listFrame(depth)+2});for(const [i,item]of names.entries()){offset=inventory.indexOf(item,offset);const length=item.lastIndexOf(' '),at=start+prefix.length+offset;if(length>0)trace.push({kind:'carried-object-prefix',parent:children[i].id,start:at,end:at+length,frame:listFrame(depth)+4,spaceClearFrame:listFrame(depth)+8,spaceAfter:true,spaceScanAfKnown:source==='look'&&depth===1&&[30,33].includes(parent)});if(i)trace.push({kind:'following-object-delimiter',parent:children[i].id,start:at-1,end:at,frame:listFrame(depth)+2,spaceAfter:true});this.traceNameBuffer(trace,children[i].id,item,at,{indefinite:true});offset+=item.length;}}
    text.push(prefix+joinList(names)+'.');}}
   if(trace&&prefix&&children.length===1&&children[0].person&&(children[0].noun&32768)&&list(children[0].id).length)trace.push({kind:'literal-person-name',parent:children[0].id,start:text.join(' ').length-names[0].length-1,end:text.join(' ').length,frame:listFrame(depth)-26});
   if(trace&&parent!==null)trace.push({end:text.join(' ').length,kind:w.entity(parent).person?'personal-contents':'container-contents',depth,parent,room,child:children.length===1?children[0].id:null});
   for(const e of children){w.lastListed.push(e.id);if(mark)e.status|=128;}
   for(const e of children)renderChildren(e.id,depth+1);
  };
  const describePassages=()=>{for(const edge of r.exits){if(!edge.gate||!(w.entity(edge.gate).attributes&128))continue;const d=DIRECTION_NAMES[edge.direction_id],name=w.name(edge.gate,{indefinite:true}),intro=`${edge.direction_id===9?'Above':edge.direction_id===10?'Below':'To the '+d} there is `,start=text.join(' ').length+(text.length?1:0)+intro.length;
   text.push(intro+name+'.');if(trace){
    if(edge.direction_id>=1&&edge.direction_id<=8){
     const reference=this.dictionary.lookup(d)?.value;
     const raw=this.dictionary.word(reference)?.stem;
     if(raw===d){
      const at=start-intro.length+7;
      trace.push({kind:'raw-text-buffer',start:at,end:at+d.length,affectsStack:false,
                  events:Array.from(raw,c=>({c,known:true}))});
      // D64D/D653 emit the direction in the passage introduction. If
      // its word wraps, C374 clears the row at a different depth.
      if(source==='cab-arrival'&&full&&!r.description&&[30,33].includes(parent)&&
         w.display?.pictureWindow&&this.data.pictures[room]&&/^(?:a|an|the|some) /.test(name)){
       // D658 starts the gate's article. It flushes the pending IS at
       // C388/SP5D20. If the S fills the last column, C374 uses SP5D18.
       trace.push({kind:'cab-passage-article-delimits-verb',start:start-3,end:start-1,frame:0x5D20});
      }
      if(parent===null&&!remote&&source==='arrival'&&full){
       trace.push({kind:'passage-direction',start:at,end:at+d.length,frame:0x5D22});
       // D3E8/A7D0 emits the article, which flushes the pending IS.
       if(/^(?:a|an|the|some) /.test(name))
        trace.push({kind:'passage-article-delimits-verb',start:start-3,end:start-1,frame:0x5D24});
      }
     }
    }
    const before=trace.length;this.traceNameBuffer(trace,edge.gate,name,start,{indefinite:true});const prefix=name.lastIndexOf(' ');
    // D658 calls D3D5 for the passage. Article/qualifier words flush
    // before the noun at frame26 (arrival), frame2A (LOOK). Container and
    // remote callers keep their separate, unowned stack contracts.
    if(trace.length>before&&parent===null&&!remote&&prefix>0){const frame=0x5D26+entryOffset;trace.push({kind:'passage-name-prefix',parent:edge.gate,start,end:start+prefix,frame,flagsKnown:true,videoHighKnown:frame===0x5D26,videoLowKnown:frame===0x5D26,callerBKnown:frame===0x5D26,callerCKnown:frame===0x5D26,callerFlagsKnown:frame===0x5D26,callerAKnown:frame===0x5D26,descriptorLowKnown:frame===0x5D26,descriptorHighKnown:frame===0x5D26,spaceByteKnown:frame===0x5D26,spaceShiftKnown:frame===0x5D26,spaceCountKnown:frame===0x5D26,spaceVideoLowKnown:frame===0x5D26,spaceVideoHighKnown:frame===0x5D26,spaceScanKnown:frame===0x5D26,spaceAfter:true,spaceClearFrame:frame+4});}
   }
  }};
  let lastExitReference=null;
  const describeExits=()=>{
   const exits=r.exits.filter(e=>!e.gate&&e.direction_id>=1&&e.direction_id<=10).map(e=>DIRECTION_NAMES[e.direction_id]);
   if(!exits.length)return;
   const directions=exits.join(' '),start=text.join(' ').length+1+'Visible exits are '.length;
   // D6A6 emits the dictionary directions and A414 supplies the period.
   // A9D7 retains the raw last word after the line is flushed.
   if(trace)trace.push({kind:'raw-text-buffer',start,end:start+directions.length+1,affectsStack:false,
    events:Array.from(' '+directions+'.',c=>({c,known:true}))});
   // The A59F expansion of 68FE flushes “exits” while the D16B
   // full arrival description is active. C388 enters at 5D24.
   if(trace&&source==='cab-arrival'&&parent!==null&&full&&!r.description)
    trace.push({kind:'cab-arrival-exits',start:start-'exits are '.length,end:start-' are '.length,frame:0x5D24});
   text.push('Visible exits are '+directions+'.');
   // D102/D178 calls D68C at SP5D5E for the ordinary full arrival.
   // A887's 'are' flushes EXITS at5D28; successive directions flush
   // ARE and their predecessor at5D36. With no room contents, the last
   // direction is flushed by the action's final CR at5D48.
   if(trace&&w.display?.pictureWindow&&source==='arrival'&&full&&!remote&&parent===null&&w.player===0&&exits.length<=2&&!list(null).length){
    trace.push({kind:'full-player-exits',start:start-'exits are '.length,end:start-' are '.length,frame:0x5D28});
    trace.push({kind:'full-player-exit-word',start:start-4,end:start-1,frame:0x5D36});
    let offset=start;
    for(const [i,direction]of exits.entries()){
     const last=i===exits.length-1;
     trace.push({kind:'full-player-exit-word',start:offset,end:offset+direction.length+(last?1:0),frame:last?0x5D48:0x5D36});
     offset+=direction.length+1;
    }
   }
   // D6A6 passes the last direction's dictionary word to A887.
   // A414 emits the period without changing A022/A023.
   if(trace&&w.display&&source==='arrival'&&!full&&!remote&&parent===null){
    const offset=this.dictionary.lookup(exits.at(-1))?.value;
    if(Number.isInteger(offset))lastExitReference={end:text.join(' ').length,value:offset};
    // D6A6's list introduction flushes "exits" before its direction.
    if(w.player!==0)trace.push({kind:'brief-disguised-exits',start:start-'exits are '.length,
                               end:start-' are '.length,frame:0x5D30});
   }
  };
  const describe=()=>{
   const previous=text.join(' ');
   if(trace?.some(e=>e.kind==='personal-contents'&&e.end===previous.length)){
    // A414 leaves the last inventory word pending. The description's first
    // actor-is argument supplies its delimiter; each compressed CALL adds
    // eight bytes to that rendering path. Thus two equal inventory lists
    // can leave different working fields before different descriptions.
    let id=r.description,calls=0,first=this.data.texts[id]?.[0];
    while(first?.op==='call'&&calls<24){calls++;id=first.text;first=this.data.texts[id]?.[0];}
    if(first?.op==='actorIs'){
     const last=previous.match(/\S+$/),policeLook=source==='look'&&r.description==='7E0B'&&parent===109;
     if(last)trace.push({kind:'description-delimits-inventory',start:previous.length-last[0].length,end:previous.length,
      frame:policeLook?0x5D22:0x5D1A+entryOffset-8*calls,vehicleScanKnown:policeLook,
      ...(policeLook&&w.player===0&&w.display?{spaceAfter:true,spaceDescriptor:0x59EE}:{})});
    }
   }
   // Capture the TEXT-domain buffer effects without executing them while
   // building the scene. Raw suffix capitals/backspaces differ from pixels.
   const events=[],prose=this.render(r.description,{captureBuffer:(c,options)=>events.push({c,...options})}),start=text.join(' ').length+(text.length?1:0);
   if(trace&&prose.length)trace.push({kind:'raw-text-buffer',start,end:start+prose.length,events,affectsStack:r.description!=='7E0B'||parent!==109||source!=='look'});
   // In the countryside fragment, “English” is emitted in the
   // room-description frame. Its word wrap uses C374 six bytes deeper.
   if(trace&&r.description==='7E45'&&parent!==null&&source==='arrival'){
    // D17C does not emit an exits list for the moving train. The last
    // compressed dictionary token remains selected through the literal tail.
    trace.push({kind:'final-dictionary-reference',value:this.data.texts[r.description].findLast(t=>t.op==='word').randomContext});
    const at=prose.indexOf(' English ');
    if(at>=0)trace.push({kind:'train-description-english',start:start+at+1,end:start+at+8,
                        frame:0x5D2E,trainScanKnown:true});
   }
   if(trace&&r.description==='7DE1'&&parent!==null&&source==='cab-departure-urgent'){
    const at=prose.lastIndexOf(' your ');
    if(at>=0)trace.push({kind:'cab-possessive',start:start+at+1,end:start+at+5,frame:0x5D32});
    const through=prose.lastIndexOf(' through ');
    if(through>=0)trace.push({kind:'cab-city',start:start+through+1,end:start+through+8,frame:0x5D32});
   }
   if(trace&&r.description==='7E0B'&&parent===109){
    const isLooking=source==='look',copula=prose.indexOf(' are ');
    if(isLooking)trace.push({kind:'police-cab-look'});
    if(w.display)trace.push({kind:'final-dictionary-reference',
      value:this.data.texts[r.description].findLast(t=>t.op==='word').randomContext});
    // The remainder of this flat fragment cannot reach the deep copula wrap.
    trace.push({kind:'police-cab-prose',start,end:start+prose.length,frame:isLooking?0x5D36:0x5D32,vehicleScanKnown:true});
    if(copula>=0)trace.push({kind:'police-cab-copula',start:start+copula+1,end:start+copula+4,
                           frame:isLooking?0x5D36:0x5D32,vehicleScanKnown:true});
    const at=prose.indexOf(' country ');
    if(at>=0){
     const end=start+at+8;
     trace.push({kind:'police-cab-country',start:start+at+1,end,
                 frame:isLooking?0x5D36:0x5D32,vehicleScanKnown:true});
     if(!isLooking&&w.display)trace.push({kind:'police-cab-prose-tail',start:end,end:start+prose.length,
                                                       frame:0x5D32,vehicleScanKnown:true});
    }

   }
   text.push(prose);
  };
  if(parent!==null){
   this.setQualifierMode(0); // actor-is in the container introduction.
   // A LOOK names the company whether or not the place has prose of its own.
   const expand=full&&Boolean(r.description),company=full&&!expand&&source==='look';
   const container=w.entity(parent),peers=w.entities.filter(e=>e.parent===parent&&e.id!==w.player&&w.perceived(e.id)),names=peers.map(e=>w.name(e.id,{indefinite:true}));
   // D1B2 enters at the room phrase, past D113's container introduction.
   if(source!=='cab-arrival'||full)text.push(actorIs+' '+({2:'on',3:'behind',4:'under',5:'tied to'}[container.properties&7]||'in')+' '+w.name(parent,{indefinite:true})+((expand||company)&&names.length?' with '+joinList(names):'')+'.');
   // D144/D147 flush the final container noun through A414. When D182
   // then has no room prose, D197 temporarily makes that container the
   // subject; its name prefix flushes inside the actor-is text argument.
   if(trace&&!expand&&text.length){const first=text.join(' '),tail=first.match(/\S+$/);if(tail)trace.push({kind:'container-introduction-tail',start:first.length-tail[0].length,end:first.length,frame:0x5D14+entryOffset});}

   if(trace&&expand&&names.length){const inventory=joinList(names),base=text.join(' ').length-inventory.length-1;let offset=0;for(const [i,e]of peers.entries()){const name=names[i],prefix=name.lastIndexOf(' ');offset=inventory.indexOf(name,offset);if(prefix>0&&!(e.noun&32768))trace.push({kind:'passenger-name-prefix',parent:e.id,start:base+offset,end:base+offset+prefix,frame:listFrame(0)+4});offset+=name.length;}}
   if(trace&&expand&&peers.length===1&&peers[0].person&&(peers[0].noun&32768))trace.push({kind:'literal-person-name',parent:peers[0].id,start:text.join(' ').length-names[0].length-1,end:text.join(' ').length,frame:listFrame(0)-26});
   if(company)for(const e of peers){w.lastListed.push(e.id);if(mark)e.status|=128;renderChildren(e.id,1);}
   if(expand){for(const e of peers){w.lastListed.push(e.id);if(mark)e.status|=128;renderChildren(e.id,1);}describe();}
   else{const start=text.length?text.join(' ').length+1:0,name=w.name(parent),prefix=name.lastIndexOf(' ');text.push((name[0].toUpperCase()+name.slice(1))+' is '+({2:'in',3:'on',4:'at'}[(r.flags&14)/2]||'in')+' '+this.roomName(room)+'.');if(trace&&prefix>0)trace.push({kind:'container-as-subject-prefix',start,end:start+prefix,frame:0x5D16+entryOffset});}
   if(briefDark)return text.join(' ')+' '+this.render('68C1');
   if(full)describePassages();
   describeExits();
   // D17C lists the room from inside a container too: D4EF leaves out
   // what the container hides and what already contains the actor.
   renderChildren(null);
   return text.map(s=>s.replace(/^./,c=>c.toUpperCase())).join(' ');
  }
  if(full&&r.description)describe();
  else {
   const name=this.roomName(room);
   const intro=remote?`${actorName} can see `:`${actorIs} ${{2:'in',3:'on',4:'at'}[(r.flags&14)/2]||'in'} `;
   if(trace&&source==='arrival'&&!remote){
    // D1BE/A815 emit the room's descriptors before case conversion.
    const qualifiers=r.nameWords.slice(1).filter(Boolean).map(ref=>this.dictionary.word(ref));
    const noun=this.dictionary.word(r.nameWords[0]);
    if(noun&&qualifiers.every(Boolean)){
     const raw=qualifiers.map(word=>word.stem+(['S','ES','IES','\bIES','D','ING','ED','\bING','LY'][word.suffix]||''));
     const proper=Boolean(r.nameWords[0]&0x8000);
     const article=proper?[]:[({0:'the',4096:'a',8192:'an',12288:'some'})[r.nameWords[0]&12288]];
     const before=trace.length;
     this.traceRawName(trace,' '+[...article,...raw,noun.stem].join(' '),name,intro.length);
     // Raw dictionary bytes have their own ownership. Keep the existing
     // glyph-frame contract for the common-name arrival path.
     if(!proper)for(const event of trace.slice(before))event.affectsStack=false;
     if(proper&&w.player!==0&&!full){
      for(const event of trace.slice(before))event.affectsStack=false;
      // D1C6's proper room name reaches a shallower clear than the
      // preceding D187 qualifier. Track the final component and period.
      trace.push({kind:'brief-arrival-room-tail',start:intro.length+name.lastIndexOf(' ')+1,
                  end:intro.length+name.length+1,frame:0x5D36});
     }
    }
   }
   text.push(intro+name+'.');
  }
  if(briefDark)text.push(this.render('68C1'));
  if(full)describePassages();
  if(!briefDark)describeExits();
  if(!briefDark)renderChildren(null);
  const output=text.map(s=>s.replace(/^./,c=>c.toUpperCase())).join(' ');
  // D1B2 skips the deeper full-description caller. In the bounded
  // ordinary common room-name path it never reaches the saved exit AF.
  if(trace&&w.display?.pictureWindow&&source==='arrival'&&!full&&!remote&&parent===null&&w.player===0&&!briefDark&&!list(null).length&&!(r.nameWords[0]&32768)&&r.nameWords[1]&&!r.nameWords[2]&&r.nameWords.slice(0,2).every(ref=>this.dictionary.word(ref))&&r.exits.filter(e=>!e.gate&&e.direction_id>=1&&e.direction_id<=10).length<=5&&output.length<=96)
   trace.push({kind:'brief-root-preserves-exit-af'});

  // D526's final carried name ends the scene. Its separating space
  // saves the scan's AF and BC below the later noun flush.
  const finalContents=trace?.findLast(part=>part.kind==='personal-contents'&&part.depth===1&&part.end===output.length&&part.child!==null);
  if(source==='look'&&w.display?.pictureWindow&&finalContents){
   const prefix=trace.findLast(part=>part.kind==='carried-object-prefix'&&part.parent===finalContents.child);
   if(prefix?.frame===0x5D1A&&!(w.entity(prefix.parent).noun&32768)){
    Object.assign(prefix,{spaceShiftKnown:true,spaceCountKnown:true});
    const raw=trace.find(part=>part.kind==='raw-text-buffer'&&part.start===prefix.start&&part.end===finalContents.end-1);
    if(ordinaryLook===true&&raw&&!w.entity(prefix.parent).money){
     Object.assign(prefix,{spaceScanKnown:true,spaceByteKnown:true,spaceDescriptorHighKnown:true});
     trace.push({kind:'final-carried-noun-tail',end:output.length,frame:0x5D4C});
    }
   }
  }
  // D102 full arrival lists root objects four bytes deeper than LOOK.
  // A887 names the next noun before emitting its qualifier's delimiter.
  if(trace&&w.display?.pictureWindow&&this.data.pictures[room]&&source==='arrival'&&full&&!remote&&parent===null&&w.player===0){
   const roots=list(null),last=roots.length===1?roots[0]:null;
   if(last&&!last.person&&!last.money&&!(last.noun&32768)&&last.qualifiers.filter(Boolean).length===1&&!list(last.id).length){
    const prefix=trace.findLast(part=>part.kind==='root-object-prefix'&&part.parent===last.id);
    const raw=prefix&&trace.find(part=>part.kind==='raw-text-buffer'&&part.start===prefix.start&&part.end===output.length-1);
    if(prefix?.frame===0x5D1C&&raw)prefix.spaceDescriptorLowKnown=true;
   }
  }
  const listedNoun=trace?.findLast(part=>part.kind==='last-carried-dictionary-reference'&&part.end===output.length);
  if(listedNoun){
   trace.push({kind:'final-dictionary-reference',value:listedNoun.value});
   if(parent===null)
    trace.push({kind:'station-carried-noun-decode',record:0x5DBF+(listedNoun.value&0xFFF),word:listedNoun.word});
  }
  if(lastExitReference?.end===output.length)trace.push({kind:'final-dictionary-reference',value:lastExitReference.value});
  // The initial alternate-identity phrase goes through D187/68DD,
  // including the brief description with no prose. Its qualifier is
  // six bytes below the frame used for the final noun.
  if(trace&&w.player!==0)for(let at=output.indexOf(actorName);at!==-1;at=output.indexOf(actorName,at+actorName.length)){const article=actorName.indexOf(' ')+1,noun=actorName.lastIndexOf(' ')+1;trace.push({kind:'alternate-actor-article',start:at,end:at+article,frame:(at===0&&full&&!r.description?0x5D1A:0x5D14)+entryOffset});trace.push({kind:'alternate-actor-name',start:at+article,end:at+noun,frame:(at===0&&!r.description?0x5D1A:0x5D16)+entryOffset,briefIdentityKnown:at===0&&!r.description&&!full&&source==='arrival',actor:w.player});trace.push({kind:'alternate-actor-noun',start:at+noun,end:at+actorName.length+1,frame:0x5D2A+entryOffset});}
  return output;
 }
}
