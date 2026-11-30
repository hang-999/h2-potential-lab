// Double precision teaching operators. Vectors in this file use laboratory xyz.
export const dot = (a,b) => a.reduce((s,x,i) => s+x*b[i],0);
export const norm = a => Math.sqrt(dot(a,a));
export const scale = (a,k) => a.map(x=>k*x);
export const add = (a,b) => a.map((x,i)=>x+b[i]);
export const sub = (a,b) => a.map((x,i)=>x-b[i]);
export const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];
export const radians = d => Math.PI*d/180;
export const fmt = (x,d=4) => Math.abs(x)<0.5*10**(-d)?Number(0).toFixed(d):x.toFixed(d);
export const vec = (v,d=3) => '('+v.map(x=>fmt(x,d)).join(', ')+')';
export const rotate = (v,angle) => {
  const [x,y,z]=v, c=Math.cos(radians(angle)), s=Math.sin(radians(angle));
  return [c*x-s*y,s*x+c*y,z];
};
export function direction(azimuth,elevation=0){
  const t=radians(azimuth), p=radians(elevation);
  return [Math.cos(p)*Math.cos(t),Math.cos(p)*Math.sin(t),Math.sin(p)];
}
// Matches e3nn 0.6.0 spherical_harmonics(..., normalize=True, normalization='component').
export function harmonics(vector){
  if(!norm(vector))throw Error('零向量没有方向');
  const [x,y,z]=scale(vector,1/norm(vector)),a=Math.sqrt(3),b=Math.sqrt(15);
  return [[1],[a*x,a*y,a*z],[b*x*z,b*x*y,Math.sqrt(5)*(y*y-(x*x+z*z)/2),b*y*z,b*(z*z-x*x)/2]];
}
// Apply the orthogonal change of real basis, with an optional scalar normalization.
// Diagonal quadratic functions mix; a pure component permutation is insufficient.
export function toLectureBasis([s,[px,py,pz],[xz,xy,dy,yz,dzx]],integral=false){
  const root3=Math.sqrt(3);
  const factor=integral?1/Math.sqrt(4*Math.PI):1;
  return [s,[py,pz,px],[xy,yz,(-dy+root3*dzx)/2,xz,(-root3*dy-dzx)/2]]
    .map(block=>scale(block,factor));
}
export function legendre(l,t){return l===0?1:l===1?t:(3*t*t-1)/2;}
// Surface-average projection of a smooth angular density exp(k*(n.d-1)).
export function profile(k){
  const n=96, result=[0,0,0];
  for(let i=0;i<=n;i++){
    const t=-1+2*i/n, weight=(i===0||i===n?1:i%2?4:2)/(3*n);
    for(let l=0;l<3;l++)result[l]+=weight*Math.exp(k*(t-1))*legendre(l,t);
  }
  return result;
}
export function decompose(u,v){
  const product=u.map(a=>v.map(b=>a*b));
  const trace=dot(u,v);
  const isotropic=product.map((row,i)=>row.map((x,j)=>i===j?trace/3:0));
  const anti=product.map((row,i)=>row.map((x,j)=>(x-product[j][i])/2));
  const traceless=product.map((row,i)=>row.map((x,j)=>(x+product[j][i])/2-isotropic[i][j]));
  // q follows the PPT's order (y,z,x); b follows the nine rows on slide 47.
  const ord=[1,2,0], [[yy,yz,yx],[zy,zz,zx],[xy,xz,xx]]=ord.map(i=>ord.map(j=>product[i][j]));
  const s=Math.SQRT2;
  const coupled=[trace/Math.sqrt(3),(zx-xz)/s,(xy-yx)/s,(yz-zy)/s,
    (yx+xy)/s,(yz+zy)/s,(-yy+2*zz-xx)/Math.sqrt(6),(zx+xz)/s,(xx-yy)/s];
  return {product,isotropic,anti,traceless,coupled};
}
export function cutoff(r,rc,kind='余弦'){
  if(r>=rc)return 0;
  const t=r/rc;
  if(kind==='硬截断')return 1;
  if(kind==='五次包络')return 1-10*t**3+15*t**4-6*t**5;
  return (1+Math.cos(Math.PI*t))/2;
}
export function radiusEdges(pos,rc,cell=0){
  const edges=[];
  for(let i=0;i<pos.length;i++)for(let j=0;j<pos.length;j++){
    if(i===j)continue;
    const raw=sub(pos[j],pos[i]);
    const shift=cell?-Math.round(raw[0]/cell):0;
    const rv=add(raw,[shift*cell,0,0]),r=norm(rv);
    if(r<rc && r>0)edges.push({i,j,r,rv,shift});
  }
  return edges;
}
export function chainGraph(x,rc=1.62){
  const pos=[[0,0,0],[1,0,0],[x,0,0],[3,0,0]];
  return {pos,edges:radiusEdges(pos,rc),rc};
}
export function propagate(graph, rounds, initial=[1,2,3,4]){
  const history=[initial.slice()];
  for(let t=0;t<rounds;t++){
    const h=history[t],next=h.slice();
    for(const {i,j,r} of graph.edges)next[i]+=cutoff(r,graph.rc)*h[j];
    history.push(next);
  }
  return history;
}
// An invariant three-atom model with an equivariant vector feature A.
// E=sum_j k/2*(r_j-r0)^2 + g/2*|sum_j u_j|^2 ; all three forces analytic.
export function model(pos,k=2,g=0.3){
  const deltas=pos.slice(1).map(p=>sub(p,pos[0])),radii=deltas.map(norm);
  if(radii.some(x=>x<1e-10))throw Error('中心与邻居重合，单位方向未定义');
  const units=deltas.map((p,i)=>scale(p,1/radii[i])),A=add(units[0],units[1]);
  const radial=radii.reduce((s,r)=>s+k*(r-1)**2/2,0);
  const angular=g*dot(A,A)/2;
  const neighbors=units.map((u,i)=>{
    const radialGrad=scale(u,k*(radii[i]-1));
    const tangent=sub(A,scale(u,dot(A,u)));
    return scale(add(radialGrad,scale(tangent,g/radii[i])),-1);
  });
  return {A,radial,angular,energy:radial+angular,forces:[scale(add(...neighbors),-1),...neighbors]};
}
export function forceFD(pos,h=1e-5){
  return pos.map((p,i)=>p.map((v,d)=>{
    const upper=pos.map(x=>x.slice()),lower=pos.map(x=>x.slice());
    upper[i][d]+=h;lower[i][d]-=h;
    return -(model(upper).energy-model(lower).energy)/(2*h);
  }));
}
