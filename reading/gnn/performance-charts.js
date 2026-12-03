// Original Distill specifications and tooltips; all four scripts are
// colocated with the article so inline data also works from file://.
(() => {
  const root=new URL('.',document.currentScript.src);
  const targets=[...document.querySelectorAll('[data-performance-chart]')];
  const zh=document.documentElement.lang.startsWith('zh');
  let ready;
  function load(path){
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=new URL(path,root);script.onload=resolve;script.onerror=()=>reject(Error(path));
      document.head.append(script);
    });
  }
  function dependencies(){
    ready??=Promise.all([
      load('performance-data.js'),
      load('vendor/vega-5.33.0.min.js').then(()=>load('vendor/vega-lite-4.17.0.min.js')).then(()=>load('vendor/vega-embed-6.29.0.min.js'))
    ]);
    return ready;
  }
  async function draw(el){
    const id=el.dataset.performanceChart;
    try{
      await dependencies();
      const {specs,datasets}=window.distillPerformanceData;
      const {datasetNames,...spec}=specs[id];
      spec.datasets=Object.fromEntries(datasetNames.map(name=>[name,datasets[name]]));
      // Each view receives its own mutable scene/data objects, as it would
      // when the original paper reads each independent JSON specification.
      await window.vegaEmbed(el,structuredClone(spec),{actions:false,renderer:'canvas'});
      el.dataset.chartReady='true';
    }catch(error){
      el.textContent=zh?'未能加载图表。':'The chart could not be loaded. ';
      const link=document.createElement('a');link.href=new URL(id+'.json',root);link.download=id+'.json';
      link.textContent=zh?'下载原图数据与定义 (JSON)':'Download the original data and specification (JSON)';
      el.append(link);el.dataset.chartReady='error';console.error(error);
    }
  }
  const near=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){near.unobserve(e.target);draw(e.target);}}, {rootMargin:'500px 0px'});
  for(const el of targets){el.style.minHeight='250px';near.observe(el);}
})();
