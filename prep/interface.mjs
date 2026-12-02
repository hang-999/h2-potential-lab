import {renderReader,disposeFullBook} from '../reader/reader.mjs';
import {lessons as early,labs as earlyLabs} from './early.mjs';
import {lessons as middle,labs as middleLabs} from './middle.mjs';
import {lessons as late,labs as lateLabs} from './late.mjs';
import {terms,advanced} from './catalog.mjs';
import {makeGlossary,termName} from './glossary.mjs';
import {pptLessons} from './ppt-lessons.mjs';
import {renderPptGuide,legacyUnit} from './ppt-guide.mjs';
import {formatMathText} from './math-format.mjs';



export const lessons=[...early,...middle,...late], labs=[...earlyLabs,...middleLabs,...lateLabs];
const glossary=makeGlossary(lessons,terms);
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const href=(key,id)=>'#/prep?'+key+'='+encodeURIComponent(id);
const ln=id=>{const unit=legacyUnit(id),l=pptLessons.find(x=>x.id===unit);return l?'<a href="#/prep?view=handbook&amp;unit='+unit+'">'+safe(l.title.zh)+'</a>':'';};
const list=items=>'<ol>'+items.map(x=>'<li>'+formatMathText(x)+'</li>').join('')+'</ol>';
const detail=(title,body)=>'<details><summary>'+safe(title)+'</summary>'+body+'</details>';
const notebookFiles=['01-geometry','02-force','03-training','04-harmonics','05-product','06-message'];
const notebooks=['数组几何','坐标求力与差分','最小训练循环','球谐与换基','张量积与门控','等变消息层'];
let embedded;
function assets(){return embedded??=JSON.parse(document.getElementById('prep-assets').textContent);}
function nav(){return '<nav class="fc-nav" aria-label="课程阅读"><a href="#/prep">模型与算法讲义</a><a href="#/prep?view=handbook">课件导学</a><a href="#/prep?view=lookup">公式与术语</a><a href="#/prep?view=resources">推导与练习册</a></nav>';}
const fold=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\\\s_{}$^()·]/g,'').replaceAll('ell','l').replaceAll('ℓ','l').replaceAll('hat','').replaceAll('̂','');
function lookup(q){
 const query=fold(q);
 const entries=glossary.entries.filter(t=>!query||t.slice(0,4).some(v=>fold(v).includes(query))).sort((a,b)=>Number(fold(b[0])===query)-Number(fold(a[0])===query));
 const matching=pptLessons.filter(l=>query&&fold([l.title.zh,l.title.en,l.question.zh,l.question.en,...l.steps.map(s=>s.title.zh)].join(' ')).includes(query));
 return entries.map(([zh,en,sym,def,id])=>'<article class="fc-hit"><h3>'+safe(zh)+' <small>'+safe(en)+'</small></h3><code>'+formatMathText(sym)+'</code><p>'+formatMathText(def)+'</p><p>'+ln(id)+'</p></article>').join('')+
 (matching.length?'<h3>相关课程</h3><ul>'+matching.map(l=>'<li>'+'<a href="#/prep?view=handbook&amp;unit='+l.id+'">'+safe(l.title.zh)+'</a>'+'</li>').join('')+'</ul>':'')+
 (!entries.length&&!matching.length?'<p>未找到匹配。试试“球谐”“宇称”“gradient”。</p>':'');
}
const findPage=()=>'<h1>公式与术语检索</h1><label class="fc-search">输入中英文术语或公式符号<input type="search" placeholder="例如　球谐 / Y_l / gradient" data-search></label><div data-results></div>';
function resources(){
 return '<h1>推导与编程练习</h1><h2>进阶选读</h2>'+advanced.map(t=>detail(t.title,'<p>'+safe(t.question)+'</p><p>相关课件导学 '+t.prior.map(p=>ln(p)).join(' · ')+'</p>'+list(t.steps)+'<p>'+formatMathText(t.example)+'</p><strong>'+formatMathText(t.task)+'</strong>'+detail('核对思路',formatMathText(t.answer)))).join('')+'<h2>本地 Notebook</h2><p>下载后在支持相应依赖的 Python 环境中打开。先补全练习，再运行参考解与数值检查。</p><div class="fc-links">'+notebookFiles.map((f,i)=>'<a data-notebook="'+i+'" href="prep/notebooks/'+encodeURIComponent(f)+'.ipynb" download>'+(i+1)+'　'+notebooks[i]+' ↓</a>').join('')+'</div><h2>配套实验与参考资料</h2><p><a href="COURSE-REVIEW.html">24 节新增课程逐课诊断 · Course review (中文)</a></p><p><a href="#/moments">矩与多体基</a> · <a href="#/vectors">向量消息</a></p><p><a href="#/prep?chapter=bibliography">文献与说明 →</a></p>';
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
export function disposeFoundations(root){disposeFullBook();if(root){root.onclick=null;root.onchange=null;root.oninput=null;delete root.dataset.readerId;}}
export function renderFoundations(root,params){
 if(!['lesson','lab','view','unit'].some(k=>params.has(k))){renderReader(root,params);return;}
 disposeFoundations(root);
 root.innerHTML=nav()+'<div class="fc-body"></div>';
 const body=root.querySelector('.fc-body'),view=params.get('view');
 if(view==='lookup'){document.title='公式与术语 · MLIP双语交互课程';body.innerHTML=findPage();const input=body.querySelector('[data-search]');input.value=params.get('q')||'';const update=()=>body.querySelector('[data-results]').innerHTML=lookup(input.value);input.oninput=update;update();}
 else if(view==='resources'){document.title='推导与练习册 · MLIP双语交互课程';body.innerHTML=resources();body.onclick=downloadOfflineNotebook;}
 else renderPptGuide(body,params);
}
