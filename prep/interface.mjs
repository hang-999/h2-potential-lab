import {renderReader,disposeFullBook} from '../reader/reader.mjs';
import {advanced} from './catalog.mjs';
import {quickLessons} from './quick-lessons.mjs';
import {quickAssets,quickMatches,renderQuick,disposeQuick} from './quick-reader.mjs';
import {priorDestination,legacyDestination} from './quick-links.mjs';
import {formatMathText} from './math-format.mjs';



const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bySlug=new Map(quickLessons.map(l=>[l.id,l]));
const relatedBooks={'03a':'张量积与收缩','02a':'表示与宇称','02b':'球谐展开','04':'等变线性层与门控'};
function ln(id){const dest=priorDestination(id),q=new URLSearchParams(dest.split('?')[1]);const title=bySlug.get(q.get('unit'))?.title.zh||relatedBooks[q.get('chapter')];return title?'<a href="'+safe(dest)+'">'+safe(title)+'</a>':'';}
const list=items=>'<ol>'+items.map(x=>'<li>'+formatMathText(x)+'</li>').join('')+'</ol>';
const detail=(title,body)=>'<details><summary>'+safe(title)+'</summary>'+body+'</details>';
const notebookFiles=['01-geometry','02-force','03-training','04-harmonics','05-product','06-message'];
const notebooks=['数组几何','坐标求力与差分','最小训练循环','球谐与换基','张量积与门控','等变消息层'];
let embedded;
function assets(){return embedded??=JSON.parse(document.getElementById('prep-assets').textContent);}
const fold=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\\\s_{}$^()·]/g,'').replaceAll('ell','l').replaceAll('ℓ','l').replaceAll('hat','').replaceAll('̂','');
function lookup(q){
 const query=fold(q);
 const entries=quickAssets().glossary.filter(t=>!query||t.slice(0,4).some(v=>fold(v).includes(query))).sort((a,b)=>Number(fold(b[0])===query)-Number(fold(a[0])===query));
 const matching=query?quickMatches(q):[];
 return entries.map(([zh,en,sym,def,id])=>'<article class="fc-hit"><h3>'+safe(zh)+' <small>'+safe(en)+'</small></h3><code>'+formatMathText(sym)+'</code><p>'+formatMathText(def)+'</p><p>'+ln(id)+'</p></article>').join('')+
 (matching.length?'<h3>相关课程</h3><ul>'+matching.map(({lesson:l,section})=>'<li><a href="#/quickstart?unit='+l.id+(section?'&amp;section='+section:'')+'">'+safe(l.title.zh)+'</a>'+'</li>').join('')+'</ul>':'')+
 (!entries.length&&!matching.length?'<p>未找到匹配。试试“球谐”“宇称”“gradient”。</p>':'');
}
const findPage=()=>'<h1>公式与术语检索</h1><label class="fc-search">输入中英文术语或公式符号<input type="search" placeholder="例如　球谐 / Y_l / gradient" data-search></label><div data-results></div>';
function resources(){
 return '<h1>练习与资源</h1><p><a href="#/prep?view=lookup">公式与术语</a> · <a href="#/reading">图神经网络阅读馆</a> · <a href="#/prep?chapter=bibliography">文献与说明</a></p><h2>进阶选读</h2>'+advanced.map(t=>detail(t.title,'<p>'+safe(t.question)+'</p><p>相关概念 '+[...new Set(t.prior.map(ln))].join(' · ')+'</p>'+list(t.steps)+'<p>'+formatMathText(t.example)+'</p><strong>'+formatMathText(t.task)+'</strong>'+detail('核对思路',formatMathText(t.answer)))).join('')+'<h2>本地 Notebook</h2><p>下载后在支持相应依赖的 Python 环境中打开。先补全练习，再运行参考解与数值检查。</p><div class="fc-links">'+notebookFiles.map((f,i)=>'<a data-notebook="'+i+'" href="prep/notebooks/'+encodeURIComponent(f)+'.ipynb" download>'+(i+1)+'　'+notebooks[i]+' ↓</a>').join('')+'</div><p><a href="fullbook/resources/model-notebooks.zip" download>19 本模型 Notebook（ZIP）</a> · <a href="#/prep?chapter=bibliography">教材来源与归档下载</a></p><h2>配套实验与参考资料</h2><p><a href="COURSE-REVIEW.html">24 节新增课程逐课诊断 · Course review (中文)</a></p><p><a href="#/moments">矩与多体基</a> · <a href="#/vectors">向量消息</a></p>';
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
export function disposeFoundations(root){disposeQuick();disposeFullBook();if(root){root.onclick=null;root.onchange=null;root.oninput=null;delete root.dataset.readerId;}}
export function renderFoundations(root,params){
 const view=params.get('view');
 if(!['lesson','lab','view','unit'].some(k=>params.has(k))){disposeQuick();renderReader(root,params);return;}
 if (!['quickstart','resources','lookup'].includes(view)) {
   location.replace(legacyDestination(params));return;
 }
 disposeFoundations(root);
 root.innerHTML='<div class="fc-body"></div>';
 const body=root.querySelector('.fc-body');
 if(view==='quickstart'){renderQuick(body,params);return;}
 if(view==='resources'){document.title='练习与资源 · MLIP双语交互课程';body.innerHTML=resources();body.onclick=downloadOfflineNotebook;return;}
 document.title='公式与术语 · MLIP双语交互课程';body.innerHTML='<a href="#/prep?view=resources">← 练习与资源</a>'+findPage();
 const input=body.querySelector('[data-search]');input.value=params.get('q')||'';
 const update=()=>body.querySelector('[data-results]').innerHTML=lookup(input.value);
 input.oninput=()=>{const q=new URLSearchParams({view:'lookup'});if(input.value)q.set('q',input.value);history.replaceState(history.state,'','#/prep?'+q);update()};update();
}
