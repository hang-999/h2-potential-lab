import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import courseReferences from './course-references.cjs';

const read = relative => readFileSync(new URL(relative, import.meta.url), 'utf8');
const json = relative => JSON.parse(read(relative));
const models = json('./model-catalog.json');
const papers = json('./figures/credits.json');
const canonical = new Map(models.map(model => [model.chapter, model]));
assert.equal(canonical.size, 19);
assert.equal(models.filter(model => model.part === 'III').length, 11);
assert.equal(models.filter(model => model.part === 'IV').length, 8);
assert.equal(models.filter(model => model.after).length, 5);
const usedFigures = [];
const crossLinks = [];
const unpack = id => {
  const script = read('./assets/chapter-' + id + '.js');
  const encoded = /dataset\.packed="([A-Za-z0-9+/=]+)"/.exec(script);
  assert.ok(encoded, id);
  return JSON.parse(gunzipSync(Buffer.from(encoded[1], 'base64')));
};
const docs = new Map();
function published(chapter) {
  if (!docs.has(chapter)) docs.set(chapter,unpack(chapter));
  return docs.get(chapter);
}

for (const model of models) {
  const authored = json('./model-lessons/' + model.id + '.json');
  const rendered = published(model.chapter);
  assert.equal(authored.id, model.chapter);
  assert.equal(authored.cells[0].id,model.id);
  const start = rendered.cells.findIndex(cell => cell.id === model.id);
  assert.ok(start >= 0, 'Missing model anchor ' + model.id);
  const ids = authored.cells.map(cell => cell.id);
  assert.ok(ids.length >= 2 && new Set(ids).size === ids.length, model.id);
  const baseline = rendered.cells.filter(c=>!c.studioCell);
  const matching = baseline.slice(start,start+ids.length);
  assert.deepEqual(matching.map(cell=>cell.id),ids,model.id);
  if (model.after) {
    const original = json('./data/' + model.chapter + '.json');
    assert.equal(rendered.cells[start-1]?.id,model.after,model.chapter);
    assert.deepEqual(baseline.filter(cell=>!ids.includes(cell.id)).map(cell=>cell.id),original.cells.map(cell=>cell.id));
  } else {
    assert.equal(start,0);
    assert.deepEqual(baseline.map(cell=>cell.id),ids);
  }
  for (const lang of ['zh','en']) {
    const html = matching.map(cell => cell.html[lang]).join('\n');
    for(const marker of ['<math','<a ']) assert.ok(html.includes(marker),model.id+' '+lang+' '+marker);
    assert.ok(!/<merror\b|data-paper-group=|(?:invariant|equivariant)-models(?:&|")/.test(html),model.id);
    assert.deepEqual([...html.matchAll(/data-paper-figure="([^"]+)"/g)].map(m=>m[1]),model.figure?[model.figure]:[],model.id);
    assert.ok(/href="https:\/\//.test(html), 'Missing external source for '+model.id);
    for (const cell of matching) {
      const links = [...cell.html[lang].matchAll(/href="(#\/prep\?[^"]+)"/g)];
      for(const match of links) crossLinks.push({from:cell.id,url:match[1].replace(/&amp;/g,'&')});
    }
  }
  if(model.figure) usedFigures.push(model.figure);
}
assert.deepEqual(usedFigures.sort(), papers.map(f=>f.id).sort());
// Inspect the generated student presentation separately from the unchanged
// archived HTML. Missing sections must fail even if both languages skip them.
const {readingHtml,references}=courseReferences;
for(const id of ['deeppot','painn']){
  const chapter=published('model-'+id);
  const {outline}=references(chapter,html=>html.replace(/<[^>]+>/g,''));
  const number=id==='deeppot'?'III.4':'IV.1';
  assert.deepEqual(outline.slice(0,3).map(h=>[h.id,h.number]),[
    [id,number],[id+'-geometry',number+'.1'],[id+'-derive-1',number+'.1.1']
  ]);
  for(const suffix of ['worked','derive-1','experiment','check'])
    assert.ok(chapter.cells.some(c=>c.id===id+'-'+suffix),id+' old fragment '+suffix);
}
for(const lang of ['zh','en']){
  const text=id=>published(id).cells.map(c=>readingHtml(id,c,lang)).join('\n');
  for(const id of ['how-to-use','08b','08c','09b','12a','further-reading']){
    assert.doesNotMatch(text(id),/\b(?:10c|12b|13a)\b|Lesson 11\b|第\s*11\s*课/,id+' '+lang);
  }
  for(const id of ['05a','06a','08a'])
    assert.doesNotMatch(text(id),/全课程|course-wide/,id+' '+lang);
  assert.match(text('05a'),/#\/prep\?chapter=ml-3/);
  assert.match(text('12a'),/NVIDIA GPU/);
  const soap=text('model-soap-gap');
  assert.match(soap,/0\.300/);
  assert.match(soap,/0\.200/);
}
for(const link of crossLinks) {
  const query=new URLSearchParams(link.url.split('?')[1]), id=query.get('chapter');
  if (!id) continue;
  const dest=published(id), cell=query.get('cell');
  if(cell) assert.ok(dest.cells.some(c=>c.id===cell),link.from+' → '+link.url);
}

// Independently evaluate the contractions from the original geometry.
const close = (a, b) => assert.ok(Math.abs(a-b) < 2e-12, a+' vs '+b);
const dot = (a,b) => a.reduce((sum, v, i) => sum + v*b[i], 0);
const add = (a,b) => a.map((x,i) => x + b[i]);
for (const [angle, descriptor, squaredNorm] of [[90,1.5,2],[60,1.75,3]]) {
  const t = angle * Math.PI / 180;
  const unit = [[1,0,0],[Math.cos(t), Math.sin(t),0]];
  const rows = unit.map(u => [1,...u]);
  const gramSum = rows.reduce((sum, r) => sum + rows.reduce((s,j) => s+dot(r,j),0),0);
  close(gramSum/4, descriptor);
  const v = add(...unit);
  close(dot(v,v), squaredNorm);
  close(dot(add(...unit.slice().reverse()),v), squaredNorm);
  const rotate = ([x,y,z])=>[-y,x,z];
  assert.deepEqual(add(...unit.map(rotate)),rotate(v));
  close(dot(rotate(v),rotate(v)),squaredNorm);
  close(dot(unit[0],unit[1]), angle===90?0:0.5);
  close(unit.reduce(sum => sum+0.25*2,0),1);
}
const a=[1,2], b=[3,4];
assert.equal(a.reduce((sum,x)=>sum+x*b.reduce((s,y)=>s+y,0),0),21);
console.log('Parts III and IV: 19 bilingual model chapters, inline insertions, cross-links, eight individual paper figures and angular checks passed.');
