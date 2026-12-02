import assert from 'node:assert/strict';
import {pptLessons} from './ppt-lessons.mjs';

const close = (a, b, tol=1e-10) => assert.ok(
  Math.abs(a-b) <= tol * (1+Math.max(Math.abs(a), Math.abs(b))), a+' vs '+b);
assert.deepEqual(pptLessons.map(x=>x.id),
  Array.from({length:10}, (_, i) => String(i+1).padStart(2, '0')));
const pages = new Set(pptLessons.flatMap(unit=>unit.pages));
for (let page=1;page<=50;page++) assert.ok(pages.has(page), 'Missing slide '+page);
const d=pptLessons.map(unit=>unit.demo.calculate);

for (const u of pptLessons) {
  assert.ok(new Set(u.pages).size===u.pages.length && u.pages.every(n=>Number.isInteger(n) && n>=1 && n<=50));
  const passages=[u.title,u.question,u.symbols,...u.goals,u.example.prompt,u.example.solution,
    u.exercise.prompt,u.exercise.solution,...u.steps.flatMap(s=>[s.title,s.body]),u.demo.label,u.demo.output,...u.links.map(a=>a.label)];
  for (const p of passages) {
    assert.ok(p.zh && p.en && p.zh!==p.en, 'Missing bilingual content in '+u.id);
    for(const s of [p.zh,p.en]) assert.equal((s.match(/\$/g)||[]).length%2, 0, 'Unpaired inline math in '+u.id);
  }
  for (const s of u.steps) assert.ok(s.formula.length>14);
  for (const x of [u.demo.min,u.demo.value,u.demo.max]) assert.ok(Number.isFinite(u.demo.calculate(x)),u.id);
}
const diff=(f,x,h=1e-5)=>(f(x+h)-f(x-h))/(2*h);

// 01–04: derivatives independent of the displayed analytic formulas.
const morse = r=>(1-Math.exp(-2*(r-1)))**2-1;
for(const r of [.8,1,1+Math.log(2)/2,1.4]) close(d[0](r),-diff(morse,r),1e-8);
close(d[1](1),(Math.exp(2)-1)/(Math.exp(2)+1));
for (const weight of [0,.5,1,2]) {
  const loss = w=>(.25*w-.2)**2+weight*(-w+1.2)**2;
  close(d[2](weight),diff(loss,1),1e-8);
}
const cutoff=r=>r<1.22?.5*(1+Math.cos(Math.PI*r/1.22)):0;
close(d[3](.61),-diff(cutoff,.61),1e-8);
close(d[3](1.22),0);

// 05–07: Cartesian geometry and contractions.
for(const a of [30,60,90,120,150]) {
  const t=a*Math.PI/180, second=[Math.cos(t),Math.sin(t)];
  close(d[4](a),1+second[0]);
  close(d[6](a),(1+second[0])**2+second[1]**2);
}
const power = (5.024*(-.503)+.835*(-.126)+4.826*1.051)/10000;
for(const a of [0,45,60,90,170]) close(d[5](a),power);

// 08: synchronous directed messages on a three-node chain.
for(const initial of [0,1.5,3,4,6]){
  let h=[1,2,initial];
  for(let t=0;t<2;t++) h=[h[0]+.5*h[1],h[1]+.5*(h[0]+h[2]),h[2]+.5*h[1]];
  close(d[7](initial),h[0]);
}
// 09: signed off-diagonal in the slide's y,z,x ordering.
for(const z of [-2,0,1,1.8]){
  const u=[1,0,0],v=[1,z,0]; const P=u.map(a=>v.map(b=>a*b));
  close(d[8](z),(P[0][1]-P[1][0])/Math.sqrt(2));
}
close(d[9](.02),Math.sqrt(.0006/3));
close(d[9](-.2),Math.hypot(.01,.01,-.2)/Math.sqrt(3));
console.log('Verified 10 bilingual units, 50 slide references, independent cutoff/Morse/parameter gradients, basis contractions, message propagation and validation metrics.');
