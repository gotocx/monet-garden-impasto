import {readFile,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';
const here=path.dirname(fileURLToPath(import.meta.url));
const output=path.resolve(process.argv[2]||'index.html'),modules=[];
const visited=new Set();
const imports=/(\bfrom\s*|\bimport\s*)(['"])([^'"]+)\2/g;
async function visit(id){
 if(visited.has(id))return;visited.add(id);
 const source=await readFile(path.join(here,id),'utf8'),deps={};
 if(id!=='vendor/engine.js')for(const [, , ,name] of source.matchAll(imports)){
  const dep=name==='three'?'vendor/engine.js':path.posix.normalize(path.posix.join(path.posix.dirname(id),name));
  if(!dep.startsWith('garden/')&&dep!=='vendor/engine.js')throw Error('Unknown module '+dep);
  deps[name]=dep;await visit(dep);
 }
 modules.push([id,source,deps]);
}
await visit('garden/viewer.js');
const css=await readFile(path.join(here,'garden/viewer.css'),'utf8');
const credits=await Promise.all(['LICENSE-garden.txt','LICENSE-three.txt'].map(f=>readFile(path.join(here,'vendor',f),'utf8')));
const payload=gzipSync(JSON.stringify(modules),{level:9}).toString('base64');
const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#758c80"><title>莫奈 · 风过花园｜立体笔触版</title><style>*{box-sizing:border-box}html,body,#view{width:100%;height:100%;margin:0;overflow:hidden}#view{position:fixed;inset:0;background:#718d83}#view canvas{width:100%;height:100%;display:block;touch-action:none}#loading{position:absolute;inset:0;display:grid;place-content:center;font:17px Georgia,serif;color:ivory;pointer-events:none} ${css}</style></head><body><main id="view"></main><nav id="tools" aria-label="花园菜单"></nav><div id="loading" role="status">风过花园</div><!--${credits.join('\n')}--><script type="application/octet-stream" id="gardenCode">${payload}</script><script type="module">
try{const block=document.querySelector('#gardenCode'),data=Uint8Array.from(atob(block.textContent),c=>c.charCodeAt(0));block.remove();
const modules=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).json(),urls={};for(const [id,s,deps] of modules){const code=id==='vendor/engine.js'?s:s.replace(${imports},(m,k,q,spec)=>k+q+urls[deps[spec]]+q);urls[id]=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));}await import(urls['garden/viewer.js']);}
catch(e){document.querySelector('#loading').textContent='花园打开失败 · '+e.message;console.error(e);}</script></body></html>`;
await mkdir(path.dirname(output),{recursive:true});await writeFile(output,html);console.log(output+' · '+Buffer.byteLength(html)+' bytes');
