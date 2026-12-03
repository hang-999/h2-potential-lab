(() => {
const root=document.documentElement,bar=document.querySelector('[data-standalone-preferences]'),params=new URLSearchParams(location.search);
if(!bar)return;
const article=bar.classList.contains('reading-edition');
if(article){
  const sections=document.querySelectorAll('d-title > figure:has(div[id]), d-article > figure:has(div[id]), d-article > div[id], d-article > .two-imgs');
  const boxes=[];
  const sync=box=>{
    if(box.scrollWidth>box.clientWidth+1){box.tabIndex=0;box.setAttribute('role','region');box.setAttribute('aria-label',root.lang.startsWith('zh')?'可横向滚动的原文图表':'Original figure, scroll horizontally');}
    else{box.removeAttribute('tabindex');box.removeAttribute('role');box.removeAttribute('aria-label');}
  };
  const sizes=new ResizeObserver(entries=>{for(const {target} of entries)sync(target.closest('.reading-figure-scroll'));});
  for(const section of sections){
    const box=document.createElement('div');
    box.className='reading-figure-scroll';section.before(box);box.append(section);
    section.classList.add('reading-original-widget');boxes.push(box);sizes.observe(box);sizes.observe(section);
  }
  window.addEventListener('load',()=>boxes.forEach(sync),{once:true});
  new ResizeObserver(()=>root.style.setProperty('--edition-bar-height',bar.offsetHeight+'px')).observe(bar);
}
const read=(key,f)=>{try{return localStorage.getItem(key)||f;}catch{return f;}};
const save=(key,v)=>{try{localStorage.setItem(key,v);}catch{}};
let lang=article?(root.lang.startsWith('zh')?'zh':'en'):params.get('lang')||read('molssi-full-language','zh');
let theme=params.get('theme')||read('mlip-theme','light');
function paint(){root.dataset.theme=theme;root.lang=lang==='en'?'en':'zh-CN';
 const lb=bar.querySelector('[data-pick-language]'),tb=bar.querySelector('[data-pick-theme]');
 const target=lang==='en'?'zh':'en';lb.textContent=target==='zh'?'中文':'English';lb.lang=target;
 tb.textContent=theme==='dark'?'☀':'☾';tb.setAttribute('aria-pressed',String(theme==='dark'));
 tb.setAttribute('aria-label',lang==='en'?(theme==='dark'?'Light theme':'Dark theme'):(theme==='dark'?'切换浅色主题':'切换深色主题'));tb.title=tb.getAttribute('aria-label');
 if(!article){document.title=lang==='en'?'Learning notes for 24 course additions':'24 节新增课程逐课诊断';document.querySelectorAll('[data-edition-lang]').forEach(e=>e.hidden=e.dataset.editionLang!==lang);}
 for(const a of document.querySelectorAll('a[href*="index.html#/"]')){const u=new URL(a.href),[h,q]=u.hash.split('?'),p=new URLSearchParams(q);p.set('lang',lang);u.hash=h+'?'+p;a.href=u.href;}
}
bar.querySelector('[data-pick-theme]').onclick=()=>{theme=theme==='dark'?'light':'dark';save('mlip-theme',theme);paint();};
bar.querySelector('[data-pick-language]').onclick=()=>{
 const blocks=article?[...document.querySelectorAll('d-article h2,d-article h3')]:[...document.querySelectorAll('[data-edition-lang]:not([hidden]) article')];const i=blocks.findLastIndex(e=>e.getBoundingClientRect().top<=100),offset=blocks[i]?.getBoundingClientRect().top;
 lang=lang==='en'?'zh':'en';save('molssi-full-language',lang);
 if(article){location.href=(lang==='en'?'index.html':'zh.html')+'?theme='+theme+(i>=0?'&heading='+i:'')+location.hash;return;}
 paint();if(i>=0){const e=document.querySelectorAll('[data-edition-lang]:not([hidden]) article')[i];if(e)scrollBy(0,e.getBoundingClientRect().top-offset);}
};
paint();if(article&&params.has('heading'))requestAnimationFrame(()=>document.querySelectorAll('d-article h2,d-article h3')[+params.get('heading')]?.scrollIntoView());
})();
