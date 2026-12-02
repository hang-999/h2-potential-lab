// Keep ordinary mathematics on the surrounding text baseline. Only a formula
// wider than its entire text column needs a scroll region and a keyboard stop.
export function watchInlineMath(article,lang){
  const observer=new ResizeObserver(entries=>{
    const sizes=entries.map(({target})=>[target,target.clientWidth>0 && target.scrollWidth>target.clientWidth+2]);
    for(const [wrapper,wide] of sizes){
      if(wrapper.classList.contains('book-inline-scroll')===wide)continue;
      wrapper.classList.toggle('book-inline-scroll',wide);
      if(wide){
        wrapper.tabIndex=0;
        wrapper.setAttribute('role','region');
        wrapper.setAttribute('aria-label',lang==='zh'?'长公式，可左右滚动':'Long formula, scroll horizontally');
      }else{
        for(const name of ['tabindex','role','aria-label'])wrapper.removeAttribute(name);
      }
    }
  });
  for(const item of article.querySelectorAll('.book-inline-math'))observer.observe(item);
  return ()=>observer.disconnect();
}
