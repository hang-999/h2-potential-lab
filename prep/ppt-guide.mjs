import {pptLessons} from './ppt-lessons.mjs';

const escape = x => String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId = new Map(pptLessons.map(l=>[l.id,l]));
const legacy=['01','04','03','01','10','02','03','09','06','09','08','10'];
const exceptions={'2.3':'09','3.1':'01','4.3':'04','6.3':'03','8.2':'04','9.3':'06','11.2':'04','12.1':'07','12.2':'09'};
export function legacyUnit(id) {return exceptions[id] || legacy[parseInt(id,10)-1];}
const url=(unit,lang)=>'#/prep?view=handbook'+(unit?'&unit='+unit:'')+(lang?'&lang='+lang:'');
const language = params => {let stored;try{stored=localStorage.getItem('molssi-full-language')}catch{}return (params.get('lang')||stored)==='en'?'en':'zh';};
let math;
const expressions=()=>math??=JSON.parse(document.getElementById('ppt-math').textContent);
function prose(value,lang) {
  const text=String(typeof value==='object'?value[lang]:value);
  return text.split('$').map((part,i)=>i%2?expressions().inline[part]:escape(part)).join('');
}
function pageLabel(pages) {
  const ranges=[];
  for(const n of [...new Set(pages)].sort((a,b)=>a-b)){
    const last=ranges.at(-1);if(last && n===last[1]+1)last[1]=n;else ranges.push([n,n]);
  }
  return ranges.map(([a,b])=>'P'+a+(a===b?'':'–'+b)).join(' · ');
}
function currentRead() {
  try{const a=JSON.parse(localStorage.getItem('mlip-ppt-read')||'[]');return new Set(Array.isArray(a)?a.filter(id=>byId.has(id)):[])}catch{return new Set()}
}
const completed=currentRead();
function switcher(id,lang) {
  return '<div class="pg-language" role="group" aria-label="Language">'+['zh','en'].map(l=>'<a lang="'+l+'" href="'+escape(url(id,l))+'"'+(l===lang?' aria-current="true"':'')+'>'+(l==='zh'?'中文':'English')+'</a>').join('')+'</div>';
}
export function renderPptGuide(body,params){
  const requested=params.get('unit')||legacyUnit(params.get('lesson')||params.get('lab')||'');
  const lesson=byId.get(requested),lang=language(params),en=lang==='en';
  if(['zh','en'].includes(params.get('lang'))){try{localStorage.setItem('molssi-full-language',lang)}catch{}}
  const tr=(zh,english)=>en?english:zh;
  const t=x=>prose(x,lang);
  body.lang=en?'en':'zh-CN';
  body.classList.add('pg-content');
  document.title=(lesson?lesson.title[lang]:tr('《ML-10》课件导学','ML-10 study guide'))+' · MLIP双语交互课程';
  const head='<div class="pg-top"><a href="'+escape(url(null,lang))+'">'+tr('《ML-10》课件导学','ML-10 study guide')+'</a>'+switcher(lesson?.id,lang)+'</div>';
  if(!lesson){
    body.innerHTML=head+'<header class="pg-lead"><h1>'+tr('读懂机器学习原子间势','Understanding machine-learning interatomic potentials')+'</h1><p>'+tr('从《ML-10》课件中的物理问题出发。已学微积分和线性代数即可开始；每讲用一组数值，把课件中的符号、计算和物理含义连在一起。','Start with calculus and linear algebra. Each lesson uses a numerical example to connect a calculation in the ML-10 slides to its physical meaning.')+'</p></header><div class="pg-find"><label>'+tr('按课件页码或主题查找','Find a slide number or topic')+'<input type="search" data-page-search placeholder="'+tr('例如 38、球谐、消息','e.g. 38, harmonics, message')+'"></label><span role="status" data-match></span></div><ol class="pg-list"></ol>';
    const box=body.querySelector('input');box.value=params.get('q')||'';
    function filter(){
      const raw=box.value.trim().toLowerCase(),num=raw.match(/^(?:p\.?\s*|第\s*)?(\d+)\s*页?$/i);
      const found=pptLessons.filter(l=>num?l.pages.includes(Number(num[1])):!raw||[l.title.zh,l.title.en,l.question.zh,l.question.en,...l.steps.flatMap(s=>[s.title.zh,s.title.en])].join(' ').toLowerCase().includes(raw));
      body.querySelector('[data-match]').textContent=tr('共 '+found.length+' 讲',found.length+' lessons');
      body.querySelector('ol').innerHTML=found.map(l=>'<li><a href="'+escape(url(l.id,lang))+'"><span class="pg-num">'+escape(l.id)+'</span><span><strong>'+t(l.title)+'</strong><small>'+t(l.question)+'</small></span><span class="pg-pages">'+pageLabel(l.pages)+(completed.has(l.id)?' ✓':'')+'</span></a></li>').join('')||'<li>'+tr('未找到对应课节，可以输入 1–50 的页码。','No matching lesson. Try a slide number from 1 to 50.')+'</li>';
    }
    box.oninput=filter;filter();return;
  }
  const l=lesson,d=l.demo,idx=pptLessons.indexOf(l);
  body.innerHTML=head+'<article class="pg-article"><header class="pg-lead"><p class="pg-pages">'+tr('第 '+l.id+' 讲','Lesson '+l.id)+' · '+pageLabel(l.pages)+'</p><h1>'+t(l.title)+'</h1><p>'+t(l.question)+'</p></header><ul class="pg-goals">'+l.goals.map(g=>'<li>'+t(g)+'</li>').join('')+'</ul><p class="pg-symbols">'+t(l.symbols)+'</p>'+
    l.steps.map(s=>'<section><h2>'+t(s.title)+'</h2><p>'+t(s.body)+'</p>'+(s.formula?expressions().display[s.formula]:'')+'</section>').join('')+
    '<section class="pg-example"><h2>'+tr('数值验算','Worked example')+'</h2><p>'+t(l.example.prompt)+'</p><p>'+t(l.example.solution)+'</p></section>'+
    '<section class="pg-demo"><h2>'+tr('改变一个条件','Vary one input')+'</h2><label>'+t(d.label)+' <output data-in></output><input type="range" min="'+d.min+'" max="'+d.max+'" step="'+d.step+'" value="'+d.value+'"></label><p>'+t(d.output)+' <output data-out></output></p></section>'+
    '<section><h2>'+tr('迁移练习','Transfer exercise')+'</h2><p>'+t(l.exercise.prompt)+'</p><details><summary>'+tr('核对推理与结果','Check the reasoning and result')+'</summary><p>'+t(l.exercise.solution)+'</p></details></section><nav class="pg-related">'+l.links.map(a=>'<a href="'+escape(a.href)+'">'+t(a.label)+' →</a>').join('')+'</nav>'+
    '<footer class="pg-footer">'+(idx?'<a rel="prev" href="'+escape(url(pptLessons[idx-1].id,lang))+'">← '+t(pptLessons[idx-1].title)+'</a>':'')+'<button type="button" data-complete></button>'+(idx<pptLessons.length-1?'<a rel="next" href="'+escape(url(pptLessons[idx+1].id,lang))+'">'+t(pptLessons[idx+1].title)+' →</a>':'')+'</footer></article>';
  const range=body.querySelector('input[type=range]');
  const recalc=()=>{const x=Number(range.value),y=d.calculate(x);body.querySelector('[data-in]').value=String(x);body.querySelector('[data-out]').value=Number(y.toPrecision(7)).toString()+(d.unit?' '+d.unit:'');};
  range.oninput=recalc;recalc();
  const btn=body.querySelector('[data-complete]');
  const show=()=>{btn.textContent=completed.has(l.id)?tr('✓ 已读','✓ Read'):tr('标为已读','Mark as read');btn.setAttribute('aria-pressed',String(completed.has(l.id)));};show();
  btn.onclick=()=>{if(completed.has(l.id))completed.delete(l.id);else completed.add(l.id);try{localStorage.setItem('mlip-ppt-read',JSON.stringify([...completed]))}catch{}show()};
}
