// Diagnostic user input, separate from the world's state and random inputs.
// No wall-clock timestamps: save/load branches retain identical histories.
// A turn given up without a command: a comment, since no line was typed.
export const IDLE_LINE='# Turno ceduto senza scrivere (Maiuscole+Invio)';
// The same, after a minute without a key: the entry says which one it was.
export const TIME_LINE='# Un minuto senza toccare niente: il tempo è passato da solo';
export const idleText=minutes=>minutes===null?'time':'';
// How long such a turn lasts in the page: our choice. The original's own wait,
// when nobody types for a minute, takes five.
export const IDLE_MINUTES=1;
export class CommandHistory {
 constructor(meta,{complete=true,origin='startup'}={}){this.meta=structuredClone(meta);this.complete=complete;this.origin=origin;this.entries=[];this.heard=[];this.named=[];}
 // The streets that the text has named so far, by room number: what whoever plays has read, not what the world knows.
 hear(rooms){for(const id of rooms)if(!this.heard.includes(id))this.heard.push(id);}
 // The same for people, by entity number: whose name has been read.
 learn(people){for(const id of people)if(!this.named.includes(id))this.named.push(id);}
 begin(kind,text,world){const entry={number:this.entries.length+1,kind,text,before:{clock:world.clock().label,room:world.roomOf()},after:null,outcome:'running',errors:[]};this.entries.push(entry);return entry;}
 finish(entry,world,{outcome='ok',errors=[]}={}){entry.after={clock:world.clock().label,room:world.roomOf()};entry.outcome=outcome;entry.errors=[...errors];}
 recover(commands){if(this.complete||this.entries.length||!commands?.length)return;this.origin='recovered-tab';for(const text of commands)this.entries.push({number:this.entries.length+1,kind:'command',text,before:null,after:null,outcome:'recovered',errors:[]});}
 format({clock=null,running=false}={}){
  const m=this.meta,lines=['# Sherlock · cronologia comandi',`# Motore: ${m.engine??'JavaScript'} · ${m.profile??'profilo precedente'} · cronologia v1`,`# Seed iniziale: ${m.seed??'non registrato'}`,`# Avvio: ${m.startMode==='original'?'08:01 (LOOK iniziale a pagamento)':'08:00 (descrizione iniziale gratuita)'}`,`# ${this.complete?'Cronologia completa dall’avvio.':'Cronologia parziale: partita precedente; possono mancare comandi e teletrasporti iniziali.'}`];
  if(m.darkness===false)lines.push('# Notte: ci si vede sempre, anche senza lampada');
  if(clock)lines.push(`# Orologio visualizzato: ${clock}${running?' · comando/stampa in corso':''}`);
  lines.push('');
  for(const e of this.entries){
   if(e.kind==='command')lines.push(e.text);
   else if(e.kind==='idle')lines.push(e.text==='time'?TIME_LINE:IDLE_LINE);
   else if(e.kind==='teleport')lines.push(`# Teletrasporto: ${e.text}`);
   else if(e.kind==='night')lines.push(e.text==='original'?'# Notte: da qui in poi serve una luce, come nell’originale':'# Notte: da qui in poi ci si vede sempre, anche senza lampada');
   else if(e.kind==='interrupt')lines.push(`# Interruzione attesa: ${e.after?.clock??e.text}`);
   if(!['ok','recovered'].includes(e.outcome))lines.push(`# Esito: ${e.outcome}${e.after?' · '+e.after.clock:''}`);
   for(const error of e.errors)for(const line of error.split(/\r?\n/))lines.push('# '+line);
  }
  return lines.join('\n')+'\n';
 }
 dump(){return {version:1,meta:structuredClone(this.meta),complete:this.complete,origin:this.origin,entries:structuredClone(this.entries),heard:[...this.heard],named:[...this.named]};}
 static load(saved,meta){
  if(!saved)return new CommandHistory(meta,{complete:false,origin:'legacy-save'});
  const point=p=>p===null||p&&typeof p.clock==='string'&&Number.isInteger(p.room)&&p.room>=0&&p.room<106;
  if(saved.version!==1||!saved.meta||typeof saved.complete!=='boolean'||typeof saved.origin!=='string'||!Array.isArray(saved.entries)||saved.entries.some((e,i)=>e.number!==i+1||!['command','teleport','interrupt','idle','night'].includes(e.kind)||typeof e.text!=='string'||!point(e.before)||!point(e.after)||typeof e.outcome!=='string'||!Array.isArray(e.errors)||!e.errors.every(x=>typeof x==='string'))||saved.heard!==undefined&&!(Array.isArray(saved.heard)&&saved.heard.every(id=>Number.isInteger(id)&&id>0&&id<106))||saved.named!==undefined&&!(Array.isArray(saved.named)&&saved.named.every(id=>Number.isInteger(id)&&id>0&&id<110)))throw Error('Cronologia nel salvataggio non valida.');
  const h=new CommandHistory(meta,{complete:saved.complete,origin:saved.origin});h.entries=structuredClone(saved.entries);h.hear(saved.heard??[]);h.learn(saved.named??[]);return h;
 }
}
