import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rotation, spherical, changeBasis, coupledComponents, applyMatrix, cgBasis,
        harmonicRotation, convolution, energyForces, centralForces} from './examples.mjs';
const fixture=JSON.parse(readFileSync(new URL('./examples-reference.json',import.meta.url),'utf8'));
assert.equal(fixture.e3nn,'0.6.0');
assert.equal(fixture.dtype,'torch.float64');
const maxima={};
function near(group,live,expected,limit=2e-12){
  if(Array.isArray(expected)){
    assert.equal(live.length,expected.length,group+' shape');
    expected.forEach((v,i)=>near(group,live[i],v,limit));
    return;
  }
  const error=Math.abs(live-expected);
  assert.ok(Number.isFinite(error)&&error<=limit,group+' error '+error+' exceeds '+limit);
  maxima[group]=Math.max(maxima[group]??0,error);
}
const {direction,positions:p,cutoff:rc,features}=fixture;
for(const norm of [false,true]) for(const scale of ['integral','component','norm']){
  near('Y (e3nn)',spherical(direction,norm,scale).flat(),fixture.harmonics[(norm?'True':'False')+'/'+scale]);
  const double=spherical(direction.map(x=>2*x),norm,scale);
  const single=spherical(direction,norm,scale);
  near('homogeneity',double,single.map((a,l)=>a.map(x=>x*(norm?1:2**l))));
}
assert.throws(()=>spherical([0,0,0],true));
near('solid Y at origin',spherical([0,0,0],false).flat(),[1,0,0,0,0,0,0,0,0]);
const R=rotation(fixture.radians);
near('R (e3nn)',R,fixture.rotation);
near('Y(Rx)',harmonicRotation(direction,fixture.radians).after.flat(),fixture.rotatedY);
near('full Y equivariance',harmonicRotation(direction,fixture.radians).error,0);
near('CG (wigner_3j)',cgBasis,fixture.Q);
near('D direct sum (e3nn)',changeBasis(R).coupled,fixture.directSum);
const I=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>i===j?1:0));
const inversion=I.map(row=>row.map(v=>-v));
const nine=Array.from({length:9},(_,i)=>Array.from({length:9},(_,j)=>i===j?1:0));
near('inversion parity',changeBasis(inversion).coupled,nine);
near('CG orthogonality',changeBasis(I).coupled,nine);
const pair=(u,v)=>u.flatMap(x=>v.map(y=>x*y));
const u=[1,2,-3],v=[-.5,-2,.75];
const swap=coupledComponents(pair(v,u)),orig=coupledComponents(pair(u,v));
near('exchange parity',swap,orig.map((x,i)=>i>=1&&i<=3?-x:x));
near('off-block leakage',changeBasis(R).leakage,0);
const conv=convolution(p,rc,features), {edges}=conv;
assert.deepEqual(edges.map(e=>[e.i,e.j]),fixture.edges);
near('radial',edges.map(e=>e.radial),fixture.radial);
near('tensor product (e3nn)',edges.map(e=>e.tp),fixture.product);
near('edge message (e3nn)',edges.map(e=>e.message),fixture.messages);
near('scatter (PyTorch)',conv.aggregated,fixture.aggregated);
near('empty neighborhood',convolution(p,.1,features).aggregated,p.map(()=>Array(9).fill(0)));
const base=energyForces(p,rc,features);
near('energy (e3nn)',base.energy,fixture.energy);
near('force (autograd)',base.forces,fixture.forces);
for(const [step,atol] of [[1e-3,2e-5],[1e-5,3e-9],[1e-6,3e-9]]){
  near('force FD h='+step,centralForces(p,rc,features,step),base.forces,atol);
}
near('total force',[0,1,2].map(d=>base.forces.reduce((s,r)=>s+r[d],0)),[0,0,0]);
for(const [op,shift,perm] of [[R,[0,0,0],[0,1,2]],[inversion,[0,0,0],[0,1,2]],
                              [I,[1,2,3],[0,1,2]],[I,[0,0,0],[0,2,1]]]){
  const pos=perm.map(i=>applyMatrix(op,p[i]).map((x,k)=>x+shift[k]));
  const y=energyForces(pos,rc,perm.map(i=>features[i]));
  near('rigid motion E',y.energy,base.energy);
  near('rigid motion v',y.vectors,perm.map(i=>applyMatrix(op,base.vectors[i])));
  near('rigid motion F',y.forces,perm.map(i=>applyMatrix(op,base.forces[i])));
}
console.log('Reader examples: e3nn '+fixture.e3nn+', '+fixture.torch+', float64');
for(const [name,v] of Object.entries(maxima))console.log(name+': '+v.toExponential(3));
