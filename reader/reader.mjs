import {guides, formulaIndex} from './guide.mjs';
import {mountExample} from './examples.mjs';
import {renderFullBook, disposeFullBook, isOriginalRoute, openOriginalSearch} from '../fullbook/view.mjs';

const groups=[
  ['表示与方向',['01a','01b','02a','02b']],
  ['张量积与非线性',['03a','03b','04']],
  ['从坐标到点卷积',['05a','05b','06a','06b']],
  ['不变模型与训练对照',['07a','07b','07c']],
  ['等变势与高阶关联',['08a','08b','08c','09a','09b','10a','10b']],
  ['计算实现',['12a']]
];
const order=groups.flatMap(([,ids])=>ids);
const upstream='https://molssi-ai.github.io/e3nn-course/';
const h=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(id,section)=>'#/prep?chapter='+encodeURIComponent(id)+(section?'&amp;section='+encodeURIComponent(section):'');
const titles={
 '01a':'欧氏对称性与几何预测','01b':'群作用、表示与换基','02a':'不可约表示与 e3nn 特征类型','02b':'实球谐与方向的等变嵌入',
 '03a':'张量积与 Clebsch–Gordan 分解','03b':'张量积路径与可学习参数','04':'等变非线性与标量门控',
 '05a':'原子点云、半径图与周期边','05b':'径向基与平滑截断','06a':'等变点卷积与消息聚合','06b':'手性、反射与分类读出',
 '07a':'SchNet 与连续滤波卷积','07b':'DimeNet 与方向消息','07c':'rMD17 阿司匹林的训练对照',
 '08a':'NequIP 的等变原子能模型','08b':'NequIP 交互层的实现','08c':'NequIP 的能量与力训练',
 '09a':'Allegro 的严格局域边能量','09b':'Allegro 的边通道与标量读出','10a':'ACE 邻居密度与多体不变量','10b':'MACE 高阶关联与等变消息','12a':'cuEquivariance 表示布局与算子'
};
const chapterName=id=>id==='capstone'?'毕业实验 · 从坐标到能量与力':titles[id]??id;
const hand=id=>'<a href="#/prep?lesson='+h(id)+'">'+h(id)+'</a>';
let books,sourceIndex;
function records() {
  if(!books){
    const raw=JSON.parse(document.getElementById('reader-data').textContent);
    books=new Map((raw.chapters??raw).map(x=>[x.id,x]));
    sourceIndex=JSON.parse(document.getElementById('reader-sources').textContent);
  }
  return books;
}
const progressKey='mlip-reader-v54-progress';
function getRecord(){
  try{const p=JSON.parse(localStorage.getItem(progressKey)||'{}');return {last:order.includes(p.last)||p.last==='capstone'?p.last:'',done:Array.isArray(p.done)?p.done.filter(id=>order.includes(id)||id==='capstone'):[],collapsed:p.collapsed===true};}
  catch{return {last:'',done:[],collapsed:false};}
}
const progress=getRecord();
function save(){try{localStorage.setItem(progressKey,JSON.stringify(progress));}catch{/* Continue the current reading session. */}}
const chapter= id => records().get(id);
function sectionLink(id,s,label){return '<a href="'+link(id,s)+'">'+h(label)+'</a>';}
function menu(active){
  return '<div class="br-tools"><a href="#/prep" class="br-book-home">精读目录</a><button type="button" data-search-open>搜索讲义 <kbd>Ctrl K</kbd></button></div>'+
  groups.map(([title,ids])=>'<section><h2>'+h(title)+'</h2>'+ids.map(id=>'<a class="br-chapter" '+(id===active?'aria-current="page"':'')+' href="'+link(id)+'"><span>'+id+'</span><b>'+h(chapterName(id))+'</b>'+(progress.done.includes(id)?'<i aria-label="已读">✓</i>':'')+'</a>').join('')+'</section>').join('')+
  '<section class="br-more"><a href="'+link('capstone')+'">毕业实验</a><a href="#/prep?view=handbook">先修手册 · 36 课</a><a href="#/prep?view=lookup">术语与 PPT 反查</a><a href="#/prep?view=resources">Notebook 与教师索引</a></section>';
}
function home(){
  const resume=progress.last||'01a';
  return '<header class="br-title"><p>MLIP 与 e3nn</p><h1>等变原子模型：中文精读讲义</h1><p class="br-intro">从空间变换出发，推导球谐、张量积与点卷积。读完前半部，你将能写出一个等变消息层，并用能量与力检验它的几何性质。</p></header>'+
    '<div class="br-actionrow"><a class="br-primary" href="'+link(resume)+'">'+(progress.last?'继续阅读 '+resume:'从 01a 开始')+' →</a><a href="#/prep?view=handbook">查先修知识</a><button data-search-open>搜索公式或章节</button></div>'+
    '<div class="br-outline">'+groups.map(([title,ids],j)=>'<section id="br-part-'+j+'"><h2>'+h(title)+'</h2><table><tbody>'+ids.map(id=>'<tr><td>'+id+'</td><td><a href="'+link(id)+'">'+h(chapterName(id))+'</a><p>'+h(guides[id].question)+'</p></td></tr>').join('')+'</tbody></table></section>').join('')+'</div>'+
    '<p><a href="'+link('capstone')+'">毕业实验 · 从坐标到能量与力 →</a></p>'+attribution();
}
function attribution(){return '<footer class="br-credit">课程原著 Mohammad Mostafanejad，The Molecular Sciences Software Institute。中文讲义按本地中英文 Notebook 校读。<a href="'+upstream+'book/intro.html" rel="noopener" target="_blank">MolSSI 原书 ↗</a> · <a href="#/prep?view=resources">许可与资料</a></footer>';}
function block(b) {
  if(b.kind==='html')return '<div class="br-prose">'+b.text+'</div>';
  const code=b.kind==='code',label=code?'Python':b.origin||'Notebook 保存的输出';
  const html='<div class="br-codeblock"><div class="br-codelabel"><span>'+h(label)+' · '+h(b.cell)+'</span>'+(code?'<button data-copy aria-label="复制代码">复制</button>':'')+'</div><pre tabindex="0"><code>'+h(b.text)+'</code></pre></div>';
  return code&&b.text.split('\n').length>18?'<details class="br-fold"><summary>展开 Python 实现 · '+b.text.split('\n').length+' 行</summary>'+html+'</details>':html;
}
function sources(id,g) {
  const rec=sourceIndex[id], filename=rec.filename, original=upstream+'notebooks/'+filename.replace(/\.ipynb$/,'.html');
  return '<details class="br-fold"><summary>符号、先修与原典</summary><p>先修手册 '+g.prior.map(hand).join('、')+'。<a href="'+original+'" rel="noopener" target="_blank">官方在线章 '+id+' ↗</a></p><ul>'+g.sources.map(s=>'<li>'+h(rec.cells[s.cell]??s.section)+' · <code>'+h(s.cell)+'</code></li>').join('')+'</ul></details>';
}
function finish(id) {
  const next=order[order.indexOf(id)+1]??'capstone';
  return '<div class="br-actionrow"><button data-read aria-pressed="'+progress.done.includes(id)+'">'+(progress.done.includes(id)?'✓ 已读':'标为已读')+'</button>'+(id==='capstone'?'<a href="#/prep">返回目录</a>':'<a href="'+link(next)+'">下一章 · '+h(chapterName(next))+' →</a>')+'</div>';
}
const mathLead = {
'02b':'<mrow><msup><mi>Y</mi><mi>ℓ</mi></msup><mo>(</mo><mi>R</mi><mover><mi>r</mi><mo>^</mo></mover><mo>)</mo><mo>=</mo><msup><mi>D</mi><mi>ℓ</mi></msup><mo>(</mo><mi>R</mi><mo>)</mo><msup><mi>Y</mi><mi>ℓ</mi></msup><mo>(</mo><mover><mi>r</mi><mo>^</mo></mover><mo>)</mo></mrow>',
'03a':'<msup><mi>Q</mi><mi>⊤</mi></msup><mo>(</mo><msup><mi>D</mi><mn>1</mn></msup><mo>⊗</mo><msup><mi>D</mi><mn>1</mn></msup><mo>)</mo><mi>Q</mi><mo>=</mo><msup><mi>D</mi><mn>0</mn></msup><mo>⊕</mo><msup><mi>D</mi><mn>1</mn></msup><mo>⊕</mo><msup><mi>D</mi><mn>2</mn></msup>',
'06a':'<msub><mi>a</mi><mi>i</mi></msub><mo>=</mo><mfrac><mn>1</mn><msqrt><mrow><mo>⟨</mo><mi>k</mi><mo>⟩</mo></mrow></msqrt></mfrac><munder><mo>∑</mo><mrow><mi>j</mi><mo>∈</mo><mi>𝒩</mi><mo>(</mo><mi>i</mi><mo>)</mo></mrow></munder><msub><mi>u</mi><mi>ij</mi></msub><msub><mi>TP</mi><msub><mi>w</mi><mi>ij</mi></msub></msub><mo>(</mo><msub><mi>h</mi><mi>j</mi></msub><mo>,</mo><mi>Y</mi><mo>(</mo><msub><mover><mi>r</mi><mo>^</mo></mover><mi>ij</mi></msub><mo>)</mo><mo>)</mo>'
};
function leadFormula(id,g){return mathLead[id]?'<math display="block" aria-label="'+h(g.formula)+'">'+mathLead[id]+'</math>':h(g.formula);}
function article(id) {
  const g=guides[id],book=chapter(id);
  return '<header class="br-title"><p>'+h(id)+'　/　'+h(groups.find(([,ids])=>ids.includes(id))[0])+'</p><h1>'+h(chapterName(id))+'</h1></header>'+
    '<p><a href="'+link(id)+'">阅读本课完整原文、图形与代码 →</a></p><section data-sect="focus"><p class="br-question">'+h(g.question)+'</p><div class="br-equation" tabindex="0">'+leadFormula(id,g)+'</div><p>'+h(g.thesis)+'</p>'+
    (mathLead[id]?'<div data-experiment="'+id+'"></div>':'')+
    (g.steps?.length?'<ol class="br-steps">'+g.steps.map(t=>'<li>'+h(t)+'</li>').join('')+'</ol>':'')+'<p>'+h(g.example)+'</p>'+sources(id,g)+'</section>'+
    book.sections.map(s=>'<section class="br-section" data-sect="'+h(s.id)+'"><h2>'+h(s.title)+' <a class="br-anchor" aria-label="此节链接" href="'+link(id,s.id)+'">§</a></h2>'+s.blocks.map((b,k)=>((g.notesByCell?.[b.cell] && s.blocks.findIndex(t=>t.cell===b.cell)===k)?'<aside class="br-editor-note"><strong>编者校注</strong>　'+h(g.notesByCell[b.cell])+'</aside>':'')+block(b)).join('')+'</section>').join('')+
    '<section class="br-section" data-sect="exercise"><h2>推演与验证</h2><p>'+h(g.exercise)+'</p><details class="br-fold"><summary>核对解法</summary><p>'+h(g.answer)+'</p></details><p>'+h(g.capstone)+'</p><a href="'+link('capstone')+'">进入毕业实验 →</a></section>'+finish(id)+attribution();
}
function capstone(){return '<header class="br-title"><p>综合实现</p><h1>从原子坐标到能量与力</h1></header><p class="br-question">如何确认一层原子网络学到的标量能量与空间取向无关，而力会随构型旋转？</p><div class="br-equation" tabindex="0"><math display="block"><msub><mi>F</mi><mi>i</mi></msub><mo>=</mo><mo>−</mo><msub><mi>∇</mi><msub><mi>R</mi><mi>i</mi></msub></msub><mi>E</mi><mo>(</mo><mi>R</mi><mo>,</mo><mi>Z</mi><mo>)</mo></math></div><section data-sect="experiment"><h2>逐项核对</h2><div data-experiment="capstone"></div></section><section data-sect="implement"><h2>独立实现</h2><ol><li>给原子分配标量嵌入。用相对坐标构造有向边，分别计算键长和单位方向。</li><li>用径向权重与方向球谐构造等变消息，向接收端聚合。列出每一块的形状和宇称。</li><li>收缩到偶标量，得到总能量。对坐标求负梯度，再独立改变每个坐标分量，用中心差分检验力。</li><li>对同一构型施加平移、旋转、反演和同元素置换。输出能量差与各原子力的变换残差，解释边方向写反时的现象。</li></ol><a href="#/prep?view=resources">下载第六本练习《等变消息层》及可运行参考解 →</a></section>'+finish('capstone')+attribution();}
function contents(id){
  const sections=id==='capstone'?[['experiment','逐项核对'],['implement','独立实现']]:[['focus','计算问题'],...chapter(id).sections.map(s=>[s.id,s.title]),['exercise','推演与验证']];
  return '<p>本页内容</p>'+sections.map(([key,label])=>sectionLink(id,key,label)).join('');
}
function scrollSection(root,section){
  if(!section)return;
  const target=[...root.querySelectorAll('[data-sect]')].find(n=>n.dataset.sect===section);
  if(!target)return;
  const expected=location.hash;
  const align=()=>{
    if(!target.isConnected||root.hidden||location.hash!==expected)return;
    target.tabIndex=-1;
    target.focus({preventScroll:true});
    target.scrollIntoView({behavior:'instant',block:'start'});
  };
  const afterLayout=()=>requestAnimationFrame(()=>requestAnimationFrame(align));
  align();
  afterLayout();
  if(document.readyState!=='complete')window.addEventListener('pageshow',afterLayout,{once:true});
}
const plain=text=>text.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const normalize=text=>String(text??'').normalize('NFKC').toLowerCase().replace(/[\s_\\{}^]/g,'').replaceAll('ℓ','l').replaceAll('ell','l');
let searchRows;
function searchResults(query) {
  if(!searchRows)searchRows=order.flatMap(id=>{
    const g=guides[id], entry=chapter(id);
    return [{id,s:'focus',title:chapterName(id),note:g.question,meta:[id,g.title,g.formula,g.thesis,...g.sources.map(v=>v.cell),JSON.stringify(formulaIndex.find(row=>row.id===id)??'')].join(' ')},...entry.sections.map(s=>({id,s:s.id,title:s.title,note:g.title,meta:s.blocks.map(b=>b.cell+' '+plain(b.text)).join(' ')}))];
  });
  const q=normalize(query),list=searchRows.map(row=>[row,q?(normalize(row.id)===q?5:normalize(row.title).includes(q)?4:normalize(row.note).includes(q)?3:normalize(row.meta).includes(q)?2:0):row.s==='focus'?1:0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,20);
  return list.map(([r])=>'<a href="'+link(r.id,r.s)+'"><small>'+r.id+'</small><strong>'+h(r.title)+'</strong><span>'+h(r.note)+'</span></a>').join('')+'<a href="#/prep?view=lookup&amp;q='+encodeURIComponent(query)+'">在先修术语与 PPT 页码中查找 →</a>';
}
let dismissSearch, sizeWatch;
function openSearch(root) {
  const dlg=root.querySelector('.br-search'),input=dlg.querySelector('input'),matches=dlg.querySelector('.br-results');
  if(dlg.open)return;
  const update=()=>{matches.innerHTML=searchResults(input.value);};
  const trigger=document.activeElement;
  const closer=trigger instanceof HTMLElement&&trigger!==document.body?trigger:root.querySelector('.br-bar [data-search-open]');
  dlg.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dlg.close();}};
  dlg.onclose=()=>{if(closer?.isConnected&&closer.getClientRects().length)closer.focus({preventScroll:true});};
  input.oninput=update;input.value='';update();dlg.showModal();input.focus();
  dlg.onclick=e=>{if(e.target===dlg||e.target.closest('a,[data-close]'))dlg.close();};
  dismissSearch=()=>{if(dlg.open)dlg.close();};
}
document.addEventListener('keydown',e=>{const r=document.querySelector('#prep-view:not([hidden]) .br-layout');if(r&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(r.hasAttribute('data-full-book'))openOriginalSearch();else openSearch(r.parentElement);}});
export function renderReader(root,params) {
  if(isOriginalRoute(params)){
    dismissSearch?.();sizeWatch?.disconnect();
    return renderFullBook(root,params,{guides,chapterName,progress,save});
  }
  disposeFullBook();
  const dest=params.get('chapter'),id=dest==='capstone'||order.includes(dest)?dest:'',section=params.get('section');
  records();
  document.title=(id?chapterName(id):'e3nn 中文精读讲义')+' · MLIP 方法实验室';
  if(root.querySelector('.br-layout')&&root.dataset.readerId===id){const toc=root.querySelector('.br-localtoc');if(toc)toc.open=false;if(section)scrollSection(root,section);return;}
  dismissSearch?.();root.dataset.readerId=id;
  if(id){progress.last=id;save();}
  root.innerHTML='<div class="br-layout'+(progress.collapsed?' br-collapsed':'')+'"><aside class="br-left" aria-label="全书目录">'+menu(id)+'</aside><div class="br-content"><div class="br-bar"><button data-book-toggle aria-label="展开或收起全书目录">☰ 目录</button><a href="#/prep">基础自学</a><span> / </span><span>'+h(id||'精读讲义')+'</span><button data-search-open aria-label="搜索讲义">搜索</button></div>'+(id?'<details class="br-localtoc"><summary>本页小节</summary><nav aria-label="本页小节">'+contents(id)+'</nav></details>':'')+'<article class="br-article">'+(id?id==='capstone'?capstone():article(id):home())+'</article></div><aside class="br-right" aria-label="页内目录">'+(id?contents(id):'<p>本书目录</p>'+groups.map(([t],i)=>'<a href="#/prep?section=part-'+i+'">'+h(t)+'</a>').join(''))+'</aside></div><dialog class="br-search"><div><label>搜索课程、公式与源单元 <input type="search" placeholder="例如　球谐、03a、index_add、P47"></label><button data-close aria-label="关闭搜索">关闭</button></div><nav class="br-results" aria-label="搜索结果"></nav></dialog>';
  if(id && chapter(id)){let n=0;root.querySelectorAll('.br-section .book-equation').forEach(eq=>{n++;const key='eq-'+n;eq.dataset.sect=key;const a=document.createElement('a');a.href='#/prep?chapter='+encodeURIComponent(id)+'&section='+key;a.className='br-eq-number';a.setAttribute('aria-label','公式 '+id+'.'+n+' 的链接');a.textContent='('+id+'.'+n+')';eq.append(a);});}
  if(!id)root.querySelectorAll('.br-outline section').forEach((s,i)=>s.dataset.sect='part-'+i);
  const exp=root.querySelector('[data-experiment]');if(exp)mountExample(exp,exp.dataset.experiment);
  const layout=root.querySelector('.br-layout'),toggle=root.querySelector('[data-book-toggle]');
  const mobile=()=>window.matchMedia('(max-width:1000px)').matches;
  function setToggle(){toggle.setAttribute('aria-expanded',String(mobile()?layout.classList.contains('br-open'):!layout.classList.contains('br-collapsed')));}
  setToggle();
  sizeWatch?.disconnect();
  const readable=root.querySelector('.br-article');
  const localScrolls=readable.querySelectorAll('.book-inline-math');
  sizeWatch=new ResizeObserver(()=>{
    setToggle();
    for(const el of localScrolls){
      if(el.scrollWidth>el.clientWidth+1)el.tabIndex=0;
      else el.removeAttribute('tabindex');
    }
  });
  sizeWatch.observe(readable);
  root.onclick=async e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-book-toggle')){if(mobile())layout.classList.toggle('br-open');else{progress.collapsed=layout.classList.toggle('br-collapsed');save();}setToggle();}
    if(b.hasAttribute('data-search-open'))openSearch(root);
    if(b.hasAttribute('data-read')){const was=progress.done.includes(id);progress.done=was?progress.done.filter(x=>x!==id):[...progress.done,id];save();b.setAttribute('aria-pressed',String(!was));b.textContent=was?'标为已读':'✓ 已读';root.querySelector('.br-left').innerHTML=menu(id);}
    if(b.hasAttribute('data-copy')){const code=b.closest('.br-codeblock').querySelector('code');try{await navigator.clipboard.writeText(code.textContent);b.textContent='已复制';}catch{const range=document.createRange();range.selectNodeContents(code);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);b.textContent='已选中';}}
  };
  scrollSection(root,section);
}

