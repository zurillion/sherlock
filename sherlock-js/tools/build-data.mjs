import {buildConversationTopics} from './build-conversation-topics.mjs';
// Offline asset extraction only. No simulator, Z80 execution or save snapshot.
import {readFile,writeFile,mkdir,copyFile,readdir} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {buildRandomInputs} from './build-random-inputs.mjs';
import {buildDescriptionSearch} from './build-description-search.mjs';
import {extendObjectPrograms} from './build-object-programs.mjs';
const target=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const project=process.argv.includes('--project')?resolve(process.argv[process.argv.indexOf('--project')+1]):resolve(target,'..');
const analysis=join(project,'sherlock-analisi'),read=async path=>JSON.parse(await readFile(join(analysis,path),'utf8'));
const payload=await readFile(join(analysis,'block-10.bin'));
const sha=createHash('sha256').update(payload).digest('hex');
if(sha!=='c5d48285c0cee5c25cf4734dff0ac8296c0ec0194135e3a72267e49724ac8407')throw Error('Unrecognized source data version');
const byte=p=>payload[p-0x5d80],word=p=>byte(p)|(byte(p+1)<<8);
const dictionary=(await read('parser/results/dictionary.json')).map(w=>({id:parseInt(w.offset,16),stem:w.stem,form:w.output_inflected,suffix:parseInt(w.suffix_code,16),type:parseInt(w.class,16),prefix:w.prefix_length_excluding_initial,alias:w.alias_direct?parseInt(w.alias_direct,16):null}));
// DA34 scans the alphabetic index for the next nonempty bucket.
const alphabeticIndex=Array.from({length:32},(_,i)=>word(0x5D80+2*i));
const lexer={candidateSuffixes:Array.from({length:9},(_,i)=>[...payload.subarray(0xA85C-0x5D80+4*i,0xA85C-0x5D80+4*i+4)]),initialGroupEnd:word(0xDA32),groupEnds:Object.fromEntries(Array.from({length:25},(_,i)=>{
 const index=i+1,end=alphabeticIndex.slice(index+1).find(Boolean);
 if(!alphabeticIndex[index]||end===undefined)throw Error('Unexpected dictionary bucket');
 return [String.fromCharCode(65+i),0x5DBF+end];
}))};
const catalog=await read('locazioni/results/locations.json');
const ruleNames={E2C7:'hailCab',E3EA:'enterCab',E40A:'enterContainer',E432:'leaveContainer',DE9D:'openOrdinary',DEAF:'closeOrdinary',DF7E:'takeBurningNote',DFA7:'openSafe'};
const entities=catalog.entities.map(e=>({id:e.id,name:e.name,noun:parseInt(e.name_words_raw[0],16),qualifiers:[e.money_flag?0:parseInt(e.name_words_raw[1],16),parseInt(e.name_words_raw[2],16)],parent:e.parent_id,rooms:e.locations.map(r=>r.id),size:e.field_02,weight:e.field_03,properties:e.field_04,attributes:parseInt(e.flags_05,16),status:parseInt(e.flags_06,16),person:e.person_flag,money:e.money_flag,pence:e.money_pence,description:e.description_pointer==='0000'?null:e.description_pointer,rules:e.rules.filter(r=>r.action_id).map(r=>({action:r.action_id,rule:ruleNames[r.rule_pointer]||'untranslated:'+r.rule_pointer,headerCost:byte(parseInt(r.rule_pointer,16)+1)>>>4}))}));
const rooms=catalog.rooms.map(r=>({id:r.id,name:r.name_hint,flags:r.flags,nameWords:[word(parseInt(r.record,16)+1),word(parseInt(r.record,16)+3),word(parseInt(r.record,16)+5)],description:r.description,coordinates:r.coordinates,exits:r.exits.map(e=>({source:e.source,target:e.target,direction:e.direction,direction_id:e.direction_id,gate:e.gate,gate_name:e.gate_name}))}));
const actions=(await read('locazioni/results/gameplay-action-inventory.json')).models.map(a=>{const at=parseInt(a.address,16),flags=(byte(at+1)>>>4)|(byte(at+3)&240),modes=(byte(at+5)>>>4)|(byte(at+7)&240);return {id:a.id,words:a.words,wordReferences:Array.from({length:4},(_,i)=>word(at+2*i)),rule:a.general_rule,headerCost:a.general_rule?byte(parseInt(a.general_rule,16)+1)>>>4:null,modelFlags:[flags,modes],singleSelection:Boolean(modes&16),classes:[!(flags&8)?0:flags&128?4:(modes&12)===12?5:7,!(flags&4)?0:flags&64?4:(modes&3)===3?5:7]};});
// Rule headers are data, including masks; expose no instruction bodies.
function constraintHeader(at){const first=byte(at),second=byte(at+1);let cursor=at+2;if(first&64)cursor+=2;const masks=[];if(first&16){const control=byte(cursor++);for(let slot=0;slot<2;slot++){const modes=(control>>>(slot?0:4))&15;masks.push({argument:slot+1,tests:[{mode:modes>>>2,mask:byte(cursor++)},{mode:modes&3,mask:byte(cursor++)}]});}}return {classes:[first&15,second&15],requiresLight:Boolean(first&32),masks,cost:second>>>4,domain:Boolean(first&128),predicate:first&64?predicateName(word(at+2)):null};}
// C9DD runs one predicate after the classes. A name stands for the condition; an
// unknown one must stop the build instead of silently accepting every argument.
function predicateName(at){const id=at.toString(16).toUpperCase().padStart(4,'0'),names={DCD2:'exitOpen',DC4E:'passageOpen',DCA2:'notAroundActor',DDB8:'unrestricted',DF2E:'notCarriedByOthers',DF24:'recipientCanCarry',E44C:'anotherPerson',E345:'fundsSuffice','9FC9':'never',DED9:'fitsInside',E01C:'actorIsHolmes',DFF8:'actorIsChinaman',DFE3:'actorIsOldMan',E420:'aroundActor',E3F5:'canEnter',E3B8:'canEnterCab',E31C:'isMoney',E298:'canHail'};if(!names[id])throw Error('Unnamed argument predicate '+id);return names[id];}
// B568 enables the second numeric writer only for class 5 in the action model.
const initialOtherLiteral=actions.some(action=>action.classes[1]===5)?null:word(0xA031);
const argumentChecks={initialOtherLiteral,initialCapitalization:byte(0xA026),initialForceUppercase:byte(0xA851),initialConsumedQuote:word(0xB868),initialOutputSpacing:byte(0xA025),initialParserMode:byte(0xA024),initialParserTokenStart:word(0xA029),initialNameQualifierMode:byte(0xA028),initialOutputChannel:byte(0xA027),initialValue:byte(0xA021),initialResolutionMode:byte(0xA01C),initialModelFlags:[byte(0xA01D),byte(0xA01E)],headers:{},entities:{}};
for(const e of catalog.entities){const rules={};for(const r of e.rules.filter(r=>r.action_id)){rules[r.action_id]=r.rule_pointer;argumentChecks.headers[r.rule_pointer]=constraintHeader(parseInt(r.rule_pointer,16));}argumentChecks.entities[e.id]=rules;}
for(const a of actions)if(a.rule)argumentChecks.headers[a.rule]=constraintHeader(parseInt(a.rule,16));
// Decode the *data language* used for compressed prose into a semantic AST.
// The runtime dispatches this semantic AST only. Separately, verified source
// byte VALUES are packaged solely as immutable inputs to the original RNG.
const frequent=Array.from({length:32},(_,i)=>word(0x67b7+2*i));
function packed(p,count){let bits='';for(let n=0;n<Math.ceil(count*5/8);n++)bits+=byte(p+n).toString(2).padStart(8,'0');return Array.from({length:count},(_,i)=>String.fromCharCode(96+parseInt(bits.slice(i*5,i*5+5),2))).join('');}
const commands=['nameArgument','wordArgument','jump','wordSubject','nameArgument','relationArgument','actorName','objectName','backspace','otherName','choice','call','actorPossessive','newline','objectPossessive','time','actorIs','objectIs','repeat','argumentIs','time','time','time','time','compose','textArgument','jumpArgument','toggleUpper','noop','endLine','endSentence','end'];
function token(p){
 const b=byte(p);if(b>=128){const context=b&112,id=((b&15)<<8)|byte(p+1);return [{op:'word',id,randomContext:((b&127)<<8)|byte(p+1),form:context===80?'stem':context===64?'inflected':context===16?'object':'actor',capitalized:context===112,end:context===32?'end':context===48?'sentence':context===96?'line':null},p+2,[32,48,96].includes(context)];}
 if(b>=96)return [{op:'word',id:frequent[b-96],randomContext:(frequent[b-96]+0x5000)&65535,form:'stem'},p+1,false];
 if(b>=64)return [{op:'literal',text:packed(p+1,(b&31)+1)},p+1+Math.ceil(((b&31)+1)*5/8),false];
 if(b>=32)return [{op:'literal',text:String.fromCharCode(b)},p+1,false];
 if(b===2||b===11)return [{op:b===2?'jump':'call',text:((p+word(p+1))&65535).toString(16).toUpperCase(),relativeOffset:word(p+1)},p+3,b===2];
 if(b===10){const options=[];let q=p+2;for(let n=0;n<byte(p+1);n++){const [t,end]=token(q);options.push(t);q=end;}return [{op:'choice',options},q,false];}
 if([15,20,21,22,23].includes(b)){const [t,end]=token(p+1);return [{op:'time',value:({15:5,20:4,21:3,22:2,23:1})[b],token:t},end,false];}
 return [{op:commands[b],...(b===0?{nameMode:'full'}:{})},p+1,[26,29,30,31].includes(b)];
}
const texts={};let p=0x67f7;
while(p<0x8258){const start=p,events=[];for(let n=0;n<4096;n++){const [t,end,terminal]=token(p);events.push(t);p=end;if(terminal)break;}if(p<=start||p>0x8258)throw Error('Invalid compressed data boundary');texts[start.toString(16).toUpperCase()]=events;}
// Calls may enter a suffix of a fragment. Materialize only referenced entries.
function ensure(id){if(texts[id])return;let p=parseInt(id,16),events=[];if(p<0x67f7||p>=0x8258)throw Error('Text reference out of range');for(let n=0;n<4096;n++){const [t,end,last]=token(p);events.push(t);p=end;if(last)break;}texts[id]=events;}
for(let pass=0;pass<8;pass++)for(const events of Object.values(texts))for(const t of events)if(t.op==='call'||t.op==='jump')ensure(t.text);
for(const r of rooms)if(r.description)ensure(r.description);
for(const e of entities)if(e.description)ensure(e.description);
const assets=await read('locazioni/spectrum-assets.json');
const cabCatalog=await read('cab/results/cab-data.json');
const npcPrograms=extendObjectPrograms(await read('ai/results/domain-programs.json'),payload);
// Immutable FF sentinel after the fixed 24 eight-byte actor rows.
npcPrograms.actorTerminator=byte(0x9920);if(npcPrograms.actorTerminator!==255)throw Error('Unexpected actor-table terminator');
if(npcPrograms.source_sha256!==sha)throw Error('NPC programs refer to a different source payload');
// TELL is an actor/topic table, not a search in descriptions or fact memory.
// FE is the default speaker, used only when that actor has no own table.
const {topics:conversationTopics,table:conversationTable}=buildConversationTopics(payload,ensure);
const randomInputs=await buildRandomInputs(project,payload,npcPrograms);
// Same typed content used by TELL, kept in SOURCE order for entropy reads.
randomInputs.worldLayout.tables.push(conversationTable);
const descriptionSearch=buildDescriptionSearch(payload,rooms);
if(byte(0x9A7D)!==255)throw Error('Unexpected nonempty Watson exception table');
const informationRules={
 predicates:Array.from({length:11},(_,i)=>word(0x994D+2*i)),predicateTerminator:word(0x9963),exceptions:[],
 initialWatsonSelection:{mode:byte(0xBA60),recording:byte(0xBA61),triple:[byte(0xBA62),byte(0xBA63),byte(0xBA64)],handler:word(0xBA65)},
};
const data={argumentChecks,lexer,informationRules,randomInputs,conversationTopics,npcPrograms,descriptionSearch,cab:{streets:cabCatalog.destinations.map(d=>d.id),routes:cabCatalog.routes.map(({source,target,duration})=>({source,target,duration}))},version:1,source_sha256:sha,dictionary,rooms,entities,actions,texts,spectrum:assets,pictures:{},sourcePictures:{}};
await mkdir(join(target,'data'),{recursive:true});await mkdir(join(target,'images'),{recursive:true});
for(const name of await readdir(join(analysis,'grafica/immagini')))if(/^\d{3}.*-straight\.svg$/.test(name)){const id=Number(name.slice(0,3)),route=`images/${String(id).padStart(3,'0')}.svg`;await copyFile(join(analysis,'grafica/immagini',name),join(target,route));data.pictures[id]=route;}
// These .scr assets were rendered offline from the picture primitives. Pack
// only the right half, never the console, status bar or engine workspace.
const nativePictures=await read('grafica/verification.json');
const verifiedPictures=new Map(nativePictures.results.filter(row=>row.mismatches===0&&row.command_mismatches.length===0).map(row=>[row.location,row.screen_sha256]));
for(const name of await readdir(join(analysis,'grafica/immagini'))){
 if(!/^\d{3}\.scr$/.test(name))continue;
 const id=Number(name.slice(0,3)),source=await readFile(join(analysis,'grafica/immagini',name)),rows=[];
 if(source.length!==6912||createHash('sha256').update(source).digest('hex')!==verifiedPictures.get(id))throw Error('Unexpected original location picture: '+name);
 for(let y=0;y<144;y++){
  const start=((y&192)<<5)|((y&7)<<8)|((y&56)<<2)|16;
  rows.push(source.subarray(start,start+16));
 }
 for(let y=0;y<18;y++)rows.push(source.subarray(6144+y*32+16,6144+y*32+32));
 data.sourcePictures[id]=Buffer.concat(rows).toString('base64');
}
await writeFile(join(target,'data/game.json'),JSON.stringify(data)+'\n');
await mkdir(join(target,'test/fixtures'),{recursive:true});
for(const [source,name] of [['parser/results/commands.json','parser.json'],['parser/results/lookup-checks.json','lookup.json'],['parser/results/literals-and-boundary.json','literals.json'],['parser/results-special/special-cases.json','special.json']])await writeFile(join(target,'test/fixtures',name),JSON.stringify(await read(source))+'\n');
console.log(`Extracted data: ${dictionary.length} words, ${rooms.length} rooms, ${entities.length} entities, ${Object.keys(texts).length} text entries. Read-only firmware/code values are packaged as entropy only; no CPU execution.`);
