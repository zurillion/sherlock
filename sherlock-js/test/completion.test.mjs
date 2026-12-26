import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {commandWords,completion,completeField} from '../src/completion.mjs';
import {Dictionary,Lexer} from '../src/lexer.mjs';
import {LineEditor} from '../src/command-window.mjs';

const data=JSON.parse(await readFile(new URL('../data/game.json',import.meta.url),'utf8')),words=commandWords(data.dictionary),first=['turbo'];
const tab=line=>completion(line,words,{first});

test('Every word offered is one that the parser reads, and every word of the parser can be reached',()=>{
 const dictionary=new Dictionary(data.dictionary),lexer=new Lexer(dictionary),reached=new Set();
 for(const word of words){lexer.scan(word);reached.add(dictionary.lookup(word).value);}
 const missing=data.dictionary.filter(w=>w.type!==208&&!reached.has(dictionary.canonical(w).id)&&dictionary.lookup(w.stem).value===dictionary.canonical(w).id);
 assert.deepEqual(missing.map(w=>w.form),[]);
 // Words that only the answers use, and the inflections of the answers.
 for(const word of ['holmes','murdered','evidence','unmh','windows','searched','opens'])assert(!words.includes(word),word);
 for(const word of ['window','search','open','carefully','morning','flickering','crumpled'])assert(words.includes(word),word);
});

test('Tab adds the letters that are certain, and no others',()=>{
 for(const [line,rest] of [['EXAM','INE'],['les','trade'],['OPEN DOO','R'],['SAY TO WATS','ON'],['SAY TO WATSON "FOLL','OW'],['LOOK.NORTHW','EST'],['UNLOC','K'],['SOU','TH']])assert.equal(tab(line),rest,line);
 // Several words and no letter in common, a whole word, a word that does not exist, a time, a space.
 for(const line of ['G','OP','SOUTH','WATSON','ZZ','HOLM','WAIT UNTIL 8.30A','OPEN ','8'])assert.equal(tab(line),'',line);
 assert.equal(completion('MOR',words),'NING');assert.equal(tab(''),'');assert.equal(tab('  '),'');
});

test('TURBO is a word only at the start, and only where the page takes it',()=>{
 assert.equal(tab('TU'),'RBO');assert.equal(tab('LOOK TU'),'');assert.equal(completion('TU',words),'');
});

/** The little of a text field that Tab needs. */
function field(value,at=value.length,maxLength=128){
 const f={value,selectionStart:at,selectionEnd:at,maxLength,inputs:0,setRangeText(text,a,b){f.value=f.value.slice(0,a)+text+f.value.slice(b);f.selectionStart=f.selectionEnd=a+text.length;},dispatchEvent(){f.inputs++;}};return f;
}
function press(target,event={}){const e={key:'Tab',target,prevented:false,preventDefault(){e.prevented=true;},...event};completeField(e,words,{first});return e;}

test('In the field the word is finished at the cursor, and only Shift+Tab leaves it',()=>{
 let f=field('OPEN DOO');assert(press(f).prevented);assert.deepEqual([f.value,f.selectionStart,f.inputs],['OPEN DOOR',9,1]);
 f=field('EXAM LAMP',4);assert(press(f).prevented);assert.deepEqual([f.value,f.selectionStart],['EXAMINE LAMP',7]);
 f=field('EXAMINE',4);assert(press(f).prevented);assert.equal(f.value,'EXAMINE');
 f=field('');assert(press(f).prevented);assert.deepEqual([f.value,f.inputs],['',0]);
 f=field('OPEN DOO');f.readOnly=true;assert(press(f).prevented);assert.equal(f.value,'OPEN DOO'); // A command still running.
 f=field('OPEN DOO');assert(!press(f,{shiftKey:true}).prevented);assert(!press(f,{key:'a'}).prevented);assert.equal(f.value,'OPEN DOO');
 f=field('G');assert(press(f).prevented);assert.deepEqual([f.value,f.inputs],['G',0]);
 f=field('OPEN DOO',8,8);assert(press(f).prevented);assert.equal(f.value,'OPEN DOO');
});

test('On the virtual screen the letters go through the keys of the line editor',()=>{
 const editor=new LineEditor();editor.type('SAY TO WATSON "FOLL');editor.type(tab(editor.text));assert.equal(editor.text,'SAY TO WATSON "FOLLOW');editor.type(' ME"');assert.equal(editor.text,'SAY TO WATSON "FOLLOW ME."');
});

test('The three pages have the option, on until somebody takes it away',async()=>{
 const read=path=>readFile(new URL(path,import.meta.url),'utf8'),[page,full,app,play]=await Promise.all(['../index.html','../illustrated/index.html','../src/app.mjs','../illustrated/play.mjs'].map(read));
 assert.match(page,/<input id="tab-completion" type="checkbox" checked>/);assert.match(full,/<input type="checkbox" id="tab" checked>/);for(const code of [app,play])assert.match(code,/sherlock-tab-completion/);
});
