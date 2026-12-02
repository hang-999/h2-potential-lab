import {renderReader,disposeFullBook} from '../reader/reader.mjs';
import {lessons as early,labs as earlyLabs} from './early.mjs';
import {lessons as middle,labs as middleLabs} from './middle.mjs';
import {lessons as late,labs as lateLabs} from './late.mjs';
import {modules,priorLessons,terms,advanced,readings} from './catalog.mjs';
import {makeGlossary,termName} from './glossary.mjs';
import {deeper,components} from './lesson-depth.mjs';
import {formatMathText,cleanSourceTitle} from './math-format.mjs';
import references from './course-sources.json';
import courseMap from '../fullbook/course-map.cjs';

export const lessons=[...early,...middle,...late], labs=[...earlyLabs,...middleLabs,...lateLabs];
const glossary=makeGlossary(lessons,terms);
const byId=new Map(lessons.map(l=>[l.id,l]));
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const href=(key,id)=>'#/prep?'+key+'='+encodeURIComponent(id);
const ln=(id,label)=>'<a href="'+href('lesson',id)+'">'+safe(label??byId.get(id)?.title??id)+'</a>';
const list=items=>'<ol>'+items.map(x=>'<li>'+formatMathText(x)+'</li>').join('')+'</ol>';
const detail=(title,body)=>'<details><summary>'+safe(title)+'</summary>'+body+'</details>';
const key='mlip-foundations-progress-v1';
let progress={done:[],wrong:[],last:null,diagnosed:[]}, persistent=true;
try {
 const data=JSON.parse(localStorage.getItem(key)||'{}');
 for(const k of ['done','wrong','diagnosed']) if(Array.isArray(data[k]))progress[k]=data[k].filter(id=>byId.has(id));
 if(byId.has(data.last))progress.last=data.last;
} catch {persistent=false;}
function save(){try{localStorage.setItem(key,JSON.stringify(progress));}catch{persistent=false;}}
function setFlag(field,id,on){progress[field]=progress[field].filter(v=>v!==id);if(on)progress[field].push(id);save();}
const notebookFiles=['01-geometry','02-force','03-training','04-harmonics','05-product','06-message'];
const notebooks=['数组几何','坐标求力与差分','最小训练循环','球谐与换基','张量积与门控','等变消息层'];
let embedded;
function assets(){return embedded??=JSON.parse(document.getElementById('prep-assets').textContent);}
function nav(){return '<nav class="fc-nav" aria-label="基础自学"><a href="#/prep">精读讲义</a><a href="#/prep?view=handbook">先修手册</a><a href="#/prep?view=lookup">公式与术语</a><a href="#/prep?view=diagnostic">基础诊断</a><a href="#/prep?view=resources">推导与练习册</a></nav>';}
function status(){return '<p class="fc-note">'+(persistent?'本机学习记录':'当前浏览器仅在本次打开期间保留记录')+' · 已完成 '+progress.done.length+' / 36 课 · 待复习 '+progress.wrong.length+' 课</p>';}
function moduleCard(m){
 const sub=lessons.filter(l=>Number(l.id.split('.')[0])===m.id);
 return '<article class="fc-card"><h3>'+m.id+'　'+safe(m.title)+'</h3><p>'+(sub.every(l=>progress.diagnosed.includes(l.id))?'诊断已通过 · ':'')+safe(m.goal)+'</p><p class="fc-note">先修 '+(priorLessons(m.id+'.1').map(id=>ln(id,byId.get(id).title)).join('、')||'可从本模块起步')+'</p><ul>'+sub.map(l=>'<li>'+ln(l.id,l.id+'　'+l.title)+(progress.done.includes(l.id)?'　✓':'')+'</li>').join('')+'</ul><a class="fc-link" href="'+href('lab',m.id)+'">综合实验 · '+safe(labs.find(x=>x.module==m.id)?.title)+'</a></article>';
}
function curriculumLinks(){
 const cat=JSON.parse(document.getElementById('fb-catalog').textContent);
 const foundations=cat.chapters.filter(c=>c.kind==='supplement'&&c.id.startsWith('ml-')).map(c=>'<li><a href="#/prep?chapter='+c.id+'">'+courseMap.getChapter(c.id).number+' · '+safe(c.title.zh)+'</a></li>').join('');
 return '<section class="fc-paths"><h2>序篇 · 机器学习基础</h2><ul>'+foundations+'</ul><h2>按模型学习</h2><ul><li><a href="#/prep?section=course-III">III　不变基线与几何极限 · 11 个模型与方法</a></li><li><a href="#/prep?section=course-IV">IV　现代等变原子间势 · 8 个模型</a></li></ul></section>';
}
function home(){
 return '<header class="fc-hero"><h1>机器学习势先修手册</h1><p>从读懂一个原子坐标，学到亲手验证一层等变网络。</p><div class="fc-links">'+ln(progress.last??'1.1',progress.last?'继续上次学习 →':'开始完整自学 →')+'<a href="#/prep?view=lookup">我想读懂某个公式</a><a href="#/prep?view=diagnostic">先测我的基础</a></div>'+status()+'</header>'+
 curriculumLinks()+'<h2>按先修关系学习</h2><p>从符号与单位起步。几何通向群表示和球谐，微积分通向能量与力，数组索引通向原子图。每课设计用时 20–30 分钟，包含纸笔推演和迁移题。</p>'+detail('按已有背景选择起点','<p>熟悉分子结构，想理解模型如何学习？先做 '+ln('5.2','数据划分')+'、'+ln('6.3','一次参数更新')+' 和 '+ln('7.3','自动微分')+'。</p><p>熟悉编程，想理解等变层？从 '+ln('2.3','换基')+' 到 '+ln('8.3','表示分块')+'，再用 '+ln('9.1','函数的投影')+' 进入球谐与张量积。</p>')+'<div class="fc-grid">'+modules.map(moduleCard).join('')+'</div>';
}
function sourceLinks(l){
 return (l.sources??[]).map(s=>{
 const book=references[s.book];if(!book)return '';
 const url=href('chapter',s.book)+'&amp;cell='+encodeURIComponent(s.cell);
 return '<li><a href="'+url+'">'+formatMathText(s.book+' · '+cleanSourceTitle(book.cells[s.cell]))+'</a><br><code>'+safe(book.filename+' · '+s.cell)+'</code></li>';}).join('');
}
function quiz(q){
 return '<fieldset class="fc-quiz"><legend>'+formatMathText(q.prompt)+'</legend><div class="fc-choices">'+q.options.map((o,i)=>'<button type="button" data-answer="'+i+'">'+formatMathText(o)+'</button>').join('')+'</div><p data-feedback role="status"></p></fieldset>';
}
function prerequisites(id){
 const ids=priorLessons(id);
 return ids.length?ids.map(p=>ln(p,p+' '+byId.get(p).title)).join(' · '):'起点课';
}
function lessonPage(l){
 const m=modules[Number(l.id.split('.')[0])-1], i=lessons.indexOf(l);
 const citations=sourceLinks(l);
 return '<header class="fc-title"><p>'+safe(m.title)+' / '+l.id+'</p><h1>'+safe(l.title)+'</h1><p>'+formatMathText(l.goal)+'</p></header>'+
 '<div class="fc-split"><section><h2>先作预测</h2><p>'+formatMathText(l.intro)+'</p><div data-activity></div></section><section class="fc-paper"><h2>从定义到计算</h2><p>'+formatMathText(deeper[l.id])+'</p>'+list(l.derivation)+(l.id==='10.2'?'<table class="fc-cg"><caption>两极向量耦合的九个正交投影</caption><tbody>'+components.map(([k,v])=>'<tr><th scope="row">'+safe(k)+'</th><td>'+safe(v).replace(/P([xyz]{2})/g,'P<sub>$1</sub>')+'</td></tr>').join('')+'</tbody></table>':'')+'<h3>纸笔验算</h3>'+list(l.worked)+'</section></div>'+
 '<h2>换个条件再试</h2>'+quiz(l.quiz)+detail('先修课、术语与对应资料','<p>'+prerequisites(l.id)+'</p><p>'+l.terms.map(t=>'<a href="'+href('view','lookup')+'&amp;q='+encodeURIComponent(termName(t)[0])+'">'+safe(t)+'</a>').join(' · ')+'</p>'+(citations?'<ul>'+citations+'</ul>':''))+
 '<div class="fc-links">'+(i>0?ln(lessons[i-1].id,'← 上一课'):'')+'<a href="'+href('lab',m.id)+'">本模块综合实验</a>'+(i<35?ln(lessons[i+1].id,'下一课 →'):'<a href="#/prep">返回精读讲义</a><a href="#/prep?view=handbook">先修手册</a>')+'</div>';
}
function activity(container,a) {
 const values=Object.fromEntries(a.controls.map(c=>[c.key,c.value]));
 const result=document.createElement('div');result.className='fc-result';
 container.innerHTML='<p class="fc-prompt">'+formatMathText(a.prompt)+'</p><div class="fc-controls">'+a.controls.map((c,i)=>{
 const k='fc-control-'+i,label='<span>'+safe(c.label)+'</span>';
 if(c.options)return '<label for="'+k+'">'+label+'<select id="'+k+'" data-k="'+i+'">'+c.options.map(o=>'<option'+(o===c.value?' selected':'')+'>'+safe(o)+'</option>').join('')+'</select></label>';
 return '<label for="'+k+'">'+label+' <output>'+safe(c.value)+'</output><input id="'+k+'" data-k="'+i+'" type="range" min="'+c.min+'" max="'+c.max+'" step="'+c.step+'" value="'+c.value+'"></label>';
 }).join('')+'</div>';
 container.append(result);
 function render(){
 const r=a.run({...values});
 result.innerHTML=(r.svg?'<div class="fc-graphic" tabindex="0" role="region" aria-label="实验图形">'+r.svg.replace(/#[a-f0-9]{6}\b/gi,c=>'var(--fc-c-'+c.slice(1).toLowerCase()+','+c+')')+'</div>':'')+'<dl class="fc-metrics">'+r.metrics.map(([name,value])=>'<div><dt>'+formatMathText(name)+'</dt><dd>'+formatMathText(value)+'</dd></div>').join('')+'</dl><p>'+formatMathText(r.explanation)+'</p>';
 }
 const change=e=>{const i=e.target.dataset.k;if(i==null)return;const c=a.controls[Number(i)];values[c.key]=c.options?e.target.value:Number(e.target.value);const out=e.target.parentElement.querySelector('output');if(out)out.value=String(values[c.key]);render();};
 container.addEventListener('input',change);container.addEventListener('change',change);render();
}
function wireQuiz(root,l,isDiag=false,onAnswer=()=>{}){
 const el=root.querySelector('.fc-quiz');if(!el)return;
 if(progress.wrong.includes(l.id))el.querySelector('[data-feedback]').textContent='上次作答后，这道题已加入待复习。';
 el.onclick=e=>{const b=e.target.closest('[data-answer]');if(!b)return;
 const idx=Number(b.dataset.answer),ok=idx===l.quiz.answer;
 el.querySelectorAll('button').forEach(x=>{x.setAttribute('aria-pressed',String(x===b));delete x.dataset.correct;}); b.dataset.correct=String(ok);
 setFlag('wrong',l.id,!ok); if(isDiag)setFlag('diagnosed',l.id,ok);else if(ok)setFlag('done',l.id,true);
 el.querySelector('[data-feedback]').innerHTML=(ok?'正确。':'再想一步。')+formatMathText(l.quiz.feedback[idx].replace(/^(?:正确|再想一步)[。！：]\s*/,''))+(ok&&!isDiag?'　本课已记为完成。':'');
 onAnswer();
 };
}
const fold=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\\\s_{}$^()·]/g,'').replaceAll('ell','l').replaceAll('ℓ','l').replaceAll('hat','').replaceAll('̂','');
function lookup(q){
 const query=fold(q);
 const entries=glossary.entries.filter(t=>!query||t.slice(0,4).some(v=>fold(v).includes(query))).sort((a,b)=>Number(fold(b[0])===query)-Number(fold(a[0])===query));
 const matching=lessons.filter(l=>query&&fold([l.id,l.title,...l.terms,...l.derivation,...(l.sources??[]).flatMap(s=>[s.book,s.cell,references[s.book]?.cells[s.cell]??''])].join(' ')).includes(query));
 return entries.map(([zh,en,sym,def,id])=>'<article class="fc-hit"><h3>'+safe(zh)+' <small>'+safe(en)+'</small></h3><code>'+formatMathText(sym)+'</code><p>'+formatMathText(def)+'</p><p>'+ln(id)+'　先修 '+prerequisites(id)+'</p></article>').join('')+
 (matching.length?'<h3>相关课程</h3><ul>'+matching.map(l=>'<li>'+ln(l.id,l.id+'　'+l.title)+'</li>').join('')+'</ul>':'')+
 (!entries.length&&!matching.length?'<p>未找到匹配。试试“球谐”“宇称”“gradient”。</p>':'');
}
const findPage=()=>'<h1>公式与术语检索</h1><label class="fc-search">输入中英文术语或公式符号<input type="search" placeholder="例如　球谐 / Y_l / gradient" data-search></label><div data-results></div>';
function resources(){
 return '<h1>推导与编程练习</h1><h2>进阶选读</h2>'+advanced.map(t=>detail(t.title,'<p>'+safe(t.question)+'</p><p>先修 '+t.prior.map(p=>ln(p)).join(' · ')+'</p>'+list(t.steps)+'<p>'+formatMathText(t.example)+'</p><strong>'+formatMathText(t.task)+'</strong>'+detail('核对思路',formatMathText(t.answer)))).join('')+'<h2>本地 Notebook</h2><p>下载后在 e3nn 课程环境打开。先补全练习，再运行参考解与数值检查。</p><div class="fc-links">'+notebookFiles.map((f,i)=>'<a data-notebook="'+i+'" href="prep/notebooks/'+encodeURIComponent(f)+'.ipynb" download>'+(i+1)+'　'+notebooks[i]+' ↓</a>').join('')+'</div><h2>配套实验与参考资料</h2><p><a href="COURSE-REVIEW.html">24 节新增课程逐课诊断 · Course review (中文)</a></p><p><a href="#/moments">矩与多体基</a> · <a href="#/vectors">向量消息</a></p><ul>'+readings.map(([s,url])=>'<li><a href="'+url+'" target="_blank" rel="noopener">'+safe(s)+'</a></li>').join('')+'</ul>'+detail('课程署名及许可','<p>数理课程取材自 Mohammad Mostafanejad，MolSSI，2026。DOI 10.34974/BDKQ-0J86。</p><pre>'+safe(assets().license)+'</pre>');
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
 if(!params.has('lesson')&&!params.has('lab')&&!params.has('view')){renderReader(root,params);return;}
 disposeFoundations(root);
 root.innerHTML=nav()+'<div class="fc-body"></div>';
 const body=root.querySelector('.fc-body'),id=params.get('lesson'),lab=labs.find(l=>String(l.module)===params.get('lab')),l=byId.get(id),view=params.get('view');
 if(l){progress.last=l.id;save();body.innerHTML=lessonPage(l);activity(body.querySelector('[data-activity]'),l.activity);wireQuiz(body,l);}
 else if(lab){const m=modules[Number(lab.module)-1];body.innerHTML='<h1>'+safe(lab.title)+'</h1><p>'+safe(lab.task)+'</p><div data-activity></div><h2>实验记录与核对</h2>'+list(lab.checks)+'<div class="fc-links">'+ln(m.id+'.1','复习本模块')+'<a href="#/'+m.route+'">进入对应 MLIP 实验 →</a></div>';activity(body.querySelector('[data-activity]'),lab.activity);}
 else if(view==='lookup'){body.innerHTML=findPage();const input=body.querySelector('[data-search]');input.value=params.get('q')||'';const update=()=>body.querySelector('[data-results]').innerHTML=lookup(input.value);input.oninput=update;update();}
 else if(view==='resources'){body.innerHTML=resources();body.onclick=downloadOfflineNotebook;}
 else if(view==='diagnostic'){
 body.innerHTML='<h1>基础诊断</h1><p>每个模块有三个台阶，各对应一节课。三题全部答对后推荐综合实验，答错后可直接复习对应知识点。</p><label class="fc-search">诊断主题<select data-diag>'+modules.map(m=>'<option value="'+m.id+'">'+safe(m.title)+'</option>').join('')+'</select></label><div data-question></div><h2>待复习</h2><div data-wrong></div>';
 const wrong=()=>{body.querySelector('[data-wrong]').innerHTML=progress.wrong.length?progress.wrong.map(id=>ln(id)).join(' · '):'<p>当前没有待复习题。</p>';};
 const show=()=>{const mod=body.querySelector('[data-diag]').value,area=body.querySelector('[data-question]');
 const picked=[1,2,3].map(i=>byId.get(mod+'.'+i));area.innerHTML=picked.map((p,i)=>'<section data-stair="'+i+'"><h2>'+p.id+' '+safe(p.title)+'</h2>'+quiz(p.quiz)+'<p>复习 '+ln(p.id)+'</p></section>').join('')+'<p data-recommend role="status"></p>';
 const report=()=>{const done=picked.filter(p=>progress.diagnosed.includes(p.id)).length;area.querySelector('[data-recommend]').innerHTML='本模块已通过 '+done+' / 3 题。'+(done===3?'<a href="'+href('lab',mod)+'">进入综合实验 →</a>':'');wrong();};
 picked.forEach((p,i)=>wireQuiz(area.querySelector('[data-stair="'+i+'"]'),p,true,report));report();};
 body.querySelector('[data-diag]').onchange=show;show();
 } else body.innerHTML=home();
 document.title=(l?.title??lab?.title??'基础自学')+' · MLIP 方法实验室';
}

