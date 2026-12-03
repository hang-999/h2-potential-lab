import assert from 'node:assert/strict';
import {legacyDestination,priorDestination} from './quick-links.mjs';
import {quickMatches} from './quick-reader.mjs';
import {quickLessons} from './quick-lessons.mjs';
import map from '../fullbook/course-map.cjs';
const dest=p=>legacyDestination(new URLSearchParams(p));
const ids=new Set(quickLessons.map(x=>x.id));
function known(href){
  const [route,query]=href.split('?');const p=new URLSearchParams(query);
  return route==='#/quickstart'?(!p.has('unit')||ids.has(p.get('unit'))):!!map.getChapter(p.get('chapter'));
}
for(let n=1;n<=12;n++){
  for(const p of [dest({lab:String(n)}),...[1,2,3].map(i=>dest({lesson:n+'.'+i}))])assert(known(p),p);
}
for(let n=1;n<=10;n++)assert(known(dest({unit:String(n).padStart(2,'0')})));
assert.equal(dest({unit:'06',lang:'en'}),'#/prep?chapter=model-soap-gap&lang=en');
assert.equal(dest({q:'P27'}),'#/prep?chapter=model-soap-gap');
assert.equal(priorDestination('10.2'),'#/prep?chapter=03a');
for(const term of ['tanh','中心差分','RMSE','SOAP','message','能量零点'])assert(quickMatches(term).length,term);
for(const {lesson,section} of quickMatches('tanh'))if(section)assert(lesson.sections[Number(section.slice(1))-1]);
for(const l of quickLessons)for(const a of l.links)assert(known(a.href),a.href);
console.log('Verified seven quick units, 48 earlier lesson/lab bookmarks, ten guide bookmarks and full-text concept search.');
