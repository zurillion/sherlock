import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {shareAt,savedShare,viewKey} from '../src/split.mjs';
const read=name=>readFile(new URL('../'+name,import.meta.url),'utf8');

test('The bar gives the game the width up to the middle of the gap',()=>{
 const box={left:30,width:1220,gap:22};
 assert.equal(shareAt(30+11,box),0);assert.equal(shareAt(30+11+599,box),.5);assert.equal(shareAt(1250-11,box),1);
 assert.equal(shareAt(-500,box),0);assert.equal(shareAt(5000,box),1);assert.equal(shareAt(10,{left:0,width:0,gap:22}),0);
});
test('Each view of the page keeps its own share, and a bad one is ignored',()=>{
 assert.equal(new Set([[],['illustrated'],['compatibility-mode']].map(c=>viewKey({contains:n=>c.includes(n)}))).size,3);
 assert.equal(savedShare('0.4691'),.4691);for(const text of [null,'','0','1','-2','NaN','wide'])assert.equal(savedShare(text),null);
});
test('The bar stands between the game and the map, and only where they are side by side',async()=>{
 const html=await read('index.html'),css=await read('style.css');
 assert.match(html,/<\/section>\s*<div id="splitter" role="separator"[^>]*>.*<\/div>\s*<section class="atlas/);
 assert.match(css,/#splitter\{display:none;/);assert.match(css,/@media\(min-width:1001px\)\{body:not\(\.compatibility-mode\) #splitter\{display:block\}/);
});
