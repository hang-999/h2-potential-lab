// Source IDs identify semantic targets even when a studio inserts new sections.
const {getChapter,getPart,baseTitle}=require('./course-map.cjs');
const eqAnchors=require('../reader/legacy-anchors.json');
const route=(id,cell)=>'#/prep?chapter='+id+(cell?'&amp;cell='+cell:'');
const groups={'01':['01a','01b'],'02':['02a','02b'],'03':['03a','03b'],'05':['05a','05b'],'06':['06a','06b'],'07':['07a','07c'],'08':['08a','08c'],'09':['09a','09b'],'10':['10a','10b']};

function referenceIndex(items){
  const index=new Map();
  for(const {meta} of items){
    const sections=new Map(),equations=new Map();
    let major=0,minor=0,sub=0;
    for(const h of meta.outline){
      if(!/^[a-f\d]{8}$/.test(h.cell))continue;
      if(h.level===2){major++;minor=0;sub=0;sections.set(String(major),h);}
      if(h.level===3){minor++;sub=0;sections.set(major+'.'+minor,h);}
      if(h.level===4){sub++;sections.set([major,minor,sub].join('.'),h);}
    }
    for(const [i,id] of (eqAnchors[meta.id]||[]).entries()){
      const obj=meta.objects.find(o=>o.id===id);
      if(!obj)throw Error('Missing source equation '+meta.id+'/'+id);
      equations.set(String(i+1),obj);
    }
    index.set(meta.id,{sections,equations});
  }
  return index;
}
const curriculumParts={'curriculum-2':'I','curriculum-3':'II','curriculum-4':'III','curriculum-5':'IV','curriculum-7':'high-performance'};
function normalizedHeading(doc,cell,lang,html){
  return html.replace(/<(h[1-4])([^>]*)>([\s\S]*?)<\/\1>/gi,(_,tag,attrs,inner)=>{
    let title=baseTitle(inner);
    if(doc==='curriculum' && curriculumParts[cell])title=getPart(curriculumParts[cell])[lang];
    if(doc==='curriculum' && cell==='curriculum-6')title=lang==='en'?'Molecular dynamics with ASE · Not in this edition':'本版未收录 · 使用 ASE 做分子动力学';
    if(/^(schnet|dimenet|cgcnn|m3gnet)-derive-\d+$/.test(cell))title=title.replace(/^\s*\d+(?:[.．、)]\s*|\s+)/,'');
    return '<'+tag+attrs+'>'+title+'</'+tag+'>';
  });
}
function numberedProse(id,cell,lang,html,index){
  const numericLesson=!!eqAnchors[id],primer=id.startsWith('ml-');
  function text(s,insideAnchor){
    const links=[];
    function link(href,label){
      const contents=insideAnchor?label:'<a class="fb-prose-reference" href="'+href+'">'+label+'</a>';
      return '\u0002'+(links.push(contents)-1)+'\u0003';
    }
    function chapter(raw,original){
      const key=/^\d[abc]$/.test(raw)?'0'+raw:raw;
      const first=getChapter(key);
      if(first)return link(route(key),first.number);
      if(groups[key])return groups[key].map(k=>link(route(k),getChapter(k).number)).join('–');
      return original;
    }
    function item(ch,num,kind,original){
      const target=index.get(ch)?.[kind].get(num);
      if(!target)return original;
      const label=kind==='equations'?'('+target.number+')':(lang==='zh'?'第 '+target.number+' 节':'§'+target.number);
      return link(route(ch,target.id),label);
    }
    if(id==='03b' && cell==='4fd03995')
      s=s.replace(/Eq\.\s*5\s+of\s+03a|第\s*03a\s*课式\s*5/g,m=>item('03a','5','equations',m));
    if(id==='03b' && cell==='7ef587e7')
      s=s.replace(/Lesson\s+03a,\s*Sec\.\s*6|第\s*03a\s*课第\s*6\s*节/g,m=>item('03a','6','sections',m));
    if(numericLesson){
      s=s.replace(/\bEq(?:uation)?\.?\s*(?:\(\s*(\d+)\s*\)|(\d+))|(?:公式|式)\s*(?:[（(]\s*(\d+)\s*[）)]|(\d+))/gi,(m,...a)=>item(id,a.slice(0,4).find(Boolean),'equations',m));
      s=s.replace(/(?:\bSec(?:tion)?\.?\s*|§\s*)(\d+(?:\.\d+)*)|第\s*(\d+(?:\.\d+)*)\s*节/gi,(m,en,zh)=>item(id,en||zh,'sections',m));
    }
    if(primer)s=s.replace(/\bLessons? ([1-5])\b|第\s*([一二三四五1-5])\s*[课讲]/gi,(m,en,zh)=>{
      const n=en || (Number(zh)||('一二三四五'.indexOf(zh)+1)),key='ml-'+n;
      return link(route(key),getChapter(key).number);
    });
    function range(first,sep,last,original){
      const a=groups[first]?.[0]||first,b=groups[last]?.[1]||last;
      return getChapter(a)&&getChapter(b)?chapter(a,a)+(sep==='/'?' / ':'–')+chapter(b,b):original;
    }
    s=s.replace(/\bLessons?\s+(\d{2}[abc]?)\s*([/–-])\s*(\d{2}[abc]?)\b|第\s*(\d{2}[abc]?)\s*([至到/–-])\s*(\d{2}[abc]?)\s*课/gi,
      (m,a,sep,b,x,p,y)=>range(a||x,sep||p,b||y,m));
    s=s.replace(/\bLessons?\s+(\d{1,2}[abc]?)\b|第\s*(\d{2}[abc]?)\s*[课讲章]/gi,(m,en,zh)=>chapter((en||zh).toLowerCase(),m));
    s=s.replace(/(?<![\w./-])((?:0[1-9]|10|12)[abc])(?![\w/]|\.[a-z])/gi,(m,k)=>chapter(k.toLowerCase(),m));
    if(insideAnchor || (id==='how-to-use' && cell==='how-to-use-6'))
      s=s.replace(/^\s*04(?=\s*(?:[·.：:—]|$))/,m=>chapter('04',m));
    // V of the source syllabus contained a planned ASE lesson. Only published
    // chapters I–IV are prerequisites for the new high-performance part.
    s=s.replace(/Parts (I{1,3})[-–]V\b/g,'Parts $1–IV').replace(/Parts IV[-–]V\b/g,'Part IV')
      .replace(/第\s*(I{1,3})\s*(?:[-–]|至第)\s*V\s*部分/g,'第 $1–IV 篇').replace(/第\s*IV[-–]V\s*部分/g,'第 IV 篇');
    if(id==='curriculum' && cell==='curriculum-7')s=s.replace('第一部分到第五部分','第 I–IV 篇');
    if(id==='model-m3gnet' && cell==='m3gnet-worked')s=s.replace('For equation (3)','For equation (3) of the M3GNet paper').replace('按式 (3)','按 M3GNet 论文式 (3)');
    if(id==='curriculum' && cell==='curriculum-7')s=s.replace(/Parts I-V|Parts I–V|第\s*I\s*[-–]\s*V\s*部分/g,lang==='zh'?'第 I–IV 篇':'Parts I–IV');
    if(id==='curriculum' && cell==='curriculum-3')s=s.replace(/Parts III–V/g,'Parts III–IV');
    return s.replace(/\u0002(\d+)\u0003/g,(_,i)=>links[Number(i)]);
  }
  // Stored HTML is already sanitized. Keep math, literal code, external citations
  // and attributes verbatim; existing internal links receive a new label only.
  let protectedDepth=0,anchorDepth=0,external=false;
  return (html.match(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g)||[]).map(chunk=>{
    if(!chunk.startsWith('<'))return protectedDepth||external?chunk:text(chunk,anchorDepth>0);
    const match=chunk.match(/^<(\/)?([\w-]+)/);
    if(match){
      const [,close,tag]=match;
      if(['math','pre','code','script','style'].includes(tag))protectedDepth+=close?-1:1;
      if(tag==='a'){
        if(close){anchorDepth--;if(!anchorDepth)external=false;}
        else{anchorDepth++;external=!/href="#\/prep(?:\?|")/.test(chunk);}
      }
    }
    return chunk;
  }).join('');
}
module.exports={referenceIndex,normalizedHeading,numberedProse};
