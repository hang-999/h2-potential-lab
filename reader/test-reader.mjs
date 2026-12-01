import assert from 'node:assert/strict';
import fs from 'node:fs';
import {guides,formulaIndex} from './guide.mjs';
import {leadMathML} from '../prep/math-format.mjs';
const json=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
const manifest=json('../prep/course-sources.json'),catalog=json('../fullbook/catalog.json');
const legacy=json('./legacy-anchors.json'),ids=catalog.chapters.filter(c=>c.kind==='lesson').map(c=>c.id);
assert.deepEqual(Object.keys(guides),ids);
assert.deepEqual(formulaIndex.map(c=>c.id),ids);
let equations=0,code=0;
for(const id of ids){
  const g=guides[id], source=manifest[id], cells=json('../fullbook/data/'+id+'.json').cells;
  assert(g.question&&g.thesis&&g.exercise&&g.answer&&g.steps.length>=2&&g.example&&leadMathML[id],id);
  assert(g.prior.every(x=>/^(?:[1-9]|1[012])\.[123]$/.test(x)),id);
  assert(g.sources.every(s=>source.cells[s.cell]),id);
  for(const target of legacy[id]){
    const [cell,n]=target.split('.eq-'),c=cells.find(v=>v.id===cell);
    assert.ok(c?.kind==='markdown'&&Number(n)>0,id+' '+target);
    const display=c.html.zh.match(/<div\b[^>]*\bclass="book-equation"[^>]*>/g)||[];
    assert(display.length>=Number(n),target);
    equations++;
  }
  for(const c of cells){
    if(c.kind==='code'){code++;continue;}
    for(const body of Object.values(c.html)){
      assert(!/<(?:script|iframe|object|embed|merror)\b/i.test(body));
      assert(!/<[^>]*\son\w+\s*=/i.test(body));
      assert.equal((body.match(/<math[\s>]/g)||[]).length,(body.match(/<\/math>/g)||[]).length);
    }
  }
}
assert.equal(code,260);assert.equal(equations,178);
console.log('22 integrated guides, 260 complete code cells, MathML, provenance and all 178 historic equation anchors passed.');
