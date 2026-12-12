const transitions=require('./lecture-transitions.cjs');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {esc} = require('../reader/markdown.cjs');
const studioMath = require('./studio-mathml.json');
const models = require('./model-catalog.json');
const axes = require('./studio-axes.cjs');

const langPair = fn => Object.fromEntries(['zh','en'].map(lang => [lang,fn(lang)]));
const route = model => '#/prep?chapter='+encodeURIComponent(model.chapter)+'&amp;cell='+encodeURIComponent(model.id);
const bridges = {
  'acsf-bpnn':['沿用 II 篇的半径图，留下中心与两条等长键。先改变夹角，再判断哪些分量能把两幅构型分开。','Keep the radius graph from Part II and two equal central bonds. Bend them and ask which components distinguish the geometries.'],
  'soap-gap':['ACSF 为距离和角度逐个选函数。若把同样的邻居铺成一团连续密度，该怎样比较两个原子环境？','ACSF chose separate distance and angle functions. If the same neighbors form a smooth density, how can two environments be compared?'],
  'linear-ace':['SOAP 比较两份密度的相似程度。这次固定同一局域构型，把密度组合写成设计矩阵的一行，直接求能量系数。','SOAP compared two local densities. Here, products of one density become a design row whose fitted coefficients predict energy.'],
  'deeppot':['前一章固定基函数、拟合读出。现在允许距离嵌入参与学习，再看两条等长键的角度在哪一次乘法中出现。','The previous model fitted a readout on fixed basis functions. Let the distance embedding learn and locate the multiplication that sees the angle between equal bonds.'],
  'eann':['DeepPot-SE 把带方向的行做收缩。这里先把邻居的轨道振幅相加，再平方。两个邻居之间的交叉项来自哪一步？','DeepPot-SE contracted directional rows. Here orbital amplitudes add before squaring. Which operation creates the cross term between two neighbors?'],
  'gmnn':['EANN 中的一阶轨道能感知方向，但对称邻域的一阶和可能为零。用相同键长构造两种这样的一阶简并环境。','First-order orbital amplitudes carry direction, yet their sum can vanish by symmetry. Construct two equal-radius environments with this degeneracy.'],
  'nep3':['几何矩收缩给出了旋转不变量。现在追踪一个元素对的展开系数，找出它怎样进入径向和角向描述符。','Moment contraction supplied invariants. Now follow an element-pair expansion coefficient through the radial and angular descriptors.'],
  'cgcnn':['从按中心生成描述符转到沿边发送消息。进入晶胞后，先列清同一邻居编号对应的不同周期镜像。','Move from a descriptor per center to messages per edge. In a crystal, enumerate the periodic images that share one neighbor index.'],
  'schnet':['CGCNN 让邻居特征经过门控。换成连续距离滤波后，逐边检查一个距离怎样改变各特征通道。','CGCNN gated neighbor features. With continuous distance filters, trace how one distance changes each feature channel.'],
  'dimenet':['沿用 SchNet 的两条等长中心键，先画出实际存在的边，再跟踪进入下一条有向边的角度。','Keep the two equal bonds from SchNet. Draw the edges actually present, then follow the angle feeding the next directed edge.'],
  'm3gnet':['把 DimeNet 中的三元组写成索引表，观察三体信息在 M3GNet 中先写入哪条键，又怎样到达节点。','Index the triplets used in DimeNet. Which bond first receives three-body information in M3GNet, and how does it reach a node?'],
  'painn':['III 篇用距离与夹角构造标量。保留弯键构型，这次让每个原子携带一支初始为零的向量。','Part III built scalars from distances and angles. Keep the bent geometry and give each atom an initially zero vector.'],
  'nequip':['PaiNN 传递标量和向量。加入二阶特征后，要先确定哪些输入、方向和输出类型允许耦合。','PaiNN propagated scalars and vectors. Adding degree two requires deciding which input, direction and output types can couple.'],
  'allegro':['NequIP 更新节点后，下一层可以接收多跳信息。改为追踪中心的一条有向边，检查移动截断外原子的后果。','A second NequIP layer can receive multi-hop information. Follow one centered directed pair and move an atom beyond the center cutoff.'],
  'mace':['用本篇 ACE 数学准备中的密度系数构造消息。改变乘积的阶数与增加一层传播，是两项不同的实验。','Use the density coefficients from the ACE prerequisite to build a message. Varying product order and adding a message layer are two distinct experiments.'],
  'escn':['前面按角动量规则耦合特征。把一条边放到局域轴上，观察同一卷积在哪些磁分量之间仍需计算。','Earlier models coupled features by angular momentum. Align an edge to a local axis to see which magnetic components still need to interact.'],
  'equiformerv2':['沿用 eSCN 的边轴计算，再引入一个接收原子的两条入边。怎样为两条等变消息分配标量权重？','Retain the edge-frame operation from eSCN and take two edges into one receiver. How should scalar attention weights multiply their equivariant values?'],
  'esen':['从注意力与非线性回到一个物理问题：若读出的是能量，当一条边消失时，坐标导数能否连续？','After attention and nonlinearities, return to a physical question: if the readout is energy, does its coordinate derivative remain continuous as an edge disappears?'],
  'uma':['eSEN 讨论同一物理任务中的光滑能量。这里固定原子几何，改变任务条件，并观察哪些有效权重需要重算。','eSEN studied smooth energy for a given physical task. Hold geometry fixed, change the task conditions, and identify which effective weights must be recomputed.']
};
function readStudio(root,id) {
  const base=path.join(root,'fullbook','studios',id);
  const read=ext=>fs.readFileSync(base+ext,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').trim();
  const def=JSON.parse(read('.json')), js=read('.js'), python=read('.py').split(/^if __name__ == ["']__main__["']:/m)[0].trimEnd();
  const defaults=Object.fromEntries(def.controls.map(c=>[c.key,c.value]));
  const plot=axes[id];
  const control=def.controls.find(c=>c.key===plot?.x);
  if(!control || !def.outputs.some(o=>o.key===plot.y)) throw Error(id+' invalid default plot');
  const calculate=vm.runInNewContext(js+'\ncalculate', {}, {timeout:1000});
  const result=calculate(defaults);
  for (const output of def.outputs) if(!Number.isFinite(result[output.key]))throw Error(id+' invalid '+output.key);
  const count=Math.round((control.max-control.min)/control.step);
  const values=Array.from({length:count+1},(_,i)=>{
    const x=Number((control.min+i*control.step).toFixed(10));
    return calculate({...defaults,[plot.x]:x})[plot.y];
  });
  if(!values.every(Number.isFinite)||Math.max(...values)-Math.min(...values)<1e-10){
    throw Error(id+' invalid or flat default response '+plot.x+' → '+plot.y);
  }
  return {def,js,python,defaults,result};
}
function paragraph(value) {
  return esc(String(value)).split(/\n\s*\n/).map(s=>'<p>'+s+'</p>').join('');
}
function attachStudio(root,lesson,model) {
  const {def,python}=readStudio(root,model.id);
  const md=(suffix,html)=>({id:model.id+'-'+suffix,kind:'markdown',studioCell:true,html:langPair(html)});
  const idx=models.indexOf(models.find(m=>m.id===model.id)), prev=models[idx-1];
  for(const [i,lang] of ['zh','en'].entries()) {
    const host=transitions.embedded[model.id];
    const link=host ? '<a href="#/prep?chapter='+model.chapter+'&amp;cell='+host[0]+'">'+(i?'Preceding derivation':'前一段推导')+'</a>' : prev ? '<a href="'+route(prev)+'">'+esc(prev.title)+'</a>' : '<a href="#/prep?chapter=06a">II.3</a>';
    const bridge='<div class="studio-opening"><p>'+link+' · '+esc(host?host[2+i]:bridges[model.id][i])+'</p><p><strong>'+esc(def.question[lang])+'</strong></p><p class="studio-prereq">'+esc(def.prereq[lang])+'</p></div>';
    lesson.cells[0].html[lang]=lesson.cells[0].html[lang].replace(/(<\/h[1-4]>)/i,'$1'+bridge);
    if(host)lesson.cells.at(-1).html[lang]+='<p><a href="#/prep?chapter='+model.chapter+'&amp;cell='+host[1]+'">'+esc(host[4+i])+'</a></p>';
  }
  const equations=new Map(studioMath[model.id]);
  const turn=transitions.turns[model.id];
  const cells=def.steps.map((step,i)=>md('derive-'+(i+1),l=>'<h3>'+esc(step.title[l])+'</h3>'+(turn[0]===i+1?'<p class="concept-bridge">'+esc(turn[l==='zh'?1:2])+'</p>':'')+paragraph(step.body[l])+(equations.get(i)||'')));
  cells.push(md('paper',l=>'<p><a target="_blank" rel="noopener noreferrer" href="'+esc(def.source.url)+'">'+esc(def.source.label)+'</a> · '+esc(def.source.location[l])+'</p>'));
  cells.push(md('experiment',l=>'<h3>'+(l==='zh'?'改变输入，核对中间量':'Change an input and check the intermediates')+'</h3><div data-model-studio="'+model.id+'"></div><p><a download href="fullbook/resources/model-notebooks/'+model.id+'.ipynb">'+(l==='zh'?'下载本课双语 Python Notebook':'Download this bilingual Python notebook')+'</a> · <a download href="fullbook/resources/model-notebooks.zip">'+(l==='zh'?'全部 19 课':'All 19 notebooks')+'</a></p>'));
  const nbPath=path.join(root,'fullbook','resources','model-notebooks',model.id+'.ipynb');
  const notebook=JSON.parse(fs.readFileSync(nbPath,'utf8'));
  if (def.steps[0].fragment) {
    const [opening, worked, closing] = lesson.cells;
    const [paper, experiment] = cells.slice(-2);
    function code(id, suffix) {
      const c = notebook.cells.find(item => item.id === id);
      if (c?.cell_type !== 'code') throw Error(model.id + ': missing executable cell ' + id);
      return {id:model.id+'-'+suffix, kind:'code', studioCell:true, source:c.source.join(''),
        upstream:c.outputs.map(o=>({kind:'text',name:o.name,text:o.text.join('')}))};
    }
    const path = [opening, md('geometry',l=>'<h2>'+esc(def.geometry.title[l])+'</h2>'+paragraph(def.geometry.body[l])), code('inputs', 'inputs')];
    for (const [i, step] of def.steps.entries()) {
      if (i === 2) path.push(worked);
      path.push(cells[i], code('operator-'+(i+1), 'step-'+(i+1)+'-code'),
                md('observe-'+(i+1), l => paragraph(step.observe[l])));
    }
    const tasks = md('problems', l => '<h3>'+(l==='zh'?'纸笔、代码与迁移练习':'Calculation, code and transfer')+'</h3>'+
      def.exercises.map((e,i)=>'<p><strong>'+(i+1)+'.</strong> '+esc(e.q[l])+'</p><details class="full-solution"><summary>'+
        (l==='zh'?'核对计算与解释':'Check your work')+'</summary>'+paragraph(e.a[l])+'</details>').join(''));
    path.push(paper, experiment, code('evaluate', 'python'), tasks, closing);
    lesson.cells = path;
    return lesson;
  }
  const input=notebook.cells.find(c=>c.id==='inputs'), run=notebook.cells.find(c=>c.id==='evaluate');
  const source=python+'\n\n'+input.source.join('')+'\n'+run.source.join('');
  cells.push({id:model.id+'-python',kind:'code',studioCell:true,source,upstream:run.outputs.map(o=>({kind:'text',name:'stdout',text:o.text.join('')}))});
  cells.push(md('problems',l=>'<h3>'+(l==='zh'?'检验与迁移':'Checks and transfer')+'</h3>'+def.exercises.map((e,i)=>'<p><strong>'+(i+1)+'.</strong> '+esc(e.q[l])+'</p><details class="full-solution"><summary>'+(l==='zh'?'核对答案':'Check your answer')+'</summary>'+paragraph(e.a[l])+'</details>').join('')));
  const end=lesson.cells.findIndex(c=>c.id===model.id+'-check');
  lesson.cells.splice(end<0?lesson.cells.length:end,0,...cells);
  return lesson;
}
function studioScripts(root, asset) {
  for (const {id} of models) {
    const {def,js}=readStudio(root,id);
    const config=JSON.stringify({controls:def.controls,outputs:def.outputs});
    asset('studio-'+id,'(function(){\n'+js+'\n(globalThis.MLIP_STUDIOS ||= Object.create(null))['+JSON.stringify(id)+']={...'+config+',calculate};\n})();\n');
  }
}
module.exports={attachStudio,studioScripts,readStudio};
