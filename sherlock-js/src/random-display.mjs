import {capitalKind,normalizedCapital,moneyClearsCapital} from './output-capitalization.mjs';
import {spectrumClockAdvance,spectrumClockOrigin,spectrumGlyph,textWindowControl} from './text-window.mjs';
import {RandomInputsUnavailable} from './random.mjs';
import {applyRoomPicture,newPictureWindow,paintGlyph,scrollPictureWindow,validPictureWindow} from './picture-window.mjs';
import {bootstrapKeyboard,bootstrapWordWorkspace} from './keyboard-profile.mjs';

function incrementFlags(before,carry=0){
 const after=(before+1)&255;
 return (after&0xA8)|(after===0?64:0)|((before&15)===15?16:0)|(before===127?4:0)|carry;
}
// C388 is reached after CP 0D on the upper text path: Z80 CP takes the
// undocumented X/Y bits from the operand, and C388 saves that AF.
function upperCallerFlags(code){
 const difference=(code-13)&255;
 return 2|8|(difference&128)|(difference===0?64:0)|((code&15)<13?16:0)|(((code^13)&(code^difference)&128)?4:0)|(code<13?1:0);
}
// Canonical text-screen projection for random input, independent of the DOM,
// display speed and SVG preference. It is rebuilt from output operations; no
// original screen image or machine snapshot is installed here.
export class RandomDisplay {
 constructor(data,world){this.data=data;this.world=world;}
 initialize(opening,{sceneTrace=[],deferPrompt=false}={}){this.world.display={version:1,profile:'historical-text-only',capitalizationFlag:this.data.argumentChecks?.initialCapitalization??null,forceUppercase:this.data.argumentChecks?.initialForceUppercase??null,spacingFlag:this.data.argumentChecks?.initialOutputSpacing??null,wordBuffer:bootstrapWordWorkspace(this.data.randomInputs.bootOptions),upper:Array(18).fill(''),cursor:0,remaining:36,started:false,counter:0,scrolls:0,pending:'',lower:Array(5).fill(''),lowerKnown:Array(5).fill(true),input:[],inputKnown:[],scratch:{}};
  if(this.world.npcs?.nativeGraphicsEnabled){
   this.state.pictureWindow=newPictureWindow();
   // The 48K boot's normal ROM print mode remains in P_FLAG.
   // The game's text and graphics use their own formatter.
   this.state.scratch[0x5C91]=0;
  }
  if(this.data.randomInputs.editorInitial){this.state.input=this.data.randomInputs.editorInitial.slice(0,129);this.state.inputKnown=this.state.input.map(()=>true);this.state.tokens=this.data.randomInputs.editorInitial.slice(129);this.state.tokenKnown=this.state.tokens.map(()=>true);}
  // ROM 0616–062B allocates a LOAD header after the BASIC program, its
  // variable terminator and the five-byte LOAD "" editor line. It fills
  // eleven bytes with spaces. The USR calculator replaces the first five;
  // the untouched filename tail remains until a deeper renderer owns it.
  if(this.data.randomInputs.basicProgramLength){const workspace=0x5CCB+this.data.randomInputs.basicProgramLength+6;for(let i=5;i<11;i++)this.state.scratch[workspace+i]=32;}
  this.wideWindow(); // C14A/C15D initializes the source window through C142.
  this.feed('\n');this.scene(opening,sceneTrace);if(!opening.endsWith('\n'))this.feed('\n');if(!deferPrompt)this.prompt();}
 wideWindow(){const s=this.state;if(!s)return;const next=textWindowControl(false,s.counter);s.windowMode=next.mode;s.cursor=next.cursor;s.remaining=next.remaining;s.started=false;}
 picture(room,bounded){
  const s=this.state,asset=this.data.sourcePictures?.[room];
  if(!s.pictureWindow||asset===undefined){
   if(s.pictureWindow&&this.data.pictures?.[room])throw new RandomInputsUnavailable('Dati grafici originali della locazione mancanti.');
   return;
  }
  // A296: empty the previous window with 18 CRs; reset the MORE budget
  // after each. C129 switches to 18 columns before drawing the picture.
  for(let row=0;row<18;row++){this.feed('\n');s.counter=0;}
  const {mode,cursor,remaining,counter}=textWindowControl(true,s.counter);
  Object.assign(s,{windowMode:mode,cursor,remaining,counter,started:false});
  if(!applyRoomPicture(s.pictureWindow,asset))throw new RandomInputsUnavailable('Sfondo del disegno originale non ricostruito.');
  // Every original room picture executes FILL. F507 resets its ink when the fill ends.
  if(this.world.npcs)this.world.npcs.nativeFillColor=0;
  // The verified LOOK, movement and hansom-arrival callers start F3C2 at 5D58, 5D54 or 5D50.
  // The deepest asset needs 40 bytes below that frame. Leave a guard for
  // A296's text calls. Other callers keep the more conservative revocation.
  this.invalidateScratch(bounded?0x5D20:0x5CEC);
 }
 setChannel(value){if(this.world.npcs)this.world.npcs.outputChannel=value;}
 scene(text,sceneTrace=[],moneyEnds=[],floor=null){const s=this.state;
  let projectedMargin=false,policeLookScan=null,arrivalScanCount=null;
  const shallow=sceneTrace.some(r=>['relocation-person-prefix','wear-action-verb','container-exit-prefix'].includes(r.kind));
  const preserveScan=shallow&&s.cursor===0&&!s.pending&&s.counter+2<15&&text.length<36;
  // A verified brief room sentence never writes below its floor.
  if(floor)this.invalidateScratch(floor,0x5D5D);else this.invalidateGlyphExtras({preserveScan});const previousFlags=this.glyphFlagsKnown;const previousUpper=this.upperGlyphKnown,previousVideoHigh=this.glyphVideoHighKnown,previousVideoLow=this.glyphVideoLowKnown,previousCallerB=this.glyphCallerBKnown,previousCallerC=this.glyphCallerCKnown,previousCallerFlags=this.glyphCallerFlagsKnown,previousCallerA=this.glyphCallerAKnown,previousDescriptorLow=this.glyphDescriptorLowKnown,previousSpaceScan=this.glyphSpaceScanKnown,previousDescriptorHigh=this.glyphDescriptorHighKnown,previousSpaceByte=this.glyphSpaceByteKnown,previousSpaceShift=this.glyphSpaceShiftKnown,previousSpaceCount=this.glyphSpaceCountKnown,previousSpaceVideoLow=this.glyphSpaceVideoLowKnown,previousSpaceVideoHigh=this.glyphSpaceVideoHighKnown;this.upperGlyphKnown=false;try{for(let i=0;i<=text.length;i++){
   // D5C4 renders the last word of the carrying person's name and the
   // copula via the actor-is text argument. Its glyph frame differs from
   // the literal name in the preceding contents list. A wrapped word also
   // clears a row (C316/C374), publishing the final space's scan state.
   const role=sceneTrace.findLast(e=>e.start<=i&&i<e.end&&Number.isInteger(e.frame));
   this.glyphFrame=['passage-direction','qualified-hail-delimiter'].includes(role?.kind)?null:role?.frame??null;this.glyphFlagsKnown=role?.flagsKnown===true;this.briefIdentityKnown=role?.briefIdentityKnown===true;this.trainScanKnown=role?.trainScanKnown===true;this.vehicleScanKnown=role?.vehicleScanKnown===true;this.arrivalNameKnown=role?.kind==='arrival-person-prefix';this.cabWordRole=role?.kind;this.relocationPersonPrefix=role?.kind==='relocation-person-prefix';this.arrivalFromRule=role?.kind==='rule-arrival-person-prefix';this.relocationPersonNoun=role?.kind==='relocation-person-noun';this.relocationPersonVerb=role?.kind==='relocation-person-verb';this.glyphVideoHighKnown=role?.videoHighKnown===true;this.glyphVideoLowKnown=role?.videoLowKnown===true;this.glyphCallerBKnown=role?.callerBKnown===true;this.glyphCallerCKnown=role?.callerCKnown===true;this.glyphCallerFlagsKnown=role?.callerFlagsKnown===true;this.glyphCallerAKnown=role?.callerAKnown===true;this.glyphDescriptorLowKnown=role?.descriptorLowKnown===true;this.glyphDescriptorHighKnown=role?.descriptorHighKnown===true;this.glyphSpaceScanKnown=false;this.glyphSpaceByteKnown=false;this.glyphSpaceShiftKnown=false;this.glyphSpaceCountKnown=false;this.glyphSpaceVideoLowKnown=false;this.glyphSpaceVideoHighKnown=false;
   this.glyphSpaceDescriptor=null;
   if(role&&['carrying-name','literal-person-name'].includes(role.kind)&&i<role.end-this.world.name(role.parent).split(' ').at(-1).length-(role.kind==='literal-person-name'?1:0))this.glyphFrame+=role.kind==='literal-person-name'?30:-20;
   // A887 inserts a space before the next dictionary reference. That space
   // flushes the previous name word, with DE already naming the next word.
   if(role&&['carrying-name','literal-person-name','container-name','root-object-prefix','carried-object-prefix','passage-name-prefix'].includes(role.kind)&&text[i]===' '){const entity=this.world.entity(role.parent),words=[...entity.qualifiers.filter(v=>v&&!(v&32768)),entity.noun],index=text.slice(role.start,i).trim().split(/\s+/).length-(['container-name','root-object-prefix','carried-object-prefix','passage-name-prefix'].includes(role.kind)&&!(entity.noun&32768)?1:0);if(words[index])this.glyphSpaceDescriptor=(index===words.length-1?0x5000:0x4000)|(words[index]&4095);}
   if(role?.briefIdentityKnown&&text[i]===' ')
    this.glyphSpaceDescriptor=0x5000|(this.world.entity(role.actor).noun&4095);
   const rawText=sceneTrace.find(e=>e.kind==='raw-text-buffer'&&e.start<=i&&i<e.end);
   // A later name/prose caller has its own unprojected register saves.
   // The noun of this same passage shares the raw span with its prefix.
   if(rawText&&rawText.affectsStack!==false&&i===rawText.start){if(!this.glyphCallerBKnown)delete this.state.scratch[0x5D23];if(!this.glyphCallerCKnown)delete this.state.scratch[0x5D22];if(!this.glyphVideoLowKnown)delete this.state.scratch[0x5D1E];if(!this.glyphCallerFlagsKnown)delete this.state.scratch[0x5D24];if(!this.glyphCallerAKnown)delete this.state.scratch[0x5D25];if(!this.glyphDescriptorLowKnown)delete this.state.scratch[0x5D20];delete this.state.scratch[0x5D26];if(!this.glyphDescriptorHighKnown)delete this.state.scratch[0x5D21];delete this.state.scratch[0x5D27];delete this.state.scratch[0x5D28];delete this.state.scratch[0x5D29];delete this.state.scratch[0x5D2A];delete this.state.scratch[0x5D2B];}
   if(i<text.length){
    this.feed(text[i],{buffer:!rawText,preserveClearDescriptor:projectedMargin});
    projectedMargin=false;
    for(const end of moneyEnds)if(end.end===i+1)this.moneyCapital(end.pence);
   }
   if(rawText&&i+1===rawText.end)for(const {c,...options}of rawText.events)this.bufferFeed(c,options);
   // A word is flushed by the following delimiter, within the same owner.
   // After a carried-name prefix, A887 emits the separating space from
   // its caller. Filling column 35 clears the next row at that caller depth.
   if(role&&i+1===role.end){this.flush(role.kind==='passage-direction'?role.frame:null);
    if(role.kind==='police-cab-look-carrying'&&s.windowMode===0&&s.cursor===8)
     policeLookScan=[s.scratch[0x5D0E],s.scratch[0x5D0F]];
    if(s.pictureWindow&&role.kind==='arrival-person-prefix'&&s.windowMode===1&&s.cursor===9&&s.counter<=12)
     arrivalScanCount=s.scratch[0x5D23]??null;const clearFrame=role.spaceClearFrame&&s.cursor===35?role.spaceClearFrame:null;
    const carriedMargin=clearFrame===0x5D22&&role.kind==='carried-object-prefix'&&s.pictureWindow&&s.windowMode===0;
    if(clearFrame&&!carriedMargin)this.glyphResidue(' ',clearFrame,35,0x5A20);
    if(this.state.started&&(role.kind==='literal-person-name'&&role.end<text.length||role.spaceAfter)){this.glyphSpaceScanKnown=role.spaceScanKnown===true;this.glyphSpaceByteKnown=role.spaceByteKnown===true;this.glyphSpaceShiftKnown=role.spaceShiftKnown===true;this.glyphSpaceCountKnown=role.spaceCountKnown===true;this.glyphSpaceVideoLowKnown=role.spaceVideoLowKnown===true;this.glyphSpaceVideoHighKnown=role.spaceVideoHighKnown===true;const savedFlags=this.glyphFlagsKnown;if(role.spaceScanAfKnown)this.glyphFlagsKnown=true;
     // A887 has already selected the next name word before its delimiter.
     // Only the verified final carried-name LOOK owns D saved at frame-5.
     const savedDescriptorLow=this.glyphDescriptorLowKnown;this.glyphDescriptorLowKnown=role.spaceDescriptorLowKnown===true;
     const savedDescriptorHigh=this.glyphDescriptorHighKnown;this.glyphDescriptorHighKnown=role.spaceDescriptorHighKnown===true&&Boolean(s.pictureWindow)&&s.windowMode===0&&s.cursor<35&&s.counter+3<15;
     this.glyphResidue(' ',role.frame+12,this.state.cursor,role.spaceDescriptor??(0x5000|(this.world.entity(role.parent).noun&4095)));
     this.glyphDescriptorHighKnown=savedDescriptorHigh;this.glyphDescriptorLowKnown=savedDescriptorLow;
     this.glyphFlagsKnown=savedFlags;this.glyphSpaceScanKnown=false;this.glyphSpaceByteKnown=false;this.glyphSpaceShiftKnown=false;this.glyphSpaceCountKnown=false;this.glyphSpaceVideoLowKnown=false;this.glyphSpaceVideoHighKnown=false;}
    // The visible delimiter saves its descriptor before C374 clears the next row.
    if(carriedMargin){this.glyphResidue(' ',clearFrame,35,0x5A20);projectedMargin=true;}
    this.glyphFrame=null;}
  }
   // The last noun can remain buffered until the caller emits CR after
   // scene(). A wrap there is outside the proved passage-prefix frame.
   if(this.state.pending.length>=this.state.remaining){const keepCarriedD=sceneTrace.some(r=>r.kind==='final-carried-noun-tail'&&r.end===text.length)&&s.windowMode===0&&s.counter+3<15&&s.pending.length<36;delete this.state.scratch[0x5D22];delete this.state.scratch[0x5D23];delete this.state.scratch[0x5D1E];delete this.state.scratch[0x5D24];delete this.state.scratch[0x5D25];delete this.state.scratch[0x5D20];delete this.state.scratch[0x5D26];if(!keepCarriedD)delete this.state.scratch[0x5D21];delete this.state.scratch[0x5D27];delete this.state.scratch[0x5D28];delete this.state.scratch[0x5D29];delete this.state.scratch[0x5D2A];delete this.state.scratch[0x5D2B];}
   // Reserve the final CR and action separator below the MORE threshold.
   if(this.state.counter+2>=15){delete this.state.scratch[0x5D26];delete this.state.scratch[0x5D27];delete this.state.scratch[0x5D28];delete this.state.scratch[0x5D29];delete this.state.scratch[0x5D2A];delete this.state.scratch[0x5D2B];}
  }finally{this.glyphFrame=null;this.glyphSpaceDescriptor=null;this.briefIdentityKnown=false;this.trainScanKnown=false;this.vehicleScanKnown=false;this.arrivalNameKnown=false;this.cabWordRole=null;this.relocationPersonPrefix=false;this.arrivalFromRule=false;this.relocationPersonNoun=false;this.relocationPersonVerb=false;this.upperGlyphKnown=previousUpper;this.glyphVideoHighKnown=previousVideoHigh;this.glyphVideoLowKnown=previousVideoLow;this.glyphCallerBKnown=previousCallerB;this.glyphCallerCKnown=previousCallerC;this.glyphCallerFlagsKnown=previousCallerFlags;this.glyphCallerAKnown=previousCallerA;this.glyphDescriptorLowKnown=previousDescriptorLow;this.glyphSpaceScanKnown=previousSpaceScan;this.glyphDescriptorHighKnown=previousDescriptorHigh;this.glyphSpaceByteKnown=previousSpaceByte;this.glyphSpaceShiftKnown=previousSpaceShift;this.glyphSpaceCountKnown=previousSpaceCount;this.glyphSpaceVideoLowKnown=previousSpaceVideoLow;this.glyphSpaceVideoHighKnown=previousSpaceVideoHigh;this.glyphFlagsKnown=previousFlags;}
  if(arrivalScanCount!==null)s.scratch[0x5D23]=arrivalScanCount;
  const stationNoun=sceneTrace.find(role=>role.kind==='station-carried-noun-decode');
  if(stationNoun&&s.pending.length&&s.pending.length<s.remaining&&s.counter<15){
   // A LOOK ending with the carried chronicle: A8FB calls A95B, which
   // pushes the dictionary base BC; A97C calls A990, which pushes the
   // noun record. A91C then prints the decoded tail from 5C42 (the
   // initial letter went out at A8EA) and A9C0 saves HL on the last
   // letter. The whole frame survives the final glyph flush.
   const tail=0x5C42+stationNoun.word.length-2;
   s.scratch[0x5D22]=stationNoun.record&255;
   s.scratch[0x5D23]=stationNoun.record>>>8;
   s.scratch[0x5D24]=0x7F;
   s.scratch[0x5D25]=0xA9;
   s.scratch[0x5D26]=0xBF;
   s.scratch[0x5D27]=0x5D;
   s.scratch[0x5D28]=0xFE;
   s.scratch[0x5D29]=0xA8;
   s.scratch[0x5D2A]=tail&255;
   s.scratch[0x5D2B]=tail>>>8;
  }
  return policeLookScan;
 }
 cabQuestionArticle(){
  const s=this.state;
  // A9FD/AA14 flush the speaker's article at C388 entry 5D28.
  // The following noun takes a shallower path. The final scan AF
  // (C39D, 1C/1D) and the scan BC (C39C/C3B7, 1E/1F) have been traced
  // through the later random reads; the deeper fields have not.
  const column=s.cursor+s.pending.length-1;
  this.savedGlyphFrame(s.pending.at(-1),column,0x5D28,{to:0x5D1F});
 }
 // The twelve bytes C388 leaves below its entry frame, from frame-12:
 // final scan AF (C3B8/C39D), scan BC (C3B7/C39C), video HL (C398),
 // descriptor DE (C38A), caller BC (C389) and caller AF (C388). A word glyph
 // is the last of A9DF's buffer (DE5C0B, B1); a C316/C374 row clear passes
 // the5A20 descriptor and wide flags54. Only cells in [from,to] are owned.
 savedGlyphFrame(c,column,frame,{from=frame-12,to=frame-1,clear=false}={}){
  const code=c.charCodeAt(0),x=2+column*7,shift=x&7,video=0x5020+(x>>>3),{flags,font}=this.finalGlyphScan(c,column),descriptor=clear?0x5A20:0x5C0B;
  const fields=[flags,font,shift,1,video&255,video>>>8,descriptor&255,descriptor>>>8,shift,1,clear?0x54:upperCallerFlags(code),code];
  for(let at=Math.max(from,frame-12);at<=Math.min(to,frame-1);at++)this.state.scratch[at]=fields[at-frame+12];
 }
 // CBC2/CBEA/CC07 announce a self-moving train through 68ED at a fresh
 // wide row. A887 flushes the article and the qualifier at C388/SP5D28;
 // the qualifier's delimiter enters at5D34, A5ED's noun at5D36, the final
 // "enters." at5D3C and C316/C374 clear the following row at5D40.
 ruleArrivalVehicle(text,{qualifierEnd,nounEnd}){
  this.savedGlyphFrame(text[qualifierEnd-1],qualifierEnd-1,0x5D28);
  this.savedGlyphFrame(' ',qualifierEnd,0x5D34,{to:0x5D29});
  this.savedGlyphFrame(text[nounEnd-1],nounEnd-1,0x5D36,{to:0x5D2F});
  this.savedGlyphFrame(text.at(-1),text.length-1,0x5D3C,{to:0x5D33});
  this.savedGlyphFrame(' ',35,0x5D40,{clear:true});
 }
 // 7611's departure on a fresh wide row: its penultimate word ("the")
 // flushes at5D3A, the final word at5D40 and the row clear at5D44.
 // Nothing below5D2E is saved; the caller keeps those cells.
 trainDeparture(text){
  const last=text.lastIndexOf(' ');
  this.savedGlyphFrame(text[last-1],last-1,0x5D3A,{to:0x5D33});
  this.savedGlyphFrame(text.at(-1),text.length-1,0x5D40,{to:0x5D37});
  this.savedGlyphFrame(' ',35,0x5D44,{to:0x5D3F,clear:true});
 }
 finalGlyphScan(character,column){
  const shift=(2+column*7)&7,lastRowFlags=incrementFlags(0x56);
  return {
   flags:shift?incrementFlags(shift-1,lastRowFlags&1):lastRowFlags,
   font:spectrumGlyph(this.data.spectrum,character==='£'?96:character.charCodeAt(0))[7]
  };
 }
 glyphResidue(c,frame,column,descriptor=0x5C0B,callerCount=null,{fareRowClear=false,encounterRowClear=false}={}){
  if(!frame)return;
  const x=2+column*7,address=0x5020+Math.floor(x/8),shift=x&7,s=this.state.scratch;
  // C38B/C398 retain the screen address at frame-8. The verified
  // literal actor-name prefix uses frame5D2A and publishes its low byte
  // at5D22 and high byte at5D23. C38A separately saves E of the text
  // descriptor at5D24; this is not derived from either video-address byte. Other callers revoke ownership rather than guessing an address.
  // C38B retains the screen address at frame-8. In the cab-name path
  // frame=5D1A, so its high byte owns 5D13 until another known writer.
  // C388 ABI tests distinguish eight frames and both caller counts. The extra 5D1F byte is owned only
  // in a verified caller scope. The passage qualifier independently owns
  // video H; other scene and unprojected statement callers remain unowned.
  // D658 passage prefix, C388/SP5D26: C38B/C398 save video H at1F.
  // The low byte1E has its own proved caller contract; knowing1F alone
  // never supplies it. Both values are derived from the glyph column.
  // The same verified passage frame independently saves caller B at23.
  // A9F5 supplies remaining word length; an unknown count revokes the byte.
  const put=(at,value)=>{
   const passagePrefix=frame===0x5D26&&(
    at===0x5D20&&this.glyphDescriptorLowKnown===true||
    at===0x5D21&&this.glyphDescriptorHighKnown===true||
    at===0x5D22&&this.glyphCallerCKnown===true||
    at===0x5D23&&this.glyphCallerBKnown===true||
    at===0x5D24&&this.glyphCallerFlagsKnown===true||
    at===0x5D25&&this.glyphCallerAKnown===true
   );
   const passageSpace=frame===0x5D32&&c===' '&&(
    at===0x5D26&&this.glyphSpaceScanKnown===true||
    at===0x5D27&&this.glyphSpaceByteKnown===true||
    at===0x5D28&&this.glyphSpaceShiftKnown===true||
    at===0x5D29&&this.glyphSpaceCountKnown===true||
    at===0x5D2A&&this.glyphSpaceVideoLowKnown===true||
    at===0x5D2B&&this.glyphSpaceVideoHighKnown===true
   );
   // C38A in the full pictured arrival saves E of the next root noun.
   // This is the narrow-window caller; other depths keep separate owners.
   const rootNameSeparator=frame===0x5D28&&c===' '&&at===0x5D22&&
    this.cabWordRole==='root-object-prefix'&&this.glyphDescriptorLowKnown===true&&
    this.state.pictureWindow&&this.state.windowMode===1&&column<17&&this.state.counter+3<15;
   // A room-list qualifier ("Mrs" in "and Mrs Jones") flushes through
   // C2F1 with C388 at SP5D24. Without a picture window C3B7 leaves the
   // final glyph's scan BC (shift,1) at 1A/1B and C38B/C398 its video HL
   // at 1C/1D: both follow only the glyph column.
   const rootObjectScan=this.cabWordRole==='root-object-prefix'&&frame===0x5D24&&c!==' '&&
    descriptor===0x5C0B&&!this.state.pictureWindow&&at>=0x5D1A&&at<=0x5D1D;
   const carriedSeparator=frame===0x5D26&&c===' '&&this.state.pictureWindow&&
    this.state.windowMode===0&&column<35&&this.state.counter+2<15&&(
     at===0x5D1A&&this.glyphSpaceScanKnown===true||
     at===0x5D1B&&this.glyphSpaceByteKnown===true||
     at===0x5D1C&&this.glyphSpaceShiftKnown===true||
     at===0x5D1D&&this.glyphSpaceCountKnown===true
    );
   const briefIdentity=this.briefIdentityKnown===true&&(
    frame===0x5D22&&at>=0x5D1A&&at<=0x5D21||
    // D187's space after the disguise qualifier saves scan AF at 22/23.
    frame===0x5D2E&&c===' '&&descriptor!==0x5A20&&[0x5D22,0x5D23].includes(at)
   );
   const usesUpperContext=at>=0x5D20&&at<=0x5D2B||at===0x5D30;
   const cabClear=fareRowClear&&at===0x5D24;
   const greetingClear=encounterRowClear&&at>=0x5D26&&at<=0x5D2B;
   const policeScan=this.vehicleScanKnown===true&&(
    frame===0x5D22&&at===0x5D21||
    [0x5D2C,0x5D32].includes(frame)&&at===frame-12||
    at===frame-11&&(
     frame===0x5D2C&&descriptor===0x5A20||frame===0x5D32&&this.cabWordRole==='police-cab-country'
    )||
    frame===0x5D30&&at===0x5D27||
    frame===0x5D2E&&[0x5D22,0x5D23].includes(at)&&descriptor===0x59EE&&this.cabWordRole==='description-delimits-inventory'||
    frame===0x5D30&&[0x5D28,0x5D29].includes(at)&&descriptor===0x5A20||
    this.state.pictureWindow&&(
     frame===0x5D2C&&at===0x5D22&&descriptor===0x5A20&&this.cabWordRole==='police-cab-copula'||
     frame===0x5D32&&at===0x5D28&&this.cabWordRole==='police-cab-country'
    )
   );
   const cabProse=this.cabWordRole==='cab-possessive'&&frame===0x5D32&&at===0x5D2A||this.cabWordRole==='cab-city'&&frame===0x5D2C&&at===0x5D24;
   const refusalScan=this.refusalScanKnown===true&&at===frame-11&&[0x5D2E,0x5D34].includes(frame);
   const arrivalName=this.arrivalNameKnown===true&&frame===0x5D2C&&
    ([0x5D22,0x5D28].includes(at)||this.state.pictureWindow&&at===0x5D23);
   const ruleArrival=this.arrivalFromRule===true&&frame===0x5D28&&at>=0x5D1C&&at<=0x5D25;
   const relocationSpace=this.relocationPersonPrefix===true&&frame===0x5D36&&c===' '&&[0x5D2A,0x5D2B].includes(at);
   const relocationPrefix=this.relocationPersonPrefix===true&&frame===0x5D2A&&at>=0x5D1E&&at<=0x5D29||relocationSpace;
   const containerExitScan=this.cabWordRole==='container-exit-prefix'&&frame===0x5D2C&&[0x5D20,0x5D21].includes(at);
   const wearArgumentScan=this.cabWordRole==='wear-argument-prefix'&&frame===0x5D2C&&at>=0x5D20&&at<=0x5D25;
   const actionVerbScan=['qualified-hail-verb','cabbie-talk-preposition','wear-action-verb'].includes(this.cabWordRole)&&
    frame===0x5D2A&&[0x5D1E,0x5D1F].includes(at);
   const fullExitScope=this.state.pictureWindow&&this.state.windowMode===0&&this.state.counter+6<15;
   const fullExitScan=fullExitScope&&this.cabWordRole==='full-player-exits'&&frame===0x5D28&&at===0x5D1E;
   const fullExitClear=fullExitScope&&this.cabWordRole==='full-player-exit-word'&&frame===0x5D30&&descriptor===0x5A20&&at===0x5D24;
   const exitListScan=this.cabWordRole==='brief-disguised-exits'&&frame===0x5D30&&[0x5D24,0x5D25].includes(at);
   const playerHailName=this.cabWordRole==='player-hail-qualifier'&&frame===0x5D2C&&[0x5D24,0x5D25,0x5D2A].includes(at);
   const trainBoardName=this.cabWordRole==='train-board-name'&&frame===0x5D2C&&[0x5D20,0x5D26].includes(at);
   const talkArticle=this.cabWordRole==='cabbie-talk-article'&&frame===0x5D2C&&[0x5D24,0x5D25].includes(at);
   const hailClearScan=this.cabWordRole==='qualified-hail-delimiter'&&frame===0x5D30&&descriptor===0x5A20&&[0x5D24,0x5D25].includes(at);
   // The departure verb's final glyph enters C388 at5D3A: C3B8/C3B7 leave
   // its final scan AF at2E/2F, scan BC at30/31, C38B/C398's video HL
   // at32/33 and C38A's word-buffer descriptor 5C0B at34/35. The surname's final
   // glyph (frame5D38) leaves its scan AF at2C/2D. Nothing later in the
   // sentence reaches below5D30.
   const relocationVerb=this.relocationPersonVerb===true&&frame===0x5D3A&&at>=0x5D2E&&at<=0x5D35;
   const relocationNoun=this.relocationPersonNoun===true&&frame===0x5D38&&[0x5D2C,0x5D2D].includes(at);
   // The countryside description flushes English at5D2E. Its final raw
   // font scan A is independent from the saved BC and video fields.
   const trainEnglishScope=this.world.player===0&&this.trainScanKnown===true&&this.cabWordRole==='train-description-english'&&
    frame===0x5D2E&&this.state.pictureWindow&&this.state.windowMode===0&&column<35&&this.state.counter+2<15;
   const trainFont=trainEnglishScope&&at===0x5D23;
   // C38A independently saves D of the active glyph descriptor at29.
   const trainDescriptor=trainEnglishScope&&at===0x5D29;
   const trainScan=this.trainScanKnown===true&&(
    [0x5D28,0x5D2E].includes(frame)&&(at===frame-9||this.state.pictureWindow&&at===frame-8)||
    this.state.pictureWindow&&frame===0x5D2E&&(at===frame-10||at===frame-4)||
    this.state.pictureWindow&&frame===0x5D34&&descriptor===0x5A20&&at===frame-11
   );
   // C389's caller BC for the brief identity qualifier includes 1E/1F.
   const briefIdentityCallerBC=briefIdentity&&frame===0x5D22;
   const cabBoardName=this.cabWordRole==='cab-board-name'&&frame===0x5D2C&&at===0x5D24;
   const cabBoardScan=this.cabWordRole==='cab-board-into'&&frame===0x5D2A;
   const carriedMargin=this.cabWordRole==='carried-object-prefix'&&c===' '&&column===35&&
    this.state.windowMode===0&&this.state.pictureWindow;
   const carriedDescriptorHigh=carriedMargin&&frame===0x5D2A&&descriptor!==0x5A20&&at===frame-5;
   const carriedClearCount=carriedMargin&&frame===0x5D22&&descriptor===0x5A20&&at===frame-3;
   // The moving-cab tail is emitted at a shallower depth than COUNTRY.
   // Preserve the final scan's A at 5D27 and pixel shift at 5D28.
   if([0x5D27,0x5D28].includes(at)&&frame===0x5D32&&this.cabWordRole==='police-cab-prose-tail')return;
   if((at===0x5D2B&&!passageSpace&&!greetingClear&&!relocationSpace)||
    (at>=0x5D1A&&at<=0x5D1D&&this.glyphFlagsKnown!==true&&!briefIdentity&&!ruleArrival&&!carriedSeparator&&!rootObjectScan)||
    (usesUpperContext&&this.upperGlyphKnown!==true&&!passagePrefix&&!passageSpace&&!briefIdentity&&!cabClear&&!trainScan&&!policeScan&&!arrivalName&&!refusalScan&&!cabProse&&!cabBoardName&&!carriedDescriptorHigh&&!relocationPrefix&&!ruleArrival&&!greetingClear&&!relocationVerb&&!exitListScan&&!hailClearScan&&!playerHailName&&!talkArticle&&!trainBoardName&&!wearArgumentScan&&!containerExitScan&&!fullExitClear&&!rootNameSeparator&&!trainFont&&!trainDescriptor)||
    (at===0x5D1E&&this.upperGlyphKnown!==true&&!fullExitScan&&!cabBoardScan&&!actionVerbScan&&!briefIdentityCallerBC&&!relocationPrefix&&!ruleArrival&&!(this.glyphVideoLowKnown===true&&[0x5D24,0x5D26].includes(frame)))||
    (at===0x5D1F&&this.upperGlyphKnown===false&&!briefIdentityCallerBC&&!actionVerbScan&&!carriedClearCount&&!trainScan&&!relocationPrefix&&!ruleArrival&&!(this.glyphVideoHighKnown===true&&frame===0x5D26))){
    delete s[at];
    return;
   }
   if(at>=0x5CEC&&(at<=0x5D2B||at===0x5D30||relocationNoun||relocationVerb))s[at]=value;
  };
  // C389 saves caller C at frame-4: 5D22 for a verified passage prefix.
  // The value is the pixel offset in the current video byte.
  // This is supplied by the pixel-column calculation, not a global shift2.
  // The later proper room prefix uses frame5D32: saved scan F supersedes
  // that caller C at5D26. Its final noun flushes after the name returns.
  // C39D/C3B8 save A alongside F: frame5D32 owns5D27 as the raw
  // eighth font row, before rotation. C39C/C3B7 retain C at5D28 in
  // the same frame: (2+7*column)&7, before either pixel rotation.
  // The high byte of that saved BC owns5D29 for frame5D32: the
  // final scan count before DJNZ is1. Other frames retain caller A/B,
  // descriptor D, video H or raw glyph A; no global byte1 is installed.
  // In frame5D32, C38B/C398 also retains video L at5D2A.
  // Its value follows the glyph column, independently of saved BC at28/29.
  // Other entry frames retain caller F/C, descriptor E, scan C or scan F.
  // 5D25 follows the independently saved high byte for six caller frames:
  // caller A/B, descriptor D, video H, scan B, or raw glyph A.
  // Unknown caller BC revokes it.
  // C374's CALL leaves its return link at the glyph-entry stack position.
  // A deep wrap can overwrite previously owned cells with that link.
  // C316 also saves its caller registers above the C374/C388 frame.
  // A deep clear can overwrite23 without any C388 PUSH landing there.
  // Those outer registers are not owned by the passage-prefix contract.
  if(descriptor===0x5A20&&this.glyphDescriptorLowKnown===true&&frame===0x5D1E)delete s[0x5D20];
  if(descriptor===0x5A20&&this.glyphDescriptorHighKnown===true&&frame===0x5D1E)delete s[0x5D21];
  if(descriptor===0x5A20&&this.glyphCallerCKnown===true&&[0x5D1E,0x5D20].includes(frame))delete s[0x5D22];
  if(descriptor===0x5A20&&this.glyphCallerBKnown===true&&[0x5D1E,0x5D20].includes(frame))delete s[0x5D23];
  // C316's outer BC/HL/DE saves can also replace the caller F at24.
  if(descriptor===0x5A20&&this.glyphCallerFlagsKnown===true&&[0x5D1E,0x5D20,0x5D22].includes(frame))delete s[0x5D24];
  // The high bytes of those same outer BC/HL/DE saves can replace A at25.
  if(descriptor===0x5A20&&this.glyphCallerAKnown===true&&[0x5D1E,0x5D20,0x5D22].includes(frame))delete s[0x5D25];
  if(descriptor===0x5A20&&this.upperGlyphKnown!==true&&frame>=0x5D20&&frame<=0x5D28){
   delete s[0x5D28];
   delete s[0x5D29];
  }
  if(descriptor===0x5A20&&this.upperGlyphKnown!==true&&frame>=0x5D22&&frame<=0x5D2A){
   delete s[0x5D2A];
   delete s[0x5D2B];
  }
  if(descriptor===0x5A20){put(frame,0x77);put(frame+1,0xC3);}
  else if(frame===0x5D22)delete s[0x5D22]; // Unprojected return link.
  else if(frame===0x5D24)delete s[0x5D25]; // An unprojected return link cannot preserve an old high byte.
  if(descriptor!==0x5A20&&frame===0x5D26){delete s[0x5D26];delete s[0x5D27];} // Unknown C2EE return link, superseded only by a proved later writer.
  if(descriptor!==0x5A20&&frame===0x5D28){delete s[0x5D28];delete s[0x5D29];} // Unprojected return link.
  if(descriptor!==0x5A20&&frame===0x5D2A){delete s[0x5D2A];delete s[0x5D2B];}
  if(descriptor!==0x5A20&&frame===0x5D30)delete s[0x5D30]; // Unknown return link, not an AF save.
  // 5D30 is projected independently: AF/BC/DE/HL/scan fields depend on entry depth.
  // Cells2C–2F and31 are owned only by the verified departure frames.
  // The verified caller owns both bytes of the saved scan AF: F at
  // frame-12 and raw font row A at frame-11 (5D1A/5D1B for frame5D26).
  // With frame5D26, frame-10/-9 retain C and B at5D1C/5D1D. B is the
  // scan countdown saved before DJNZ: its final saved value is1.
  // Other callers revoke ownership; this is not an unconditional stack value.
  // C388 preserves the caller's AF. Upper output reaches it after CP 0D;
  // Z80 CP takes undocumented X/Y from the operand. A row-clear reaches it
  // after AND 0. A9F5 supplies the remaining word length as the caller's B.
  for(let at=frame-4;at<frame;at++)if(at>=0x5CEC&&(at<=0x5D2B||at===0x5D30))delete s[at];
  const code=c.charCodeAt(0),flags=upperCallerFlags(code);
  const narrowClear=descriptor===0x5A20&&this.state.windowMode===1&&this.state.counter!==15;
  put(frame-2,descriptor===0x5A20?(narrowClear?0x10:0x54):flags);put(frame-1,code);
  if(callerCount!==null||descriptor===0x5A20){put(frame-4,shift);put(frame-3,descriptor===0x5A20?1:callerCount);}
  // C38B retains the glyph address; C39C the last scan and bit shift;
  // C39D/C3B8 the unshifted final scan. Only established fields are owned.
  put(frame-8,address&255);put(frame-7,address>>>8);
  // C38A saves the current text descriptor. While A9DF flushes a word it
  // points at the word buffer; the following delimiter restores the caller's
  // descriptor (A815/D438: $5000 | noun). C361 moves DE to $5A20
  // only on a wide scroll. The narrow scroll leaves DE at $5020.
  const savedDescriptor=narrowClear?0x5020:descriptor;
  put(frame-6,savedDescriptor&255);put(frame-5,savedDescriptor>>>8);
  // On the last scan, C39D retains flags from INC H at the end of
  // scan seven. A split byte restores them, then DEC/INC C before C3B8.
  // Derive those flags from the row address and shift, not a boot zero.
  const {flags:scanFlags,font}=this.finalGlyphScan(c,column);
  put(frame-10,shift);put(frame-9,1);put(frame-12,scanFlags);put(frame-11,font);
 }
 // The verified GO TO announcement never reaches saved scan AF or BC.
 // Unprojected callers revoke the owned upper fields; each register has its own role.
 invalidateGlyphExtras({preserve1A=false,preserveScan=false,preserveFlags=false,preserveLow=false,preserve1F=false,preserve23=false,preserve22=false,preserve1E=false,preserve24=false,preserve25=false,preserve20=false,preserve26=false,preserve21=false,preserve27=false,preserve28=false,preserve29=false,preserve2A=false,preserve2B=false,preserveLowerClear=false,extra=[]}={}){const except=[...extra];if(preserve1A||preserveScan)except.push(0x5D1A);if(preserveScan)except.push(0x5D1B,0x5D1C,0x5D1D);if(preserve1F)except.push(0x5D1F);if(preserve23)except.push(0x5D23);if(preserve22)except.push(0x5D22);if(preserve1E)except.push(0x5D1E);if(preserve24)except.push(0x5D24);if(preserve25)except.push(0x5D25);if(preserve20)except.push(0x5D20);if(preserve26)except.push(0x5D26);if(preserve21)except.push(0x5D21);if(preserve27)except.push(0x5D27);if(preserve28)except.push(0x5D28);if(preserve29)except.push(0x5D29);if(preserve2A)except.push(0x5D2A);if(preserve2B)except.push(0x5D2B);if(preserveLowerClear)except.push(0x5D2C,0x5D2D,0x5D2E,0x5D2F,0x5D30,0x5D31);this.invalidateScratch(preserveFlags?0x5D1F:preserveLow?0x5D1E:0x5D1A,0x5D5D,except);}
 get state(){return this.world.display;}
 // The offstage fare still calls the article decoder. With output
 // disabled A887 returns immediately, leaving its caller's return word.
 offstageFareArticle({actor,noun,record,channel,relativeOffset}){
  if(!this.state)return;
  const {scratch}=this.state;
  const saveWord=(address,value)=>{scratch[address]=value&255;scratch[address+1]=value>>>8;};
  saveWord(0x5D36,0xA80C);
  if(channel===0||channel===1){
   // A809 advances HL to the high byte of the selected article word.
   // The later A827 saves this same table address after the hidden noun.
   const article=(channel===0?0xA24D:0xA255)+((noun>>>11)&0x1E)+1;
   saveWord(0x5D38,article);
  }else this.invalidateScratch(0x5D38,0x5D39);
  if(!(noun&0x0FFF)||!Number.isInteger(record)||!Number.isInteger(relativeOffset))return this.invalidateScratch(0x5D3A,0x5D3F);
  saveWord(0x5D3A,0xD445); // D442 calls the noun formatter.
  saveWord(0x5D3C,relativeOffset); // D3E9 saves the enclosing text offset.
  // D3E8 saves AF after the table search (compare actor with FF) and
  // A4C8's 16-bit addition of the seven-byte entity prefix.
  const diff=(actor+1)&255,prefix=record+7;
  const flags=(diff&128)|(diff===0?64:0)|(actor===127?4:0)|((prefix>>>8)&0x28)|
   ((record&0x0FFF)+7>=0x1000?16:0)|(prefix>0xFFFF?1:0);
  saveWord(0x5D3E,(actor<<8)|flags);
 }
 // A6D3 sets HL at entry to the choice. D2D3 saves it after the
 // pair of entropy bytes was read, including failed attempts.
 offstageFareChoice(){if(this.state){this.state.scratch[0x5D40]=0xD3;this.state.scratch[0x5D41]=0xA6;}}
 // A7D8 leaves HL=09EE for the proper recipient's name comparison.
 // The noun call at the end of that name uses a shallower frame.
 offstageFareRecipientName(){if(this.state)Object.assign(this.state.scratch,{[0x5D42]:0xEE,[0x5D43]:0x09,[0x5D44]:0x45,[0x5D45]:0xD4});}
 // The offstage debt warning reaches the same article decoder with a
 // shallower caller. Its return replaces the earlier recipient's D445.
 offstageFareWarning(noun){
  if(!this.state)return;
  if(noun&0x8000)this.invalidateScratch(0x5D44,0x5D45);
  else Object.assign(this.state.scratch,{[0x5D44]:0x0C,[0x5D45]:0xA8});
 }
 // In the offstage train announcement the suppressed dictionary leaves
 // only '.' buffered. C1E1 still saves that character's AF before returning.
 offstageTrainPeriod(descriptor,registers){
  const s=this.state;
  if(!s)return;
  if(s.wordBuffer?.index!==1||s.wordBuffer.bytes[0]!==46||this.world.npcs?.outputChannel!==0){
   this.invalidateScratch(0x5D46,0x5D51);return;
  }
  s.scratch[0x5D47]=s.wordBuffer.bytes[0];
  if(s.spacingFlag===0)s.scratch[0x5D46]=0x22; // AA26: CP 20
  else if(s.spacingFlag===1)s.scratch[0x5D46]=0x83; // AA14: CP 41
  else delete s.scratch[0x5D46];
  const width=s.remaining;
  // The buffer holds one character. A9EC saves CP 1, A9F4 saves
  // the train caller's BC and A9FD leaves its return address AA00.
  const widthFlags=2|(width===0?0x81:0)|(width===1?64:0)|((width&15)===0?16:0);
  Object.assign(s.scratch,{[0x5D48]:0,[0x5D49]:0xAA,[0x5D4C]:widthFlags,[0x5D4D]:width});
  if(registers)Object.assign(s.scratch,{[0x5D4A]:registers[1],[0x5D4B]:registers[0]});
  else this.invalidateScratch(0x5D4A,0x5D4B);
  if(Number.isInteger(descriptor)){
   s.scratch[0x5D4E]=descriptor&255;s.scratch[0x5D4F]=descriptor>>>8;
  }else this.invalidateScratch(0x5D4E,0x5D4F);
  // A9C0 saved HL when it buffered the point. Its dispatcher used
  // the first entry of the token table, moving HL to the second byte.
  Object.assign(s.scratch,{[0x5D50]:0xB8,[0x5D51]:0x67,
   [0x5D52]:0x83,[0x5D53]:13,[0x5D54]:0xA8,[0x5D55]:0xA2}); // Closing CR, then its A2A5 return.
 }
 // A323 suppresses the dictionary for an unseen actor but still
 // emits its period. That caller is shallower than the train.
 offstageActionPeriod({doorNoun=null,modelFlags=null,descriptor=null}={}){
  const s=this.state;
  if(!s)return;
  if(Number.isInteger(doorNoun)){
   // A2E4 selects the definite-reference table for this announcement.
   const article=0xA255+((doorNoun>>>11)&0x1E)+1;
   Object.assign(s.scratch,{[0x5D48]:0x0C,[0x5D49]:0xA8,[0x5D4A]:article&255,[0x5D4B]:article>>>8});
  }
  if(Number.isInteger(modelFlags)){
   // A398 loads C with the decoded action flags. B is the announcement mode.
   Object.assign(s.scratch,{[0x5D50]:modelFlags,[0x5D51]:1});
  }
  if(s.wordBuffer?.index===0&&this.world.npcs?.outputChannel===0){
   if(s.spacingFlag===0||s.spacingFlag===1)s.scratch[0x5D4C]=s.spacingFlag===0?0x22:0x83;
   else delete s.scratch[0x5D4C];
   Object.assign(s.scratch,{[0x5D4D]:46,[0x5D4E]:0,[0x5D4F]:0xAA});
  }else this.invalidateScratch(0x5D4C,0x5D4F);
  if(Number.isInteger(descriptor)&&s.wordBuffer?.index===0){
   s.scratch[0x5D54]=descriptor&255;s.scratch[0x5D55]=descriptor>>>8;
  }
  this.bufferFeed('.',{hidden:true});this.bufferFeed('\n',{hidden:true});
 }
 // D471 calls D33C/D224 before walking the exit list. These words
 // depend on the acting and requested rooms, not on the outcome.
 exitSearchRegisters(roomPointer,predicate,header,target,extra,lastExitData){
  if(!this.state)return;
  const words=[roomPointer,predicate,target|(extra<<8),0xD347,(target<<8)|0x10|((header>>>8)&0x28)];
  for(const [i,word] of words.entries()){
   const at=0x5D54+2*i;
   this.state.scratch[at]=word&255;this.state.scratch[at+1]=word>>>8;
  }
  // D486 calls the iterator, which pushes the two bytes after the
  // selected direction or the FF terminator before testing that byte.
  for(const [i,value] of lastExitData.entries()){
   const at=0x5D5E+i;
   if(value==null)delete this.state.scratch[at];else this.state.scratch[at]=value;
  }
  Object.assign(this.state.scratch,{[0x5D60]:0x89,[0x5D61]:0xD4});
 }
 directionalSearchReturn(){
  if(!this.state)return;
  // DD03 calls D448 in the ordinary directional DOMAIN frame. D344
  // leaves the return to D347; D455 later uses a shallower frame.
  Object.assign(this.state.scratch,{[0x5D5E]:0x47,[0x5D5F]:0xD3});
 }
 passagePerceptionIndex(position){
  if(!this.state)return;
  if(position===null)this.invalidateScratch(0x5D5E,0x5D5F);
  else Object.assign(this.state.scratch,{[0x5D5E]:position&255,[0x5D5F]:position>>>8});
 }
 probabilityFrame(threshold,bridgePointer,callerB){
  if(!this.state)return;
  const s=this.state.scratch;
  s[0x5D60]=threshold;
  if(callerB!=null)s[0x5D61]=callerB;else delete s[0x5D61];
  if(bridgePointer!=null){s[0x5D62]=bridgePointer&255;s[0x5D63]=bridgePointer>>>8;}
  else this.invalidateScratch(0x5D62,0x5D63);
  // D2A4, D29F and F19A are the three nested CALLs of the
  // percentage operation in this rule's ordinary DOMAIN frame.
  Object.assign(s,{[0x5D64]:0xA7,[0x5D65]:0xD2,[0x5D66]:0xA2,[0x5D67]:0xD2,[0x5D68]:0x9D,[0x5D69]:0xF1});
 }
 invalidateScratch(from=0x5CEC,to=0x5D69,except=[]){if(this.state)for(const at of Object.keys(this.state.scratch))if(Number(at)>=from&&Number(at)<=to&&!except.includes(Number(at)))delete this.state.scratch[at];}
 newline(){
  const s=this.state;
  if(s.counter===15){this.wideWindow();s.counter=255;}
  if(this.world.npcs?.printerEnabled&&s.windowMode!==1){
   const paper=s.printerPaper??(s.printerPaper=[]);
   paper.push(s.pictureWindow?s.pictureWindow.pixels.slice(0,256):
    Array.from({length:256},(_,i)=>this.rowByte(s.upper[0],Math.floor(i/32),(i%32)*8)));
  }
  s.counter=(s.counter+1)&255;
  if(s.pictureWindow)scrollPictureWindow(s.pictureWindow,s.windowMode===1);
  s.upper.shift();s.upper.push('');
  s.cursor=0;s.remaining=s.windowMode===1?18:36;s.started=false;s.scrolls++;
 }
 put(c,glyphFrame=this.glyphFrame,wordLettersRemaining=null,preserveClearDescriptor=false){
  const s=this.state,row=s.upper[17].padEnd(36,' ');
  if(s.pictureWindow){
   const glyph=spectrumGlyph(this.data.spectrum,c==='£'?96:c.charCodeAt(0));
   if(!glyph)throw new RandomInputsUnavailable('Glifo della proiezione video non ricostruito.');
   paintGlyph(s.pictureWindow,glyph,s.cursor);
  }
  s.upper[17]=(row.slice(0,s.cursor)+c+row.slice(s.cursor+1)).trimEnd();
  s.cursor++;s.remaining--;s.started=true;
  if(s.remaining)return;
  if(s.pictureWindow&&glyphFrame===0x5CFC&&s.windowMode===1&&s.counter!==15&&wordLettersRemaining!==null){
   // C2DF enters C316 at the same depth as C2EE entered C388.
   // C31D saves BC first. C31E then saves the fresh row's video
   // pointer loaded by C2DA, before the deeper C374 space loop.
   const rowStart=0x5020,columnShift=2;
   s.scratch[glyphFrame-4]=rowStart&255;
   s.scratch[glyphFrame-3]=rowStart>>>8;
   s.scratch[glyphFrame-2]=columnShift;
   s.scratch[glyphFrame-1]=wordLettersRemaining;
  }
  if(glyphFrame)this.glyphResidue(' ',glyphFrame-(this.cabWordRole==='cab-city'?6:8),s.windowMode===1&&s.counter!==15?17:35,0x5A20);
  else if(this.upperGlyphKnown===false)for(const address of [0x5D1E,0x5D20,0x5D21,0x5D22,0x5D23,0x5D24,0x5D25,0x5D26,0x5D27,0x5D28,0x5D29,0x5D2A,0x5D2B])if(address!==0x5D25||!preserveClearDescriptor)delete s.scratch[address];
  this.newline();
 }
 // A025 belongs to AA14 normalization, not the physical cursor. Raw margin
 // wraps and C142 do not reset it. Only normalized CR and an exact-fit
 // buffered word clear it; a non-suppressed character sets it to1.
 normalizeCapital(c){this.state.capitalizationFlag=normalizedCapital(this.state.capitalizationFlag,c);}
 moneyCapital(pence){if(moneyClearsCapital(pence))this.state.capitalizationFlag=0;}
 normalizeSpacing(c){const s=this.state;if(!s)return;this.normalizeCapital(c);if(c==='\n'||c==='\r')s.spacingFlag=0;else if(c!==' '||s.spacingFlag!=null&&s.spacingFlag!==0)s.spacingFlag=1;}
 flush(wrapFrame=null){const s=this.state,word=s.pending;if(!word.length)return;if(s.residue){s.residue=false;this.releasedResidue=word;}const exactSpacing=s.remaining===word.length;if(s.remaining<word.length){if(wrapFrame||this.glyphFrame)this.glyphResidue(' ',wrapFrame??this.glyphFrame-6,s.windowMode===1&&s.counter!==15?17:35,0x5A20);else if(this.upperGlyphKnown===false){delete s.scratch[0x5D22];delete s.scratch[0x5D23];delete s.scratch[0x5D1E];delete s.scratch[0x5D24];delete s.scratch[0x5D25];delete s.scratch[0x5D20];delete s.scratch[0x5D26];delete s.scratch[0x5D21];delete s.scratch[0x5D27];delete s.scratch[0x5D28];delete s.scratch[0x5D29];delete s.scratch[0x5D2A];delete s.scratch[0x5D2B];}this.normalizeSpacing('\r');this.newline();}const exact=s.remaining===word.length;for(const [i,c]of [...word].entries()){this.normalizeSpacing(c);this.glyphResidue(c,this.glyphFrame,s.cursor,0x5C0B,word.length-i);this.put(c,this.glyphFrame,word.length-i);}s.pending='';if(exactSpacing)s.spacingFlag=0;if(exact)s.started=false;}
 // A9B7 owns a reused word workspace. Flushing resets its pointer, not bytes.
 lexicalWorkspace(copies=[],candidateCopies=[]){
  const b=this.state?.wordBuffer;if(!b)return;
  const candidateBase=0x5C42-0x5C0B;
  const store=(i,value)=>{
   b.bytes[i]=value;
   if(b.capitalClasses)b.capitalClasses[i]=value==null?null:capitalKind(String.fromCharCode(value));
  };
  for(const [index,values] of copies.entries()){
   // DA6D copies the input first. For an overlapping input the later
   // comparison reads the very buffer that it is overwriting.
   for(let i=0;i<values.length&&i<128;i++)store(i,i<candidateBase?values[i]:null);
   if(values.length<=candidateBase)for(const [prefix,tail] of candidateCopies[index]||[]){
    for(const [i,value] of tail.entries())store(candidateBase+prefix+i,value);
   }
  }
 }
 // Visible dictionary/name rendering can revisit the working candidates.
 // Ownership resumes when the editor or another reconstructed writer runs.
 invalidateCandidateWorkspace(){
  const buffer=this.state?.wordBuffer;
  if(!buffer)return;
  const begin=0x5C42-0x5C0B,end=begin+15;
  buffer.bytes.fill(null,begin,end);buffer.capitalClasses?.fill(null,begin,end);
 }
 // Literal output still runs A9B7/AA14 when C1E1 discards pixels.
 // Dictionary/name emission is suppressed earlier at A887. Hidden output
 // uses the shared word pointer but never advances the screen cursor.
 hiddenSpacing(c,length){if(this.world.npcs?.outputChannel==null){this.state.spacingFlag=null;return;}if(this.world.npcs.outputChannel!==0)return;if(![' ','\n','\r','"'].includes(c))return;if(length){for(let i=0;i<length;i++){const kind=this.state.wordBuffer.capitalClasses?.[i]??(this.state.wordBuffer.bytes[i]==null?null:capitalKind(String.fromCharCode(this.state.wordBuffer.bytes[i])));if(kind===null)this.state.capitalizationFlag=null;else if(kind>=0)this.state.capitalizationFlag=kind;}if(this.state.remaining<length)this.normalizeSpacing('\r');this.state.spacingFlag=1;/* A nonempty buffered word emits non-space characters. */if(this.state.remaining===length)this.state.spacingFlag=0;}this.normalizeSpacing(c);}
 bufferFeed(c,{known=true,hidden=false}={}){const s=this.state;if(!s)return;const b=s.wordBuffer??(s.wordBuffer={bytes:Array(128).fill(null),index:0});if(hidden)this.hiddenSpacing(c,b.index);/* A9DF flushes the shared word: a visible word still waiting is lost with the hidden one. */if(hidden&&s.pending&&[' ','\n','\r','"'].includes(c)){s.pending='';if(s.residue)s.residue=false;else this.lostWord=true;}/* The letters themselves, for the word a text leaves waiting. */s.heldWord=[' ','\n','\r','"'].includes(c)?'':c==='\b'?(s.heldWord??'').slice(0,-1):(s.heldWord??'')+c;if(!b.capitalClasses)b.capitalClasses=b.bytes.map(v=>v==null?null:capitalKind(String.fromCharCode(v)));if([' ','\n','\r','"'].includes(c)){b.index=0;return;}if(c==='\b'){b.index=Math.max(0,b.index-1);return;}if(b.index>=128)throw new RandomInputsUnavailable('Buffer parola oltre il confine ricostruito');b.capitalClasses[b.index]=capitalKind(c);b.bytes[b.index++]=known?(c==='£'?96:c.charCodeAt(0)):null;}
 feed(c,{buffer=true,preserveClearDescriptor=false}={}){
  const s=this.state;if(!s)return;if(buffer)this.bufferFeed(c,{known:!/[A-Za-z]/.test(c)});
  if(c==='\b'){s.pending=s.pending.slice(0,-1);return;}
  if(![' ','\n','\r','"'].includes(c)){s.lastSpacePrinted=false;s.pending+=c;return;}
  this.flush();this.normalizeSpacing(c);
  if(c==='\n'||c==='\r'){this.newline();s.lastSpacePrinted=false;}
  else if(c===' '){const printed=s.started;if(printed){const frame=this.glyphFrame&&this.glyphSpaceDescriptor!==null&&this.glyphSpaceDescriptor!==undefined?this.glyphFrame+12:this.glyphFrame;if(frame&&this.glyphSpaceDescriptor!==null&&this.glyphSpaceDescriptor!==undefined)this.glyphResidue(' ',frame,s.cursor,this.glyphSpaceDescriptor);// In A3DE's HAIL, the noun's delimiter fills the last cell at
    // frame 5D38. C374 then enters at 5D30, above the saved verb AF.
    const spaceFrame=this.cabWordRole==='qualified-hail-delimiter'?0x5D38:frame;
    this.put(c,this.refusalScanKnown?null:spaceFrame&&this.vehicleScanKnown&&[0x5D32,0x5D36].includes(spaceFrame)?spaceFrame+12:spaceFrame,null,preserveClearDescriptor);}s.lastSpacePrinted=printed;}
  // AA2A sets A025 before emitting a quote; a raw margin wrap does not
  // clear it. Only the word-buffer exact-fit path or CR resets that flag.
  else{if(!s.started&&!s.lastSpacePrinted)this.put(' ');this.put(c);s.started=true;s.lastSpacePrinted=false;}
 }
 // Fresh-row cab payment and exit announcements leave the saved C at 5D1A.
 // A longer announcement or a pending MORE can reach a deeper clear.
 write(text,{cabAction=false,leading=false,sceneTrace=null,pictureRoom=null,pictureBounded=false,moneyEnds=[],preserveLow=false,preserve1F=false,preserve23=false,preserve22=false,preserve1E=false,preserve24=false,preserve25=false,preserve20=false,preserve26=false,preserve21=false,preserve27=false,preserve28=false,preserve29=false,preserve2A=false,preserve2B=false,preserveLowerClear=false,sceneFloor=null}={}){if(!this.state)return;const retainExitAf=sceneTrace?.some(e=>e.kind==='brief-root-preserves-exit-af')&&!leading&&pictureRoom===null&&this.state.pictureWindow&&this.state.windowMode===0&&this.state.cursor===0&&this.state.remaining===36&&!this.state.pending&&this.state.spacingFlag===0&&this.state.counter+8<15?[this.state.scratch[0x5D20],this.state.scratch[0x5D21]]:null;if(/[A-Za-z]/.test(text))this.invalidateCandidateWorkspace();if(!sceneTrace)this.invalidateGlyphExtras({preserve1A:cabAction&&this.state.cursor===0&&!this.state.pending&&this.state.counter+2<15&&text.length<=36,preserveLow,preserve1F,preserve23,preserve22,preserve1E,preserve24,preserve25,preserve20,preserve26,preserve21,preserve27,preserve28,preserve29,preserve2A,preserve2B});if(leading)this.feed('\n');if(pictureRoom!==null&&this.state.pictureWindow)this.picture(pictureRoom,pictureBounded);if(sceneTrace){
  const carriedScan=this.scene(text,sceneTrace,moneyEnds,sceneFloor);
  if(sceneTrace.some(e=>e.kind==='police-cab-look')){
   this.invalidateScratch(0x5D00,0x5D0F);
   for(const [i,value] of (carriedScan??[]).entries())
    if(value!==undefined)this.state.scratch[0x5D0E+i]=value;
  }
 }else for(const[i,c]of[...text].entries()){this.feed(c);for(const end of moneyEnds)if(end.end===i+1)this.moneyCapital(end.pence);}
 // The final carried noun flushes at5D4C (wrap5D46); neither reaches21.
 // Retain only an already owned D through that independently proved CR.
 const retainCarriedD=sceneTrace?.some(r=>r.kind==='final-carried-noun-tail'&&r.end===text.length)&&this.state.windowMode===0&&this.state.counter+3<15&&this.state.pending.length<36;
 const carriedD=retainCarriedD?this.state.scratch[0x5D21]:undefined;
 if(!text.endsWith('\n'))this.feed('\n');
 if(retainCarriedD){if(carriedD===undefined)delete this.state.scratch[0x5D21];else this.state.scratch[0x5D21]=carriedD;}
 if(retainExitAf)for(const [i,value]of retainExitAf.entries()){if(value===undefined)delete this.state.scratch[0x5D20+i];else this.state.scratch[0x5D20+i]=value;}}
 lowerText(text){const s=this.state;let column=((s.lowerCursor??2)-2)/7;for(const c of text){if(c==='\r'||c==='\n'){s.lower.shift();s.lowerKnown.shift();s.lower.push('');s.lowerKnown.push(true);column=0;continue;}s.lower[4]=s.lower[4].slice(0,column).padEnd(column,' ')+c;if(++column===36){s.lower.shift();s.lowerKnown.shift();s.lower.push('');s.lowerKnown.push(true);column=0;}}s.lowerCursor=2+column*7;s.lower[4]=s.lower[4].slice(0,column).padEnd(column,' ')+'+';}
 prompt(){if(this.world.npcs)this.world.npcs.editorTimeout=3000; // D898/D89B reload the injected-key editor’s counter.
  this.setChannel(1);const s=this.state;if(!s)return;const column=((s.lowerCursor??2)-2)/7;if(s.lower[4][column]==='+'&&s.lower[4].slice(Math.max(0,column-2),column)==='> ')return;this.lowerText('> ');s.lowerKnown[4]=true;}
 repeat(){this.setChannel(0);const s=this.state,column=((s.lowerCursor??16)-2)/7;s.lower[4]=s.lower[4].slice(0,Math.max(0,column-2));s.lowerCursor=Math.max(2,(s.lowerCursor??16)-14);}
 command(normalized){this.setChannel(0);const s=this.state;if(!s)return;
  // The active prompt is overwritten by the typed, normalized command.
  const column=((s.lowerCursor??16)-2)/7,line=s.lower[4].slice(0,column)+normalized.toUpperCase();s.lower[4]=line.slice(0,36);s.lowerKnown[4]=true;
  // Filling the final column scrolls immediately; ENTER then scrolls again.
  for(let at=36;at<=line.length;at+=36){s.lower.shift();s.lowerKnown.shift();s.lower.push(line.slice(at,at+36));s.lowerKnown.push(true);}
  // ENTER has already scrolled the completed command before NPC execution;
  // the channel leaves its cursor at x=2. The next editor adds "> " later.
  s.lower.shift();s.lowerKnown.shift();s.lower.push('+');s.lowerKnown.push(true);
  s.lowerCursor=2;
  for(let i=0;i<Math.min(129,normalized.length);i++){s.input[i]=normalized.charCodeAt(i)===163?96:normalized.charCodeAt(i);s.inputKnown[i]=true;}if(normalized.length<129){s.input[normalized.length]=13;s.inputKnown[normalized.length]=true;}
 }
 // Lower-channel rejection preserves low stack only for callers separately proved
 // by the complete original pipeline. Clarifications and other errors revoke it.
 error(messages,{inline=false}={}){this.setChannel(1);const s=this.state;if(!s){this.setChannel(0);return;}this.invalidateGlyphExtras({preserveLow:messages.length>0&&messages.every(m=>m.preserve_renderer_low===true),preserve1F:messages.length>0&&messages.every(m=>m.preserve_renderer_1f===true),preserve23:messages.length>0&&messages.every(m=>m.preserve_renderer_23===true),preserve22:messages.length>0&&messages.every(m=>m.preserve_renderer_22===true),preserve1E:messages.length>0&&messages.every(m=>m.preserve_renderer_1e===true),preserve24:messages.length>0&&messages.every(m=>m.preserve_renderer_24===true),preserve25:messages.length>0&&messages.every(m=>m.preserve_renderer_25===true),preserve20:messages.length>0&&messages.every(m=>m.preserve_renderer_20===true),preserve26:messages.length>0&&messages.every(m=>m.preserve_renderer_26===true),preserve21:messages.length>0&&messages.every(m=>m.preserve_renderer_21===true),preserve27:messages.length>0&&messages.every(m=>m.preserve_renderer_27===true),preserve28:messages.length>0&&messages.every(m=>m.preserve_renderer_28===true),preserve29:messages.length>0&&messages.every(m=>m.preserve_renderer_29===true),preserve2A:messages.length>0&&messages.every(m=>m.preserve_renderer_2a===true),preserve2B:messages.length>0&&messages.every(m=>m.preserve_renderer_2b===true),preserveLowerClear:messages.length>0&&messages.every(m=>m.lower_scenery_clear===true)});if(this.world.npcs)this.world.npcs.dictionaryReference=null;
  // A027 selects the unbuffered lower channel. C1FD wraps at 36 characters,
  // including the dictionary's initial space; CR scrolls before the prompt.
  // Proven flat6894 errors publish the selected model descriptor after
  // formatting. Zero is an emitted empty argument, not a missing value.
  // Unprojected messages still revoke it, in their actual output order.
  for(const[i,message]of messages.entries()){
   this.invalidateCandidateWorkspace();
   const text=' '+message.text.toUpperCase();
   const column=((s.lowerCursor??2)-2)/7;
   const lineEnds=!inline||i<messages.length-1;
   if(message.lower_scenery_clear&&column===0&&(text.length>=36||lineEnds)){
    // C271 clears 36 seven-pixel cells from x=1 on the bottom row.
    // The rejection pipeline reaches it at two depths. In each case
    // C3B7/C3B8 leave BC and AF from the last scan of the final space.
    const lastPixel=1+35*7;
    const address=0x50E0+Math.floor(lastPixel/8);
    const shift=lastPixel&7;
    const priorScanHigh=(address>>>8)+6;
    const blank=this.data.spectrum.glyphs[32-this.data.spectrum.first];
    const scan=[shift?incrementFlags(shift-1):incrementFlags(priorScanHigh),blank[7],shift,1];
    if(text.length>=36){
     for(const [offset,byte] of scan.entries())s.scratch[0x5D2C+offset]=byte;
     s.scratch[0x5D30]=address&255;
     s.scratch[0x5D31]=address>>>8;
    }
    if(lineEnds)for(const [offset,byte] of scan.entries())s.scratch[0x5D32+offset]=byte;
    // The shallower clear also writes HL at $5D36–$5D37. Later
    // calls can replace that word while leaving the scan saves intact.
   }
   this.lowerText(text+(lineEnds?'\r':''));if(this.world.npcs)this.world.npcs.dictionaryReference=Number.isInteger(message.dictionary_reference)&&message.dictionary_reference>=0&&message.dictionary_reference<=65535?message.dictionary_reference:null;}
  this.setChannel(0); // D710/D7CA/CB74 write zero, rather than restoring the incoming channel.
 }
 lexed(tokens){this.lostWord=false;this.releasedResidue=null;const s=this.state;if(!s)return;s.counter=0;this.wideWindow();
  // D719/C142 reset the row and its count. The pending pointer survives.
  // DA6D writes the letters of each typed word after its first one, and DA75
  // a NUL, over that very buffer: a word that a text left waiting comes out
  // before the next one with its length and what the typing left there.
  const buffer=s.wordBuffer,raw=buffer?.bytes.slice(0,buffer.index)??[],held=s.heldWord??s.pending;
  let residue='';
  if(raw.every((byte,i)=>byte!==null||held[i])){
   let capital=true; // D820 sets initial capitalization before the first action's CR.
   for(const [i,byte] of raw.entries()){
    const c=(byte===null?held[i]:byte===96?'£':String.fromCharCode(byte)).toLowerCase(),letter=c>='a'&&c<='z';
    residue+=letter&&(capital||s.forceUppercase===1)?c.toUpperCase():c;
    if(letter)capital=false;else if(c==='.')capital=true;
   }
  }
  s.pending=residue;s.residue=residue!=='';
  if(!s.tokens)return;
  for(let i=0;i<96;i++){s.tokens[i]=0;s.tokenKnown[i]=true;}const bytes=tokens.flatMap(t=>[t.type,...([128,160,176,192].includes(t.type)?[]:[t.value>>>8,t.value&255])]);for(const [i,v]of bytes.entries()){s.tokens[i]=v;s.tokenKnown[i]=true;}}
 quoted(quote,{consumed=false}={}){const s=this.state;if(!s?.tokens)return;const size=quote.tokens.slice(0,-1).reduce((n,t)=>n+([128,160,176,192].includes(t.type)?1:3),0),at=(quote.closing??quote.tokenPointer+size)-0x5B81;if(at>=0&&at<s.tokens.length){s.tokens[at]=consumed?144:192;s.tokenKnown[at]=true;}}
 rowByte(text,row,byteX){
  let result=0;for(let column=0;column<36;column++){
   const c=text[column]||' ',code=c==='£'?96:c.charCodeAt(0),glyph=spectrumGlyph(this.data.spectrum,code);
   if(!glyph)throw new RandomInputsUnavailable('Glifo della proiezione video non ricostruito.');
   const start=2+column*7;
   for(let pixel=0;pixel<8;pixel++){const x=start+pixel;if(x<byteX||x>=byteX+8)continue;const mask=128>>(x-byteX);result=(result&~mask)|((glyph[row]&(128>>pixel))?mask:0);}
  }return result;
 }
 read(address){
  const s=this.state;if(!s)throw new RandomInputsUnavailable('Proiezione video assente nel salvataggio.');
  if(address===0xA025)return s.spacingFlag??null;
  if(address===0xA026)return s.capitalizationFlag??null;
  if(address===0xA851)return s.forceUppercase??null;
  if(address===0xC128)return s.windowMode??null;
  if(address>=0xC1F4&&address<=0xC1FB){
   // C1F4..FB are the two formatter channels' width, bitmap pointer and
   // pixel shift. ENTER resets the lower channel to x=2 on its last row;
   // the subsequent prompt advances it by two seven-pixel characters.
   const lower=s.lowerCursor??(s.lower[4]==='> +'?16:2),upper=2+s.cursor*7,lp=0x50E0+Math.floor(lower/8),up=0x5020+Math.floor(upper/8);
   return [36-Math.floor((lower-2)/7),s.remaining,lp&255,lp>>>8,up&255,up>>>8,upper&7,lower&7][address-0xC1F4];
  }
  // C182 fills the 32 status cells with bright white paper.
  if(address>=0x5800&&address<0x5B00)return address>=0x5A40&&address<0x5A60?0x78:s.pictureWindow?.attributes[address-0x5800]??0x38;
  // Declared oracle protocol: the tape was started with RETURN, it has been
  // released with two empty scans, and game keys are injected above the
  // ROM scanner. Its second KSTATE slot has not yet expired. This is NOT a model of
  // arbitrary physical-key timing on a real Spectrum.
  if(address>=0x5C00&&address<0x5C0B)return bootstrapKeyboard(this.data.randomInputs.bootOptions.keyboard)[address-0x5C00];
  if(address>=0x5C0B&&address<0x5C8B)return s.wordBuffer?.bytes[address-0x5C0B]??null;
  if(address>=0x5B00&&address<0x5B80){const i=address-0x5B00;if(s.inputKnown[i])return s.input[i];}
  if(address>=0x5B81&&address<0x5C00){const i=address-0x5B81;if(s.tokenKnown?.[i])return s.tokens[i];}
  if(address in (s.scratch||{}))return s.scratch[address];
  if(address<0x4000||address>=0x5800)return null;
  const offset=address-0x4000,y=((offset>>>11)&3)*64+((offset>>>5)&7)*8+((offset>>>8)&7),x=(offset&31)*8;
  if(y<144&&s.pictureWindow)return s.pictureWindow.pixels[y*32+x/8];
  if(y<144)return this.rowByte(s.upper[Math.floor(y/8)],y&7,x);
  if(y>=152){const row=Math.floor((y-152)/8);if(!s.lowerKnown[row])throw new RandomInputsUnavailable('Cronologia video degli errori non ancora ricostruita: comando non applicato.');return this.rowByte(s.lower[row],y&7,x);}
  const scan=y-144,clock=' '+this.world.clock().label+' ';
  let result=scan>=1&&scan<=6?this.data.spectrum.divider[(scan-1)*4+((x/8)%4)]:0;
  for(let bit=0;bit<8;bit++){
   const offset=x+bit-spectrumClockOrigin;
   if(offset<0||offset>=clock.length*spectrumClockAdvance)continue;
   const character=clock[Math.floor(offset/spectrumClockAdvance)];
   const glyph=this.data.spectrum.glyphs[character.charCodeAt(0)-this.data.spectrum.first];
   const pixel=glyph[scan]&(128>>(offset%spectrumClockAdvance));
   const mask=128>>bit;
   result=(result&~mask)|(pixel?mask:0);
  }
  return result;
 }
 static validate(s){if(s===null||s===undefined)return;if(s.forceUppercase!=null&&s.forceUppercase!==0&&s.forceUppercase!==1)throw Error("Modo maiuscole forzate non valido");if(s.capitalizationFlag!==undefined&&s.capitalizationFlag!==null&&(!Number.isInteger(s.capitalizationFlag)||s.capitalizationFlag<0||s.capitalizationFlag>255))throw Error('Stato delle maiuscole non valido');if(s.wordBuffer?.capitalClasses!==undefined&&(!Array.isArray(s.wordBuffer.capitalClasses)||s.wordBuffer.capitalClasses.length!==128||s.wordBuffer.capitalClasses.some(v=>v!==null&&![-1,0,1].includes(v))))throw Error('Classi del buffer delle maiuscole non valide');if(s.spacingFlag!==undefined&&s.spacingFlag!==null&&(!Number.isInteger(s.spacingFlag)||s.spacingFlag<0||s.spacingFlag>255))throw Error('Stato degli spazi non valido');if(s.pictureWindow!==undefined&&!validPictureWindow(s.pictureWindow)||s.windowMode!=null&&s.windowMode!==0&&(s.windowMode!==1||!s.pictureWindow))throw Error('Modo finestra nativo non valido.');if(s.wordBuffer!==undefined&&(!s.wordBuffer||!Number.isInteger(s.wordBuffer.index)||s.wordBuffer.index<0||s.wordBuffer.index>128||!Array.isArray(s.wordBuffer.bytes)||s.wordBuffer.bytes.length!==128||s.wordBuffer.bytes.some(v=>v!==null&&(!Number.isInteger(v)||v<0||v>255))))throw Error('Buffer parola non valido');if(s.printerPaper!==undefined&&(!Array.isArray(s.printerPaper)||s.printerPaper.length>100000||s.printerPaper.some(r=>!Array.isArray(r)||r.length!==256||r.some(v=>!Number.isInteger(v)||v<0||v>255))))throw Error('Carta della stampante non valida');if(s.version!==1||s.profile!=='historical-text-only'||!Array.isArray(s.upper)||s.upper.length!==18||!s.upper.every(v=>typeof v==='string'&&v.length<=36)||!Array.isArray(s.lower)||s.lower.length!==5||!s.lower.every(v=>typeof v==='string'&&v.length<=36)||!Array.isArray(s.lowerKnown)||s.lowerKnown.length!==5||!s.lowerKnown.every(v=>typeof v==='boolean')||typeof s.pending!=='string'||s.pending.length>128||!Array.isArray(s.input)||!s.input.every(v=>Number.isInteger(v)&&v>=0&&v<=255)||!Array.isArray(s.inputKnown)||s.inputKnown.length!==s.input.length||!s.inputKnown.every(v=>typeof v==='boolean')||!Number.isInteger(s.cursor)||s.cursor<0||s.cursor>(s.windowMode===1?18:36)||s.remaining!==(s.windowMode===1?18:36)-s.cursor||!Number.isInteger(s.counter)||s.counter<0||s.counter>255||!Number.isSafeInteger(s.scrolls)||s.scrolls<0||typeof s.started!=='boolean'||s.lastSpacePrinted!==undefined&&typeof s.lastSpacePrinted!=='boolean'||s.lowerCursor!==undefined&&(!Number.isInteger(s.lowerCursor)||s.lowerCursor<2||s.lowerCursor>254||(s.lowerCursor-2)%7))throw Error('Proiezione video casuale non valida.');}
}
