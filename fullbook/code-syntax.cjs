// Only the build imports Prism. Course downloads contain static, escaped spans.
const Prism = require('prismjs/components/prism-core');
require('prismjs/components/prism-python');
require('prismjs/components/prism-bash');

// Prism's Python grammar marks declarations and builtins. Also mark a callee
// in dotted expressions such as o3.TensorProduct(...) used in the lessons.
Prism.languages.insertBefore('python', 'operator', {
  'function-call': /[\p{ID_Start}_][\p{ID_Continue}]*(?=[ \t]*\()/u
});

const styles = new Map(Object.entries({
  keyword:'kw', boolean:'kw', builtin:'fn', function:'fn', 'function-call':'fn',
  'class-name':'fn', string:'str', 'triple-quoted-string':'str', number:'num',
  comment:'comment', 'format-spec':'str', decorator:'fn'
}));
const escapeCode = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function renderToken(token) {
  if (typeof token === 'string') return escapeCode(token);
  if (Array.isArray(token)) return token.map(renderToken).join('');
  const html = renderToken(token.content), style = styles.get(token.type);
  return style ? '<span class="py-'+style+'">'+html+'</span>' : html;
}
function highlight(source, language='Python') {
  const grammar = language==='Python' ? Prism.languages.python : language==='Shell' ? Prism.languages.bash : null;
  return grammar ? renderToken(Prism.tokenize(source,grammar)) : escapeCode(source);
}

// Marked-up prose in the offline edition is already escaped. Decode exactly
// one level before highlighting, including a literal "&lt;" typed in Python.
function textFromCode(html) {
  const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00a0'};
  return html.replace(/^<code(?:\s[^>]*)?>([\s\S]*)<\/code>$/i,'$1')
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#(?:\d+|x[\da-f]+));/gi,(raw,k)=>{
      if(k[0]!=='#')return entities[k.toLowerCase()];
      const n=k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):Number(k.slice(1));
      return n>0 && n<=0x10ffff ? String.fromCodePoint(n) : '\ufffd';
    });
}

// These fixed source cells interleave Python and saved text within the same
// Markdown solution. The order and languages follow the upstream fences.
const answersWithOutput=new Set(['29d837b8','35b99ce4','a70aba91','3c3feb78','f2ef4666']);
function snippetLanguage(cell,index) {
  if(answersWithOutput.has(cell) && index%2===1)return 'Output';
  if(cell==='intro-6')return 'BibTeX';
  if(cell==='setup-2')return index===3?'Python':'Shell';
  if(['setup-4','how-to-use-8','7adb85de'].includes(cell))return 'Shell';
  return 'Python';
}
function snippets(cell, html) {
  return [...html.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi)].map((m,index)=>{
    const language=snippetLanguage(cell,index),source=textFromCode(m[1]);
    return {language,markup:highlight(source,language),lines:source.split('\n').length};
  });
}
function chapterSyntax(doc) {
  const result={};
  for(const cell of doc.cells){
    if(cell.kind==='code') result[cell.id]=highlight(cell.source);
    else{
      const english=cell.presentation?.en??cell.html.en,chinese=cell.presentation?.zh??cell.html.zh;
      if(!/<pre\b/i.test(english+chinese))continue;
      const key=cell.id==='setup-2' && cell.presentation?'setup-python':cell.id;
      result[cell.id]={en:snippets(key,english),zh:snippets(key,chinese)};
    }
  }
  return result;
}
module.exports={highlight,chapterSyntax};
