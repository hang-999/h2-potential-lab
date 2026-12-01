import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),root=fileURLToPath(new URL('../',import.meta.url));
const {files,catalog}=require('./view-build.cjs').createAssets(root);
function unpack(id){
  const m=files.get(id+'.js').toString().match(/^document\.currentScript\.dataset\.packed="([A-Za-z0-9+/=]+)";\n$/);
  assert(m,id);return JSON.parse(gunzipSync(Buffer.from(m[1],'base64')));
}
let lessons=0,cells=0,outputs=0,images=0,plots=0,reused=0;
for(const item of catalog.chapters){
  const source=JSON.parse(fs.readFileSync(path.join(root,'fullbook',item.kind==='supplement'?'supplements':'data',item.id+'.json')));
  const rendered=unpack('chapter-'+item.id);
  for(const c of rendered.cells){
    if(c.local)c.local=c.local.map(o=>{
      if(o.reuseUpstream===undefined)return o;
      const {reuseUpstream,...attrs}=o,key=o.kind==='png'?'data':'figure';reused++;
      return {...attrs,[key]:c.upstream[reuseUpstream][key]};
    });
    for(const o of c.upstream||[]){outputs++;images+=Number(o.kind==='png');plots+=Number(o.kind==='plotly');}
  }
  assert.deepEqual(rendered,source,'Lossless representation of both output origins: '+item.id);
  assert.equal(new Set(rendered.cells.map(c=>c.id)).size,rendered.cells.length);
  assert(item.outline.every(o=>rendered.cells.some(c=>c.id===o.id||c.html?.zh.includes('id="'+o.id+'"'))));
  if(item.kind==='lesson'){lessons++;cells+=rendered.cells.length;}
}
assert.deepEqual([lessons,catalog.chapters.filter(c=>c.kind!=='supplement').length,cells,outputs,images,plots],[22,29,720,258,46,9]);
const supplements=catalog.chapters.filter(c=>c.kind==='supplement');
assert.equal(supplements.length,7);
assert(reused>0);assert.equal(files.size,38);
const search=unpack('search');
for(const [id,q] of [['06b','loss.backward('],['08c','torch.save'],['02b','0812677b']]){
  assert(search.some(r=>r.id===id&&(r.cell===q||r.body.includes(q))),id);
}
for (const doc of supplements) assert(search.some(r=>r.id===doc.id&&r.title&&r.titleEn&&r.body));
assert.deepEqual(files.get('plotly.js'),fs.readFileSync(require.resolve('plotly.js-gl3d-dist-min')));
for(const d of catalog.downloads)assert.equal(d.bytes,fs.statSync(path.join(root,d.path)).size);
console.log('38 lazy assets verified; 29 original documents, 7 bilingual supplements, complete search and Plotly; 720 original lesson cells and 258 original outputs.');
