// All lengths are in Å and all energies in eV unless a control says otherwise.
const blue = '#2563ad';
const orange = '#af5122';
const green = '#167568';
const purple = '#7a4da3';
const dark = '#253a51';
const f = (x, n = 4) => Math.abs(x) < 0.5 * 10 ** -n ? '0' : Number(x.toFixed(n)).toString();
const vec = (v, n = 3) => '(' + v.map(x => f(x, n)).join(', ') + ')';
const range = (key, label, min, max, step, value) => ({key, label, min, max, step, value});
const select = (key, label, options, value = options[0]) => ({key, label, options, value});
const result = (metrics, explanation, svg) => ({metrics, explanation, svg});
const question = (prompt, options, answer, feedback) => ({prompt, options, answer, feedback});
const citation = (book, cell, section) => ({book, cell, section});
const angle = deg => deg * Math.PI / 180;
function label(x,y,s,anchor='start',color=dark,size=12) {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${s}</text>`;
}
function line(x,y,u,v,color=dark,width=2,dashed=false) {
  return `<line x1="${f(x)}" y1="${f(y)}" x2="${f(u)}" y2="${f(v)}" stroke="${color}" stroke-width="${width}"${dashed?' stroke-dasharray="5 5"':''}/>`;
}
function dot(x,y,color,r=5) {
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${color}"/>`;
}
function frame(title, body, h=204) {
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}" viewBox="0 0 440 ${h}" style="display:block;width:100%;max-width:46rem;background:#f8fafc;border-radius:8px"><title>${title}</title>${body}</svg>`;
}
// Series have the form [colour, function, name]. Axes include scale and units.
function plot(title, xr, yr, series, points, xlabel, ylabel) {
  const [lo,hi]=xr, [low,high]=yr;
  const X=x=>46+360*(x-lo)/(hi-lo), Y=y=>155-112*(y-low)/(high-low);
  let body=label(7,18,ylabel)+label(409,186,xlabel,'end');
  for(let i=0;i<3;i++) {
    const a=lo+(hi-lo)*i/2,b=low+(high-low)*i/2;
    body+=line(X(a),40,X(a),155,'#d7e0e8',1)+label(X(a),171,f(a,2),'middle');
    body+=line(46,Y(b),406,Y(b),'#d7e0e8',1)+label(40,Y(b)+4,f(b,2),'end');
  }
  for(const [idx,[color,fn,name]] of series.entries()) {
    let d='',inRange=false;
    for(let i=0;i<=180;i++) {
      const x=lo+(hi-lo)*i/180,y=fn(x),valid=Number.isFinite(y)&&y>=low&&y<=high;
      if(valid) d+=(inRange?'L':'M')+`${f(X(x),2)} ${f(Y(y),2)} `;
      inRange=valid;
    }
    body+=`<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5"/>`+line(105+100*idx,16,119+100*idx,16,color,2.5)+label(123+100*idx,20,name,'start',color);
  }
  for(const [x,y,color] of points) if(x>=lo&&x<=hi&&y>=low&&y<=high) body+=dot(X(x),Y(y),color);
  return frame(title,body,193);
}
function arrows(title, entries, legend) {
  const scale=63/Math.max(1,...entries.flatMap(({v})=>v.slice(0,2).map(Math.abs)));
  let body=line(38,102,224,102,'#9aaabc',1)+line(131,181,131,25,'#9aaabc',1)+label(223,117,'x')+label(138,33,'y');
  entries.forEach(({v,color,name},i)=>{
    const x=131+v[0]*scale,y=102-v[1]*scale, dx=x-131,dy=y-102, n=Math.hypot(dx,dy);
    body+=line(131,102,x,y,color,2.8);
    if(n>1) {
      const u=dx/n,w=dy/n;
      body+=`<polygon points="${x},${y} ${x-9*u+4*w},${y-9*w-4*u} ${x-9*u-4*w},${y-9*w+4*u}" fill="${color}"/>`;
    }
    body+=line(244,55+28*i,258,55+28*i,color,3)+label(263,59+28*i,name);
  });
  return frame(title,body+label(16,195,legend),205);
}
const atoms=[[0,0,0],[1,2,0],[-1,0,2]];
function coordTable(coords,selectedRow,selectedCol,title) {
  let body=label(16,22,title);
  ['x','y','z'].forEach((s,j)=>{body+=label(145+j*86,48,s,'middle');});
  coords.forEach((v,i)=>{
    body+=label(20,81+i*39,'原子 '+(i+1));
    v.forEach((x,j)=>{
      const active=i===selectedRow&&(j===selectedCol||selectedCol===-1);
      body+=`<rect x="${107+j*86}" y="${61+i*39}" width="75" height="30" rx="5" fill="${active?'#cee4f9':'#e8eef2'}"/>`+label(145+j*86,81+i*39,f(x),'middle');
    });
  });
  return frame(title,body,186);
}
const activities = {};
const morse = r => (1-Math.exp(-2*(r-1)))**2-1;
const morseForce = r => {
  const q=Math.exp(-2*(r-1));
  return -4*q*(1-q);
};
activities.slope={
  prompt:'把探针放在势阱两侧，再改变位移 δ，比较切线预测与真正的能量变化。',
  controls:[range('r','键长 r / Å',.65,1.9,.05,1.2),range('delta','试探位移 δ / Å',-.15,.15,.01,.1)],
  run({r,delta}){
    r=Number(r);delta=Number(delta);
    const e=morse(r),d=-morseForce(r),exact=morse(r+delta)-e;
    return result([['势能 / eV',f(e)],['切线斜率 / eV·Å⁻¹',f(d)],['局部线性预测 ΔE / eV',f(d*delta)],['实际 ΔE / eV',f(exact)]],
      `切线通过 (r,E)。这里 F = −dE/dr = ${f(-d)} eV/Å；位移缩小时一阶近似的绝对误差通常也缩小。`,
      plot('Morse 势、切线与第二采样点',[.5,2.1],[-1.1,2],[[blue,morse,'势能'],[orange,x=>e+d*(x-r),'切线']],[[r,e,orange],[r+delta,morse(r+delta),green]],'r / Å','E / eV'));
  }
};
// Ellipses are exact level sets of E=x²+2y². Same length scale for x and y.
function surface(x,y,theta,step){
  const X=v=>190+52*v,Y=v=>116-52*v,ux=Math.cos(theta),uy=Math.sin(theta);
  let body=label(12,19,'E = x² + 2y² · 等能线 / eV');
  for(const E of [.25,1,2.25,4]) body+=`<ellipse cx="190" cy="116" rx="${52*Math.sqrt(E)}" ry="${52*Math.sqrt(E/2)}" fill="none" stroke="#aebfca"/>`+label(X(Math.sqrt(E))+1,113,f(E),'start',dark,10);
  body+=line(55,116,323,116,'#8a9aa9',1)+line(190,192,190,28,'#8a9aa9',1)+label(325,124,'x/Å')+label(197,34,'y/Å');
  const ex=x+step*ux,ey=y+step*uy;
  body+=line(X(x),Y(y),X(ex),Y(ey),orange,3)+dot(X(x),Y(y),blue,5)+dot(X(ex),Y(ey),orange,4)+label(330,65,'蓝点 起点','start',blue)+label(330,87,'橙点 终点','start',orange);
  // A fixed scale compass keeps the chosen direction distinguishable for tiny physical h.
  const tx=367+23*ux,ty=146-23*uy;
  body+=line(367,146,tx,ty,orange,2)+line(tx,ty,tx-7*ux-3*uy,ty+7*uy-3*ux,orange,2)+line(tx,ty,tx-7*ux+3*uy,ty+7*uy+3*ux,orange,2)+label(331,184,'方向（定长）','start',dark,11);
  return frame('二维能量面等高线与试探位移',body);
}
activities.gradient={
  prompt:'把位移方向旋到等高线的切向，比较一次方向导数与有限位移的能量差。',
  controls:[range('x','起点 x / Å',-1,1,.25,1),range('y','起点 y / Å',-1,1,.25,.5),range('theta','移动方向 / °',-180,180,5,45),range('h','位移长度 / Å',.05,.5,.05,.2)],
  run({x,y,theta,h}){
    x=Number(x);y=Number(y);h=Number(h);const t=angle(theta),dx=h*Math.cos(t),dy=h*Math.sin(t),d=2*x*dx+4*y*dy;
    return result([['∇E / eV·Å⁻¹',vec([2*x,4*y])],['方向导数 / eV·Å⁻¹',f(d/h)],['∇E·ΔR / eV',f(d)],['实际 ΔE / eV',f(d+dx*dx+2*dy*dy)]],
      '每条椭圆是一条等能线。梯度垂直于它；即使在起点切向行进导致一阶变化为零，沿直线走有限一步仍有二次项。',
      surface(x,y,t,h));
  }
};
activities.finite={
  prompt:'减小步长 h，观察中心差分误差何时停止下降。试着给势能加一个大常数，再重复实验。',
  controls:[range('r','求导点 r / Å',.75,1.75,.05,1.2),range('exponent','步长指数 log₁₀(h/Å)',-15,-1,1,-3),select('shift','参考能量平移 / eV',['0','10000'])],
  run({r,exponent,shift}){
    r=Number(r);const E=x=>morse(x)+Number(shift),force=morseForce(r);
    const fd=k=>{const h=10**k;return -(E(r+h)-E(r-h))/(2*h);};
    const err=k=>Math.abs(fd(k)-force),errLog=k=>Math.log10(Math.max(1e-16,err(k)));
    return result([['h / Å',(10**exponent).toExponential(0)],['解析力 / eV·Å⁻¹',f(force,8)],['差分力 / eV·Å⁻¹',f(fd(exponent),8)],['绝对误差 / eV·Å⁻¹',err(exponent).toExponential(3)]],
      '曲线左端的相减可能丢失有效位。纵轴为 log₁₀ 绝对误差，零误差点仅在绘图时置于 −16；表中保留实际值。',
      plot('差分步长与误差',[-15,-1],[-16,2],[[purple,errLog,'误差']],[[Number(exponent),errLog(exponent),orange]],'log₁₀(h/Å)','log₁₀ 误差'));
  }
};
activities.cell={
  prompt:'在一维周期方向移动 j，选择整数平移 n，比较原胞记录和邻居镜像。图示用固定直角晶胞的 x 截面。',
  controls:[range('xj','j 的分数坐标',0,1,.05,.9),range('n','镜像平移 n',-1,1,1,-1),range('L','晶胞长度 L / Å',2,5,.5,3)],
  run({xj,n,L}){
    const xi=.1,dx=(Number(xj)+Number(n)-xi)*L;
    const X=x=>28+124*(x+1);
    let b=label(15,24,'重复晶胞 · 蓝为中心 i，橙为所选 j 镜像');
    for(let k=-1;k<2;k++) {
      b+=`<rect x="${X(k)}" y="54" width="124" height="52" fill="${k===0?'#e4eff7':'#edf0f3'}" stroke="#8797a4"/>`+label(X(k)+62,135,'胞 '+k,'middle')+dot(X(Number(xj)+k),80,k==n?orange:'#acbbc5',6);
    }
    b+=line(X(xi),98,X(Number(xj)+Number(n)),98,green)+dot(X(xi),80,blue)+label(16,170,'绿色线段给出选中镜像和中心之间的距离。');
    return result([['中心 xᵢ / Å',f(xi*L)],['镜像 xⱼ+nL / Å',f((Number(xj)+Number(n))*L)],['有向位移 / Å',f(dx)],['距离 / Å',f(Math.abs(dx))]],'笛卡尔坐标等于分数坐标乘晶格长度；三维时由晶格矩阵的列组合得到。判断邻居要比较镜像距离与截断半径。',frame('周期晶胞与邻居镜像',b,185));
  }
};
activities.pes={
  prompt:'固定一个电子态，改变键长 r 和夹角 θ。切换电子态或能量零点，查看同一几何对应的能量。',
  controls:[range('r','键长 r / Å',.6,1.8,.05,1.15),range('theta','夹角 θ / °',60,160,5,105),select('state','教学电子面',['A','B']),select('offset','参考平移 / eV',['0','5'])],
  run({r,theta,state,offset}){
    r=Number(r);const r0=state==='A'?1:1.3,theta0=state==='A'?105:125,base=state==='A'?0:.4;
    const a=angle(theta)-angle(theta0),E=x=>2*(x-r0)**2+.5*a*a+base+Number(offset),F=-4*(r-r0);
    return result([['参考键长 / Å',f(r0)],['弯曲能项 / eV',f(.5*a*a)],['总能量 / eV',f(E(r))],['键长广义力 / eV·Å⁻¹',f(F)]],
      '这是两个解析教学曲面。当前曲线沿 r 扫描，θ 与电子面标签固定；导数 −∂E/∂r 是该广义坐标上的力。角度项用弧度计算。',
      plot('固定电子面和夹角的键长切片',[.6,1.8],[Number(offset),Number(offset)+2.5],[[blue,E,'径向切片']],[[r,E(r),orange]],'r / Å','E / eV'));
  }
};
activities.stability={
  prompt:'将探针放在驻点 x=0，再改变曲率或略微扰动位置，判断力把构型拉回还是推开。',
  controls:[range('x','局域位移 x / Å',-.9,.9,.05,.25),range('k','曲率 k / eV·Å⁻²',-3,3,.5,2),select('offset','能量平移 / eV',['0','5'])],
  run({x,k,offset}){
    x=Number(x);k=Number(k);const c=Number(offset),E=t=>.5*k*t*t+c,F=-k*x;
    return result([['能量 / eV',f(E(x))],['力 / eV·Å⁻¹',f(F)],['x=0 处曲率 / eV·Å⁻²',f(k)],['驻点性质',k===0?'此模型平坦':k>0?'稳定极小':'不稳定极大']],
      '二次近似只用于平衡点附近。在一般势面上，某方向的二阶导数为零时需要检查更高阶项。',
      plot('驻点的局部稳定性',[-1,1],[c-1.6,c+1.6],[[blue,E,'势能']],[[x,E(x),orange]],'x / Å','E / eV'));
  }
};
activities.units={
  prompt:'拖动位移，先在纸上计算弹性能。切换输入单位，观察同一物理长度的两个读数。',
  controls:[range('x','位移（Å）',0,2,.1,1),select('unit','输入显示单位',['Å','nm'])],
  run({x,unit}){
    const dx=Number(x),energy=dx*dx, nm=unit==='nm';
    const local=nm?dx/10:dx, k=nm?200:2;
    return result([['同一位移',f(local)+' '+unit],['劲度 k',k+' eV/'+unit+'²'],['势能 U',f(energy)+' eV']],
      `换算后 U = ½ × ${k} × ${f(local)}² = ${f(energy)} eV。长度用 nm 时，k 的数值也随平方因子变化。`,
      plot('弹性能随位移变化',[0,nm ? 0.2 : 2],[0,4],[[blue,t=>.5*k*t*t,'弹性能']],[[local,energy,orange]],'位移 / '+unit,'U / eV'));
  }
};
activities.shape={
  prompt:'先选择一个原子，再选择坐标轴。对照高亮格判断一次索引取出一个数还是一整行。',
  controls:[range('i','原子编号',1,3,1,2),select('axis','读取范围',['整行','x','y','z'])],
  run({i,axis}){
    const row=i-1,col=['x','y','z'].indexOf(axis),v=atoms[row];
    return result([['坐标表形状','(3, 3)'],['所选形状',col<0?'(3,)':'()'],['读数',col<0?vec(v)+' Å':f(v[col])+' Å']],
      col<0?'固定原子指标 i 后仍可以沿 x、y、z 取三个分量。':'两个指标均已固定，得到带长度单位的一个坐标分量。',coordTable(atoms,row,col,'三原子的笛卡尔坐标 / Å'));
  }
};
activities.distance={
  prompt:'选一对原子，移动第 2 个原子。把三个坐标差分别平方，再相加、开根。',
  controls:[range('i','起点 i',1,3,1,1),range('j','终点 j',1,3,1,2),range('dx','原子 2 的 x 坐标 / Å',-2,3,.25,1)],
  run({i,j,dx}){
    const coords=[atoms[0],[Number(dx),2,0],atoms[2]],diff=coords[j-1].map((v,k)=>v-coords[i-1][k]),sq=diff.map(x=>x*x),s=sq.reduce((a,b)=>a+b,0);
    return result([['Rⱼ − Rᵢ / Å',vec(diff)],['三个平方项 / Å²',vec(sq)],['d² / Å²',f(s)],['d / Å',f(Math.sqrt(s))]],
      i===j?'起点和终点是同一个原子，各项均为零。':`求和只跨空间轴。d² = ${sq.map(x=>f(x)).join(' + ')} = ${f(s)} Å²。`,coordTable(coords,j-1,-1,'高亮终点行；先减后平方'));
  }
};
activities.dot={
  prompt:'固定一根单位键沿 x 轴，让另一根键转动。先预测夹角越过 90° 时点积和叉积的符号。',
  controls:[range('theta','夹角 / °',-180,180,5,60),range('length','第二条键长 / Å',.5,2,.25,1)],
  run({theta,length}){
    const v=[length*Math.cos(angle(theta)),length*Math.sin(angle(theta))];
    return result([['a·b / Å²',f(v[0])],['(a×b)z / Å²',f(v[1])],['沿 a 的有向投影 / Å',f(v[0])]],
      '点积读取沿第一条键的投影；叉积的 z 分量读取两条键张成平行四边形的有向面积。',
      arrows('两根键的平面投影',[{v:[1,0],name:'a = (1, 0) Å',color:blue},{v,name:'b = '+vec(v)+' Å',color:orange}],'从 +z 朝原点俯视；逆时针角度为正。'));
  }
};
activities.transform={
  prompt:'把旋转 R 和沿 y 轴镜像的操作 S 先后施加给向量。交换顺序，并比较极向量与轴向量。',
  controls:[range('theta','旋转 R / °',0,180,15,90),select('op','操作顺序',['只旋转 R','先 R 再 S','先 S 再 R'])],
  run({theta,op}){
    const c=Math.cos(angle(theta)),s=Math.sin(angle(theta));
    const raw=op==='只旋转 R'?[c,-s,s,c]:op==='先 R 再 S'?[-c,s,s,c]:[-c,-s,-s,c];
    const [a,b,d,e]=raw,v=[a+b,d+e],det=a*e-b*d;
    return result([['平面矩阵（逐行）',vec([a,b])+'；'+vec([d,e])],['det Q',f(det)],['Q(1,1,0)',vec([...v,0])],['轴向量 Q作用于 +z',vec([0,0,det])]],
      '镜像 S 改变 x 的符号，旋转和镜像都保长。极向量按 Q 变换，由两根极向量叉积得到的轴向量按 det(Q)Q 变换。',
      arrows('变换前后的极向量',[{v:[1,1],name:'初始 (1,1)',color:blue},{v,name:'变换后 '+vec(v),color:orange}],'z 分量垂直于图面，轴向量的有向值见数值表。'));
  }
};
activities.basis={
  prompt:'在同一张实验室坐标图上，选择转动物体或转动基底。读出相对当前基底的两个坐标。',
  controls:[range('theta','角度 / °',-180,180,15,90),select('mode','转动对象',['基底','物体'])],
  run({theta,mode}){
    const c=Math.cos(angle(theta)),s=Math.sin(angle(theta)),basis=mode==='基底';
    const v=basis?[2,1]:[2*c-s,2*s+c],comp=basis?[2*c+s,-2*s+c]:v;
    return result([['实验室中的 v',vec(v)],['当前基下 v 的坐标',vec(comp)],['长度',f(Math.sqrt(5))]],
      basis?'基的列排成正交矩阵 B。新坐标用 Bᵀv 计算，物体在实验室中静止。':'实验室的基固定。物体的坐标由主动旋转矩阵 R 左乘得到。',
      arrows('对象和基向量',[{v,name:'物体 v',color:blue},{v:basis?[c,s]:[1,0],name:'当前基 e₁',color:orange},{v:basis?[-s,c]:[0,1],name:'当前基 e₂',color:green}],'每支基向量长度为 1，三支箭头共用同一比例尺。'));
  }
};

