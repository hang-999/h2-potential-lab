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
const {attachStudio}=require('./studio-build.cjs');
const {parts,getChapter,notebookTitle,legacyParts}=require('./course-map.cjs');
function unpack(id){
  const m=files.get(id+'.js').toString().match(/^document\.currentScript\.dataset\.packed="([A-Za-z0-9+/=]+)";\n$/);
  assert(m,id);return JSON.parse(gunzipSync(Buffer.from(m[1],'base64')));
}
let lessons=0,cells=0,outputs=0,images=0,plots=0,reused=0;
for(const item of catalog.chapters){
  const model=models.find(m=>m.chapter===item.id);
  const modelSource=model && JSON.parse(fs.readFileSync(path.join(root,'fullbook','model-lessons',model.id+'.json')));
  if(model)attachStudio(root,modelSource,model);
  const source=model && !model.after ? modelSource : JSON.parse(fs.readFileSync(path.join(root,'fullbook',item.kind==='supplement'?'supplements':'data',item.id+'.json')));
  const {syntax,...rendered}=unpack('chapter-'+item.id);
  for(const c of rendered.cells.filter(c=>c.kind==='code')) assert.equal(typeof syntax[c.id],'string',item.id+'/'+c.id);
  for(const c of rendered.cells){
    delete c.presentation; // Rendering uses editorial book numbers alongside archival HTML.
    if(c.local)c.local=c.local.map(o=>{
      if(o.reuseUpstream===undefined)return o;
      const {reuseUpstream,...attrs}=o,key=o.kind==='png'?'data':'figure';reused++;
      return {...attrs,[key]:c.upstream[reuseUpstream][key]};
    });
    if(item.kind==='lesson'&&!c.modelAddition)for(const o of c.upstream||[]){outputs++;images+=Number(o.kind==='png');plots+=Number(o.kind==='plotly');}
  }
  const originalCells=rendered.cells.filter(c=>!c.modelAddition);
  assert.deepEqual({...rendered,cells:originalCells},source,'Lossless original cells and both output origins: '+item.id);
  if(model?.after){
    const start=rendered.cells.findIndex(c=>c.id===model.after)+1;
    assert(start>0);
    assert.deepEqual(rendered.cells.slice(start,start+modelSource.cells.length), modelSource.cells.map((c,i)=>({...c,modelAddition:model.id,startsAddition:i===0})));
  }
  assert.equal(new Set(rendered.cells.map(c=>c.id)).size,rendered.cells.length);
  assert(item.outline.every(o=>rendered.cells.some(c=>c.id===o.cell)),item.id);
  for(const kind of ['eq','fig','code']){
    const objs=item.objects.filter(o=>o.kind===kind),number=getChapter(item.id).number;
    assert.equal(new Set(objs.map(o=>o.id)).size,objs.length);
    assert.deepEqual(objs.map(o=>o.number),objs.map((o,i)=>number?number+'.'+(i+1):String(i+1)));
  }
  if(item.kind==='lesson'){lessons++;cells+=originalCells.length;}
}
assert.deepEqual([lessons,catalog.chapters.filter(c=>c.kind!=='supplement').length,cells,outputs,images,plots],[22,29,720,258,46,9]);
const supplements=catalog.chapters.filter(c=>c.kind==='supplement');
assert.equal(supplements.length,19); // five ML foundations and fourteen new model chapters
assert(reused>0);assert.equal(files.size,69);
const search=unpack('search');
const redirected=/molssi-ai(?:\.github\.io|\/e3nn-course)|10\.34974\/bdkq|resources\/molssi-(?:original|zh)/i;
for(const item of catalog.chapters){
  const d=unpack('chapter-'+item.id);
  for(const c of d.cells.filter(c=>c.html))for(const lang of ['zh','en']){
    const visible=c.presentation?.[lang]??c.html[lang];
    for(const a of visible.matchAll(/href="([^"]+)"/g))assert(!redirected.test(a[1]),item.id+'/'+c.id+' '+a[1]);
    assert(!/Open in Colab|molssi-ai\.github\.io|github\.com\/molssi-ai\/e3nn-course/i.test(visible),c.id);
  }
}
assert(!search.some(r=>/molssi-ai\.github\.io|github\.com\/molssi-ai\/e3nn-course/i.test(r.body)));
assert(catalog.downloads.filter(d=>/resources\/molssi-/.test(d.path)).length===2);
assert(fs.readFileSync(path.join(root,'prep','LICENSE-MolSSI.txt'),'utf8').includes('Copyright (c) 2026 MolSSI AI'));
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
for(const [book,part] of [['invariant-models','III'],['equivariant-models','IV']]) {
  assert.equal(canonicalBookParams(new URLSearchParams({chapter:book})).toString(),'section=course-'+part);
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
assert.deepEqual(parts.map(p=>p.key),['guide','0','I','II','III','IV','high-performance','ref']);
assert.deepEqual(['ml-1','ml-5','01a','06b','07c','08a','08b','09b','10a','10b','model-uma','12a'].map(id=>getChapter(id).number),
  ['0.1','0.5','I.1','II.4','III.12','IV.2a','IV.2b','IV.3b','IV.4a','IV.4b','IV.8','V.1']);
assert.equal(notebookTitle('07a','en'),'III.9 · SchNet');
legacyParts.forEach((part,i)=>{
  const destination=canonicalBookParams(new URLSearchParams({section:'part-'+i}));
  if(i===5)assert.equal(destination.get('chapter'),'12a');
  else assert.equal(destination.get('section'),part?'course-'+part:null);
});
for(const old of ['chapter=capstone&section=experiment','chapter=capstone&cell=capstone.eq-1','section=course-V','section=part-6'])
  assert.equal(canonicalBookParams(new URLSearchParams(old)).toString(),'');
assert.equal(canonicalBookParams(new URLSearchParams('section=course-VI')).toString(),'chapter=12a');
assert(!getChapter('capstone')&&!search.some(r=>r.id==='capstone'));
assert(!files.has('chapter-capstone.js'));
assert.equal(catalog.chapters.find(x=>x.id==='05b').objects.find(x=>x.id==='385d737c.eq-1').number,'II.2.2');
assert.equal(catalog.chapters.find(x=>x.id==='12a').objects.find(x=>x.id==='37066920.code-1').number,'V.1.5');
for(const [chapter,id,target,label] of [
  ['02b','22fe28f9','80c3448f.eq-1','(I.4.2)'],['03a','6341ffe4','6312eb67.eq-4','(I.5.8)'],
  ['03b','4fd03995','6312eb67.eq-2','(I.5.6)'],['05b','c898fafc','b5ee1755','II.2.5']]){
  const cell=unpack('chapter-'+chapter).cells.find(c=>c.id===id);
  for(const lang of ['en','zh']){
    assert(cell.presentation[lang].includes('&amp;cell='+target+'\"'));
    assert(cell.presentation[lang].includes(label));
  }
}
for(const id of ['07a','07b','model-cgcnn','model-m3gnet']){
  const derivations=catalog.chapters.find(ch=>ch.id===id).outline.filter(h=>/-derive-\d+$/.test(h.cell));
  assert.equal(derivations.length,4);
  for(const h of derivations)for(const label of Object.values(h.title))assert(!/^\d+[.\s]/.test(label),label);
}
// All rewritten text citations must resolve to the same object's display number.
for(const item of catalog.chapters)for(const c of unpack('chapter-'+item.id).cells){
  for(const html of Object.values(c.presentation||{})){
    for(const m of html.matchAll(/<a class="fb-prose-reference" href="#\/prep\?chapter=([^"&]+)(?:&amp;cell=([^"]+))?">([^<]+)<\/a>/g)){
      const target=catalog.chapters.find(x=>x.id===m[1]);assert(target,m[0]);
      const obj=m[2]?[...target.outline,...target.objects].find(x=>x.id===m[2]):getChapter(m[1]);
      assert(obj && m[3].includes(obj.number),m[0]);
    }
  }
}
for(const [id,cell] of [['03b','8619046a'],['07c','d6c1bd8a'],['08b','99999a42'],['10b','cc7837cd'],['10b','233bd1e5'],['setup','setup-2']]){
  assert(catalog.chapters.find(c=>c.id===id).outline.some(h=>h.id===cell+'.heading-2'));
  assert(search.some(r=>r.id===id&&r.cell===cell+'.heading-2'));
}
for(const [id,ref,kind] of [['07a','III.9.2','eq'],['08a','IV.2a.1','fig'],['model-equiformerv2','IV.6.1','code']]){
  const obj=catalog.chapters.find(c=>c.id===id).objects.find(o=>o.number===ref&&o.kind===kind);
  assert(obj&&search.some(r=>r.id===id&&r.cell===obj.id));
}
console.log('69 lazy assets, 19 numbered model notebooks, course-wide references, six bilingual secondary headings, 720 original cells and 258 original outputs checked.');
