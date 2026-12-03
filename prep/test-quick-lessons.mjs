import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
import {quickLessons} from './quick-lessons.mjs';
import {renderQuickFigure} from './quick-figures.mjs';

const require=createRequire(import.meta.url);
const ids=['energy','learning','symmetry','descriptors','messages','direction','validation'];
assert.deepEqual(quickLessons.map(l=>l.id),ids);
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
  assert.equal(unit.sections.filter(s=>s.figure).length,1);
  assert.ok(unit.links.length>=1&&unit.links.length<=2);
  for(const ref of unit.links){
    assert.match(ref.href,/^#\/prep\?chapter=[\w-]+$/);
    assert.ok(existsSync(new URL('../fullbook/assets/chapter-'+ref.href.split('=').at(-1)+'.js',import.meta.url)),ref.href);
  }
  const pairs=[unit.title,unit.question,...unit.sections.flatMap(s=>[s.title,...s.paragraphs]),...unit.links.map(l=>l.label)];
  for(const p of pairs){assert.match(p.zh,/\p{Script=Han}/u);assert.match(p.en,/[A-Za-z]/);assert.doesNotMatch(p.en,/\p{Script=Han}/u)}
  for(const lang of ['zh','en']){
    const svg=renderQuickFigure(unit.id,lang);
    assert.match(svg,/<svg\b[^>]*role="img"/);assert.match(svg,/<title id="[^"]+">.+?<\/title>/);assert.match(svg,/<desc id="[^"]+">.+?<\/desc>/);
    assert.match(svg,/viewBox="0 0 320 /);assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b|<(?:image|script|foreignObject|animate)\b|on(?:click|load)=|<a\b/);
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
console.log('Seven bilingual readings, fourteen accessible SVGs, '+Object.keys(inline).length+' inline and '+Object.keys(display).length+' display expressions; Morse, one-step update, Cartesian forces, descriptors, graph, directional features and holdout checks passed.');

