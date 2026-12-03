import {quickLessons} from './quick-lessons.mjs';
import {renderQuickFigure} from './quick-figures.mjs';
import {watchInlineMath} from '../fullbook/inline-layout.mjs';

const byId=new Map(quickLessons.map(l=>[l.id,l]));
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let assets;
export function quickAssets(){return assets??=JSON.parse(document.getElementById('quick-math').textContent);}
const url=params=>'#/quickstart'+(params.size?'?'+params:'');
function link(unit,lang,section){
  const p=new URLSearchParams();if(unit)p.set('unit',unit);p.set('lang',lang);if(section)p.set('section',section);return url(p);
}
function language(params){
  const choice=params.get('lang');let lang=choice;
  if(!['zh','en'].includes(lang)){try{lang=localStorage.getItem('molssi-full-language')}catch{}}
  lang=lang==='en'?'en':'zh';
  if(choice===lang){try{localStorage.setItem('molssi-full-language',lang)}catch{}}
  document.dispatchEvent(new CustomEvent('mlip:language',{detail:{lang}}));return lang;
}
function prose(value,lang){
  return value[lang].split('$').map((s,i)=>i%2?quickAssets().inline[s]:escape(s)).join('');
}
const fold=text=>String(text).normalize('NFKC').toLowerCase().replaceAll('$','').trim();
export function quickMatches(q){
  const query=fold(q);
  return quickLessons.flatMap(lesson=>{
    if(!query)return [{lesson}];
    const header=[lesson.title,lesson.question];
    const headingMatch=header.some(v=>[v.zh,v.en].some(t=>fold(t).includes(query)));
    const index=lesson.sections.findIndex(s=>[s.title,...s.paragraphs].some(v=>[v.zh,v.en].some(t=>fold(t).includes(query)))||fold(s.formula||'').includes(query));
    return headingMatch||index>=0?[{lesson,section:index>=0?'s'+(index+1):undefined}]:[];
  });
}
function languages(params,lang){
  return '<div class="qs-languages" role="group" aria-label="Language">'+['zh','en'].map(l=>{
    const p=new URLSearchParams(params);p.delete('view');p.set('lang',l);
    return '<a href="'+escape(url(p))+'" data-quick-lang="'+l+'" lang="'+l+'"'+(lang===l?' aria-current="true"':'')+'>'+(l==='en'?'English':'中文')+'</a>';
  }).join('')+'</div>';
}
function chapterList(lang,unit){
  return '<ol class="qs-contents">'+quickLessons.map((l,i)=>'<li><a'+(l.id===unit?' aria-current="page"':'')+' href="'+escape(link(l.id,lang))+'"><span>'+String(i+1).padStart(2,'0')+'</span> '+prose(l.title,lang)+'</a></li>').join('')+'</ol>';
}
let release=()=>{};
export function disposeQuick(){release();release=()=>{};}
function saveMark(entry){
  history.replaceState({...history.state,quickReading:entry},'');
}
export function renderQuick(body,params){
  disposeQuick();
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  const lang=language(params),en=lang==='en',label=(zh,english)=>en?english:zh;
  const l=byId.get(params.get('unit')),title=l?l.title[lang]:label('快速入门','Quick start');
  body.classList.add('qs-reader');body.lang=en?'en':'zh-CN';
  document.title=title+' · MLIP双语交互课程';
  if(!l){
    body.innerHTML='<header class="qs-index-head"><h1>'+title+'</h1>'+languages(params,lang)+'</header><p>'+label('从一条势能曲线读起，沿着构型、表示、学习和验证，理解机器学习原子间势。只需微积分和线性代数基础。','Begin with a potential energy curve and follow a configuration through representation, learning and validation. The guide assumes calculus and linear algebra.')+'</p><label class="qs-search">'+label('查找概念或公式','Find a concept or formula')+'<input type="search" placeholder="'+label('例如：中心差分、tanh、RMSE','e.g. central difference, tanh, RMSE')+'"></label><p class="qs-count" aria-live="polite"></p><ol class="qs-list"></ol>';
    const box=body.querySelector('input');box.value=params.get('q')||'';
    function filter(){
      const found=quickMatches(box.value);
      body.querySelector('.qs-count').textContent=box.value?label('匹配 '+found.length+' 节',found.length+' matching lessons'):'';
      body.querySelector('.qs-list').innerHTML=found.map(({lesson,section})=>{
        const i=quickLessons.indexOf(lesson)+1;const s=section?lesson.sections[Number(section.slice(1))-1]:null;
        return '<li><a href="'+escape(link(lesson.id,lang,section))+'"><span class="qs-index">'+String(i).padStart(2,'0')+'</span><span><strong>'+prose(lesson.title,lang)+'</strong><small>'+prose(s?s.title:lesson.question,lang)+'</small></span></a></li>';
      }).join('');
      for(const a of body.querySelectorAll('[data-quick-lang]')){
        const p=new URLSearchParams({lang:a.dataset.quickLang});if(box.value)p.set('q',box.value);a.href=url(p);
      }
    }
    box.oninput=()=>{const p=new URLSearchParams({lang});if(box.value)p.set('q',box.value);history.replaceState(history.state,'',url(p));filter();};filter();
    const restore=history.state?.quickDirectory;
    window.scrollTo({top:restore?.q===box.value?restore.y:0,behavior:'instant'});
    const remember=()=>history.replaceState({...history.state,quickDirectory:{q:box.value,y:window.scrollY}},'');
    body.addEventListener('click',remember,true);
    release=()=>body.removeEventListener('click',remember,true);return;
  }
  const ordinal=quickLessons.indexOf(l);
  const toolbar='<div class="qs-tools"><details class="qs-menu"><summary>'+label('七节目录','Contents')+'</summary><a href="'+escape(link(null,lang))+'">'+label('快速入门总览','Quick start overview')+'</a>'+chapterList(lang,l.id)+'</details>'+languages(params,lang)+'</div>';
  const head='<header class="qs-lead"><h1>'+prose(l.title,lang)+'</h1><p>'+prose(l.question,lang)+'</p></header>';
  const sections=l.sections.map((s,i)=>{
    const id='s'+(i+1);
    return '<section data-quick-point="'+id+'" tabindex="-1"><h2>'+prose(s.title,lang)+'</h2>'+
      s.paragraphs.map((p,j)=>'<p data-quick-point="'+id+'p'+(j+1)+'">'+prose(p,lang)+'</p>').join('')+
      (s.formula?quickAssets().display[s.formula]:'')+(s.figure?'<figure>'+renderQuickFigure(l.id,lang)+'</figure>':'')+'</section>';
  }).join('');
  function neighbour(i,name,dir){const n=quickLessons[i];return n?'<a rel="'+dir+'" href="'+escape(link(n.id,lang))+'"><small>'+name+'</small>'+prose(n.title,lang)+'</a>':'';}
  body.innerHTML=toolbar+'<article>'+head+sections+'<aside class="qs-related"><h2>'+label('延伸阅读','Further reading')+'</h2>'+l.links.map(a=>'<a href="'+escape(a.href)+'">'+prose(a.label,lang)+'</a>').join('')+'</aside><nav class="qs-next" aria-label="'+label('上下节','Adjacent lessons')+'">'+neighbour(ordinal-1,label('上一节','Previous'),'prev')+neighbour(ordinal+1,label('下一节','Next'),'next')+'</nav></article>';
  const points=[...body.querySelectorAll('[data-quick-point]')],path=location.hash;
  const topLine=()=>Math.max(0,document.querySelector('#course-header')?.getBoundingClientRect().bottom||0)+body.querySelector('.qs-tools').offsetHeight+10;
  const currentPoint=()=>{
    if(window.scrollY<12)return null;
    const y=topLine();
    const visible=points.filter(el=>el.getBoundingClientRect().top<=y+8).at(-1);
    return visible?{id:visible.dataset.quickPoint,offset:y-visible.getBoundingClientRect().top}:null;
  };
  let pending=0;
  function onScroll(){
    if(pending||location.hash!==path)return;
    pending=requestAnimationFrame(()=>{pending=0;if(location.hash===path)saveMark({unit:l.id,lang,point:currentPoint()});});
  }
  for(const a of body.querySelectorAll('[data-quick-lang]'))a.onclick=()=>{
    const point=currentPoint();
    a.href=link(l.id,a.dataset.quickLang,point?.id);
  };
  const first=history.state?.quickReading;
  const restored=first?.unit===l.id&&first.lang===lang?first.point:null;
  const target=restored?.id||params.get('section');
  const point=points.find(el=>el.dataset.quickPoint===target);
  const frame=requestAnimationFrame(()=>{
    if(location.hash!==path)return;
    if(point)window.scrollBy({top:point.getBoundingClientRect().top-topLine()+(restored?.offset||0),behavior:'instant'});
    else window.scrollTo({top:0,behavior:'instant'});
    window.addEventListener('scroll',onScroll,{passive:true});
  });
  const stopMath=watchInlineMath(body,lang);
  release=()=>{cancelAnimationFrame(frame);cancelAnimationFrame(pending);window.removeEventListener('scroll',onScroll);stopMath();};
}
