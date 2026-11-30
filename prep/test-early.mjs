import assert from 'node:assert/strict';
import {lessons, labs} from './early.mjs';

const defaults = activity => Object.fromEntries(activity.controls.map(c => [c.key, c.value]));
function execute(activity, overrides={}) {
  const data=activity.run({...defaults(activity),...overrides});
  assert(data.metrics.length>=2);
  assert(data.svg.includes('role="img"'));
  assert(!/NaN|undefined|Infinity/.test(JSON.stringify(data)));
  return Object.fromEntries(data.metrics);
}
for(const {activity} of [...lessons,...labs]) {
  execute(activity);
  for(const control of activity.controls) {
    for(const value of control.options ?? [control.min,control.max]) execute(activity,{[control.key]:value});
  }
}
assert.equal(lessons.length,12);assert.equal(labs.length,4);
assert.deepEqual(lessons.map(l=>l.id),Array.from({length:12},(_,i)=>Math.floor(i/3)+1+'.'+(i%3+1)));
const study=(id,params)=>execute(lessons.find(l=>l.id===id).activity,params);
assert.equal(study('1.1',{x:.5,unit:'nm'})['势能 U'],'0.25 eV');
assert.equal(study('1.3',{i:2,j:3,dx:1})['d² / Å²'],'12');
assert.equal(study('2.1',{theta:-90,length:2})['(a×b)z / Å²'],'-2');
assert.equal(study('2.2',{theta:90,op:'先 R 再 S'})['Q(1,1,0)'],'(1, 1, 0)');
assert.equal(study('2.2',{theta:90,op:'先 S 再 R'})['Q(1,1,0)'],'(-1, -1, 0)');
assert.equal(study('2.3',{theta:90,mode:'基底'})['当前基下 v 的坐标'],'(1, -2)');
assert.equal(study('3.2',{x:1,y:.5,theta:-45,h:.2})['方向导数 / eV·Å⁻¹'],'0');
const derivative=study('3.3',{r:1.3,exponent:-4,shift:'0'});
assert(Math.abs(Number(derivative['解析力 / eV·Å⁻¹'])-Number(derivative['差分力 / eV·Å⁻¹']))<1e-7);
assert.equal(study('4.1',{xj:.9,n:-1,L:3})['有向位移 / Å'],'-0.6');
const testLab=(index,params)=>execute(labs[index].activity,params);
assert.equal(testLab(0,{dy:1})['距离 / Å'],testLab(0,{dy:0})['距离 / Å']);
assert.equal(testLab(1,{mirror:'x 翻号'})['叉积 z 分量'],'-1');
assert(Number(testLab(2,{exp:-2})['中心差分绝对误差'])<1e-12);
const shifted=testLab(3,{r:1.2,deg:105,shift:'5'});
assert.equal(shifted['能量 / eV'],'5.04');assert.equal(shifted['伸缩广义力 / eV·Å⁻¹'],'-0.4');
console.log('Passed units, distances, frames, finite differences, stationary points and generalised forces across 16 experiments.');
