import axes from './studio-axes.cjs';
const pending = new Map();
const selections = new Map();
const registered = id => globalThis.MLIP_STUDIOS?.[id];
function loadStudio(id, revision) {
  if (registered(id)) return Promise.resolve(registered(id));
  if (pending.has(id)) return pending.get(id);
  const request = new Promise((resolve,reject) => {
    const script=document.createElement('script');
    script.src='fullbook/assets/studio-'+encodeURIComponent(id)+'.js?v='+encodeURIComponent(revision||'5.8');
    script.onload=()=>{script.remove();registered(id)?resolve(registered(id)):reject(Error(id));};
    script.onerror=()=>{script.remove();reject(Error(id));};
    document.head.append(script);
  }).catch(error=>{pending.delete(id);throw error;});
  pending.set(id,request);
  return request;
}
function el(tag, text, cls) {
  const node=document.createElement(tag);
  if (text!==undefined) node.textContent=text;
  if (cls) node.className=cls;
  return node;
}
function valueText(value) {
  if (!Number.isFinite(value)) return '—';
  if (value===0) return '0';
  const a=Math.abs(value);
  if (a<0.0001||a>=1e6) return value.toExponential(3);
  return Number(value.toPrecision(7)).toString();
}
function svgElement(tag,attrs) {
  const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for (const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
  return n;
}
function sweep(c) {
  const count=Math.round((c.max-c.min)/c.step);
  const n=Math.min(48,count);
  return Array.from({length:n+1},(_,i)=>Math.min(c.max,Number((c.min+Math.round(i*count/n)*c.step).toFixed(10))));
}
function draw(svg,studio,p,x,y) {
  const pts=sweep(x).map(v=>[v,studio.calculate({...p,[x.key]:v})[y.key]]).filter(a=>Number.isFinite(a[1]));
  svg.replaceChildren();
  if(!pts.length)return;
  const now=studio.calculate(p)[y.key], values=pts.map(a=>a[1]).concat(now);
  const min=Math.min(...values),max=Math.max(...values);
  const flat=max-min<1e-12*Math.max(1,Math.abs(min),Math.abs(max));
  const span=flat?Math.max(1,Math.abs(max)*0.1):max-min;
  const mid=(max+min)/2,lo=mid-span*0.62,hi=mid+span*0.62;
  const X=v=>72+327*(v-x.min)/(x.max-x.min), Y=v=>106-85*(v-lo)/(hi-lo);
  const label=(a,b,t,anchor)=>{const n=svgElement('text',{x:a,y:b,'text-anchor':anchor});n.textContent=t;svg.append(n);};
  for(const v of flat?[mid]:[min,max]){
    const q=Y(v);svg.append(svgElement('line',{x1:72,x2:399,y1:q,y2:q,class:'ms-grid'}));
    label(65,q+4,valueText(v),'end');
  }
  svg.append(svgElement('line',{x1:72,x2:399,y1:107,y2:107,class:'ms-grid'}));
  label(72,124,valueText(x.min),'start');label(399,124,valueText(x.max),'end');
  if(pts.length>9)svg.append(svgElement('polyline',{points:pts.map(a=>X(a[0])+','+Y(a[1])).join(' '),fill:'none',class:'ms-line'}));
  else for(const [a,b] of pts)svg.append(svgElement('circle',{cx:X(a),cy:Y(b),r:2.4,class:'ms-point'}));
  if(Number.isFinite(now))svg.append(svgElement('circle',{cx:X(p[x.key]),cy:Y(now),r:4.6,class:'ms-cursor'}));
}
function render(host,id,studio,lang) {
  const t=(zh,en)=>lang==='zh'?zh:en;
  const defaults=Object.fromEntries(studio.controls.map(c=>[c.key,c.value]));
  const state=selections.get(id)||{p:{...defaults},...axes[id]};
  selections.set(id,state);
  const wrap=el('div',undefined,'model-studio'),inputs=el('fieldset'),rows=[],controls=[];
  inputs.append(el('legend',t('输入构型与参数','Geometry and parameters')));
  const table=el('table'),thead=el('thead'),head=el('tr');
  for(const s of [t('中间量','Intermediate'),t('当前','Current'),t('默认','Default')]){const th=el('th',s);th.scope='col';head.append(th);}
  thead.append(head);table.append(thead);const tbody=el('tbody');table.append(tbody);
  const base=studio.calculate(defaults);
  for(const o of studio.outputs){const r=el('tr'),th=el('th',o.label[lang]+(o.unit?' ('+o.unit+')':''));th.scope='row';const v=el('td');v.dataset.result=o.key;r.append(th,v,el('td',valueText(base[o.key])));tbody.append(r);rows.push([o.key,v]);}
  const figure=el('figure',undefined,'ms-response');
  const selectors=el('div',undefined,'ms-selectors');
  function select(name,list,key) {
    const label=el('label',name),s=el('select');s.dataset.axis=key;
    for(const item of list){const opt=el('option',item.label[lang]+(item.unit?' ('+item.unit+')':''));opt.value=item.key;s.append(opt);}
    s.value=state[key];s.onchange=()=>{state[key]=s.value;refresh();};label.append(s);selectors.append(label);
    return s;
  }
  const xSelect=select(t('横轴','Sweep'),studio.controls,'x');
  const ySelect=select(t('纵轴','Response'),studio.outputs,'y');
  const svg=svgElement('svg',{viewBox:'0 0 414 130',role:'img'}),caption=el('figcaption');
  figure.append(selectors,svg,caption);
  function refresh(){
    const res=studio.calculate(state.p);
    for(const [key,v] of rows){v.textContent=valueText(res[key]);v.dataset.value=String(res[key]);}
    for(const {c,slider,readout} of controls){slider.value=state.p[c.key];readout.value=String(state.p[c.key]);}
    const x=studio.controls.find(c=>c.key===state.x),y=studio.outputs.find(o=>o.key===state.y);
    draw(svg,studio,state.p,x,y);
    const label=x.label[lang]+' = '+valueText(state.p[x.key])+' → '+y.label[lang]+' = '+valueText(res[y.key])+(y.unit?' '+y.unit:'');
    caption.textContent=label;svg.setAttribute('aria-label',label);
  }
  for(const c of studio.controls){
    const label=el('label',undefined,'ms-control'),slider=el('input'),readout=el('output');
    slider.type='range';slider.min=c.min;slider.max=c.max;slider.step=c.step;slider.dataset.key=c.key;slider.setAttribute('aria-label',c.label[lang]);
    const text=el('span',c.label[lang]);label.append(text,readout,slider);inputs.append(label);controls.push({c,slider,readout});
    slider.oninput=()=>{state.p[c.key]=Number(slider.value);refresh();};
  }
  const reset=el('button',t('恢复默认输入与图表','Reset inputs and plot'));
  reset.type='button';
  reset.onclick=()=>{
    Object.assign(state,axes[id],{p:{...defaults}});
    xSelect.value=state.x;
    ySelect.value=state.y;
    refresh();
  };
  inputs.append(reset);
  const col=el('div',undefined,'ms-controls-chart');col.append(inputs,figure);
  wrap.append(col,table);host.replaceChildren(wrap);refresh();host.dataset.ready='true';
}
export async function mountModelStudio(container, lang='zh', versions={}) {
  if (!container) return;
  await Promise.all([...container.querySelectorAll('[data-model-studio]')].map(async host=>{
    const id=host.dataset.modelStudio;
    if(!/^[a-z][a-z0-9-]+$/.test(id))return;
    host.setAttribute('aria-busy','true');
    try{
      const studio=await loadStudio(id,versions['studio-'+id]);
      if(host.isConnected)render(host,id,studio,lang);
    }catch{if(host.isConnected){const retry=el('button',lang==='zh'?'重新加载本课试算':'Reload this experiment');retry.type='button';retry.onclick=()=>mountModelStudio(container,lang,versions);host.replaceChildren(retry);}}
    finally{host.removeAttribute('aria-busy');}
  }));
}
