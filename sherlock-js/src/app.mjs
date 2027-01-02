import {NODE_W,NODE_H,OPPOSITE,portDirection,boundary,cornerPoint,graphConnections,graphZones,arrangeGraph,graphHasObstacle,graphGeometry} from './location-graph.mjs';
import {Transcript} from './transcript.mjs';
import {SpectrumTerminal} from './spectrum.mjs';
import {ClientSession,engineStatus,gameStatus} from './session.mjs';
import {splitTurbo} from './turbo.mjs';
import {IdleClock,IDLE_KEY,IDLE_TURN} from './idle-clock.mjs';
import {installSplitter} from './split.mjs';
import {typedLine,enteredLine,isQuestion} from './command-window.mjs';
import {commandWords,completion,completeField,isCompletionKey} from './completion.mjs';
import {rememberTab,recallTab,TAB_SESSION_KEY,capturePresentation,lastResponse} from './tab-session.mjs';
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg';
const bundle=await fetch('./data/game.json').then(response=>{if(!response.ok)throw Error('Dati del gioco non disponibili');return response.json();});
// The page can be handed another engine before this module loads (the
// original program in its own emulator, from outside src/). The two engines
// never share or convert a game; this bundle itself holds no CPU or binary.
const EXTERNAL=globalThis.sherlockEngine??null,ORIGINAL=Boolean(EXTERNAL),originalStatus=EXTERNAL?.status??null;
// A page may also hand over a stage: something that shows the place in its own
// way beside the text. It only reads the state; the game is the same,
// but for the `rules` that it may ask to change.
const STAGE=globalThis.sherlockStage??null,stageText=text=>STAGE?STAGE.text(text):text;
const SPECTRUM_ASSETS=bundle.spectrum,session=ORIGINAL?EXTERNAL.create(bundle):new ClientSession(bundle,{npc_profile:'world-v5',seed:1,random_model:'substitute',...STAGE?.rules});
const ENGINE_NAME=ORIGINAL?'originale Z80':'JavaScript';
const gameHistory=()=>ORIGINAL?session.history:session.game.history;
if(ORIGINAL){
 document.title='Sherlock · originale Z80';$('load-file').accept='.tap';$('save-game').textContent='Salva partita (TAP)';$('load-game').textContent='Carica partita (TAP)';
 document.querySelector('.engine-contract').innerHTML='<strong>Programma originale · emulatore Z80 nel browser.</strong> Il gioco del 1984 gira byte per byte in un emulatore Z80 scritto in JavaScript, senza server: ogni risposta è quella del programma di Philip Mitchell. I tasti arrivano al gioco tramite un ponte: MORE viene confermato subito e il tempo passa solo con i comandi, se non accendi «Il tempo passa da solo». SAVE e LOAD (o i pulsanti) usano le routine di nastro del gioco e producono file TAP che si possono caricare nel gioco su uno ZX Spectrum o in un altro emulatore. Stampante e PAUSE non sono collegati.';
 document.querySelector('footer span').textContent='Programma originale · emulatore Z80 in JavaScript';$('seed-hint').textContent='Seed imposto ad A037 per la prossima partita';
 document.querySelector('#help h2').textContent='Sherlock · originale Z80';
 const helpIntro=document.querySelector('#help p');if(helpIntro)helpIntro.textContent='Stai giocando il programma originale in un emulatore Z80. Riavvia comincia una nuova partita con il seed indicato. SAVE e LOAD, o i pulsanti Salva e Carica, scrivono e leggono un file TAP con le routine di nastro del gioco: SAVE costa un turno e, dopo LOAD, il gioco sceglie un nuovo seed, come sullo Spectrum. I suggerimenti che seguono valgono anche qui.';
}
'use strict';
let operationEpoch=0,restarting=false,persisting=false;
let activeJob=null,canInterrupt=false,interruptRequested=false;
const pendingRequests=new Set();
let transcriptRows=[],replayingTranscript=false;
let textTranscript=new Transcript(),pendingTranscriptCommand=null;
let data,state,busy=false,history=[],historyAt=0,view=[-15,-15,805,675],drag=null,moved=false;
const rooms=new Map(),nodes=new Map(),edgeEls=[];
const spectrum=new SpectrumTerminal({canvas:$('spectrum-screen'),input:$('spectrum-input'),upper:$('spectrum-upper'),lower:$('spectrum-lower'),status:$('spectrum-status'),onCommand:text=>command(text),onIdle:()=>giveTurn()});
function preference(key,fallback){try{return localStorage.getItem(key)??fallback;}catch{return fallback;}}
function savePreference(key,value){try{localStorage.setItem(key,String(value));}catch{}}
function focusCommand(){if(document.querySelector('dialog[open]'))return;if(spectrum.active)spectrum.focus();else $('command').focus({preventScroll:true});}
function presentation(options={}){return capturePresentation(spectrum,{transcript:transcriptRows,history,view,textTranscript:textTranscript.dump(),...options});}
function checkpointTab(){if(!state)return;const saved=presentation({allowIncomplete:true,inProgress:busy||persisting});if(ORIGINAL){if(!activeJob)session.remember(sessionStorage,saved);}else rememberTab(sessionStorage,session.game,saved);}
window.addEventListener('sherlock:engine-change',event=>{
 try{checkpointTab();}catch(error){event.preventDefault();notice('Non posso conservare la partita in questa scheda: '+error.message);}
});
window.addEventListener('pagehide',()=>{try{checkpointTab();}catch{}});
function displayCompatibility(enabled){if(STAGE)enabled=false;$('compatibility').checked=enabled;document.body.classList.toggle('compatibility-mode',enabled);$('spectrum-panel').hidden=!enabled;spectrum.setActive(enabled);$('compat-picture-mode').disabled=!enabled;$('compat-scale').disabled=!enabled;if(!STAGE)savePreference('sherlock-compatibility',enabled);}
$('compat-picture-mode').value=preference('sherlock-compat-picture-mode','svg');spectrum.pictureMode=$('compat-picture-mode').value;
$('compat-scale').value=preference('sherlock-compat-scale','2');spectrum.setScale($('compat-scale').value);
displayCompatibility(preference('sherlock-compatibility','false')==='true');
installSplitter({main:document.querySelector('main'),bar:$('splitter'),read:preference,write:savePreference,scrollers:['transcript','stage-text']});
$('compatibility').onchange=async()=>{
 const enabled=$('compatibility').checked;if(busy&&enabled){$('compatibility').checked=spectrum.active;return;}
 displayCompatibility(enabled);if(!enabled){focusCommand();return;}if(!data||!state)return;
 const epoch=++operationEpoch;spectrum.reset();setBusy(true);try{const current=await engineRequest('state');if(epoch!==operationEpoch)return;update(current);if(current.game_over){spectrum.resumeSession();await showMessages(current.ending_messages||[]);}else{if(!current.opening)spectrum.resumeSession();await spectrum.writeMessages([{kind:'narrative',text:current.opening||current.initial,screen_events:current.opening_screen||current.initial_screen,image_room:current.room},...(question?[question]:[])]);}}catch(error){if(epoch===operationEpoch)append('error',error.message);}finally{if(epoch===operationEpoch){setBusy(false);focusCommand();}}
};
$('compat-picture-mode').onchange=()=>{savePreference('sherlock-compat-picture-mode',$('compat-picture-mode').value);spectrum.setPictureMode($('compat-picture-mode').value);};
$('compat-scale').onchange=()=>{savePreference('sherlock-compat-scale',$('compat-scale').value);spectrum.setScale($('compat-scale').value);};
async function showMessages(messages,options={}){
 const native=[];
 for(const message of messages){
  if(message.kind==='system'){$('game-status').textContent=state?.prototype_notice===message.text?gameStatus(state):'Messaggio del prototipo: '+message.text;$('game-status').hidden=false;continue;}
  appendScene(message);native.push(message);
 }
 if(spectrum.active)await spectrum.writeMessages(native,options);
 // The illustrated version may show in the picture what is said, and wait until it has been read. TURBO does not wait.
 if(STAGE?.say&&!options.turbo)await STAGE.say(messages,session.game.world.entities);
}

