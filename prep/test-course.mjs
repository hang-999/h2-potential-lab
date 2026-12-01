import assert from 'node:assert/strict';
import fs from 'node:fs';
import {lessons as a, labs as al} from './early.mjs';
import {lessons as b, labs as bl} from './middle.mjs';
import {lessons as c, labs as cl} from './late.mjs';
import {modules, priorLessons, terms, advanced} from './catalog.mjs';
import {harmonics} from './late-math.mjs';

const json = f => JSON.parse(fs.readFileSync(new URL(f,import.meta.url),'utf8'));
const notebookAssets=JSON.parse((await import('./build-assets.cjs')).default());
const refs=json('./course-sources.json'), oracle=json('./reference-e3nn.json');
const lessons=[...a,...b,...c], ids=new Set(lessons.map(l=>l.id));
const labs=[...al,...bl,...cl], expected=modules.flatMap(m=>[1,2,3].map(k=>m.id+'.'+k));
assert.deepEqual(lessons.map(l=>l.id),expected);
assert.equal(ids.size,36); assert.equal(modules.length,12);
assert.deepEqual(labs.map(l=>Number(l.module)),modules.map(m=>m.id));
const visited=new Set();
function visit(id,parents=new Set()) {
  assert(ids.has(id),id); assert(!parents.has(id),'cyclic prerequisite '+id);
  if(visited.has(id))return;
  const next=new Set(parents).add(id);
  for(const p of priorLessons(id))visit(p,next);
  visited.add(id);
}
for(const l of lessons) {
  visit(l.id);
  assert(l.derivation.length>=2 && l.worked.length>=2 && l.goal && l.terms.length,l.id);
  assert(l.quiz.options.length>=2 && l.quiz.options.length===l.quiz.feedback.length && l.quiz.options[l.quiz.answer]);
  for(const s of l.sources??[]) assert(refs[s.book]?.cells[s.cell],l.id+' invalid reference '+s.book+'/'+s.cell);
}
for(const a of [...lessons,...labs].map(s=>s.activity)) {
 const result=a.run(Object.fromEntries(a.controls.map(c=>[c.key,c.value])));
 assert(result.metrics.length && result.svg.includes('<svg') && result.explanation);
 assert(!/\b(?:undefined|NaN|Infinity)\b/.test(JSON.stringify(result)));
}
assert.equal(Object.keys(refs).length,22);
assert.equal(Object.keys(notebookAssets.notebooks).length,6);
assert.deepEqual(Object.keys(notebookAssets).sort(),['license','notebooks']);
assert.equal(advanced.length,6);advanced.flatMap(s=>s.prior).forEach(id=>assert(ids.has(id)));
terms.forEach(t=>assert(ids.has(t[4])));
oracle.directions.forEach((r,i)=>harmonics(r).flat().forEach((x,j)=>assert(Math.abs(x-oracle.Y[i][j])<1e-12)));
console.log('Course catalog, acyclic prerequisites, lesson citations, six student notebooks, 48 activities and e3nn 0.6.0 double-precision fixtures passed.');


import {makeGlossary,termName} from './glossary.mjs';
import {deeper,components} from './lesson-depth.mjs';
const glossary=makeGlossary(lessons,terms);
const courseTerms=lessons.flatMap(l=>l.terms);
assert.equal(courseTerms.length,160);
for(const raw of courseTerms){
 const entry=glossary.keys.get(raw);
 assert(entry&&entry[0]===termName(raw)[0]&&entry[3].length>7,raw);
}
assert.equal(Object.keys(deeper).length,36);
assert.equal(components.length,9);
const product=await import('./late-math.mjs'),u=[2,-1,3],v=[-3,4,1],ix={x:0,y:1,z:2};
const rows=components.map(([,expression])=>{
  // Each row is a signed sum of Pij divided by a square root. Evaluate exactly this restricted notation.
  const parts=expression.match(/^\((.+)\)\/√([236])$/);assert(parts,expression);
  const terms=parts[1].replaceAll(' ','').match(/[+−]?\d*P[xyz]{2}/g);
  return terms.reduce((sum,term)=>{const [,sign,n,x,y]=term.match(/^([+−]?)(\d*)P([xyz])([xyz])$/);
    return sum+(sign==='−'?-1:1)*Number(n||1)*u[ix[x]]*v[ix[y]];},0)/Math.sqrt(Number(parts[2]));
});
rows.forEach((value,i)=>assert(Math.abs(value-product.decompose(u,v).coupled[i])<1e-12));

