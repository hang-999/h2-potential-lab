// Invoked by prepare.py with verified upstream and portable Chinese source trees.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const {isDeepStrictEqual} = require('node:util');
const {makeMath, esc} = require('../reader/markdown.cjs');
const {correctProse} = require('../reader/source-notes.cjs');
const [orig, local, toolPath] = process.argv.slice(2);
const tools = toolPath || path.join(__dirname, 'tools/node_modules');
const {Marked} = require(path.join(tools, 'marked'));
const math = makeMath(path.join(tools, 'mathjax-full'));
const commit = 'c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf';
const gh = 'https://github.com/molssi-ai/e3nn-course';
const read = (dir, file) => fs.readFileSync(path.join(dir,file), 'utf8').replace(/^\uFEFF/,'');
const join = x => Array.isArray(x) ? x.join('') : x ?? '';
const text = c => join(c.source);
const pages = ['intro','setup','how-to-use','curriculum','further-reading','bibliography','style-guide'];
const cleanTitle = s => s.replace(/[*\x60]/g,'').trim();
const heading = s => /^\s*(#{1,3})\s+([^\n]+)$/m.exec(s);
const fileHash = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const slug = s => cleanTitle(s).toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu,'').trim().replace(/\s+/g,'-');

function bibliography(root) {
  const bib = read(root,'book/references.bib');
  const accents={'"':'\u0308',"'":'\u0301','\x60':'\u0300',v:'\u030c'};
  const decode=value=>value.replace(/\\i\b/g,'i').replace(/\\ss\b/g,'ß')
    .replace(/\\(["'v\x60])\s*\{?([a-z])\}?/gi,(_,mark,letter)=>(letter+accents[mark]).normalize('NFC'))
    .replace(/[{}]/g,'').replace(/\s+/g,' ').trim();
  return [...bib.matchAll(/^@\w+\{([^,]+),([\s\S]*?)^\}/gm)].map(([,key,body])=>{
    const fields = Object.fromEntries([...body.matchAll(/^\s*(\w+)\s*=\s*\{([\s\S]*?)\},?\s*$/gm)]
      .map(([,name,value])=>[name, decode(value)]));
    assert(fields.title && fields.author, key);
    const target = fields.doi ? 'https://doi.org/'+fields.doi : fields.url;
    const title = target ? '['+fields.title+']('+target+')' : fields.title;
    const volume = fields.volume && fields.volume+(fields.number?' ('+fields.number+')':'');
    const bodyText = [fields.author, title, fields.journal || fields.booktitle || fields.publisher, volume, fields.pages?.replace(/--/g,'–'), fields.year, fields.note].filter(Boolean).join('. ');
    return '- '+bodyText;
  }).join('\n');
}

function manual(root, id) {
  let md = read(root,'book/'+id+'.md');
  if(id==='intro') {
    const translations={
      setup:['环境配置','用 uv 安装课程环境，注册 Jupyter 内核，并通过一行等变性测试检查安装。'],
      'how-to-use':['如何使用本书','了解每节课的结构、建议学习路线，以及如何更新保存的 Notebook 输出。'],
      curriculum:['课程总览','查看五个已发布部分的 22 课、每课学习目标与所用的 e3nn 接口。'],
      '../notebooks/01a_symmetry_and_equivariance':['01a · 对称性与等变性','从第一课理解对称性何以成为模型的归纳偏置，以及数据增强的局限。']
    };
    md=md.replace(/^\x60{5}\{grid\}[^\n]*\n([\s\S]*?)^\x60{5}\s*$/gm,(_,body)=>
      [...body.matchAll(/^\x60{4}\{grid-item-card\}\s+([^\n]+)\n:link:\s+([^\n]+)\n:link-type:\s+doc\s*\n([\s\S]*?)^\x60{4}\s*$/gm)].map(([,name,target,description])=>{
        const [title,blurb]=root===local?translations[target]:[name,description.trim().replace(/\s+/g,' ')];
        return '- ['+title+']('+target+') — '+blurb;
      }).join('\n'));
  }
  const icons={github:'GitHub',code:'〈/〉',pencil:'✎',lightbulb:'◉',download:'↓',expand:'⛶','circle-half-stroke':'◐'};
  md=md.replace(/\{fa[bs]\}\x60([a-z-]+)\x60/g,(_,name)=>icons[name]||name);
  if(id==='style-guide') md=md.replace(/^\x60\x60\x60\{include\}[\s\S]*?^\x60\x60\x60/gm, read(root,'STYLE_GUIDE.md').replace(/^[^\n]*\n/,''));
  if(id==='bibliography') md=md.replace(/^\x60\x60\x60\{bibliography\}[\s\S]*?^\x60\x60\x60/gm,bibliography(root));
  if(root===local && id==='setup') md=md.replace('该项目由[紫外线](https://docs.astral.sh/uv/)负责管理。如果您没有该人员，请自行处理。','本项目使用 [uv](https://docs.astral.sh/uv/) 管理环境。尚未安装 uv 的读者可以执行下方命令。');
  return md.replace(/^\([\w.:-]+\)=[ \t]*$/gm,'');
}

const lessons = fs.readdirSync(path.join(orig,'notebooks')).filter(n=>n.endsWith('.ipynb')).sort();
const books = new Map();
function register(id,filename,kind,en,zh) {
  assert.equal(en.length,zh.length,id);
  const first = lang => cleanTitle(heading(text(lang[0]))?.[2] || id);
  const chapter = {id,title:{zh:first(zh),en:first(en)},kind,filename,outline:[]};
  const anchors = new Map();
  en.forEach((c,i)=>{
    const t = zh[i]; assert.equal(c.id,t.id, id+' cell ID'); assert.equal(c.cell_type,t.cell_type);
    if(c.cell_type==='code') { assert.equal(text(c),text(t),id+' code '+c.id); return; }
    const a=heading(text(c)), b=heading(text(t));
    if(a && b) chapter.outline.push({id:c.id,level:a[1].length,title:{en:cleanTitle(a[2]),zh:cleanTitle(b[2])}});
    for(const s of [text(c),text(t)]) {
      for(const [,label] of s.matchAll(/^#{1,6}\s+(.+)$/gm)) anchors.set(slug(label),c.id);
      for(const [,anchor] of s.matchAll(/<a\s+id="([^"]+)"/g)) anchors.set(anchor.toLowerCase(),c.id);
    }
  });
  books.set(id,{chapter,en,zh,anchors});
}
for(const file of lessons) {
  const f = 'notebooks/'+file;
  register(file.split('_')[0],file,'lesson',JSON.parse(read(orig,f)).cells,JSON.parse(read(local,f)).cells);
}
for (const id of pages) {
  const en = manual(orig,id), zh=manual(local,id);
  const split = s=>s.split(id==='how-to-use'?/(?=^#{2,3} )/m:/(?=^## (?!#))/m);
  const a=split(en),b=split(zh);
  const chunks=s=>s.map((source,i)=>({id:id+'-'+(i+1),cell_type:'markdown',source}));
  register(id,id+'.md','page',chunks(a.length===b.length?a:[en]),chunks(a.length===b.length?b:[zh]));
}
const byFilename = new Map([...books.values()].map(({chapter:c})=>[c.filename.replace(/\.(?:md|ipynb)$/,''),c.id]));
const capsule = (id,cell) => '#/prep?chapter='+encodeURIComponent(id)+(cell?'&cell='+encodeURIComponent(cell):'');
function resolveLink(raw,chapter,lang) {
  if(/^https?:\/\//i.test(raw)) {
    const external = new URL(raw);
    if(external.hostname==='molssi-ai.github.io' && external.pathname.includes('/e3nn-course/')) {
      const route=byFilename.get(path.posix.basename(external.pathname,'.html'));
      if(route) return {href:capsule(route,books.get(route).anchors.get(slug(decodeURIComponent(external.hash.slice(1)))))};
    }
    return {href:raw};
  }
  if(/^mailto:/i.test(raw)) return {href:raw};
  const [file,fragment]=raw.split('#');
  const base=path.posix.basename(file).replace(/\.(?:ipynb|md|html)$/,'');
  const id=file ? byFilename.get(base) : chapter.id;
  if(id) return {href:capsule(id,fragment ? books.get(id).anchors.get(slug(decodeURIComponent(fragment))) : undefined)};
  if(/^\d+[a-z]?_.*\.ipynb$/.test(path.posix.basename(file)))return {label:lang==='zh'?'上游规划':'planned upstream'};
  if(file.includes('course_utils') || file.endsWith('README.md'))return {href:'fullbook/resources/'+(lang==='zh'?'molssi-zh-cpu.zip':'molssi-original-c7b8e1be.zip'),download:true};
  return {href:gh+'/blob/'+commit+'/'+path.posix.normalize(path.posix.join(chapter.kind==='page'?'book':'notebooks',file))};
}

function markdown(source,chapter,lang) {
  const markers=[];
  const stash=(html,block=false)=>{
    const tag='MOLSSIPLACEHOLDER'+markers.length+'END';
    markers.push({tag,html,block}); return block?'\n\n'+tag+'\n\n':tag;
  };
  function renderTex(tex,display) {
    // Avoid changing code or the source in the downloadable notebooks.
    const normalized=tex.replace(/\\rhat\b/g,'\\hat{\\mathbf{r}}').replace(/\\RR\b/g,'\\mathbb{R}').replace(/\\tpw\b/g,'\\otimes_w');
    return math(normalized,display);
  }
  let s=source.replace(/\r\n/g,'\n');
  s=s.replace(/<details>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi,(_,label,body)=>
    stash('<details class="full-solution"><summary>'+esc(label.trim())+'</summary>'+markdown(body.trim(),chapter,lang)+'</details>',true));
  s=s.replace(/<div\s+style="[^"]*">([\s\S]*?)<\/div>/gi,(_,body)=>stash('<aside class="full-note">'+markdown(body.trim(),chapter,lang)+'</aside>',true));
  s=s.replace(/^:::\{(admonition|tip|note)\}[ \t]*([^\n]*)\n([\s\S]*?)^:::[ \t]*$/gm,(_,type,label,body)=>
    stash('<aside class="full-note">'+(label.trim()?'<strong>'+esc(label.trim())+'</strong>':'')+markdown(body.replace(/^:class:.*$/m,''),chapter,lang)+'</aside>',true));
  s=s.replace(/^([ \t]{0,3})(\x60{3,})([^\n]*)\n([\s\S]*?)^[ \t]{0,3}\2[ \t]*(?=\n|$)/gm,(_,indent,ticks,language,code)=>{
    const lines=code.replace(/\n$/,'').split('\n').map(line=>line.startsWith(indent)?line.slice(indent.length):line);
    return stash('<pre><code>'+esc(lines.join('\n'))+'</code></pre>',true);
  });
  s=s.replace(/(\x60{1,2})([^\x60]+?)\1/g,(_,delimiter,code)=>stash('<code>'+esc(code.trim())+'</code>'));
  s=s.replace(/<pre>([\s\S]*?)<\/pre>/ig,(_,code)=>stash('<pre>'+esc(code)+'</pre>',true));
  s=s.replace(/\\\$/g,()=>stash('$'));
  s=s.replace(/\$\$([\s\S]*?)\$\$/g,(_,tex)=>stash(renderTex(tex,true),true))
     .replace(/\$([^$]+?)\$/g,(_,tex)=>stash(renderTex(tex,false)));
  const marked = new Marked({gfm:true});
  marked.use({renderer:{
    link(token) {
      const link=resolveLink(token.href,chapter,lang),label=this.parser.parseInline(token.tokens);
      if(!link.href)return label+' <small>('+esc(link.label)+')</small>';
      return '<a href="'+esc(link.href)+'"'+(link.download?' download':'')+(link.href.startsWith('http')?' target="_blank" rel="noopener noreferrer"':'')+'>'+label+'</a>';
    },
    html(token) {
      // The source uses a few small formatting tags. Images and all numerical
      // outputs travel via the typed output interface; never run notebook HTML.
      return token.text.replace(/<\/?([a-z][\w-]*)\b([^>]*)>/gi,(tag,name,attrs)=>{
        if(/^(b|strong|i|em|sup|sub|li|ul|ol|code|br|kbd)$/i.test(name))return '<'+(tag.startsWith('</')?'/':'')+name.toLowerCase()+'>';
        if(name==='a' && /^\s+id="[\w-]+"$/.test(attrs))return '';
        return '';
      });
    }
  }});
  let html=marked.parse(s,{async:false});
  // Marks in nested details and notes have already been resolved recursively.
  for(let i=markers.length-1;i>=0;i--){
    const {tag,html:value,block}=markers[i];
    if(block) html=html.replaceAll('<p>'+tag+'</p>',()=>value);
    html=html.replaceAll(tag,()=>value);
  }
  assert(!html.includes('MOLSSIPLACEHOLDER'));
  return html;
}

function output(o) {
  const data=o.data||{}, alt=join(data['text/plain']);
  if(data['application/vnd.plotly.v1+json'])return {kind:'plotly',figure:data['application/vnd.plotly.v1+json'],...(alt?{text:alt}:{})};
  if(data['image/png'])return {kind:'png',data:join(data['image/png']),text:alt};
  if(o.output_type==='stream')return {kind:'text',name:o.name,text:join(o.text)};
  if(o.output_type==='error')return {kind:'text',name:'error',text:(o.traceback||[]).join('\n')||o.ename+': '+o.evalue};
  assert(Object.hasOwn(data,'text/plain'),'Unsupported upstream MIME '+Object.keys(data));
  return {kind:'text',text:alt};
}

function correctChinese(cell, source) {
  if(cell!=='1a672311')return source;
  return source.split('\n').map(line=>{
    if(line.startsWith('- 一种**表示**'))return '- **表示**把群元素映射为矩阵，并满足同态关系 $D(g_1g_2)=D(g_1)D(g_2)$。本节对向量、二阶张量以及最高角阶为 $l=3$ 的 Wigner 表示逐项检验了这一关系。';
    if(line.startsWith('- 不可约表示可以分解'))return '- 有限维正交表示可分解为不可约表示的直和。两个极向量的外积在旋转下分为三个不变子空间，角阶分别为 $l=0,1,2$，维数分别为 $1,3,5$。在完整 $O(3)$ 下，它们的类型为 \x600e + 1e + 2e\x60。';
    return line;
  }).join('\n');
}

function editorial(chapter,c,t,lang) {
  if(c.id==='1a672311') {
    const note = lang==='zh'?'译注与原例勘误：此处的 1、3、5 是三个子空间的维数。英文例子写作 1o；若二阶张量是两个极向量的外积，反演时两次负号相消，反对称部分对应轴向量 1e。只检验正旋转时，1o 和 1e 的表示矩阵相同。':
      'Editorial note. The three irreducible blocks have dimensions 1, 3 and 5. For the outer product of two polar vectors, inversion leaves the antisymmetric block even, so its O(3) label is 1e. The 1o written in the upstream example agrees with 1e only on proper rotations.';
    return '<aside class="full-note">'+esc(note)+'</aside>';
  }
  if(lang!=='zh')return '';
  const corrected=correctProse(c.id,text(t));
  return corrected!==text(t)?'<details class="full-editor"><summary>中文精读版校注</summary>'+markdown(corrected,chapter,lang)+'</details>':'';
}

const dataDir = path.join(__dirname,'data');
fs.mkdirSync(dataDir,{recursive:true});
const coverage=[];
for(const {chapter,en,zh} of books.values()) {
  const row={id:chapter.id,markdown:0,code:0,outputs:0,png:0,plotly:0,solutions:0,changed:0};
  const eq={zh:0,en:0};
  const cells=en.map((c,i)=>{
    const t=zh[i];
    if(c.cell_type==='code') {
      const up=c.outputs.map(output),loc=t.outputs.map(output);
      row.code++;row.outputs+=up.length;
      row.png+=up.filter(o=>o.kind==='png').length;row.plotly+=up.filter(o=>o.kind==='plotly').length;
      const differs=!isDeepStrictEqual(c.outputs,t.outputs);
      if(differs)row.changed++;
      return {id:c.id,kind:'code',source:text(c),upstream:up,...(differs?{local:loc}:{})};
    }
    row.markdown++;
    row.solutions+=(text(c).match(/<summary>\s*Solution\s*<\/summary>/gi)||[]).length;
    const html={};
    for(const [language,cell] of [['en',c],['zh',t]]) {
      try {
        const source=language==='zh'?correctChinese(cell.id,text(cell)):text(cell);
        html[language]=markdown(source,chapter,language).replace(/<div class="book-equation"/g,()=>{
          const n=++eq[language];
          return '<div data-equation="'+n+'" id="eq-'+chapter.id+'-'+n+'" class="book-equation"';
        })+editorial(chapter,c,t,language);
      } catch(error) {throw new Error(chapter.id+'/'+c.id+'/'+language+' '+error.message,{cause:error});}
    }
    return {id:c.id,kind:'markdown',html};
  });
  fs.writeFileSync(path.join(dataDir,chapter.id+'.json'),JSON.stringify({id:chapter.id,cells})+'\n');
  if(chapter.kind==='lesson')coverage.push(row);
}
const total=Object.fromEntries(Object.keys(coverage[0]).slice(1).map(k=>[k,coverage.reduce((sum,r)=>sum+r[k],0)]));
assert.deepEqual(total,{markdown:460,code:260,outputs:258,png:46,plotly:9,solutions:66,changed:141});
assert.equal(lessons.length,22);assert.equal(pages.length,7);
const downloads=[
  {path:'fullbook/resources/molssi-original-c7b8e1be.zip',label:'英文上游原包 · Notebook、原始输出、数据与权重'},
  {path:'fullbook/resources/molssi-zh-cpu.zip',label:'中文本地版 · Notebook、复算输出、数据与权重'}
];
const catalog={commit,chapters:[...books.values()].map(b=>b.chapter),downloads};
fs.writeFileSync(path.join(__dirname,'catalog.json'),JSON.stringify(catalog)+'\n');
fs.writeFileSync(path.join(__dirname,'coverage.json'),JSON.stringify({commit,coverage,total,pages,downloads:downloads.map(d=>({...d,sha256:fileHash(path.join(__dirname,'..',d.path))}))},null,2)+'\n');
console.log(JSON.stringify({lessons:lessons.length,pages:pages.length,...total}));
