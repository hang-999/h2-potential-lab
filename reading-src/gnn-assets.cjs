const {makeMath}=require('../reader/markdown.cjs');
const typeset=makeMath();
const charts=['BasicArchitectures','ArchitectureNDim','ArchitectureNLayers','ArchitectureAggregation','ArchitectureMessagePassing'];

// Keep the author text, all original citation keys, and the source TeX in
// MathML annotations. No math runtime or font download is needed in the reader.
function typesetArticle(html){
  return html.replace(/(<d-article\b[^>]*>)([\s\S]*?)(<\/d-article>)/i,(_,open,body,close)=>{
    const math=body.replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<[^>]+>|([$]{1,2})([^$]+?)\1/g,(source,delimiter,tex)=>{
      if(!delimiter)return source;
      tex=tex.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
      const display=delimiter==='$$';
      const out=typeset(tex,display);
      return display?out.replace('<div class="book-equation" tabindex="0" aria-label="公式">','<span class="reading-equation">').replace(/<\/div>$/,'</span>'):out;
    });
    return open+math+close;
  });
}

function buildPerformanceData(read){
  const datasets={},specs={};
  for(const id of charts){
    const spec=JSON.parse(read('gnn/'+id+'.json'));
    for(const [name,rows] of Object.entries(spec.datasets)){
      if(Object.hasOwn(datasets,name)&&JSON.stringify(rows)!==JSON.stringify(datasets[name]))throw Error('Conflicting dataset '+name);
      datasets[name]=rows;
    }
    const {datasets:local,...rest}=spec;
    specs[id]={...rest,datasetNames:Object.keys(local)};
  }
  return 'window.distillPerformanceData='+JSON.stringify({datasets,specs})+';\n';
}
module.exports={typesetArticle,buildPerformanceData,charts};
