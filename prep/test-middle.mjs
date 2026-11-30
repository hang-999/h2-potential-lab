import assert from 'node:assert/strict';
import {lessons, labs} from './middle.mjs';

const defaults = activity => Object.fromEntries(activity.controls.map(c=>[c.key,c.value]));
function evaluate(activity, override={}){
  const result=activity.run({...defaults(activity),...override});
  assert(result.svg.includes('<svg') && !/NaN|Infinity/.test(result.svg));
  assert(result.explanation.length>15 && result.metrics.length>=2);
  return Object.fromEntries(result.metrics);
}
const byId=id=>lessons.find(l=>l.id===id);
assert.equal(lessons.length,12);
assert.equal(labs.length,4);
for(const lesson of lessons){
 assert(lesson.derivation.length>=3 && lesson.worked.length>=2 && lesson.quiz.options.length===lesson.quiz.feedback.length);
 for(const control of lesson.activity.controls)
  for(const value of control.options || [control.min,control.max])evaluate(lesson.activity,{[control.key]:value});
}
const study=(id,s)=>evaluate(byId(id).activity,s);
assert.equal(study('5.1')['方差 / Å²'],'0.005');
assert.equal(study('5.3')['MAE / eV'],'0.1');
const split=study('5.2',{'mode':'连续时间块'});
assert.equal(split['覆盖外的评估帧'],'8 / 12');
assert.equal(study('6.1',{lambda:2}).w,'1');
assert.equal(study('6.2')['h=tanh z'],'0');
assert.equal(study('6.3')['当前位置和权重的 ∂L/∂w'],'-0.53125');
assert.equal(study('6.3',{steps:1})['w · 当前'],'1.0531');
assert.equal(study('6.3',{steps:1,optimizer:'Adam'})['w · 当前'],'1.1');
assert.equal(study('7.1')['R[i,α] / Å'],'1.5');
assert.equal(study('7.2',{receiver:1,source:2})['内积 d·d / Å²'],'3.25');
assert(Math.abs(Number(study('7.3')['绝对误差 / (eV/Å)']))<1e-8);
assert.equal(study('8.1',{order:'先反射再转动'})['A、B、C 各去哪个原位置'],'B，A，C');
assert.equal(study('8.2')['有向体积（0o）'],'-1');
assert.equal(study('8.2')['按轴向规则的误差'],'0');
assert.equal(study('8.3')['共有的分量数 M(2ℓ+1)'],6);
for(const lab of labs)evaluate(lab.activity);
console.log('Modules 5–8: 12 lessons, 4 experiments, control extremes and numerical examples passed.');
