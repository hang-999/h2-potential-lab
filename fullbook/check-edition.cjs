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
    for(const chapterObject of [...meta.outline,...meta.objects])anchors.add(chapterObject.id);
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
