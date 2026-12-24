import {RuleResults} from './rule-results.mjs';
import {WorldSource} from './world-source.mjs';
import {NpcProgram} from './npc-program.mjs';
import {RecordLists,RECORD_HEADS} from './record-arena.mjs';
import {NpcPrimitives} from './npc-primitives.mjs';
import {UnsupportedFeature} from './world.mjs';
import {CabRoutes,account,balance,transferMoney,formatMoney,encodeMoney,wrapMoney} from './cab-economy.mjs';
import {nodeWords} from './parser.mjs';
import {tokenWidth} from './lexer.mjs';
import {searchDescription} from './description-search.mjs';
import {specialObjectBody} from './special-objects.mjs';
import {Information} from './information.mjs';
import {runPlayerProgram} from './player-program.mjs';
import {changeNpcIdentity} from './identity.mjs';
import {ArgumentChecks} from './argument-checks.mjs';
import {AdvancedNpcs} from './advanced-npcs.mjs';

const yes=(cost=0,extra={})=>({success:true,cost,...extra}),no=()=>({success:false,cost:0});
const clone=structuredClone;

// Host for the game's DOMAIN programs. Each named rule below is a functional
// translation of its contract; source labels are provenance, not CPU dispatch.
export class NpcRuntime {
 constructor(game){this.game=game;this.ruleResults=new RuleResults(this);this.checks=new ArgumentChecks(this);this.information=new Information(this);this.advanced=new AdvancedNpcs(this);this.active=null;this.worldSource=new WorldSource(game.data,game.world);this.routes=new CabRoutes(game.data.cab.routes);this.sourceBytes=new Map([...game.data.randomInputs.npcBytes,...game.data.randomInputs.ruleBytes]);}
 get w(){return this.game.world;}
 get state(){return this.w.npcs;}
 // A2BD decodes two packed flag bytes from the selected lexical model.
 modelFlags(action){const model=this.game.data.actions.find(a=>a.id===action);if(model)this.state.modelFlags=model.modelFlags?[...model.modelFlags]:[null,null];}
 setClarificationOffset(value){if(![0,8,18].includes(value))throw Error('Invalid clarification offset');this.state.clarificationOffset=value;}
 setResolutionMode(value){if(value!==null&&![0,128].includes(value))throw Error('Invalid resolution mode');this.state.resolutionMode=value;}
 beginResolution(node,{player=false,requestMode=null}={}){
  this.setResolutionMode(player?(this.state.playerResolutionMode??null):requestMode); // D800 / B959
  const action=this.game.action(node);if(!action)return;
  this.modelFlags(action); // B416 before argument ordering and class selection.
  // B3DA resets the selector. The ordinary WAIT/UNTIL model accepts its
  // lexical header at A4EB before the numeric argument is resolved.
  const waitModel=player&&this.state.previousTokenClass===0xB0&&[49,50].includes(action)&&!node.all&&!node.subject&&!node.quote;
  this.state.nominalModelSelector=waitModel?1:null;
  if(this.state.resolutionMode===0)this.setResolutionMode(node.all?128:0); // B1EC
  const model=this.game.data.actions.find(a=>a.id===action);
  if(!node.subject&&model?.modelFlags&&node.groups.some((group,slot)=>
   (group.noun||group.qualifiers.length)&&!(group.noun&0x8000)&&model.classes[slot]&&model.classes[slot]!==5)){
   this.state.nominalVisibility=model.modelFlags[0]&1; // B4DF / B586
  }
  if(model?.classes[1])this.state.secondNumericAvailable=true; // B36B/B371 resets the second-slot scanner.
  if(model?.singleSelection)this.setResolutionMode(0); // B1FD
 }
 finishPlayerResolution(success){this.state.playerResolutionMode=success?(this.state.resolutionMode??null):0;}
 // A01F/A020 is shared across operations, not an actor-local duration.
 // DDC5 writes only its low byte; old saves retain unknown untouched cells.
 temporaryCost(value,{lowOnly=false}={}){const cells=this.state.temporaryCost??=[null,null];cells[0]=value&255;if(!lowOnly)cells[1]=(value>>>8)&255;}

