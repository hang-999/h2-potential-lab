import {gunzipSync} from 'fflate';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url = (id, cell) => '#/prep?chapter=' + encodeURIComponent(id) + (cell ? '&cell=' + encodeURIComponent(cell) : '');
const parts = [
  ['阅读指南', ['intro','setup','how-to-use','curriculum']],
  ['I　对称性与等变算子', ['01a','01b','02a','02b','03a','03b','04']],
  ['II　从算子到网络', ['05a','05b','06a','06b']],
  ['III　不变模型与基准', ['07a','07b','07c']],
  ['IV　等变原子势', ['08a','08b','08c','09a','09b','10a','10b']],
  ['VI　高级专题', ['12a']],
  ['参考资料', ['further-reading','bibliography','style-guide']]
];
const ids = parts.flatMap(([, chapters])=>chapters);
const labByLesson = {'01a':'symmetry','01b':'symmetry','02a':'harmonics','02b':'harmonics','03a':'harmonics','03b':'harmonics','04':'vectors','05a':'messages','05b':'messages','06a':'messages','06b':'symmetry','07a':'messages','07b':'messages','07c':'h2','08a':'harmonics','08b':'harmonics','08c':'h2','09a':'messages','09b':'messages','10a':'moments','10b':'mace'};
const shortTitle = {intro:'课程导言',setup:'环境配置','how-to-use':'使用说明',curriculum:'课程总览','further-reading':'延伸阅读',bibliography:'参考文献','style-guide':'写作指南'};
let active, catalog, chapterCache = new Map(), searchPromise, plotlyPromise;
let lang = preference('language','zh'), origin = preference('origin','upstream');
function preference(key, initial) {
  try {return localStorage.getItem('molssi-full-'+key) || initial;} catch {return initial;}
}
function store(key, value) {try {localStorage.setItem('molssi-full-'+key,value);} catch {}}
function getCatalog() {
  return catalog ??= JSON.parse(document.getElementById('fb-catalog').textContent);
}
function meta(id) {return getCatalog().chapters.find(c => c.id===id);}
function title(id, langKey=lang) {const item=meta(id);return item?.title?.[langKey] || shortTitle[id] || id;}
function bytes(encoded) {
  const raw=atob(encoded), out=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);
  return out;
}
async function inflate(id) {
  const asset=document.getElementById('fb-'+id);
  if(!asset)throw Error('缺少课程资源 '+id);
  const packed=bytes(asset.textContent);
  if(typeof DecompressionStream==='function'){
    return new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  return new TextDecoder().decode(gunzipSync(packed));
}
function readChapter(id) {
  if(!chapterCache.has(id)){
    if(chapterCache.size>=3)chapterCache.delete(chapterCache.keys().next().value);
    chapterCache.set(id,inflate('chapter-'+id).then(JSON.parse).catch(error=>{chapterCache.delete(id);throw error;}));
  }
  return chapterCache.get(id);
}
export function isOriginalRoute(params) {
  const id=params.get('chapter');
  return document.getElementById('fb-catalog') && params.get('edition')!=='guide' && !params.has('section') && (!id || ids.includes(id));
}
function loadPlotly() {
  if (!plotlyPromise) plotlyPromise = inflate('plotly').then(js=>new Promise((resolve,reject)=>{
    const blobURL=URL.createObjectURL(new Blob([js],{type:'text/javascript'})), script=document.createElement('script');
    const done=()=>{script.remove();URL.revokeObjectURL(blobURL);};
    script.onload=()=>{done();window.Plotly?resolve(window.Plotly):reject(Error('图形模块未启动'));};
    script.onerror=()=>{done();reject(Error('图形模块加载失败'));};
    script.src=blobURL;document.head.append(script);
  })).catch(error=>{plotlyPromise=null;throw error;});
  return plotlyPromise;
}
function sourceName(id,cell) {
  if(id==='12a')return '上游保存的 CUDA 输出';
  if(origin==='local')return cell.local===undefined?'本地复算结果 · 与上游一致':'本地复算结果';
  return '上游保存结果';
}
function pngSize(encoded) {
  const head=bytes(encoded.slice(0,32)), v=new DataView(head.buffer);
  if(head.length<24)return '';
  return ' width="'+v.getUint32(16)+'" height="'+v.getUint32(20)+'"';
}
function outputs(s, cell) {
  const values=origin==='local' && s.id!=='12a' && cell.local!==undefined ? cell.local : cell.upstream;
  if(!values?.length)return '';
  return '<div class="fb-output" data-origin="'+escape(origin)+'"><p>'+escape(sourceName(s.id,cell))+'</p>'+values.map(o=>{
    if(o.kind==='png')return '<figure><img decoding="async" loading="lazy" '+pngSize(o.data)+' src="data:image/png;base64,'+o.data+'" alt="'+escape(o.text||title(s.id)+' · 单元 '+cell.id+' 的保存图')+'"></figure>';
    if(o.kind==='plotly'){
      const i=s.figures.push(o.figure)-1, height=Math.min(820,Math.max(300,Number(o.figure.layout?.height)||400));
      const scenes=Object.keys(o.figure.layout||{}).filter(k=>/^scene\d*$/.test(k));
      const select=scenes.length>1?'<label>查看 <select data-scene-select="'+i+'"><option value="all">全部子图</option>'+scenes.map((key,j)=>'<option value="'+key+'">'+escape(o.figure.layout.annotations?.[j]?.text||'子图 '+(j+1))+'</option>').join('')+'</select></label>':'';
      return '<figure>'+select+'<div class="fb-plot" data-figure="'+i+'" style="height:'+height+'px" aria-label="'+escape(o.text||title(s.id)+' · 单元 '+cell.id+' 的三维视图')+'"><span>正在载入三维图…</span></div><figcaption>拖动旋转，工具栏可缩放。<button type="button" data-reset-plot="'+i+'">重置视角</button></figcaption></figure>';
    }
    return '<pre tabindex="0"><code>'+escape(o.text)+'</code></pre>';
  }).join('')+'</div>';
}
function codeCell(s,c) {
  const lines=c.source.split('\n').length;
  const code='<div class="br-codeblock"><div class="br-codelabel"><span>Python · '+lines+' 行</span><button data-full-copy type="button">复制代码</button></div><pre tabindex="0"><code>'+escape(c.source)+'</code></pre></div>';
  return (lines>24?'<details class="br-fold"><summary>完整代码 · '+lines+' 行</summary>'+code+'</details>':code)+outputs(s,c);
}
function cellHtml(s,c) {
  const a='<a class="fb-cell-link" href="'+url(s.id,c.id)+'" aria-label="单元 '+escape(c.id)+' 的链接">§ '+escape(c.id)+'</a>';
  const note=s.ctx.guides[s.id]?.notesByCell?.[c.id];
  return '<section class="fb-cell" data-cell="'+escape(c.id)+'" tabindex="-1">'+
    (c.kind==='code'?codeCell(s,c):'<div class="br-prose">'+c.html[lang]+'</div>')+
    (note?'<details class="br-editor-note"><summary>中文编者校注</summary><p>'+escape(note)+'</p></details>':'')+
    a+'</section>';
}
function toc(s) {
  return (meta(s.id)?.outline||[]).map(row=>{
    const cell=s.data?.cells.find(c=>c.id===row.id);
    const heading=cell?.html?.[lang].match(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i)?.[1];
    // Avoid nested anchors in copied headings. The content renderer allows a
    // portable subset of Markdown and MathML in the source heading itself.
    return '<a class="fb-l'+Number(row.level)+'" href="'+url(s.id,row.id)+'">'+(heading?heading.replace(/<\/?a(?:\s[^>]*)?>/gi,''):escape(row.title[lang]))+'</a>';
  }).join('');
}
function menu(s) {
  return '<div class="br-tools"><a class="br-book-home" href="#/prep">MolSSI 完整课程</a><button type="button" data-full-search>搜索课程 <kbd>Ctrl K</kbd></button></div>'+
    parts.map(([part,chapters])=>'<section><h2>'+escape(part)+'</h2>'+chapters.map(id=>'<a class="br-chapter" '+(s.id===id?'aria-current="page"':'')+' href="'+url(id)+'">'+
    (/^\d/.test(id)?'<span>'+id+'</span>':'')+'<b>'+escape(lang==='en'?title(id):shortTitle[id]||s.ctx.chapterName(id))+'</b>'+(s.ctx.progress.done.includes(id)?'<i aria-label="已读">✓</i>':'')+'</a>').join('')+'</section>').join('')+
    '<section class="br-more"><a href="#/prep?view=handbook">先修手册 · 36 课</a><a href="#/prep?chapter=capstone">毕业实验</a><a href="#/prep?view=lookup">术语与 PPT 反查</a><a href="TEACHING-ML10.html">《ML-10》逐页建议</a></section>';
}
function resources() {
  return '<section class="fb-resources"><h2>课程下载与复现</h2><ul>'+getCatalog().downloads.map((d,i)=>
    '<li><button class="fb-text-button" data-full-download="'+i+'">'+escape(typeof d.label==='object'?d.label[lang]:d.label)+'</button></li>').join('')+
    '<li><a href="TEACHING-ML10.html">教师用 ·《ML-10》50 页逐页建议</a></li><li><a href="fullbook/COVERAGE.md">逐章覆盖核对报告</a></li>'+
    (location.protocol==='https:'?'<li><a download href="downloads/mlip-course-offline.zip">全站离线分发包</a> · <a download href="downloads/mlip-course-source.zip">完整网站源码包</a></li>':'')+
    '</ul><details><summary>作者、版本与绘图库许可</summary><p>Mohammad Mostafanejad · MolSSI AI。上游固定提交 <a href="https://github.com/molssi-ai/e3nn-course/tree/'+escape(getCatalog().commit)+'" target="_blank" rel="noopener">'+escape(getCatalog().commit.slice(0,8))+'</a>。原课 MIT 许可随原包分发。</p><pre>'+escape(getCatalog().plotlyLicense)+'</pre></details></section>';
}
function home(s) {
  const resume=s.ctx.progress.last;
  return '<header class="br-title"><p>MolSSI　/　e3nn</p><h1>等变图神经网络与机器学习势</h1><p class="br-intro">完整中英文课程 · 22 课。沿着对称性、张量积和等变卷积走到 SchNet、NequIP、Allegro 与 MACE 的实现。代码、运行输出、原图和练习与 Notebook 逐单元对应。</p></header>'+
   '<div class="br-actionrow"><a class="br-primary" href="'+url('intro')+'">阅读课程导言 →</a>'+(resume?'<a href="'+url(resume)+'">继续阅读 '+escape(resume)+'</a>':'<a href="'+url('01a')+'">从 01a 开始</a>')+'<a href="#/prep?view=handbook">查先修知识</a><button data-full-search>搜索</button></div>'+
   '<div class="br-outline">'+parts.map(([part,list],i)=>'<section id="fb-part-'+i+'"><h2>'+part+'</h2><table><tbody>'+list.map(id=>'<tr><td>'+(/^\d/.test(id)?id:'')+'</td><td><a href="'+url(id)+'">'+escape(title(id))+'</a></td></tr>').join('')+'</tbody></table></section>').join('')+'</div>'+
   '<p>上游课程总览中列出的 ASE 分子动力学课属于规划章节。</p>'+resources();
}
function tools(s) {
  const b=(attr,on,text)=>'<button type="button" '+attr+' aria-pressed="'+on+'">'+text+'</button>';
  return '<div class="fb-controls"><span class="fb-switch" aria-label="正文语言">'+b('data-lang="zh"',lang==='zh','中文')+b('data-lang="en"',lang==='en','English')+'</span>'+
    (meta(s.id)?.kind==='lesson'?'<label>输出 <select aria-label="运行结果来源" data-full-origin><option value="upstream"'+(origin==='upstream'||s.id==='12a'?' selected':'')+'>上游保存结果</option><option value="local"'+(origin==='local'&&s.id!=='12a'?' selected':'')+(s.id==='12a'?' disabled':'')+'>本地复算结果</option></select></label>':'')+'</div>';
}
function supplement(s) {
  const g=s.ctx.guides[s.id];
  if(!g)return '';
  const links=['<a href="'+url(s.id)+'&amp;edition=guide">中文精读与补充练习</a>',...g.prior.map(p=>'<a href="#/prep?lesson='+p+'">先修 '+p+'</a>')];
  if(labByLesson[s.id])links.push('<a href="#/'+labByLesson[s.id]+'">对应的 MLIP 实验 →</a>');
  return '<p class="fb-related">'+links.join(' · ')+'</p>';
}
function footer(s) {
  const next=ids[ids.indexOf(s.id)+1];
  return '<div class="br-actionrow">'+(/^\d/.test(s.id)?'<button data-full-read aria-pressed="'+s.ctx.progress.done.includes(s.id)+'">'+(s.ctx.progress.done.includes(s.id)?'✓ 已读':'标为已读')+'</button>':'')+
    (next?'<a href="'+url(next)+'">下一篇 · '+escape(title(next))+' →</a>':'<a href="#/prep">返回全书目录</a>')+'</div>'+supplement(s);
}
function showChapter(s) {
  clearPlots(s);
  const article=s.root.querySelector('.br-article');
  article.innerHTML='<div class="fb-byline">'+escape(s.id)+'　/　MolSSI'+(s.id==='12a'?' · CUDA 数值采用上游保存结果':'')+'</div>'+
    (s.data.cells.some(c=>c.kind==='markdown'&&/<h1[\s>]/.test(c.html[lang]))?'':'<h1>'+escape(title(s.id))+'</h1>')+
    s.data.cells.map(c=>cellHtml(s,c)).join('')+footer(s);
  const right=s.root.querySelector('.br-right'),compact=s.root.querySelector('.br-localtoc nav');
  if(right)right.innerHTML='<p>本页内容</p>'+toc(s);
  if(compact)compact.innerHTML=toc(s);
  // A cell+equation number remains unambiguous even when the Chinese and
  // English editions contain different supplemental headings.
  for(const cell of article.querySelectorAll('[data-cell]')){
    cell.querySelectorAll('.book-equation').forEach((el,i)=>{
      const key=cell.dataset.cell+'.eq-'+(i+1);el.dataset.fragment=key;
      const a=document.createElement('a');a.className='br-eq-number';a.href=url(s.id,key);
      a.textContent='§';a.setAttribute('aria-label','公式 '+cell.dataset.cell+'.'+(i+1)+' 的链接');el.append(a);
    });
  }
  attachPlots(s);
}
function shell(s) {
  const outline=s.id?toc(s):'';
  s.root.innerHTML='<div class="br-layout'+(s.ctx.progress.collapsed?' br-collapsed':'')+'" data-full-book><aside class="br-left" aria-label="全书目录">'+menu(s)+'</aside>'+
    '<div class="br-content"><div class="br-bar fb-bar"><button type="button" data-full-nav aria-label="展开或收起全书目录">☰ 目录</button><a href="#/prep">基础自学</a>'+tools(s)+'<button type="button" data-full-search>搜索</button></div>'+
    (outline?'<details class="br-localtoc"><summary>本页小节</summary><nav>'+outline+'</nav></details>':'')+
    '<article class="br-article fb-article">'+(s.id?'<p role="status">正在打开课程…</p>':home(s))+'</article></div>'+
    '<aside class="br-right" aria-label="页内目录">'+(s.id?'<p>本页内容</p>'+outline:'<p>课程资料</p><a href="'+url('setup')+'">环境与运行</a><a href="'+url('curriculum')+'">课程总览</a><a href="TEACHING-ML10.html">教师建议</a>')+'</aside></div>'+
    '<dialog class="br-search"><div><label>搜索中英文全文、公式、代码或单元 ID<input type="search" placeholder="例如 chirality、0812677b、index_add"/></label><button type="button" data-close-search>关闭</button></div><nav class="br-results" aria-live="polite"></nav></dialog>';
  s.root.dataset.readerId='original:'+s.id;
  updateNav(s);
}
function updateNav(s){
  const layout=s.root.querySelector('[data-full-book]');
  layout.querySelector('[data-full-nav]').setAttribute('aria-expanded',String(matchMedia('(max-width:1000px)').matches?layout.classList.contains('br-open'):!layout.classList.contains('br-collapsed')));
}
function findAnchor(s,key) {
  if(!key)return null;
  return [...s.root.querySelectorAll('[data-cell],[data-fragment],.br-article [id]')].find(n=>n.dataset.cell===key||n.dataset.fragment===key||n.id===key);
}
function position(s,key,offset) {
  const el=findAnchor(s,key);
  if(!el)return;
  const align=()=>{
    if(active!==s||!el.isConnected||s.root.hidden)return;
    if(offset==null){el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:'instant'});}
    else window.scrollBy({top:el.getBoundingClientRect().top-offset,behavior:'instant'});
  };
  align();
  const y=window.scrollY, expectedHash=location.hash;
  requestAnimationFrame(()=>{if(location.hash===expectedHash&&Math.abs(window.scrollY-y)<2)align();});
}
function bookmark(s) {
  const top=(s.root.querySelector('.fb-bar')?.getBoundingClientRect().bottom||0)+8;
  const cells=[...s.root.querySelectorAll('[data-cell]')];
  const nearTop=cells.find(e=>{const y=e.getBoundingClientRect().top;return y>=top-6&&y<=top+85;});
  const cell=nearTop||cells.find(e=>e.getBoundingClientRect().bottom>top);
  return cell?{id:cell.dataset.cell,offset:cell.getBoundingClientRect().top}:null;
}
function switchPreference(s,key,value) {
  const old=bookmark(s);
  if(key==='language')lang=value;else origin=value;
  store(key,value);
  const bar=s.root.querySelector('.fb-controls');
  bar.outerHTML=tools(s);
  s.root.querySelector('.br-left').innerHTML=menu(s);
  if(s.id){
    if(s.data)showChapter(s);
    document.title=title(s.id)+' · MLIP 方法实验室';
  }else s.root.querySelector('.br-article').innerHTML=home(s);
  if(old)position(s,old.id,old.offset);
  const selector=key==='language'?'[data-lang="'+value+'"]':'[data-full-origin]';
  s.root.querySelector(selector)?.focus({preventScroll:true});
}
function clearPlots(s) {
  s.figObserver?.disconnect();s.figResize?.disconnect();
  for(const el of s.plotElements||[])if(window.Plotly&&el._fullLayout)window.Plotly.purge(el);
  s.plotElements=[];s.figures=[];
}
function attachPlots(s) {
  s.plotElements=[...s.root.querySelectorAll('[data-figure]')];
  if(!s.plotElements.length)return;
  const create=async (el,selected='all')=>{
    const revision=el.plotRevision=(el.plotRevision||0)+1;
    try{
      const lib=await loadPlotly();
      if(active!==s||!el.isConnected||el.plotRevision!==revision)return;
      const original=s.figures[Number(el.dataset.figure)];
      const figure=structuredClone(original), layout={...figure.layout,autosize:true};
      delete layout.width;delete layout.height;
      if(selected!=='all'){
        figure.data=figure.data.filter(t=>(t.scene||'scene')===selected).map(t=>({...t,scene:'scene'}));
        const scene=layout[selected];
        for(const k of Object.keys(layout))if(/^scene\d*$/.test(k))delete layout[k];
        layout.scene={...scene,domain:{x:[0,1],y:[0,1]}};
        layout.annotations=[];layout.title=undefined;
      }
      if(el._fullLayout)lib.purge(el);
      el.replaceChildren();
      await lib.newPlot(el,figure.data,layout,{responsive:true,displaylogo:false,scrollZoom:false,showLink:false,plotGlPixelRatio:1});
      if(active!==s||!el.isConnected){lib.purge(el);return;}
      if(figure.frames?.length)await lib.addFrames(el,figure.frames);
      s.figResize.observe(el);
    }catch(err){if(el.isConnected)el.textContent='三维图加载失败：'+err.message+'。可下载本课 Notebook 查看原始数据。';}
  };
  s.renderPlot=create;
  s.figResize=new ResizeObserver(entries=>{for(const e of entries)if(e.target.isConnected&&e.target._fullLayout)window.Plotly?.Plots.resize(e.target);});
  s.figObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){s.figObserver.unobserve(entry.target);void create(entry.target);}},{rootMargin:'240px'});
  s.plotElements.forEach(el=>s.figObserver.observe(el));
}
function downloadAsset(i) {
  const d=getCatalog().downloads[i], block=document.getElementById('fb-download-'+i);
  if(!d||!block)return;
  const file=d.path.split('/').at(-1), objectURL=URL.createObjectURL(new Blob([bytes(block.textContent)],{type:'application/zip'}));
  const a=document.createElement('a');a.href=objectURL;a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(objectURL),20000);
}
async function copyCode(b) {
  const code=b.closest('.br-codeblock').querySelector('code');
  try{await navigator.clipboard.writeText(code.textContent);b.textContent='已复制';}
  catch{const r=document.createRange();r.selectNodeContents(code);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);b.textContent='已选中';}
}
const normalize=value=>String(value).normalize('NFKC').toLowerCase().replace(/[\s_\\{}^]/g,'').replace(/ℓ|ell/g,'l');
export function openOriginalSearch() {
  const s=active;if(!s)return;
  const dlg=s.root.querySelector('.br-search');if(!dlg||dlg.open)return;
  const restore=document.activeElement, input=dlg.querySelector('input'), results=dlg.querySelector('nav');
  let change=0;
  const update=async()=>{
    const rev=++change, query=input.value.trim(), q=normalize(query);
    if(!q){results.innerHTML='<p>输入术语、源代码或单元格 ID，可直接定位到原课相应位置。</p>';return;}
    results.textContent='正在检索…';
    try{
      searchPromise??=inflate('search').then(JSON.parse).then(rows=>rows.map(r=>({...r,nt:normalize(r.title),nb:normalize(r.body)})));
      const rows=await searchPromise;if(change!==rev||active!==s||!dlg.open)return;
      const matches=rows.map(r=>[r,r.cell===query?9:r.id===query?7:r.nt.includes(q)?5:r.nb.includes(q)?2:0]).filter(v=>v[1]).sort((a,b)=>b[1]-a[1]);
      results.innerHTML='<p>'+matches.length+' 个单元匹配'+(matches.length>24?'，显示前 24 个':'')+'</p>'+
        matches.slice(0,24).map(([r])=>{const p=r.body.toLowerCase().indexOf(query.toLowerCase()),start=Math.max(0,p-25);return '<a href="'+url(r.id,r.cell)+'"><small>'+escape(r.id)+'</small><strong>'+escape(r.title)+'</strong><span>'+escape(r.cell)+' · '+escape(r.body.slice(start,start+100))+'</span></a>';}).join('')+'<a href="#/prep?view=lookup&amp;q='+encodeURIComponent(query)+'">在术语与 PPT 反查中搜索 →</a>';
    }catch(err){results.textContent=err.message;}
  };
  input.value='';input.oninput=update;dlg.showModal();input.focus();update();
  dlg.onclick=e=>{if(e.target===dlg||e.target.closest('a,[data-close-search]'))dlg.close();};
  dlg.onclose=()=>{if(restore?.isConnected)restore.focus({preventScroll:true});};
}
function events(s) {
  s.root.onclick=e=>{
    const download=e.target.closest('a[download]');
    if(download){const index=getCatalog().downloads.findIndex(d=>d.path===download.getAttribute('href'));if(index>=0){e.preventDefault();downloadAsset(index);return;}}
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-full-nav')){
      const layout=s.root.querySelector('[data-full-book]');
      if(matchMedia('(max-width:1000px)').matches)layout.classList.toggle('br-open');
      else{s.ctx.progress.collapsed=layout.classList.toggle('br-collapsed');s.ctx.save();}
      updateNav(s);
    }else if(b.hasAttribute('data-lang'))switchPreference(s,'language',b.dataset.lang);
    else if(b.hasAttribute('data-full-search'))openOriginalSearch();
    else if(b.hasAttribute('data-full-copy'))void copyCode(b);
    else if(b.hasAttribute('data-full-download'))downloadAsset(+b.dataset.fullDownload);
    else if(b.hasAttribute('data-full-read')){
      const p=s.ctx.progress,was=p.done.includes(s.id);
      p.done=was?p.done.filter(x=>x!==s.id):[...p.done,s.id];s.ctx.save();
      b.setAttribute('aria-pressed',String(!was));b.textContent=was?'标为已读':'✓ 已读';
      s.root.querySelector('.br-left').innerHTML=menu(s);
    }else if(b.hasAttribute('data-reset-plot')){
      const div=s.root.querySelector('[data-figure="'+Number(b.dataset.resetPlot)+'"]');
      if(!div?._fullLayout)return;
      const layout=s.figures[+b.dataset.resetPlot].layout||{}, reset={};
      for(const scene of Object.keys(div._fullLayout).filter(key=>/^scene\d*$/.test(key)))reset[scene+'.camera']=layout[scene]?.camera||{eye:{x:1.25,y:1.25,z:1.25},up:{x:0,y:0,z:1},center:{x:0,y:0,z:0}};
      window.Plotly.relayout(div,reset);
    }
  };
  s.root.onchange=e=>{
    if(e.target.matches('[data-full-origin]'))switchPreference(s,'origin',e.target.value);
    if(e.target.matches('[data-scene-select]')){
      const el=s.plotElements[Number(e.target.dataset.sceneSelect)];s.figObserver.unobserve(el);
      void s.renderPlot(el,e.target.value);
    }
  };
}
export function disposeFullBook() {
  if(!active)return;
  clearPlots(active);
  if(active.root.dataset.readerId?.startsWith('original:')){active.root.onclick=null;active.root.onchange=null;}
  active=null;
}
export async function renderFullBook(root,params,ctx) {
  const id=params.get('chapter')||'', key=params.get('cell');
  if(active?.id===id&&root.dataset.readerId==='original:'+id&&root.querySelector('[data-full-book]')){
    active.anchor=key;
    if(key&&active.data)position(active,key);
    return;
  }
  disposeFullBook();
  const s={root,id,ctx,anchor:key,figures:[]};active=s;
  if(/^\d/.test(id)){ctx.progress.last=id;ctx.save();}
  document.title=(id?title(id):'MolSSI 完整课程')+' · MLIP 方法实验室';
  shell(s);events(s);
  if(!id)return;
  try{
    const data=await readChapter(id);
    if(active!==s||root.dataset.readerId!=='original:'+id)return;
    s.data=data;showChapter(s);position(s,s.anchor);
  }catch(error){if(active===s&&root.querySelector('.br-article'))root.querySelector('.br-article').textContent='无法读取课程：'+error.message;}
}
