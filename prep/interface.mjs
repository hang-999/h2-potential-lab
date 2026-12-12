import definitionsEn from './glossary-en.json';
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
function lookup(q){
 terms??=indexTerms(quickAssets().glossary,definitionsEn);
 const entries=searchTerms(terms,q);
 const matches=q.trim()?quickMatches(q):[];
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
   '<input type="search" placeholder="'+tr('例如  球谐、周期镜像、Hessian、RMSE','Try spherical harmonics, periodic image, Hessian or RMSE')+'" data-search></label><div data-results></div>';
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
function resources(selected){
 const notebookRows=exercises.map(([file,zh,enName,desc,enDesc],i)=>
   '<li><a data-notebook="'+i+'" href="prep/notebooks/'+encodeURIComponent(file)+'.ipynb" download><span>'+tr(zh,enName)+'</span><small>'+tr(desc,enDesc)+'</small><span class="fc-download">'+tr('下载','Download')+' ↓</span></a></li>').join('');
 return '<h1>'+tr('练习与资源','Exercises and resources')+'</h1>'+
   '<p class="fc-intro">'+tr('查阅概念、推导关键公式，或用本地 Notebook 独立复算课程示例。','Look up concepts, follow a derivation or reproduce an example in a local notebook.')+'</p>'+
   '<nav class="fc-resource-nav" aria-label="'+tr('课程资源','Course resources')+'">'+
    '<a href="#/prep?view=lookup">'+tr('公式与术语','Equations and terms')+'</a>'+
    '<a href="#/reading">'+tr('图神经网络阅读馆','Graph neural network reading room')+'</a>'+
    '<a href="#/prep?chapter=bibliography">'+tr('文献与说明','References and credits')+'</a></nav>'+
   '<section><h2>'+tr('进阶选读','Further study')+'</h2><p class="fc-intro">'+tr('六个推导专题，每节都包含算例、思考题和解答。','Six derivations, each with a worked example and a question with a solution.')+'</p>'+topicList(selected)+'</section>'+
   '<section><h2>'+tr('编程练习','Coding exercises')+'</h2><p class="fc-intro">'+tr('下载后用 Jupyter 打开。前三本使用 PyTorch，后三本还需要 e3nn。每本都附有参考解和数值检查。','Open the downloaded files in Jupyter. The first three use PyTorch and the last three also require e3nn. Each includes a solution and numerical checks.')+'</p>'+
   '<ol class="fc-notebooks">'+notebookRows+'</ol></section>'+
   '<section><h2>'+tr('模型与课程资料','Model and course materials')+'</h2>'+
   '<div class="fc-related-links"><a href="fullbook/resources/model-notebooks.zip" download>'+tr('19 本模型 Notebook（ZIP）','19 model notebooks (ZIP)')+'</a>'+
   '<a href="#/prep?chapter=setup">'+tr('本地环境配置','Local setup')+'</a>'+
   '<a href="#/prep?chapter=bibliography">'+tr('教材来源与归档下载','Course sources and archives')+'</a>'+
   '<a href="COURSE-REVIEW.html'+(en()?'?lang=en':'')+'">'+tr('24 讲课程审阅记录','Review of 24 lessons')+'</a></div></section>'+
   '<section><h2>'+tr('配套实验','Related experiments')+'</h2><div class="fc-related-links">'+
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
   if(!restoreLanguage&&topicKeys.includes(selected)){
     const topic=body.querySelector('[data-topic="'+selected+'"]');
     requestAnimationFrame(()=>{
       if(topic.isConnected)topic.scrollIntoView({block:'start',behavior:'instant'});
     });
   }
   return;
 }
 document.title=tr('公式与术语 · MLIP双语交互课程','Equations and terms · MLIP');
 body.innerHTML='<a class="fc-back" href="#/prep?view=resources">← '+tr('练习与资源','Exercises and resources')+'</a>'+findPage();
 const input=body.querySelector('[data-search]');
 input.value=params.get('q')||'';
 const update=()=>body.querySelector('[data-results]').innerHTML=lookup(input.value);
 input.oninput=()=>{
   const q=new URLSearchParams(location.hash.split('?')[1]);
   if(input.value)q.set('q',input.value);else q.delete('q');
   history.replaceState(history.state,'','#/prep?'+q);
   update();
 };
 update();
}
