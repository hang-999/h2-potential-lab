import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {formulaIndex, guides} from './guide.mjs';
import {guideEn} from './guide-en.mjs';
import {examplePreview} from './examples.mjs';

assert.deepEqual(Object.keys(guideEn),Object.keys(guides));
for(const [id,note] of Object.entries(guideEn)){
  assert(note.steps.length>=3,id);
  for(const prose of [note.title,note.thesis,...note.steps,note.example,note.exercise,note.answer]){
    assert(prose.trim().length>=14,id);
    assert.doesNotMatch(prose,/\p{Script=Han}/u,id);
  }
}
for(const [id,variants] of Object.entries({'02b':[{}, {unit:'原始边向量'}],'03a':[{}, {op:'反演',left:'换基 Q'}],'06a':[{}, {cut:.85}]})){
  for(const values of variants){
    const en=examplePreview(id,'en',values),zh=examplePreview(id,'zh',values);
    assert.doesNotMatch(en,/\p{Script=Han}/u,id);
    assert.match(zh,/\p{Script=Han}/u,id);
    assert(en.includes('role="img"')&&en.includes('<dd>'),id);
  }
}

const json = path => JSON.parse(readFileSync(path, 'utf8'));
const manifest = json(new URL('../prep/course-sources.json', import.meta.url));
assert.deepEqual(Object.keys(guides), Object.keys(manifest));
assert.deepEqual(formulaIndex.map(x => x.id), Object.keys(guides));

let links = 0;
for (const [id, guide] of Object.entries(guides)) {
  const anchors = [...new Set([
    ...guide.sources.map(item => item.cell),
    ...(guide.keySections ?? []),
    ...Object.keys(guide.notesByCell ?? {})
  ])];
  assert(guide.sources.length >= 3, id);
  assert(guide.steps.length >= 3, id);
  for (const cell of anchors) assert(Object.hasOwn(manifest[id].cells, cell), id + ' ' + cell);
  links += anchors.length;
  // Optional direct check against both licensed originals supplied by the user.
  const directory = process.argv[2];
  if (directory) {
    for (const lang of ['en','zh-CN']) {
      const notebook = json(join(directory, lang, 'notebooks', manifest[id].filename));
      const rawIDs = new Set(notebook.cells.map(item => item.id));
      for (const cell of anchors) assert(rawIDs.has(cell), lang + ' ' + id + ' ' + cell);
    }
  }
}

const near = (a, b) => assert(Math.abs(a - b) < 1e-10, [a, b].join(' ≠ '));
const u = [0, .6, .8];
const l1 = u.map(t => Math.sqrt(3) * t);
near(l1.reduce((sum, t) => sum + t*t, 0), 3);
const [x,y,z] = u;
const l2 = [Math.sqrt(15)*x*z, Math.sqrt(15)*x*y,
  Math.sqrt(5)*(y*y - (x*x+z*z)/2), Math.sqrt(15)*y*z, Math.sqrt(15)*(z*z-x*x)/2];
near(l2.reduce((sum, t) => sum + t*t, 0), 5);
assert.deepEqual(l2.map(t => Number(t.toFixed(3))), [0,0,.089,1.859,1.239]);
near(l2.reduce((sum, t) => sum+(4*t)**2, 0), 80);
near((.5**2)*2 + (.5**2)*2, 1); // eₓ ⊗ eᵧ, antisymmetric and STF parts
const epsilon = 1e-5;
const cutoffEnergy = r => r < 4 ? 1 + Math.cos(Math.PI*r/4) : 0;
near(-(cutoffEnergy(2+epsilon)-cutoffEnergy(2-epsilon))/(2*epsilon), Math.PI/4);
near((2 - 1)/Math.sqrt(4), .5);
near(2*(-4 + 3)*(-4), 8); // ∂θ (−2θx + 3)² at x=2, θ=1

// Actual unsorted irreps printed by 09a b79c3ec3: 4 copies of every block.
const levels = [0,1,2,1,0,2,1,2,1,0,2];
let offset = 0;
const slices = [];
for (const l of levels) {
  const next = offset + 4*(2*l+1);
  if (l === 0) slices.push([offset, next]);
  offset = next;
}
assert.deepEqual(slices, [[0,4],[48,52],[116,120]]);
assert.equal(offset, 140);
for (const [a,b] of slices) assert(guides['09a'].notesByCell.b79c3ec3.includes('['+a+':'+b+']'));
console.log('22 guides, ' + links + ' chapter anchors; worked numbers and irregular scalar offsets verified.');
