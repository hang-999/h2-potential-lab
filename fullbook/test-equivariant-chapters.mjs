import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const catalog = read('./model-catalog.json').filter(entry => entry.part === 'IV');
const lessons = {};
for (const {id, chapter, figure} of catalog) {
  const doc = read('./model-lessons/' + id + '.json');
  assert.equal(doc.id, chapter);
  assert.equal(doc.cells[0].id, id);
  assert.equal(new Set(doc.cells.map(cell => cell.id)).size, doc.cells.length);
  for (const lang of ['zh', 'en']) {
    const html = doc.cells.map(c => c.html[lang]).join('\n');
    assert.deepEqual([...html.matchAll(/data-paper-figure="([^"]+)"/g)].map(m => m[1]), figure ? [figure] : []);
    assert.match(doc.cells.find(cell => cell.id === id + '-check').html[lang], /<details><summary>[^<]+<\/summary><p>/);
    assert.match(html, /href="https:\/\//);
    assert.match(html, /href="#\//);
    assert.ok(!/<tex>|<merror\b/.test(html));
    assert.ok(/<math\b/.test(doc.cells[0].html[lang]));
  }
  for (const cell of doc.cells) {
    const tex = lang => [...cell.html[lang].matchAll(/<annotation encoding="application\/x-tex">(.+?)<\/annotation>/gs)].map(m => m[1]);
    assert.deepEqual(tex('zh'), tex('en'), cell.id);
  }
  lessons[id] = doc;
}
assert.equal(catalog.length, 8);
const close = (a,b,tolerance = 1e-12) => assert.ok(Math.abs(a-b) < tolerance, a + ' vs ' + b);
const add = (a,b) => a.map((v,i) => v+b[i]);
const scale = (s,a) => a.map(v => v*s);
const dot = (a,b) => a.reduce((s,v,i) => s+v*b[i],0);
const rot = ([x,y,z]) => [-y,x,z];
const unrot = ([x,y,z]) => [y,-x,z];
const checkVector = (a,b) => a.forEach((x,i) => close(x,b[i]));
const u = [1,0,0];
const bent = [Math.cos(Math.PI/3), Math.sin(Math.PI/3), 0];

// PaiNN directional gates and a scalar feedback path. NequIP's second-layer
// direction below points from receiver H1 towards sender O, reversing u.
for (const [v, norm2, inner] of [[[0,1,0],2,-0.5],[bent,3,-0.75]]) {
  const aggregate = add(u,v);
  close(dot(aggregate,aggregate),norm2);
  checkVector(rot(aggregate),add(rot(u),rot(v)));
  close(dot(scale(0.5,aggregate),scale(-1,u)),inner);
}

// Allegro: rebuild each center's cutoff list independently after moving C.
function pairContraction(x, center, target) {
  const env = x.reduce((sum, position, i) => {
    const delta = position-x[center];
    return i !== center && Math.abs(delta)<1.2 ? sum+delta : sum;
  }, 0);
  return Math.sign(x[target]-x[center])*env;
}
for (const [c, expectedBA] of [[1.8,0.2],[1.9,0.1]]) {
  const x = [0,1,c];
  close(pairContraction(x,0,1),1);
  close(pairContraction(x,1,0),expectedBA);
}

const terms = [1,2].flatMap(a => [3,4].map(b => a*b));
assert.deepEqual(terms,[3,4,6,8]);
close(terms[0]+terms[3],11);
close(terms[1]+terms[2],10);
close(terms.reduce((s,x) => s+x,0)*0.02,0.42);
const maceFigure = lessons.mace.cells.find(c => c.id==='mace-results').html.en;
for (const text of ['3BPA','1200 K','force RMSE in meV/Å','energy RMSE in meV','message-passing layers','#page=6']) assert.ok(maceFigure.includes(text));

// eSCN: local frame calculation versus the coordinate-free axial projection.
const h = [1,2,3];
const edgeAligned = rot(h);
const applied = edgeAligned.map((x,i) => (i===1?2:0.5)*x);
const projected = (v,dir) => add(scale(0.5,v),scale(1.5*dot(v,dir),dir));
checkVector(unrot(applied),projected(h,u));
checkVector(unrot(applied),[2,1,1.5]);
checkVector(projected(rot(h),rot(u)),[-1,2,1.5]);

const scores = [0,Math.log(2)].map(Math.exp), total = scores.reduce((a,b) => a+b);
const attention = add(scale(scores[0]/total,u),scale(scores[1]/total,[0,1,0]));
close(dot(attention,attention),5/9);
const equal = scale(0.5,add(u,bent));
close(dot(equal,equal),0.75);

// Check the force against energies, independent of the product-rule formula.
const energy = (r,p) => r>=2 ? 0 : r*Math.pow(1-r/2,p);
const derivative = (r,p,h) => -(energy(r+h,p)-energy(r-h,p))/(2*h);
for (const delta of [0.001,0.0001,0.00001]) close(derivative(1,2,delta),0.25,3e-7);
close(energy(1,2),0.25);
close(derivative(2-1e-5,1,1e-6),1,2e-5);
close(derivative(2-1e-5,2,1e-6),0,2e-5);
close(derivative(2+1e-5,1,1e-6),0);

for (const [alpha, expected] of [[0.75,[1.25,2.5,0]],[0.25,[-0.25,-0.5,0]]]) {
  const mix = v => add(scale(2*alpha,v),scale(-(1-alpha),v));
  const input=[1,2,0];
  checkVector(mix(input),expected);
  checkVector(mix(input),scale(2*alpha-(1-alpha),input));
  checkVector(mix(rot(input)),rot(expected));
}
console.log('Part IV: eight bilingual model lessons, matching equations and figure ownership; eight independent operator checks passed.');
