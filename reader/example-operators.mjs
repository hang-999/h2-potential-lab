import {dot, norm, scale, add, sub, harmonics} from '../prep/late-math.mjs';

const rows = (n, fn) => Array.from({length:n}, (_,i) => fn(i));
const transpose = m => m[0].map((_,i) => m.map(r => r[i]));
const product = (a,b) => a.map(row => transpose(b).map(col => dot(row,col)));
export const applyMatrix = (m,x) => m.map(row => dot(row,x));
export const rotationAxis = scale([1,2,3],1/Math.sqrt(14));
export function rotation(radians) {
  const [x,y,z]=rotationAxis, s=Math.sin(radians), c=Math.cos(radians), d=1-c;
  return [[c+x*x*d,x*y*d-z*s,x*z*d+y*s],[x*y*d+z*s,c+y*y*d,y*z*d-x*s],[x*z*d-y*s,y*z*d+x*s,c+z*z*d]];
}

// Cartesian rows xx,xy,…,zz. Columns are orthonormal e3nn real 0e,1e,2e.
// The library stores wigner_3j at unit norm across ALL entries; each orthonormal
// change-of-basis block additionally has a factor sqrt(2*l+1).
export function coupledComponents(p) {
  const [xx,xy,xz,yx,yy,yz,zx,zy,zz]=p, s=Math.SQRT1_2;
  return [(xx+yy+zz)/Math.sqrt(3), (yz-zy)*s,(zx-xz)*s,(xy-yx)*s,
          (xz+zx)*s,(xy+yx)*s,(2*yy-xx-zz)/Math.sqrt(6),(yz+zy)*s,(zz-xx)*s];
}
export const cgBasis = rows(9,i=>coupledComponents(rows(9,j=>Number(i===j))));
export function changeBasis(matrix) {
  const uncoupled=rows(9,i=>rows(9,j=>matrix[Math.floor(i/3)][Math.floor(j/3)]*matrix[i%3][j%3]));
  const coupled=product(product(transpose(cgBasis),uncoupled),cgBasis);
  const group=i=>i===0?0:i<4?1:2;
  const leakage=Math.max(...coupled.flatMap((row,i)=>row.map((v,j)=>group(i)===group(j)?0:Math.abs(v))));
  return {uncoupled,coupled,leakage};
}
export function spherical(vector,normalize=true,convention='component') {
  const r=norm(vector);
  if (r===0 && normalize) throw Error('零向量没有单位方向');
  const onSphere=harmonics(r===0?[1,0,0]:vector);
  return onSphere.map((block,l)=>{
    const basisScale=convention==='norm'?1/Math.sqrt(2*l+1):convention==='integral'?1/Math.sqrt(4*Math.PI):1;
    return scale(block,basisScale*(normalize?1:r**l));
  });
}
export function harmonicRotation(vector,radians,normalize=true,convention='component') {
  const R=rotation(radians), {coupled}=changeBasis(R);
  const before=spherical(vector,normalize,convention);
  const after=spherical(applyMatrix(R,vector),normalize,convention);
  const expected=applyMatrix(coupled,before.flat()); // proper rotation; 1o and 1e share its D matrix
  return {before,after,error:norm(sub(after.flat(),expected))};
}

export const referencePositions=[[0,0,0],[1.25,0,0],[-.24,.98,.3]];
export const elementFeatures=[1,.8,.8];
const coefficients=[.75,1,-.5];
export function edgeDetail(pos,i,j,cutoff=1.65,h=elementFeatures) {
  const d=sub(pos[j],pos[i]), r=norm(d);
  if(r<1e-12)throw Error('重合原子的边方向未定义');
  const unit=scale(d,1/r), radial=scale(coefficients,Math.exp(-r));
  const envelope=r<cutoff?(1+Math.cos(Math.PI*r/cutoff))/2:0;
  const Y=spherical(unit), tp=Y.map((block,l)=>scale(block,h[j]*radial[l])).flat();
  return {i,j,r,unit,Y:Y.flat(),radial,tp,envelope,message:scale(tp,envelope)};
}
export function convolution(pos,cutoff=1.65,h=elementFeatures,referenceDegree=null) {
  const edges=[];
  for(let i=0;i<pos.length;i++)for(let j=0;j<pos.length;j++) {
    if(i===j)continue;
    const e=edgeDetail(pos,i,j,cutoff,h);
    if(e.r<cutoff)edges.push(e);
  }
  const avg=edges.length/pos.length, degree=referenceDegree??avg;
  const sums=pos.map(()=>Array(9).fill(0));
  for(const e of edges)sums[e.i]=add(sums[e.i],e.message);
  const aggregated=sums.map(row=>degree>0?scale(row,1/Math.sqrt(degree)):row);
  return {edges,avg,degree,sums,aggregated};
}
// Fixed average degree from a reference graph keeps the energy smooth across the
// cutoff. The derivative of the cosine envelope vanishes at its outer endpoint.
export function energyForces(pos,cutoff=1.65,h=elementFeatures) {
  const degree=2;
  const data=convolution(pos,cutoff,h,degree);
  const vectors=data.aggregated.map(row=>row.slice(1,4));
  const energy=vectors.reduce((acc,v)=>acc+dot(v,v),0);
  const forces=pos.map(()=>[0,0,0]);
  for(const {i,j,r,unit,envelope,radial} of data.edges) {
    const v=vectors[i], w=radial[1], dw=-w;
    const du=-Math.PI/(2*cutoff)*Math.sin(Math.PI*r/cutoff);
    const g=h[j]*Math.sqrt(3/degree), parallel=dot(v,unit);
    const longitudinal=scale(unit,parallel*(dw*envelope+w*du));
    const transverse=scale(sub(v,scale(unit,parallel)),w*envelope/r);
    const grad=scale(add(longitudinal,transverse),2*g);
    forces[j]=sub(forces[j],grad);
    forces[i]=add(forces[i],grad);
  }
  return {energy,forces,vectors};
}
export function centralForces(pos,cutoff=1.65,h=elementFeatures,step=1e-5) {
  return pos.map((atom,i)=>atom.map((_,j)=>{
    const lo=pos.map(row=>row.slice()), hi=pos.map(row=>row.slice());
    lo[i][j]-=step; hi[i][j]+=step;
    return -(energyForces(hi,cutoff,h).energy-energyForces(lo,cutoff,h).energy)/(2*step);
  }));
}
