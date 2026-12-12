const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {isDeepStrictEqual} = require('node:util');
const {gzipSync} = require('fflate');
const supplementPaths = require('./supplement-paths.json');
const models = require('./model-catalog.json');
const directorySummary = require('./directory-summaries.cjs');
const {typesetProse}=require('./inline-typeset.cjs');
const {readingHtml,references} = require('./course-references.cjs');
const {referenceIndex,numberedProse} = require('./numbered-prose.cjs');
const {attachStudio,studioScripts} = require('./studio-build.cjs');
const {chapterSyntax} = require('./code-syntax.cjs');

const strip = html => String(html).replace(/<annotation\b[^>]*>([\s\S]*?)<\/annotation>/gi, ' $1 ')
  .replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();

// Preserve local textual representations even when two outputs share exactly
// the same scientific payload; all changed images and meshes remain local.
function compact(doc) {
  return {...doc,cells:doc.cells.map(c => !c.local ? c : {...c,local:c.local.map((o,i) => {
    const up=c.upstream[i],key=o.kind==='png'?'data':o.kind==='plotly'?'figure':null;
    if (!key || up?.kind!==o.kind || !isDeepStrictEqual(o[key],up[key])) return o;
    const result={...o,reuseUpstream:i}; delete result[key];return result;
  })})};
}

function standalone(doc) {
  if(!doc.title?.zh || !doc.title?.en || !doc.cells?.length) throw Error('Invalid chapter '+doc.id);
  return {meta:{id:doc.id,title:doc.title,kind:'supplement'},doc};
}

function insertModelLesson(original, addition, model) {
  const {doc}=original;
  const index=doc.cells.findIndex(c=>c.id===model.after);
  if(index===-1) throw Error(model.id+' has an unknown source anchor '+model.after);
  const extra=addition.cells.map((c,i)=>({...c,modelAddition:model.id,startsAddition:i===0}));
  doc.cells.splice(index+1,0,...extra);
}

function createAssets(root) {
  const json=name=>JSON.parse(fs.readFileSync(path.join(root,name),'utf8'));
  const catalog=json('fullbook/catalog.json'), rows=[],files=new Map(),versions={};
  const figures=json('fullbook/figures/credits.json');
  function asset(id,source) {
    const bytes=Buffer.from(source);files.set(id+'.js',bytes);
    versions[id]=createHash('sha256').update(bytes).digest('hex').slice(0,16);
  }
  function payload(id,value) {
    const encoded=Buffer.from(gzipSync(Buffer.from(JSON.stringify(value)),{level:8,mtime:0})).toString('base64');
    asset(id,'document.currentScript.dataset.packed="'+encoded+'";\n');
  }
  studioScripts(root,asset);
  const originals=catalog.chapters.map(meta=>({meta,doc:json('fullbook/data/'+meta.id+'.json')}));
  const supplements=supplementPaths.foundations.map(id=>{
    const doc=json('fullbook/supplements/'+id+'.json');
    if(doc.id!==id)throw Error('Invalid chapter '+id);
    return standalone(doc);
  });
  for(const model of models) {
    const lesson=json('fullbook/model-lessons/'+model.id+'.json');
    attachStudio(root,lesson,model);
    if(lesson.id!==model.chapter || lesson.cells[0]?.id!==model.id) throw Error('Invalid model lesson '+model.id);
    if(model.after)insertModelLesson(originals.find(item=>item.meta.id===model.chapter),lesson,model);
    else supplements.push(standalone(lesson));
  }
  catalog.chapters.push(...supplements.map(item=>item.meta));
  const items=[...originals,...supplements];
  for(const {meta,doc} of items){
    meta.summary = directorySummary(meta.id);
    Object.assign(meta,references(doc,strip));
  }
  const index=referenceIndex(items);
  for(const {meta:chapter,doc} of items){
    for(const c of doc.cells.filter(c=>c.html))for(const lang of ['zh','en']){
      const numberedHtml=numberedProse(doc.id,c.id,lang,readingHtml(doc.id,c,lang),index);
      const html=typesetProse(numberedHtml,{chapter:doc.id,cell:c.id,lang});
      if(html!==c.html[lang]) (c.presentation??={})[lang]=html;
    }
    const {outline,objects}=chapter;
    for(const h of outline){
      const c=doc.cells.find(x=>x.id===h.cell);
      for(const lang of ['zh','en'])h.title[lang]=strip([...readingHtml(doc.id,c,lang).matchAll(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/gi)][h.index][2]);
    }
    payload('chapter-'+chapter.id,{...compact(doc),syntax:chapterSyntax(doc)});
    let title=chapter.title.zh,titleEn=chapter.title.en;
    for(const c of doc.cells){
      const heading=readingHtml(doc.id,c,"zh").match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
      if(heading)title=strip(heading[1]);
      const english=readingHtml(doc.id,c,"en").match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
      if(english)titleEn=strip(english[1]);
      let body=c.kind==='code'?c.source:strip(readingHtml(doc.id,c,'zh'))+'\n'+strip(readingHtml(doc.id,c,'en'));
      if(c.kind==='markdown'){
        const ids=[...c.html.zh.matchAll(/data-paper-figure="([^"]+)"/g)].map(match=>match[1]);
        for(const figure of figures.filter(item=>ids.includes(item.id))){
          body+='\n'+[figure.authors,figure.title,figure.figure,...Object.values(figure.zh),...Object.values(figure.en)].join(' ');
        }
      }
      rows.push({id:chapter.id,cell:c.id,title,titleEn,body});
    }
    for(const h of outline) {
      rows.push({id:chapter.id,cell:h.id,title:h.title.zh,titleEn:h.title.en,body:h.title.zh+' '+h.title.en,reference:h.number});
    }
    const names={eq:['式','Equation'],fig:['图','Figure'],code:['代码例','Code example']};
    for(const o of objects){
      const [zh,en]=names[o.kind];
      rows.push({id:chapter.id,cell:o.id,title:o.kind==='eq'?'('+o.number+')':zh+' '+o.number,titleEn:o.kind==='eq'?'('+o.number+')':en+' '+o.number,
        body:chapter.title.zh+' · '+chapter.title.en,reference:zh+' '+o.number,referenceEn:en+' '+o.number});
    }
  }
  require('./check-edition.cjs')(items);
  payload('search',rows);
  const plotly=require.resolve('plotly.js-gl3d-dist-min');
  asset('plotly',fs.readFileSync(plotly));
  catalog.plotlyLicense=fs.readFileSync(path.join(path.dirname(plotly),'LICENSE'),'utf8');
  catalog.assets=versions;
  catalog.downloads.push({path:'fullbook/resources/model-notebooks.zip',label:{zh:'19 本模型推演 Notebook · 完整代码与核验',en:'19 model notebooks · calculations, code and checks'}});
  catalog.downloads=catalog.downloads.map(d=>{
    const file=path.resolve(root,d.path);
    if(!file.startsWith(path.join(root,'fullbook','resources')+path.sep))throw Error(d.path);
    return {...d,bytes:fs.statSync(file).size};
  });
  return {files,catalog};
}
module.exports = function writeCourse(root){
  const {files,catalog}=createAssets(root),dir=path.join(root,'fullbook','assets');
  fs.mkdirSync(dir,{recursive:true});
  for(const [filename,body] of files)fs.writeFileSync(path.join(dir,filename),body);
  for(const file of ['chapter-invariant-models.js','chapter-equivariant-models.js'])
    fs.rmSync(path.join(dir,file),{force:true});
  return JSON.stringify(catalog).replace(/</g,'\\u003c');
};
module.exports.createAssets=createAssets;
