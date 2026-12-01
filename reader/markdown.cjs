// Render only the Markdown patterns used by these notebooks, keeping all HTML authoring
// local. Never pass notebook HTML, image URLs, widget data, or raw CSS to the reader.
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function makeMath(dir) {
 const path=require('node:path');
 const lib=dir?path.join(path.resolve(dir),'js'):'mathjax-full/js';
 const {mathjax}=require(lib+'/mathjax.js');
 const {TeX}=require(lib+'/input/tex.js');
 const {liteAdaptor}=require(lib+'/adaptors/liteAdaptor.js');
 const {RegisterHTMLHandler}=require(lib+'/handlers/html.js');
 const {STATE}=require(lib+'/core/MathItem.js');
 const {SerializedMmlVisitor}=require(lib+'/core/MmlTree/SerializedMmlVisitor.js');
 require(lib+'/input/tex/AllPackages.js');
 RegisterHTMLHandler(liteAdaptor());
 const input=new TeX({packages:['base','ams','newcommand','boldsymbol','mathtools','color','braket','textmacros','physics']});
 const doc=mathjax.document('',{InputJax:input}),visitor=new SerializedMmlVisitor(),cache=new Map();
 return function render(tex,display=false){
   const key=(display?'D':'I')+tex;
   if(cache.has(key))return cache.get(key);
   const tree=doc.convert(tex.trim(),{end:STATE.COMPILED,display});
   let mml=visitor.visitTree(tree).replace(/>\s+</g,'><').replace(/ (?:data-mjx-[\w-]+|data-mml-node|data-semantic-[\w-]+)="[^"]*"/g,'');
   if(/<merror\b|mathcolor="red"|<(?:annotation-xml|a|script)\b|\s(?:href|on\w+)="/i.test(mml))throw Error('MathML 解析出错：'+tex+' → '+mml.slice(0,350));
   // Preserve source identity for copy/accessibility. <semantics> needs a single
   // presentation child; a wrapping mrow also handles empty and compound TeX.
   mml=mml.replace(/^(<math[^>]*>)([\s\S]*)<\/math>$/,(_,h,body)=>h+'<semantics><mrow>'+body+'</mrow><annotation encoding="application/x-tex">'+esc(tex.trim())+'</annotation></semantics></math>');
   const result=display?'<div class="book-equation" tabindex="0" aria-label="公式">'+mml+'</div>':'<span class="book-inline-math">'+mml+'</span>';
   cache.set(key,result);return result;
 };
}
const controls=/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g;
function renderMarkdown(source,renderMath){
 const tokens=[];const put=html=>'\uE000'+(tokens.push(html)-1)+'\uE001';
 const expand=text=>text.replace(/\uE000(\d+)\uE001/g,(_,i)=>tokens[i]);
 let text=source.replace(controls,'').replace(/\r/g,'').replace(/<!--[\s\S]*?-->/g,'');
 text=text.replace(/<summary\b[^>]*>[\s\S]*?<\/summary>/gi,'').replace(/<\/?details\b[^>]*>/gi,'')
   .replace(/<code>([^<]*)<\/code>/gi,(_,s)=>put('<code>'+esc(s)+'</code>'))
   .replace(/<\/?b>/gi,'**').replace(/<\/?i>/gi,'*')
   .replace(/<sup>([\d+−-]+)<\/sup>/gi,(_,s)=>put('<sup>'+esc(s)+'</sup>'))
   .replace(/<li>/gi,'\n- ').replace(/<\/?(?:ul|pre|li)>/gi,'\n');
 // Protect code before finding TeX delimiters. Backslash-dollar is literal.
 text=text.replace(/```[^\n]*\n([\s\S]*?)```/g,(_,s)=>'\n\n'+put('<pre><code>'+esc(s.trimEnd())+'</code></pre>')+'\n\n')
   .replace(/`([^`\n]+)`/g,(_,s)=>put('<code>'+esc(s)+'</code>'))
   .replace(/\\\$/g,()=>put('$')).replace(/\$\$([\s\S]*?)\$\$/g,(_,s)=>'\n\n'+put(renderMath(s,true))+'\n\n')
   .replace(/\$([^$]+?)\$/g,(_,s)=>put(renderMath(s,false)));
 // Match image links before Markdown links and keep references to third-party
 // figures out of the publication. Relative course links remain readable labels.
 text=text.replace(/!\[[^\]]*\]\([^\n)]*\)/g,'').replace(/<\/?(?:div|span|center|img|figure|figcaption|a)\b[^>]*>/gi,'');
 function inline(s){
   let out=esc(s.trim()).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(_,label,url)=>{
     try{const u=new URL(url.replace(/&amp;/g,'&'));if(['http:','https:'].includes(u.protocol)&&!u.username&&!u.password)return '<a href="'+esc(u.href)+'" rel="noopener noreferrer" target="_blank">'+label+'</a>';}catch{}
     return label;
   });
   out=out.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g,'<em>$1</em>');
   return expand(out);
 }
 const lines=text.split('\n'),blocks=[];let i=0;
 const listLine=/^\s*(?:[-*+]|\d+[.)])\s+/;
 const isSpecial=s=>/^(?:\s*$|#{1,6}\s+|>|\||\s*(?:[-*+]|\d+[.)])\s+)/.test(s);
 while(i<lines.length){
  const l=lines[i].trim();
  if(!l||/^(?:---+|\*\*\*+)$/.test(l)){i++;continue;}
  const heading=l.match(/^#{1,6}\s+(.+)/);
  if(heading){blocks.push('<h4>'+inline(heading[1])+'</h4>');i++;continue;}
  if(l.startsWith('|')&&i+1<lines.length&&/^\s*\|?\s*:?-{2,}/.test(lines[i+1])){
   const row=s=>s.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(v=>inline(v.replace(/\\\|/g,'|')));
   const head=row(l);i+=2;const rows=[];
   while(i<lines.length&&lines[i].trim().startsWith('|'))rows.push(row(lines[i++]));
   blocks.push('<div class="book-table" tabindex="0"><table><thead><tr>'+head.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');continue;
  }
  if(listLine.test(l)){
   const ordered=/^\d/.test(l),items=[];
   while(i<lines.length&&listLine.test(lines[i])&&ordered===/^\s*\d/.test(lines[i])){const parts=[lines[i++].replace(listLine,'')];while(i<lines.length&&lines[i].trim()&&!isSpecial(lines[i].trim()))parts.push(lines[i++].trim());items.push('<li>'+inline(parts.join(' '))+'</li>');}
   const tag=ordered?'ol':'ul';blocks.push('<'+tag+'>'+items.join('')+'</'+tag+'>');continue;
  }
  if(l.startsWith('>')){
   const quote=[];while(i<lines.length&&lines[i].trim().startsWith('>'))quote.push(lines[i++].trim().replace(/^>\s?/,''));blocks.push('<blockquote>'+inline(quote.join(' ').replace(/\[!(?:NOTE|TIP|CAUTION|IMPORTANT|WARNING)\]/g,''))+'</blockquote>');continue;
  }
  if(/^\uE000\d+\uE001$/.test(l)&&/^<(?:div|pre)\b/.test(expand(l))){blocks.push(expand(l));i++;continue;}
  const para=[l];i++;while(i<lines.length&&!isSpecial(lines[i].trim()))para.push(lines[i++].trim());
  blocks.push('<p>'+inline(para.join(' '))+'</p>');
 }
 return blocks.join('');
}
module.exports={makeMath,renderMarkdown,esc};