function svg(tag,attrs={}){const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;}
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
// The question of an incomplete command, while the answer is awaited. As in the
// original, the answer is typed and shown on the row of the question.
let question=null;
function setQuestion(row){question=row;const label=$('command-prompt');label.textContent=row?(STAGE?stageText(row.text).trim():row.text.trim()+'>'):'>';label.classList.toggle('question',Boolean(row));}
function append(kind,text,record=true){
 if(!text)return;if(record&&!replayingTranscript)transcriptRows.push({kind,text});
 const entry=$('transcript').lastElementChild;
 if(kind==='command'&&question&&entry?.classList.contains('question')){entry.append(el('span','> '+text));}
 else $('transcript').append(el('div',kind==='command'?text:stageText(text),`entry ${kind}`));
 if(kind==='command')setQuestion(null);$('transcript').scrollTop=$('transcript').scrollHeight;}
function appendScene(message){
 if(!replayingTranscript){transcriptRows.push(structuredClone(message));textTranscript.message(message);}
 const url=data.pictures?.[message.image_room];let picture=null;
 if(url&&!STAGE){const figure=el('figure',undefined,'scene-picture'),link=el('a'),img=el('img');
  link.href=url;link.target='_blank';link.rel='noopener';img.src=url;img.width=1024;img.height=1408;img.alt=`${String(message.image_room).padStart(3,'0')} · ${rooms.get(message.image_room)?.name_hint||'Locazione'}`;
  img.addEventListener('error',()=>figure.remove());link.append(img);figure.append(link,el('figcaption',img.alt+' · apri SVG'));$('transcript').append(figure);picture=figure;
 }
 append(message.kind,message.text,false);
 if(isQuestion(message)){setQuestion(message);$('transcript').lastElementChild.classList.add('question');}
 if(picture&&!$('pictures').checked)return;
 if(picture)$('transcript').scrollTop+=picture.getBoundingClientRect().top-$('transcript').getBoundingClientRect().top;
}
function setPictures(enabled){spectrum.setPictures(enabled);$('pictures').checked=enabled;document.body.classList.toggle('pictures-off',!enabled);try{localStorage.setItem('sherlock-pictures',String(enabled));}catch{}}
let picturesEnabled=true;try{picturesEnabled=localStorage.getItem('sherlock-pictures')!=='false';}catch{}
setPictures(picturesEnabled);$('pictures').onchange=()=>setPictures($('pictures').checked);
async function engineRequest(operation,body){const request=Promise.resolve().then(()=>session.request(operation,body));pendingRequests.add(request);try{return await request;}finally{pendingRequests.delete(request);renderHistory();}}