 // The program state is the saved object itself and the record lists stay
 // loaded between actor steps. A world restore installs a new saved object,
 // which is loaded again here; `records` reads as its saved form on demand.
 use(operation){
  if(this.active)return operation(this.active);
  const live=this.attach(),runtime={vm:live.vm,records:live.records,primitives:new NpcPrimitives(this.w)};this.active=runtime;
  try{return operation(runtime);}finally{this.active=null;}
 }
 attach(){
  const state=this.state,w=this.w,live=this.live;
  if(live&&live.state===state&&live.scheduler===w.scheduler&&state.program?.states===live.vm.states&&state.program.erased===live.vm.erased&&Object.getOwnPropertyDescriptor(state,'records')?.get===live.read)return live;
  const vm=new NpcProgram(this.game.data.npcPrograms,w.scheduler),records=RecordLists.load(state.records),read=()=>records.dump();
  vm.adopt(state.program);
  Object.defineProperty(state,'records',{enumerable:true,configurable:true,get:read,set:value=>Object.defineProperty(state,'records',{value,writable:true,enumerable:true,configurable:true})});
  return this.live={state,scheduler:w.scheduler,vm,records,read};
 }
 initialize(seed=1,nativeGraphics=false,randomModel='exact'){
  if(!['exact','substitute'].includes(randomModel))throw Error('Modello casuale sconosciuto.');
  if(!Number.isInteger(seed)||seed<0||seed>255)throw Error('Il seed deve essere un intero da 0 a 255.');
  const g=this.game,w=this.w,vm=new NpcProgram(g.data.npcPrograms,w.scheduler),records=new RecordLists();
  w.npcs={version:1,profile:'world-v5',clarificationOffset:0,program:null,records:records.dump(),pending:{},foreignContexts:{},playerRootSaved:[255,255,255],information:{he:Array(6).fill(0),it:Array(6).fill(0),addressee:[0x71,9,0,0,0,0]},burningNoteTicks:15,flags:{strakerMet:false,lestradeMet:false,brownClueFound:false,jonesClueFound:false,burningNoteFound:false},encounters:{2:[0,0,0],3:[30,0,0],4:[0,0],11:[0,0,0],12:[0,0,0]},literal:0};
  const watsonSelection=this.game.data.informationRules.initialWatsonSelection;if(watsonSelection)w.npcs.information.watsonSelection=clone(watsonSelection);
  for(const root of g.data.npcPrograms.actors){vm.start(root.id,root.entry);const a=w.scheduler.actor(root.id);a.enabled=true;a.program='domain';a.due=0;a.behavior=null;}
  w.npcs.program=vm.dump();w.random={version:1,profile:'world-v5',seed,cursor:0,draws:0,trace:[],...(randomModel==='substitute'?g.runtimeRandom.constructor.substituteState(seed):{})};g.configureRandom();
  w.npcs.facts=clone(this.worldSource.layout.facts);
  w.npcs.information.verification={recognized:0,unproven:0,lastFact:0};
  w.npcs.information.resolution={cursors:[0,0],verb:0,triple:[0,0,0]};w.npcs.lexicalMatch=[0,0];w.npcs.parserCount=g.data.randomInputs.bootOptions.initialParserCount??null;w.npcs.parserAll=g.data.randomInputs.bootOptions.initialParserAll??null;w.npcs.editorTokenFlag=g.data.randomInputs.bootOptions.initialEditorTokenFlag??null;
  w.npcs.nominalVisibility=0;
  w.npcs.secondNumericAvailable=false;
  w.npcs.rejectionSlot=0; // B649/B658 are both JR NZ before the first rejection.
  w.npcs.lastConsumedQuote=g.data.argumentChecks?.initialConsumedQuote??null;
  w.npcs.requestOpcodes=[0,0]; // B934/B935 are separate zero-initialized cells.
  w.npcs.lexicalGroupEnd=g.data.lexer?.initialGroupEnd??null;
  w.npcs.otherLiteral=g.data.argumentChecks?.initialOtherLiteral??null;
  w.npcs.parserMode=g.data.argumentChecks?.initialParserMode??null;
  w.npcs.parserTokenStart=g.data.argumentChecks?.initialParserTokenStart??null;
  w.npcs.nameQualifierMode=g.data.argumentChecks?.initialNameQualifierMode??null;
  w.npcs.outputChannel=g.data.argumentChecks?.initialOutputChannel??null;
  w.npcs.modelFlags=g.data.argumentChecks?.initialModelFlags?[...g.data.argumentChecks.initialModelFlags]:[null,null];
  w.npcs.dictionaryReference=null;w.npcs.resolutionMode=g.data.argumentChecks?.initialResolutionMode??null;w.npcs.playerResolutionMode=0;w.npcs.argumentCheck=g.data.argumentChecks?.initialValue??null;w.npcs.initialSeed=seed;w.npcs.argumentClasses=[0,0];w.npcs.argumentPointers=[null,null];
  w.npcs.nativeFillColor=g.data.randomInputs.bootOptions.initialFillColor;
  if(typeof nativeGraphics!=='boolean')throw Error('Profilo grafico non valido');
  w.npcs.nativeGraphicsEnabled=nativeGraphics;
  w.npcs.printerEnabled=g.data.randomInputs.bootOptions.printerEnabled;
  w.npcs.recordsSourceKnown=true;
  w.npcs.playerFailures=0;
  w.npcs.playerProgramCounter='9923';
  w.npcs.parserPending=null;
  w.tick=1;w.minutes=480;g.sourceDisplay.initialize(g.initial,{sceneTrace:g.bootstrapSceneTrace,deferPrompt:true});const messages=[],actions=[];
  // The initial LOOK has consumed the player's first turn. Run the remaining
  // actor visits of that SAME tick before opening the next editor prompt.
  for(const a of w.scheduler.actors.slice(1)){
   this.prepare(a);let result;
   for(let guard=0;guard<10000;guard++){result=this.step(a,messages,actions);if(result.cost)break;if(guard===9999)throw Error('Bootstrap NPC senza costo');}
   const oldDue=a.due;a.due=(a.due+result.cost)&65535;this.callback(a,oldDue,messages);
  }
  if(g.startMode==='original'){w.tick=2;w.minutes=481;}else for(const a of w.scheduler.actors.slice(1))a.due=Math.max(0,a.due-1);
  w.playerDue=g.startMode==='original'?2:1;g.sourceDisplay.prompt();
  this.ruleResults.invalidate(); // Boot input/WAIT bridge result is not yet projected.
  return messages;
 }
 prepare(actor){if(actor.id===this.w.player)return {};return this.use(({vm})=>{this.prepareRequest(actor.id);vm.prepare(actor.id);return {};});}
 prepareRequest(id){
  const {pending,suspendedRequests}=this.state,{requests}=this.w.scheduler,waiting=suspendedRequests?.[id];
  if(waiting?.length&&!pending[id])pending[id]=waiting.pop();
  if(!pending[id])return;
  // B91F always starts from the newest record: an order left halfway goes on
  // before the older ones, and waits for those that came after it.
  const at=requests.findIndex(r=>r.recipient===id),order=this.active.records.records('requests'),place=record=>order.indexOf(record);
  if(at<0||pending[id].record&&requests[at].record&&place(pending[id].record)<place(requests[at].record))requests.unshift({sender:pending[id].sender,recipient:id,command:{continuation:true}});
 }
 // CCB3: the player's turn too begins with what was asked of the player (SAY
 // TO ME). Returns its cost, zero when there is nothing left to do.
 playerOrders(messages,actions){
  const id=this.w.player,result=this.use(runtime=>{
   this.prepareRequest(id);const request=this.w.scheduler.takeRequest(id);if(!request)return null;
   return this.environment(runtime,messages,actions).request(request,{actor:id,operation:{},saved:this.state.playerRootSaved});
  });
  if(result?.defer){const [first=255,second=255]=result.args||[];runPlayerProgram(this,result.defer,this.state.playerRootSaved[0],[first,second],messages,actions,{order:true});return 0;}
  return result?.handled?result.cost||0:0;
 }
 driver(messages,actions){return {prepare:a=>this.prepare(a),step:a=>this.step(a,messages,actions),callback:(a,c,s,old)=>this.callback(a,old,messages)};}
 // CC5A decides once, when an actor's turn opens, whether what it does is
 // shown (5C3C). Walking out of sight does not silence the rest of the turn.
 shown(actor){return this.w.perceived(actor)||this.turn?.actor===actor&&this.turn.shown;}
 step(actor,messages,actions){this.turn={actor:actor.id,shown:this.w.perceived(this.w.player,actor.id)};return this.use(runtime=>{const start=runtime.vm.state(actor.id).pc;const result=runtime.vm.step(actor.id,this.environment(runtime,messages,actions,start));if(runtime.identityChange!==undefined){changeNpcIdentity(this,actor.id,runtime.identityChange);delete runtime.identityChange;}return result;});}
 environment(runtime,messages,actions,start=null){const {vm,records}=runtime;return {
  beginStep:()=>{this.temporaryCost(0);(this.state.requestOpcodes??=[null,null])[0]=0;}, // CC89 opens each DOMAIN dispatch.
  forcedCost:value=>this.temporaryCost(value),
  enterContext:({actor,frame})=>records.prepend('contexts',[actor,parseInt(frame.origin,16)&255,parseInt(frame.origin,16)>>>8,frame.saved[1],frame.saved[2],frame.request?2:1,frame.saved[0]]),
  leaveContext:({frame})=>{const p=records.remove('contexts',frame.record);if(!this.state.recordsSourceKnown&&!p&&(records.heads.requests||records.heads.syntax))throw new UnsupportedFeature('metadati dei contesti dopo questo percorso del parser');return records.returnSaved(p);},
  foreignContext:({actor,frame})=>(this.state.foreignContexts[actor]??=[]).push(frame),
  signalSend:(sender,recipient)=>records.prepend('signals',[sender,recipient]),
  signalTake:(recipient,sender)=>{const p=records.records('signals').find(p=>records.arena.byte(p)===sender&&records.arena.byte(p+1)===recipient);if(!p)throw Error('Segnale NPC privo del record');records.remove('signals',p);},
  print:(text,c)=>this.print(text,c.actor,{object:c.saved[1],other:c.saved[2]},messages),
  // A0A8/A0AF retain two visit words; A0B0 adds its return link. CDA7
  // supplies one text argument, consumed by A66C. Its end cursor is therefore
  // the top minus those three words; A776 leaves that cursor as choice input.
  say:(text,recipient,c)=>{(this.state.argumentClasses??=[null,null])[0]=7;return this.print('6830',c.actor,{object:recipient,textArguments:[text],argumentContexts:[0x5D80-3*2]},messages);},
  // CE10–CE13 prints 682A; its two nested calls reach the proper
  // actor-name prefix at glyph frame 5D2A. Non-proper names stay unknown
  // for the newly owned byte; do not reuse the prefab TELL frame 5D1A.
  order:({actor,recipient,action,args})=>{this.captureAnnouncementOperands(action,args);this.recordRequest(actor,recipient,{kind:'prefabricated',action,args});const e=this.w.entity(actor);this.print('682A',actor,{object:recipient,action,args,...(e.person&&(e.noun&32768)?{actorNameFrame:0x5D2A,actorNameUpper:true,...([29,30].includes(action)?{roomNameFrame:0x5D32}:{}),preserveGlyphFlags:[29,30].includes(action)}:{})},messages);},
  request:(r,c)=>this.request(r,c,messages,actions),
  rule:(name,args,c)=>{
   this.state.lastDomainOperands=[c.actor,255,...args];
   // 9EC1/9ED4 set B in the preceding sleep callback. The scheduler,
   // CC37 and the class-7 argument lookup preserve it into F19A.
   const callback=this.state.visitRegisters;
   if(name==='unimplemented.F198'&&start===c.operation.source&&this.w.scheduler.current?.steps===0&&callback?.tick===this.w.tick)c.probabilityCallerB=callback.bytes[0];
   return this.rule(name,args,c,messages,actions);
  },
  action:(action,args,c)=>{
   this.state.lastDomainOperands=[c.actor,action,...args];
   return this.action(action,args,c,messages,actions);
  }
 };}
 // 9A90 answers the player's HELLO in the lower window and leaves A027 there:
 // what is written before the next announcement goes down there as well.
 lowerWindow(messages,compose){
  const w=this.w,g=this.game;w.lowerWindow=true;let text;try{text=compose();}finally{delete w.lowerWindow;}
  const line={...g.error(text.trim().toUpperCase()),lower_projected:true};messages.push(line);g.sourceDisplay.error([line]);g.sourceDisplay.setChannel(1);return text;
 }
 print(text,actor,context,messages,{force=false}={}){
  if(this.state.executionPhase===0)this.state.announcementMode=0; // A5AD..A5B3.
  // CC37/C821 select the output by perception; successful NPC speech is
  // still printed in darkness (A2E4 only rejects dark failure output).
  const g=this.game,visible=force||this.shown(actor);
  if(visible&&this.state.outputChannel===1)return this.lowerWindow(messages,()=>g.text.render(text,{...context,actor}));
  // A026: an amount of money, or an empty inventory, ends its line without a
  // full stop, so what comes next goes on in lower case.
  const before=messages.findLast(m=>m.kind==='narrative'&&m.text.trim());
  // Whatever else is written in between ends a sentence, seen or not.
  if(!visible)this.sentenceEnded(before);
  else if(before!==this.closedLine&&(before?.money_ends?.some(e=>e.end===before.text.length)||before?.text.endsWith(' carrying nothing')))context={...context,continued:true};
  // F2C6's departure speech at a fresh upper row stays above the
  // saved scan registers, including its wraps before a MORE pause.
  const screen=g.sourceDisplay.state;
  // On a fresh wide row, the cabbie's question retains the deeper
  // 5D1A/5D1B pair. The speaker's article can reach 5D1C/5D1D.
  // The reply to HAIL CAB (argument 6BAC) flushes the same article
  // at 5D28 before its random speech verb.
  const waitingCabbie=screen&&text==='6830'&&[31,34].includes(actor)&&
   context.object===0&&['6C1B','6BAC'].includes(context.textArguments?.[0])&&context.argumentContexts?.[0]===0x5D7A&&
   screen.cursor===0&&screen.remaining===36&&!screen.pending&&screen.counter<=10;
  const preserveScan=waitingCabbie||context.preserveTriciaPrefix===true||text==='6BF6'&&screen?.cursor===0&&!screen.pending&&screen.counter+4<15;
  const preserveArrivalName=context.preserveArrivalName===true&&screen?.cursor===0&&!screen.pending&&screen.counter+3<15;
  const arrivalGreeting=text==='6929'&&messages.some(m=>m.rule_arrival_tick===this.w.tick);
  const extra=arrivalGreeting?Array.from({length:16},(_,i)=>0x5D1C+i):[];
  const watsonToLestrade=screen?.pictureWindow&&text==='6929'&&actor===3&&context.object===2&&
   screen.cursor===0&&screen.remaining===36&&!screen.pending&&screen.counter+4<15;
  if(watsonToLestrade)extra.push(0x5D24,0x5D25,0x5D2A);
  const narrowTrain=screen?.pictureWindow&&text==='7611'&&screen.windowMode===1&&
   screen.cursor===0&&!screen.pending&&screen.counter<=12;
  if(narrowTrain)extra.push(0x5D23);
  // On a fresh wide picture row 7611 flushes "the" at5D3A, "station." at
  // 5D40 and clears at5D44: its deepest save is5D2E, so the arrival's lower
  // frame stays. Only counters below the MORE pause were observed.
  const wideTrain=visible&&screen?.pictureWindow&&text==='7611'&&screen.windowMode===0&&
   screen.cursor===0&&!screen.pending&&screen.counter<15;
  if(wideTrain)for(let at=0x5D1C;at<0x5D2E;at++)extra.push(at);
  const c=visible?g.npcTextContext(actor,{preserveFlags:context.preserveGlyphFlags===true,preserveScan,preserveArrivalName,extra}):{};if(visible&&context.actorNameFrame)c.actorNamePrefix=write=>{const display=g.sourceDisplay,{glyphFrame,upperGlyphKnown,glyphFlagsKnown}=display;
   display.glyphFrame=context.actorNameFrame;display.upperGlyphKnown=context.actorNameUpper===true;
   if(context.preserveTriciaPrefix)display.glyphFlagsKnown=true;
   try{write();}finally{Object.assign(display,{glyphFrame,upperGlyphKnown,glyphFlagsKnown});}};if(visible&&context.roomNameFrame){c.roomNamePrefix=write=>{const previous=g.sourceDisplay.glyphFrame,upper=g.sourceDisplay.upperGlyphKnown;g.sourceDisplay.glyphFrame=context.roomNameFrame;g.sourceDisplay.upperGlyphKnown=true;try{write();}finally{g.sourceDisplay.glyphFrame=previous;g.sourceDisplay.upperGlyphKnown=upper;}};c.unknownRoomName=()=>g.sourceDisplay.invalidateScratch(0x5D26,0x5D30);}if(visible&&context.objectNameFrame)c.objectNameEntry=write=>{const p=g.sourceDisplay,frame=p.glyphFrame,upper=p.upperGlyphKnown;p.glyphFrame=context.objectNameFrame;p.upperGlyphKnown=false;try{write();}finally{p.glyphFrame=frame;p.upperGlyphKnown=upper;}};c.bufferVisible=visible;c.bufferSink=(ch,options)=>g.sourceDisplay.bufferFeed(ch,{...options,hidden:!visible});
  if(visible&&waitingCabbie&&c.sink){
   const sink=c.sink,display=g.sourceDisplay;
   c.sink=ch=>{
    if(ch===' '&&screen.cursor===0&&screen.pending.toLowerCase()==='the')display.cabQuestionArticle();
    sink(ch);
   };
  }
  if(visible&&narrowTrain&&c.sink){
   const sink=c.sink,display=g.sourceDisplay;
   c.sink=ch=>{
    if(ch==='\n'&&screen.pending.toLowerCase()==='station.'&&screen.remaining<screen.pending.length){
     // The buffered final word wraps while the station picture is visible.
     const previous=display.trainScanKnown;
     display.trainScanKnown=true;
     try{display.glyphResidue(' ',0x5D34,17,0x5A20);}finally{display.trainScanKnown=previous;}
    }
    sink(ch);
   };
  }
  if(!visible&&text==='7611'){
   const bufferSink=c.bufferSink;
   const descriptor=g.data.texts[text].at(-1).randomContext;
   const saved=this.state.visitRegisters,registers=saved?.tick===this.w.tick?saved.bytes:null;
   c.bufferSink=(ch,options)=>{if(ch==='\n')g.sourceDisplay.offstageTrainPeriod(descriptor,registers);bufferSink(ch,options);};
  }
  if(force&&!c.sink){c.characters=[];c.sink=ch=>{c.characters.push(ch);g.sourceDisplay.feed(ch,{buffer:false});};}
  if(visible&&arrivalGreeting&&actor===2&&context.object===0){
   const sink=c.sink;
   c.sink=ch=>{
    // The morning token at 6909 flushes «Good». A wrap reaches 5D32.
    if(ch===' '&&screen.pending.toLowerCase()==='good'&&screen.remaining<screen.pending.length)
     g.sourceDisplay.glyphResidue(' ',0x5D32,35,0x5A20,null,{encounterRowClear:true});
    sink(ch);
   };
  }
  if(visible&&text==='681A'&&this.w.entity(actor).parent!==null){
   const display=g.sourceDisplay;
   c.refusalWord=write=>{
    // 67D6 / 67EE flush «cannot» and «that» at the same depth.
    const {glyphFrame,refusalScanKnown}=display;
    display.glyphFrame=0x5D34;display.refusalScanKnown=true;
    try{write();}finally{Object.assign(display,{glyphFrame,refusalScanKnown});}
   };
   if(context.onRefusalMargin&&screen?.pictureWindow&&(this.w.entity(actor).noun&0x8000)){
    const sink=c.sink,noun=this.w.name(actor).split(' ').at(-1).toLowerCase();
    c.sink=ch=>{
     // When the speaker's noun fills the narrow row at the MORE threshold,
     // C2DF restarts in wide mode. C38A saves its $5A20 clear descriptor.
     if(ch===' '&&screen.windowMode===1&&screen.counter===15&&screen.remaining===noun.length&&screen.pending.toLowerCase()===noun){
      display.glyphResidue(' ',0x5D16,35,0x5A20);
      context.onRefusalMargin();
     }
     sink(ch);
    };
   }
  }
  const value=g.text.render(text,{...context,...c,actor});if(visible)messages.push(g.textMessage(value,c));
  if(wideTrain&&value.length<36)g.sourceDisplay.trainDeparture(value);
  return value;
 }
 inspect(id,actor,messages){
  const start=messages.length,g=this.game,e=this.w.entity(id);e.status|=64;
  if(!g.text.examinePreservesLowScratch(e.description))g.sourceDisplay.invalidateScratch();else g.sourceDisplay.invalidateScratch(0x5D16);
  const c=g.npcTextContext(actor);let text;
  if(e.description)text=g.text.render(e.description,{...c,actor,object:id});
  else{text='You see '+this.w.name(id,{indefinite:true})+'.';if(c.sink)for(const ch of text)c.sink(ch);}
  if(c.sink)messages.push(g.textMessage(text,c));
  return start;
 }
 finishObjectLine(messages,start){
  this.game.sourceDisplay.feed('\n');
  const parts=messages.splice(start);if(parts.length)messages.push({kind:'narrative',...(parts[0].discard_word?{discard_word:true}:{}),text:parts.map(m=>m.text).join(' '),raw_text:parts.map(m=>m.raw_text??m.text).join('')+'\n'});
 }
 runPlayerObject(program,action,args,messages,actions){
  const actor=this.w.player,saved=[action,args[0]??255,args[1]??255];
  const job={pc:program,saved,record:this.use(({records})=>records.prepend('contexts',[actor,0x41,0x99,saved[1],saved[2],1,action]))};
  this.state.playerLocal=job;this.state.playerProgramCounter=program;
  for(let guard=0;guard<100;guard++){
   const op=this.game.data.npcPrograms.instructions[job.pc];if(!op)throw new UnsupportedFeature('sequenza oggetto '+job.pc);
   if(op.op==='return.success'){
    // A context of the player kept open by someone else's program stands for the row.
    this.use(({records})=>{const predecessor=records.remove('contexts',job.record);if(!this.playerFrame())this.state.playerRootSaved=records.returnSaved(predecessor);});
    delete this.state.playerLocal;this.state.playerProgramCounter='9945';return;
   }
   if(op.op!=='rule')throw new UnsupportedFeature('operazione della sequenza oggetto '+job.pc);
   const values=op.args.map(v=>v===253?saved[1]:v===252?saved[2]:v===250?saved[0]:v===251?this.w.player:v);
   const out=this.use(()=>this.rule(op.rule,values,{actor:this.w.player,saved,local:true},messages,actions));
   if(out.ended)return;
   job.pc=out.success?op.success:op.failure;this.state.playerProgramCounter=job.pc;
   const cost=out.cost||(!out.success&&++this.state.playerFailures===10?1:0);
   if(cost)this.game.advance(cost,{action:saved[0],args:saved.slice(1),messages,actions});
   if(this.game.ended)return;
  }
  throw new UnsupportedFeature('sequenza oggetto senza termine');
 }
 executePlayerObject(rule,action,args,messages,actions){
  const meta=this.game.data.npcPrograms.rules[rule];if(['unimplemented.E452','move.adjacent'].includes(rule))return runPlayerProgram(this,meta.program,action,args,messages,actions);if(meta.program)return this.runPlayerObject(meta.program,action,args,messages,actions);
  const out=this.use(()=>this.rule(rule,[args[0]??255,args[1]??255],{actor:this.w.player,saved:[action,args[0]??255,args[1]??255],local:true},messages,actions));
  if(out.ended)return;
  this.state.playerProgramCounter='9945';
  if(out.cost)this.game.advance(out.cost,{action,args,messages,actions});
 }
 recordRequest(sender,recipient,command){
  // NpcProgram has already inserted prefab requests into the typed queue.
  const request=this.w.scheduler.requests.find(r=>r.sender===sender&&r.recipient===recipient&&!r.record);
  const p=this.active.records.prepend('requests',[recipient,255,command.action,...command.args,0,0,0]);if(request)request.record=p;
 }
 queue(sender,recipient,nodes,mode=nodes[0]?.subject?2:1,readings=[{nodes}]){
  this.use(({records})=>{const syntax=[],record=n=>{const p=this.syntaxRecord(n,records);this.recordQuotes(n,records);return p;};
  for(const {nodes:read,lookahead,discarded=[]}of readings){
   read.forEach((n,i)=>{for(const d of discarded.filter(d=>d.before===i))record(d.node); /* AEEA leaves these orphans allocated. */syntax.push(record(n));});
   // AD4D frees the sentence begun after AND: the next reading starts it again.
   if(lookahead)records.arena.release(this.syntaxRecord(lookahead,records));
  }
  for(let i=0;i<syntax.length;i++)records.arena.putWord(syntax[i]-2,syntax[i+1]||0);const p=records.prepend('requests',[recipient,0,0,0,0,syntax[0]&255,syntax[0]>>>8,mode]);this.w.scheduler.sendRequest(sender,recipient,{nodes,syntax,mode});this.w.scheduler.requests[0].record=p;});
 }
 // AC24 clears the nominal workspace; AC8F/AC94 and AC84 populate it.
 nominal(group){this.state.parserNominal=[group.relations[0]||0,group.relations[1]||0,group.noun||0,group.qualifiers[0]||0,group.qualifiers[1]||0].flatMap(v=>[v&255,v>>>8]);}
 writeSyntax(node,records,p){nodeWords(node).forEach((v,i)=>records.arena.putWord(p+2*i,v));}
 syntaxRecord(node,records){const p=records.arena.allocate(30);this.writeSyntax(node,records,p);return p;}
 beginUnit(nodes,{answer=null,lookahead=null,discarded=[],reusePending=false}={}){return this.use(({records})=>{
  const pending=this.state.parserPending;if(reusePending&&pending){records.heads.syntax=0;records.heads.parsed=pending;this.state.parserPending=null;return [pending];}const raw=nodes.map((n,i)=>i===0&&answer?answer:n),pointers=[];
  const allocations=[];
  const allocate=n=>{const p=this.syntaxRecord(n,records);if(allocations.length)records.arena.putWord(allocations.at(-1).pointer-2,p);allocations.push({pointer:p,discarded:false});this.recordQuotes(n,records);return p;};
  for(const [i,n]of raw.entries()){for(const d of discarded.filter(d=>d.before===i)){allocate(d.node);allocations.at(-1).discarded=true;}pointers.push(allocate(n));}
  const kept=allocations.filter(a=>!a.discarded);for(const [i,a]of kept.entries())records.arena.putWord(a.pointer-2,kept[i+1]?.pointer||0);
  for(const a of allocations)if(a.discarded)records.arena.putWord(a.pointer-2,0); /* AEEA leaves these orphans allocated. */
  if(lookahead){const temp=this.syntaxRecord(lookahead,records);if(pointers.length)records.arena.putWord(pointers.at(-1)-2,temp);records.arena.release(temp);if(pointers.length)records.arena.putWord(pointers.at(-1)-2,0);}
  if(pending&&pointers.length){
   records.arena.putWord(pending-2,pointers[0]);
   if(answer&&!answer.verb){this.writeSyntax(nodes[0],records,pending);records.arena.putWord(pending-2,pointers[1]||0);records.arena.release(pointers[0]);pointers[0]=pending;}
   else records.arena.release(pending);
  }else if(answer)this.state.recordsSourceKnown=false;
  for(let i=0;i<nodes.length;i++)this.writeSyntax(nodes[i],records,pointers[i]);
  records.heads.syntax=0;records.heads.parsed=pointers[0]||0;this.state.parserPending=null;return pointers;
 });}
 discardParsed(){this.use(({records})=>{while(records.heads.parsed)records.remove('parsed',records.heads.parsed);});}
 popParsed(){this.use(({records})=>{if(records.heads.parsed)records.remove('parsed',records.heads.parsed);while(records.heads.parsed&&(records.arena.byte(records.heads.parsed+1)&64))records.remove('parsed',records.heads.parsed);});}
 parsed(node,{retain=false,collective=false,answer=null,pointer=null}={}){
  this.beginResolution(node,{player:true});
  if(pointer===null)pointer=this.beginUnit([node],{answer})[0];
  this.use(({records})=>{
  const current=pointer;
  if(retain){records.heads.syntax=current;this.state.parserPending=current;records.heads.parsed=records.arena.word(current-2);records.arena.putWord(current-2,0);}
  // D85B keeps the refused node until the next stage frees it. The scenery
  // search of B6DA runs on these records, so its answer is stored here.
  const result=retain||collective?null:this.game.resolution.resolve(node),rejected=Boolean(result?.failure);this.state.sceneryFailure=null;
  if(result?.failure==='none'){
   const {action,slot,slots}=result,{group,typed}=slots[slot],kind=this.game.resolution.model(action).classes[slot];
   if(typed&&kind!==5&&!(group.noun&0x8000))this.state.sceneryFailure={action,slot,found:searchDescription(this.game.data,this.w,records,group,this.w.player)};
  }
  this.finishPlayerResolution(!rejected&&!retain);
  if(rejected)this.state.parserRejected=current;
  else if(!retain&&!collective){this.popParsed();}
 });}

