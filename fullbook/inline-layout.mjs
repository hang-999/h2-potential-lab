// Keep ordinary mathematics on the surrounding text baseline. Only a formula
// wider than its entire text column needs a scroll region and a keyboard stop.
export function watchInlineMath(article,lang){
  const observer=new ResizeObserver(entries=>{
    for(const {target:wrapper} of entries){
      if(wrapper.matches('.fb-numbered')){
        const line=wrapper.querySelector('.fb-eq-scroll');
        const label=wrapper.querySelector('.br-eq-number');
        const math=line?.querySelector('math');
        if(label && math)line.toggleAttribute('data-wide',math.scrollWidth+2*label.offsetWidth> wrapper.clientWidth+2);
        continue;
      }
      const wide=wrapper.clientWidth>0 && wrapper.scrollWidth>wrapper.clientWidth+2;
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
  for(const item of article.querySelectorAll('.book-inline-math,.fb-numbered'))observer.observe(item);
  return ()=>observer.disconnect();
}
