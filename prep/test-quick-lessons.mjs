import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
import {quickLessons} from './quick-lessons.mjs';
import {renderQuickFigure, renderQuickIllustration} from './quick-figures.mjs';

const require=createRequire(import.meta.url);
const ids=['energy','learning','symmetry','descriptors','messages','direction','validation'];
assert.deepEqual(quickLessons.map(l=>l.id),ids);
const expectedFigures=[['energy'],['learning'],['symmetry'],['descriptors','density'],['topology','messages'],['direction','parity'],['trajectory','validation']];
const registered=quickLessons.flatMap(unit=>unit.sections.filter(section=>section.figure).map(section=>section.figure));
assert.equal(new Set(registered).size,11);
const approx=(actual,expected,tol=1e-9)=>assert.ok(Math.abs(actual-expected)<=tol*(1+Math.abs(expected)),actual+' vs '+expected);
const derivative=(fn,x,h=1e-5)=>(fn(x+h)-fn(x-h))/(2*h);
const lessonText=(id,lang)=>quickLessons.find(l=>l.id===id).sections.flatMap(s=>s.paragraphs.map(p=>p[lang])).join(' ');
const math=require('./quick-math.cjs');
const {inline,display}=JSON.parse(math(quickLessons));
for(const snippet of Object.values(inline).concat(Object.values(display))){
  assert.match(snippet,/<math\b/);
  assert.doesNotMatch(snippet,/<merror\b|class="(?:math-error|formula-error)"/);
}
for(const unit of quickLessons){
  assert.ok(unit.sections.length>=3);
  const figureIds=unit.sections.filter(s=>s.figure).map(s=>s.figure);
  const lessonIndex=ids.indexOf(unit.id);
  assert.deepEqual(figureIds,expectedFigures[lessonIndex]);
  assert.ok(unit.links.length>=1&&unit.links.length<=2);
  for(const ref of unit.links){
    assert.match(ref.href,/^#\/prep\?chapter=[\w-]+$/);
    assert.ok(existsSync(new URL('../fullbook/assets/chapter-'+ref.href.split('=').at(-1)+'.js',import.meta.url)),ref.href);
  }
  const pairs=[unit.title,unit.question,...unit.sections.flatMap(s=>[s.title,...s.paragraphs]),...unit.links.map(l=>l.label)];
  for(const p of pairs){assert.match(p.zh,/\p{Script=Han}/u);assert.match(p.en,/[A-Za-z]/);assert.doesNotMatch(p.en,/\p{Script=Han}/u)}
  for(const lang of ['zh','en']){
    for(const [i,figure] of figureIds.entries()){
      const number=(lessonIndex+1)+'.'+(i+1);
      const svg=renderQuickIllustration(figure,lang,number);
      assert.ok(svg.includes('data-quick-figure="'+figure+'"')&&svg.includes((lang==='en'?'Figure ':'图 ')+number+' · '));
      assert.match(svg,/<svg\b[^>]*role="img"/);assert.match(svg,/<title id="[^"]+">.+?<\/title>/);assert.match(svg,/<desc id="[^"]+">.+?<\/desc>/);
      assert.match(svg,/viewBox="0 0 320 /);assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b|<(?:image|script|foreignObject|animate)\b|on(?:click|load)=|<a\b/);
    }
    const text=lessonText(unit.id,lang);
    assert.ok(text.length>300);
  }
  assert.notEqual(renderQuickFigure(unit.id,'en'),renderQuickFigure(unit.id,'zh'));
}
assert.equal(renderQuickFigure('unknown','en'),'');
const D=4.748, a=1.944, re=.7417, rStar=re+Math.log(2)/a;
const energy=r=>D*((1-Math.exp(-a*(r-re)))**2-1);
const force=r=>{const q=Math.exp(-a*(r-re));return -2*D*a*q*(1-q)};
for(const [q,fr] of [[1.5,1.5*D*a],[.5,-.5*D*a]]){
  const r=re-Math.log(q)/a;approx(energy(r),-3.561);approx(force(r),fr);
  approx(-derivative(energy,r),fr,2e-8);
}
approx(force(re),0);approx(energy(re),-D);approx(force(.55),12.10138108544323);
for(const lang of ['zh','en'])assert.ok(lessonText('validation',lang).includes(force(.55).toFixed(2)));

// A single readout weight is shared across all separations; compare parameter and coordinate derivatives.
const y=r=>(energy(r)+D)/D;
const pred=(v,r)=>v*Math.tanh(a*(r-rStar)+Math.log(3)/2);
const loss=v=>(pred(v,rStar)-y(rStar))**2/2;
approx(y(rStar),.25);approx(pred(1,rStar),.5);
const gradient=derivative(loss,1),v=1-gradient;
approx(gradient,.125);approx(v,.875);approx(pred(v,rStar),.4375);approx(loss(v),.017578125);
approx(-derivative(r=>D*(pred(1,r)-1),rStar),-.75*D*a);
for(const r of [.8,rStar,1.4])approx(pred(v,r)-pred(1,r),(v-1)*pred(1,r));

// The trimer force comes from the full Cartesian energy, not just an angle-coordinate formula.
const dot=(u,v)=>u.reduce((s,x,j)=>s+x*v[j],0);
const norm=u=>Math.sqrt(dot(u,u));
const add=(u,v)=>u.map((x,i)=>x+v[i]);
const minus=(u,v)=>u.map((x,i)=>x-v[i]);
const bondLength=1.5;
const geometry=t=>[[0,0,0],[bondLength,0,0],[bondLength*Math.cos(t),bondLength*Math.sin(t),0]];
const rotate=([x,y,z])=>[-y,x,z];
function triEnergy([o,h1,h2]){const u=minus(h1,o),v=minus(h2,o);return (norm(u)-bondLength)**2+(norm(v)-bondLength)**2+.5*(dot(u,v)/(norm(u)*norm(v))+.5)**2}
const cartForces=g=>g.map((row,i)=>row.map((_,j)=>-derivative(delta=>{const coords=g.map(p=>p.slice());coords[i][j]+=delta;return triEnergy(coords)},0)));
for(const [deg,e] of [[60,.5],[90,.125],[120,0]]){
  const g=geometry(deg*Math.PI/180);approx(triEnergy(g),e);approx(triEnergy(g.map(rotate)),e);
  const f=cartForces(g),f2=cartForces(g.map(rotate));f.map(rotate).forEach((p,i)=>p.forEach((x,j)=>approx(x,f2[i][j],1e-8)));
  approx(triEnergy([g[0],g[2],g[1]]),e);
  if(deg===90){approx(f[2][0],-1/3,1e-8);approx(f2[2][1],-1/3,1e-8)}
}

// Evaluate the displayed radial feature, angle factor and third distance independently.
const fc=(r,c=3)=>r<c?(1+Math.cos(Math.PI*r/c))/2:0;
function fingerprint(t){
  const [o,u,v]=geometry(t),ru=norm(minus(u,o)),rv=norm(minus(v,o)),d=norm(minus(u,v));
  const c=dot(u,v)/(ru*rv);
  return [Math.exp(-((ru-bondLength)**2))*fc(ru)+Math.exp(-((rv-bondLength)**2))*fc(rv),
    1+c,d];
}
for(const [t,v,d] of [[Math.PI/3,1.5,bondLength],[2*Math.PI/3,.5,bondLength*Math.sqrt(3)]]){
  const [rad,ang,side]=fingerprint(t);approx(rad,1);approx(ang,v);approx(side,d);
  for(const lang of ['zh','en'])assert.ok(renderQuickFigure('descriptors',lang).includes(side.toFixed(3)+' Å'));
}
const graph=(coords,cut)=>coords.flatMap((u,i)=>coords.flatMap((v,j)=>i!==j&&norm(minus(u,v))<cut?[[i,j]]:[]));
const order=[1,0,2]; // H1, O, H2.
const chain=graph(order.map(i=>geometry(2*Math.PI/3)[i]),2.0);
assert.equal(chain.length,4);assert.equal(graph(geometry(Math.PI/3),2.0).length,6);
function round(h){const out=h.slice();for(const [j,i] of chain)out[i]+=.5*h[j];return out}
assert.deepEqual(round([1,2,1]),[2,3,2]);assert.deepEqual(round(round([1,2,1])),[3.5,5,3.5]);
approx(round(round([1,2,2]))[0]-3.5,.25);
const u=[1,0,0],v0=[0,1,0],sum=add(u,v0);
assert.deepEqual(rotate(sum),add(rotate(u),rotate(v0)));approx(dot(sum,sum),2);
const unitDirection=vec=>vec.map(x=>x/norm(vec));
const bent=add(u,unitDirection(geometry(Math.PI/3)[2]));approx(dot(bent,bent),3);
const clip=v=>v.map(x=>Math.max(0,x));assert.notDeepEqual(rotate(clip(sum)),clip(rotate(sum)));
const residuals=[.01,-.01,.02],rmse=r=>norm(r)/Math.sqrt(r.length);
approx(rmse(residuals),Math.sqrt(.0002));approx(residuals.reduce((s,x)=>s+Math.abs(x),0)/3,1/75);
assert.equal(rmse([...residuals,-.20]).toFixed(5),'0.10075');
// Evaluate the geometry actually drawn, independently of the plotting functions.
const markup=id=>renderQuickFigure(id,'en');
function marked(svg,id) {
  const pattern=new RegExp('<g data-mark="'+id+'">([\\s\\S]*?)<\\/g>');
  const match=svg.match(pattern);assert.ok(match,'Missing plotted mark '+id);return match[1];
}
function attribute(tag,name){const hit=tag.match(new RegExp('(?:^|\\s)'+name+'="([^"]+)"'));assert.ok(hit,'Missing '+name);return hit[1];}
const lineVector=tag=>['x1','y1','x2','y2'].map(k=>Number(attribute(tag,k)));
const direction2=v=>[v[2]-v[0],v[3]-v[1]];
const circleXY=tag=>['cx','cy'].map(k=>Number(attribute(tag,k)));
const plotPoints=tag=>attribute(tag,'points').split(' ').map(s=>s.split(',').map(Number));
const plain=tag=>tag.replace(/<[^>]*>/g,'');
const closeTo=(a,b,tolerance)=>assert.ok(Math.abs(a-b)<=tolerance,a+' vs '+b);

// 1. Read tangent slopes in physical units from the two SVG line segments.
const energyPlot=markup('energy');
for(const [key,q] of [['short',1.5],['long',.5]]){
  const [dx,dy]=direction2(lineVector(marked(energyPlot,'tangent-'+key)));
  const rr=re-Math.log(q)/a;
  const drawnSlope=-(dy*10.1/128)/(dx*2.4/262);
  closeTo(drawnSlope,derivative(energy,rr),.005);
  const [cx,cy]=circleXY(marked(energyPlot,'point-'+key));
  closeTo(.30+(cx-40)*2.4/262,rr,1e-5);closeTo(4.8-(cy-37)*10.1/128,energy(rr),.0001);
}
const [minimumX]=circleXY(marked(energyPlot,'minimum'));closeTo(.3+(minimumX-40)*2.4/262,re,1e-5);

// 2. Three shared x coordinates and distinct y readings, plus trajectory vs vertical update arrows.
const learningPlot=markup('learning');
for(const [key,val] of [['target',.25],['old',.5],['new',.4375]]){
  const [x,y]=circleXY(marked(learningPlot,'prediction-'+key));
  closeTo(.75+(x-43)*.70/251,rStar,1e-5);closeTo(.96-(y-42)/100,val,2e-5);
}
for(const [x,y] of plotPoints(marked(learningPlot,'coordinate-change'))){
  const rr=.75+(x-43)*.7/251;
  closeTo(.96-(y-42)/100,pred(1,rr),3e-5);
}
const wDir=direction2(lineVector(marked(learningPlot,'weight-change')));assert.ok(wDir[0]===0&&wDir[1]>0);

// 3. The force before and after a rigid rotation must use the same graphical scale.
const symPlot=markup('symmetry');
const fv=direction2(lineVector(marked(symPlot,'force-before'))),rot=direction2(lineVector(marked(symPlot,'force-after')));
approx(norm(fv),norm(rot));assert.ok(fv[0]<0&&rot[1]>0);approx(rot[0],fv[1]);approx(rot[1],-fv[0]);

// 4a. Distances read from the molecular triangles use the same scale as the trimer.
const radialPlot=markup('descriptors');
for(const deg of [60,120]){
  const g=geometry(deg*Math.PI/180),vec=direction2(lineVector(marked(radialPlot,'third-side-'+deg)));
  closeTo(norm(vec)*bondLength/40,norm(minus(g[1],g[2])),.0001);
}
const descriptorFormula=quickLessons.find(l=>l.id==='descriptors').sections.map(s=>s.formula).filter(Boolean).join(' ');
assert.ok(descriptorFormula.includes('j\\in\\mathcal N_i'));
const noSelf=graph([[0,0,0],[1.5,0,0]],3);
assert.ok(noSelf.every(([i,j])=>i!==j));assert.equal(noSelf.filter(([,i])=>i===0).length,1);

// 4b. Every rendered contour endpoint must lie near the requested density level.
const rhoPlot=markup('density');
for(const [xOffset,degrees] of [[6,60],[166,120]]){
  const H=geometry(degrees*Math.PI/180).slice(1);
  const density=(x,y)=>H.reduce((sum,[hx,hy])=>sum+.5*Math.exp(-((x-hx)**2+(y-hy)**2)/(.5)),0);
  const actual=marked(rhoPlot,'field-'+degrees);
  const paths=[...actual.matchAll(/<path[^>]+>/g)].map(hit=>hit[0]);assert.equal(paths.length,2);
  for(const [i,p] of paths.entries()){
    const level=Number(attribute(p,'data-rho'));assert.equal(level,[.10,.25][i]);
    const points=[...attribute(p,'d').matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)];
    assert.ok(points.length>70);
    for(const [,sx,sy] of points)closeTo(density((Number(sx)-xOffset-62)/27,(117-Number(sy))/27),level,.0035);
  }
  const m=H[0].map((q,j)=>(q+H[1][j])/2),dmid=density(m[0],m[1]);
  assert.ok(rhoPlot.includes('ρ(◇) = '+dmid.toFixed(3)));assert.equal(dmid>.25,degrees===60);
}

// 5a. Edges, aggregate discontinuity and the periodic exception for nonzero image shifts.
const topPlot=markup('topology');
const eRead=edges=>{const h=[2,1,1],out=h.slice();for(const [j,i] of edges)out[i]+=.5*h[j];return out.reduce((s,x)=>s+x,0)};
for(const deg of [60,120]){
  const g=geometry(deg*Math.PI/180),edges=graph(g,2);
  const drawn=[...topPlot.matchAll(new RegExp('data-mark="pair-'+deg+'-(\\d)-(\\d)"','g'))].map(m=>[+m[1],+m[2]]);
  assert.equal(drawn.length*2,edges.length);
  assert.ok(drawn.every(([i,j])=>edges.some(([a,b])=>a===i&&b===j)));
}
const critical=2*Math.asin(2/(2*bondLength));
approx(critical*180/Math.PI,83.6206297915572);assert.equal(eRead(graph(geometry(critical-1e-5),2)),8);assert.equal(eRead(graph(geometry(critical+1e-5),2)),7);
const periodicOneAtomImages=[-1,0,1].filter(shift=>shift!==0&&Math.abs(shift*1.5)<2);
assert.deepEqual(periodicOneAtomImages,[-1,1]);

// 5b. Reconstruct each visible graph row from its input.
const msgPlot=markup('messages');
let states=[1,2,1];
for(let step=0;step<3;step++){for(let n=0;n<3;n++)assert.equal(Number(plain(marked(msgPlot,'state-'+step+'-'+n))),states[n]);states=round(states);}

// 6. Polar-vector rotation and mirror behavior differ from the axial cross-product law.
const dirPlot=markup('direction');
const from=direction2(lineVector(marked(dirPlot,'vector-before'))),to=direction2(lineVector(marked(dirPlot,'vector-after')));
assert.deepEqual(to,[from[1],-from[0]]);approx(norm(to),norm(from));
const parityPlot=markup('parity');
const Q=([x,y,z])=>[-x,y,z],cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
const ex=[1,0,0],ey=[0,1,0],ez=[0,0,1];
for(const [kind,old,newV] of [['polar',ez,Q(ez)],['axial',cross(ex,ey),cross(Q(ex),Q(ey))]]){
  for(const [label,v] of [['original',old],['mirror',newV]]){
    const [x,y]=direction2(lineVector(marked(parityPlot,kind+'-'+label)));approx(x,0);approx(y,-25*v[2]);
  }
}

// 7a. Training and validation interleave in one timeline. The second has a real gap.
const splitPlot=markup('trajectory');
const classes=row=>Array.from({length:12},(_,j)=>plain(marked(splitPlot,'frame-'+row+'-'+(j+1))));
const mixed=classes(0),blocked=classes(1);
assert.ok(mixed.some((x,i)=>x==='V'&&mixed[i-1]==='T'));
assert.deepEqual(blocked,['T','T','T','T','T','T','T','–','–','V','V','V']);
assert.equal(mixed.filter(x=>x==='V').length,blocked.filter(x=>x==='V').length);

// 7b. The three marked residuals are in range, the triangle is below the shortest training bond.
const valPlot=markup('validation'),residualFromY=y=>.06-(y-39)*.30/131,rFromX=x=>.48+(x-47)*1.02/253;
const heldOut=[0,1,2].map(id=>{const [x,y]=circleXY(marked(valPlot,'validation-'+id)),r=rFromX(x);assert.ok(r>.80&&r<1.40);return residualFromY(y)});
closeTo(rmse(heldOut),.01414213562,2e-6);
const probe=plotPoints(marked(valPlot,'probe'));closeTo(rFromX(probe[0][0]),.55,1e-5);closeTo(residualFromY(probe[0][1]+5),-.20,2e-6);

console.log('Seven bilingual readings, eleven original figures in both languages, '+Object.keys(inline).length+' inline and '+Object.keys(display).length+' display expressions; all plotted geometry, numerical values and split membership verified.');