function renderHistory(){if(!$('command-history').open)return;const area=$('history-text'),value=gameHistory().format({clock:state?.clock.label,running:busy});if(area.value!==value){const end=area.selectionEnd,start=area.selectionStart,scroll=area.scrollTop;area.value=value;area.setSelectionRange(start,end);area.scrollTop=scroll;}}
$('show-history').onclick=()=>{$('history-status').textContent='';$('command-history').showModal();renderHistory();};
$('close-history').onclick=()=>$('command-history').close();
$('copy-history').onclick=async()=>{renderHistory();const area=$('history-text');try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(area.value);$('history-status').textContent='Cronologia copiata.';}catch{area.focus();area.select();$('history-status').textContent=document.execCommand('copy')?'Cronologia copiata.':'Testo selezionato: premi ⌘C o Ctrl+C per copiarlo.';}};

function setBusy(value){busy=value;STAGE?.over?.(value?null:state?.game_over??null);if($('engine-select'))$('engine-select').disabled=false;const ended=Boolean(state?.game_over);$('command').disabled=value||ended;$('submit').disabled=value||ended;$('reset').disabled=restarting||persisting||!data;$('seed').disabled=value||persisting;$('start-mode').disabled=persisting;$('native-graphics').disabled=persisting||restarting;$('save-game').disabled=value||!state;$('load-game').disabled=value||!state;$('busy-label').textContent=value?'Analisi del comando…':'In inglese, come nell’originale';$('map').setAttribute('aria-busy',String(value));spectrum.setBusy(value);for(const button of document.querySelectorAll('[data-command]'))button.disabled=value||ended;}
function setClock(clock){STAGE?.show({...state,clock},session.game.world.entities);spectrum.setClock(clock.label);$('clock').textContent=clock.label;$('ticks').textContent=`Tick ${clock.tick} · ${state?.visited.length||0} luoghi esplorati`;}
function updateGameStatus(s){
 const text=gameStatus(s);
 $('game-status').textContent=text;$('game-status').hidden=!text;
}
function update(s){const previousRoom=state?.room;state=s;if($('engine-hint'))$('engine-hint').textContent=ORIGINAL?originalStatus(s):STAGE?engineStatus(s).replace('Partite separate.','Stessa partita del JavaScript autonomo, con le immagini. '+(session.rules.darkness?'Di notte serve una luce, come nell’originale.':'Di notte ci si vede sempre, anche senza lampada.')):engineStatus(s);$('seed').value=s.seed??1;$('start-mode').value=s.start_mode||'free';if($('random-model')&&s.random_model)$('random-model').value=s.random_model;spectrum.setRoom(s.room);spectrum.setEnded(s.game_over);setClock(s.clock);updateGameStatus(s);$('room-id').textContent=String(s.room).padStart(3,'0');$('room-name').textContent=s.name;
 for(const [id,node] of nodes){node.classList.toggle('current',id===s.room);node.classList.toggle('visited',s.visited.includes(id));node.setAttribute('aria-pressed',String(id===s.room));}
 for(const [edge,node] of edgeEls)node.classList.toggle('near',edge.source===s.room||edge.reverse?.source===s.room);
 updateCharacters(s);updateTrains(s);
 if(previousRoom!==undefined&&previousRoom!==s.room&&(previousRoom===1||s.room===1))centerRoom(s.room);
 $('exits').replaceChildren();for(const e of s.exits){const row=el('div',undefined,'exit'),button=el('button',e.direction),desc=el('div',`${String(e.target).padStart(3,'0')} ${e.target_name||'destinazione non attiva'}`);button.title='Esegui il movimento, rispettando gli ostacoli';button.onclick=()=>command(e.direction);desc.append(el('small',`${e.gate_name?e.gate_name+' · ':''}${e.status}`));row.append(button,desc);$('exits').append(row);}if(!s.exits.length)$('exits').append(el('span','Nessuna uscita direzionale.'));
 $('objects').replaceChildren();for(const o of s.visible){const item=el('span',o.name,'entity');item.title=`Entità ${o.id}${s.objects.some(x=>x.id===o.id)?' · elencata nella scena':''}`;$('objects').append(item);}if(!s.visible.length)$('objects').append(el('span',s.dark?'È buio: nessun elenco visivo disponibile.':'Nessuna entità percepibile.'));
 if($('scheduler-state'))$('scheduler-state').textContent=JSON.stringify({random:s.random_state,...s.scheduler},null,2);
 if(s.analysis){const a=s.analysis;$('analysis').textContent=JSON.stringify({esito:a.outcome,riga:a.normalised,unita:a.units,controlli:a.controls},null,2);}}
