import definitionsEn from './glossary-en.json';
import {courseIcon as icon} from '../course-icons.js';
import catalog from '../fullbook/model-catalog.json';
import book from '../fullbook/course-map.cjs';
import {advancedEn} from './advanced-en.mjs';
const en=()=>document.documentElement.lang==='en';
const tr=(zh,english)=>en()?english:zh;
import {renderReader,disposeFullBook} from '../reader/reader.mjs';
import {advanced} from './catalog.mjs';
import {quickLessons} from './quick-lessons.mjs';
import {quickAssets,quickMatches,renderQuick,disposeQuick} from './quick-reader.mjs';
import {indexTerms,searchTerms} from './resource-index.mjs';
import {legacyDestination} from './quick-links.mjs';
import {formatMathText} from './math-format.mjs';



const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const topicKeys=['svd','hessian','laplacian','angular','basis','magnetism'];
const exercises=[
 ['01-geometry','数组几何','Array geometry','由坐标构造边向量，核对距离与索引顺序。','Build edge vectors and check distances and index order.'],
 ['02-force','坐标求力与差分','Forces and finite differences','对比能量的自动微分与中心差分，检查力的符号。','Check the force sign against a central difference of energy.'],
 ['03-training','最小训练循环','A minimal training loop','计算均方损失，反向传播并提交一次权重更新。','Evaluate a mean squared error, backpropagate and update the weights.'],
 ['04-harmonics','球谐与换基','Spherical harmonics and change of basis','用同一单位方向检验一阶球谐的分量顺序和归一化。','Check component order and normalization for a unit direction.'],
 ['05-product','张量积与门控','Tensor products and gates','拆解外积，比较标量门控和逐分量激活。','Decompose an outer product and compare a gate with componentwise activation.'],
 ['06-message','等变消息层','An equivariant message layer','构造消息并检查旋转前后特征的变换。','Construct messages and test how the outputs transform under rotation.']
];
const notebookFiles=exercises.map(x=>x[0]);
let embedded,terms,chapterTitles;
function assets(){return embedded??=JSON.parse(document.getElementById('prep-assets').textContent);}
function related(href){
 const p=new URLSearchParams(href.split('?')[1]), lang=en()?'en':'zh';
 const chapter=p.get('chapter'),topic=p.get('topic'),unit=p.get('unit');
 let text;
 if(chapter){
   chapterTitles??=new Map(JSON.parse(document.getElementById('fb-catalog').textContent).chapters.map(c=>[c.id,c]));
   const book=chapterTitles.get(chapter);
   const heading=book?.outline.find(h=>h.cell===p.get('cell'))||book?.outline[0];
   if(!heading)throw Error('Missing resource chapter '+chapter);
   const title=heading.title[lang].replace(/^(?:第\s*\d+[a-z]?\s*课|Lesson\s+\d+[a-z]?)\s*[:：·]\s*/i,'');
   text=[heading.number,title].filter(Boolean).join(' · ');
 }else if(topic){
   const i=topicKeys.indexOf(topic);
   text=tr(advanced[i].title,advancedEn[i].title);
 }else if(unit){
   const index=Number(p.get('section')?.slice(1))-1;
   const lesson=quickLessons.find(l=>l.id===unit);
   text=(lesson.sections[index]||lesson).title[lang];
 }
 return '<a href="'+safe(href)+'">'+safe(text)+'</a>';
}
function lookup(q,subject){
 terms??=indexTerms(quickAssets().glossary,definitionsEn);
 const entries=searchTerms(terms,q).filter(e=>subject==='all'||categoryOf(e)===subject);
 const matches=q.trim()&&subject==='all'?quickMatches(q):[];
 const items=entries.map(entry=>{
   const heading=en()?entry.en:entry.name;
   const symbol=[...entry.symbols].filter(s=>s!==heading).join(' · ');
   return '<article class="fc-hit"><h3>'+safe(heading)+' <small>'+safe(en()?entry.name:entry.en)+'</small></h3>'+
     (symbol?'<div class="fc-term-symbol">'+formatMathText(symbol)+'</div>':'')+
     '<p>'+formatMathText(en()?entry.english:entry.definition)+'</p>'+
     '<p class="fc-related">'+related(entry.href)+'</p></article>';
 }).join('');
 const count=tr('共 '+entries.length+' 个概念',entries.length+(entries.length===1?' concept':' concepts'));
 const quick=matches.map(({lesson,section})=>related('#/quickstart?unit='+lesson.id+(section?'&section='+section:'')));
 return '<p class="fc-count" aria-live="polite">'+count+'</p>'+items+
   (quick.length?'<h2>'+tr('快速入门中的相关段落','Related passages in Quick start')+'</h2><div class="fc-related-links">'+quick.join('')+'</div>':'')+
   (!entries.length&&!quick.length?'<p>'+tr('没有匹配项。可尝试更短的词或常用符号，如“梯度”或 RMSE。','No results. Try a shorter term or a symbol such as RMSE.')+'</p>':'');
}
function findPage(){
 return '<h1>'+tr('公式与术语检索','Equations and terminology')+'</h1><label class="fc-search">'+tr('搜索中文、英文或公式符号','Search by term or mathematical symbol')+
   '<input type="search" placeholder="'+tr('例如  球谐、周期镜像、Hessian、RMSE','Try spherical harmonics, periodic image, Hessian or RMSE')+'" data-search></label>'+
   '<div class="fc-subjects" role="group" aria-label="'+tr('按领域筛选','Filter by subject')+'">'+subjects.map(([key,zh,eng])=>'<button type="button" data-subject="'+key+'">'+tr(zh,eng)+'</button>').join('')+'</div><div data-results></div>';
}
const topicReadings=[
 ['#/prep?chapter=model-linear-ace','#/prep?chapter=ml-2'],
 ['#/quickstart?unit=energy&section=s3','#/prep?chapter=ml-5'],
 ['#/prep?chapter=02b','#/prep?chapter=model-soap-gap'],
 ['#/prep?chapter=02a','#/prep?chapter=03a'],
 ['#/prep?chapter=02b','#/prep?chapter=03a'],
 ['#/quickstart?unit=direction&section=s3','#/prep?chapter=02a']
];
function topicList(selected){
 return advanced.map((original,i)=>{
   const t=en()?advancedEn[i]:original;
   const title=safe(t.title),question=safe(t.question);
   return '<details class="fc-topic" data-topic="'+topicKeys[i]+'"'+(selected===topicKeys[i]?' open':'')+'>'+
     '<summary>'+title+'<span>'+question+'</span></summary>'+
     '<ol>'+t.steps.map(x=>'<li>'+formatMathText(x)+'</li>').join('')+'</ol>'+
     '<p class="fc-example">'+formatMathText(t.example)+'</p><p><strong>'+formatMathText(t.task)+'</strong></p>'+
     '<details class="fc-solution"><summary>'+tr('核对思路','Check the reasoning')+'</summary><p>'+formatMathText(t.answer)+'</p></details>'+
     '<div class="fc-related-links">'+topicReadings[i].map(related).join('')+'</div></details>';
 }).join('');
}
const groups=[
 ['math','variable','数学专题','Mathematical topics','从投影到角动量','Projection to angular momentum'],
 ['code','notebook-pen','编程练习','Programming','6 本基础与 19 本模型练习','6 foundations and 19 models'],
 ['terms','search','术语与公式','Terms and equations','按概念、符号和领域查找','Search by concept, symbol or field'],
 ['reading','book-open','延伸阅读','Further reading','交互文章、论文与资料','Articles, papers and sources']
];
const concepts={
 'acsf-bpnn':['按元素分槽，比较径向和角向特征。','Separate species channels and compare radial and angular features.'],
 'soap-gap':['由两个参考环境的相似度求核回归系数。','Fit kernel coefficients from two reference environments.'],
 'linear-ace':['将邻居密度乘积写成线性回归的基。','Use density products as a basis for linear regression.'],
 deeppot:['由环境矩阵和距离嵌入重建描述符。','Contract the environment matrix with distance embeddings.'],
 eann:['分解轨道和的平方，找出交叉项。','Identify cross terms in a squared sum of orbitals.'],
 gmnn:['旋转高斯矩，核对张量自收缩。','Rotate a Gaussian moment and verify its self-contraction.'],
 nep3:['追踪径向和角向展开系数的影响。','Trace radial and angular expansion coefficients.'],
 cgcnn:['保留周期镜像，计算门控消息与池化。','Include periodic images in gated messages and pooling.'],
 schnet:['计算连续距离滤波器和逐通道乘积。','Evaluate a continuous distance filter and channelwise products.'],
 dimenet:['用键角调制有向边之间的消息。','Use an angle to modulate messages between directed edges.'],
 m3gnet:['从三体角度项更新键和节点。','Propagate a three-body term into edge and node updates.'],
 painn:['计算方向消息及其对标量的反馈。','Trace vector messages and their feedback into scalars.'],
 nequip:['区分不同表示的耦合路径。','Distinguish coupling paths between representations.'],
 allegro:['移动截断外的原子，核对边能与总能。','Move a distant atom and compare edge and total energies.'],
 mace:['比较显式邻居求和与密度乘积。','Compare explicit neighbour sums with density products.'],
 escn:['将特征转入边坐标系，完成运算后转回。','Transform features to an edge frame and back.'],
 equiformerv2:['计算两条入边的注意力权重。','Compute attention weights on two incoming edges.'],
 esen:['检查截断附近的能量与梯度力。','Inspect energy and gradient forces at the cutoff.'],
 uma:['检验线性专家权重的预合并。','Verify the merging of linear expert weights.']
};
const subjects=[
 ['all','全部','All'],['math','数学','Mathematics'],['physics','物理','Physics'],
 ['learning','机器学习','Machine learning'],['graphs','图网络','Graph networks']
];
function categoryOf(entry){
 const k=parseInt(entry.origin,10);
 if(['量纲','单位','无量纲','电子伏特','埃','径向力','能量零点','保守力','力标签','轴向量','极向量','角动量耦合','轨迹'].includes(entry.name))return 'physics';
 if(['批轴','原子中心对称函数','邻居密度','原子簇展开','相关阶与体阶','相关阶','等变残差','功率谱'].includes(entry.name))return 'learning';
 if(['解析梯度','爱因斯坦求和','缩并'].includes(entry.name))return 'math';
 if([11,12].includes(k))return 'graphs';
 if(k===4)return 'physics';
 return [5,6,7].includes(k)?'learning':'math';
}
function notebookInfo(stage,deps){
 return '<span class="fc-meta">'+stage+'<i aria-hidden="true"></i>'+deps+'</span>';
}
function resources(selected){
 const download='<span class="fc-download">'+tr('下载','Download')+icon('arrow-down',16)+'</span>';
 const stages=[['坐标基础','Coordinates'],['势能与力','Energy and forces'],['监督学习','Supervised learning'],['方向表示','Representations'],['等变运算','Equivariant operations'],['图网络','Graph networks']];
 const notebookRows=exercises.map(([file,zh,enName,desc,enDesc],i)=>
   '<li><a data-notebook="'+i+'" href="prep/notebooks/'+encodeURIComponent(file)+'.ipynb" download><span>'+tr(zh,enName)+'</span><small>'+tr(desc,enDesc)+'</small>'+notebookInfo(tr(...stages[i]),i<3?'PyTorch':'PyTorch + e3nn')+download+'</a></li>').join('');
 const models=part=>catalog.filter(m=>m.part===part).map(m=>{
    const display=book.notebookTitle(m.chapter,en()?'en':'zh');
    const chapter=book.getChapter(m.chapter).number;
    return '<li><a href="fullbook/resources/model-notebooks/'+m.id+'.ipynb" download><span>'+safe(display)+'</span><small>'+tr(...concepts[m.id])+'</small>'+notebookInfo(tr('学完 '+chapter+' 后','After '+chapter),tr('Python 标准库','Python standard library'))+download+'</a></li>';
 }).join('');
 const goto=(group)=>group==='terms'?'#/prep?view=lookup':'#/prep?view=resources&amp;group='+group;
 const nav=groups.map(([group,symbol,zh,name,zhInfo,info])=>'<a href="'+goto(group)+'">'+icon(symbol,22)+'<b>'+tr(zh,name)+'</b><small>'+tr(zhInfo,info)+'</small></a>').join('');
 return '<h1>'+tr('练习与资源','Exercises and resources')+'</h1>'+
   '<nav class="fc-resource-nav" aria-label="'+tr('课程资源','Course resources')+'">'+nav+'</nav>'+
   '<section class="fc-section" data-group="math"><h2>'+tr('数学专题','Mathematical topics')+'</h2><p class="fc-intro">'+tr('沿着问题读推导，每篇附有一则算例及其检验方法。','Follow each derivation from a question to a worked example and a check.')+'</p>'+topicList(selected)+'</section>'+
   '<section class="fc-section" data-group="code"><h2>'+tr('编程练习','Programming')+'</h2><p class="fc-intro">'+tr('用 Jupyter 打开下载的文件。基础练习附参考解，模型练习用简化算子复算讲义中的例子。','Open the files in Jupyter. Foundation exercises include reference solutions. Model notebooks reproduce the examples with simplified operators.')+'</p>'+
   '<div class="fc-related-links"><a href="#/prep?chapter=setup">'+tr('本地环境配置','Local setup')+'</a><a href="fullbook/resources/model-notebooks.zip" download>'+tr('下载 19 本模型 Notebook（ZIP）','Download 19 model notebooks (ZIP)')+'</a></div>'+
   '<h3>'+tr('基础练习','Foundations')+'</h3><ol class="fc-notebooks">'+notebookRows+'</ol>'+
   ['III','IV'].map(part=>'<h3>'+safe(book.getPart(part)[en()?'en':'zh'])+'</h3><ol class="fc-notebooks">'+models(part)+'</ol>').join('')+'</section>'+
   '<section class="fc-section" data-group="reading"><h2>'+tr('延伸阅读','Further reading')+'</h2>'+
   '<div class="fc-related-links"><a href="#/reading">'+tr('图神经网络阅读馆','Graph neural network reading room')+'</a><a href="#/prep?chapter=further-reading">'+tr('论文与作者实现','Papers and implementations')+'</a><a href="#/prep?chapter=bibliography">'+tr('文献与说明','References and credits')+'</a>'+
   '<a href="COURSE-REVIEW.html'+(en()?'?lang=en':'')+'">'+tr('24 讲课程审阅记录','Review of 24 lessons')+'</a></div>'+
   '<h3>'+tr('配套实验','Related experiments')+'</h3><div class="fc-related-links">'+
   '<a href="#/moments">'+tr('矩与多体基','Moments and many-body bases')+'</a><a href="#/vectors">'+tr('向量消息','Vector messages')+'</a></div></section>';
}
function downloadOfflineNotebook(event) {
 const link=event.target.closest('a[data-notebook][download]');
 if(!link || location.protocol!=='file:')return;
 event.preventDefault();
 const filename=notebookFiles[Number(link.dataset.notebook)]+'.ipynb';
 const source=assets().notebooks[filename];
 const url=URL.createObjectURL(new Blob([source],{type:'application/octet-stream'}));
 const target=document.createElement('a');
 target.href=url;
 target.download=filename;
 document.body.append(target);
 target.click();
 target.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
}
let resourceListener;
export function disposeFoundations(root){if(resourceListener){document.removeEventListener('mlip:resource-language',resourceListener);resourceListener=null;}disposeQuick();disposeFullBook();if(root){root.onclick=null;root.onchange=null;root.oninput=null;delete root.dataset.readerId;}}
export function renderFoundations(root,params,{restoreLanguage=false}={}){
 const view=params.get('view');
 if(!['lesson','lab','view','unit'].some(k=>params.has(k))){disposeQuick();renderReader(root,params);return;}
 if (!['quickstart','resources','lookup'].includes(view)) {
   location.replace(legacyDestination(params));return;
 }
 disposeFoundations(root);
 root.innerHTML='<div class="fc-body"></div>';
 const body=root.querySelector('.fc-body');
 if(view==='quickstart'){renderQuick(body,params);return;}
 body.classList.add('fc-resources');
 body.lang=en()?'en':'zh-CN';
 function onLanguage(){
   const open=[...body.querySelectorAll('details')].map(x=>x.open),y=scrollY;
   const focus=document.activeElement?.matches('[data-search]');
   renderFoundations(root,new URLSearchParams(location.hash.split('?')[1]),{restoreLanguage:true});
   root.querySelectorAll('details').forEach((el,i)=>el.open=!!open[i]);
   if(focus)root.querySelector('[data-search]')?.focus({preventScroll:true});
   scrollTo({top:y,behavior:'instant'});
 }
 resourceListener=onLanguage;document.addEventListener('mlip:resource-language',onLanguage);
 if(view==='resources'){
   const selected=params.get('topic');
   document.title=tr('练习与资源 · MLIP双语交互课程','Exercises and resources · MLIP');
   body.innerHTML=resources(selected);
   body.onclick=downloadOfflineNotebook;
   const group=params.get('group');
   if(!restoreLanguage&&(topicKeys.includes(selected)||['code','math','reading'].includes(group))){
     const topic=topicKeys.includes(selected)?body.querySelector('[data-topic="'+selected+'"]'):body.querySelector('[data-group="'+group+'"]');
     requestAnimationFrame(()=>{
       if(!topic.isConnected)return;
       const align=()=>topic.scrollIntoView({block:'start',behavior:'instant'});
       align();
       const originalY=window.scrollY;
       document.fonts?.ready.then(()=>{
         if(topic.isConnected&&Math.abs(window.scrollY-originalY)<2)align();
       });
     });
   }
   return;
 }
 document.title=tr('公式与术语 · MLIP双语交互课程','Equations and terms · MLIP');
 body.innerHTML='<a class="fc-back" href="#/prep?view=resources">← '+tr('练习与资源','Exercises and resources')+'</a>'+findPage();
 const input=body.querySelector('[data-search]');
 input.value=params.get('q')||'';
 let subject=subjects.find(s=>s[0]===params.get('subject'))?.[0]||'all';
 const update=()=>{
   for(const el of body.querySelectorAll('[data-subject]'))el.setAttribute('aria-pressed',String(el.dataset.subject===subject));
   body.querySelector('[data-results]').innerHTML=lookup(input.value,subject);
 };
 for(const el of body.querySelectorAll('[data-subject]'))el.onclick=()=>{subject=el.dataset.subject;input.oninput();};
 input.oninput=()=>{
   const q=new URLSearchParams(location.hash.split('?')[1]);
   if(input.value)q.set('q',input.value);else q.delete('q');
   if(subject==='all')q.delete('subject');else q.set('subject',subject);
   history.replaceState(history.state,'','#/prep?'+q);
   update();
 };
 update();
}
