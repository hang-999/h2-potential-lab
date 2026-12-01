// Authoring tool. The reader and the normal offline build use the generated JSON.
const fs = require('node:fs');
const path = require('node:path');
const {esc, makeMath} = require('../../reader/markdown.cjs');
const math = makeMath(path.resolve(process.argv[2] || path.join(__dirname, '../tools/node_modules'), 'mathjax-full'));
const destination = path.join(__dirname, '../model-lessons');
fs.mkdirSync(destination, {recursive: true});
const inline = text => esc(text).replace(/~([^~]+)~/g, '<code>$1</code>');
const languages = ['zh','en'];
let doc, key, cell;
function save() {
  if (doc) fs.writeFileSync(path.join(destination,key+'.json'),JSON.stringify(doc,null,2)+'\n');
}
function add(content) {
  for (const lang of languages) cell.html[lang] += content(lang)+'\n';
}
function bilingual(text) {
  const words = text.split(' || ');
  if (words.length!==2 || words.some(w=>!w.trim())) throw Error('Missing bilingual text: '+text);
  return {zh:words[0],en:words[1]};
}
for (const line of fs.readFileSync(path.join(__dirname,'invariant.txt'),'utf8').split(/\r?\n/)) {
  if (!line.trim()) continue;
  const match = /^@(\w+) (.+)$/.exec(line);
  if (!match) throw Error(line);
  const [,tag,value]=match;
  if (tag==='lesson') {
    save();
    const [id,...words] = value.split(' '); key=id;
    const chapter=({schnet:'07a',dimenet:'07b'})[id] || 'model-'+id;
    doc={id:chapter,title:bilingual(words.join(' ')),cells:[]};
  } else if (tag==='cell') {
    const [part,...words]=value.split(' ');
    cell={id:part==='main'?key:key+'-'+part,kind:'markdown',html:{zh:'',en:''}};
    if(doc.cells.some(other=>other.id===cell.id))throw Error('Duplicate '+cell.id);
    doc.cells.push(cell);
    const headings=bilingual(words.join(' '));
    const level=doc.id.startsWith('model-') ? (part==='main'?1:2) : (part==='main'?2:3);
    add(lang=>'<h'+level+'>'+inline(headings[lang])+'</h'+level+'>');
  } else if (tag==='math') {
    const block=math(value,true);
    add(lang=>block.replace('aria-label="公式"','aria-label="'+(lang==='en'?'Equation':'公式')+'"'));
  } else if (tag==='p') {
    const words=bilingual(value);add(lang=>'<p>'+inline(words[lang])+'</p>');
  } else if (tag==='answer') {
    const words=bilingual(value);
    add(lang=>'<details class="full-solution"><summary>'+(lang==='en'?'Show solution':'展开解答')+'</summary><p>'+inline(words[lang])+'</p></details>');
  } else if (tag==='figure') {
    add(()=>'<div data-paper-figure="'+esc(value)+'"></div>');
  } else if (tag==='link') {
    const [url,...words]=value.split(' '), label=bilingual(words.join(' '));
    if(!/^(#\/|https:\/\/)/.test(url))throw Error(url);
    add(lang=>'<p><a href="'+esc(url)+'"'+(url.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':'')+'>'+inline(label[lang])+'</a></p>');
  } else throw Error('Unexpected tag: '+tag);
}
save();
