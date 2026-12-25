import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const source=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function selector(href,{cancel=false}={}){
 const listeners={},hint={textContent:''},navigations=[],events=[];
 const picker={value:'',addEventListener:(type,fn)=>{listeners[type]=fn;}};
 const document={getElementById:id=>id==='engine-select'?picker:hint};
 const window={location:{href,search:new URL(href).search,assign:url=>navigations.push(url)},addEventListener:()=>{},dispatchEvent:e=>{events.push(e);return !cancel;}};
 runInNewContext(source,{document,window,URL,URLSearchParams,CustomEvent:class{constructor(type,options){this.type=type;Object.assign(this,options);}}});
 return {picker,hint,navigations,events,change(value){picker.value=value;listeners.change();return picker.value;}};
}
test('The original engine runs in the page on any host, with no local server',()=>{
 const page=selector('https://zurillion.github.io/sherlock/');assert.equal(page.picker.value,'javascript');assert.equal(page.change('original'),'original');
 assert.deepEqual(page.navigations,['https://zurillion.github.io/sherlock/?engine=original']);assert.equal(page.events[0].detail.engine,'original');
 assert(!html.includes('8766'));
});
test('The original page returns to the autonomous engine by dropping the parameter',()=>{
 const page=selector('http://127.0.0.1:8768/?engine=original');assert.equal(page.picker.value,'original');assert.match(page.hint.textContent,/emulatore Z80/);
 assert.equal(page.change('javascript'),'javascript');assert.deepEqual(page.navigations,['http://127.0.0.1:8768/']);
});
test('The faithful Spectrum is a page of its own',()=>{
 const page=selector('https://zurillion.github.io/sherlock/?engine=original');assert.equal(page.change('spectrum'),'spectrum');
 assert.deepEqual(page.navigations,['https://zurillion.github.io/sherlock/spectrum.html']);
});
test('The illustrated version is an entry of the same menu, on the same page',()=>{
 const page=selector('https://zurillion.github.io/sherlock/');assert.equal(page.change('illustrated'),'illustrated');
 assert.deepEqual(page.navigations,['https://zurillion.github.io/sherlock/?engine=illustrated']);
 const back=selector('https://zurillion.github.io/sherlock/?engine=illustrated');assert.equal(back.picker.value,'illustrated');assert.match(back.hint.textContent,/la partita è la stessa/);
 back.change('javascript');assert.deepEqual(back.navigations,['https://zurillion.github.io/sherlock/']);
 assert(html.includes('illustrated:"./illustrated/page.mjs"'));
});
test('A cancelled switch preserves the selected engine without navigation',()=>{
 const page=selector('http://localhost:8768/',{cancel:true});assert.equal(page.change('original'),'javascript');assert.deepEqual(page.navigations,[]);
});
test('In the published copy every file asks for the others with their version',async()=>{
 const {versionUrls}=await import('../tools/version-urls.mjs'),{readdir}=await import('node:fs/promises');
 assert.equal(versionUrls("import {a} from './b.mjs';import('../c.mjs')",'1'),"import {a} from './b.mjs?v=1';import('../c.mjs?v=1')");
 assert.equal(versionUrls('<a href="./src/memory.html">','1'),'<a href="./src/memory.html">');
 // One file asked for with and without its version would run twice, or be an old one.
 const names=['index.html','spectrum.html'];for(const dir of ['src','original','illustrated'])for(const name of await readdir(new URL('../'+dir,import.meta.url)))if(/\.(mjs|html)$/.test(name)&&!['build.mjs','check.mjs'].includes(name))names.push(`${dir}/${name}`);
 for(const name of names){const text=versionUrls(await readFile(new URL('../'+name,import.meta.url),'utf8'),'1');
  for(const [,url] of text.matchAll(/(?:from\s*|import\s*\(?\s*|new URL\(|fetch\(|(?:src|href)=)['"`]([^'"`]+\.(?:mjs|css|json|svg|bin)[^'"`]*)['"`]/g))assert.match(url,/\?v=1$/,`${name}: ${url}`);}
});
