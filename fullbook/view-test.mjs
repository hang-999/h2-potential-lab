import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {createRequire} from 'node:module';
import models from './model-catalog.json' with {type:'json'};
import {canonicalBookParams,modelChapters} from './model-navigation.mjs';
const require=createRequire(import.meta.url),root=fileURLToPath(new URL('../',import.meta.url));
const {files,catalog}=require('./view-build.cjs').createAssets(root);
function unpack(id){
  const m=files.get(id+'.js').toString().match(/^document\.currentScript\.dataset\.packed="([A-Za-z0-9+/=]+)";\n$/);
  assert(m,id);return JSON.parse(gunzipSync(Buffer.from(m[1],'base64')));
}
let lessons=0,cells=0,outputs=0,images=0,plots=0,reused=0;
for(const item of catalog.chapters){
  const model=models.find(m=>m.chapter===item.id);
  const modelSource=model && JSON.parse(fs.readFileSync(path.join(root,'fullbook','model-lessons',model.id+'.json')));
  const source=model && !model.after ? modelSource : JSON.parse(fs.readFileSync(path.join(root,'fullbook',item.kind==='supplement'?'supplements':'data',item.id+'.json')));
  const rendered=unpack('chapter-'+item.id);
  for(const c of rendered.cells){
    if(c.local)c.local=c.local.map(o=>{
      if(o.reuseUpstream===undefined)return o;
      const {reuseUpstream,...attrs}=o,key=o.kind==='png'?'data':'figure';reused++;
      return {...attrs,[key]:c.upstream[reuseUpstream][key]};
    });
    for(const o of c.upstream||[]){outputs++;images+=Number(o.kind==='png');plots+=Number(o.kind==='plotly');}
  }
  const originalCells=rendered.cells.filter(c=>!c.modelAddition);
  assert.deepEqual({...rendered,cells:originalCells},source,'Lossless original cells and both output origins: '+item.id);
  if(model?.after){
    const start=rendered.cells.findIndex(c=>c.id===model.after)+1;
    assert(start>0);
    assert.deepEqual(rendered.cells.slice(start,start+modelSource.cells.length), modelSource.cells.map((c,i)=>({...c,modelAddition:model.id,startsAddition:i===0})));
  }
  assert.equal(new Set(rendered.cells.map(c=>c.id)).size,rendered.cells.length);
  assert(item.outline.every(o=>rendered.cells.some(c=>c.id===o.id||c.html?.zh.includes('id="'+o.id+'"'))));
  if(item.kind==='lesson'){lessons++;cells+=originalCells.length;}
}
assert.deepEqual([lessons,catalog.chapters.filter(c=>c.kind!=='supplement').length,cells,outputs,images,plots],[22,29,720,258,46,9]);
const supplements=catalog.chapters.filter(c=>c.kind==='supplement');
assert.equal(supplements.length,19); // five ML foundations and fourteen new model chapters
assert(reused>0);assert.equal(files.size,50);
const search=unpack('search');
for(const [id,q] of [['06b','loss.backward('],['08c','torch.save'],['02b','0812677b']]){
  assert(search.some(r=>r.id===id&&(r.cell===q||r.body.includes(q))),id);
}
for (const doc of supplements) assert(search.some(r=>r.id===doc.id&&r.title&&r.titleEn&&r.body));
const inOrder=['III','IV'].flatMap(part=>modelChapters(part));
assert.equal(new Set(inOrder).size,inOrder.length);
assert.deepEqual(inOrder.filter(id=>models.some(m=>m.chapter===id)),models.map(m=>m.chapter));
for(const pair of [['08a','08b'],['08b','08c'],['09a','09b'],['10a','10b']]) assert.equal(inOrder[inOrder.indexOf(pair[0])+1],pair[1]);
for(const model of models) {
  const oldBook=model.part==='III'?'invariant-models':'equivariant-models';
  for(const key of [model.id,model.id+'.eq-1']){
    const moved=canonicalBookParams(new URLSearchParams({chapter:oldBook,cell:key}));
    assert.deepEqual([moved.get('chapter'),moved.get('cell')],[model.chapter,key]);
  }
  const first=unpack('chapter-'+model.chapter).cells.find(cell=>cell.id===model.id);
  assert.ok(first.html.en.includes('book-equation'),model.id+' old equation bookmark');
  assert.ok(search.some(row=>row.id===model.chapter&&row.cell===model.id));
}
for(const [book,part] of [['invariant-models','3'],['equivariant-models','4']]) {
  assert.equal(canonicalBookParams(new URLSearchParams({chapter:book})).toString(),'section=part-'+part);
  assert.ok(!files.has('chapter-'+book+'.js'));
}
for(const [old,target] of [['group-fixed','acsf-bpnn'],['group-local','deeppot'],['group-graph','cgcnn'],['group-typed','painn'],['group-product','mace'],['group-universal','escn']]){
  const model=models.find(m=>m.id===target);
  const moved=canonicalBookParams(new URLSearchParams({chapter:model.part==='III'?'invariant-models':'equivariant-models',cell:old}));
  assert.equal(moved.get('chapter'),model.chapter);assert.equal(moved.get('cell'),target);
}
for(const figure of JSON.parse(fs.readFileSync(path.join(root,'fullbook/figures/credits.json')))){
  const model=models.find(m=>m.figure===figure.id);
  assert.ok(search.some(row=>row.id===model.chapter&&row.body.includes(figure.title)),figure.id);
}
assert.deepEqual(files.get('plotly.js'),fs.readFileSync(require.resolve('plotly.js-gl3d-dist-min')));
for(const d of catalog.downloads)assert.equal(d.bytes,fs.statSync(path.join(root,d.path)).size);
console.log('50 lazy assets: 19 models in III/IV, old chapter/figure bookmarks, complete search, 720 original lesson cells and 258 saved outputs.');