function waitControls(job,allowed){activeJob=job;canInterrupt=Boolean(allowed);$('interrupt-wait').hidden=!canInterrupt;$('interrupt-wait').disabled=interruptRequested;}
function interruptWait({allowMore=false}={}){if(!activeJob||!canInterrupt||spectrum.waiting&&!allowMore)return;interruptRequested=true;if(spectrum.waiting){spectrum.more();$('interrupt-wait').disabled=false;}else $('interrupt-wait').disabled=true;}
$('interrupt-wait').onclick=()=>interruptWait({allowMore:true});
// Capture before the input's submit handler: browser microtasks may start
// the wait before this same keydown reaches a document bubble listener.
// A held submit key must not cancel the newly started wait through repeats.
document.addEventListener('keydown',e=>{if(e.target?.closest?.('#engine-select,dialog[open]'))return;if(e.key==='Enter'&&!e.repeat&&activeJob&&canInterrupt&&!spectrum.waiting){e.preventDefault();interruptWait();}},true);
async function consumeCommand(result,epoch){
 let continuing=false;
 while(epoch===operationEpoch){
  if(result.state&&!result.turbo)await STAGE?.before?.(result.messages,result.state,session.game.world.entities);
  if(epoch!==operationEpoch)return;
  if(!result.running){update(result.state);await showMessages(result.messages,{complete:true,continuing,turbo:result.turbo});waitControls(null,false);return;}
  waitControls(result.job,result.can_interrupt);
  if(result.state)update(result.state);else setClock(result.clock);
  await showMessages(result.messages,{complete:false,continuing,turbo:result.turbo});continuing=true;
  if(epoch!==operationEpoch)return;
  $('spectrum-status').textContent=canInterrupt?'Attesa in corso: Invio interrompe; MORE continua la pagina.':'Comando in corso…';
  // Let each native clock frame be painted before executing the next minute.
  await new Promise(resolve=>setTimeout(resolve,result.turbo?0:100));
  if(epoch!==operationEpoch)return;
  const interrupt=interruptRequested;interruptRequested=false;
  result=await engineRequest('continue-command',{job:activeJob,interrupt});
 }
}
async function perform(path,body,focus=true){
 if(busy||state?.game_over)return;
 const epoch=++operationEpoch;let completed=false;interruptRequested=false;$('game-status').hidden=true;setBusy(true);if(path==='start-command')STAGE?.begin?.();
 try{
  const r=await engineRequest(path,body);if(epoch!==operationEpoch)return;
  if(path==='start-command')await consumeCommand(r,epoch);else{update(r.state);await showMessages(r.messages);}completed=true;
 }catch(error){if(epoch===operationEpoch)await showMessages([{kind:'system',text:error.message}]);}
 finally{
  if(epoch===operationEpoch){
   waitControls(null,false);if(path==='start-command'){textTranscript.finish(pendingTranscriptCommand,completed?state?.analysis:null);pendingTranscriptCommand=null;}setBusy(false);renderHistory();
   try{checkpointTab();}catch(error){notice('Cronologia disponibile, ma non conservata al ricaricamento: '+error.message);}
   if(focus||spectrum.active)focusCommand();
   if(completed&&path==='start-command'&&state?.analysis?.outcome!=='not_translated'){
    const controls=state?.analysis?.controls||[];
    if(controls.includes('save'))await saveGame();if(controls.includes('load'))chooseLoad();
   }
  }
 }
}
async function command(text){
 if(busy||!text.trim()&&!spectrum.active&&!question)return;if(state?.game_over)return;
 const input=text,shown=enteredLine(text,{question:Boolean(question)});if(text.trim())history.push(text);historyAt=history.length;pendingTranscriptCommand=textTranscript.begin(ORIGINAL?input:splitTurbo(input).command);append('command',shown);if(spectrum.active)spectrum.commit(text);$('command').value='';await perform('start-command',{command:input});}
// Shift+Enter on an empty line gives the turn up: the game does what it does
// by itself on the Spectrum when nobody types. With a line it is a plain Enter.
async function giveTurn(turn={idle:true}){
 if(busy||!state||state.game_over)return;historyAt=history.length;if(spectrum.active)spectrum.idle();await perform('start-command',turn);}
// If the option is on, a minute without touching anything does it too. A line
// half written stays in the text field; the virtual screen drops it, as the original.
const idleClock=new IdleClock({elapsed:()=>giveTurn(IDLE_TURN),
 ready:()=>$('idle-time').checked&&Boolean(state)&&!busy&&!restarting&&!persisting&&!state.game_over&&document.hasFocus()&&!document.querySelector('dialog[open]')&&$('stage-more')?.hidden!==false}).start();
