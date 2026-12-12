import {quickLessons} from './quick-lessons.mjs';
import {renderQuickIllustration,stageFigure} from './quick-figures.mjs';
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
  if(!['zh','en'].includes(lang)){try{lang=globalThis.MLIPi18n?.language||localStorage.getItem('molssi-full-language')}catch{}}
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
let changeLanguage;
export function changeQuickLanguage(lang){changeLanguage?.(lang);}
function chapterList(lang,unit){
  return '<ol class="qs-contents">'+quickLessons.map((l,i)=>'<li><a'+(l.id===unit?' aria-current="page"':'')+' href="'+escape(link(l.id,lang))+'"><span>'+String(i+1).padStart(2,'0')+'</span> '+prose(l.title,lang)+'</a></li>').join('')+'</ol>';
}
const stages=[
  {start:0,end:2,zh:'理解预测对象',en:'What a potential predicts'},
  {start:2,end:6,zh:'理解原子表示',en:'How atomic geometry is represented'},
  {start:6,end:7,zh:'理解预测边界',en:'Where predictions can be trusted'}
];
function readingList(found,lang){
  const rows=new Map(found.map(item=>[item.lesson,item.section]));
  return stages.map(({start,end,...names},stage)=>{
    const items=quickLessons.slice(start,end).map((lesson,index)=>{
      if(!rows.has(lesson))return '';
      const section=rows.get(lesson);
      const hint=section?lesson.sections[Number(section.slice(1))-1].title:lesson.question;
      return '<li><a href="'+escape(link(lesson.id,lang,section))+'"><span class="qs-index">'+String(start+index+1).padStart(2,'0')+'</span><span><strong>'+prose(lesson.title,lang)+'</strong><small>'+prose(hint,lang)+'</small></span></a></li>';
    }).join('');
    return items?'<section class="qs-stage"><div class="qs-group"><h2><span aria-hidden="true">'+['I','II','III'][stage]+'</span>'+names[lang]+'</h2><ol class="qs-list">'+items+'</ol></div>'+stageFigure(stage,lang)+'</section>':'';
  }).join('');
}
let release=()=>{};
export function disposeQuick(){release();release=()=>{};changeLanguage=null;}
function saveMark(entry){
  history.replaceState({...history.state,quickReading:entry},'');
}
export function renderQuick(body,params){
  disposeQuick();
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  const lang=language(params),en=lang==='en',label=(zh,english)=>en?english:zh;
  const l=byId.get(params.get('unit')),title=l?l.title[lang]:label('快速入门','Quick start');
  body.classList.add('qs-reader');body.classList.toggle('qs-overview',!l);body.lang=en?'en':'zh-CN';
  document.title=title+' · MLIP双语交互课程';
  if(!l){
    body.innerHTML='<header class="qs-index-head"><h1>'+title+'</h1></header><p class="qs-intro">'+label('从 H₂ 的势能曲线出发，逐步理解模型怎样描述原子环境、预测能量与力，以及如何判断预测是否可信。阅读需要微积分和线性代数基础。','Start with the potential energy curve of H₂. Follow the path from atomic environments to energy and force predictions, then examine where those predictions can be trusted. The guide assumes calculus and linear algebra.')+'</p><label class="qs-search">'+label('查找概念或公式','Find a concept or formula')+'<input type="search" placeholder="'+label('中心差分、tanh、RMSE','Central difference, tanh, RMSE')+'"></label><p class="qs-count" aria-live="polite"></p><div class="qs-stages"></div>';
    const box=body.querySelector('input');box.value=params.get('q')||'';
    function filter(){
      const found=quickMatches(box.value);
      body.querySelector('.qs-count').textContent=box.value?label('匹配 '+found.length+' 节',found.length+(found.length===1?' matching lesson':' matching lessons')):'';
      body.querySelector('.qs-stages').innerHTML=readingList(found,lang)||'<p><a href="#/prep?view=lookup&amp;q='+encodeURIComponent(box.value)+'">'+label('到术语表中查找','Look up this term in the glossary')+'</a></p>';
    }
    box.oninput=()=>{const p=new URLSearchParams({lang});if(box.value)p.set('q',box.value);history.replaceState(history.state,'',url(p));filter();};filter();
    const restore=history.state?.quickDirectory;
    window.scrollTo({top:restore?.q===box.value?restore.y:0,behavior:'instant'});
    const remember=()=>history.replaceState({...history.state,quickDirectory:{q:box.value,y:window.scrollY}},'');
    body.addEventListener('click',remember,true);
    changeLanguage=next=>{remember();const target=new URLSearchParams({lang:next});if(box.value)target.set('q',box.value);history.replaceState(history.state,'',url(target));renderQuick(body,target);};
    release=()=>body.removeEventListener('click',remember,true);return;
  }
  const ordinal=quickLessons.indexOf(l);
  const stage=stages.find(s=>ordinal>=s.start&&ordinal<s.end);
  const toolbar='<div class="qs-tools"><details class="qs-menu"><summary>'+label('七节目录','Contents')+'</summary><a href="'+escape(link(null,lang))+'">'+label('快速入门总览','Quick start overview')+'</a>'+chapterList(lang,l.id)+'</details><span>'+stage[lang]+' · '+(ordinal+1)+'/7</span></div>';
  const head='<header class="qs-lead"><h1>'+prose(l.title,lang)+'</h1><p>'+prose(l.question,lang)+'</p></header>';
  let figureNumber=0;
  const sections=l.sections.map((s,i)=>{
    const id='s'+(i+1);
    return '<section data-quick-point="'+id+'" tabindex="-1"><h2>'+prose(s.title,lang)+'</h2>'+
      s.paragraphs.map((p,j)=>'<p data-quick-point="'+id+'p'+(j+1)+'">'+prose(p,lang)+'</p>').join('')+
      (s.formula?quickAssets().display[s.formula]:'')+(s.figure?renderQuickIllustration(s.figure,lang,(ordinal+1)+'.'+(++figureNumber)):'')+'</section>';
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
  changeLanguage=next=>{
    const point=currentPoint(),target=new URLSearchParams({unit:l.id,lang:next});if(point)target.set('section',point.id);
    history.replaceState({...history.state,quickReading:{unit:l.id,lang:next,point}},'',url(target));renderQuick(body,target);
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
