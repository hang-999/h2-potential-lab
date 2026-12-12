import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import figures from './primer-figures.cjs';
import transitions from './lecture-transitions.cjs';

const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const lessons = [1,2,3,4,5].map(n => read('./supplements/ml-'+n+'.json'));
const catalog = read('./catalog.json');
const indices = new Map(lessons.map(l => [l.id,new Set(l.cells.map(c=>c.id))]));
for(const c of catalog.chapters){
  if(!indices.has(c.id) && c.kind!=='supplement')indices.set(c.id,new Set(read('./data/'+c.id+'.json').cells.map(c=>c.id)));
}
function matches(html, regex) {return Array.from(html.matchAll(regex),m=>m[1]);}
let cellCount=0;
for(const l of lessons){
  assert.equal(new Set(l.cells.map(c=>c.id)).size,l.cells.length);
  for(const suffix of ['intro','check','sources'])assert(indices.get(l.id).has(l.id+'-'+suffix));
  const docs = lang=>l.cells.map(c=>c.html?.[lang]||'').join('\n');
  assert.equal(matches(docs('zh'),/<details class="(full-solution)">/g).length,2);
  assert.equal(matches(docs('en'),/<details class="(full-solution)">/g).length,2);
  assert.equal(l.cells.filter(c=>c.kind==='code').length,1);
  for(const lang of ['zh','en']){
    const html=docs(lang),n=Number(l.id.slice(3));
    assert.equal((html.match(/data-primer-figure=/g)||[]).length,1,l.id);
    assert(html.includes(figures.figure(n,lang)),l.id+' stale geometry in '+lang);
  }
  assert.equal(matches(docs('zh'),/<h1>(.*?)<\/h1>/g)[0],l.title.zh);
  assert.equal(matches(docs('en'),/<h1>(.*?)<\/h1>/g)[0],l.title.en);
  const numbers=matches(docs('zh'),/data-equation="(\d+)"/g).map(Number);
  assert.ok(numbers.length>=1);
  assert.deepEqual(numbers,numbers.map((_,i)=>i+1));
  for(const c of l.cells){
    cellCount++;
    if(c.kind==='code'){assert(c.source.includes('print('));assert.equal(c.upstream.length,1);assert(c.upstream[0].text.trim());continue;}
    assert.equal(c.kind,'markdown');
    assert.ok(!/<(?:merror|script|iframe)\b|MOLSSIPLACEHOLDER/.test(c.html.zh+c.html.en));
    for(const pattern of [/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g,/<pre><code>([\s\S]*?)<\/code><\/pre>/g,/<a href="([^"]+)"/g]){
      assert.deepEqual(matches(c.html.zh,pattern),matches(c.html.en,pattern),c.id);
    }
    for(const url of matches(c.html.zh,/<a href="([^"]+)"/g)){
      if(!url.startsWith('#/prep?'))continue;
      const p=new URLSearchParams(url.slice(7).replaceAll('&amp;','&'));
      const cells=indices.get(p.get('chapter'));
      assert.ok(cells && (!p.has('cell')||cells.has(p.get('cell'))),url);
    }
  }
}

