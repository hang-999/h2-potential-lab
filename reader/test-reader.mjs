import assert from 'node:assert/strict';
import fs from 'node:fs';
import {guides, formulaIndex} from './guide.mjs';

const read=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url),'utf8'));
const {chapters}=read('./book.json'), refs=read('../prep/course-sources.json');
assert.equal(chapters.length,22);
assert.equal(new Set(chapters.map(c=>c.id)).size,22);
assert.deepEqual(new Set(Object.keys(guides)),new Set(chapters.map(c=>c.id)));
assert.equal(new Set(formulaIndex.map(r=>r.id)).size,22);
let sections=0, outputs=0, formulas=0;
for(const [i,b] of chapters.entries()){
  const guide=guides[b.id], ref=refs[b.id];
  assert.equal(ref.filename,b.filename);
  assert(guide.steps.length>=2 && guide.question && guide.example && guide.exercise && guide.answer,b.id);
  assert(guide.prior.every(id=>/^(?:[1-9]|1[012])\.[123]$/.test(id)),b.id);
  assert(guide.sources.length && guide.sources.every(s=>ref.cells[s.cell]),b.id);
  assert(b.sections.length>=3 && new Set(b.sections.map(s=>s.id)).size===b.sections.length,b.id);
  let code=0,output=0,math=0;
  for(const s of b.sections){
    assert(ref.cells[s.cell??s.id] && s.blocks.length,b.id+' '+s.id);
    sections++;
    for(const block of s.blocks){
      assert(ref.cells[block.cell] && block.text.length,block.cell);
      if(block.kind==='html'){
        assert(!/<(?:script|iframe|img|style|object|embed|merror)\b/i.test(block.text),'Unexpected element '+block.cell);
        assert(!/<[^>]*\son\w+\s*=/i.test(block.text));
        const count=(block.text.match(/<math[\s>]/g)||[]).length;
        assert.equal(count,(block.text.match(/<\/math>/g)||[]).length,block.cell);math+=count;
      } else if(block.kind==='code') code++;
      else{assert.equal(block.kind,'output');assert(block.origin,block.cell);if(b.id==='12a')assert(/CUDA/.test(block.origin));output++;}
    }
  }
  assert(code>0 && math>0,b.id+' needs mathematics and implementation');
  if(i<11)assert(output>0,b.id+' needs a checked example output');
  outputs+=output;formulas+=math;
}
console.log('Reader passed:',chapters.length,'chapters,',sections,'sections,',formulas,'typeset formulas,',outputs,'attributed outputs.');

