// Keep the game at the site root and publish tracked project sources under archivio/.
import {cp,mkdir,readFile,writeFile,rm,readdir,access,lstat} from 'node:fs/promises';
import {dirname,resolve,join,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createHash} from 'node:crypto';
import {versionUrls} from './version-urls.mjs';
const app=resolve(dirname(fileURLToPath(import.meta.url)),'..'),repo=resolve(app,'..'),output=join(repo,'_site');
await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
for(const name of ['index.html','spectrum.html','style.css','src','data','images','original','illustrated'])await cp(join(app,name),join(output,name),{recursive:true,filter:path=>basename(path)!=='.DS_Store'});
await writeFile(join(output,'.nojekyll'),'');
const data=JSON.parse(await readFile(join(output,'data/game.json'),'utf8'));
const picturePaths=[...Object.values(data.pictures||{}),...Object.values(data.spectrum?.pictures||{}),...Object.values(data.spectrum?.pixels||{})].filter(v=>typeof v==='string');
for(const path of picturePaths){if(path.startsWith('data:image/'))continue;assert(!path.startsWith('/')&&!path.includes('..'),'Picture must use a project-relative URL');await access(join(output,path));}
// Use Git's allowlist, never a recursive copy of the working directory: ignored
// caches, local credentials and the output directory must not enter the archive.
const {stdout}=await promisify(execFile)('git',['ls-files','-z'],{cwd:repo,maxBuffer:16*1024*1024});
// The illustrated pictures are heavy and are already in the site: the archive lists
// them in its manifest, with the address they have there, and holds no second copy.
const pictures='sherlock-js/illustrated/images/',inSite=path=>path.startsWith(pictures);
const archive=join(output,'archivio'),entries=[];
await mkdir(archive,{recursive:true});
for(const path of stdout.split('\0').filter(Boolean).sort()){
 if(path==='.gitignore'||path.startsWith('.github/'))continue;
 assert(!path.startsWith('/')&&!path.split('/').includes('..'),'Archive path must remain inside the repository');
 const source=join(repo,path),destination=join(archive,path),stat=await lstat(source);
 assert(stat.isFile(),`Archive requires regular tracked files: ${path}`);
 const shared=inSite(path)?path.slice('sherlock-js/'.length):null,published=shared?join(output,shared):destination;
 if(!shared){await mkdir(dirname(destination),{recursive:true});await cp(source,destination);}
 const body=await readFile(published);if(shared)assert(body.equals(await readFile(source)),`The site must hold the tracked picture: ${path}`);
 entries.push({path,url:(shared?'../':'')+(shared??path).split('/').map(encodeURIComponent).join('/'),bytes:body.length,sha256:createHash('sha256').update(body).digest('hex')});
}
await writeFile(join(archive,'manifest.json'),JSON.stringify({format:1,files:entries},null,2)+'\n');
let files=0,bytes=0;
async function inspect(dir,validateImports=true){for(const entry of await readdir(dir,{withFileTypes:true})){const path=join(dir,entry.name);assert(!entry.isSymbolicLink(),'Pages cannot contain symlinks');if(entry.isDirectory())await inspect(path,validateImports&&path!==archive);else{const stat=await lstat(path);files++;bytes+=stat.size;if(validateImports&&entry.name.endsWith('.mjs')){const text=await readFile(path,'utf8');for(const match of text.matchAll(/(?:from\s*|import\s*)['"](\.[^'"]+)['"]/g))await access(resolve(dirname(path),match[1]));}}}}
await inspect(output);
for(const path of ['src/memory.html','src/memory-map-data.json','src/app.mjs','spectrum.html','illustrated/index.html','illustrated/play.mjs','illustrated/page.mjs','illustrated/page.css','illustrated/picture.mjs','illustrated/picture.css','illustrated/stage.mjs','illustrated/gallery.html','illustrated/characters.html','illustrated/images/characters.json','illustrated/model-3d.html','illustrated/leatherhead-3d.html','illustrated/portman-3d.html','illustrated/area/areas.mjs','illustrated/area/portman.mjs','illustrated/area/portman-solids.mjs','illustrated/area/plans.mjs','illustrated/area/leatherhead.mjs','illustrated/area/solids.mjs','illustrated/area/viewer.mjs','illustrated/area/cast.mjs','illustrated/area/live.mjs','illustrated/area/notes.mjs','illustrated/images/scenes.json','original/spectrum.mjs','original/spectrum-page.mjs','original/tape.mjs','original/zx-spectrum-48k.svg','original/page.mjs','original/session.mjs','original/bridge.mjs','original/z80.mjs','original/game-entry.bin','original/game-entry.json'])await access(join(output,path));
// Last, tie the files of the site to each other; the archive keeps its own as they are.
const site=[];
async function collect(dir){for(const entry of await readdir(dir,{withFileTypes:true})){const path=join(dir,entry.name);if(entry.isDirectory()){if(path!==archive)await collect(path);}else site.push(path);}}
await collect(output);site.sort();
const all=createHash('sha256');for(const path of site)all.update(path.slice(output.length)).update(await readFile(path));
const version=all.digest('hex').slice(0,10);
for(const path of site)if(/\.(?:mjs|html)$/.test(path)){const text=await readFile(path,'utf8'),tied=versionUrls(text,version);if(tied!==text)await writeFile(path,tied);}
await assert.rejects(access(join(archive,pictures)));
for(const name of ['test','results','tools','.git','SHERLOCK.TAP'])await assert.rejects(access(join(output,name)));
console.log(`Pages package: ${files} files, ${bytes} bytes → ${output}; archive: ${entries.length} tracked project files, ${entries.filter(e=>inSite(e.path)).length} of them pictures of the site; version ${version}`);
