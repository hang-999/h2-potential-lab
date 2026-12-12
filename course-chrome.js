import {courseIcon as icon} from './course-icons.js';
import {lectureSearch} from './fullbook/view.mjs';
import {findLectureMatches} from './fullbook/lecture-search.mjs';
import {quickLessons} from './prep/quick-lessons.mjs';
import book from './fullbook/course-map.cjs';

const byId=id=>document.getElementById(id);
export function setChrome(en,narrow) {
  const btn=byId('global-search'),label=en?'Search':'搜索讲义';
  btn.setAttribute('aria-label',label);
  btn.innerHTML=icon('search',17)+'<span>'+label+'</span><kbd>⌘ K</kbd>';
  if(!/Mac|iPhone|iPad/.test(navigator.platform))btn.querySelector('kbd').textContent='Ctrl K';
  byId('toggle-nav').innerHTML=icon('panel-left',18);
  const nav=byId('nav-label'),menu=nav.parentNode;
  menu.querySelector('svg')?.remove();
  menu.setAttribute('aria-label',nav.textContent);
  menu.insertAdjacentHTML('beforeend',icon(narrow?'menu':'ellipsis',narrow?21:19));
  byId('language-toggle').innerHTML=icon('languages',17)+'<span>'+(en?'中文':'EN')+'</span>';
  document.querySelector('.brand-name').innerHTML='<b>MLIP</b><span>'+(en?'Bilingual Course':'双语交互课程')+'</span>';
}

export function bindCourseSearch(){
  const button=byId('global-search');
  const dlg=document.createElement('dialog');
  dlg.className='course-find';dlg.dataset.uiNative='';document.body.append(dlg);
  let serial=0, saved='';
  const launch=()=>{
    if(document.querySelector('dialog[open]'))return;
    byId('more-nav').open=false;
    const old=document.querySelector('#prep-view:not([hidden]) [data-full-search]');
    if(old){old.click();return;}
    const en=document.documentElement.lang==='en',tr=(a,b)=>en?b:a;
    const label=tr('搜索讲义','Search lectures');
    dlg.setAttribute('aria-label',label);
    dlg.innerHTML='<form method="dialog">'+icon('search',20)+'<input type="search" autocomplete="off" maxlength="160" aria-label="'+label+'" placeholder="'+tr('查找章节、概念或公式编号…','Look up a chapter, concept or equation…')+'"><button type="button" aria-label="'+tr('关闭','Close')+'">'+icon('x')+'</button></form><nav></nav><output aria-live="polite"></output>';
    const input=dlg.querySelector('input'),nav=dlg.querySelector('nav'),note=dlg.querySelector('output');
    function link(number,title,path,desc=''){
      const a=document.createElement('a');a.href=path;
      const tag=document.createElement('span'),name=document.createElement('strong');tag.textContent=number;name.textContent=title;
      a.append(tag,name);
      if(desc){let p=document.createElement('small');p.textContent=desc;a.append(p);}
      nav.append(a);
    }
    const update=async()=>{
      const key=++serial;
      saved=input.value.trim();nav.replaceChildren();note.textContent='';
      if(!saved){
        for(const [n,zh,eng,to] of [['01','从 H₂ 势能曲线读出力','Read forces from an H₂ curve','#/quickstart?unit=energy'],['0.2','多层感知机怎样预测能量','Predicting energy with an MLP','#/prep?chapter=ml-2'],['III.4','DeepPot-SE','DeepPot-SE','#/prep?chapter=model-deeppot'],['IV.1','PaiNN','PaiNN','#/prep?chapter=model-painn']])link(n,tr(zh,eng),to);
        note.textContent=tr('可输入公式编号，如 (II.2.2)','Try an equation number such as (II.2.2)');
        return;
      }
      note.textContent=tr('正在搜索…','Searching…');
      try{
        const rows=await lectureSearch.get();
        if(key!==serial||!dlg.open)return;
        const matches=findLectureMatches(rows,saved);
        for (const lesson of quickLessons.filter(l=>Object.values(l.title).join(' ').toLowerCase().includes(saved.toLowerCase())))link(tr('入门','Start'),tr(lesson.title.zh,lesson.title.en),'#/quickstart?unit='+lesson.id);
        let limit=0;
        const add=()=>{
          for(const hit of matches.slice(limit,limit+18))link(book.getChapter(hit.id)?.number||'·',tr(hit.title,hit.titleEn),'#/prep?chapter='+encodeURIComponent(hit.id)+'&cell='+encodeURIComponent(hit.cell));
          limit+=18;
          if(limit<matches.length){const more=document.createElement('button');more.textContent=tr('更多结果','Show more');more.onclick=()=>{more.remove();add()};nav.append(more);}
        };
        add();note.textContent=nav.children.length?tr('按 Enter 打开首个结果','Press Enter for the first result'):tr('没有匹配的章节，可尝试其他关键词。','No matching chapters. Try another term.');
      }catch{
        if(key!==serial||!dlg.open)return;
        note.textContent=tr('讲义索引未加载。','Lecture index unavailable.');
        const retry=document.createElement('button');retry.onclick=update;retry.textContent=tr('重试','Retry');nav.append(retry);
      }
    };
    input.value=saved;input.oninput=update;
    dlg.querySelector('form').onsubmit=e=>{e.preventDefault();if(!e.isComposing)nav.querySelector('a')?.click()};
    dlg.querySelector('form button').onclick=()=>dlg.close();
    dlg.onclick=e=>{if(e.target===dlg||e.target.closest('a'))dlg.close()};
    dlg.onclose=()=>{serial++;button.focus({preventScroll:true})};
    dlg.showModal();input.focus();input.select();update();
  };
  button.onclick=launch;
  document.addEventListener('keydown',e=>{if(!e.defaultPrevented&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();launch()}});
}
