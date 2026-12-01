import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const root=fileURLToPath(new URL('../',import.meta.url));
const catalog=JSON.parse(fs.readFileSync(path.join(root,'fullbook/catalog.json')));
const embed=require('./view-build.cjs')(root);
const match=id=>{
  const found=embed.match(new RegExp('id="fb-'+id+'">([^<]+)</script>'));
  assert.ok(found,id);return Buffer.from(found[1],'base64');
};
let notebooks=0,all=0,plots=0,images=0,records=0;
for(const info of catalog.chapters){
  const bytes=fs.readFileSync(path.join(root,'fullbook/data',info.id+'.json'));
  assert.deepEqual(gunzipSync(match('chapter-'+info.id)),bytes,info.id);
  const {cells}=JSON.parse(bytes);
  assert.equal(new Set(cells.map(c=>c.id)).size,cells.length,info.id);
  for(const heading of info.outline){
    assert.ok(cells.some(c=>c.id===heading.id||c.html?.zh.includes('id="'+heading.id+'"')),info.id+' '+heading.id);
  }
  if(info.kind==='lesson'){notebooks++;all+=cells.length;}
  for(const cell of cells)for(const item of cell.upstream||[]){
    records++;
    if(item.kind==='plotly'){
      assert.ok(item.figure.data.every(t=>['surface','scatter3d'].includes(t.type)));plots++;
    }else if(item.kind==='png'){assert.ok(Buffer.from(item.data,'base64').subarray(1,4).toString()==='PNG');images++;}
    else assert.equal(item.kind,'text');
  }
}
assert.deepEqual([notebooks,catalog.chapters.length,all,records,plots,images],[22,29,720,258,9,46]);
const search=JSON.parse(gunzipSync(match('search')));
assert.ok(search.some(x=>x.id==='06b'&&x.body.includes('loss.backward(')));
assert.ok(search.some(x=>x.id==='08c'&&x.body.includes('torch.save')));
assert.ok(search.some(x=>x.id==='02b'&&x.cell==='0812677b'));
assert.deepEqual(gunzipSync(match('plotly')),fs.readFileSync(require.resolve('plotly.js-gl3d-dist-min')));
catalog.downloads.forEach((d,i)=>assert.deepEqual(match('download-'+i),fs.readFileSync(path.join(root,d.path))));
console.log('Complete reader embeds 29 documents, all 720 original notebook cells, 258 outputs, 55 figures, full search and both source downloads.');
