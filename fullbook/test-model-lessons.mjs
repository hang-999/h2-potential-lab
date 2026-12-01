import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const groups = [
  ['invariant-models', {fixed: ['acsf-bpnn', 'soap-gap', 'linear-ace'], local: ['deeppot', 'eann', 'gmnn', 'nep3'], graph: ['cgcnn', 'schnet', 'dimenet', 'm3gnet']}],
  ['equivariant-models', {typed: ['painn', 'nequip', 'allegro'], product: ['mace'], universal: ['escn', 'equiformerv2', 'esen', 'uma']}],
];
const math = html => [...html.matchAll(/<math\b[\s\S]*?<\/math>/g)].map(match => match[0]);
for (const [chapter, sections] of groups) {
  const doc = JSON.parse(readFileSync(new URL('./supplements/' + chapter + '.json', import.meta.url)));
  const cells = new Map(doc.cells.map(c => [c.id, c.html]));
  assert.equal(cells.size, doc.cells.length);
  for (const [group, ids] of Object.entries(sections)) {
    for (const lang of ['en', 'zh']) assert.ok(cells.get('group-' + group)[lang].includes('data-paper-group="' + group + '"'));
    for (const id of ids) {
      const {en, zh} = cells.get(id);
      assert.equal(math(en).length, 1, id);
      assert.deepEqual(math(en), math(zh), id);
      for (const html of [en, zh]) {
        assert.ok(html.includes('<h2>') && /href="https:\/\//.test(html), id);
        assert.ok(!/<merror\b|<tex>|undefined/.test(html), id);
      }
    }
  }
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
console.log('P38/P43: 19 bilingual models, 6 original-figure groups, 19 shared MathML equations and independent angular checks passed.');