 recordQuotes(node,records){for(const quote of(node.quotes||[node.quote]).filter(Boolean)){records.append('quotes',[quote.tokenPointer&255,quote.tokenPointer>>>8]);this.game.sourceDisplay.quoted(quote);}}
 // The line buffer read as AE7F does, up to the next C0. Whatever an earlier
 // line left beyond the end is still there.
 bufferTokens(address){
  const bytes=this.w.display.tokens,tokens=[];let at=address-0x5B81;
  while(at>=0&&at<bytes.length){
   const start=at,type=bytes[at++];
   const size=tokenWidth(type),value=size===1?0:((bytes[at++]??0)<<8)|(bytes[at++]??0),word=size===1?null:this.game.dictionary.word(value)?.stem??null;
   tokens.push({type,value,word,at:0x5B81+start,start,end:at,source:word??''});if(type===192)return tokens;
  }
  tokens.push({type:192,value:0,word:null,at:null});return tokens;
 }
 // B085: past the end of the buffer the original walks through all its memory
 // and comes back to the start of the line. (Now and then it stops earlier, at
 // a screen byte that looks like a mark; the sentence fails in either case.)
 closeQuote(pointer){
  const find=from=>{let at=from;while(at-0x5B81<this.w.display.tokens.length){const run=this.bufferTokens(at),mark=run.find(t=>t.type===144&&t.value===0);if(mark)return mark.at;const last=run.at(-1);if(last.at===null)return null;at=last.at+1;}return null;};
  const at=find(pointer)??find(0x5B81);if(at===null)return null;
  this.w.display.tokens[at-0x5B81]=192;this.w.display.tokenKnown[at-0x5B81]=true;
  return {at,tokens:this.bufferTokens(at+3)};
 }
 consumeQuote(currentQuotes=[]){return this.use(({records})=>{
  const p=records.heads.quotes;if(!p)return null;
  const pointer=records.arena.word(p);this.state.lastConsumedQuote=pointer;records.remove('quotes',p);
  return {tokens:this.bufferTokens(pointer),tokenPointer:pointer,residual:!currentQuotes.some(quote=>quote.tokenPointer===pointer)};
 });}
 // B8D1/B8A6: the C0 where the reading ended, or after a failure the first one
 // from the start of the quotation, becomes a quotation mark again. When it was
 // the end of the line, the line goes on.
 restoreQuote(quote,end=null){
  const at=end??this.bufferTokens(quote.tokenPointer).at(-1).at;
  if(at!=null)this.w.display.tokens[at-0x5B81]=144;
 }
 consumeQuotes(){return this.consumeQuote();}

