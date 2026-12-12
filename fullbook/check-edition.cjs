// Inspect the final representations in both languages, after section numbering
// and supplemental models are inserted, and before any assets are published.
const {getChapter,parts} = require('./course-map.cjs');
const {readingHtml} = require('./course-references.cjs');
const assert = require('node:assert/strict');

module.exports = function checkEdition(items) {
  const targets = new Map();
  const result = [];
  assert.deepEqual(items.map(x=>x.doc.id).sort(),parts.flatMap(p=>p.ids).sort());
  for(const {doc,meta} of items) {
    const {id,cells} = doc;
    const anchors = new Set(cells.map(c=>c.id));
    assert.equal(anchors.size,cells.length,id+' duplicate cell ID');
    assert.equal(meta.id,id,'catalog ID must match its chapter file');
    assert.equal(meta.outline[0]?.level,1,id+' needs a chapter title');
    assert.equal(meta.outline.filter(h=>h.level===1).length,1,id+' duplicate chapter title');
    for(const [i,h] of meta.outline.entries()) {
      assert(h.level <= (meta.outline[i-1]?.level||0)+1,id+' missing heading level before '+h.id);
      for(const lang of ['zh','en'])assert(h.title[lang]?.trim(),id+' / '+h.id+' missing '+lang+' title');
    }
    const fragments=new Set();
    for(const obj of [...meta.outline,...meta.objects]) {
      assert(!fragments.has(obj.id),id+' duplicate fragment '+obj.id);
      assert(anchors.has(obj.cell)||obj.cell==='guide',id+' unknown cell '+obj.cell);
      fragments.add(obj.id);
    }
    for(const key of fragments)anchors.add(key);
    targets.set(id,anchors);
  }
  for(const {doc,meta} of items) {
    const {id,cells} = doc;
    const number = getChapter(id).number;
    const equations = meta.objects.filter(item=>item.kind==='eq');
    const row = {id,number,units:cells.length,headings:meta.outline.length,eq:equations.length,links:0};
    for (const [i,eq] of equations.entries()) {
      assert.equal(eq.number,(number?number+'.':'')+(i+1),id+' / '+eq.id);
    }
    for(const lang of ['zh','en']) {
      assert(meta.summary[lang]?.trim(),id+' missing '+lang+' summary');
      for(const cell of cells) {
        if(cell.kind==='code')continue;
        const text=readingHtml(id,cell,lang);
        const ref=id+' / '+cell.id+' / '+lang;
        assert(text.trim(),ref+' missing text');
        assert(!/<merror\b/.test(text),ref+' malformed equation');
        for(const [,url] of text.matchAll(/href=["']#\/prep\?([^"']+)["']/g)) {
          const params=new URLSearchParams(url.replaceAll('&amp;','&'));
          if(!params.has('chapter'))continue;
          const chapter = params.get('chapter');
          const anchor = params.get('cell');
          assert(targets.has(chapter),ref+' unknown target '+chapter);
          if(anchor)assert(targets.get(chapter).has(anchor),ref+' unknown anchor '+chapter+' / '+anchor);
          row.links++;
        }
      }
    }
    result.push(row);
  }
  return result;
};
