import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {makeSearchIndex,findLectureMatches,cachedResource} from './lecture-search.mjs';
import {guides} from '../reader/guide.mjs';
import directorySummary from './directory-summaries.cjs';
import course from './course-map.cjs';
import {openItems,restoreItems,readVisit,updateVisit} from './lecture-position.mjs';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const catalog=JSON.parse(read('../index.html').match(/id="fb-catalog"[^>]*>([\s\S]+?)<\/script>/)[1]);
assert.equal(catalog.chapters.length,48);
// The contents page must describe every chapter in both languages before any
// chapter script has loaded. Keep the original study questions verbatim.
const ids = course.parts.flatMap(part=>part.ids);
const authored = JSON.parse(read('./directory-summaries.json'));
assert.deepEqual(Object.keys(authored).sort(), ids.filter(id=>!guides[id]).sort());
assert.equal(Object.keys(authored).length,26);
for(const {id,summary} of catalog.chapters) {
  assert.deepEqual(summary,directorySummary(id),id);
  assert.match(summary.zh,/[\u3400-\u9fff]/u,id);
  assert.match(summary.en,/[A-Za-z]/,id);
  assert.doesNotMatch(summary.en,/[\u3400-\u9fff]/u,id);
  if(guides[id])assert.equal(summary.zh,guides[id].question,id);
}
assert.throws(()=>directorySummary('missing-test-chapter',{}),/missing-test-chapter.*zh/);
assert.throws(()=>directorySummary('test-chapter',{'test-chapter':{zh:'说明',en:'  '}}),/test-chapter.*en/);
const raw=JSON.parse(gunzipSync(Buffer.from(read('./assets/search.js').match(/packed="(.+)"/)[1],'base64')));
const index=makeSearchIndex(raw,catalog.chapters);
const matches=(term,filter)=>findLectureMatches(index,term,filter);
for(const query of ['(II.2.2)','（II.2.2）','式 II.2.2','Equation (II.2.2)']){
  assert.deepEqual(matches(query).map(r=>r.cell),['385d737c.eq-1'],query);
}
assert.equal(matches('(II.2.2)','code').length,0);
assert.deepEqual(new Set(matches('II.2.2').map(r=>r.number)),new Set(['ii.2.2']));
assert(matches('球谐').length>24);
assert(matches('Gaussian').length>0);
assert(matches('index_add','code').length>0);
assert.equal(matches('0812677b')[0].cell,'0812677b');
assert.equal(new Set(matches('SchNet').map(r=>r.id+'/'+r.cell)).size,matches('SchNet').length);
let loads=0;
const resource=cachedResource(()=>{if(++loads===1)throw Error('offline');return 'ok';});
await assert.rejects(resource.get(),/offline/);
assert.deepEqual(await Promise.all([resource.get(),resource.get()]),['ok','ok']);
assert.equal(loads,2);resource.clear();await resource.get();assert.equal(loads,3);

const stateByHash=new Map();
globalThis.location={hash:'#/prep?chapter=05b'};
globalThis.history={get state(){return stateByHash.get(location.hash)},replaceState(value){stateByHash.set(location.hash,value)}};
const first=location.hash;
const makeDetail=(cell,open)=>({open,classList:['full-solution'],closest(sel){
  return sel==='[data-cell]'?{dataset:{cell}}:null;
}});
const elements=[makeDetail('c898fafc',true),makeDetail('c898fafc',false),makeDetail('worked',true)];
const surface={querySelectorAll:()=>elements};
const expanded=openItems(surface);assert.equal(expanded.length,2);
updateVisit(first,{open:expanded,position:{id:'c898fafc',offset:124},search:{open:true,q:'Gaussian',filter:'code'}});
location.hash='#/prep?chapter=12a';updateVisit(first,{open:[]});
assert.equal(readVisit(location.hash).open,undefined);
location.hash=first;
elements.forEach(d=>d.open=false);restoreItems(surface,readVisit(first).open);
assert.deepEqual(elements.map(d=>d.open),[true,false,true]);
assert.deepEqual(readVisit(first).position,{id:'c898fafc',offset:124});
assert.equal(readVisit(first).search.filter,'code');
console.log('48 lecture targets, exact and bilingual search, retry, independent history entries and translated solution state checked.');