// Compute values directly from general graph and coordinate operations, independent
// of the closed forms used to write the tables and the one-parameter exercise.
function close(value,reference,atol=1e-9){
  assert.ok(Math.abs(value-reference)<=atol+1e-9*Math.abs(reference),value+' vs '+reference);
}
function closeArray(a,b,atol){
  assert.equal(a.length,b.length);
  a.forEach((row,i)=>Array.isArray(row)?closeArray(row,b[i],atol):close(row,b[i],atol));
}
const R=[[0,0,0],[.8,0,0],[0,1.2,0]],Z=[8,1,1],ids=[0,1,2],sum=x=>x.reduce((s,v)=>s+v,0);
const difference=(a,b)=>a.map((v,k)=>v-b[k]);
const norm=x=>Math.hypot(...x),length=(atoms,i,j)=>norm(difference(atoms[i],atoms[j]));
const trueEnergy=atoms=>sum([1,2].map(j=>(length(atoms,0,j)-1)**2));
function forces(energy,atoms,step){
  return atoms.map((row,i)=>row.map((_,k)=>{
    const moved=delta=>atoms.map((r,j)=>r.map((x,a)=>x+(j===i&&a===k?delta:0)));
    return -(energy(moved(step))-energy(moved(-step)))/(2*step);
  }));
}
function grad(fn,x,step=1e-5){return (fn(x+step)-fn(x-step))/(2*step);}
const soft=x=>Math.max(x,0)+Math.log1p(Math.exp(-Math.abs(x)));
function mlp(atoms,w){
  const xs=[1,2].map(j=>(length(atoms,0,j)-1)/.2);
  return w*sum(xs.map(x=>soft(x)+soft(-x)-2*Math.log(2)));
}
function edges(atoms,cutoff=1.4){
  return atoms.flatMap((_,i)=>atoms.flatMap((_,j)=>{
    const r=length(atoms,j,i);
    return j!==i && r>0 && r<cutoff?[{j,i,r,phi:((cutoff-r)/.2)**2}]:[];
  }));
}
function graph(atoms,elements,theta=.1,rounds=1){
  const list=edges(atoms);
  let states=elements.map(z=>z===8?2:1);
  for(let t=0;t<rounds;t++){
    const next=states.slice();
    for(const {j,i,phi} of list)next[i]+=theta*phi*states[j];
    states=next;
  }
  return {states,energy:.02*sum(states)};
}
const forceLabels=[[-.4,.4,0],[.4,0,0],[0,-.4,0]];
// Read endpoints from the drawing itself, independently of the printed labels.
for(const lang of ['zh','en']){
  const lines=[...figures.figure(1,lang).matchAll(/<line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)" stroke="var\(--pf-red,/g)];
  const vectors=lines.map(([,x,y,X,Y])=>[+X-x,+y-Y,0]);
  assert.equal(vectors.length,3);
  const scale=vectors[1][0]/forceLabels[1][0];
  assert(scale>0);
  closeArray(vectors,forceLabels.map(row=>row.map(v=>scale*v)));
  closeArray([0,1,2].map(i=>sum(vectors.map(row=>row[i]))),[0,0,0]);
}
close(trueEnergy(R),.08);closeArray(forces(trueEnergy,R,1e-5),forceLabels,2e-9);
close(mlp(R,.2),.09609160556662202);
const mlpLoss=w=>.5*(mlp(R,w)-trueEnergy(R))**2;
for(const step of [1e-4,1e-5]){
  close(grad(mlpLoss,.2,step),.007731341075207513);
  closeArray(forces(x=>mlp(x,.2),R,step).slice(1),[[.4621171573,0,0],[0,-.4621171573,0]],2e-8);
}
assert.deepEqual(edges(R).map(e=>[e.j,e.i]),[[1,0],[2,0],[0,1],[0,2]]);
closeArray(edges(R).map(e=>e.phi),[9,1,9,1]);
assert.equal(edges(R,1.5).length,6);
const xImageOffsets=[-2,-1,0,1,2].map(n=>-(.8+2*n)).filter(dx=>Math.abs(dx)<1.4);
closeArray(xImageOffsets,[1.2,-.8]);
const one=graph(R,Z),two=graph(R,Z,.1,2);
closeArray(one.states,[3,2.8,1.2]);close(one.energy,.14);
closeArray(two.states,[5.64,5.5,1.5]);close(two.energy,.2528);
const permutation=[0,2,1],perm=a=>permutation.map(i=>a[i]);
closeArray(graph(perm(R),perm(Z)).states,perm(one.states));
close(graph(perm(R),perm(Z)).energy,one.energy);
const model=x=>graph(x,Z).energy;
const predictedF=[[-.18,-.06,0],[.18,0,0],[0,.06,0]];
for(const step of [1e-4,1e-5])closeArray(forces(model,R,step),predictedF,6e-9);
const angle=.39,rotate=([x,y,z])=>[Math.cos(angle)*x-Math.sin(angle)*y,Math.sin(angle)*x+Math.cos(angle)*y,z];
const transformed=R.map(rotate).map(([x,y,z])=>[x+4,y-2,z+1]);
close(model(transformed),one.energy);
closeArray(forces(model,transformed,1e-5),predictedF.map(rotate),2e-8);
closeArray(ids.map(k=>sum(predictedF.map(row=>row[k]))),[0,0,0]);
const flatten=a=>a.flat();
function loss(theta){
  const current=x=>graph(x,Z,theta).energy;
  const residual=difference(flatten(forces(current,R,1e-5)),flatten(forceLabels));
  const f=sum(residual.map(x=>x*x))/9,e=(current(R)-trueEnergy(R))**2;
  return {e,f,joint:e+.5*f};
}
const terms=loss(.1);
close(terms.e,.0036);close(Math.sqrt(terms.f),.24037008503093263);close(terms.joint,.03248888888888889);
const d=grad(t=>loss(t).joint,.1,1e-4);
close(d,.04533333333333333,4e-8);close(.1-.1*d,.09546666666666667,4e-8);
const next=loss(.1-.1*d);
assert(next.joint<terms.joint && next.e<terms.e && next.f>terms.f);
const short=[R[0],[.5,0,0],R[2]];
assert.equal(edges(short).length,6);close(trueEnergy(short),.29);close(model(short),.2085);
for(const r of [.45,.5,.7,Math.sqrt(.52),.8,1,1.2,1.3]){
  const sample=[R[0],[r,0,0],R[2]];
  close(figures.refEnergy(r),trueEnergy(sample));
  close(figures.graphEnergy(r),model(sample));
  close(figures.graphForce(r),forces(model,sample,1e-6)[1][0],2e-7);
}
const printed=lessons.map(l=>l.cells.find(c=>c.kind==='code').upstream[0].text.trim());
assert.deepEqual(printed,[
  '[0.8, 1.2] 0.08',
  'E / eV = 0.09609161\nF_a / (eV/Å) = 0.46211716\ndL/dw = 0.00773134',
  '[(1, 0, 0.8, 9.0), (2, 0, 1.2, 1.0), (0, 1, 0.8, 9.0), (0, 2, 1.2, 1.0)]',
  '1 [3.0, 2.8, 1.2] 0.14\n2 [5.64, 5.5, 1.5] 0.2528',
  'loss, gradient, new weight: 0.03248889 0.04533333 0.09546667'
]);
for(const model of read('./model-catalog.json')){
  const def=read('./studios/'+model.id+'.json'),[step,zh,en]=transitions.turns[model.id];
  assert(def.steps[step-1] && zh.length>25 && en.length>60,model.id);
  if(model.after){
    const [previous,next]=transitions.embedded[model.id],original=read('./data/'+model.chapter+'.json').cells;
    const i=original.findIndex(cell=>cell.id===previous);
    assert.equal(previous,model.after);assert.equal(original[i+1]?.id,next);
  }
}
for(const [lesson,required] of [[0,['0.08','1.2']],[1,['0.09609161','0.462117','0.00773134','0.19922687']],[2,['1.44222','[2,4]','0.606531']],[3,['0.140','0.2528','5.64']],[4,['0.240370','0.03248889','0.09546667','0.2085','0.0815']]]){
  for(const lang of ['zh','en']){
    const doc=lessons[lesson].cells.map(c=>c.html?.[lang]||'').join('\n');
    for(const token of required)assert(doc.includes(token),lessons[lesson].id+': '+token);
  }
}
console.log('Five bilingual ML lessons, '+cellCount+' aligned cells, ten paired exercises; graph, coordinate/parameter derivatives, permutation, rotation, joint update and extrapolation verified.');