 failedParse(nodes){this.use(({records})=>{
  // AAB2 allocates before parsing. D7B3/D7B6 release both temporary lists
  // on failure, leaving the written bytes (and any quotation nodes) intact.
  for(const node of nodes){const p=this.syntaxRecord(node,records),tail=records.records('syntax').at(-1);if(tail)records.arena.putWord(tail-2,p);else records.heads.syntax=p;this.recordQuotes(node,records);}
  for(const list of ['syntax','parsed'])while(records.heads[list])records.remove(list,records.heads[list]);
  this.state.parserPending=null;
 });}
 failedQuote(nodes){this.use(({records})=>{const temporary=[];for(const node of nodes){const p=this.syntaxRecord(node,records);if(temporary.length)records.arena.putWord(temporary.at(-1)-2,p);temporary.push(p);this.recordQuotes(node,records);}for(const p of temporary)records.arena.release(p);});}
 // D835 preserves the current node while ALL's search has more references.
 // The final unsuccessful search (D86A) releases it, after the last paid turn.
 finishCollective(node,visits){if(visits)this.beginResolution(node,{player:true});this.finishPlayerResolution(false);this.popParsed();}
 addressee(group){if(group)this.state.information.addressee=[group.noun||0,...group.qualifiers,0,0].slice(0,3).flatMap(v=>[v&255,v>>>8&255]);}
 moved(room){this.state.lastRelocationRoom=room;}
 invalidateParserProjection({preserveDisplay=false}={}){this.state.recordsSourceKnown=false;this.state.parserTokenStart=null;this.state.previousTokenClass=null;this.state.parserMode=null;if(!preserveDisplay)this.game.sourceDisplay.invalidateScratch();}
 // E2BA/CFB9 searches contexts by the VEHICLE id, not its driver.
 canHail(vehicle){return this.use(({records})=>!records.records('contexts').some(p=>records.arena.byte(p)===vehicle));}
 // E3B8/CFB9: the passenger the driver of this cab is serving, if any.
 serviceCustomer(vehicle){return this.use(({records})=>{const p=records.records('contexts').find(p=>records.arena.byte(p)===vehicle+1);return p?records.arena.byte(p+3):null;});}
 lastAddressee(){const b=this.state.information.addressee,word=i=>b[i]|b[i+1]<<8;return {noun:word(0),qualifiers:[word(2),word(4)].filter(Boolean),relations:[]};}
 hail(vehicle,customer,{domainAction=false}={}){this.use(runtime=>{
  // E2CB's hidden DOMAIN action reaches SP5D4E from entry5D6E,
  // without a renderer call. It cannot overwrite the lower text workspace.
  const hiddenDomain=domainAction&&customer!==this.w.player&&!this.w.perceived(customer);
  const s=runtime.vm.state(vehicle+1);if(s.contexts.length&&!hiddenDomain)this.game.sourceDisplay.invalidateScratch(0x5D10);const origin=s.pc,/* An order to oneself still finds the words of the command that gave it. */prior=customer===this.w.player?this.game.actingActor===undefined?31:this.state.playerRootSaved[0]:runtime.vm.saved(customer)[0],frame={origin,saved:[prior,customer,vehicle],request:false,external:true,resume:origin};
  frame.record=runtime.records.prepend('contexts',[vehicle+1,parseInt(origin,16)&255,parseInt(origin,16)>>>8,customer,vehicle,2,prior]);s.contexts.push(frame);s.pc='F2B6';
 });}
 request(request,context,messages,actions){
  const state=this.state,actor=context.actor;
  const opcodes=state.requestOpcodes??=[null,null];
  // B93B saves the opcode that accepted request dispatch. B953 copies
  // it only for a parsed request; prefab orders and statements bypass it.
  opcodes[1]=this.sourceBytes.get(Number.parseInt(context.operation?.source,16))??null;
  // BA20 only dispatches statements to Watson and Lestrade. Other actors
  // leave that request linked while continuing their ordinary turn.
  // B91F always finds the newest request first: an unfinished one waits.
  if(state.pending[actor]&&!request.command.continuation){((state.suspendedRequests??={})[actor]??=[]).push(state.pending[actor]);delete state.pending[actor];}
  if(request.command.mode===2&&actor!==2&&actor!==3){
   const queue=this.w.scheduler.requests;
   const order=this.active.records.records('requests');
   const position=order.indexOf(request.record);
   const next=queue.findIndex(item=>order.indexOf(item.record)>position);
   queue.splice(next<0?queue.length:next,0,request);
   return {handled:false,cost:0};
  }
  let job=state.pending[actor];
  if(!job){job={sender:request.sender,record:request.record,nodes:request.command.nodes||null,mode:request.command.mode,syntax:request.command.syntax||[],action:request.command.action??null,args:request.command.args??null,index:0,prefab:request.command.kind==='prefabricated'};state.pending[actor]=job;}
  const release=()=>{if(job.record&&this.active.records.records('requests').includes(job.record))this.active.records.remove('requests',job.record);job.record=null;};
  const cancel=(advanceSyntax=false)=>{for(const [i,p]of job.syntax.entries()){if(i<job.index)continue;if(advanceSyntax&&job.record)this.active.records.arena.putWord(job.record+5,job.syntax[i+1]||0);this.active.records.arena.release(p);}release();delete state.pending[actor];};
  // B9B1 returns with Z: CCB9 goes on to the character's own instruction in the
  // same cycle, and B934 still forbids what the request was forbidden.
  const refusedRequest={handled:true,cost:0,refused:true};
  // B9CA advances before releasing and skips every BUT/EXCEPT node.
  const advanceSyntax=()=>{do{if(job.record)this.active.records.arena.putWord(job.record+5,job.syntax[job.index+1]||0);if(job.syntax[job.index])this.active.records.arena.release(job.syntax[job.index]);job.index++;}while(job.nodes?.[job.index]?.exclusion);};
  if(job.prefab)release();
  while(true){
   let node=job.nodes?.[job.index],action=job.action,args=job.args||[255,255];
   if(job.nodes){if(!node){delete state.pending[actor];return {handled:true,cost:0};}action=this.game.action(node);}
   if(node&&!(job.mode===2||job.mode===undefined&&node.subject))opcodes[0]=opcodes[1];
   if(node&&!(job.mode===2||job.mode===undefined&&node.subject))this.beginResolution(node,{requestMode:job.record?this.active.records.arena.byte(job.record+2):null});
   // CBA7 speaks inside the predicates, once for every candidate it refuses.
   const everything=Boolean(node?.all)&&this.game.resolution.model(action)?.singleSelection===false;
   const preflight=!job.prefab&&context.restriction&&node&&job.mode!==2&&!node.subject?this.game.resolution.resolve(node,actor,{restricted:true,collective:everything,after:everything?job.collectiveCursor??null:null}):null;
   const refusals=preflight?.refused??0;
   if(refusals&&preflight.failure){
    // CBA7 rejects the restricted order during preflight. B9AC still
    // clears the syntax pointer through B9D4 before freeing the request.
    this.game.sourceDisplay.setChannel(0);
    const inVehicle=this.w.perceived(actor)&&this.w.entity(actor).parent!==null;
    const preserved=inVehicle?[0x5D23,0x5D29]:[];
    this.print('681A',actor,{object:job.sender,
     ...(action===12&&inVehicle?{onRefusalMargin:()=>preserved.push(0x5D10,0x5D11)}:{})},messages);
    for(let i=1;i<refusals;i++)this.print('681A',actor,{object:job.sender},messages);
    this.game.sourceDisplay.invalidateScratch(0x5D06,0x5D31,preserved);
    // B9BA: the end of ALL is not a failure, and B9C7 obeys the next sentence.
    if(everything){
     if(job.record)this.active.records.arena.putByte(job.record+2,0);
     advanceSyntax();delete job.collectiveCursor;if(job.index<job.nodes.length)continue;
     release();delete state.pending[actor];return refusedRequest;
    }
    cancel(true);return refusedRequest;
   }
   if(job.mode===2||job.mode===undefined&&node?.subject){
    const nodes=job.nodes.slice(job.index),firstMessage=messages.length;if(actor===3)this.information.watson(nodes,messages);else if(actor===2){const handler=this.information.lestrade(nodes,messages);
     // The single 9A59/6FCA reply keeps the earlier scene's low
     // registers and the ones just written by the 67FF name prefix.
     // Other BA3E/BB94/BCxx branches can reach as low as 5D02.
     this.game.sourceDisplay.invalidateScratch(handler===0x9A59?0x5D1E:0x5D02);}
    const parts=messages.splice(firstMessage);if(parts.length)messages.push({kind:'narrative',...(parts[0].discard_word?{discard_word:true}:{}),text:parts.map(m=>m.text).join(' '),raw_text:parts.map(m=>m.raw_text??m.text).join('')});
    cancel();return {handled:true,cost:0};
   }
   const actionModel=this.game.data.actions.find(a=>a.id===action),forcedSingle=actionModel?.singleSelection;
   const collectiveNode=node?.all&&actionModel&&!forcedSingle?node:null;if(node?.all&&forcedSingle)node={...node,all:false};
   if(collectiveNode){
    const previous=this.game.actingActor;this.game.actingActor=actor;
    try{node=this.game.collective(collectiveNode,{after:job.collectiveCursor??null}).next().value;}finally{this.game.actingActor=previous;}
    if(!node){
     if(job.record)this.active.records.arena.putByte(job.record+2,0);
     // B9B4/B9CA release the exhausted ALL node; B9C7 resolves the next
     // command in the same request, rather than discarding that suffix.
     advanceSyntax();delete job.collectiveCursor;
     if(job.index<job.nodes.length)continue;
     release();delete state.pending[actor];return refusedRequest;
    }
    job.collectiveCursor=node.resolved[0]??null;
   }
   const ctx={...context,request:true,node,sender:job.sender,prefab:job.prefab};
   // B980 frees the sentence, and B9F5 the finished order, before C4D1 obeys
   // it: a conversation or the driver of a hailed cab takes their place.
   const early=!collectiveNode&&(Boolean(node?.quote)&&action===46||node&&action===31)&&!this.game.resolution.resolve(node,actor).failure;
   if(early){advanceSyntax();if(job.index>=job.nodes.length)release();}
   let result;
   if(node&&![21,22,29,30,45].includes(action)){
    const out=this.game.executeAs(node,actor,{requestRestriction:context.restriction});if(out.requestRefused){this.game.sourceDisplay.setChannel(0);this.print('681A',actor,{object:job.sender},messages);this.game.sourceDisplay.invalidateScratch(0x5D06);cancel(true);return refusedRequest;}
    // B969 jumps to B9B4 before storing the search iterator on refusal.
    if(out.failed==='resolution'||(action===46&&node.quote&&!out.cost)){cancel(true);return refusedRequest;}
    this.showAction(out,actor,messages,actions);this.showRefusal(out,actor,messages);result=out.objectRule?this.rule(out.objectRule,[out.args[0]??255,out.args[1]??255],{...ctx,saved:[action,...out.args,255].slice(0,3),isolated:true},messages,actions):{...yes(out.cost,{args:out.args}),success:out.cost>0||action===32};
   }else{
    // B191's failed semantic resolution returns to B9B4/B9AC: an NPC
    // discards the remaining request, without asking the player to clarify.
    if(node){args=this.resolveRequest(node,action,actor);if(!args){cancel(true);return refusedRequest;}}
    result=this.action(action,args,ctx,messages,actions);
   }
   // B969 (JR Z after CALL B191): a failed single request jumps to B9B4,
   // finds A01C=0 and returns through B9AC/B9B1 without B973/B976, so the
   // record keeps its previous iterator bytes. A collective request (ALL,
   // A01C set) resumes at B93E and keeps the cursor model below.
   if(node&&job.record){
    // B973/B976 preserve the first-argument iterator. The B190 flag
    // stops a single-selection search at its first successful entity.
    // Other entity searches end at the terminator. A room search keeps
    // its ordinal in the high byte (D39B/D3CD).
    const selected=collectiveNode?job.collectiveCursor:forcedSingle?result.args?.[0]:undefined;
    const kind=this.game.resolution.model(action).classes[0];
    // B34F starts from zero whatever is no entity; amounts and commands
    // without an argument never move it.
    const iterator=collectiveNode&&selected===null||!kind||kind===5||kind===6?0:kind<5?(collectiveNode?selected:this.w.rooms.length)<<8:0x8B6F+3*(selected??this.w.entities.length);
    if(collectiveNode)this.active.records.arena.putByte(job.record+2,128);
    this.active.records.arena.putWord(job.record+3,iterator);
   }
   if(collectiveNode)return result.defer?result:{handled:true,cost:result.cost};
   if(!early)advanceSyntax();
   if(!job.nodes||job.index>=job.nodes.length){release();delete state.pending[actor];}
   if(result.defer)return result;
   if(result.cost)return {handled:true,cost:result.cost};
   // B983: one sentence per call, whatever came of it. A free or refused one
   // leaves the rest of the request to the actor's next search.
   return {handled:true,cost:0};
  }
 }
 resolveRequest(node,action,actor){return this.game.resolution.resolve(node,actor).args??null;}
 select(value,kind,actor){
  const w=this.w;if(kind===0)return value;
  const valid=id=>{
   if(kind<=4){const r=w.rooms[id];if(!r)return false;if((kind===1||kind===2)&&!(r.flags&128))return false;if(kind===1||kind===3)return w.rooms[w.roomOf(actor)].exits.some(e=>e.target===id);return true;}
   if(kind===5||kind===6)return value===254;
   const e=w.entities[id];if(!e)return false;
   if(kind>=12&&!e.person)return false;
   if([8,9,10,11,13,14,15].includes(kind)&&!w.perceived(id,actor))return false;
   if(kind===10&&!w.owns(actor,id))return false;
   if(kind===11&&e.rooms.length===1)return false;
   if(kind===9&&(e.person||e.rooms.length!==1||w.owns(actor,id)||w.owns(id,actor)||w.entities.some(e=>e.person&&w.owns(e.id,id))||w.weight(id)>w.remainingCapacity(actor)))return false;
   return true;
  };
  if(value!==255)return valid(value)?value:null;
  const limit=kind<=4?w.rooms.length:w.entities.length;for(let id=0;id<limit;id++)if(valid(id))return id;return null;
 }
 bind(context,args){
  for(let i=0;i<2;i++)if(context.saved[i+1]===255)context.saved[i+1]=args[i];
  if(context.isolated)return;
  const frame=context.local?this.state.playerLocal:this.active.vm.state(context.actor).contexts.at(-1);if(frame?.record){const a=this.active.records.arena;a.putByte(frame.record+3,context.saved[1]);a.putByte(frame.record+4,context.saved[2]);a.putByte(frame.record+6,context.saved[0]);}
 }
 rule(name,input,context,messages,actions){
  const g=this.game,w=this.w,meta=g.data.npcPrograms.rules[name];if(!meta)throw new UnsupportedFeature('contratto NPC '+name);
  this.state.argumentClasses=[...meta.classes];
  this.state.executionPhase=0; // C59B: preflight before enumerating rule arguments.
  // C5B2/C5C5 reject invalid literals before execution. With both
  // arguments specified, C5EB/C5EE reach C5F4 before C989 tests the
  // rule's classes, light and predicate, even when that predicate fails.
  if(meta.classes.some((kind,i)=>[5,6].includes(kind)&&input[i]!==254))return no();
  if(!meta.classes.some((kind,i)=>kind!==0&&input[i]===255))this.state.executionPhase=1;
  const actor=context.actor;
  if(!meta.classes.some((kind,i)=>kind!==0&&input[i]===255))this.projectArguments(input);
  const searching=meta.classes.some((kind,i)=>kind!==0&&input[i]===255);
  const candidates=(value,kind)=>value!==255||kind===0?[value]:Array.from({length:kind<=4?w.rooms.length:w.entities.length},(_,i)=>i);
  for(const first of candidates(input[0],meta.classes[0]))for(const second of candidates(input[1],meta.classes[1])){
   const args=[first,second];this.projectArguments(args);const options={actor,phase:searching?0:1};
   if(!this.checks.rule(meta,args,options)){if(name==='object.open'&&this.checks.failure==='mask')specialObjectBody(this,name,args,context,messages);continue;}
   if(this.predicate(name,args,context)){
    if(searching){this.state.executionPhase=1;if(!this.checks.rule(meta,args,{actor,phase:1}))return no();}
    this.temporaryCost(meta.cost);this.state.executionPhase=1;this.state.announcementMode=1;return this.ruleBody(name,args,context,messages,actions);
   }
  }
  return no();
 }
 predicate(name,args,context){
  const meta=this.game.data.npcPrograms.rules[name];
  if(meta.predicateSource&&!['counter.delete','counter.decrement','entity.at'].includes(name))this.ruleResults.invalidate();
  const result=this.evaluatePredicate(name,args,context);if(meta.predicateSource)this.ruleResults.predicate(name,meta,context.actor,args);return result;
 }
 evaluatePredicate(name,args,context){
  const [first,second]=args,w=this.w,actor=context.actor;
  switch(name){
   case 'counter.delete':case 'counter.decrement':return this.active.records.records('counters').some(p=>this.active.records.arena.byte(p)===actor);
   case 'entity.at':return w.roomOf(first)===second;
   case 'entity.samePlace':return first!==second&&w.roomOf(first)===w.roomOf(second);
   case 'entity.sameContainer':return first!==actor&&this.active.primitives.root(first)===this.active.primitives.root(actor);
   case 'parent.save':return w.entity(first).parent!==null;
   case 'location.exitDirection':{const edge=w.rooms[w.roomOf(actor)].exits.find(e=>e.target===first);return !!edge&&edge.direction_id<=10;}
   case 'balance.negative':return balance(w,actor)!==null&&balance(w,actor)<0;
   case 'balance.positive':return balance(w,actor)!==null&&balance(w,actor)>0;
   case 'balance.settled':return balance(w,actor)===null||balance(w,actor)===0;
   case 'cab.customerPresent':case 'cab.disembarkRemaining':return w.entity(first).parent===actor-1&&first!==actor;
   case 'money.balanceAsLiteral':return account(w,first)!==null&&balance(w,first)>=0;
   case 'money.pay':{const encoded=this.state.literal&32767,amount=(encoded&127)+(encoded>>>8)*128;return account(w,actor)!==null&&(balance(w,actor)&65535)>=amount;}
   case 'unimplemented.E452':return first!==actor;
   case 'object.streamClue':return actor===0;
   case 'object.inspectClosely':{for(let p=w.entity(first).parent;p!==null;p=w.entity(p).parent)if(w.entity(p).person)return p===actor;return true;}
   default:return true;
  }
 }
 ruleBody(name,args,context,messages,actions){
  if(this.game.data.npcPrograms.rules[name].program)return this.runRuleBody(name,args,context,messages,actions);
  const frame=this.ruleResults.begin(name,context.actor),result=this.runRuleBody(name,args,context,messages,actions);this.ruleResults.finish(frame);return result;
 }
 runRuleBody(name,args,context,messages,actions){
  const g=this.game,w=this.w,meta=g.data.npcPrograms.rules[name],actor=context.actor;
  const [first,second]=args;
  // Predicates run before allocating a deferred context or binding arguments.
  if(name==='parent.save'&&w.entity(first).parent===null)return no();
  if(name==='unimplemented.E452'&&first===actor)return no();
  if(name==='cab.disembarkRemaining'&&(w.entity(first).parent!==actor-1||first===actor))return no();
  if(name==='money.balanceAsLiteral'&&(!account(w,first)||balance(w,first)<0))return no();
  if(meta.program)return {cost:meta.cost,defer:meta.program,args};
  // Header checks precede binding, but a body may still return failure after
  // successful binding (the hour test is one such case).
  this.bind(context,args);
  let result;
  const records=this.active.records,counter=records.records('counters').find(p=>records.arena.byte(p)===actor);
  switch(name){
   case 'npc.jonesEvidence':if([16,17,67].includes(second))this.state.facts.find(f=>f.start===0x9981).terms[7]|=0x200;result=yes();break;
   case 'npc.revealJones':if(second!==67){result=yes();break;}if(!w.perceived(67,actor))throw new UnsupportedFeature('TELL di Tricia senza i vestiti visibili: il rifiuto originale non ritorna al prompt (A9B0)');this.active.identityChange=95;this.state.facts.find(f=>f.start===0x9981).terms[5]|=0x200;result=yes();break;
   case 'npc.tellBody':{const proper=Boolean(w.entity(first).noun&32768);if(!proper)g.sourceDisplay.invalidateScratch(0x5D10);this.print('6830',actor,{object:first,actorNameFrame:0x5D16,...(proper?{objectNameFrame:0x5D20}:{}),textArguments:[g.dialogue.topic(actor,second)]},messages);result=yes(1);break;}
   case 'counter.create':{
    const p=records.prepend('counters',[actor,0]);const random=second===255?0:g.runtimeRandom.absolute(second,{actor,mixOffset:5,purpose:'private-counter',instruction:context.operation?.source});records.arena.putByte(p+1,(first+random)&255);result=yes();break;
   }
   case 'counter.decrement':if(!counter)return no();{const n=(records.arena.byte(counter+1)-1)&255;records.arena.putByte(counter+1,n);if(!n){records.remove('counters',counter);return no();}result=yes();break;}
   case 'counter.delete':if(!counter)return no();records.remove('counters',counter);result=yes();break;
   // CE3B/CE57 materialize the live DOMAIN operands before F19A draws.
   case 'unimplemented.F198':
    if(context.operation&&!context.request&&!context.isolated&&!context.local)g.sourceDisplay.probabilityFrame(first,this.ruleResults.values[0],context.probabilityCallerB);
    else g.sourceDisplay.invalidateScratch(0x5D60,0x5D69);
    result=first>=g.runtimeRandom.percent({actor,mixOffset:5,purpose:'probability-predicate',operands:[255,first,second],instruction:context.operation?.source})?yes():no();break;
   case 'entity.relocate':result=yes(2,{observerScopeLost:this.relocate(first,second,messages,{actor,released:true,direction:w.entity(first).attributes&64?w.rooms[w.roomOf(first)].exits[0]?.direction_id:null})});break;
   case 'location.exitDirection':{const edge=w.rooms[w.roomOf(actor)].exits.find(e=>e.target===first);if(!edge||edge.direction_id>10)return no();context.saved[1]=edge.direction_id;result=yes();break;}
   case 'unimplemented.E4C9':{
    const travel=[2,3,4].includes(first);
    if(travel)this.print('7611',actor,{preserveArrivalName:true},messages); // Announce before hiding the train.
    w.entity(actor).attributes=travel?w.entity(actor).attributes&127:w.entity(actor).attributes|128;
    // E4F6 clears the destination's seen flag before CA7F/CA9E prints the
    // passenger's scene. That display sets it again; later visits are brief.
    w.rooms[first].flags&=~64;result=yes(0,{observerScopeLost:this.relocate(actor,first,messages,{actor})});break;
   }
   case 'unimplemented.DDBE':this.temporaryCost(first,{lowOnly:true});result=yes(first);break;
   case 'unimplemented.EBD5':context.saved[0]=(first+1)&255;result=yes();break;
   case 'unimplemented.EAF6':w.entity(second).parent=first;w.entity(second).rooms=[50];w.entity(first).rooms=[50];result=yes();break;
   case 'unimplemented.EB11':result=this.state.facts.find(f=>f.start===0x99A9).flags&2?yes():no();break;
   case 'unimplemented.EB19':result=this.state.facts.find(f=>f.start===0x9997).flags&2?yes():no();break;
   case 'unimplemented.F1F6':w.entity(first).attributes|=128;result=yes();break;
   case 'unimplemented.F203':w.entity(first).attributes&=~1;result=yes();break;
   case 'unimplemented.F210':w.entity(first).attributes|=1;result=yes();break;
   case 'cab.arrive':{const vehicle=w.entity(actor).parent;w.entity(vehicle).attributes|=128;result=yes(0,{observerScopeLost:this.relocate(vehicle,first,messages,{actor,sceneSource:'cab-arrival'})});}break;
   // E6F0 writes the enumerated passenger temporarily. D031 commits the
   // working arguments and restores an already bound service customer.
   case 'cab.customerPresent':if(w.entity(first).parent!==actor-1||first===actor)return no();result=yes();break;
   case 'cab.warnDebtor':{
    const frame=this.active.vm.state(actor).contexts.at(-1);
    const force=frame?.saved[1]===0;
    // E725 prints this warning under an extra saved AF. The original's
    // formatter can reach below the ordinary narrative glyph workspace.
    if(force||w.perceived(actor))g.sourceDisplay.invalidateScratch(0x5D0E,0x5D11);
    this.print('6C54',actor,{},messages,{force});
    if(!force&&!w.perceived(actor))g.sourceDisplay.offstageFareWarning(w.entity(actor).noun);
    result=yes();break;
   }
   case 'cab.demandPayment':this.demand(actor,first,second,messages);result=yes();break;
   case 'money.balanceAsLiteral':this.state.literal=encodeMoney(balance(w,first))|128;context.saved[1]=254;result=yes();break;
   case 'money.pay':{const amount=this.state.literal&32767,pence=(amount&127)+(amount>>>8)*128;if(!transferMoney(w,actor,second,pence))return no();this.sayPayment(actor,second,pence,messages);result=yes(1);break;}
   default:result=name.startsWith('object.')?specialObjectBody(this,name,args,context,messages):this.advanced.body(name,args,context,messages)??this.active.primitives.body(name,args,context);
  }
  if(result.ended)return result;
  if(result.success)this.bind(context,args);
  if(result.observerScopeLost){
   // CBEA–CBFF fail to restore the observer on an imperceptible arrival.
   // CD91/D026 then commits the working scope through Holmes while IY
   // still identifies the visiting actor. Without a Holmes context this
   // overwrites that actor's ROOT, even while its child scope is suspended.
   // A program of Holmes's own (FOLLOW, GO TO) that waits meanwhile is such
   // a context too: the train's destination becomes the person he follows.
   const local=this.state.playerLocal,frame=this.state.foreignContexts[w.player]?.at(-1)??local?.state?.contexts?.at(-1);
   if(local&&frame&&frame.record===local.record)local.saved=[...context.saved];
   if(frame){frame.saved=[...context.saved];records.arena.putByte(frame.record+3,context.saved[1]);records.arena.putByte(frame.record+4,context.saved[2]);records.arena.putByte(frame.record+6,context.saved[0]);}
   else this.active.vm.state(actor).saved.splice(0,3,...context.saved);
  }
  return result;
 }
 node(action,args){
  const model=this.game.data.actions.find(a=>a.id===action);if(!model)throw new UnsupportedFeature('azione interna NPC '+action);
  // C4D1 starts from the selected action model. Keep its dictionary
  // references, since parsing IN as player input can turn it into VISIT.
  const [verb,r1,r2,modifier]=model.words.map((word,i)=>word?model.wordReferences[i]&0x0FFF:0);
  return {verb,modifier,groups:args[0]===255?[]:[{noun:0,qualifiers:[],relations:[r1,r2].filter(Boolean)}],resolved:args.filter(v=>v!==255),subject:null,all:false,exclusion:false,quote:null};
 }
 // C8EF updates a slot only for an ID below FE. Class <5 selects the
 // room index; other classes select the entity index. FE/FF preserve the
 // previous pointer rather than clearing it. Unknown semantic searches
 // revoke ownership until a reconstructed C929/C989 call publishes it.
 projectArguments(args){const pointers=this.state.argumentPointers??(this.state.argumentPointers=[null,null]);for(let i=0;i<2;i++){const id=args[i];if(!Number.isInteger(id)||id>=254)continue;const kind=this.state.argumentClasses?.[i],table=kind===null||kind===undefined?null:kind<5?this.worldSource.layout.rooms:this.worldSource.layout.entities;pointers[i]=table?.find(e=>e.id===id)?.start??null;}}
 checkAction(action,args,actor,{phase=1,ordinaryDomain=false}={}){
  const catalog=this.game.data.argumentChecks;if(!catalog)return null;
  const actorRule=[47,48].includes(action)?catalog.entities[actor]?.[action]:null;
  const pointer=actorRule||catalog.entities[args[0]]?.[action]||this.game.data.actions.find(a=>a.id===action)?.rule;
  const meta=catalog.headers[pointer];
  if(ordinaryDomain&&action===28&&meta?.classes[0]===11){
   // The global GO THROUGH preflight checks perception at C7FE. C863's
   // ordinary DOMAIN frame leaves the last D363 index entry at 5D5E.
   const acting=this.w.entities[actor],target=this.w.entities[args[0]];
   const table=this.worldSource.layout.tables.find(row=>row.start===0x8B6F);
   const searched=target&&(target.attributes&128)?target:acting;
   const at=table?.values.findIndex((id,index)=>index%3===0&&id===searched?.id);
   this.game.sourceDisplay.passagePerceptionIndex(target&&acting?.parent===null&&target.parent===null&&at>=0?table.start+at:null);
  }
  return meta?this.checks.rule(meta,[args[0]??255,args[1]??255],{actor,phase}):null;
 }
 setActionClasses(action){this.modelFlags(action);const model=this.game.data.actions.find(a=>a.id===action);if(model?.classes){this.state.argumentClasses=[...model.classes];const pointers=this.state.argumentPointers??(this.state.argumentPointers=[null,null]);for(let i=0;i<2;i++)if(model.classes[i]!==0&&![5,6].includes(model.classes[i]))pointers[i]=null;}}
 action(action,input,context,messages,actions){
  // Failed preflight never enters CB34. Deferred actions may call a predicate first.
  const actor=context.actor,w=this.w,g=this.game,priorResults=[...this.ruleResults.values];let preflightRejected=false;this.state.executionPhase=0; // C4E9 action preflight.
  if(action>=128&&action<153){const meta=g.data.npcPrograms.internalActions?.[action];if(!meta)throw new UnsupportedFeature('azione interna '+action);return this.rule(meta,input,context,messages,actions);}
  if(context.forbidden&&!context.request){
   // CBA7 refuses each candidate that gets as far as the predicate.
   const candidates=input[0]===255&&g.resolution.model(action)?.classes[0]>=7?w.entities.map(e=>[e.id,input[1]]):[input];
   const refused=candidates.filter(args=>g.resolution.evaluate(action,args,actor,{restricted:true})?.refused).length;
   if(refused){g.sourceDisplay.setChannel(0);for(let i=0;i<refused;i++)this.print('681A',actor,{},messages);g.sourceDisplay.invalidateScratch(0x5D06,0x5D31);this.ruleResults.invalidate();return no();}
  }
  this.setActionClasses(action);
  if(!this.state.argumentClasses.some((kind,i)=>kind!==0&&input[i]===255))this.projectArguments(input);
  if([29,30].includes(action)&&[31,34].includes(actor)){this.ruleResults.invalidate();return this.travel(actor,input[0],action===30,messages);}
  if([29,30].includes(action)&&actor===11){this.ruleResults.invalidate();return this.advanced.policeTravel(actor,input[0],action===30,messages,input[1]);}
  if(action===45&&[31,34].includes(actor)){this.ruleResults.invalidate();return {cost:0,defer:'E08F',args:input};}
  if([21,22].includes(action)){
   // E44C/E28D compare the actor with the resolved target without
   // changing the predicate's IX argument or IY rule header.
   if(input[0]!==255&&!context.request&&!context.isolated&&w.display?.pictureWindow){
    const header=g.data.actions.find(entry=>entry.id===action).rule;
    this.ruleResults.write(this.state.argumentPointers[0],parseInt(header,16));
   }else this.ruleResults.invalidate();
   return {cost:0,defer:'E456',args:[input[0],255]};
  }
  const classByAction={12:8,13:8,24:8,25:8,40:8,31:8,19:8,41:9,42:9,44:9,11:9,23:9,16:10,17:10,38:10,39:10,36:8,14:8,26:10,32:0,49:0};
  let args=input.slice();if(action===31){if(args[0]===255){const e=w.entities.find(e=>g.cab.available(e,actor));if(!e)return no();args[0]=e.id;}}
  else if(classByAction[action]!==undefined){if(args[0]===255&&classByAction[action]!==0){const previous=g.actingActor;g.actingActor=actor;try{const e=w.entities.find(e=>{const checked=this.checkAction(action,[e.id,args[1]],actor,{phase:0});return checked!==false&&g.resolution.passes(action,[e.id,args[1]],actor);});if(!e)return no();args[0]=e.id;}finally{g.actingActor=previous;}}else{preflightRejected=this.checkAction(action,args,actor)===false;const selected=this.select(args[0],classByAction[action],actor);if(selected===null)return no();args[0]=selected;}}
  this.projectArguments(args);
  // Action lookup: a resolved entity without an OPEN/CLOSE rule is a
  // failed operation, not an untranslated special body (e.g. Daphne ED2A).
  if([14,36].includes(action)&&!w.entity(args[0]).rules.some(r=>r.action===action))return no();
  // CB2C reloads CB28..CB2B into IX/IY before the selected body. Keep the
  // entering words for that body only if no modelled bridge call changes
  // them first; the body still decides what it publishes.
  const entering=[...this.ruleResults.values];
  this.ruleResults.invalidate(); // Selected ordinary callbacks remain unknown until projected.
  const untouched=this.ruleResults.changes;
  if(action===31){const vehicle=w.entity(args[0]);if(!g.cab.available(vehicle,actor))return no();g.text.setQualifierMode(0);g.cab.arrive(vehicle,actor,{domainAction:!context.request});const out={messages:[{kind:'narrative',text:w.name(actor).replace(/^./,c=>c.toUpperCase())+' hails '+w.name(vehicle.id)+'.'}],cost:1,action,args};this.showAction(out,actor,messages,actions,{argumentFlags:!context.request&&!context.isolated});this.bind(context,args);return yes(1,{args});}
  if(input[0]===255||classByAction[action]===undefined)preflightRejected=this.checkAction(action,args,actor,{ordinaryDomain:!context.request&&!context.isolated})===false;
  const headerCost=g.data.entities[args[0]]?.rules.find(r=>r.action===action)?.headerCost??g.data.actions.find(a=>a.id===action)?.headerCost;if(headerCost!==null&&headerCost!==undefined)this.temporaryCost(headerCost);
  this.state.executionPhase=1;this.state.announcementMode=1; // C53C / CA37: execute the selected action.
  if(action>=1&&action<=10&&!preflightRejected&&!context.request&&!context.isolated)g.sourceDisplay.directionalSearchReturn();
  const out=g.executeAs(this.node(action,args),actor,{textContext:context.prefab&&[47,48].includes(action)?{actorNameFrame:0x5D1A}:null,enteringResults:this.ruleResults.changes===untouched?entering:null});if(actor===w.player&&!out.projected&&out.messages.some(m=>m.kind==='narrative')){g.sourceDisplay.feed('\n');messages.push({kind:'narrative',text:'',raw_text:'\n'});}
  // Only a rejected global header with no local override proves no callback ran.
  if(preflightRejected&&!g.data.argumentChecks.entities[args[0]]?.[action]&&!out.cost&&!out.objectRule)this.ruleResults.write(...priorResults);
  this.showAction(out,actor,messages,actions,{argumentFlags:!context.request&&!context.isolated});
  this.showRefusal(out,actor,messages);
  if(out.objectRule)return this.rule(out.objectRule,[out.args[0]??255,out.args[1]??255],context,messages,actions);
  // B9B4 executes a queued command in its own working arguments. A completed
  // immediate request does not bind the suspended program's root arguments;
  // deferred requests get their own context via NpcProgram.defer instead.
  if(out.cost||action===32){if(!context.request)this.bind(context,args);return yes(out.cost,{args});}return no();
 }
 annotateArgumentPrefix(out,messages=out.messages,{player=false,actor=player?this.w.player:undefined}={}){
  const w=this.w;
  // The action formatter flushes WEAR at frame2A; its final scan owns1E/1F.
  // The argument qualifiers use2C (scan AF20/21) and the final noun46.
  // A fresh, short
  // wide-row caption cannot wrap back below that verb's scan frame.
  const display=this.game.sourceDisplay.state;
  if(player&&!out.projected&&out.cost&&out.action===51&&out.args[0]!==undefined&&w.display?.pictureWindow&&display.windowMode===0&&display.cursor===0&&display.remaining===36&&!display.pending&&display.spacingFlag===0&&display.counter+3<15){
   const id=out.args[0],name=w.name(id);
   for(const m of messages)if(!m.scene_trace&&m.text==='You wear '+name+'.'&&m.text.length<36){
    const trace=[];this.game.text.traceNameBuffer(trace,id,name,9);
    if(trace.length){for(const raw of trace)raw.affectsStack=false;m.scene_trace=[{kind:'wear-action-verb',start:4,end:8,frame:0x5D2A},{kind:'wear-argument-prefix',start:9,end:9+name.lastIndexOf(' '),frame:0x5D2C},...trace];}
   }
  }
  // Ordinary CA76 exits: the article/qualifier uses2C, but the noun
  // returns to46. Its later wrap cannot replace the qualifier scan AF.
  if(!out.projected&&out.cost&&[13,25].includes(out.action)&&out.args[0]!==undefined&&Number.isInteger(actor)&&w.display?.pictureWindow&&display.windowMode===0&&display.cursor===0&&display.remaining===36&&!display.pending&&display.spacingFlag===0&&display.counter+4<15){
   const e=w.entity(out.args[0]),subject=w.entity(actor),name=w.name(e.id),raw=this.game.text.rawEntityName(e.id);
   const commonQualifiers=e.qualifiers.filter(q=>q&&!(q&32768));
   if((actor===0||subject.person&&(subject.noun&32768)&&w.name(actor).split(' ').length===1)&&!(e.noun&32768)&&commonQualifiers.length===1&&name.split(' ').length===3&&raw!==null&&raw.trim().toLowerCase()===name.toLowerCase())for(const m of messages)if(!m.scene_trace&&m.text.length<=72&&m.text.endsWith(name+'.')){
    const start=m.text.length-name.length-1,prefix=name.lastIndexOf(' '),trace=[];
    this.game.text.traceNameBuffer(trace,e.id,name,start);
    if(trace.length&&start+prefix<35){for(const t of trace)t.affectsStack=false;m.scene_trace=[{kind:'container-exit-prefix',start,end:start+prefix,frame:0x5D2C,flagsKnown:true},{kind:'container-exit-noun',start:start+prefix+1,end:m.text.length,frame:0x5D46},...trace];}
   }
  }
  if(!out.projected&&out.cost&&[12,43].includes(out.action)&&out.args[0]!==undefined){
    const e=w.entity(out.args[0]),name=w.name(e.id),prefix=name.lastIndexOf(' ');
    // A3DE -> A745/A751 -> D3E8: qualifiers of the entity argument
    // flush at frame5D2C. A word wrap clears the row at frame5D26;
    // only that proven caller may own scan AF and the saved shift C at5D1A–5D1C.
    if(!(e.noun&32768)&&e.qualifiers.some(v=>v&&!(v&32768))&&prefix>0)for(const m of messages)if(!m.scene_trace){const at=m.text.toLowerCase().lastIndexOf(name.toLowerCase());if(at>=0){
     const trainBoarding=Boolean(w.display)&&out.action===12&&e.name==='steam train';
     m.scene_trace=[{kind:trainBoarding?'train-board-name':'action-entity-prefix',
                     start:at,end:at+prefix,frame:0x5D2C,flagsKnown:true}];
    }}
   }
 }
 captureAnnouncementOperands(action,args){
  this.state.announcementOperands=[action,args[0]??255,args[1]??255];
 }
 showRefusal(out,actor,messages){
  const errors=actor===this.w.player?out.messages.filter(m=>m.kind==='error'):[];if(!errors.length)return;
  for(const e of errors)e.lower_projected=true;messages.push(...errors);this.game.sourceDisplay.error(errors);
 }
 sentenceEnded(line){this.closedLine=line;}
 // Every announcement ends with a full stop, whether or not it is seen.
 unseenAnnouncement(messages){this.sentenceEnded(messages.findLast(m=>m.kind==='narrative'&&m.text.trim()));}
 showAction(out,actor,messages,actions,{argumentFlags=false}={}){
  if(actor!==this.w.player&&!this.shown(actor))this.unseenAnnouncement(messages);
  if(out.cost&&(out.action>=1&&out.action<=10||[14,28,36,49,50].includes(out.action)))this.captureAnnouncementOperands(out.action,out.args);
  this.game.sourceDisplay.setChannel(0); // A306: action announcement mode1; A352 leaves zero, including suppressed output.
  const w=this.w,visible=out.visibilityResolved||this.shown(actor);
  if(out.offstageMovement&&argumentFlags){
   const model=this.game.data.actions.find(action=>action.id===out.action);
   const gate=out.action===28?w.entity(out.args[0]):null;
   const references=model?.wordReferences;
   this.game.sourceDisplay.offstageActionPeriod({
    doorNoun:gate&&!(gate.noun&0x8000)?gate.noun:null,
    modelFlags:model?.modelFlags[0],
    descriptor:references?(references[gate?1:0]&0x0FFF):null,
   });
  }
  // CAAF/CAF0: a shared door can be acted on from another room. Announce
  // its change to an observer in either room, replacing the unseen actor
  // with the original anonymous subject ($A036 = FF). CB01/D471 also
  // requires an exit from the ACTOR room to Holmes' room: the same door
  // entity is reused in distant buildings, which must not leak messages.
  const door=[14,36].includes(out.action)&&out.cost&&out.args[0]!==undefined?w.entity(out.args[0]):null;
  const anonymous=!visible&&door?.rooms.length>1&&door.rooms.includes(w.roomOf())&&w.perceived(door.id)&&w.rooms[w.roomOf(actor)].exits.some(exit=>exit.target===w.roomOf());
  if(visible||anonymous){const shown=out.messages.filter(m=>m.kind==='narrative').map(m=>anonymous?{...m,text:'Someone'+m.text.slice(w.name(actor).length)}:m);if(argumentFlags){this.annotateArgumentPrefix(out,shown,{actor});
    if(w.display?.pictureWindow&&out.action===31&&out.cost&&[30,33].includes(out.args[0])){
     const prefix=w.name(actor);
     if(w.entity(actor).person&&(w.entity(actor).noun&32768)&&prefix.includes(' '))for(const m of shown){
      const start=prefix.length+1;
      if(m.text.slice(start,start+5)!=='hails')continue;
      const name=w.name(out.args[0]),delimiter=m.text.length-1-name.split(' ').at(-1).length-1;
      m.scene_trace=[{kind:'qualified-hail-verb',start,end:start+5,frame:0x5D2A},
                     {kind:'qualified-hail-delimiter',start:delimiter,end:delimiter+1,frame:0x5D38}];
     }
    }
    if(actor===3&&out.cost&&[13,25].includes(out.action)&&[30,33].includes(out.args[0]))for(const m of shown)m.cab_action=true;
    if(w.display?.pictureWindow&&actor===3&&out.cost&&out.action===12&&[30,33].includes(out.args[0]))for(const m of shown){
     const start=m.text.indexOf(' into ')+1;
     const name=m.scene_trace?.find(part=>part.kind==='action-entity-prefix');
     if(name)name.kind='cab-board-name';
     // The target name flushes the preposition before D3D5 prints the article.
     if(start>0)m.scene_trace=[...(m.scene_trace||[]),{kind:'cab-board-into',start,end:start+4,frame:0x5D2A}];
    }
    // CA76's ordinary proper-door announcements stay above1E on a fresh
    // wide row. The qualifier/subject paths differ (anonymous:2A, visible:2C/
    // 2E); a bounded two-row message avoids MORE and its deeper callers.
    const display=this.game.sourceDisplay.state;
    const freshWide=w.display?.pictureWindow&&display.windowMode===0&&display.cursor===0&&display.remaining===36&&!display.pending&&display.spacingFlag===0;
    const rawMatches=id=>{const raw=this.game.text.rawEntityName(id);return raw!==null&&raw.trim().toLowerCase()===w.name(id).toLowerCase();};
    const properPair=id=>{const entity=w.entity(id);return Boolean(entity.noun&32768)&&w.name(id).split(' ').length===2&&rawMatches(id);};
    if(freshWide&&display.counter+3<15&&door&&(door.noun&32768)&&rawMatches(door.id)&&w.name(door.id).split(' ').length===3&&(anonymous||properPair(actor)))for(const m of shown)if(m.text.length<=72)m.preserve_renderer_low=true;
    // CBC2's qualified proper name has frame2C, with minimum20 before
    // a wrap. This independent low-byte contract does not own later cells.
    if(freshWide&&display.counter+2<15&&properPair(actor))for(const m of shown)if(m.arrival_entity===actor&&m.text.length<36)m.preserve_renderer_low=true;
    // With graphics off there is no picture window and the same CA76/CBC2
    // frames print on a fresh full-width row: "Tricia Fender opens tricias
    // front door.", "Mrs Jones enters." and "Mrs Jones closes tricias front
    // door." all stay at or above5D20 (seed 137, Tue 08:02 and 14:04-14:06).
    // Only these two low-byte contracts carry over.
    const freshText=!w.display?.pictureWindow&&display.windowMode===0&&display.cursor===0&&display.remaining===36&&!display.pending&&display.spacingFlag===0;
    if(freshText&&display.counter+3<15&&door&&(door.noun&32768)&&rawMatches(door.id)&&w.name(door.id).split(' ').length===3&&(anonymous||properPair(actor)))for(const m of shown)if(m.text.length<=72)m.preserve_renderer_low=true;
    if(freshText&&display.counter+2<15&&properPair(actor))for(const m of shown)if(m.arrival_entity===actor&&m.text.length<36)m.preserve_renderer_low=true;
    // CBC2 in the ordinary action caller keeps1A–1D for an unqualified
    // proper person name, and the independent1F contract is also verified.
    // Qualified names can wrap at a deeper frame;
    // queued/isolated callers deliberately lack this action-frame contract.
    const e=w.entity(actor);
    const name=w.name(actor),prefixEnd=name.indexOf(' ');
    // The qualified arrival frame is verified for Inspector Lestrade.
    if(e.person&&(e.noun&32768)&&e.qualifiers.some(Boolean)&&name.slice(0,prefixEnd)==='Inspector')for(const m of shown)if(m.arrival_entity===actor){
     m.scene_trace=[{kind:'arrival-person-prefix',start:0,end:prefixEnd,frame:0x5D2C}];
    }
    if(e.person&&(e.noun&32768)&&e.qualifiers.every(q=>!q||(q&32768)))for(const m of shown)if(m.arrival_entity===actor)Object.assign(m,{preserve_renderer_low:true,preserve_renderer_1f:true,preserve_renderer_23:true,preserve_renderer_22:true,preserve_renderer_1e:true,preserve_renderer_24:true,preserve_renderer_25:true,preserve_renderer_20:true,preserve_renderer_21:true,...(this.game.sourceDisplay.state?.cursor===0&&this.game.sourceDisplay.state?.remaining===36&&this.game.sourceDisplay.state?.pending===''&&this.game.sourceDisplay.state?.spacingFlag===0&&this.game.sourceDisplay.state?.counter+2<15&&m.text.length<36?{preserve_renderer_26:true,preserve_renderer_27:true,preserve_renderer_28:true,preserve_renderer_29:true,preserve_renderer_2a:true,preserve_renderer_2b:true}:{})});
   }
   // The ordinary DROP/TAKE OFF announcement formats its resolved argument
   // with D3D5. Replay semantic dictionary bytes, never the capitalized prose.
   if(!out.projected&&out.cost&&[16,43].includes(out.action)&&out.args[0]!==undefined){const id=out.args[0],name=w.name(id),raw=this.game.text.rawEntityName(id);if(raw)for(const m of shown){const at=m.text.toLowerCase().lastIndexOf(name.toLowerCase());if(at>=0){let normalized='';for(const c of raw.trimStart()){if(c==='\b')normalized=normalized.slice(0,-1);else normalized+=c;}if(normalized.toLowerCase()===name.toLowerCase())m.scene_trace=[...(m.scene_trace||[]),{kind:'raw-text-buffer',start:at,end:at+name.length,events:[{c:' ',known:true},...Array.from(raw.trimStart(),c=>({c,known:true}))]}];}}}
   // CA76 begins a directional announcement with a dictionary
   // delimiter. It flushes any trailing word of the preceding speech.
   if(!out.projected&&shown.length&&out.action>=1&&out.action<=10&&this.game.sourceDisplay.state?.pending){
    this.game.sourceDisplay.feed(' ');
    const previous=messages.at(-1);
    if(previous?.raw_text!==undefined)previous.raw_text+=' ';
   }
   messages.push(...shown);if(!out.projected)this.game.projectMessages(shown);}
  if(!visible&&!anonymous&&argumentFlags&&door&&!(door.noun&0x8000)){
   this.game.sourceDisplay.offstageActionPeriod({doorNoun:door.noun,modelFlags:this.state.modelFlags?.[0],descriptor:this.game.data.actions.find(action=>action.id===out.action)?.wordReferences[0]&0x0FFF});
  }
  if(out.cost||out.action===32||out.objectRule)actions.push({actor,id:out.action,arguments:out.args});
 }
 relocate(id,room,messages,notification={}){
  const w=this.w,g=this.game,before=w.roomOf(),visible=w.perceived(id),old=w.roomOf(id),actorOld=notification.actor===undefined?null:w.roomOf(notification.actor),directional=id===notification.actor&&notification.direction>=1&&notification.direction<=10;
  // E4B0 selects the FIRST exit of the old room for a walking entity. CA76
  // announces that action before E49B moves it, even when Holmes is in a train.
  if(directional){this.captureAnnouncementOperands(notification.direction,[id,room]);g.text.setQualifierMode(0);g.sourceDisplay.setChannel(0);this.modelFlags(notification.direction);} // CA76 -> A323: model lookup also occurs with suppressed off-stage output.
  if(directional&&visible){const message=g.text.directionalMovement(w.name(id),notification.direction,{relocatingActor:id});messages.push(message);g.projectMessages([message]);}
  if(directional&&!visible){
   this.unseenAnnouncement(messages);
   const model=g.data.actions.find(action=>action.id===notification.direction);
   g.sourceDisplay.offstageActionPeriod({descriptor:model?.wordReferences[0],modelFlags:model?.modelFlags[0]});
  }
  // E4A6 takes the entity out of whatever held it; the vehicles' own rules call
  // DD0E alone: a train Holmes has picked up leaves and stays his.
  w.move(id,room,notification.released?null:w.entity(id).parent);this.moved(room);
  if(before!==w.roomOf()){
   const room=w.rooms[w.roomOf()],full=!(room.flags&64);
   const parent=w.entity(w.player).parent;
   if(this.state.outputChannel===1){
    if(full)messages.push({kind:'narrative',text:'',image_room:w.roomOf()});
    this.lowerWindow(messages,()=>g.sceneMessage({full,source:notification.sceneSource??'arrival',perceptionRoom:before}).text);room.flags|=64;return false;
   }
   const boundedPicture=w.display?.pictureWindow&&notification.sceneSource==='cab-arrival'&&[30,33].includes(parent);
   const message={...g.sceneMessage({full,source:notification.sceneSource??'arrival',perceptionRoom:before}),image_room:full?w.roomOf():null,
    ...(boundedPicture?{picture_bounded:true}:{})};room.flags|=64;messages.push(message);g.projectMessages([message]);
   // D187's introduction tail and compound-subject prefix are projected by
   // the scene trace, including C374's return link on a wrapped word. Keep
   // those derived glyph fields for the ordinary hansom cab. The police
   // vehicle's extra caller still has unprojected AF/BC owners.
   // In D187 the common-name prefix can wrap with C374/SP=5D1A.
   // The deeper clear replaces the scan and video fields below 5D12.
   if(notification.sceneSource==='cab-arrival'&&full&&!room.description&&[30,33].includes(parent))g.sourceDisplay.invalidateScratch(0x5D0E,0x5D11);
   if(notification.sceneSource==='cab-arrival'&&!room.description&&parent===109)g.sourceDisplay.invalidateScratch(0x5D08,0x5D0F);
  }else if(old!==room&&id!==w.player&&[30,33].includes(id)&&notification.sceneSource!=='cab-arrival'&&w.perceived(id)){
   if(this.state.outputChannel===1)this.lowerWindow(messages,()=>w.name(id)+' is in '+g.text.roomName(room)+'.');
   else{const message={kind:'narrative',text:w.name(id)+' is in '+g.text.roomName(room)+'.'};message.text=message.text[0].toUpperCase()+message.text.slice(1);messages.push(message);g.projectMessages([message]);}
  }else if(old!==room&&!visible&&w.perceived(id)){
   // CAAF/CBC2 announce the outermost arriving entity; a vehicle's
   // passengers are described by their own subsequent actions.
   let outer=id;while(w.entity(outer).parent!==null)outer=w.entity(outer).parent;
   const lower=this.state.outputChannel===1;if(lower)this.lowerWindow(messages,()=>w.name(outer,{indefinite:true})+' enters.');
   const name=w.name(outer,{indefinite:true}),message={kind:'narrative',text:name[0].toUpperCase()+name.slice(1)+' enters.',arrival_entity:outer};
   if(name.startsWith('Inspector ')&&id===outer&&id===notification.actor){
    // CBEA enters the notification with one extra saved register pair.
    message.scene_trace=[{kind:'rule-arrival-person-prefix',start:0,end:name.indexOf(' '),frame:0x5D28}];
    message.rule_arrival_tick=w.tick;
   }else if(id===outer&&id===notification.actor&&!w.entity(id).person&&g.word(w.entity(id).noun)==='train'){
    // The same CBEA notification announces a train that moves itself.
    // Its qualifier and noun frames are traced; other vehicles are not.
    const words=name.split(' ');
    if(words.length===3)message.rule_arrival_vehicle={qualifierEnd:words[0].length+1+words[1].length,nounEnd:name.length};
   }
   if(!lower){messages.push(message);g.projectMessages([message]);}
  } // An internal, non-directional departure is silent in CAAF/CBC2.
  if(notification.actor!==undefined&&before===w.roomOf()&&actorOld!==before&&w.roomOf(notification.actor)===before){let outer=notification.actor;while(w.entity(outer).parent!==null)outer=w.entity(outer).parent;return !w.perceived(outer);}
  return false;
 }
 travel(actor,target,furiously,messages){
  const w=this.w,vehicle=actor-1,driver=w.entity(actor);
  // 9B50: wherever the driver is, any order to travel begins from the box.
  driver.parent=vehicle;driver.rooms=[w.roomOf(vehicle)];
  const route=this.routes.find(w.roomOf(vehicle),target,{furiously});if(!route){this.print('6C34',actor,{},messages);return yes();}
  const customer=this.active.vm.saved(actor)[1],playerBefore=w.roomOf();this.temporaryCost(route.cost);
  const money=account(w,actor);if(money)money.pence=wrapMoney(money.pence-route.fare);
  w.entity(vehicle).attributes&=127;w.rooms[1].flags&=~64;this.relocate(vehicle,1,messages,{sceneSource:furiously?'cab-departure-urgent':'cab-departure'});
  // 9B44 explicitly reloads the service customer into argument 2. CBEA has
  // an early return which leaves the current actor set to Holmes when a
  // notification cannot perceive its subject. Deferred contexts then belong
  // to Holmes, although the original actor's program pointer still advances.
  const hiddenArrival=playerBefore===1&&!w.perceived(actor);
  return {cost:route.cost,defer:'F3AD',args:[target,customer],scopeOwner:hiddenArrival?w.player:actor};
 }
 playerFrame(){return this.state.foreignContexts[this.w.player]?.at(-1);}
 playerAction(outcome){this.savePlayerWords([outcome.action,outcome.args?.[0]??255,outcome.args?.[1]??255]);}
 savePlayerWords(saved){this.use(({records})=>{const frame=this.playerFrame();if(frame){frame.saved=saved;records.arena.putByte(frame.record+3,saved[1]);records.arena.putByte(frame.record+4,saved[2]);records.arena.putByte(frame.record+6,saved[0]);}else this.state.playerRootSaved=saved;});}
 // D026: every completed stage copies the working words back to the actor row.
 completePlayerStage(){if(this.state.playerWorkingSaved){this.state.playerRootSaved=this.state.playerWorkingSaved;delete this.state.playerWorkingSaved;}}
 playerInputFailures(stages,messages,actions){
  if(this.state.playerFailures===undefined)throw new UnsupportedFeature('contatore dei tentativi del giocatore assente da questo salvataggio precedente');
  // CEB8 counts failed DOMAIN rules, not rejected input lines. CC8C yields
  // one minute at ten failures; empty node/token checks count too. Each
  // stage names the player program's continuation after the failed rule.
  // A1AF drops every sentence still parsed before the search at 992D, so a
  // minute that passes there already finds their records free.
  for(const pc of stages){this.temporaryCost(0);if(pc==='992D'&&!this.game.pending){delete this.state.parserRejected;this.discardParsed();}if(++this.state.playerFailures===10){this.completePlayerStage();this.temporaryCost(1);this.state.playerProgramCounter=pc;const [action,...args]=this.state.playerRootSaved;this.game.advance(1,{action,args,messages,actions,preservePlayerStage:true});if(this.game.ended)return;}}
  this.temporaryCost(0);this.state.playerProgramCounter='9923';this.state.argumentClasses=[0,0];
 }
 demand(actor,recipient,owner,messages){
  const amount=balance(this.w,owner);if(amount===null)return;
  const g=this.game,visible=this.shown(actor),c=visible?g.npcTextContext(actor):{};c.bufferVisible=visible;c.bufferSink=(ch,options)=>g.sourceDisplay.bufferFeed(ch,{...options,hidden:!visible});
  if(visible)c.actorNamePrefix=write=>{const previous=g.sourceDisplay.glyphFrame,upper=g.sourceDisplay.upperGlyphKnown;g.sourceDisplay.glyphFrame=0x5D1A;g.sourceDisplay.upperGlyphKnown=false;try{write();}finally{g.sourceDisplay.glyphFrame=previous;g.sourceDisplay.upperGlyphKnown=upper;}};
  // In the request for a fare, the recipient name call flushes the
  // preceding word "to" at the C388 entry used by the second argument.
  if(visible&&recipient===this.w.player)c.objectNameEntry=write=>{
   const p=g.sourceDisplay,frame=p.glyphFrame,upper=p.upperGlyphKnown,flags=p.glyphFlagsKnown;
   if(p.state?.pending!=='to'){write();return;}
   const videoLow=p.glyphVideoLowKnown;
   p.glyphFrame=0x5D24;p.upperGlyphKnown=false;p.glyphFlagsKnown=true;p.glyphVideoLowKnown=true;
   try{write();}finally{p.glyphFrame=frame;p.upperGlyphKnown=upper;p.glyphFlagsKnown=flags;p.glyphVideoLowKnown=videoLow;}
  };
  // The article in the fare formula flushes the buffered guv'nor.
  // When that word wraps, C374 saves the last space scan in frame 5D30.
  if(visible){
   const sink=c.sink,p=g.sourceDisplay;
   c.sink=ch=>{
    const pending=p.state.pending;
    if(ch===' '&&pending.toLowerCase()==="guv'nor"&&p.state.remaining<pending.length)
     p.glyphResidue(' ',0x5D30,35,0x5A20,null,{fareRowClear:true});
    sink(ch);
   };
  }
  const speakerNoun=this.w.entity(actor).noun;
  if(!visible){
   const display=g.sourceDisplay,recipientNoun=this.w.entity(recipient).noun;
   display.invalidateScratch(0x5D36,0x5D45);
   if(!(speakerNoun&0x8000)){
    display.offstageFareArticle({actor,noun:speakerNoun,
     record:this.worldSource.layout.entities.find(entity=>entity.id===actor)?.start,
     channel:this.state.outputChannel,relativeOffset:g.data.texts['6804']?.[0]?.relativeOffset});
    c.offstageFareChoice=()=>display.offstageFareChoice();
    if((recipientNoun&0x8000)&&(recipientNoun&0x0FFF))c.objectNameEntry=write=>{
     write();display.offstageFareRecipientName();
    };
   }
  }
  const prefix=g.text.render('6BB7',{...c,actor,object:recipient,other:owner}),pence=(-amount)&16383,money=' '+formatMoney(pence),tail=' "\n',suffix=money+tail;
  const append=text=>{for(const ch of text){g.sourceDisplay.bufferFeed(ch.replace('d','D'),{hidden:!visible});c.sink?.(ch);}};append(money);g.sourceDisplay.moneyCapital(pence);append(tail);
  if(visible)messages.push(g.textMessage(prefix+' '+suffix.trim(),c));else this.unseenAnnouncement(messages);
 }
 sayPayment(actor,recipient,pence,messages){this.game.text.setQualifierMode(0);this.game.sourceDisplay.setChannel(0);this.modelFlags(37); // E34B/CA76 -> A323/A38B, including off-stage payments.
  const w=this.w,amount=formatMoney(pence);if(!this.shown(actor)){this.unseenAnnouncement(messages);for(const ch of ' '+amount.replace(/d\./g,'D.'))this.game.sourceDisplay.bufferFeed(ch,{hidden:true});this.game.sourceDisplay.moneyCapital(pence);for(const ch of '.\n')this.game.sourceDisplay.bufferFeed(ch,{hidden:true});return;}const recipientName=recipient===w.player?'you':w.name(recipient);
  const text=w.name(actor)+' pays '+amount+(amount.endsWith('.')?' To ':' to ')+recipientName+'.';
  const message={kind:'narrative',text:text[0].toUpperCase()+text.slice(1),cab_action:[31,34].includes(actor)&&recipient===w.player,money_ends:[{end:text.indexOf(amount)+amount.length,pence}]};
  const titleEnd=recipientName.indexOf(' '),recipientEntity=w.entity(recipient);
  if(w.display&&[31,34].includes(actor)&&recipientEntity.person&&
     recipientEntity.noun&0x8000&&titleEnd>0&&titleEnd===recipientName.lastIndexOf(' ')){
   // The change announcement emits the recipient's title at SP5D2A.
   // If its last glyph fills the row, C374 reaches SP5D22.
   const start=text.length-recipientName.length-1;
   message.scene_trace=[{kind:'cab-change-recipient-title',start,end:start+titleEnd,frame:0x5D2A}];
  }
  messages.push(message);this.game.projectMessages([message]);}
 callback(actor,oldDue,messages){
  const id=actor.id,w=this.w;
  if(id===6){const e=w.entity(85);if(e.attributes&128&&this.state.burningNoteTicks!==255){this.state.burningNoteTicks=(this.state.burningNoteTicks-1)&255;if(!this.state.burningNoteTicks){e.qualifiers[0]=0x15B;e.name='burnt note';e.description=null;const fact=this.state.facts.find(f=>f.start===0x99A9);fact.terms[5]&=~0x0200;}}return;}
  if([5,8,9].includes(id)){this.state.visitRegisters={tick:w.tick,bytes:this.advanced.sleep(id)};return;}
  if(![2,3,4,11,12].includes(id))return;
  // 9CD2 loads the visitor’s room into B. The final encounter call
  // has C set to its target. D237 and C821 preserve the pair on return.
  const lastTarget=id===3?4:id===4&&this.state.flags.strakerMet?3:[11,12].includes(id)&&!this.state.flags.strakerMet?7:null;
  if(lastTarget!==null)this.state.visitRegisters={tick:w.tick,bytes:[w.roomOf(id),lastTarget]};
  if(id===2)delete this.state.visitRegisters;
  this.use(()=>{
   const counters=this.state.encounters[id],near=target=>w.roomOf(target)===w.roomOf(id)&&w.perceived(target,id);
   const encounter=(target,i,offset,text='6929',permanent=false,returnLink=0x9CEC)=>{
    // 9CF2's early path POPs its own return link into DE. The following
    // encounter's random call sees that link, not a fixed greeting context.
    if(!near(target)){counters[i]=Math.max(0,counters[i]-1);return returnLink;}
    if(counters[i])return returnLink;counters[i]=30+this.game.runtimeRandom.absolute(15,{actor:id,mixOffset:offset,purpose:'encounter:'+target});if(permanent)counters[i]=1;if(text)this.print(text,id,{object:target},messages);return offset;
   };
   // Every 9CF3 call writes the target, even when the encounter fails.
   // The other two slots still belong to the DOMAIN operation that earned
   // Watson this callback. CE4A/CE59 can leave their FF placeholders.
   if(id===3){
    const targets=[0,2,4];
    let offset=oldDue;
    for(const [i,target] of targets.entries())offset=encounter(target,i,offset);
    const last=this.state.lastDomainOperands;
    const operands=[last?.[0]===id?last[1]:null,targets.at(-1),last?.[0]===id?last[3]:null];
    const ctx={actor:id,mixOffset:offset,purpose:'watson-information',operands};
    if(this.game.runtimeRandom.percent(ctx)>=50){
     const draw=this.game.runtimeRandom.percent(ctx);
     this.information.recall(id,draw,messages);
    }
    return;
   }
   if(id===11||id===12){if(!this.state.flags.strakerMet){let offset=oldDue;for(const [i,target]of[0,3,7].entries())offset=encounter(target,i,offset,'6D9A',true,0x9D68);}return;}
   if(id===4){if(this.state.flags.strakerMet){const offset=encounter(0,0,oldDue);encounter(3,1,offset);}return;}
   if(id===2){
    if(near(4)&&near(0)&&!this.state.flags.strakerMet){this.state.flags.strakerMet=true;counters[0]=1;for(const room of [62,92])w.rooms[room].exits[0].gate=0;this.print(this.state.flags.lestradeMet?'7207':'7224',2,{object:4},messages);this.state.flags.lestradeMet=true;return;}
    let offset;if(near(0)&&!this.state.flags.lestradeMet){offset=encounter(0,0,oldDue,'71ED',false,0x9DCA);this.state.flags.lestradeMet=true;}else offset=encounter(0,0,oldDue,'6929',false,0x9DCA);
    const inspectFacts=near(0)&&!counters[1];
    offset=encounter(0,1,offset,null,true,0x9DDB);
    if(inspectFacts){
     // A successful 9DD8 continues through BC46/BC9C/BC74. With no
     // activated facts these scans emit nothing and BE5B leaves DE=2.
     // The early POP-return skips the complete proof scan.
     const {complete,incomplete}=this.information.scan();if(complete.length&&!(complete[0].flags&16))this.information.accept(complete[0],2,messages);else if(!complete.length&&incomplete.length)this.information.print('722D',2,messages,{fact:incomplete.at(-1)});
     offset=2;
    }
    encounter(3,2,offset);
    for(const at of [0x99E3,0x99F1,0x99A9])this.state.facts.find(f=>f.start===at).flags&=~1;
   }
  });
 }
 read(address){if(address===0xF60B)return this.state.nativeFillColor??null;const worldValue=this.worldSource.read(address);if(worldValue!==null)return worldValue;
  if(address===0xDA32||address===0xDA33){const end=this.state.lexicalGroupEnd;return end==null?null:address===0xDA32?end&255:end>>>8;}
  if(address===0xDC13||address===0xDC14)return this.state.lexicalMatch?.[address-0xDC13]??null;
  if(address>=0xBA1C&&address<0xBA20){const v=this.state.information.verification;if(!v)return null;return address===0xBA1C?v.recognized:address===0xBA1D?v.unproven:Number.isInteger(v.lastFact)?address===0xBA1E?v.lastFact&255:v.lastFact>>>8:null;}
  if(address>=0xBA60&&address<0xBA67){
   const value=this.state.information.watsonSelection;if(!value)return null;
   const handler=value.handler;
   return [value.mode,value.recording,...value.triple,handler==null?null:handler&255,handler==null?null:handler>>>8][address-0xBA60]??null;
  }
  if(address>=0xBA13&&address<0xBA1C){const r=this.state.information.resolution;if(!r)return null;const values=[...r.cursors,r.verb];if(address<0xBA19){const n=values[Math.floor((address-0xBA13)/2)];return Number.isInteger(n)?((address&1)?n&255:n>>>8):null;}return r.triple[address-0xBA19]??null;}
  if(address>=0xAAA8&&address<0xAAB2)return this.state.parserNominal?.[address-0xAAA8]??null;
  if(address>=0xC1F4&&address<=0xC1FB)return this.game.sourceDisplay.read(address);
  // A008 is the optional ZX Printer flag, not a darkness/room byte. PRINT
  // and NOPRINT update it; older JS saves without it retain boot.
  // D045 projects the selected player's room; CC29 projects the current
  // actor's room and record. These are live world fields, not seed inputs.
  if(address===0xCC0D){const actor=this.w.scheduler.current?.actor,local=this.active?.vm.states[actor]??this.state.program.states[actor];return local?Number(local.requestAvailable):actor===this.w.player?Number(this.w.scheduler.requests.some(r=>r.recipient===actor)):null;}
  if(address===0xCC0B){const actor=this.w.scheduler.current?.actor;if(actor===this.w.player)return this.state.playerFailures;return this.active?.vm.states[actor]?.failures??this.state.program.states[actor]?.failures??null;}
  if(address>=0xA013&&address<=0xA016){const pointer=this.state.argumentPointers?.[Math.floor((address-0xA013)/2)];return Number.isInteger(pointer)?((address&1)?pointer&255:pointer>>>8):null;}
  if(address===0xB549){const available=this.state.secondNumericAvailable;return available==null?null:available?255:0;}
  if(address===0xB649||address===0xB658)return this.state.rejectionSlot==null?null:(this.state.rejectionSlot===0?0x20:0x28);
  if(address===0xB868||address===0xB869){
   const pointer=this.state.lastConsumedQuote;
   return pointer==null?null:address===0xB868?pointer&255:pointer>>>8;
  }
  if(address===0xB934||address===0xB935)return this.state.requestOpcodes?.[address-0xB934]??null;
  if(address===0xD714)return this.state.editorTokenFlag??null;
  if(address>=0xCB28&&address<=0xCB2B)return this.ruleResults.read(address);
  if(address===0xC128)return this.w.display?.windowMode??null;
  if(address===0xA019)return this.w.display?.counter??null;
  if(address===0xA01F||address===0xA020)return this.state.temporaryCost?.[address-0xA01F]??null;
  if(address===0xA01C)return this.state.resolutionMode??null;
  if(address===0xD6B8)return this.state.playerResolutionMode??null;
  if(address===0xA022||address===0xA023){const value=this.state.dictionaryReference;return Number.isInteger(value)?address===0xA022?value&255:value>>>8:null;}
  if(address===0xA01D||address===0xA01E)return this.state.modelFlags?.[address-0xA01D]??null;
  if(address===0xA029||address===0xA02A){const value=this.state.parserTokenStart;return Number.isInteger(value)?address===0xA029?value&255:value>>>8:null;}
  if(address===0xA02B||address===0xA02C){const value=this.state.parserNextToken;return Number.isInteger(value)?address===0xA02B?value&255:value>>>8:null;}
  if(address===0xA02D)return this.state.previousTokenClass??null;
  if(address===0xA02E)return this.state.nominalModelSelector??null;
  if(address===0xA024)return this.state.parserMode??null;
  if(address===0xA025||address===0xA026||address===0xA851)return this.game.sourceDisplay.read(address);
  if(address===0xA028)return this.state.nameQualifierMode??null;
  if(address===0xA027)return this.state.outputChannel??null;
  if(address>=0xA35D&&address<=0xA35F)return this.state.announcementOperands?.[address-0xA35D]??null;
  if(address===0xA021)return this.state.argumentCheck??null;
  if(address===0xA01B)return this.state.clarificationOffset??null;
  if(address===0xA01A)return this.state.parserAll??null;
  if(address===0xA012)return this.state.parserCount??null;
  if(address===0xA011)return this.state.nativeGraphicsEnabled===undefined?null:Number(this.state.nativeGraphicsEnabled);
  if(address===0xA00F||address===0xA010)return this.state.argumentClasses?.[address-0xA00F]??null;
  if(address===0xA00C)return this.state.announcementMode??null;
  if(address===0xA00B)return this.state.executionPhase??null;
  if(address===0xA009)return this.w.roomOf();
  if(address===0xA00A){const actor=this.game.runtimeRandom.inFlight?.actor;return this.w.entities[actor]?.rooms.length===1?this.w.roomOf(actor):null;}
  if(address===0xA017||address===0xA018){const actor=this.game.runtimeRandom.inFlight?.actor,record=this.worldSource.layout.entities.find(e=>e.id===actor)?.start;return record===undefined?null:address===0xA017?record&255:record>>>8;}
  if(address===0xA008)return Number(this.state.printerEnabled??this.game.data.randomInputs.bootOptions.printerEnabled);
  const fact=this.state.facts.find(f=>address>=f.start&&address<f.start+6+2*f.terms.length);if(fact){const bytes=[fact.subject,fact.predicate,fact.object,fact.flags,fact.handler&255,fact.handler>>>8,...fact.terms.flatMap(v=>[v&255,v>>>8])];return bytes[address-fact.start];}
  if([0x9EC0,0x9ECA,0x9ED0].includes(address))return this.state.nightRest?.[{[0x9EC0]:5,[0x9ECA]:9,[0x9ED0]:8}[address]]??0;
  if(address===0x9E88)return this.state.flags.caseReady?1:0;
  if(address>=0x9FF6&&address<0xA002)return [...this.state.information.he,...this.state.information.it][address-0x9FF6];
  if(address>=0xA002&&address<0xA008)return this.state.information.addressee[address-0xA002];
  if(address>=0xDCFF&&address<=0xDD02){const room=this.state.lastRelocationRoom,ptr=room===undefined?0:this.worldSource.layout.rooms.find(r=>r.id===room).start;return [ptr&255,ptr>>>8,room??0,0][address-0xDCFF];}
  // A071 formats the clock from BFD9's updated registers before any
  // actor visits. BFC6 indexes its seven day names without a modulo.
  if(address>=0xBF6E&&address<0xBF79){
   const clock=this.w.clock(),offset=address-0xBF6E;
   if(offset<3&&clock.day>=7)return null;
   return clock.label.charCodeAt(offset);
  }
  if(address>=0x9FDD&&address<=0x9FE2){const c=this.w.clock();return [c.tick&255,c.tick>>>8,c.minute,c.hour,c.day,c.period==='am'?97:112][address-0x9FDD];}
  if(address===0x5C3C&&this.game.runtimeRandom.inFlight?.purpose==='watson-information'){
   // CC67 checks whether Holmes is visible from the current actor.
   return Number(this.w.perceived(this.w.player,3));
  }
  if(address===0xA02F||address===0xA030)return address===0xA02F?this.state.literal&255:this.state.literal>>>8;
  if(address===0xA031||address===0xA032){const literal=this.state.otherLiteral;return literal==null?null:address===0xA031?literal&255:literal>>>8;}
  if(address>=0xA033&&address<=0xA035)return this.game.runtimeRandom.inFlight?.operands?.[address-0xA033]??null;
  if(address===0xA036)return this.game.runtimeRandom.inFlight?.actor??null;
  if(address===0xA038)return this.state.nominalVisibility??null;
  if(address===0xA037)return this.w.random.seed;
  if(address===0xA03B||address===0xA03C){const timeout=this.state.editorTimeout;return timeout==null?null:address===0xA03B?timeout&255:timeout>>>8;}
  if(address===0xA039||address===0xA03A){const cursor=this.game.runtimeRandom.inFlight?.cursor??this.w.random.cursor;return address===0xA039?cursor&255:cursor>>>8;}
  if(address>=0x9C85&&address<0x9CA1){const callbacks=[[2,this.state.flags.strakerMet?0x9D95:0x9DFF],[3,0x9D13],[4,0x9D30],[11,0x9D48],[12,0x9D73],[8,0x9ED1],[9,0x9ECB],[5,0x9EC1],[6,0x9CA2]];return [...callbacks.flatMap(([id,at])=>[id,at&255,at>>>8]),255][address-0x9C85];}
  if(address===0x9CA1)return this.state.burningNoteTicks;
  if(address===0xA11A||address===0xA11B)return this.state.recordsSourceKnown?this.use(({records})=>{const link=records.arena.allocationLink;return link===null?null:address===0xA11A?link&255:link>>>8;}):null;
  const head=Object.entries(RECORD_HEADS).find(([,at])=>address===at||address===at+1);if(head||address===0x9FE3||address===0x9FE4)return this.state.recordsSourceKnown?this.use(({records})=>{const value=head?records.heads[head[0]]:records.arena.freeHead,at=head?head[1]:0x9FE3;return address===at?value&255:value>>>8;}):null;
  if(address===0x9963||address===0x9964){const word=this.game.data.informationRules?.predicateTerminator;return word==null?null:address===0x9963?word&255:word>>>8;}
  if(address>=0x994D&&address<0x9963){
   const index=address-0x994D,word=this.game.data.informationRules.predicates[index>>>1];
   return index&1?word>>>8:word&255;
  }
  if(address===0x9920)return this.game.data.npcPrograms.actorTerminator??null;
  if(address>=0x9860&&address<0x9920){const index=Math.floor((address-0x9860)/8),a=this.w.scheduler.actors[index],s=index===0?{pc:this.state.playerProgramCounter??'9923',saved:this.state.playerRootSaved}:this.active?.vm.state(a.id)||this.state.program.states[a.id],pc=parseInt(s.pc,16);return [a.id,pc&255,pc>>>8,...s.saved,a.due&255,a.due>>>8][(address-0x9860)%8];}
  const encounterCells={0x9D92:this.state.encounters[2][0],0x9D93:this.state.encounters[2][2],0x9D94:this.state.encounters[2][1]};for(const [id,start]of[[3,0x9D10],[4,0x9D2E],[11,0x9D45],[12,0x9D70]])for(const [i,v]of this.state.encounters[id].entries())encounterCells[start+i]=v;if(address in encounterCells)return encounterCells[address];
  if(address===0x9D90)return Number(this.state.flags.strakerMet);if(address===0x9D91)return Number(this.state.flags.lestradeMet);
  if(address===0x5C00)return 255; // ROM KSTATE: no key held in the injected-key protocol.
  if(!(address>=0x9570&&address<0x9860)&&!this.sourceBytes.has(address))return null;return this.use(({vm,records})=>{
  if(address>=records.arena.base&&address<records.arena.base+records.arena.bytes.length)return this.state.recordsSourceKnown?records.arena.byte(address):null;
  if(this.sourceBytes.has(address)){if(vm.erased.includes(address.toString(16).toUpperCase()))return 0;return this.sourceBytes.get(address);}
  return null;
 });}
 validate(){
  const s=this.state,byte=v=>Number.isInteger(v)&&v>=0&&v<=255,triple=v=>Array.isArray(v)&&v.length===3&&v.every(byte);
  for(const key of['resolutionMode','playerResolutionMode'])if(s[key]!==undefined&&s[key]!==null&&![0,128].includes(s[key]))throw Error('Invalid saved resolution mode');
  if(s.announcementOperands!==undefined&&!triple(s.announcementOperands))throw Error('Argomenti dell’annuncio non validi');
  const selection=s.information.watsonSelection;
  if(selection&&(!byte(selection.mode)||![0,1].includes(selection.recording)||!Array.isArray(selection.triple)||selection.triple.length!==3||selection.triple.some(value=>value!==null&&!byte(value))||selection.handler!==null&&(!Number.isInteger(selection.handler)||selection.handler<0||selection.handler>65535)))throw Error('Selezione di Watson non valida');
  const registers=s.visitRegisters;
  if(registers!==undefined&&(!Number.isInteger(registers?.tick)||registers.tick<0||registers.tick>65535||!Array.isArray(registers.bytes)||registers.bytes.length!==2||!registers.bytes.every(byte)))throw Error('Registri della visita NPC non validi');
  if(s.lastConsumedQuote!=null&&(!Number.isInteger(s.lastConsumedQuote)||s.lastConsumedQuote<0||s.lastConsumedQuote>65535))throw Error('Puntatore dell’ultima citazione non valido');
  if(s.lastDomainOperands!==undefined&&(!Array.isArray(s.lastDomainOperands)||s.lastDomainOperands.length!==4||!s.lastDomainOperands.every(byte)))throw Error('Operandi DOMAIN non validi');
  if(s.requestOpcodes!==undefined&&(!Array.isArray(s.requestOpcodes)||s.requestOpcodes.length!==2||s.requestOpcodes.some(value=>value!==null&&!byte(value))))throw Error('Opcode della richiesta NPC non valido');
  if(s.editorTimeout!=null&&(!Number.isInteger(s.editorTimeout)||s.editorTimeout<0||s.editorTimeout>65535))throw Error('Contatore dell’editor non valido');
  if(s.otherLiteral!=null&&(!Number.isInteger(s.otherLiteral)||s.otherLiteral<0||s.otherLiteral>65535))throw Error('Secondo letterale non valido');
  if(s.parserMode!=null&&(!Number.isInteger(s.parserMode)||s.parserMode<0||s.parserMode>255))throw Error('Modo sintattico non valido');
  if(s.nameQualifierMode!==undefined&&s.nameQualifierMode!==null&&(!Number.isInteger(s.nameQualifierMode)||s.nameQualifierMode<0||s.nameQualifierMode>255))throw Error('Modo dei qualificatori non valido');
  if(s.outputChannel!==undefined&&s.outputChannel!==null&&![0,1].includes(s.outputChannel))throw Error('Canale di output non valido');
  if(s.modelFlags!==undefined&&(!Array.isArray(s.modelFlags)||s.modelFlags.length!==2||s.modelFlags.some(v=>v!==null&&(!Number.isInteger(v)||v<0||v>255))))throw Error('Flag del modello non validi');
  if(s.ruleResultPointers!==undefined&&(!Array.isArray(s.ruleResultPointers)||s.ruleResultPointers.length!==2||s.ruleResultPointers.some(v=>v!==null&&(!Number.isInteger(v)||v<0||v>65535))))throw Error('Invalid saved rule result pointers');
  if(s.argumentCheck!==undefined&&s.argumentCheck!==null&&![0,1].includes(s.argumentCheck))throw Error('Invalid saved argument check');
  if(s.clarificationOffset!==undefined&&s.clarificationOffset!==null&&![0,8,18].includes(s.clarificationOffset))throw Error('Invalid saved clarification offset');
  if(s.temporaryCost!==undefined&&(!Array.isArray(s.temporaryCost)||s.temporaryCost.length!==2||s.temporaryCost.some(v=>v!==null&&(!Number.isInteger(v)||v<0||v>255))))throw Error('Costo temporaneo non valido');
  if((s.nativeGraphicsEnabled!==undefined&&typeof s.nativeGraphicsEnabled!=='boolean')||Boolean(s.nativeGraphicsEnabled)!==Boolean(this.w.display?.pictureWindow))throw Error('Profilo grafico del salvataggio incoerente');
  if(s.nativeFillColor!==undefined&&!byte(s.nativeFillColor))throw Error('Colore fill nativo non valido');
  if(s.parserNextToken!=null&&(!Number.isInteger(s.parserNextToken)||s.parserNextToken<0||s.parserNextToken>65535))throw Error('Cursore del parser non valido');
  if(s.parserTokenStart!=null&&(!Number.isInteger(s.parserTokenStart)||s.parserTokenStart<0||s.parserTokenStart>65535))throw Error('Puntatore iniziale del token non valido');
  if(s.editorTokenFlag!==undefined&&s.editorTokenFlag!==null&&![0,1].includes(s.editorTokenFlag))throw Error('Flag token editor non valido');
  if(s.parserAll!==undefined&&s.parserAll!==null&&![0,1,2].includes(s.parserAll))throw Error('Stato ALL/BUT non valido');
  if(s.secondNumericAvailable!=null&&typeof s.secondNumericAvailable!=='boolean')throw Error('Stato del secondo argomento numerico non valido');
  if(s.rejectionSlot!=null&&![0,1].includes(s.rejectionSlot))throw Error('Argomento rifiutato non valido');
  if(s.nominalVisibility!=null&&![0,1,2].includes(s.nominalVisibility))throw Error('Visibilità della ricerca nominale non valida');
  if(s.nominalModelSelector!=null&&![0,1].includes(s.nominalModelSelector))throw Error('Selettore nominale non valido');
  if(s.previousTokenClass!=null&&!byte(s.previousTokenClass))throw Error('Classe precedente del token non valida');
  if(s.parserCount!==undefined&&s.parserCount!==null&&!byte(s.parserCount))throw Error('Contatore parser non valido');
  if(s.lexicalGroupEnd!=null&&(!Number.isInteger(s.lexicalGroupEnd)||s.lexicalGroupEnd<0||s.lexicalGroupEnd>65535))throw Error('Limite del gruppo lessicale non valido');
  if(s.lexicalMatch!==undefined&&(!Array.isArray(s.lexicalMatch)||s.lexicalMatch.length!==2||s.lexicalMatch.some(v=>v!==null&&!byte(v))))throw Error('Stato confronto lessicale non valido');
  if(s.information?.verification){const v=s.information.verification;if([v.recognized,v.unproven].some(n=>n!==null&&!byte(n))||v.lastFact!==null&&(!Number.isInteger(v.lastFact)||v.lastFact<0||v.lastFact>65535))throw Error('Stato verifica ipotesi non valido');}
  if(s.information?.resolution){const r=s.information.resolution;if(!Array.isArray(r.cursors)||r.cursors.length!==2||[...r.cursors,r.verb].some(v=>v!==null&&(!Number.isInteger(v)||v<0||v>65535))||!Array.isArray(r.triple)||r.triple.length!==3||r.triple.some(v=>v!==null&&!byte(v)))throw Error('Stato ricerca informazioni non valido');}
  if(s.argumentPointers!==undefined&&(!Array.isArray(s.argumentPointers)||s.argumentPointers.length!==2||s.argumentPointers.some(v=>v!==null&&(!Number.isInteger(v)||v<0||v>65535))))throw Error('Puntatori argomenti non validi');
  if(s.argumentClasses!==undefined&&(!Array.isArray(s.argumentClasses)||s.argumentClasses.length!==2||s.argumentClasses.some(v=>v!==null&&!byte(v))))throw Error('Classi argomenti non valide');
  if(s.playerFailures!==undefined&&(!Number.isInteger(s.playerFailures)||s.playerFailures<0||s.playerFailures>9))throw Error('Contatore tentativi del giocatore non valido');
  if(s.playerProgramCounter!==undefined&&s.playerProgramCounter!=='9923'&&!(this.game.ended&&(s.playerLocal?.pc===s.playerProgramCounter||['9923','992D','9932','9937','9945'].includes(s.playerProgramCounter))))throw Error('Continuazione del giocatore fuori dal prompt');
  if(s.nightRest!==undefined&&(!s.nightRest||![5,8,9].every(id=>byte(s.nightRest[id]))))throw Error('Stato del riposo NPC non valido');
  if(s.announcementMode!==undefined&&![0,1].includes(s.announcementMode))throw Error('Modo annuncio non valido');
  if(s.executionPhase!==undefined&&![0,1].includes(s.executionPhase))throw Error('Fase di esecuzione regole non valida');
  if(s.parserNominal!==undefined&&(!Array.isArray(s.parserNominal)||s.parserNominal.length!==10||!s.parserNominal.every(byte)))throw Error('Buffer nominale del parser non valido');
  if(s.printerEnabled!==undefined&&typeof s.printerEnabled!=='boolean')throw Error('Stato della stampante non valido');
  if(s?.version!==1||s.profile!=='world-v5'||this.w.random?.profile!=='world-v5'||!byte(s.initialSeed)||typeof s.recordsSourceKnown!=='boolean'||!triple(s.playerRootSaved)||!s.pending||!s.foreignContexts||!s.flags||Object.values(s.flags).some(v=>typeof v!=='boolean')||!byte(s.burningNoteTicks))throw Error('Stato NPC v5 non valido');
  for(const [id,n]of[[2,3],[3,3],[4,2],[11,3],[12,3]])if(!Array.isArray(s.encounters?.[id])||s.encounters[id].length!==n||!s.encounters[id].every(byte))throw Error('Contatori incontri NPC non validi');
  for(const k of ['he','it','addressee'])if(!Array.isArray(s.information?.[k])||s.information[k].length!==6||!s.information[k].every(byte))throw Error('Contesto informazioni non valido');
  if(!Array.isArray(s.facts)||s.facts.length!==this.worldSource.layout.facts.length)throw Error('Record informazioni mancanti');
  for(const [i,f]of s.facts.entries())if(f.start!==this.worldSource.layout.facts[i].start||![f.subject,f.predicate,f.object,f.flags].every(byte)||!Number.isInteger(f.handler)||f.handler<0||f.handler>65535||!Array.isArray(f.terms)||f.terms.length!==this.worldSource.layout.facts[i].terms.length||f.terms.some(v=>!Number.isInteger(v)||v<0||v>65535))throw Error('Record informazioni non valido');
  this.use(({vm,records})=>{
   if(records.arena.base!==0x9570||records.arena.bytes.length!==752||Object.keys(vm.states).length!==23)throw Error('Archivio dei programmi NPC non valido');
   for(const root of this.game.data.npcPrograms.actors){const id=root.id===13&&this.w.scheduler.actors.some(a=>a.id===95)?95:root.id,state=vm.state(id),a=this.w.scheduler.actor(id);if(!a.enabled||a.program!=='domain')throw Error('Attore NPC v5 disabilitato');vm.node(state.pc);for(const frame of state.contexts)if(!records.records('contexts').includes(frame.record))throw Error('Contesto sospeso privo del record');}
   for(const [id,job]of Object.entries(s.pending)){vm.state(Number(id));if(!Array.isArray(job.syntax)||!Number.isInteger(job.index)||job.index<0||job.nodes&&job.index>=job.nodes.length)throw Error('Richiesta pendente non valida');}
   if(s.parserPending!=null&&(!this.game.pending||records.heads.syntax!==s.parserPending||records.arena.allocated.get(s.parserPending)!==30))throw Error('Chiarimento privo del nodo conservato');
   for(const frames of Object.values(s.foreignContexts)){if(!Array.isArray(frames))throw Error('Contesti esterni non validi');for(const frame of frames)if(!triple(frame.saved)||!records.records('contexts').includes(frame.record))throw Error('Contesto esterno privo del record');}
  });
 }
}
