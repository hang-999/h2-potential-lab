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
