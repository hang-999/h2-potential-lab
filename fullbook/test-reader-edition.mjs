// Run after the site build. Parse only the delivered index and packed chapters.
// This covers supplements and inline examples that are absent from fullbook/data/.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import course from './course-map.cjs';
import checkEdition from './check-edition.cjs';
import references from './course-references.cjs';
import {sourcePanel,formatProseCode,formatOutput} from './code-panel.mjs';
import {renderPaperFigure} from './figure-cards.mjs';

const read = name => readFileSync(new URL(name,import.meta.url),'utf8');
const index = read('../index.html');
const catalog = JSON.parse(index.match(/id="fb-catalog"[^>]*>([\s\S]+?)<\/script>/)[1]);
const items = catalog.chapters.map(meta => {
  const data = read('./assets/chapter-'+meta.id+'.js');
  const packed = data.match(/packed="([^"]+)"/)[1];
  return {meta,doc:JSON.parse(gunzipSync(Buffer.from(packed,'base64')))};
});
const courses = checkEdition(items);
assert.equal(courses.length,48);
assert.equal(new Set(course.parts.flatMap(p=>p.ids)).size,48);
const text = html => html.replace(/<\/?span\b[^>]*>/g,'')
  .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"')
  .replaceAll('&#39;',"'").replaceAll('&amp;','&');

const stats = {};
for (const lang of ['zh','en']){
  const totals = stats[lang] = {titles:0,math:0,diagrams:0,papers:0,models:0,code:0,outputs:0};
  const figures = new Set();
  for (const {doc,meta} of items){
    for (const cell of doc.cells){
      const id = doc.id+'/'+cell.id+'/'+lang;
      if(cell.kind==='code'){
        const source = sourcePanel(cell.id,'Python',cell.source.split('\n').length,doc.syntax[cell.id],lang);
        assert.equal(text(source.match(/<code>([\s\S]*?)<\/code>/)[1]),cell.source,id+' copy');
        assert(source.includes('data-code-lines')&&source.includes('data-full-copy'),id+' missing tools');
        totals.code++;
        for (const output of cell.upstream||[]) {
          if(output.kind==='png')assert.equal(Buffer.from(output.data,'base64').toString('hex',0,8),'89504e470d0a1a0a',id);
          else if(output.kind==='plotly')assert(output.figure.data.length,id);
          else assert.equal(text(formatOutput(output.text)),output.text,id+' output');
          totals.outputs++;
        }
        continue;
      }
      const before = references.readingHtml(doc.id,cell,lang);
      const html = formatProseCode(before,cell.id,doc.syntax[cell.id]?.[lang],lang);
      const headings = Array.from(html.matchAll(/<h([1-4])\b/g),m=>Number(m[1]));
      assert.deepEqual(headings,meta.outline.filter(h=>h.cell===cell.id).map(h=>h.level),id+' outline');
      totals.titles+=headings.length;
      const equations=(html.match(/\bbook-equation\b/g)||[]).length;
      assert.equal(equations,meta.objects.filter(o=>o.cell===cell.id&&o.kind==='eq').length,id+' equation anchors');
      totals.math+=equations;
      totals.models+=(html.match(/data-model-studio=/g)||[]).length;
      for(const [,figure] of html.matchAll(/<figure[^>]*class="primer-diagram"[^>]*>([\s\S]*?)<\/figure>/g)){
        assert.match(figure,/<svg\b[\s\S]+?<figcaption>.+<\/figcaption>/s,id+' primer diagram');
        totals.diagrams++;
      }
      for(const [,key] of html.matchAll(/data-paper-figure="([^"]+)"/g)){
        const figure=renderPaperFigure(key,lang);
        assert.match(figure,/fb-paper-heading/,id+' paper heading');
        assert.match(figure,/fb-paper-cite/,id+' citation');
        assert.match(figure,/fb-paper-zoom/,id+' zoom');
        figures.add(key);
        totals.papers++;
      }
    }
  }
  assert.equal(totals.diagrams,5);
  assert.equal(totals.papers,8);
  assert.equal(figures.size,8);
  assert.equal(totals.models,19);
  assert(totals.code>=260 && totals.outputs>=258);
}
assert.deepEqual(stats.zh,stats.en);
console.log('48 packed chapters verified in both languages. Each language:',stats.zh);
console.log('Including guide formulas:',courses.reduce((n,c)=>n+c.eq,0),'equations.',courses.reduce((n,c)=>n+c.links,0),'bilingual references.');
