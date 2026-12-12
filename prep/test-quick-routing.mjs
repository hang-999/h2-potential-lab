import assert from 'node:assert/strict';
import {legacyDestination,priorDestination} from './quick-links.mjs';
import {quickMatches} from './quick-reader.mjs';
import {quickLessons} from './quick-lessons.mjs';
import {stageFigure} from './quick-figures.mjs';
import map from '../fullbook/course-map.cjs';
import {readFileSync} from 'node:fs';
import {indexTerms,searchTerms} from './resource-index.mjs';
import {makeGlossary} from './glossary.mjs';
import {terms} from './catalog.mjs';
import {lessons as early} from './early.mjs';
import {lessons as middle} from './middle.mjs';
import {lessons as late} from './late.mjs';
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
const glossary=makeGlossary([...early,...middle,...late],terms).entries;
const translations=JSON.parse(readFileSync(new URL('./glossary-en.json',import.meta.url),'utf8'));
const entries=indexTerms(glossary,translations);
for(const [zh,en] of glossary){
  const matches=entries.filter(e=>e.names.has(zh)&&e.names.has(en));
  assert.equal(matches.length,1,zh+' / '+en);
  assert(known(matches[0].href)||/^#\/prep\?view=resources&topic=(?:svd|hessian|angular)$/.test(matches[0].href),zh);
}
for(const [q,expected] of [
  ['RMSE','#/quickstart?unit=validation&section=s2'],
  ['Hessian','#/prep?view=resources&topic=hessian'],
  ['periodic image','#/prep?chapter=ml-3&cell=ml-3-periodic'],
  ['周期镜像','#/prep?chapter=ml-3&cell=ml-3-periodic']
])assert.equal(searchTerms(entries,q)[0]?.href,expected,q);
assert.equal(searchTerms(entries,'RMSE').length,1);
assert.equal(searchTerms(entries,'slice').filter(e=>e.en==='slice').length,2);
for(let group=0;group<3;group++){
 const figures=['zh','en'].map(lang=>stageFigure(group,lang));
 for(const figure of figures){
  assert.match(figure,/<svg role="img" aria-label="[^"]+"/);
  assert.match(figure,/<figcaption>[^<>]+<\/figcaption>/);
  assert.doesNotMatch(figure,/NaN|undefined|Infinity/);
 }
 const shape=figure=>figure.match(/<(?:polyline|circle|line|path|rect) [^>]+>/g);
 assert.deepEqual(shape(figures[0]),shape(figures[1]));
}
console.log('Verified bilingual geometry and captions for all three reading stages.');
console.log('Verified seven quick units, 48 earlier lesson/lab bookmarks, ten guide bookmarks and full-text concept search.');
