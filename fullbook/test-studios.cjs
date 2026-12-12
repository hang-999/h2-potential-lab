const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {readStudio} = require('./studio-build.cjs');
const {runInNewContext} = require('node:vm');
const models=require('./model-catalog.json');
const root=path.join(__dirname,'..'), all={};
const focus=process.argv.filter(a=>a.startsWith('--only=')).map(a=>a.slice(7));
for(const model of models.filter(m=>!focus.length||focus.includes(m.id))){
  const {def,js,defaults}=readStudio(root,model.id);
  assert.ok(def.steps.length>=4 && def.exercises.length>=2 && def.exercises.length<=3,model.id);
  assert.ok(Object.keys(def.checks).length,model.id+' reference');
  for(const item of [def.question,def.prereq,def.source.location,...def.steps.flatMap(s=>[s.title,s.body]),...def.exercises.flatMap(e=>[e.q,e.a])]){
    assert.ok(item.zh?.trim() && item.en?.trim() && item.zh!==item.en,model.id+' bilingual');
  }
  const calculate=runInNewContext(js+';calculate',{});
  const cases=[{...defaults}];
  for(const c of def.controls) {
    assert.ok(c.step>0&&c.min<=c.value&&c.value<=c.max&&c.max>c.min,model.id+' '+c.key);
    const n=Math.round((c.max-c.min)/c.step);
    for(const i of new Set([0,Math.round(n*.25),Math.round(n*.5),Math.round(n*.75),n])){
      cases.push({...defaults,[c.key]:Math.min(c.max,Number((c.min+i*c.step).toFixed(10)))});
    }
  }
  const rows=cases.map(p=>{
    const values={...calculate({...p})};
    assert.deepEqual(Object.keys(values).sort(),def.outputs.map(o=>o.key).sort(),model.id);
    for(const [k,v] of Object.entries(values))assert.ok(Number.isFinite(v),model.id+' '+k+' '+JSON.stringify(p));
    return {p,values};
  });
  for(const [key,target] of Object.entries(def.checks)){
    const v=rows[0].values[key];
    assert.ok(Math.abs(v-target)<2e-8+2e-7*Math.max(Math.abs(v),Math.abs(target)),model.id+' '+key+' '+v+' != '+target);
  }
  assert.ok(rows.some(r=>Object.keys(r.values).some(k=>Math.abs(r.values[k]-rows[0].values[k])>1e-7)),model.id+' no response');
  all[model.id]=rows;
  if(!process.argv.includes('--json')){
    const nb=JSON.parse(fs.readFileSync(path.join(__dirname,'resources','model-notebooks',model.id+'.ipynb')));
    const run=nb.cells.find(c=>c.id==='evaluate');
    assert.match(run.outputs[0].text.join(''),/:/);
    const n=require('./course-map.cjs').getChapter(model.chapter).number;
    assert.ok(nb.cells[0].source.join('').startsWith('# '+n+' '),model.id+' notebook numbering');
  }
}
if(process.argv.includes('--json'))process.stdout.write(JSON.stringify(all));
else console.log(Object.keys(all).length+' bilingual model studios, '+Object.values(all).flat().length+' input cases; finite outputs, analytic checkpoints and executed notebooks.');
// The two pilot lessons vary geometry independently of the global coordinate frame.
if (!process.argv.includes('--json')) {
  const get = id => runInNewContext(readStudio(root,id).js + ';calculate',{});
  const near = (x, y, tol=1e-10) => assert.ok(Math.abs(x-y)<tol, `${x} vs ${y}`);
  const deep = get('deeppot'), vec = get('painn');
  const d = (r, angle, rotation=0) => deep({r, angle, rotation});
  near(d(1,90).d00, 1.5);
  near(d(1,60).d00, 1.75);
  near(d(1,90,90).b0x, -1);
  near(d(1,90,90).b0y, 1);
  for (const r of [1,1.2,1.7,2.1,2.51]) for (const angle of [60,90,120]) {
    const original = d(r,angle), rotated = d(r,angle,45);
    near(original.d10,rotated.d10);
    near(original.energy,rotated.energy);
    near(rotated.force,rotated.forceFD,2e-8);
  }
  const a = vec({angle:90,rotation:0,gate:1}), b = vec({angle:90,rotation:90,gate:1});
  near(a.vx,1); near(a.vy,1); near(b.vx,-1); near(b.vy,1);
  near(b.energy,0.2*(2.5+Math.sqrt(2)));
  near(a.energy,b.energy); near(b.residual,0);
  const bent = vec({angle:60,rotation:0,gate:1});
  near(bent.inner,6); near(bent.energy,0.2*(3+Math.sqrt(3)));
  // The first plot must answer the question without requiring a different input or output.
  const axes = require('./studio-axes.cjs');
  assert.deepEqual(Object.keys(axes).sort(),models.map(m=>m.id).sort());
  assert.deepEqual(axes.gmnn,{x:'rotation',y:'qxx'});
  assert.deepEqual(axes.equiformerv2,{x:'context',y:'alpha2'});
  const gm = get('gmnn'), square = readStudio(root,'gmnn').defaults;
  const tilted = gm({...square,rotation:45});
  near(gm(square).qxx,2); near(tilted.qxx,1); near(tilted.qxz,-1);
  near(gm(square).contraction,8); near(tilted.contraction,8);
  near(gm({morph:100,rotation:45}).contraction,16/3);
  const attention = get('equiformerv2'), p = readStudio(root,'equiformerv2').defaults;
  const initial=attention(p), changed=attention({...p,context:2});
  near(initial.logit1,changed.logit1); near(changed.alpha1+changed.alpha2,1);
  near(initial.alpha2,0.1869891540535895); near(changed.alpha2,0.19176939229087442);
  const soap=get('soap-gap'), query=readStudio(root,'soap-gap').defaults;
  const fit=soap(query), test=soap({...query,angle:75});
  near(fit.alpha1,0.35); near(fit.alpha2,-0.15); near(fit.alpha1+fit.alpha2,0.2);
  near(fit.energy,0.1888); near(test.energy,0.19764132949557547);
}
