const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {isDeepStrictEqual} = require('node:util');
const {gzipSync} = require('fflate');
const supplementPaths = require('./supplement-paths.json');
const models = require('./model-catalog.json');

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

function headings(cells) {
  return cells.flatMap(cell => {
    const heading = lang => cell.html?.[lang]?.match(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/i);
    const zh=heading('zh'), en=heading('en');
    return zh && en ? [{id:cell.id,title:{zh:strip(zh[2]),en:strip(en[2])},level:Number(zh[1])}] : [];
  });
}

function standalone(doc) {
  if(!doc.title?.zh || !doc.title?.en || !doc.cells?.length) throw Error('Invalid chapter '+doc.id);
  return {meta:{id:doc.id,title:doc.title,kind:'supplement',outline:headings(doc.cells)},doc};
}

function insertModelLesson(original, addition, model) {
  const {doc,meta}=original;
  const index=doc.cells.findIndex(c=>c.id===model.after);
  if(index===-1) throw Error(model.id+' has an unknown source anchor '+model.after);
  const following=new Set(doc.cells.slice(index+1).map(c=>c.id));
  const nextHeading=meta.outline.findIndex(h=>following.has(h.id));
  const extra=addition.cells.map((c,i)=>({...c,modelAddition:model.id,startsAddition:i===0}));
  doc.cells.splice(index+1,0,...extra);
  meta.outline.splice(nextHeading<0?meta.outline.length:nextHeading,0,...headings(extra));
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
  const originals=catalog.chapters.map(meta=>({meta,doc:json('fullbook/data/'+meta.id+'.json')}));
  const supplements=supplementPaths.foundations.map(id=>{
    const doc=json('fullbook/supplements/'+id+'.json');
    if(doc.id!==id)throw Error('Invalid chapter '+id);
    return standalone(doc);
  });
  for(const model of models) {
    const lesson=json('fullbook/model-lessons/'+model.id+'.json');
    if(lesson.id!==model.chapter || lesson.cells[0]?.id!==model.id) throw Error('Invalid model lesson '+model.id);
    if(model.after)insertModelLesson(originals.find(item=>item.meta.id===model.chapter),lesson,model);
    else supplements.push(standalone(lesson));
  }
  catalog.chapters.push(...supplements.map(item=>item.meta));
  for(const {meta:chapter,doc} of [...originals,...supplements]){
    payload('chapter-'+chapter.id,compact(doc));
    let title=chapter.title.zh,titleEn=chapter.title.en;
    for(const c of doc.cells){
      const heading=c.html?.zh.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
      if(heading)title=strip(heading[1]);
      const english=c.html?.en.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
      if(english)titleEn=strip(english[1]);
      let body=c.kind==='code'?c.source:strip(c.html.zh)+'\n'+strip(c.html.en);
      if(c.kind==='markdown'){
        const ids=[...c.html.zh.matchAll(/data-paper-figure="([^"]+)"/g)].map(match=>match[1]);
        for(const figure of figures.filter(item=>ids.includes(item.id))){
          body+='\n'+[figure.authors,figure.title,figure.figure,...Object.values(figure.zh),...Object.values(figure.en)].join(' ');
        }
      }
      rows.push({id:chapter.id,cell:c.id,title,titleEn,body});
    }
  }
  payload('search',rows);
  const plotly=require.resolve('plotly.js-gl3d-dist-min');
  asset('plotly',fs.readFileSync(plotly));
  catalog.plotlyLicense=fs.readFileSync(path.join(path.dirname(plotly),'LICENSE'),'utf8');
  catalog.assets=versions;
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
