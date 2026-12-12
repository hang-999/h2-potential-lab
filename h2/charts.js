// Shared scientific colour roles, live in SVG so theme switches require no recomputation.
const H2UI={ns:'http://www.w3.org/2000/svg',blue:'var(--blue)',orange:'var(--orange)',ink:'var(--plot-ref,var(--ink))',green:'var(--green)',panel:'var(--panel,#fff)'};
const h2fmt=(v,n=5)=>Number.isFinite(v)?(v!==0&&Math.abs(v)<10**(-Math.min(4,n))?v.toExponential(Math.min(4,n)):v.toFixed(n)):'—';
function h2Svg(name,attrs={},parent){const e=document.createElementNS(H2UI.ns,name);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);parent?.append(e);return e;}
function h2ScaleTicks(lo,hi,count,integer=false){
 const step=(hi-lo)/count,p=10**Math.floor(Math.log10(step));
 if(!(p>0)||!Number.isFinite(p))return [lo,hi];
 const target=[1,1.5,2,2.5,5,10].reduce((a,b)=>Math.abs(p*a-step)<=Math.abs(p*b-step)?a:b)*p;
 const gap=integer?Math.max(1,Math.round(target)):target;
 const first=Math.ceil(lo/gap-1e-10),last=Math.floor(hi/gap+1e-10);
 return Array.from({length:Math.min(12,Math.max(0,last-first+1))},(_,i)=>Number(((first+i)*gap).toPrecision(10)));
}
function h2Plot(host,opts){
 if(host.clientWidth>0)host._h2PlotWidth=host.clientWidth;
 const w=Math.max(240,host._h2PlotWidth||360),h=opts.height??240;
 const series=opts.series??[],labels=w>=620&&series.some(s=>s.name);
 const L=w<380?44:54,R=labels?123:21,T=28,B=45,[xmin,xmax]=opts.bounds??[.3,3];
 let domain=opts.domain;
 if(!domain){
  const vals=series.flatMap(s=>s.data.filter(p=>p.r>=xmin&&p.r<=xmax).map(p=>p.v)).filter(Number.isFinite);
  const lo=Math.min(0,...vals),hi=Math.max(0,...vals),pad=Math.max(.05,(hi-lo)*.12);
  domain=[lo-pad,hi+pad];
 }
 const [ymin,ymax]=domain,X=r=>L+(r-xmin)/(xmax-xmin)*(w-L-R),Y=v=>T+(ymax-v)/(ymax-ymin)*(h-T-B);
 const clip='clip-'+host.id,svg=h2Svg('svg',{viewBox:'0 0 '+w+' '+h,width:w,height:h,role:'img','aria-label':opts.label??opts.yLabel??'曲线图'});
 const defs=h2Svg('defs',{},svg);
 h2Svg('rect',{x:L,y:T,width:w-L-R,height:h-T-B},h2Svg('clipPath',{id:clip},defs));
 const text=(label,x,y,anchor='start',style='')=>{
  const el=h2Svg('text',{x,y,'text-anchor':anchor,'font-size':13,style},svg);el.textContent=label;return el;
 };
 const tick=v=>!v?'0':Math.abs(v)>=1e4||Math.abs(v)<.001?v.toExponential(1):String(v);
 const grid=(v,zero=false)=>h2Svg('line',{x1:L,x2:w-R,y1:Y(v),y2:Y(v),stroke:zero?'var(--muted)':'var(--line)','stroke-dasharray':zero?'5 5':'3 3','stroke-opacity':zero?.6:1},svg);
 for(const v of h2ScaleTicks(ymin,ymax,h<230?3:5)){if(v!==0)grid(v);text(tick(v),L-8,Y(v)+4,'end');}
 for(const v of h2ScaleTicks(xmin,xmax,w<420?3:w>670?6:4,opts.xStep))text(tick(v),X(v),h-24,'middle');
 text(opts.yLabel??'E / eV',L,16);
 text(opts.xStep?'Step':'r / Å',w-R,h-4,'end');
 if(ymin<=0&&ymax>=0)grid(0,true);
 const group=h2Svg('g',{'clip-path':'url(#'+clip+')'},svg);
 if(opts.coverage){
  const [lo,hi]=opts.coverage;
  for(const [a,b] of [[xmin,Math.min(xmax,lo)],[Math.max(xmin,hi),xmax]])if(b>a)
   h2Svg('rect',{x:X(a),y:T,width:X(b)-X(a),height:h-T-B,fill:'var(--muted)',opacity:.13},group);
 }

 const anchors=[];
 let clipped=0;
 for(const s of series){
  const data=s.data.filter(p=>p.r>=xmin&&p.r<=xmax&&Number.isFinite(p.v)),color=s.color??H2UI.blue;
  if(!data.length)continue;
  const d=data.map((p,i)=>(i?'L':'M')+X(p.r).toFixed(2)+','+Y(p.v).toFixed(2)).join(' ');
  h2Svg('path',{d,fill:'none',stroke:color,'stroke-width':s.width??2.3,'stroke-dasharray':s.dash??'','stroke-linecap':'round','stroke-linejoin':'round'},group);
  if(data.length===1)h2Svg('circle',{cx:X(data[0].r),cy:Y(data[0].v),r:3.5,fill:color},group);
  const last=data.at(-1),cy=Y(last.v);
  if(labels&&s.name&&X(last.r)>w-R-4&&cy>=T&&cy<=h-B){
   let row=cy;
   for(const y of anchors)if(Math.abs(y-row)<20)row=y+(cy>=y?21:-21);
   if(row<T||row>h-B||anchors.some(y=>Math.abs(y-row)<19))row=T-10;
   if(row>=T&&row<=h-B){
   anchors.push(row);
   if(row!==cy)h2Svg('line',{x1:w-R,y1:cy,x2:w-R+8,y2:row,stroke:color,'stroke-width':1.2},svg);
   text(s.name,w-R+11,row+4,'start','font-weight:600;fill:'+(color===H2UI.orange?'var(--h2-amber)':color));
   }
  }
  if(!s.reference)for(let i=0;i<data.length;i++)if(data[i].v<ymin||data[i].v>ymax){
   clipped++;if(i%15)continue;
   const x=X(data[i].r),y=data[i].v>ymax?T:h-B,sign=data[i].v>ymax?1:-1;
   h2Svg('path',{d:'M'+(x-3)+','+(y+6*sign)+' L'+x+','+y+' L'+(x+3)+','+(y+6*sign)+' Z',fill:color},group);
  }
 }
 for(const p of opts.dots??[]){
  if(p.r<xmin||p.r>xmax||!Number.isFinite(p.v))continue;
  const cx=X(p.r),cy=Y(p.v),e=p.validation?
   h2Svg('rect',{x:cx-3.5,y:cy-3.5,width:7,height:7,rx:1,fill:H2UI.panel,stroke:H2UI.orange,'stroke-width':1.8},group):
   h2Svg('circle',{cx,cy,r:3.1,fill:H2UI.green,stroke:H2UI.panel,'stroke-width':.85},group);
  h2Svg('title',{},e).textContent='样本 '+p.id+' · '+(p.validation?'验证':'训练')+' · r='+h2fmt(p.r,4)+' Å';
 }
 if(Number.isFinite(opts.probe)&&opts.probe>=xmin&&opts.probe<=xmax){
  const cx=X(opts.probe);
  h2Svg('line',{x1:cx,y1:T,x2:cx,y2:h-B,stroke:H2UI.green,'stroke-dasharray':'4 3','stroke-width':1.5},group);
  // Evaluate the selected geometry itself; the nearest gridded sample can differ.
  for(const [i,v] of (opts.probeValues??[]).entries())if(Number.isFinite(v))
   h2Svg('circle',{class:'probe-point',cx,cy:Y(v),r:i?4.5:4.2,fill:i?H2UI.panel:H2UI.ink,stroke:i?H2UI.blue:H2UI.panel,'stroke-width':i?2.5:1.6},group);
 }
 host.replaceChildren(svg);host.dataset.xmin=xmin;host.dataset.xmax=xmax;host.dataset.left=L;host.dataset.right=R;
 return{clipped,domain};
}
function h2Download(name,content,type='application/json'){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
function h2Matrix(host,layer,rows,cols,value,limit,selection){const key=`${layer}-${rows}-${cols}`;let cache=host._h2Matrix;
 if(!cache||cache.key!==key){const cell=Math.min(32,Math.max(12,480/Math.max(rows,cols))),W=Math.max(220,cols*cell+90),H=Math.max(110,rows*cell+70),svg=h2Svg('svg',{width:W,height:H,viewBox:`0 0 ${W} ${H}`}),cells=[];h2Svg('text',{x:55,y:17,'font-size':13},svg).textContent=`输入列 → 层 ${layer}`;for(let i=0;i<cols;i++)if(cols<=16||i%4===0)h2Svg('text',{x:58+(i+.5)*cell,y:37,'text-anchor':'middle','font-size':12},svg).textContent=i+1;for(let j=0;j<rows;j++){if(rows<=16||j%4===0)h2Svg('text',{x:48,y:47+(j+.7)*cell,'text-anchor':'end','font-size':12},svg).textContent=j+1;for(let i=0;i<cols;i++){const k=j*cols+i,rect=h2Svg('rect',{x:58+i*cell,y:45+j*cell,width:cell-1,height:cell-1,'data-matrix':`${layer},${k}`,class:'matrix-cell',tabindex:0,role:'button'},svg),title=h2Svg('title',{},rect);cells.push({rect,title,i,j,k});}}
  host.replaceChildren(svg);cache=host._h2Matrix={key,cells};
 }
 for(const c of cache.cells){const v=value(c.k),chosen=selection.type==='edge'&&selection.layer===layer&&selection.k===c.k;c.rect.setAttribute('fill',v>=0?H2UI.blue:H2UI.orange);c.rect.setAttribute('fill-opacity',.07+.83*Math.min(1,Math.abs(v)/limit));c.rect.setAttribute('stroke',chosen?'var(--title,var(--ink))':'none');c.rect.setAttribute('stroke-width',chosen?2:0);const label=`W${layer+1}[${c.j+1},${c.i+1}] = ${h2fmt(v,8)}`;c.rect.setAttribute('aria-label',label);c.title.textContent=label;if(c.text)c.text.textContent=h2fmt(v,2);}
}
