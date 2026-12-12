const {getChapter,baseTitle} = require('./course-map.cjs');

const {studentHtml}=require('./student-edition.cjs');
const {normalizedHeading} = require('./numbered-prose.cjs');

const headings = html => [...html.matchAll(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/gi)];
const count = (html,re) => [...html.matchAll(re)].length;
const visualOutputs = list => (list || []).filter(o=>o.kind==='png'||o.kind==='plotly').length;
const prefix = (number,n) => number ? number+'.'+n : String(n);

// The English notebook fixes unit boundaries. The edited Chinese 10b text
// merges its two BOTNet headings; restore the second boundary in the view.
function readingHtml(id,cell,lang){
  if(cell.presentation?.[lang])return cell.presentation[lang];
  const html=normalizedHeading(id,cell.id,lang,studentHtml(id,cell.id,lang,cell.html?.[lang] || ''));
  if(id==='10b' && cell.id==='233bd1e5' && lang==='zh'){
    return html.replace('每层的偶标量特征都可读出','</p><h3>BOTNet 按体阶分解的能量</h3><p>每层的偶标量特征都可读出');
  }
  return html;
}

function references(doc,strip){
  const chapter=getChapter(doc.id);
  if(!chapter)throw Error('Chapter missing in course map: '+doc.id);
  const number=chapter.number, outline=[],objects=[],counters={eq:0,fig:0,code:0},sections=[0,0,0];
  if(/^\d/.test(doc.id)){
    objects.push({id:'guide.eq-1',cell:'guide',kind:'eq',index:1,number:prefix(number,++counters.eq)});
    if(['02b','03a','06a'].includes(doc.id))
      objects.push({id:'guide.fig-1',cell:'guide',kind:'fig',index:1,number:prefix(number,++counters.fig)});
  }
  let firstHeading=true;
  for(const cell of doc.cells){
    const en=readingHtml(doc.id,cell,'en'), zh=readingHtml(doc.id,cell,'zh');
    const e=headings(en),z=headings(zh);
    if(e.length!==z.length)throw Error('Bilingual section mismatch: '+doc.id+'/'+cell.id);
    for(let i=0;i<e.length;i++){
      const level=Number(e[i][1]);
      if(level!==Number(z[i][1]) || level>(outline.at(-1)?.level??0)+1) {
        throw Error('Invalid bilingual heading level: '+doc.id+'/'+cell.id);
      }
      let section=number;
      if(level>1 || !firstHeading){
        const sub=Math.max(0,Math.min(level-2,2));
        for(let k=0;k<sub;k++)if(!sections[k])sections[k]=1;
        sections[sub]++;
        sections.fill(0,sub+1);
        section=prefix(number,sections.slice(0,sub+1).join('.'));
      }
      outline.push({id:i?cell.id+'.heading-'+(i+1):cell.id,cell:cell.id,index:i,level,number:section,
        title:{en:baseTitle(strip(e[i][2])),zh:baseTitle(strip(z[i][2]))}});
      firstHeading=false;
    }
    function add(kind,n){
      for(let j=1;j<=n;j++){
        objects.push({id:cell.id+'.'+kind+'-'+j,cell:cell.id,kind,index:j,number:prefix(number,++counters[kind])});
      }
    }
    add('eq',count(en,/\bclass="[^"]*\bbook-equation\b[^"]*"/g));
    add('code',cell.kind==='code'?1:count(en,/<pre(?:\s|>)/gi));
    add('fig',count(en,/<figure(?:\s|>)|\bdata-paper-figure=|\bdata-model-studio=/gi)
      +Math.max(visualOutputs(cell.upstream),visualOutputs(cell.local)));
  }
  return {outline,objects};
}
module.exports={readingHtml,references};
