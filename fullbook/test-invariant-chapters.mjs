import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => JSON.parse(readFileSync(new URL(path,import.meta.url)));
const ids = ['acsf-bpnn','soap-gap','linear-ace','deeppot','eann','gmnn','nep3','cgcnn','schnet','dimenet','m3gnet'];
const figures = {'acsf-bpnn':'dscribe-fig4',deeppot:'deepmd-kit-v2-fig1',m3gnet:'m3gnet-fig1'};
const chapters = Object.fromEntries(ids.map(id=>[id,read('./model-lessons/'+id+'.json')]));
const expectedClass = id => ({schnet:'07a',dimenet:'07b'})[id] || 'model-'+id;
const maths = html => [...html.matchAll(/<math\b[\s\S]*?<\/math>/g)].map(m=>m[0]);
for (const id of ids) {
  const doc=chapters[id];
  assert.equal(doc.id,expectedClass(id));
  assert.deepEqual(doc.cells.map(c=>c.id),[id,id+'-worked',id+'-check']);
  for(const c of doc.cells) {
    assert.equal(c.kind,'markdown');
    assert.deepEqual(maths(c.html.zh),maths(c.html.en));
    for (const html of Object.values(c.html)) {
      assert.ok(!/<merror\b|undefined|NaN|placeholder/i.test(html),c.id);
      assert.ok(!/chapter=(?:invariant|equivariant)-models/.test(html),c.id);
    }
  }
  for(const lang of ['zh','en']){
    const [concept,worked,check]=doc.cells.map(c=>c.html[lang]);
    assert.ok(concept.startsWith(doc.id.startsWith('model-')?'<h1>':'<h2>'));
    assert.ok(maths(concept).length>=1 && maths(worked).length>=1,id);
    assert.ok(check.includes('<details') && check.includes('<a href="https://') && check.includes('<a href="#/'),id);
    const markers=[...doc.cells.map(c=>c.html[lang]).join('').matchAll(/data-paper-figure="([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(markers,figures[id]?[figures[id]]:[]);
  }
}

// Use independent Cartesian geometry throughout rather than evaluating lecture prose.
const close=(x,y,tol=1e-10)=>assert.ok(Math.abs(x-y)<tol,x+' ≠ '+y);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const scale=(v,k)=>v.map(x=>x*k);
const rotate=([x,y,z])=>[-y,x,z];
const set=degrees=>[[1,0,0],[Math.cos(degrees*Math.PI/180),Math.sin(degrees*Math.PI/180),0]];
const [right,bent]=[set(90),set(60)];
const cosCut=(r,rc)=>r>=rc?0:(1+Math.cos(Math.PI*r/rc))/2;
const norm=v=>Math.sqrt(dot(v,v));
const radialG2=xyz=>xyz.reduce((sum,r)=>sum+Math.exp(-((norm(r)-1)**2))*cosCut(norm(r),2),0);
const angularG4=([u,v])=>{
  const a=norm(u),b=norm(v),c=norm(add(u,scale(v,-1)));
  return (1+dot(u,v)/a/b)*2**(-a*a-b*b-c*c)*cosCut(a,2)*cosCut(b,2)*cosCut(c,2);
};
close(radialG2(right),1);close(radialG2(bent),1);
close(angularG4(right),0.00308046978844677);close(angularG4(bent),0.0234375);
close(0.2*radialG2(bent)+2*angularG4(bent),0.246875);

const spectrum=xyz=>[xyz.length**2,dot(add(...xyz),add(...xyz))];
const kernel=(p,q)=>(dot(p,q)/(norm(p)*norm(q)))**2;
const p=spectrum(bent),q=spectrum(right);
close(kernel(p,q),0.968);close(0.5*kernel(p,q)-0.2*kernel(p,p),0.284);
const contraction=(xyz,weights)=>{
  const weighted=xyz.map((v,i)=>scale(v,weights[i])),sum=add(...weighted);
  return dot(sum,sum);
};
// Linear ACE, orbital-density and moment examples use different radial weights.
close(0.2*contraction(bent,[1,.5]),0.35);
close(contraction(bent,[1,2]),7);
for(const xyz of [right,bent]){
  const moment=add(...xyz.map(v=>scale(v,2)));
  close(dot(moment,moment),contraction(xyz.map(rotate),[2,2]));
  close(dot(moment,add(...xyz.map(v=>scale(v,.5)))),contraction(xyz,[1,1]));
}
close(0.05*contraction(bent,[2,2]),0.6);
// Four-component Gram contraction with two unit embedding rows.
for(const [xyz,expected] of [[right,1.5],[bent,1.75],[bent.map(rotate).reverse(),1.75]]){
  const env=xyz.map(v=>[1,...v]);
  const d=env.flatMap(row=>env.map(other=>dot(row,other))).reduce((a,b)=>a+b,0)/4;
  close(d,expected);close(2*d-1,expected===1.5?2:2.5);
}
const r=1,rc=2,x=2*(r/rc-1)**2-1,fc=cosCut(r,rc);
const chebyshev=[1,x].map(t=>(t+1)*fc/2);
close(dot([1,4],chebyshev),1);
close(2*dot([1,2],chebyshev),1.5);
close(contraction(bent,[1,.5]),1.75);

// Periodic multigraph: enumerate distinct sender images independently by distance.
const periodic=(xs,length)=>xs.map(xi=>xs.flatMap((xj,j)=>[-1,0,1].map(k=>({j,k,d:Math.abs(xj+k*length-xi)}))).filter(e=>e.d>0 && e.d<1.1));
const sigmoid=t=>1/(1+Math.exp(-t));
const cgcnnReadout=(xs,length)=>{
  const graph=periodic(xs,length);
  const hidden=graph.map(edges=>1+edges.length*sigmoid(0)*Math.log1p(Math.exp(Math.log(Math.expm1(2)))));
  return .2*hidden.reduce((s,v)=>s+v,0)/hidden.length-.1;
};
assert.deepEqual(periodic([0,1],2)[0].map(e=>[e.j,e.k]),[[1,-1],[1,0]]);
close(cgcnnReadout([0,1],2),.5);close(4*cgcnnReadout([0,1,2,3],4),2);
// Compute all directed messages from the old node states, then reduce.
const star=[[0,1],[0,2],[1,0],[2,0]],features=[1,2,2];
const predict=f=>{
  const updated=features.slice();
  for(const [i,j] of star) updated[i]+=features[j]*f;
  return .1*updated.reduce((sum,x)=>sum+x,0);
};
close(predict(.25),.65);close(predict(.5),.8);
for(const [xyz,expected] of [[right,0],[bent,.5]]){
  const angular=dot(...xyz)/(norm(xyz[0])*norm(xyz[1]));
  close(2*.5*angular,expected);
  close(.1*(.2+angular),.1*(.2+expected));
  close(dot(scale(xyz[0],-1),xyz[1]),-expected);
}
// Spherical-Bessel and quintic-cutoff triplet channel in M3GNet equations (2,3).
const cutoff=t=>1-10*t**3+15*t**4-6*t**5;
const bessel1=x=>Math.sin(x)/(x*x)-Math.cos(x)/x;
const triple=xyz=>bessel1(4.493409457909064*0.5)*Math.sqrt(3/(4*Math.PI))*dot(...xyz)*sigmoid(0)*cutoff(.5)**2;
close(triple(right),0);close(triple(bent),.01322307854166426);
close(.2+0.5*triple(bent)*sigmoid(triple(bent)),.20332762554272346);
close(cutoff(1),0);

// The five special course-code references in the two inserted notes resolve.
for(const [id,block] of [['07a','f7ac2bc4'],['07a','4b1528ca'],['07a','732c4634'],['07b','10a70bc5'],['07b','aecf431d']]){
  assert.ok(read('./data/'+id+'.json').cells.some(c=>c.id===block && c.kind==='code'));
}
console.log('Part III: 11 bilingual model lessons, 33 cells, figure ownership, original code links and 11 independently calculated examples passed.');
