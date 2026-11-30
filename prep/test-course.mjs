import assert from 'node:assert/strict';
import fs from 'node:fs';
import {lessons as a, labs as al} from './early.mjs';
import {lessons as b, labs as bl} from './middle.mjs';
import {lessons as c, labs as cl} from './late.mjs';
import {modules, priorLessons, terms, advanced} from './catalog.mjs';
import {slideIndex} from './teacher.mjs';
import {harmonics} from './late-math.mjs';

const json = f => JSON.parse(fs.readFileSync(new URL(f,import.meta.url),'utf8'));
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
assert.equal(slideIndex.length,50);slideIndex.forEach((s,i)=>{assert.equal(s.page,i+1);s.ids.forEach(id=>assert(ids.has(id)));});
assert.equal(advanced.length,6);advanced.flatMap(s=>s.prior).forEach(id=>assert(ids.has(id)));
terms.forEach(t=>assert(ids.has(t[4])));
oracle.directions.forEach((r,i)=>harmonics(r).flat().forEach((x,j)=>assert(Math.abs(x-oracle.Y[i][j])<1e-12)));
console.log('Course catalog, acyclic prerequisites, lesson citations, slide reverse index, 48 activities and e3nn 0.6.0 double-precision fixtures passed.');