// Lesson content is independent from the simulator: each paper calculation
// can be completed before revealing a simulated readout.
export const lessons = [
  {
    id:'1.1',title:'先写单位，再写函数',goal:'把一个物理量的数值和单位同时代入公式，并用量纲检查结果。',
    intro:'把同一根键的伸长量交给两位同学，一位以 Å 记录，另一位以 nm 记录。若两人使用相同的数值劲度，算出的能量会相差一百倍。怎样让不同记法给出同一个预测？',
    derivation:['先指定研究对象与自变量。设 x 是相对平衡位置的有向位移，单位 Å。函数 U 把每个允许的 x 映射为一个势能值，单位 eV。一个函数需要输入范围、单位和计算规则。','若局域模型为 U(x)=kx²/2，则 [k]=[能量]/[长度]²。把 x 变为 2x，能量变为 4U。这个比例检验可以先于具体数值。','用 x₀ 作为长度标尺，s=x/x₀ 无量纲。U=(kx₀²/2)s²。指数、对数和三角函数的自变量都应无量纲，例如 Morse 式中的 a(r−rₑ)。','1 nm=10 Å。若 x 的长度数值缩小 10 倍，则 k 用 eV/nm² 表示时增大 100 倍，U 的物理值相同。'],
    worked:['设 k=2 eV/Å²，伸长 0.5 Å。平方得到 0.25 Å²，乘劲度并除以二，得到 0.25 eV。','用 nm 重算。x=0.05 nm，k=200 eV/nm²，½×200×0.05²=0.25 eV。','若 U 统一加上 1 eV，能量差 U(0.5)−U(0) 仍为 0.25 eV。势能差比绝对数值更便于比较不同参考零点。'],
    terms:['量纲 dimension','单位 unit','无量纲 dimensionless','函数 function','电子伏特 eV','Å 埃'],
    quiz:question('同一物理位移由 0.8 Å 写成 0.08 nm，劲度 3 eV/Å² 应写成多少 eV/nm²？',['0.03','30','300'],2,['将 0.08² 乘 0.03，得到的 kx² 仅为原来 3×0.8² 的万分之一。换单位前后应得到相同能量。','长度换算因子需要平方。','正确。3×10²=300，势能保持相同数值。']),
    activity:activities.units
  },
  {
    id:'1.2',title:'一份构型有几个轴',goal:'区分物理量的变换类型与数组存储形状，标注原子轴和空间轴。',
    intro:'读一份三原子文件时，可能看到一个 3×3 数表。这个方阵与把分子旋转 90° 的 3×3 矩阵具有相同大小。只有给每条轴命名，才知道乘法、索引和求和各代表什么。',
    derivation:['标量描述一个量，例如能量；一个三维极向量在正交坐标系中由三个分量表示，例如一支力。存储为三项的列表也可能只是三个标量测量。物理类型由坐标变换规律定义。','规定第 i 行存第 i 个原子，列 α 存 x、y、z。N 个原子的坐标 R 形状为 (N,3)，元素编号 Z 形状为 (N,)，总能量 E 是单个标量。','一次选行 Rᵢ 取得一支向量；再选列 Rᵢα 得到带长度单位的一个数。力表 F 也可以是 (N,3)，单位变为 eV/Å。','给 B 个相同原子数的构型添加新的批轴，坐标形状变为 (B,N,3)。批量化没有增加物理空间的维数。'],
    worked:['取 O=(0,0,0)、H₁=(1,2,0)、H₂=(−1,0,2) Å，按这个顺序写三行。点击第 2 行，得到 H₁ 的三个坐标。','在同一行选 y 轴，得到 2 Å。把整个表转置后，y 的数据组成一行；仍需在该行取 H₁ 的那一列。','把这一构型复制 4 次再堆叠，得到 (4,3,3)，共有 36 个坐标数值；每个原子仍有三个空间分量。'],
    terms:['标量 scalar','极向量 polar vector','形状 shape','坐标轴 Cartesian axis','批轴 batch axis'],
    quiz:question('7 个水分子的构型分别有 3 个原子，每帧存全部原子力，数组 (7,3,3) 中第一个轴表示什么？',['笛卡尔方向','构型编号','第一个原子的大小'],1,['坐标方向由最后一个轴选择。','正确。第一个轴选择样本，第二个轴选择原子，第三个轴选择方向。','轴只标记怎样选择数据，力的大小要由三个分量求范数。']),
    activity:activities.shape
  },
  {
    id:'1.3',title:'自由指标与求和指标',goal:'把指标式展开为三项手算，并判断输出还保留哪些指标。',
    intro:'化学图的一条边可以由许多测量量描述。读到 dᵢⱼ²=Σα(Rⱼα−Rᵢα)² 时，先圈出保留下来的两个下标，再用三个坐标差得到一个数。',
    derivation:['规定 α∈{x,y,z}，i、j 为原子编号。位移的第 α 个分量是 ΔRᵢⱼα=Rⱼα−Rᵢα。向量总是先由两个位置相减得到。','将位移与自身点乘，dᵢⱼ²=Σα ΔRᵢⱼα ΔRᵢⱼα。α 在求和内部逐个取值，因此可更名为 β，不改变结果。','i、j 是自由指标。若同时保留它们的全部取值，得到 (N,N) 的距离平方表；指定一对 i、j 后只剩一个数。','交换两原子，位移反向但平方不变。同一平移加到所有 R 上时，坐标差中的平移恰好抵消。'],
    worked:['设 Rᵢ=(1,2,0)、Rⱼ=(−1,0,2) Å，三项坐标差是 (−2,−2,2) Å。','三项平方为 (4,4,4) Å²，加和为 12 Å²。开方得 2√3 ≈ 3.464 Å。','若先把三个坐标差相加再平方，只会得到 (−2)²=4 Å²。展开括号会多出交叉项，因此两种运算表示不同的几何量。'],
    terms:['自由指标 free index','求和指标 dummy index','缩并 contraction','相对位移 displacement','范数 norm'],
    quiz:question('对每个原子 i 求 sᵢ=Σα Fᵢα²，输出的形状和单位是什么？',['(N,)，(eV/Å)²','(3,)，eV/Å','标量，eV²'],0,['正确。α 已被求和，自由指标 i 和力的平方单位保留。','空间轴已经消去；若再开方才恢复力的单位。','i 没有被求和，长度单位也没有消失。']),
    activity:activities.distance,sources:[citation('05a','03c0e590','平移不变性与相对坐标')]
  },
  {
    id:'2.1',title:'用点积读长度，用叉积读取向',goal:'从长度和夹角解释投影、点积、叉积及其单位。',
    intro:'相邻两条键在同一张图里可能很长，但垂直时点积仍为零。叉积读到另一个几何量：两键张成的有向面积。它们是后面理解角向描述符和宇称的两个基本操作。',
    derivation:['先选右手正交基，v=(vₓ,v_y,v_z)。长度 ‖v‖=√(v·v)，非零向量的单位方向 v̂=v/‖v‖。零向量无唯一单位方向。','将 v 投影到单位方向 â，所得有向长度为 â·v=‖v‖cos θ。两边乘 ‖a‖ 得到 a·v=Σα aαvα。','右手约定给出 (a×v)z=aₓv_y−a_yvₓ。在 xy 平面内，它等于 ‖a‖‖v‖sin θ，单位为长度平方。','点积交换次序后相同。叉积交换次序后变号。两种读数都可由平面两条箭头检验。'],
    worked:['取 a=(2,0,0)、v=(1,√3,0) Å。它们的长度都为 2 Å，夹角 60°。','v 在 â 上的投影为 1 Å，点积为 2 Å²，叉积为 (0,0,2√3) Å²。','把 v 的 y 分量改为 −√3 后夹角大小保持，点积仍为 2，但叉积改指 −z。'],
    terms:['基 basis','点积 dot product','叉积 cross product','投影 projection','右手系 right-handed frame'],
    quiz:question('a=(2,0,0)、b=(0,−3,0) Å。哪个读数正确？',['a·b=−6，a×b=0','a·b=0，(a×b)z=−6 Å²','a·b=0，(a×b)z=+6 Å'],1,['相互垂直的向量点积为零。','正确。按右手约定 2×(−3)=−6，叉积带面积单位。','检查方向和长度相乘后的单位。']),
    activity:activities.dot,sources:[citation('03a','e5250152','两向量的点积、叉积与对称无迹外积')]
  },
  {
    id:'2.2',title:'矩阵怎样转动或反射一个对象',goal:'按从右到左的次序复合变换，用正交性与行列式判定几何性质。',
    intro:'给同一个构型连续做两步操作，先镜像后旋转是否得到相同位置？把操作写成矩阵，可以在预测能量和力如何变化之前先验算几何。',
    derivation:['用列向量表示坐标。矩阵 Q 的第 j 列是第 j 个单位基向量经操作后的坐标。对任意 v 计算 Qv，即按 v 的坐标对这些列加权求和。','设先做 A 后做 B，合成结果为 BAv。恢复原状按相反次序应用逆矩阵，即 (BA)⁻¹=A⁻¹B⁻¹。','QᵀQ=I 表示列向量彼此正交且单位长度。于是 (Qu)·(Qv)=u·v，Q⁻¹=Qᵀ。','三维正交矩阵的行列式为 ±1。绕轴旋转保留手性，det=+1；关于平面的反射 det=−1。二维操作嵌入三维时取 z 分量不变。'],
    worked:['在 xy 平面，令 v=(1,1)，R 是逆时针 90°，S 把 x 翻号。','先 R 得 (−1,1)，再 S 得 (1,1)；先 S 得 (−1,1)，再 R 得 (−1,−1)。','两次结果不同，长度都保持 √2。两支原来叉积为 +z 的极向量共同经历一次这样的镜像时，其叉积会指向 −z。'],
    terms:['旋转矩阵 rotation matrix','复合 composition','逆 inverse','正交 orthogonal','行列式 determinant'],
    quiz:question('先做 A 再做 B，列向量约定下应如何恢复原向量？',['再乘 BA','先施 B⁻¹，再施 A⁻¹','先施 A⁻¹，再施 B⁻¹'],1,['重复原操作通常不能撤销。','正确。A⁻¹B⁻¹BAv=v，每一步撤销最近一次操作。','按原次序撤销仅在特定可交换情况下成立。']),
    activity:activities.transform,sources:[citation('01a','ce2a7fdd','欧几里得群及其子群'),citation('01b','12aa98e5','宇称与反演')]
  },
  {
    id:'2.3',title:'换基、子空间与特征方向',goal:'区分物体的主动旋转与坐标的被动换基，找到一个矩阵保留的方向。',
    intro:'实验室中一支静止的键不随你旋转尺子而动，但它的两个坐标读数会变。这种“对象相同、分量改变”的情形，也是理解不同软件球谐基约定的起点。',
    derivation:['线性子空间对相加与数乘封闭。一个非零向量的所有数倍组成一条通过原点的直线，是二维空间中的一维子空间。','若 B 的列是新基在旧基下的坐标，同一物体满足 v=Bc。新分量 c=B⁻¹v，正交基下 c=Bᵀv。','映射 A 在新基中的矩阵是 B⁻¹AB。在换基前后施加的是同一个几何操作。若只转动物体而固定坐标轴，则新坐标为 Rv。','若 Au=λu，直线 span(u) 在 A 作用下保持，u 为特征向量，λ 为伸缩倍率。二维 90° 旋转没有实特征方向，但三维绕 z 轴旋转有保留的 z 方向。'],
    worked:['设 v=(2,1)，将坐标轴逆时针转 90°。新基 e₁′=(0,1)、e₂′=(−1,0)。','取两个点积得到 c=(1,−2)。重建 1·(0,1)−2·(−1,0)=(2,1)，物体没有移动。','若固定主轴，给物体做同一主动旋转，结果为 (−1,2)。另取 A=diag(2,1)，e₁ 与 e₂ 分别有特征值 2、1。'],
    terms:['主动旋转 active rotation','被动换基 passive change of basis','子空间 subspace','特征向量 eigenvector','特征值 eigenvalue'],
    quiz:question('v=(1,0) 静止，坐标轴逆时针转 90°。新基下的坐标是多少？',['(0,1)','(1,0)','(0,−1)'],2,['这是保持旧基并旋转物体得到的结果。','物体静止仍可能改变其分量。','正确。新 e₂′ 指向旧 −x，用 −1 倍 e₂′ 恢复旧 +x。']),
    activity:activities.basis,sources:[citation('01b','b4507785','换基与块对角形式')]
  },
  {
    id:'3.1',title:'切线、曲率与局部线性化',goal:'从两个能量读数估算斜率，判断一级近似在哪个范围可靠。',
    intro:'给一个平衡附近的键长加上 0.01 Å，能量会改变多少？要回答它，可以先只看能量曲线在当前点的局部斜率，再检查曲率带来的偏差。',
    derivation:['割线斜率是 [E(r+h)−E(r)]/h，单位 eV/Å。当 h→0 且极限存在时，得到导数 E′(r)。','用切线替代小邻域曲线，E(r+h)≈E(r)+hE′(r)。这是在已知点沿一小步做的预测。','若在邻域内足够光滑，二阶项是 h²E″(r)/2，E″ 的单位为 eV/Å²。稳定位形附近曲率决定微小伸缩的刚度。','对只依赖键长的势，径向力 Fᵣ=−E′(r)。定义 r 从原子 1 指向原子 2 增大，原子 2 沿键轴受力，原子 1 受相反方向的力。'],
    worked:['考虑 U=(r−1)² eV（r 用 Å，系数 1 eV/Å²）。在 r=1.2 处，U=0.04 eV、U′=0.4 eV/Å。','沿键方向增加 0.1 Å，线性预测增加 0.04 eV。精确增量为 0.3²−0.2²=0.05 eV。','两者之差 0.01 eV 正好等于 ½×2×0.1²。把步长减半，二阶项变为原来的四分之一。'],
    terms:['割线 secant','切线 tangent','导数 derivative','二阶导数 second derivative','径向力 radial force'],
    quiz:question('已知 E′(r)=−0.8 eV/Å。让 r 增大 0.02 Å，线性近似下 ΔE 和 Fᵣ 是多少？',['−0.016 eV，+0.8 eV/Å','+0.016 eV，−0.8 eV/Å','−0.8 eV，−0.016 eV/Å'],0,['正确。能量增量用 hE′，径向力取负导数。','请分别检查切线方向和负梯度符号。','斜率乘步长才得到能量单位。']),activity:activities.slope
  },
  {
    id:'3.2',title:'从等高线读梯度和雅可比矩阵',goal:'给定移动方向，能从梯度求方向导数并预测能量变化。',
    intro:'等高线表示不同构型具有相同能量。在一点沿 x 方向挪动、沿圆弧挪动或者沿最陡方向挪动，读数可以完全不同。如何用一组数同时表达这些变化？',
    derivation:['把另一坐标固定，分别求 ∂E/∂x、∂E/∂y。这两个偏导组成列向量 ∇E。含 N 个原子时相应有 3N 个笛卡尔分量。','单位方向 u 上的方向导数是 ∇E·u。因此在一阶下沿等高线切向的变化率为零，而梯度指向能量增加最快的方向。','有限位移 ΔR 的一阶变化是 ΔE≈∇E·ΔR。方向导数按单位长度计，能量增量还要乘位移大小。','一般向量输出 f=(f₁,…,fₘ)，把每个偏导排列为 Jₐᵦ=∂fₐ/∂xᵦ，形状为 (m,n)。于是 Δf≈JΔx。标量输出时 J 的一行与梯度转置对应。'],
    worked:['E=x²+2y²，系数分别为 1 与 2 eV/Å²。取 (x,y)=(1,0.5) Å，梯度为 (2,2) eV/Å。','若 ΔR=(0.1,−0.1) Å，一阶变化为 2×0.1−2×0.1=0。真实能量从 1.50 到 1.53 eV，差值来自二次项。','若 f=(x²+2y²,x−y)，在同一点雅可比逐行为 (2,2) 与 (1,−1)。乘同一位移得到 (0,0.2)，两个输出各按自己的单位解释。'],
    terms:['偏导 partial derivative','梯度 gradient','方向导数 directional derivative','雅可比 Jacobian','等高线 contour'],
    quiz:question('E 的梯度为 (3,4) eV/Å，沿单位方向 (−4/5,3/5) 移动。起点的方向导数是？',['5 eV/Å','0 eV/Å','−1 eV/Å'],1,['5 是梯度范数，只在最陡上升方向取得。','正确。−12/5+12/5=0，该方向是等高线的切向。','应把对应坐标相乘后相加。']),activity:activities.gradient
  },
  {
    id:'3.3',title:'用有限差分核对链式法则',goal:'写出复合势的解析力，用多种步长判断数值差异。',
    intro:'能量模型可以输出很多有效数字，但只要对坐标求导时漏掉一个比例因子，力的量纲和大小都会出错。可以让同一个函数在两边各算一次，独立检查链式求导。',
    derivation:['设 q=exp[−a(r−rₑ)]，E=D(1−q)²−D。按中间量求导得到 dq/dr=−aq、dE/dq=−2D(1−q)，因此 Fᵣ=−2Daq(1−q)。','中心差分 Fₕ=−[E(r+h)−E(r−h)]/(2h)。分子按能量计，除以长度后得到 eV/Å。','泰勒展开两侧能量，偶次项相消。若有连续三阶导数，截断误差随 h² 缩小。若能量含很大的参考常数或 h 很小，浮点相减的有效数字减少。','比较解析值与差分值时同时考虑 ε_abs+ε_rel·max(|Fₕ|,|F|)。在平衡位置 F≈0，只用相对误差会把微小绝对偏差夸大。'],
    worked:['取可手算势 E(r)=r³，r 以 Å 计，系数为 1 eV/Å³。在 r=1 处解析力为 −3 eV/Å。','用 h=0.1 作差分，−(1.1³−0.9³)/0.2=−3.01。改用 h=0.05 得 −3.0025，误差恰好变为四分之一。','给 E 加常数 C 后解析导数相同。在计算机中若两次能量先舍入再相减，Fₕ 的实际精度仍可能变化。'],
    terms:['链式法则 chain rule','中心差分 central difference','截断误差 truncation error','浮点舍入 round-off','容差 tolerance'],
    quiz:question('一个光滑函数的中心差分处在截断误差主导区，把 h 从 0.02 减为 0.01，误差大约怎样变？',['不变','约变为二分之一','约变为四分之一'],2,['在截断误差主导区，步长会直接控制误差。','中心差分在这里是二阶精度。','正确。主导误差与 h² 成比例，步长减半得到约四分之一。']),activity:activities.finite
  },
  {
    id:'4.1',title:'原子坐标、自由度与周期晶胞',goal:'把元素和位置组成一帧构型，写出周期镜像位移并识别内坐标。',
    intro:'两颗原子在文件里分别靠近原胞左右边界，坐标相减看似相距很远。若模拟采用周期边界，它们可能在相邻晶胞中紧挨着。能量模型首先要使用正确的邻居几何。',
    derivation:['非周期构型由 N 个元素标识 Zᵢ 和 N 个位置 Rᵢ 描述。原始坐标有 3N 个实数。无约束非线性孤立分子在消去整体平移和转动后有 3N−6 个内自由度；线性分子有 3N−5 个。','晶格矩阵 H 的列是三条晶格矢量，分数坐标 s 给出 R=Hs。周期晶胞还要指定哪些方向重复。','某邻居 j 的镜像由整数向量 n 标记。从中心 i 指向该镜像的位移 d=Rⱼ+Hn−Rᵢ。选边时用 ‖d‖ 与截断半径比较；同一 j 的不同镜像可以形成不同邻边。','本练习只沿 x 周期复制，晶胞长度为 L。分数坐标范围用 [0,1] 表示，两端在周期拓扑上重合。采用斜晶胞时应使用完整 H。'],
    worked:['L=3 Å，sᵢ=0.1、sⱼ=0.9。原胞内直接位移为 2.7−0.3=2.4 Å。','取 n=−1，相邻胞中 j 位于 −0.3 Å。中心看到的位移为 −0.3−0.3=−0.6 Å。若 r_c=1 Å，这个镜像进入邻域。','将两个原子都平移 0.4 Å，若坐标跨界需同步更新镜像索引。两原子的真实相对位移保持。'],
    terms:['核坐标 nuclear coordinates','自由度 degree of freedom','分数坐标 fractional coordinates','晶胞 cell','周期镜像 periodic image'],
    quiz:question('一维晶胞长 4 Å，i 在 0.2 Å，j 在 3.8 Å。离 i 最近的 j 镜像相对位移是？',['+3.6 Å','−0.4 Å','−3.6 Å'],1,['这是原胞内的坐标差，仍可考虑 j−L。','正确。(3.8−4)−0.2=−0.4 Å。','该值只翻转了原胞坐标差的符号。']),activity:activities.cell,sources:[citation('05a','cfaed5b1','周期性边界条件')]
  },
  {
    id:'4.2',title:'固定电子态，定义一张势能面',goal:'理解参考数据中的几何、电子态与能量零点，读出多维势面的截面。',
    intro:'对相同原子坐标，改变电荷、自旋或电子态的处理可能得到不同能量。给一个监督模型构造数据前，要先说明它拟合哪一张势能面，以及能量如何取零。',
    derivation:['Born–Oppenheimer 描述将电子与原子核运动分开。在一组给定的核坐标下求指定电子态能量并计入核间排斥，就得到该势能面上的一个值。','对三原子分子，可用两条键长和夹角描述内部几何。图上只沿一条键扫描时，其余键长、夹角和电子态均须说明。','令教学模型 E=kᵣ(r−r₀)²/2+kθ(θ−θ₀)²/2+C。r 用 Å，θ 的差用弧度，kᵣ 与 kθ 的单位分别为 eV/Å²、eV/rad²。','加常数 C 会移动所有能量标签但保留同一张面内的能量差与梯度。比较不同电子面之间的能隙时，各面必须使用一致的参考标尺。'],
    worked:['固定 θ=θ₀，kᵣ=4 eV/Å²、r₀=1 Å、C=0。r=1.25 Å 时径向能为 ½×4×0.25²=0.125 eV。','若把角度拉开 0.2 rad，取 kθ=1 eV/rad²，弯曲项增加 0.02 eV。总能量变为 0.145 eV。','保持这两个坐标不变而把 C 改为 5 eV，总能为 5.145 eV。径向广义力仍为 −4×0.25=−1 eV/Å；笛卡尔原子力还要通过内坐标对位置求导。'],
    terms:['势能面 potential energy surface','Born–Oppenheimer 近似','电子态 electronic state','能量零点 energy reference','扫描切片 slice'],
    quiz:question('沿一根键扫描取得 E(r)。若另一个自由度 θ 也随 r 松弛，曲线的物理含义怎样变化？',['成为沿指定松弛路径的能量','仍是固定 θ 的原切片','只发生了能量零点平移'],0,['正确。必须记录随 r 采用的松弛约束，路径的导数服从链式法则。','每个点的 θ 已有变化，自由度约束不同。','几何改变一般带来随 r 变化的能量差。']),activity:activities.pes
  },
  {
    id:'4.3',title:'从势能梯度判断力和稳定性',goal:'区分零力、稳定平衡与局域近似，说明邻域内信息能决定哪些量。',
    intro:'把笔直立在桌面，理想的竖直姿态可以有零力矩，但轻轻一碰就倒。原子构型中也会遇到梯度为零却不稳定的驻点。稳定性还要观察微小扰动后的能量与恢复力。',
    derivation:['原子 i 的笛卡尔力 Fᵢ=−∇_{Rᵢ}E。平衡要求所有允许自由度上的一阶导数为零。固定约束下只考虑可移动方向。','沿一个位移方向 x 展开，E≈E₀+½kx²，其中 k 是该方向的二阶导数。k>0 产生恢复力，k<0 的小扰动会沿该方向继续偏离。多维时检查 Hessian 在独立内自由度上的特征值。','局域模型通常以邻域内原子种类和相对位置估计局域能量，再对原子求和。这个分解提供计算方式，总力需从总能量求导，一个原子的移动可能改变多个邻域。','需要长程静电、远距离电荷转移或外场信息时，仅凭有限截断内的几何未必足够。验证局域近似可固定内邻域并改变外环境，检查参考标签的差异。'],
    worked:['取 U=5+x² eV（x 以 Å 计），x=0 处 F=0。向右扰动 0.1 Å，力为 −0.2 eV/Å，能量上升 0.01 eV。','把曲率反号得到 U=5−x²，同样在原点零力。扰动后力为 +0.2 eV/Å，能量下降 0.01 eV。','若二阶项也为零，一阶和二阶不足以判断，例如 x⁴ 与 −x⁴ 在零点的稳定性不同。'],
    terms:['保守力 conservative force','平衡 equilibrium','稳定性 stability','Hessian 海森矩阵','局域近似 locality'],
    quiz:question('驻点附近两个独立内坐标的曲率分别是 +2 和 −1。沿哪一个方向有降低能量的小位移？',['两个都没有','仅沿 +2 方向','沿 −1 对应的方向'],2,['零梯度只消除一阶变化。','正曲率使足够小的位移提高能量。','正确。负曲率对应下坡方向，这个驻点是鞍点。']),activity:activities.stability,sources:[citation('05a','7c41bba4','截断半径与局域环境')]
  }
];

