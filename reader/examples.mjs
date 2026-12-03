import {exampleLabel} from './example-labels.mjs';
import {norm, dot, scale, sub, add} from '../prep/late-math.mjs';
import {applyMatrix, rotation, coupledComponents, cgBasis, changeBasis, harmonicRotation,
        referencePositions, elementFeatures, edgeDetail, convolution}
        from './example-operators.mjs';

export * from './example-operators.mjs';
const f=(x,n=4)=>Math.abs(x)<.5*10**-n?(0).toFixed(n):x.toFixed(n);
const sci=x=>x.toExponential(2);
const vr=(v,n=3)=>'('+v.map(x=>f(x,n)).join(', ')+')';
const makeControl=(key,label,min,max,step,value)=>({key,label,min,max,step,value});
const choice=(key,label,options,value)=>({key,label,options,value});
const styles = `
.re-example {border:1px solid color-mix(in srgb,currentColor 23%,transparent);border-radius:12px;padding:clamp(12px,2vw,23px);margin:1.1em 0;min-width:0;line-height:1.5;color:inherit;font-size:1rem}
.re-example * {box-sizing:border-box}.re-example h4 {font:inherit;font-size:1.17em;font-weight:730;margin:0 0 .28em}.re-example p {margin:.35em 0 .7em}.re-example fieldset {border:0;padding:0;margin:0}
.re-example .re-controls {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:.65em .9em;margin:1em 0}
.re-example label {display:grid;align-content:start;gap:.18em;font-size:.91em}.re-example select,.re-example input {width:100%;min-width:0;color:inherit;accent-color:#347caa}
.re-example select {font:inherit;background:var(--panel,Canvas);color:var(--ink,CanvasText);color-scheme:inherit;border:1px solid color-mix(in srgb,currentColor 32%,transparent);border-radius:5px;padding:4px}
.re-example output {font-variant-numeric:tabular-nums}.re-example .re-pair {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));gap:.7em}
.re-example figure {border:1px solid color-mix(in srgb,currentColor 20%,transparent);padding:8px;margin:0;border-radius:6px;min-width:0}.re-example figcaption {font-size:.89em;text-align:center}
.re-example svg {display:block;width:100%;height:auto;max-height:240px;color:inherit}.re-example svg text {font-family:system-ui,sans-serif;fill:currentColor}
.re-example dl {display:grid;grid-template-columns:minmax(6em,auto) minmax(0,1fr);gap:.32em .8em;margin:.7em 0}
.re-example dt {font-weight:650}.re-example dd {margin:0;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.re-example summary {cursor:pointer;font-weight:620}.re-example table {border-collapse:collapse;width:100%;font-size:.91em}.re-example th,.re-example td {text-align:left;padding:.3em;border-bottom:1px solid color-mix(in srgb,currentColor 18%,transparent);overflow-wrap:anywhere}
@media(max-width:440px){.re-example dl{grid-template-columns:1fr;gap:.16em}.re-example dd{margin-bottom:.28em}.re-example .re-pair{grid-template-columns:1fr}}
`;
const readouts=rows=>'<dl>'+rows.map(([label,value])=>'<dt>'+label+'</dt><dd>'+value+'</dd>').join('')+'</dl>';
const fig=(name,svg)=>'<figure>'+svg+'<figcaption>'+name+'</figcaption></figure>';
const art=(label,content,box='0 0 240 150')=>'<svg role="img" aria-label="'+label+'" viewBox="'+box+'">'+content+'</svg>';
function bars(before,after,en){
  const top=Math.max(.001,...before.concat(after).map(Math.abs)), w=200/before.length;
  let out='<line x1="15" y1="65" x2="226" y2="65" stroke="currentColor" opacity=".4"/>';
  before.forEach((a,i)=>{
    [a,after[i]].forEach((v,j)=>{
      const height=Math.abs(v)*49/top, x=19+i*w+j*w*.34, y=v>=0?65-height:65;
      out+='<rect x="'+x+'" y="'+y+'" width="'+w*.27+'" height="'+height+'" rx="1" fill="'+(j?'#168263':'#6697b7')+'"/>';
    });
    out+='<text x="'+(19+i*w+w*.27)+'" y="133" text-anchor="middle" font-size="12">'+(i+1)+'</text>';
  });
  return art(en?'Paired bars before and after rotation':'各分量转动前后的双柱比较',out);
}
function heat(m,blocks,en){
  const cell=12, gap=1, x0=10, y0=9;
  let out='<rect x="8" y="7" width="119" height="119" rx="3" fill="currentColor" fill-opacity="0.07"/>';
  m.forEach((row,i)=>row.forEach((v,j)=>{
    out+='<rect x="'+(x0+j*(cell+gap))+'" y="'+(y0+i*(cell+gap))+'" width="'+cell+'" height="'+cell+'" fill="'+(v<0?'#d9683a':'#2b7fb3')+'" fill-opacity="'+Math.min(1,Math.abs(v))+'"><title>'+(en?'Row ':'行 ')+(i+1)+(en?', column ':'，列 ')+(j+1)+(en?', value ':'，值 ')+f(v,6)+'</title></rect>';
  }));
  if(blocks)for(const [start,n] of [[0,1],[1,3],[4,5]]){
    out+='<rect x="'+(x0+start*13-.65)+'" y="'+(y0+start*13-.65)+'" width="'+(n*13-.1)+'" height="'+(n*13-.1)+'" fill="none" stroke="currentColor" stroke-opacity="0.72" stroke-width="1.2"/>';
  }
  return art(en?'Nine-by-nine matrix heatmap':'九行九列的矩阵热图',out,'0 0 135 135');
}
function geometry(pos,from=null,to=null,forces=null,en=false){
  // Orthographic xy projection; z stays in the numerical readout.
  const centroid=[0,1].map(k=>pos.reduce((a,p)=>a+p[k],0)/pos.length);
  const span=Math.max(.65,...pos.flatMap(p=>[Math.abs(p[0]-centroid[0]),Math.abs(p[1]-centroid[1])]));
  const s=54/span, xy=p=>[120+(p[0]-centroid[0])*s,74-(p[1]-centroid[1])*s];
  const pts=pos.map(xy);
  const segment=(a,b,color,width,dash='')=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>';
  function arrow(a,b,color) {
    const dx=b[0]-a[0],dy=b[1]-a[1], len=Math.hypot(dx,dy);
    if(len<.01)return '';
    const c=dx/len,sn=dy/len,mid=[b[0]-6*c,b[1]-6*sn];
    return segment(a,b,color,2.7)+'<polygon points="'+[b,[mid[0]+3*sn,mid[1]-3*c],[mid[0]-3*sn,mid[1]+3*c]].map(p=>p.join(',')).join(' ')+'" fill="'+color+'"/>';
  }
  let content=segment(pts[0],pts[1],'#84959d',1.5,'3 3')+segment(pts[0],pts[2],'#84959d',1.5,'3 3');
  if(from!==null){
    const a=pts[from],b=pts[to], dir=sub(b,a),n=norm(dir);
    if(n>0)content+=arrow(add(a,scale(dir,10/n)),sub(b,scale(dir,10/n)),'#d06c37');
  }
  for(let i=0;i<pos.length;i++)content+='<circle cx="'+pts[i][0]+'" cy="'+pts[i][1]+'" r="7.7" fill="'+(i===0?'#287c78':'#668db7')+'"/><text x="'+(pts[i][0]+11)+'" y="'+(pts[i][1]-6)+'" font-size="13">'+i+'</text>';
  if(forces)forces.forEach((v,i)=>{const [x,y]=pts[i];content+=arrow([x,y],[x+v[0]*72,y-v[1]*72],'#d06c37');});
  return art(en?'Three-atom xy projection':'三原子坐标的 xy 投影',content);
}
const harmonicExample={
  title:'旋转一条边，跟踪整组球谐分量',question:'先固定键长并转动边，再把键长从 1 调到 2。两种操作分别改变哪些读数？',
  controls:[makeControl('r','键长 r / Å',.5,2.5,.05,1),makeControl('angle','绕 (1,2,3) 旋转 / °',0,180,1,45),
    choice('degree','角阶 ℓ',['0','1','2'],'2'),choice('unit','输入',['单位方向','原始边向量'],'单位方向'),
    choice('basis','输出归一化',['component','norm','integral'],'component')],
  view(s,en){
    const tr=(zh,english)=>en?english:zh;
    // Pick a direction not parallel to the rotation axis.
    const l=+s.degree, v=scale([2,-1,3],s.r/Math.sqrt(14)), unit=s.unit==='单位方向';
    const result=harmonicRotation(v,s.angle*Math.PI/180,unit,s.basis);
    const a=result.before[l], b=result.after[l];
    return fig(tr("蓝为转前，绿为转后；横轴为实基分量序号。","Blue shows the original components; green shows the rotated components, ordered in the real basis."),bars(a,b,en))+readouts([
      [tr("坐标与单位方向","Position and unit direction"),vr(v)+' Å；'+vr(scale(v,1/s.r))],
      [tr("转动后各分量","Rotated components"),vr(b)],[tr("转前 / 转后块范数","Block norm before / after"),f(norm(a))+' / '+f(norm(b))],
      [tr("旋转检验","Rotation residual"),'‖Y(Rr) − D(R)Y(r)‖ = '+sci(result.error)]
    ])+tr("<p>e3nn 实基使用 xyz 输入。原始坐标下 ℓ 阶多项式对长度按 r<sup>ℓ</sup> 缩放；单位方向只编码角度。component、norm、integral 分别改变输出块的尺度。固定参考长度 1 Å。</p>","<p>The e3nn real basis takes xyz inputs. For raw coordinates the degree-ℓ polynomial scales as r<sup>ℓ</sup>. Unit directions encode angles. The component, norm and integral conventions set different output scales. Reference length: 1 Å.</p>");
  }
};
const cgExample={
  title:'在同一组九维坐标中查看旋转与反演',question:'转动两个极向量后，九个乘积怎样混合？点选反演，看看三维块的符号。',
  controls:[makeControl('angle','旋转角 / °',0,180,1,48),choice('op','空间操作',['旋转','反演'],'旋转'),
    choice('left','左图矩阵',['D⊗D','换基 Q'],'D⊗D'),makeControl('row','读取行',1,9,1,2),makeControl('col','读取列',1,9,1,2)],
  view(s,en){
    const tr=(zh,english)=>en?english:zh;
    const R=s.op==='反演'?[[-1,0,0],[0,-1,0],[0,0,-1]]:rotation(s.angle*Math.PI/180);
    const {uncoupled,coupled,leakage}=changeBasis(R),left=s.left==='换基 Q'?cgBasis:uncoupled;
    const u=[1,0,0],v=[0,1,0],U=applyMatrix(R,u),V=applyMatrix(R,v);
    const blocks=coupledComponents(U.flatMap(x=>V.map(y=>x*y)));
    return '<div class="re-pair">'+fig(exampleLabel(s.left,en?'en':'zh'),heat(left,false,en))+fig('Qᵀ(D⊗D)Q',heat(coupled,true,en))+'</div>'+
    readouts([[tr("第 ","Row ")+s.row+tr(" 行、第 ",", column ")+s.col+tr(" 列",""),tr("左 ","Left ")+f(left[s.row-1][s.col-1],5)+tr("　右 ","; right ")+f(coupled[s.row-1][s.col-1],5)],
      [tr("最大块外残差","Largest off-block value"),sci(leakage)],[tr("(eₓ⊗eᵧ) 变换后的 1e 块","Transformed 1e block of eₓ⊗eᵧ"),vr(blocks.slice(1,4))]])+
    tr("<p>蓝色为正、橙色为负，饱和色对应绝对值 1。Q 的行按 xx、xy、xz、yx、yy、yz、zx、zy、zz 排列；列按 0e ⊕ 1e ⊕ 2e 排列。输入同为 1o，反演使两个负号相乘。一般镜面反射下，轴向量按 det(R)R 变换。</p>","<p>Blue is positive, orange negative; full saturation denotes magnitude one. Q has rows xx, xy, xz, yx, yy, yz, zx, zy, zz and columns grouped as 0e ⊕ 1e ⊕ 2e. The two 1o inputs each reverse under inversion. An axial vector transforms by det(R)R under reflection.</p>");
  }
};
const convExample={
  title:'从发送原子到接收原子，逐项算一条边',question:'选择一条入边，先预测它在三个通道的符号，再收紧截断半径，核对实际进入求和的边。',
  controls:[makeControl('r','原子 1 的 x / Å',.8,1.65,.05,1.25),makeControl('cut','截断半径 rc / Å',.85,2.4,.05,1.65),
    choice('edge','发送 j → 接收 i',['1 → 0','2 → 0','0 → 1','2 → 1','0 → 2','1 → 2'],'1 → 0'),choice('degree','输出通道',['0e','1o','2e'],'1o')],
  view(s,en){
    const tr=(zh,english)=>en?english:zh;
    const p=referencePositions.map(x=>x.slice());p[1][0]=s.r;
    const [j,i]=s.edge.split(' → ').map(Number), e=edgeDetail(p,i,j,s.cut), c=convolution(p,s.cut),
      l=['0e','1o','2e'].indexOf(s.degree), slice=a=>a.slice(l*l,(l+1)*(l+1));
    const incoming=c.edges.filter(x=>x.i===i);
    return fig(tr("xy 投影；橙箭头表示 j → i 的消息。原子间距以三维坐标计算。","Projection onto xy. The orange arrow shows the j → i message. Distances use all three coordinates."),geometry(p,e.r<s.cut?j:null,i,null,en))+
    readouts([[tr("选中边","Selected edge"),s.edge+'；d = '+f(e.r)+' Å；'+(e.r<s.cut?tr("在邻域内","inside the cutoff"):tr("截断后为零","zero beyond cutoff"))],
      [tr("几何与球谐","Geometry and harmonics"),'r̂ᵢⱼ = '+vr(e.unit)+'；Y = '+vr(slice(e.Y))],
      [tr("径向权重与张量积","Radial weight and tensor product"),'w = '+f(e.radial[l])+'；hⱼ = '+f(elementFeatures[j],2)+'；TP = '+vr(slice(e.tp))],
      [tr("截断后的边消息","Edge message after cutoff"),'u = '+f(e.envelope)+'；m = '+vr(slice(e.message))],
      [tr("接收端归并值","Receiver aggregate"),'Σm = '+vr(slice(c.sums[i]))+tr("；输出 = ","; output = ")+vr(slice(c.aggregated[i]))],
      [tr("归一化","Normalization"),tr("有向边 ","Directed edges ")+c.edges.length+tr(" / 原子 3；平均度 "," / 3 atoms; mean degree ")+f(c.avg,3)+tr("；接收点入度 ","; receiver in-degree ")+incoming.length]])+
    tr("<details><summary>展开当前接收点的全部入边</summary><ul>","<details><summary>All incoming edges at this receiver</summary><ul>")+incoming.map(x=>'<li>'+x.j+' → '+x.i+'　'+vr(slice(x.message))+'</li>').join('')+(incoming.length?'':tr("<li>空邻域，输出为零。</li>","<li>Empty neighbourhood; the output is zero.</li>"))+'</ul></details>'+
    tr("<p>教学层取 0e ⊗ Yℓ → ℓ，h = (1, 0.8, 0.8)，wℓ(d) = (0.75, 1, −0.5)ℓ exp(−d/Å)，余弦包络 u 在截断处归零。接收端除以 √(边数/原子数)。讲义的径向网络学习每条路径的权重。</p>","<p>The example uses 0e ⊗ Yℓ → ℓ, h = (1, 0.8, 0.8), and wℓ(d) = (0.75, 1, −0.5)ℓ exp(−d/Å). The cosine envelope vanishes at the cutoff. Divide the receiver sum by √(edges/atoms). The lecture’s radial network learns the path weights.</p>");
  }
};
const activities={'02b':harmonicExample,'03a':cgExample,'06a':convExample};
const savedInputs=new Map();
export function examplePreview(id,lang,values={}) {
  const example=activities[id];
  const state=Object.fromEntries(example.controls.map(c=>[c.key,c.value]));
  return example.view({...state,...values},lang==='en');
}
export function mountExample(container,id,lang='zh'){
  const labelText=v=>exampleLabel(v,lang);
  const example=activities[id];
  if(!example)return false;
  const article=document.createElement('section');
  article.className='re-example';
  const state=savedInputs.get(id)||Object.fromEntries(example.controls.map(c=>[c.key,c.value]));
  savedInputs.set(id,state);
  article.innerHTML='<style>'+styles+'</style><h4>'+labelText(example.title)+'</h4><p>'+labelText(example.question)+'</p><div class="re-controls"></div><div class="re-output"></div>';
  const controls=article.querySelector('.re-controls'), output=article.querySelector('.re-output');
  function refresh() {
    const expanded=output.querySelector('details')?.open;
    output.innerHTML=examplePreview(id,lang,state);const details=output.querySelector('details');if(details&&expanded)details.open=true;
  }
  for(const c of example.controls) {
    const label=document.createElement('label'), caption=document.createElement('span');
    caption.textContent=labelText(c.label);
    const input=document.createElement(c.options?'select':'input');
    input.setAttribute('aria-label',labelText(c.label));
    input.dataset.field=c.key;
    if(c.options)for(const option of c.options)input.add(new Option(labelText(option),option));
    else {input.type='range';input.min=c.min;input.max=c.max;input.step=c.step;}
    input.value=state[c.key];const shown=document.createElement('output');
    if(!c.options){shown.value='　'+state[c.key];caption.append(shown);}
    input.addEventListener('input',()=>{
      state[c.key]=c.options?input.value:Number(input.value);
      shown.value='　'+input.value;
      refresh();
    });
    label.append(caption,input);controls.append(label);
  }
  refresh();container.replaceChildren(article);return true;
}

