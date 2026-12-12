// Merge only known synonyms. A PES slice and an array slice are distinct concepts.
const aliases=new Map([
  ['形状','数组形状'],['雅可比','雅可比矩阵'],['梯度力','保守力'],
  ['角阶 ℓ','角阶'],['宇称 p','宇称'],['CG 系数','耦合系数']
]);
const keywords={
  '平均绝对误差':['mean absolute error'],
  '均方根误差':['root mean square error','root-mean-square error'],
  '海森矩阵':['Hessian matrix','黑塞矩阵','Hesse matrix','vibrational modes'],
  '周期镜像':['periodic images','periodic replica','周期副本'],
  '反向传播':['backprop','back propagation'],'特殊正交群':['special orthogonal group'],
  '球谐函数':['spherical harmonic','Y_lm'],'消息传递':['message-passing','MPNN'],
  '数据泄漏':['data leakage','data leak','数据泄露'],'势能面':['PES'],
  '耦合系数':['CG coefficients']
};
const destinations={
  '1.1':'ml-1','1.2':'ml-1','1.3':'ml-3','2.1':'01a','2.2':'01a','2.3':'01b',
  '3.1':'energy.2','3.2':'ml-5','3.3':'validation.3',
  '4.1':'ml-1','4.2':'energy.1','4.3':'energy.3',
  '5.1':'validation.1','5.2':'validation.1','5.3':'validation.2',
  '6.1':'svd','6.2':'ml-2','6.3':'ml-5',
  '7.1':'ml-1','7.2':'03a','7.3':'08c',
  '8.1':'01b','8.2':'01a','8.3':'02a','9.1':'02b','9.2':'02b','9.3':'05b',
  '10.1':'03a','10.2':'03a','10.3':'04','11.1':'05a','11.2':'05b','11.3':'ml-4',
  '12.1':'10a','12.2':'10b','12.3':'ml-5'
};
const specific={
  '海森矩阵':'hessian','稳定性':'hessian','特征值':'hessian','特征向量':'hessian','二阶导数':'hessian',
  '保守力':'ml-5','等变性':'symmetry.3','正交投影':'svd','投影':'svd','投影系数':'svd',
  '周期镜像':'periodic','分数坐标':'05a','晶胞':'05a','周期边界':'05a','镜像偏移':'05a',
  '半径图':'ml-3','发送节点／接收节点':'ml-3','相对位移':'ml-3',
  '原子中心对称函数':'model-acsf-bpnn','功率谱':'model-soap-gap','邻居密度':'model-soap-gap',
  '严格局域':'09a','严格局域边环境':'09a','三元组':'07b','等变消息':'08a',
  '感受野':'messages.2','轴向量':'direction.3','极向量':'direction.1',
  '角向分辨率':'02b','勒让德多项式':'02b','角动量耦合':'angular',
  '中心差分':'validation.3','参数梯度':'ml-2','反向传播':'ml-2','能量零点':'energy.3',
  '自动微分':'08c','力标签':'ml-1','自适应矩估计':'08c','小批量':'08c'
};
export function conceptTarget(name,origin){
  const key=specific[name]||destinations[origin];
  if(!key)throw Error('No course reading for '+name+' ('+origin+')');
  if(key==='periodic')return '#/prep?chapter=ml-3&cell=ml-3-periodic';
  if(['hessian','svd','angular'].includes(key))return '#/prep?view=resources&topic='+key;
  if(key.includes('.')){
    const [unit,section]=key.split('.');
    return '#/quickstart?unit='+unit+'&section=s'+section;
  }
  return '#/prep?chapter='+key;
}
const fold=value=>String(value??'').normalize('NFKC').toLowerCase()
  .replace(/\\ell\b|ℓ/g,'l').replace(/\\hat\b|̂/g,'')
  .replace(/[\\\s_{}$^()·‐‑–—-]/g,'');
export function indexTerms(glossary,translations){
  const byName=new Map();
  for(const [zh,en,symbol,definition,origin] of glossary){
    const name=aliases.get(zh)||zh;
    const english=translations[zh+'|'+en];
    if(!english)throw Error('Missing definition for '+zh);
    if(!byName.has(name))byName.set(name,{name,names:new Set(),symbols:new Set(),words:[],origin});
    const entry=byName.get(name);
    entry.names.add(zh);
    entry.names.add(en);
    if(symbol)entry.symbols.add(symbol);
    entry.words.push(definition,english);
    if(!entry.en||(name===zh&&zh!==entry.zh)){
      Object.assign(entry,{zh,en,definition,english,origin});
    }
  }
  return Array.from(byName.values(),entry=>{
    const fields=[...entry.names,...entry.symbols,...(keywords[entry.name]||[])];
    const labels=fields.map(fold);
    const body=entry.words.map(fold);
    const href=conceptTarget(entry.name,entry.origin);
    return {...entry,href,labels,body};
  });
}
export function searchTerms(entries,value){
  const q=fold(value);
  if(!q)return entries;
  function score({labels,body}){
    if(labels.includes(q))return 3;
    if(labels.some(label=>label.includes(q)))return 2;
    return body.some(text=>text.includes(q))?1:0;
  }
  return entries.map(entry=>({entry,rank:score(entry)})).filter(x=>x.rank)
    .sort((a,b)=>b.rank-a.rank).map(x=>x.entry);
}
