// Tab finishes the word that is being typed. Presentation only: it writes
// letters in the line as if they had been typed, and the engine still receives
// a line of text. The words are those of the game's own dictionary that its
// parser reads; the others, which only its answers use, are never offered.
import {Dictionary} from './lexer.mjs';

// The way a word is written in a command: WINDOW and SEARCH, not WINDOWS and
// SEARCHED, but CAREFULLY and BURNING. Suffixes: 0–3 -S, 4 -D, 5 -ING, 6 -ED,
// 7 -ING, 8 -LY, 15 none. A form that the parser would not take back to the
// same word is not used.
const PLURAL=3,PAST=[4,6],VERB_OR_NOUN=[48,64,80];
export function commandWords(words){
 const dictionary=new Dictionary(words),found=new Set();
 for(const word of words){
  if(word.type===208)continue;
  const id=dictionary.canonical(word).id,read=text=>dictionary.lookup(text).value===id;
  const base=word.suffix<=PLURAL||PAST.includes(word.suffix)&&VERB_OR_NOUN.includes(word.type);
  const text=[...(base?[]:[word.form]),word.stem].find(read);if(text)found.add(text);
 }
 return [...found].sort();
}

// The letters that are certain: those that follow in every word that begins
// like this one. WATS gives ON, though WATSON and WATSONS both exist; SOU
// gives TH, and stops there, since SOUTHEAST is as good as SOUTH. '' when
// nothing is certain, null when there is no line yet and Tab keeps its use.
export function completion(line,words,{first=[]}={}){
 if(!line.trim())return null;
 const begun=/(?<![A-Za-z0-9])[A-Za-z]+$/.exec(line);if(!begun)return '';
 const start=begun[0].toLowerCase(),likely=(line.slice(0,begun.index).trim()?words:[...words,...first]).filter(word=>word.startsWith(start));
 if(!likely.length)return '';
 let end=start.length;while(likely.every(word=>end<word.length&&word[end]===likely[0][end]))end++;
 const rest=likely[0].slice(start.length,end);return begun[0]===begun[0].toUpperCase()?rest.toUpperCase():rest;
}

/** Whether this key asks for a word. Shift+Tab always leaves the field. */
export const isCompletionKey=event=>event.key==='Tab'&&!event.shiftKey&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.isComposing;

/** Tab in a normal text field. Inside a word it does nothing: only an end can be finished. */
export function completeField(event,words,options){
 if(!isCompletionKey(event))return;
 const field=event.target,at=field.selectionStart,rest=completion(field.value.slice(0,at),words,options);if(rest===null)return;
 event.preventDefault();
 if(!rest||at!==field.selectionEnd||/^[A-Za-z0-9]/.test(field.value.slice(at))||field.value.length+rest.length>field.maxLength)return;
 field.setRangeText(rest,at,at,'end');field.dispatchEvent(new Event('input',{bubbles:true}));
}