$('idle-time').checked=preference(IDLE_KEY,'false')==='true';
$('idle-time').onchange=()=>{savePreference(IDLE_KEY,$('idle-time').checked);idleClock.touch();focusCommand();};
function notice(text){$('session-notice').textContent=text;}
async function saveGame(){
 if(busy||!state)return;
 try{
  const savedPresentation=presentation();
  persisting=true;setBusy(true);const result=await engineRequest('save',{presentation:savedPresentation});
  // The original engine saves through the game's own SAVE: a cassette block in a TAP file.
  if(result.file){update(result.state);await showMessages(result.messages);}
  const blob=result.file?new Blob([result.file.bytes],{type:result.file.type}):new Blob([JSON.stringify(result.save,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),link=el('a');
  link.href=url;link.download=result.file?.name??`sherlock-js-${state.clock.day}-${state.clock.hour}-${state.clock.minute}${state.clock.period}.json`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  notice(result.file?'Partita salvata dal gioco nel file TAP scaricato: è un nastro che l’originale può caricare.':'Partita salvata nel file scaricato.');
 }catch(error){notice(error.message);}finally{persisting=false;setBusy(false);focusCommand();}
}
function chooseLoad(){if(!busy&&state){$('load-file').value='';$('load-file').click();}}
function validatePresentation(p){
 if(p==null)return;
 Transcript.fromPresentation(p);
 if(p.version!==1||typeof p.compatibility!=='boolean'||!Array.isArray(p.transcript)||p.transcript.length>200||!p.transcript.every(m=>m&&['command','narrative','error','system'].includes(m.kind)&&typeof m.text==='string')||!Array.isArray(p.history)||p.history.length>200||!p.history.every(t=>typeof t==='string')||!Array.isArray(p.view)||p.view.length!==4||!p.view.every(Number.isFinite)||p.view[2]<=0||p.view[3]<=0)throw new Error('Presentazione nel salvataggio non valida.');
 if(p.redraw===true){if(p.spectrum!==null||typeof p.pictures!=='boolean'||!['svg','pixel'].includes(p.pictureMode))throw new Error('Presentazione da ridisegnare non valida.');}
 else SpectrumTerminal.validateSnapshot(p.spectrum);
}
async function restorePresentation(p,current){
 gameHistory().recover(p.history);
 displayCompatibility(p.compatibility);
 if(p.redraw){spectrum.reset();spectrum.resumeSession();setPictures(p.pictures);await spectrum.setPictureMode(p.pictureMode);}
 else{await spectrum.restore(p.spectrum);setPictures(p.spectrum.pictures);}
 const pictureMode=p.redraw?p.pictureMode:p.spectrum.pictureMode;
 $('compat-picture-mode').value=pictureMode;savePreference('sherlock-compat-picture-mode',pictureMode);
 replayingTranscript=true;try{for(const row of p.transcript){if(row.kind==='command')append(row.kind,row.text);else appendScene(row);}}finally{replayingTranscript=false;}
 textTranscript=Transcript.fromPresentation(p);pendingTranscriptCommand=null;transcriptRows=structuredClone(p.transcript);history=[...p.history];historyAt=history.length;view=[...p.view];applyView();update(current);
 if(p.redraw&&spectrum.active){
  for(const text of history.slice(-5))spectrum.commit(text);
  const messages=lastResponse(p.transcript);
  await spectrum.writeMessages(messages.length?messages:[{kind:'narrative',text:current.initial,image_room:current.room}]);
 }
}
$('transcript-commands').checked=preference('sherlock-transcript-commands','false')==='true';
$('transcript-commands').onchange=()=>savePreference('sherlock-transcript-commands',$('transcript-commands').checked);
$('transcript-download').onclick=()=>{
 if(pendingTranscriptCommand&&state?.analysis?.input===pendingTranscriptCommand.text)textTranscript.finish(pendingTranscriptCommand,state.analysis);
 const text=textTranscript.text({includeCommands:$('transcript-commands').checked});
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),link=el('a');
 link.href=url;link.download='sherlock-transcript.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('save-game').onclick=saveGame;$('load-game').onclick=chooseLoad;
$('load-file').onchange=async()=>{
 const file=$('load-file').files[0];if(!file||busy)return;persisting=true;setBusy(true);
 try{
  if(file.size>20000000)throw new Error('File di salvataggio troppo grande.');
  let result;
  if(ORIGINAL)result=await engineRequest('load',{tape:new Uint8Array(await file.arrayBuffer())});
  else{const document=JSON.parse(await file.text());validatePresentation(document.presentation);setBusy(true);result=await engineRequest('load',{save:document});}
  const epoch=++operationEpoch;
  $('native-graphics').checked=Boolean(result.state.native_graphics);
  spectrum.reset();$('transcript').replaceChildren();setQuestion(null);$('analysis').textContent='';$('command').value='';transcriptRows=[];textTranscript=new Transcript();pendingTranscriptCommand=null;
  const p=result.presentation;
  if(p){
   await restorePresentation(p,result.state);
  }else if(ORIGINAL){
   history=[];historyAt=0;update(result.state);centerRoom(state.room);spectrum.resumeSession();await showMessages(result.messages);
  }else{
   history=[];historyAt=0;update(result.state);if(state.game_over){spectrum.resumeSession();await showMessages(state.ending_messages||[]);}else{if(!state.opening)spectrum.resumeSession();await showMessages([{kind:'narrative',text:state.opening||state.initial,screen_events:state.opening_screen||state.initial_screen}]);}
  }
  if(epoch===operationEpoch)notice(ORIGINAL?`Nastro caricato dal gioco. Come sullo Spectrum, il generatore casuale riparte da un nuovo seed (${result.seed}).`:'Partita JavaScript ripristinata.');
 }catch(error){notice(error.message);}finally{persisting=false;setBusy(false);focusCommand();}
};
async function teleport(id){if(busy||state?.game_over)return;$('search-results').hidden=true;$('search').value='';setQuestion(null);spectrum.withdraw();await perform('teleport',{room:id,watson:$('teleport-watson').checked},false);}
$('teleport-watson').checked=preference('sherlock-teleport-watson','false')==='true';
$('teleport-watson').addEventListener('change',()=>savePreference('sherlock-teleport-watson',$('teleport-watson').checked));
function applyView(){$('map').setAttribute('viewBox',view.join(' '));}
function zoom(factor,cx=view[0]+view[2]/2,cy=view[1]+view[3]/2){const width=Math.min(7000,Math.max(250,view[2]*factor)),ratio=width/view[2];view=[cx+(view[0]-cx)*ratio,cy+(view[1]-cy)*ratio,width,view[3]*ratio];applyView();}
function point(e){const p=$('map').createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform($('map').getScreenCTM().inverse());}
function addDirectionLabel(edge,geometry){
 const {x,y,tx,ty,sx,sy,ex,ey,cx,cy,parallelCount,parallelIndex,alternate}=geometry;
 const departure=portDirection(sx-x,sy-y),arrival=portDirection(ex-tx,ey-ty);
 const caption=edge.label||edge.direction;
 if(!edge.label&&parallelCount===1&&edge.direction===departure&&OPPOSITE[edge.direction]===arrival)return;
 const t=edge.label||alternate?.5:parallelCount>1?.28+.4*parallelIndex/(parallelCount-1):.36,u=1-t,dx=ex-sx,dy=ey-sy,len=Math.hypot(dx,dy)||1;
 const px=u*u*sx+2*u*t*cx+t*t*ex-dy/len*(edge.label?0:alternate?-24:16),py=u*u*sy+2*u*t*cy+t*t*ey+dx/len*(edge.label?0:alternate?-24:16);
 const label=svg('g',{class:'edge-label',transform:`translate(${px} ${py})`,'data-source':edge.source,'data-target':edge.target,'data-direction':caption,'data-departure':departure,'data-arrival':arrival});
 const width=16+caption.length*8;label.append(svg('rect',{x:-width/2,y:-10,width,height:20,rx:4}));
 const text=svg('text');text.textContent=caption;label.append(text);$('edge-labels').append(label);edgeEls.push([edge,label]);
}
function updateTrains(s){
 for(const marker of document.querySelectorAll('#nodes .train-marker'))marker.remove();
 const groups=new Map();for(const train of s.trains||[])for(const room of train.rooms){if(!nodes.has(room))continue;if(!groups.has(room))groups.set(room,[]);groups.get(room).push(train);}
 for(const [room,trains]of groups){
  const name=trains.length===1?'Steam train at platform':`${trains.length} steam trains at platform`,marker=svg('g',{class:'train-marker',transform:`translate(${NODE_W/2-20} -37)`,'data-trains':trains.map(t=>t.id).join(','),'data-name':name,role:'img','aria-label':name}),title=svg('title');title.textContent=name+' · '+trains.map(t=>`#${t.id}`).join(', ');marker.append(title);
  marker.append(svg('path',{class:'train-body',d:'M -8 -11 Q -11 -11 -11 -7 L -11 6 Q -11 9 -7 9 L 7 9 Q 11 9 11 6 L 11 -7 Q 11 -11 8 -11 Z'}),svg('path',{class:'train-window',d:'M -7 -6 H 7 V 0 H -7 Z M -7 3 H -4 V 6 H -7 Z M 4 3 H 7 V 6 H 4 Z'}),svg('path',{class:'train-rails',d:'M -6 9 L -10 13 M 6 9 L 10 13 M -8 12 H 8'}));
  if(trains.length>1){const count=svg('text',{x:-17,y:1});count.textContent=trains.length;marker.append(count);}
  nodes.get(room).append(marker);
 }
}
function characterColour(character){return character.is_player?'#85602d':`hsl(${(character.id*67+190)%360} 42% 36%)`;}
function characterTitle(character){return character.name+(character.parent_id!==null?` · contenuto in entità ${character.parent_id}`:'');}
function updateCharacters(s){
 for(const marker of document.querySelectorAll('#nodes .character-marker'))marker.remove();
 const groups=new Map();const characters=s.characters||[];
 for(const character of characters)for(const room of character.rooms){if(!nodes.has(room))continue;if(!groups.has(room))groups.set(room,[]);groups.get(room).push(character);}
 for(const [room,people] of groups){
  people.sort((a,b)=>Number(b.is_player)-Number(a.is_player)||a.id-b.id);
  const shown=people.slice(0,people.length>5?4:5),count=shown.length+(people.length>5?1:0),spacing=23;
  shown.forEach((character,index)=>{
   const marker=svg('g',{class:`character-marker ${character.is_player?'player':''}`,transform:`translate(${(index-(count-1)/2)*spacing} 34)`,'data-character':character.key,'data-entity':character.id,'data-name':character.name,'aria-label':character.name,style:`--character-colour:${characterColour(character)}`});
   const title=svg('title');title.textContent=characterTitle(character);marker.append(title,svg('circle',{r:10}));const text=svg('text');text.textContent=character.badge;marker.append(text);nodes.get(room).append(marker);
  });
  if(people.length>5){const extra=people.slice(4),marker=svg('g',{class:'character-marker character-overflow',transform:`translate(${((count-1)/2)*spacing} 34)`,'data-name':extra.map(p=>p.name).join(', '),style:'--character-colour:#66756a'});marker.append(svg('circle',{r:10}));const text=svg('text');text.textContent='+'+extra.length;marker.append(text);nodes.get(room).append(marker);}
 }
 const list=$('character-list');list.replaceChildren();
 const mapped=characters.filter(c=>c.rooms.length).length;$('character-count').textContent=`· ${mapped} sulla mappa`;
 for(const character of characters){const button=el('button',undefined,`character-item ${character.is_player?'player':''} ${character.rooms.length?'':'off-map'}`);button.style.setProperty('--character-colour',characterColour(character));button.append(el('span',character.badge,'character-badge'));const desc=el('span',character.name);desc.append(el('small',character.rooms.length?character.rooms.map(r=>`${String(r).padStart(3,'0')} ${rooms.get(r)?.name_hint||''}`).join(' / '):'Fuori mappa'));button.append(desc);button.title=character.rooms.length?'Inquadra '+character.name:character.name+' · nessuna locazione attiva';button.disabled=!character.rooms.length;button.onclick=()=>centerRoom(character.rooms[0]);list.append(button);}
}
function wrapName(name){const lines=[];let line='';for(const word of name.split(/\s+/)){if(line&&(line+' '+word).length>19){lines.push(line);line=word;}else line+=(line?' ':'')+word;}if(line)lines.push(line);return lines;}
function fitGraph(){const pts=[...rooms.values()].filter(r=>r.id).map(r=>r.layout),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);view=[Math.min(...xs)-110,Math.min(...ys)-100,Math.max(...xs)-Math.min(...xs)+220,Math.max(...ys)-Math.min(...ys)+200];applyView();}
function centerRoom(id=state?.room||8){const [x,y]=rooms.get(id).layout;view=[x-310,y-245,620,650];applyView();}
function buildGraph(){
 const list=data.rooms.filter(r=>r.id);
 for(const r of data.rooms){rooms.set(r.id,r);const [x,y]=r.coordinates||[30+r.id%10*70,620];r.layout=[x*4.6,y*4.1];}
 arrangeGraph(list,data.edges);
 const geography=graphZones(list,data.edges),cabStops=new Set(data.cab_stops||[]);
 const legend=$('zone-legend');legend.replaceChildren();
 for(const zone of geography.zones){const item=el('span'),swatch=el('i');swatch.style.background=zone.colour;item.append(swatch,document.createTextNode(zone.name));legend.append(item);}
 const connections=graphConnections(data.edges,rooms),counts=new Map(),indices=new Map(),pairs=new Map(),pairKey=e=>[e.source,e.target].sort((a,b)=>a-b).join(':');for(const e of connections){const key=e.source+':'+e.target;counts.set(key,(counts.get(key)||0)+1);pairs.set(pairKey(e),(pairs.get(pairKey(e))||0)+1);}
 for(const e of connections){const key=e.source+':'+e.target,parallelCount=counts.get(key),parallelIndex=indices.get(key)||0;indices.set(key,parallelIndex+1);const {x,y,tx,ty,sx,sy,ex,ey,cx,cy,straight,alternate}=graphGeometry(e,rooms,{parallelIndex,pairCount:pairs.get(pairKey(e)),connections});
  const path=svg('path',{d:straight?`M ${sx} ${sy} L ${ex} ${ey}`:`M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`,class:`edge ${graphHasObstacle(e)?'gated':''} ${e.reverse?'bidirectional':''}`,'data-source':e.source,'data-target':e.target,'data-direction':e.direction,'data-bidirectional':Boolean(e.reverse)});const title=svg('title');title.textContent=`${e.source} ${e.reverse?'↔':'→'} ${e.target} · ${e.direction}${e.reverse?' / '+e.reverse.direction:''}${[...new Set([e.gate_name,e.reverse?.gate_name].filter(Boolean))].map(name=>' · '+name).join('')}`;path.append(title);$('edges').append(path);edgeEls.push([e,path]);if(!e.reverse||e.label)addDirectionLabel(e,{x,y,tx,ty,sx,sy,ex,ey,cx,cy,parallelCount,parallelIndex,alternate});}
 for(const r of list){const [x,y]=r.layout,node=svg('g',{transform:`translate(${x} ${y})`,class:`node${cabStops.has(r.id)?' cab-stop':''}`,style:`--zone-colour:${geography.byRoom.get(r.id).colour};--zone-visited:${geography.byRoom.get(r.id).visitedColour}`,'data-zone':geography.byRoom.get(r.id).key,tabindex:0,role:'button','aria-label':`Vai a ${String(r.id).padStart(3,'0')} ${r.name_hint}`,'data-room':r.id});const title=svg('title');title.textContent=geography.byRoom.get(r.id).name+(cabStops.has(r.id)?' · Fermata cab':'');node.append(title);node.append(svg('rect',{x:-NODE_W/2,y:-NODE_H/2,width:NODE_W,height:NODE_H,rx:5}));const num=svg('text',{y:-37,class:'node-number'});num.textContent=String(r.id).padStart(3,'0');node.append(num);const name=svg('text',{class:'node-name'}),lines=wrapName(r.name_hint);lines.forEach((line,i)=>{const span=svg('tspan',{x:0,y:-17+i*13});span.textContent=line;name.append(span);});node.append(name);
  node.addEventListener('click',()=>{if(!moved)teleport(r.id);});node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();teleport(r.id);}});
  node.addEventListener('pointermove',e=>{const box=$('map').parentElement.getBoundingClientRect();const person=e.target.closest('.character-marker,.train-marker');$('tooltip').textContent=person?person.getAttribute('data-name'):`${String(r.id).padStart(3,'0')} · ${r.name_hint} · ${geography.byRoom.get(r.id).name}${cabStops.has(r.id)?' · Fermata cab':''}`;$('tooltip').style.left=Math.max(5,Math.min(e.clientX-box.left+12,box.width-230))+'px';$('tooltip').style.top=Math.max(3,e.clientY-box.top-35)+'px';$('tooltip').hidden=false;});node.addEventListener('pointerleave',()=>{$('tooltip').hidden=true;});$('nodes').append(node);nodes.set(r.id,node);}
 $('graph-count').textContent=`${nodes.size} luoghi · ${connections.length} collegamenti`;$('map').classList.add('show-labels');centerRoom(8);
}
$('command-form').addEventListener('submit',e=>{e.preventDefault();command($('command').value);});
$('command').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.shiftKey&&!e.isComposing&&!$('command').value.trim()){e.preventDefault();if(!e.repeat)giveTurn();}});
$('command').addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();historyAt=Math.max(0,Math.min(history.length,historyAt+(e.key==='ArrowUp'?-1:1)));$('command').value=typedLine(history[historyAt]||'',{question:Boolean(question)});}});
// The text field shows the line as the original editor does while it is typed.
$('command').addEventListener('input',e=>{
 if(e.isComposing)return;const field=$('command'),options={question:Boolean(question)},line=typedLine(field.value,options);if(line===field.value)return;
 const caret=typedLine(field.value.slice(0,field.selectionStart),options).length;field.value=line;field.setSelectionRange(caret,caret);
});
// Tab finishes a word, if the option is on. TURBO is a word of this page, and
// only the JavaScript engine takes it.
const WORDS=commandWords(bundle.dictionary),tabWords={first:ORIGINAL?[]:['turbo']};if(STAGE)Object.assign(STAGE,{words:WORDS,data:bundle,change:rules=>update(session.request('rules',rules).state)});
$('tab-completion').checked=preference('sherlock-tab-completion','true')==='true';
$('tab-completion').onchange=()=>{savePreference('sherlock-tab-completion',$('tab-completion').checked);focusCommand();};
$('command').addEventListener('keydown',e=>{if($('tab-completion').checked)completeField(e,WORDS,tabWords);});
// The virtual screen has its own line editor: the letters go through its keys.
$('spectrum-input').addEventListener('keydown',e=>{
 if(!$('tab-completion').checked||!isCompletionKey(e))return;e.preventDefault();
 if(!spectrum.busy&&!spectrum.waiting)spectrum.type(completion(spectrum.editor.text,WORDS,tabWords));
});
for(const b of document.querySelectorAll('[data-command]'))b.onclick=()=>command(b.dataset.command);
$('reset').onclick=async()=>{
 if(restarting||persisting||!data)return;const epoch=++operationEpoch;restarting=true;notice('');
 try{if(ORIGINAL)session.forget(sessionStorage);else sessionStorage.removeItem(TAB_SESSION_KEY);}catch{}
 waitControls(null,false);interruptRequested=false;
 spectrum.reset();$('transcript').replaceChildren();setQuestion(null);transcriptRows=[];textTranscript=new Transcript();pendingTranscriptCommand=null;$('command').value='';$('analysis').textContent='';history=[];historyAt=0;
 $('search').value='';$('search-results').hidden=true;setBusy(true);
 try{
  // Let an already submitted action finish before replacing its session.
  await Promise.allSettled([...pendingRequests]);
  const r=await engineRequest('reset',{random_model:$('random-model')?.value,start_mode:$('start-mode').value,seed:Number($('seed').value),native_graphics:$('native-graphics').checked});if(epoch!==operationEpoch)return;
  update(r.state);centerRoom(r.state.room);restarting=false;setBusy(true);
  await showMessages(r.messages);
 }catch(error){if(epoch===operationEpoch)append('error',error.message);}
 finally{if(epoch===operationEpoch){restarting=false;setBusy(false);focusCommand();}}
};
$('about').onclick=()=>$('help').showModal();$('close-help').onclick=()=>$('help').close();
$('labels').onchange=()=>$('map').classList.toggle('show-labels',$('labels').checked);
$('fit').onclick=fitGraph;$('center').onclick=()=>centerRoom();$('zoom-in').onclick=()=>zoom(.75);$('zoom-out').onclick=()=>zoom(1.333);
$('map').addEventListener('wheel',e=>{e.preventDefault();const p=point(e);zoom(e.deltaY>0?1.13:.885,p.x,p.y);},{passive:false});
$('map').addEventListener('pointerdown',e=>{if(e.button!==0)return;moved=false;drag={x:e.clientX,y:e.clientY,view:[...view],node:e.target.closest('.node')};if(!drag.node)$('map').setPointerCapture(e.pointerId);});
$('map').addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>4)moved=true;if(moved){$('map').classList.add('dragging');const scale=$('map').getScreenCTM().a;view=[drag.view[0]-dx/scale,drag.view[1]-dy/scale,drag.view[2],drag.view[3]];applyView();}});
window.addEventListener('pointerup',()=>{drag=null;$('map').classList.remove('dragging');});
$('map').addEventListener('pointercancel',()=>{drag=null;$('map').classList.remove('dragging');});
$('search').addEventListener('input',()=>{const q=$('search').value.trim().toLowerCase(),list=$('search-results');list.replaceChildren();list.hidden=!q;if(!q)return;const found=data.rooms.filter(r=>r.id&&(r.name_hint.toLowerCase().includes(q)||String(r.id).padStart(3,'0').includes(q))).slice(0,18);for(const r of found){const b=el('button',`${String(r.id).padStart(3,'0')} · ${r.name_hint} →`);b.onclick=()=>{centerRoom(r.id);teleport(r.id);};list.append(b);}if(!found.length)list.append(el('p','Nessun luogo corrispondente.'));});
(async()=>{
 const epoch=++operationEpoch;setBusy(true);
 try{
  data=await engineRequest('data');spectrum.configure(SPECTRUM_ASSETS,data.pictures,SPECTRUM_ASSETS.pixels);buildGraph();
  let restored=null;try{restored=ORIGINAL?session.recall(sessionStorage,validatePresentation):recallTab(sessionStorage,bundle,validatePresentation,session.rules);}catch(error){notice('Sessione della scheda non ripristinata: '+error.message);}
  if(restored&&!ORIGINAL)session.game=restored.game;
  const initialState=await engineRequest('state');if(epoch!==operationEpoch)return;
  $('native-graphics').checked=Boolean(initialState.native_graphics);
  update(initialState);centerRoom(state.room);setBusy(true);
  if(restored?.presentation){
   await restorePresentation(restored.presentation,initialState);notice(`Ripresa la partita (${ENGINE_NAME}) di questa scheda.`);
  }else if(initialState.game_over){spectrum.resumeSession();await showMessages(initialState.ending_messages||[]);}
  else{if(!initialState.opening)spectrum.resumeSession();await showMessages([{kind:'narrative',text:initialState.opening||initialState.initial,screen_events:initialState.opening_screen||initialState.initial_screen,image_room:initialState.room}]);}
 }catch(error){if(epoch===operationEpoch)append('error',`Impossibile avviare il motore ${ENGINE_NAME}. `+error.message);}
 finally{if(epoch===operationEpoch){setBusy(false);focusCommand();}}
})();
