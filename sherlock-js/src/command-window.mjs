// The command window of the original: the five bottom rows (C1FD–C2B8) and the
// line editor that writes on them (D8AD–D9C1). Presentation only: the engine
// still receives a line of text and completes it by itself in normalizeInput.
export const WINDOW_COLUMNS=36,WINDOW_ROWS=5;
export const KEY={left:8,right:9,down:10,enter:13,clear:24,up:91};
const PERIOD=46,QUOTE=34;
const codeOf=c=>c==='£'?96:c.charCodeAt(0),charOf=code=>code===96?'£':String.fromCharCode(code);

// C1FD: characters fill 36 columns with no word wrap; a filled row scrolls at
// once, a CR scrolls again. The + is drawn at the cursor after every character,
// so it is missing only before the first one.
export class CommandWindow {
 constructor(){this.clear();}
 clear(){this.rows=Array(WINDOW_ROWS).fill('');this.column=0;this.started=false;}
 scroll(){this.rows=[...this.rows.slice(1),''];this.column=0;}
 put(character){
  this.started=true;const last=WINDOW_ROWS-1;
  if(character==='\r'||character==='\n'){this.scroll();return;}
  if(character==='\b'){
   // C249–C265: from the first column the window scrolls back by one row.
   if(this.column)this.column--;
   else{this.rows=['',...this.rows.slice(0,last)];this.column=WINDOW_COLUMNS-1;}
   this.rows[last]=this.rows[last].slice(0,this.column);return;
  }
  this.rows[last]=this.rows[last].padEnd(this.column,' ')+character;
  if(++this.column===WINDOW_COLUMNS)this.scroll();
 }
 write(text){for(const c of text)this.put(c);}
 visible(){return this.rows.map((row,i)=>(row.padEnd(this.column&&i===WINDOW_ROWS-1?this.column:0,' ')+(this.started&&i===WINDOW_ROWS-1?'+':'')).padEnd(WINDOW_COLUMNS,' '));}
 dump(){return {rows:[...this.rows],column:this.column,started:this.started};}
 load(saved){this.rows=[...saved.rows];this.column=saved.column;this.started=saved.started;}
 static valid(s){return Boolean(s)&&Array.isArray(s.rows)&&s.rows.length===WINDOW_ROWS&&s.rows.every(r=>typeof r==='string'&&r.length<=WINDOW_COLUMNS)&&Number.isInteger(s.column)&&s.column>=0&&s.column<WINDOW_COLUMNS&&typeof s.started==='boolean';}
}

// D8AD: the input line. `echo` receives every character the original prints.
export class LineEditor {
 constructor(echo=()=>{}){this.echo=echo;this.start();}
 start(){this.text='';this.room=128;this.quoted=false;this.touched=false;}
 // B counts down from 80h: bit 7 marks an empty line, or one past its end.
 get empty(){return Boolean(this.room&128);}
 store(code){this.text+=charOf(code);this.room=(this.room-1)&255;this.echo(charOf(code));}
 period(){if(!this.text.endsWith('.'))this.store(PERIOD);}
 erase(){this.echo('\b');this.room=(this.room+1)&255;const last=this.text.at(-1);this.text=this.text.slice(0,-1);return last;}
 // Returns 'enter' for a finished line, 'repeat' for @, null otherwise.
 key(code,{question=false}={}){
  if(code===95)code=KEY.clear; // C441: the underline key deletes the line.
  if(code===64&&this.empty)return question?null:'repeat';
  if(!this.touched){
   // D978: on an untouched line the cursor keys are whole commands. DELETE
   // reaches the editor with the code of cursor left.
   const direction={[KEY.right]:'E',[KEY.left]:'W',[KEY.down]:'S',[KEY.up]:'N'}[code];
   if(direction){this.store(codeOf(direction));code=KEY.enter;}
  }
  this.touched=true;
  if(code===KEY.clear){while(!this.empty)this.erase();this.quoted=false;this.touched=false;return null;}
  if(code===KEY.left){if(!this.empty&&this.erase()==='"')this.quoted=!this.quoted;return null;}
  if(code===KEY.enter){if(this.quoted){this.period();this.store(QUOTE);}this.period();this.echo('\r');return 'enter';}
  if(code<64&&!/[ ".,\/\-:0-9]/.test(charOf(code)))return null;
  if(code===QUOTE){this.quoted=!this.quoted;if(!this.quoted)this.period();}
  if(this.room)this.store(code);
  return null;
 }
 type(text,options){for(const c of keyboardText(text)){const done=this.key(codeOf(c),options);if(done)return done;}return null;}
 dump(){return {text:this.text,room:this.room,quoted:this.quoted,touched:this.touched};}
 load(saved){for(const key of ['text','room','quoted','touched'])this[key]=saved[key];}
 static valid(s){return Boolean(s)&&typeof s.text==='string'&&s.text.length<=140&&Number.isInteger(s.room)&&s.room>=0&&s.room<256&&typeof s.quoted==='boolean'&&typeof s.touched==='boolean';}
}

// What a modern keyboard can deliver: capitals, straight quotes, no accents.
export function keyboardText(text){return text.replace(/[“”„«»]/g,'"').toUpperCase().replace(/[^\x20-\x7e£]/g,'');}

// A line while it is being typed in a normal text field, as the editor would
// show it: capitals, refused signs missing, a period before a closing quote.
export function typedLine(text,{question=false}={}){
 const editor=new LineEditor();
 for(const c of keyboardText(text).replaceAll('_',''))if(editor.key(codeOf(c),{question})==='repeat')return '@';
 return editor.text;
}
// The same line after ENTER.
export function enteredLine(text,options){
 const line=typedLine(text,options);if(line==='@')return line;
 const editor=new LineEditor();editor.type(line,{question:true});editor.key(KEY.enter);return editor.text;
}
// A question of the parser keeps the cursor on its own row: the prompt of the
// answer follows it. Every other message of the window ends with a CR.
export const isQuestion=message=>message?.kind==='error'&&typeof message.lower_text==='string'&&!message.lower_text.endsWith('\r');
export const lowerText=message=>message.lower_text??' '+(message.text||'').toUpperCase().replace(/\r\n?|\n/g,'\r')+'\r';