const labGeometry={
  prompt:'选择 H 的分量，做全局平移，再交换起点和终点。记录哪些量会改变。',
  controls:[range('hx','H₁ 的 x / Å',-2,2,.25,1),range('dy','全体沿 y 平移 / Å',-2,2,.25,0),select('pair','边的方向',['O→H₁','H₁→O','H₁→H₂'])],
  run({hx,dy,pair}){
    const coords=[[0,0,0],[Number(hx),2,0],[-1,0,2]].map(([x,y,z])=>[x,y+Number(dy),z]);
    const [i,j]={'O→H₁':[0,1],'H₁→O':[1,0],'H₁→H₂':[1,2]}[pair];
    const disp=coords[j].map((v,k)=>v-coords[i][k]),sq=disp.map(v=>v*v);
    const s=sq.reduce((sum,v)=>sum+v,0);
    return result([['起点 Rᵢ / Å',vec(coords[i])],['终点 Rⱼ / Å',vec(coords[j])],['差向量 / Å',vec(disp)],['平方和 / Å²',sq.map(v=>f(v)).join(' + ')+' = '+f(s)],['距离 / Å',f(Math.sqrt(s))]],
      '逐项对照 Rⱼα 与 Rᵢα。对同一构型的两行同时加上相同的位移，求差时各项恰好抵消。',coordTable(coords,j,-1,'三原子的坐标表与终点行'));
  }
};
const labFrame={
  prompt:'两条初始向量 a=(1,0,0)、b=(0,1,0)。旋转物体或尺子，再施加一次镜像。核对两条键和它们张成的有向面积。',
  controls:[range('theta','转角 / °',-180,180,15,90),select('mode','转动方式',['转动物体','转动坐标轴']),select('mirror','随后在当前基下反射',['无','x 翻号'])],
  run({theta,mode,mirror}){
    const turn=angle(theta)*(mode==='转动物体'?1:-1),c=Math.cos(turn),s=Math.sin(turn),sgn=mirror==='无'?1:-1;
    const a=[sgn*c,s],b=[-sgn*s,c],cross=a[0]*b[1]-a[1]*b[0];
    return result([['当前坐标 a',vec(a)],['当前坐标 b',vec(b)],['内积 a·b',f(a[0]*b[0]+a[1]*b[1])],['叉积 z 分量',f(cross)]],
      `当前基下的两条向量仍正交。叉积的 z 分量为 ${f(cross)}；当前基由右手旋转得到，镜像步骤始终是主动翻转两条键的 x 分量。`,
      arrows('当前基底中的两条键',[{v:a,name:'a = '+vec(a),color:blue},{v:b,name:'b = '+vec(b),color:orange}],'箭头按当前基底的分量绘制，可与实验室固定基下的初值比较。'));
  }
};
const labDerivative={
  prompt:'选择位移方向和差分步长。在等高线上读方向，核对沿这条直线求出的解析、前向和中心差分方向导数。',
  controls:[range('x','起点 x / Å',-.9,.9,.1,.6),range('theta','路径方向 / °',-180,180,15,45),range('exp','log₁₀(h/Å)',-14,-1,1,-1)],
  run({x,theta,exp}){
    x=Number(x);const y=.4,t=angle(theta),h=10**exp,ux=Math.cos(t),uy=Math.sin(t),e=s=>(x+s*ux)**2+2*(y+s*uy)**2;
    const d=2*x*ux+4*y*uy,forward=(e(h)-e(0))/h,center=(e(h)-e(-h))/(2*h);
    return result([['解析方向导数 / eV·Å⁻¹',f(d,9)],['前向差分 / eV·Å⁻¹',f(forward,9)],['中心差分 / eV·Å⁻¹',f(center,9)],['中心差分绝对误差',Math.abs(center-d).toExponential(3)],['精确能量增量 ΔE / eV', (e(h)-e(0)).toExponential(3)]],
      '沿固定方向，二次势是步长的二次多项式。在精确算术中中心差分完全消去二次项；缩小步长后剩余误差能揭示浮点相减的局限。',
      surface(x,y,t,h));
  }
};
const labSurface={
  prompt:'沿同一条伸缩坐标切片加入弯曲角，再给势能平移或改变刚度。在二维面上定位切片和探针。',
  controls:[range('r','键长 / Å',.7,1.4,.025,1.2),range('deg','夹角 / °',70,145,5,105),range('k','伸缩劲度 / eV·Å⁻²',1,6,.5,2),select('shift','参考能量 / eV',['0','5'])],
  run({r,deg,k,shift}){
    r=Number(r);deg=Number(deg);k=Number(k);const dr=r-1,dt=angle(deg-105),e=.5*k*dr*dr+.5*dt*dt;
    const X=x=>50+338*(x-.7)/.7,Y=z=>151-106*(z-70)/75;
    let body=label(12,18,'伸缩与弯曲的二维势面 · 等能线值相对最低点 / eV');
    body+='<svg x="50" y="45" width="338" height="106" viewBox="50 45 338 106" overflow="hidden">';
    for(const level of [.015,.04,.09,.16,.25]){
      const rx=338/.7*Math.sqrt(2*level/k),ry=106/75*180/Math.PI*Math.sqrt(2*level);
      body+=`<ellipse cx="${X(1)}" cy="${Y(105)}" rx="${rx}" ry="${ry}" fill="none" stroke="#8299a9"/>`;
      const lx=X(1)+rx;if(lx<378)body+=label(lx,Y(105)-2,f(level,3),'middle',dark,10);
    }
    body+=line(50,Y(deg),388,Y(deg),blue,1.8,true)+dot(X(r),Y(deg),orange)+'</svg>';
    body+=line(50,151,390,151)+line(50,45,50,151)+label(50,169,'0.70','middle')+label(388,169,'1.40','middle')+label(220,186,'键长 / Å','middle')+label(42,51,'145°','end')+label(42,151,'70°','end');
    return result([['能量 / eV',f(e+Number(shift))],['伸缩广义力 / eV·Å⁻¹',f(-k*dr)],['角广义力 / eV·rad⁻¹',f(-dt)],['局部伸缩曲率 / eV·Å⁻²',f(k)]],
      'E=½k(r−1)²+½(θ−θ₀)²+C，θ₀=105°，角差按 rad 代入，角劲度为 1 eV/rad²。蓝虚线固定 θ；橙点是当前构型。',frame('三原子的教学势能面',body,195));
  }
};
export const labs=[
  {module:1,title:'把一张坐标表变成边长',task:'从三行原子坐标中独立求一个距离，交换起终点并做一次平移，解释各变化量的单位。',activity:labGeometry,
    checks:['用初始 O→H₁ 算出 d²=5 Å²，d=√5 Å。','交换端点后位移变号，距离保持。','全体沿 y 平移 1 Å，记录至少一项变化和一项保持的量。']},
  {module:2,title:'同时追踪两条键与一支轴向量',task:'对两个基向量作主动旋转、被动换基以及一次镜像。先画草图，再用数值读出有向面积。',activity:labFrame,
    checks:['设角度为 90°。比较两种转动下 a 的坐标并重建其物理指向。','施加 x 翻号后，点积保持 0，叉积 z 从 +1 变成 −1。','写出当前操作矩阵的两列，利用 QᵀQ=I 核对两向量长度。']},
  {module:3,title:'沿选定方向独立检验一次梯度',task:'为给定二维势函数选一个方向，预测能量增量，然后用两个独立差分估算检验。',activity:labDerivative,
    checks:['把角度调成 0°，检查方向导数等于 2x。','改为 90°，核对方向导数等于 4y=1.6 eV/Å。','记录三个不同 h 的两种误差，说明二次函数的中心差分在精确算术中为何恰好正确。']},
  {module:4,title:'从双原子伸缩到三原子弯曲',task:'以固定另一条键长的三原子教学势为例，分辨切片、能量零点和刚度三个因素。',activity:labSurface,
    checks:['取 θ=105°、r=1 Å，检查两个广义力为零。','固定 θ 和 r，把 C 加 5 eV，核对两个力与能量分别改变多少。','固定 r=1.2 Å，比较 k=2 和 k=4 的能量增量与伸缩力。保持夹角，对照二维等高线解释一维切片。']}
];
