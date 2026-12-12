const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {typesetProse,inlineMath}=require('./inline-typeset.cjs');
const {attachStudio}=require('./studio-build.cjs');
const models=require('./model-catalog.json');
const annotations=s=>[...s.matchAll(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g)].map(m=>m[1]);
const root=path.join(__dirname,'..');
const checks=[
  ['N_c','N_c'],['N_c×M','N_c\\times M'],['N_c×4','N_c\\times 4'],['R̃','\\widetilde R'],
  ['a_ss=‖Vv‖/2','a_{ss}=\\lVert V\\mathbf v\\rVert/2'],['Y¹=√3u','Y^{1}=\\sqrt{3}\\,\\mathbf u'],
  ['Gⱼ=(1,sⱼ)','G_j=(1,s_j)'],['v=g(û₁+û₂)','\\mathbf v=g(\\hat{\\mathbf u}_1+\\hat{\\mathbf u}_2)'],
  ['4–6 Å','4\\text{–}6\\,\\text{Å}'],['1.25e-3 eV/Å²','1.25\\times10^{-3}\\,\\mathrm{eV}/\\text{Å}^{2}'],
  ['(eV/Å)²','\\big(\\mathrm{eV}/\\text{Å}\\big)^2'],['10⁻⁹','10^{-9}'],['ν=3','\\nu=3'],
  ['1e-3','1\\times10^{-3}'],['Nᵦ','N_b'],['D₁₀','D_{10}'],['r꜀','r_{c}'],['2×1o','2\\times1\\mathrm o']
];
for(const [source,tex] of checks)assert.deepEqual(annotations(typesetProse('<p>'+source+'</p>')),[tex],source);
const protectedHtml='<a href="#/prep?chapter=05b&amp;cell=385d737c.eq-1">(II.2.2)</a>'+
  '<pre><code>θ=60; h_i = obj.ε_O</code></pre>'+inlineMath('D_{00}')+
  '<kbd>R_c</kbd><span id="r_ij">se_e2_a, index_add_, edge_shift, r_ij.txt, file:///tmp/r_ij.py</span>';
assert.equal(typesetProse(protectedHtml),protectedHtml);
// Both languages retain every source equation, code example, and link.
const count={};
for(const folder of ['data','model-lessons','supplements']){
  const totals={zh:0,en:0};
  const dir=path.join(__dirname,folder);
  for(const name of fs.readdirSync(dir).filter(file=>file.endsWith('.json'))){
    const doc=JSON.parse(fs.readFileSync(path.join(dir,name),'utf8'));
    if(folder==='model-lessons')attachStudio(root,doc,models.find(m=>m.id+'.json'===name));
    for(const cell of doc.cells.filter(c=>c.html))for(const lang of ['zh','en']){
      const raw=cell.html[lang],out=typesetProse(raw);
      assert.equal(typesetProse(out),out,doc.id+'/'+cell.id+'/'+lang);
      for(const pattern of [/<pre\b[^>]*>[\s\S]*?<\/pre>/g,/<a\b[^>]*>[\s\S]*?<\/a>/g,/<math\b[^>]*>[\s\S]*?<\/math>/g]){
        for(const [block] of raw.matchAll(pattern))assert.ok(out.includes(block),cell.id);
      }
      assert.doesNotMatch(out,/<merror\b|mathcolor="red"/i);
      totals[lang]+=annotations(out).length-annotations(raw).length;
    }
  }
  assert(totals.en>100&&totals.zh>100,folder);
  count[folder]=totals;
}
console.log('Verified bilingual typesetting, archived markup and scientific notation.',count);
