import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lessons,labs} from './late.mjs';
import {dot,norm,sub,scale,add,rotate,direction,harmonics,toLectureBasis,profile,decompose,cutoff,radiusEdges,model,forceFD,chainGraph,propagate} from './late-math.mjs';

const near=(a,b,e=1e-10)=>assert.ok(Math.abs(a-b)<=e*(1+Math.abs(a)+Math.abs(b)),a+' ≠ '+b);
const compare=(a,b,e)=>{assert.equal(a.length,b.length);a.forEach((x,i)=>near(x,b[i],e));};
const fixture=JSON.parse(readFileSync(new URL('./reference-e3nn.json',import.meta.url)));
fixture.directions.forEach((v,i)=>{
  const native=harmonics(v);
  compare(native.flat(),fixture.Y[i]);
  const [x,y,z]=scale(v,1/norm(v)),root15=Math.sqrt(15);
  const lecture=[1,Math.sqrt(3)*y,Math.sqrt(3)*z,Math.sqrt(3)*x,root15*x*y,root15*y*z,Math.sqrt(5)*(3*z*z-1)/2,root15*x*z,root15*(x*x-y*y)/2];
  compare(toLectureBasis(native).flat(),lecture);
  compare(toLectureBasis(native,true).flat(),scale(lecture,1/Math.sqrt(4*Math.PI)));
});
const k=4;
near(profile(k)[0],(1-Math.exp(-2*k))/(2*k),8e-8);
for(const [u,v] of [[[0,1,0],[0,1,1]],[[1,2,-0.25],[-0.4,0.12,2]],[[1,2,3],[1,2,3]]]){
  const {coupled,product,anti,traceless,isotropic}=decompose(u,v),swapped=decompose(v,u);
  coupled.forEach((x,i)=>near(x*(i>=1&&i<=3?-1:1),swapped.coupled[i]));
  near(dot(coupled,coupled),dot(u,u)*dot(v,v));
  near(traceless[0][0]+traceless[1][1]+traceless[2][2],0);
  product.forEach((row,i)=>row.forEach((x,j)=>near(x,isotropic[i][j]+anti[i][j]+traceless[i][j])));
}
const s=Math.SQRT1_2;
compare(decompose([0,1,0],[0,1,1]).coupled,[1/Math.sqrt(3),0,0,s,0,s,-1/Math.sqrt(6),0,-s]);
const edges=radiusEdges([[0.15,0,0],[3.7,0.1,0]],1,4);
assert.equal(edges[0].shift,-1);assert.equal(edges[1].shift,1);near(edges[0].r,Math.sqrt(0.2125));
const g=chainGraph(2),h=propagate(g,2),moved=propagate(chainGraph(2.2),2),u=cutoff(1,g.rc);
near(h[2][0],1+4*u+4*u*u);near(h[1][0],moved[1][0]);assert.notEqual(h[2][0],moved[2][0]);
const pos=[[0,0,0],[1.15,0,0],scale(direction(71,33),1.08)],base=model(pos),fd=forceFD(pos);
base.forces.forEach((f,i)=>compare(f,fd[i],1e-8));compare(add(add(base.forces[0],base.forces[1]),base.forces[2]),[0,0,0]);
for(const transform of [v=>rotate(v,73),v=>scale(v,-1)]){
  const after=model(pos.map(v=>add(transform(v),[1.2,-0.3,0.55])));
  near(base.energy,after.energy);compare(after.A,transform(base.A));
  base.forces.forEach((f,i)=>compare(transform(f),after.forces[i]));
}
const swapped=model([pos[0],pos[2],pos[1]]);near(swapped.energy,base.energy);compare(swapped.forces[2],base.forces[1]);
assert.equal(lessons.length,12);assert.equal(labs.length,4);
for(const {activity} of [...lessons,...labs]){
  const initial=Object.fromEntries(activity.controls.map(c=>[c.key,c.value]));
  for(const c of activity.controls){
    for(const x of c.options??[c.min,c.value,c.max]){
      const out=activity.run({...initial,[c.key]:x});
      assert.ok(out.metrics.length>=3);assert.ok(out.svg.startsWith('<svg'));assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(out)));
    }
  }
}
console.log('Foundation modules 9–12 passed: e3nn fixture, basis change, P47 CG rows, density projection, graph propagation, transformed forces and all controls.');
