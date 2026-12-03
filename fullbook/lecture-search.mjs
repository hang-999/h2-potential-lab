const fold=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/\\ell\b/g,'l').replace(/[\s_\\{}^()]/g,'');
const numberPattern='(?:[ivx]+|0)\\.\\d+[abc]?(?:\\.\\d+)*';
function referenceQuery(query) {
  const s=query.normalize('NFKC').trim(), wrapped=s.match(new RegExp('^\\(\\s*('+numberPattern+')\\s*\\)$','i'));
  if(wrapped)return {kind:'eq',number:wrapped[1].toLowerCase()};
  const typed=s.match(new RegExp('^(公式|式|eq\\.?|equation|图|figure|代码例|code example)\\s*\\(?('+numberPattern+')\\)?$','i'));
  if(typed)return {kind:/^(式|公式|eq)/i.test(typed[1])?'eq':/^(图|fig)/i.test(typed[1])?'fig':'code',number:typed[2].toLowerCase()};
  if(new RegExp('^'+numberPattern+'$','i').test(s))return {number:s.toLowerCase()};
  return null;
}

export function makeSearchIndex(rows,chapters) {
  const objects=new Map(),types=new Map(),sections=new Map();
  for(const ch of chapters){
    for(const o of ch.objects){
      objects.set(ch.id+'/'+o.id,o);
      const key=ch.id+'/'+o.cell;
      if(!types.has(key))types.set(key,new Set());
      types.get(key).add(o.kind);
    }
    for(const h of ch.outline)sections.set(ch.id+'/'+h.id,h.number);
  }
  return rows.map(r=>{
    const key=r.id+'/'+r.cell,o=objects.get(key);
    return {...r,kind:o?.kind||'text',related:types.get(key),number:(o?.number||sections.get(key)||'').toLowerCase(),
      heading:fold(r.title+' '+r.titleEn),text:fold(r.body)};
  });
}

export function findLectureMatches(rows,raw,filter='all'){
  const query=fold(raw),ref=referenceQuery(raw),found=[];
  if(!query)return found;
  for(const r of rows){
    if(filter!=='all' && filter!==r.kind && !r.related?.has(filter))continue;
    let score=0;
    if(ref){
      if(r.number!==ref.number||(ref.kind&&r.kind!==ref.kind))continue;
      score=r.kind==='eq'?21:20;
    }else if(fold(r.cell)===query)score=16;
    else if(fold(r.title)===query||fold(r.titleEn)===query)score=13;
    else if(fold(r.id)===query)score=10;
    else if(r.heading.includes(query))score=6;
    else if(r.text.includes(query))score=2;
    if(score)found.push({r,score});
  }
  found.sort((a,b)=>b.score-a.score);
  const seen=new Set();
  return found.filter(({r})=>{const k=r.id+'/'+r.cell;if(seen.has(k))return false;seen.add(k);return true}).map(x=>x.r);
}

// Successful work is reused; a failed or superseded request cannot poison later searches.
export function cachedResource(load){
  let work;
  return {get(){
    if(!work){
      const req=Promise.resolve().then(load).catch(e=>{if(work===req)work=null;throw e});
      work=req;
    }
    return work;
  },clear(){work=null;}};
}
