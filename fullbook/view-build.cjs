const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {isDeepStrictEqual} = require('node:util');
const {gzipSync} = require('fflate');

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
function createAssets(root) {
  const json=name=>JSON.parse(fs.readFileSync(path.join(root,name),'utf8'));
  const catalog=json('fullbook/catalog.json'), rows=[],files=new Map(),versions={};
  function asset(id,source) {
    const bytes=Buffer.from(source);files.set(id+'.js',bytes);
    versions[id]=createHash('sha256').update(bytes).digest('hex').slice(0,16);
  }
  function payload(id,value) {
    const encoded=Buffer.from(gzipSync(Buffer.from(JSON.stringify(value)),{level:8,mtime:0})).toString('base64');
    asset(id,'document.currentScript.dataset.packed="'+encoded+'";\n');
  }
  for(const chapter of catalog.chapters){
    const doc=json('fullbook/data/'+chapter.id+'.json');
    payload('chapter-'+chapter.id,compact(doc));
    let title=chapter.title.zh,titleEn=chapter.title.en;
    for(const c of doc.cells){
      const heading=c.html?.zh.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
      if(heading)title=strip(heading[1]);
      const english=c.html?.en.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/i);
      if(english)titleEn=strip(english[1]);
      rows.push({id:chapter.id,cell:c.id,title,titleEn,body:c.kind==='code'?c.source:strip(c.html.zh)+'\n'+strip(c.html.en)});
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
  return JSON.stringify(catalog).replace(/</g,'\\u003c');
};
module.exports.createAssets=createAssets;
