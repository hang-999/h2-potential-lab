import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {sourcePanel,formatProseCode} from './code-panel.mjs';
import syntax from './code-syntax.cjs';

const text = html => html.replace(/<\/?span\b[^>]*>/g,'')
  .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
const sample='def energy_α(r):\n\t"""含 E < 2 Å; keep &lt; and a\u00a0b."""\n'+
  '    # <script> must remain literal\n    return f"Δ={max(r, 0x10):.3f}"\n';
const colored=syntax.highlight(sample);
assert.equal(text(colored),sample);
assert(!colored.includes('<script>'));
for(const style of ['kw','comment','str','fn','num'])assert(colored.includes('class="py-'+style+'"'));
const base=new URL('./data/',import.meta.url);
let count=0,snippets=0;
for(const name of fs.readdirSync(base)){
  const doc=JSON.parse(fs.readFileSync(new URL(name,base))),compiled=syntax.chapterSyntax(doc);
  for(const c of doc.cells){
    if(c.kind==='code'){assert.equal(text(compiled[c.id]),c.source,c.id);count++;}
    else for(const lang of ['zh','en']){
      const blocks=compiled[c.id]?.[lang]||[];
      for(const [i,match] of [...c.html[lang].matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi)].entries()){
        const source=text(match[1].replace(/^<code>([\s\S]*)<\/code>$/,'$1').replaceAll('&quot;','"').replaceAll('&#39;',"'"));
        assert.equal(text(blocks[i].markup),source,c.id+'/'+lang+'/'+i);snippets++;
      }
    }
  }
}
assert.equal(count,260);
const real=JSON.parse(fs.readFileSync(new URL('12a.json',base))).cells.find(c=>c.id==='37066920');
assert.equal(real.source.split('\n').length,50);
assert.match(real.upstream[0].text,/5 separate instructions/);
for(const lines of [24,25,50]){
  const panel=sourcePanel(real.id,'Python',lines,syntax.highlight(real.source),'en');
  assert.match(panel,/<pre tabindex="0"/);
  assert(!panel.includes(' hidden'));
  assert.equal(panel.includes('data-code-toggle aria-expanded="true"'),lines>24);
}
const snippetHtml='<pre><code>def f(): return -1</code></pre>';
const example=syntax.chapterSyntax({cells:[{kind:'markdown',id:'example',html:{zh:snippetHtml,en:snippetHtml}}]});
assert.match(formatProseCode(snippetHtml,'example',example.example.en,'en'),/class="py-kw">def<\/span>/);

// WCAG normal-text contrast for all five token colors and the surrounding text.
const css=fs.readFileSync(fileURLToPath(new URL('../reader/book.css',import.meta.url)),'utf8');
const palettes=[...css.matchAll(/--code-paper:(#[\da-f]+);[\s\S]*?--output-paper:(#[\da-f]+);/g)];
assert.equal(palettes.length,2);
function luminance(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255)
    .map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
  return r*.2126+g*.7152+b*.0722;
}
let lowest=Infinity;
for(const [decl,bg] of palettes){
  for(const [,key,value] of decl.matchAll(/--code-(kw|fn|str|num|comment|ink):(#[\da-f]+);/g)){
    const a=luminance(bg),b=luminance(value),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    assert(ratio>=4.5,key+' on '+bg);lowest=Math.min(lowest,ratio);
  }
}
console.log(count+' notebook sources and '+snippets+' bilingual snippets retain source text; tokens, folding, and both themes checked. Minimum text contrast '+lowest.toFixed(2)+':1.');
