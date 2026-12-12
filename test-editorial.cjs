/* Offline assets, shared typography and scientific colour roles. */
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
const html=read('index.html'), child=read('h2/index.html'),tokens=read('course-tokens.css');
assert(Buffer.byteLength(html)<8e6,'The offline course landing page exceeded 8 MB');
for(const doc of [html,child]){
  assert(doc.includes(tokens.trim()),'Load the same palette and type scale in both pages');
  for(const family of ['JetBrains Mono','Noto Sans SC','Inter','STIX Two Math'])assert(doc.includes('font-family: "'+family+'"'));
}
const fonts=[...read('fonts/fonts.css').matchAll(/url\("(fonts\/[^"]+\.woff2)"\)/g)].map(x=>x[1]);
assert.equal(fonts.length,6);
for(const file of fonts){
  const bytes=fs.readFileSync(path.join(__dirname,file));
  assert.equal(bytes.subarray(0,4).toString(),'wOF2',file);
  assert.equal(bytes.readUInt32BE(8),bytes.length,file);
  assert(html.includes(file)&&child.includes(file));
}
const brightness=c=>c.match(/\w\w/g).map(s=>parseInt(s,16)/255)
  .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  .reduce((v,x,i)=>v+x*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>{const x=brightness(a),y=brightness(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const ratios=[];
for(const style of tokens.split('}').slice(0,2)){
 const c=Object.fromEntries([...style.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6}|#fff|white)/ig)].map(m=>[m[1],['white','#fff'].includes(m[2])?'#ffffff':m[2]]));
 for(const role of ['title','ink','muted','blue'])for(const bg of ['panel','panel-alt'])ratios.push(contrast(c[role],c[bg]));
 ratios.push(contrast(c['button-fill'],c['button-ink']));
}
assert(Math.min(...ratios)>=4.5);
for(const css of ['cover.css','experiments.css','fullbook/editorial.css','prep/editorial.css','lab-editorial.css'])assert(html.includes(read(css).trim()),css);
assert(read('cover.css').includes('prefers-reduced-motion:no-preference'));
for(const [dir,n]of [['prep/notebooks',6],['fullbook/resources/model-notebooks',19]]){
 const items=fs.readdirSync(path.join(__dirname,dir)).filter(x=>x.endsWith('.ipynb'));
 assert.equal(items.length,n);
 for(const x of items)assert(JSON.parse(read(dir+'/'+x)).cells.some(c=>c.cell_type==='code'),x);
}
console.log('Shared course UI verified, 6 offline fonts, 25 notebooks, minimum base text contrast '+Math.min(...ratios).toFixed(2)+':1.');
