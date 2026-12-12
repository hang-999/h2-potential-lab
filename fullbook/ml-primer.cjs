// Compile the bilingual teaching manuscript to the same static format as the book.
// node fullbook/ml-primer.cjs [path/to/fullbook/tools/node_modules]
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const {figure} = require('./primer-figures.cjs');
const {makeMath, esc} = require('../reader/markdown.cjs');
const renderMath = makeMath(process.argv[2] ? path.resolve(process.argv[2],'mathjax-full') : path.dirname(require.resolve('mathjax-full/package.json')));
const lines = fs.readFileSync(path.join(__dirname, 'ml-primer.txt'), 'utf8').split(/\r?\n/);
const out = path.join(__dirname, 'supplements');
fs.mkdirSync(out, {recursive:true});
let lesson, cell, equation, continuation;
function pair(source) {
  const [zh, en = zh, ...rest] = source.split(' || ');
  if (!zh || !en || rest.length) throw Error('Malformed pair: '+source);
  return {zh,en};
}
function inline(source) {
  const parts=source.split('$');
  if(parts.length%2===0)throw Error('Unpaired math delimiter in '+source);
  return parts.map((part,i)=>i%2?renderMath(part,false):esc(part).replace(/~([^~]+)~/g,'<code>$1</code>')).join('');
}
function add(format) {
  if(continuation){
    cell={id:continuation,kind:'markdown',html:{zh:'',en:''}};
    lesson.cells.push(cell);continuation=null;
  }
  if (!cell) throw Error('Missing cell');
  for (const lang of ['zh','en']) cell.html[lang] += format(lang)+'\n';
}
function save() {
  if (lesson) fs.writeFileSync(path.join(out,lesson.id+'.json'), JSON.stringify(lesson)+'\n');
}
for (let i=0;i<lines.length;i++) {
  if (!lines[i].trim()) continue;
  const match = /^@(\w+)(?: (.*))?$/.exec(lines[i]);
  if (!match) throw Error('Line '+(i+1)+': '+lines[i]);
  const [,tag,raw=''] = match;
  if(tag==='lesson'){
    save(); const [number,...title]=raw.split(' ');
    lesson={id:'ml-'+number,title:pair(title.join(' ')),cells:[]}; cell=null; equation=0;
  }else if(tag==='cell'){
    continuation=null;
    cell={id:lesson.id+'-'+raw,kind:'markdown',html:{zh:'',en:''}};
    if(lesson.cells.some(c=>c.id===cell.id))throw Error(cell.id);
    lesson.cells.push(cell);
  }else if(['h1','h2','p','q'].includes(tag)){
    const words=pair(raw),htmlTag=tag==='q'?'p':tag;
    add(lang=>'<'+htmlTag+'>'+inline(words[lang])+'</'+htmlTag+'>');
  }else if(tag==='a'){
    const words=pair(raw);
    add(lang=>'<details class="full-solution"><summary>'+(lang==='zh'?'展开解答':'Show solution')+'</summary><p>'+inline(words[lang])+'</p></details>');
  }else if(tag==='eq'){
    const n=++equation,html=renderMath(raw,true);
    add(lang=>html.replace('<div class="book-equation"', '<div id="eq-'+lesson.id+'-'+n+'" data-equation="'+n+'" class="book-equation"').replace('aria-label="公式"','aria-label="'+(lang==='zh'?'公式':'Equation')+'"'));
  }else if(tag==='code'){
    const linesOfCode=[];
    while (++i<lines.length && lines[i]!=='@end')linesOfCode.push(lines[i]);
    if(i===lines.length)throw Error('Unterminated code');
    const source=linesOfCode.join('\n'),id=cell.id+'-python';
    const py=process.env.MLIP_PYTHON || (process.platform==='win32'?'python':'python3');
    const run=spawnSync(py,['-B','-X','utf8','-'],{input:source,encoding:'utf8',timeout:10000});
    if(run.error || run.status!==0)throw Error(id+': '+(run.error?.message||run.stderr||run.status));
    lesson.cells.push({id,kind:'code',primerExample:true,source,upstream:[{kind:'text',name:'stdout',text:run.stdout.replace(/\r\n/g,'\n')}]});
    continuation=cell.id+'-interpret';
  }else if(tag==='figure'){
    add(lang=>figure(Number(raw),lang));
  }else if(tag==='table'){
    const rows=[raw.split(' ; ').map(pair)];
    while(++i<lines.length && lines[i]!=='@end'){
      const row=lines[i].split(' ; ').map(pair);
      if(row.length!==rows[0].length)throw Error('Table width at line '+(i+1));
      rows.push(row);
    }
    if(i===lines.length)throw Error('Unterminated table');
    add(lang=>'<table><thead><tr>'+rows[0].map(v=>'<th scope="col">'+inline(v[lang])+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(row=>'<tr>'+row.map(v=>'<td>'+inline(v[lang])+'</td>').join('')+'</tr>').join('')+'</tbody></table>');
  }else if(tag==='link'){
    const pos=raw.indexOf(' '),url=raw.slice(0,pos),label=pair(raw.slice(pos+1));
    if(!/^(https:\/\/|#\/)/.test(url))throw Error(url);
    add(lang=>'<p><a href="'+esc(url)+'"'+(url.startsWith('https://')?' target="_blank" rel="noopener noreferrer"':'')+'>'+inline(label[lang])+'</a></p>');
  }else throw Error(tag);
}
save();