const sh=lessons.find(l=>l.id==='9.2').activity;
assert.equal(sh.controls.find(c=>c.key==='basis').value,'e3nn 实基 · component');
for(const id of ['11.2','12.2']){
 const a=lessons.find(l=>l.id===id).activity, init=Object.fromEntries(a.controls.map(c=>[c.key,c.value]));
 for(const c of a.controls){
  const other=c.options?c.options.find(v=>v!==c.value):(c.value===c.max?c.min:c.max);
  assert.notEqual(a.run(init).svg,a.run({...init,[c.key]:other}).svg,id+' '+c.key);
 }
}
for(const l of labs.filter(l=>l.module>=6)) assert(!lessons.some(x=>x.activity.run===l.activity.run));
console.log('Verified 160 glossary links, 36 derivations, 9 CG formulas, variable-sensitive figures and 7 independent capstones.');

const shDefaults=Object.fromEntries(sh.controls.map(c=>[c.key,c.value]));
assert.deepEqual(shDefaults,{az:0,el:0,basis:'e3nn 实基 · component'});
const shMetrics=Object.fromEntries(sh.run(shDefaults).metrics);
assert.equal(shMetrics['Y¹'],'(1.732, 0.000, 0.000)');
assert.equal(shMetrics['Y²'],'(0.000, 0.000, -1.118, 0.000, -1.936)');
for(const l of lessons){
 assert.equal(l.quiz.options.length,3,l.id);
 assert.equal(new Set(l.quiz.feedback).size,3,l.id);
 for(const feedback of l.quiz.feedback)assert(feedback.length>=7,l.id);
}

// file:// cannot rely on the same-origin download attribute as HTTPS.
// Exercise the shipped click handler with browser primitives and the real notebooks.
const {runInNewContext}=await import('node:vm');
const ui=fs.readFileSync(new URL('./interface.mjs',import.meta.url),'utf8');
assert.match(ui,/href="prep\/notebooks\/[^"]+\.ipynb" download/);
assert.match(ui,/body\.onclick=downloadOfflineNotebook/);
const handler=ui.match(/function downloadOfflineNotebook\(event\) \{[\s\S]*?\n\}/)?.[0];
assert.ok(handler);
const filenames=Object.keys(notebookAssets.notebooks).sort();
for(const protocol of ['https:','file:']){
 for(const [index,name] of filenames.entries()){
  const calls=[];
  let savedBlob;
  const anchor={href:'',download:'',click(){calls.push('save');},remove(){}};
  const context={location:{protocol},notebookFiles:filenames.map(n=>n.slice(0,-6)),
   assets:()=>notebookAssets,Blob,URL:{createObjectURL(b){calls.push('blob');savedBlob=b;return 'blob:test';},revokeObjectURL(){}},
   document:{createElement(){return anchor;},body:{append(){}}},setTimeout(){}};
  const click=runInNewContext('('+handler+')',context);
  click({target:{closest:()=>({dataset:{notebook:index}})},preventDefault(){calls.push('prevent');}});
  if(protocol==='https:'){assert.deepEqual(calls,[]);continue;}
  assert.deepEqual(calls,['prevent','blob','save']);
  assert.equal(anchor.download,name);assert.equal(anchor.href,'blob:test');
  assert.equal(savedBlob.type,'application/octet-stream');
  assert.equal(await savedBlob.text(),fs.readFileSync(new URL('./notebooks/'+name,import.meta.url),'utf8'));
 }
}
console.log('Six native HTTPS links and six file:// Blob downloads preserve the local page and exact notebook bytes.');
