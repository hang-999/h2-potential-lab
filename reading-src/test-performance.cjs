const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {createHash}=require('node:crypto');
const {charts}=require('./gnn-assets.cjs');
const root=path.join(__dirname,'../reading/gnn');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const digest=buf=>createHash('sha256').update(buf).digest('hex');

module.exports=function verifyOriginalCharts(){
  const context={window:{}};
  vm.runInNewContext(read('performance-data.js'),context);
  const {datasets,specs}=JSON.parse(JSON.stringify(context.window.distillPerformanceData));
  assert.deepEqual(Object.keys(specs),charts);
  assert.equal(Object.keys(datasets).length,1);
  const rows=Object.values(datasets)[0];
  assert.equal(rows.length,3000);
  assert.equal(digest(JSON.stringify(rows)),'6d74a9a9aee5cd53644acd85fb346b23125c30077daa57fd7b46825460b8b7d6');
  for(const id of charts){
    const {datasetNames,...spec}=specs[id];
    const complete={...spec,datasets:Object.fromEntries(datasetNames.map(n=>[n,datasets[n]]))};
    assert.deepEqual(complete,JSON.parse(read(id+'.json')),id+' retains axes, transforms, selections and input values');
  }
  const manifest=JSON.parse(read('vendor/PROVENANCE.json'));
  const loader=read('performance-charts.js');
  for(const p of manifest){
    const stem=p.name+'-'+p.version;
    assert(loader.includes('vendor/'+stem+'.min.js'));
    assert.equal(digest(fs.readFileSync(path.join(root,'vendor',stem+'.min.js'))),p.bundleSha256);
    assert.match(read('vendor/'+stem+'-LICENSE.txt'),/Redistribution and use/);
  }
  for(const [lang,mathCount] of [['index',66],['zh',60]]){
    const html=read(lang+'.html');
    assert.doesNotMatch(html,/<script\b[^>]*\bsrc=['"](?:https?:|\/\/)|<merror\b/iu);
    assert.equal((html.match(/<math[\s>]/g)||[]).length,mathCount);
    assert.equal((html.match(/<annotation encoding="application\/x-tex">/g)||[]).length,mathCount);
    assert.deepEqual([...html.matchAll(/data-performance-chart="(\w+)"/g)].map(m=>m[1]),charts);
  }
  console.log('Verified all five original Vega-Lite specifications, 3,000 shared measurements, three licensed local bundles and bilingual MathML.');
};
