// Statistics, optimization, array programming and symmetry. All examples are deterministic.
const num = (key,label,min,max,step,value) => ({key,label,min,max,step,value});
const choice = (key,label,options,value=options[0]) => ({key,label,options,value});
const activity = (prompt,controls,run) => ({prompt,controls,run});
const quiz = (prompt,options,answer,feedback) => ({prompt,options,answer,feedback});
const src = (book,cell,section) => ({book,cell,section});
const fmt = (x,d=4) => Number(x.toFixed(d)).toString();
const mean = a => a.reduce((s,x)=>s+x,0)/a.length;
const dot = (a,b) => a.reduce((s,x,i)=>s+x*b[i],0);
const add = (a,b) => a.map((x,i)=>x+b[i]);
const sub = (a,b) => a.map((x,i)=>x-b[i]);
const mul = (a,k) => a.map(x=>k*x);
const norm = a => Math.hypot(...a);
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const vec = a => '('+a.map(x=>fmt(x,3)).join(', ')+')';
const out = (metrics,explanation,svg) => ({metrics,explanation,svg});
const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const colors=['#177880','#bc5918','#5a59b4','#687783'];
const svg = (title,body,h=176) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 '+h+'" role="img" aria-label="'+escape(title)+'"><title>'+escape(title)+'</title><rect width="460" height="'+h+'" rx="12" fill="#f7faf9"/>'+body+'</svg>';
const txt = (x,y,s,anchor='start',size=12) => '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="#243e48" font-size="'+size+'" font-family="sans-serif">'+escape(s)+'</text>';
const line = (x1,y1,x2,y2,color,width=2) => '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+width+'"/>';
const circ = (x,y,r,color) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
function plot(title,series,xlabel,ylabel){
  const all=series.flatMap(s=>s.points), xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
  const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys,0),ymax=Math.max(...ys,0);
  const X=x=>52+(x-xmin)/(xmax-xmin||1)*394, Y=y=>132-(y-ymin)/(ymax-ymin||1)*98;
  let body=txt(8,17,ylabel)+txt(447,165,xlabel,'end')+line(52,132,446,132,'#9aacae',1)+line(52,32,52,132,'#9aacae',1)+txt(47,39,fmt(ymax,2),'end')+txt(47,135,fmt(ymin,2),'end')+txt(52,149,fmt(xmin,2))+txt(446,149,fmt(xmax,2),'end');
  if(ymin<0&&ymax>0)body+=line(52,Y(0),446,Y(0),'#c3ccce',1);
  series.forEach(({name,points,pointsOnly},i)=>{
    const color=colors[i%colors.length];
    body+=line(145+99*i,13,156+99*i,13,color,3)+txt(161+99*i,17,name,'start',10);
    if(!pointsOnly)body+='<polyline fill="none" stroke="'+color+'" stroke-width="2.5" points="'+points.map(([x,y])=>X(x)+','+Y(y)).join(' ')+'"/>';
    if(pointsOnly||points.length<10)body+=points.map(([x,y])=>circ(X(x),Y(y),3.3,color)).join('');
  });
  return svg(title,body);
}
function bars(title,labels,values){
 const span=Math.max(1e-12,...values.map(Math.abs)),height=34+30*values.length;
 let body=txt(12,20,title);
 labels.forEach((label,i)=>{const y=38+30*i,x=235,w=100*Math.abs(values[i])/span;
 body+=txt(12,y+8,label)+line(x,y-6,x,y+11,'#8a9799',1)+'<rect x="'+(values[i]<0?x-w:x)+'" y="'+(y-5)+'" width="'+w+'" height="13" rx="3" fill="'+colors[i%3]+'"/>'+txt(436,y+7,fmt(values[i]),'end');});
 return svg(title,body,height);
}
function grid(title,rows,columns,values,selected=-1){
 const w=Math.min(100,356/columns.length),base=84;
 let body=txt(12,18,title);
 columns.forEach((c,j)=>{body+=txt(base+j*w+w/2,40,c,'middle');});
 rows.forEach((r,i)=>{let y=49+32*i;body+=txt(8,y+21,r);columns.forEach((c,j)=>{const active=i===selected;body+='<rect x="'+(base+j*w)+'" y="'+y+'" width="'+(w-3)+'" height="29" rx="4" fill="'+(active?'#b5e2da':'#e5ebee')+'"/>'+txt(base+j*w+(w-3)/2,y+20,values[i][j],'middle');});});
 return svg(title,body,60+32*rows.length);
}
const points=(n,a,b,fn)=>Array.from({length:n},(_,i)=>{const x=a+(b-a)*i/(n-1);return[x,fn(x)];});
const lesson=(id,title,goal,intro,derivation,worked,terms,quiz,activity,sources=[])=>({id,title,goal,intro,derivation,worked,terms,quiz,activity,sources});
const lessons5=[],lessons6=[],lessons7=[],lessons8=[];
const trajectory=Array.from({length:60},(_,i)=>{
 const group=Math.floor(i/10),t=i%10,r=0.82+group*.09+.027*Math.sin(t*.48+group*.31)+.002*t;
 return {id:i,group,r,E:2.7*(r-1.02)**2+0.025*Math.sin(11*r)};
});
function foldData(mode){
 const byFold={训练:[],验证:[],测试:[]};
 // Same deterministic 36/12/12 allocation for both protocols (five equal blocks of 12 for grouped split).
 const order=Array.from({length:60},(_,i)=>i);
 if(mode==='逐帧打乱'){
   let seed=37; for(let i=order.length-1;i>0;i--){seed=(1664525*seed+1013904223)>>>0;const j=Math.floor(seed/4294967296*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 }
 order.forEach((id,i)=>byFold[i<36?'训练':i<48?'验证':'测试'].push(trajectory[id]));
 return byFold;
}
function predictionSplit(s){
 const fold=foldData(s.mode),train=fold.训练,evals=fold[s.subset||'验证'];
 const [low,high]=[Math.min(...train.map(x=>x.r)),Math.max(...train.map(x=>x.r))];
 const results=evals.map(pt=>{
   const neighbor=train.reduce((best,x)=>Math.abs(x.r-pt.r)<Math.abs(best.r-pt.r)?x:best,train[0]);
   return {pt,neighbor,err:neighbor.E-pt.E,gap:Math.min(...train.map(x=>Math.abs(x.id-pt.id)))};
 });
 const mae=mean(results.map(x=>Math.abs(x.err))),base=mean(train.map(x=>x.E));
 const nearest=results[Number(s.row||0)%results.length];
 return out([['训练键长范围 / Å',fmt(low,3)+'–'+fmt(high,3)],['所选帧／最近键长的训练帧',nearest.pt.id+' / '+nearest.neighbor.id],['最近训练帧的时间间隔',nearest.gap+' 帧'],['覆盖外的评估帧',results.filter(x=>x.pt.r<low||x.pt.r>high).length+' / '+results.length],['最近邻 MAE / eV',fmt(mae,5)],['训练均值基线 MAE / eV',fmt(mean(results.map(x=>Math.abs(base-x.pt.E))),5)]],
 '对每个评估构型，只从 36 个训练构型中选键长最接近者，用它的能量预测。时间间隔单独按帧号计算。误差同时受训练覆盖、势面形状和抽样影响。',
 plot('同一条合成轨迹的三种数据划分',Object.entries(fold).map(([name,data])=>({name,pointsOnly:true,points:data.map(x=>[x.id,x.r])})),'轨迹帧号','键长 / Å'));
}
const splitMode=()=>choice('mode','划分方式',['逐帧打乱','连续时间块']);
const splitAct=activity('对照相同的 36 个训练名额。切换划分后，从时间轴找到哪些验证帧紧贴训练帧。',[splitMode(),num('row','观察第几个验证样本（从 0 起）',0,11,1,0)],predictionSplit);
lessons5.push(
 lesson('5.1','从构型样本到分布与期望','能区分一次测量、样本均值与目标分布的期望。','把一条三态教学轨迹的键长记为 0.9、1.0、1.1 Å。只给出这三个取值还不能计算平均键长，你还需要知道各态出现的概率。',
 ['令离散随机变量 R 取三个键长，概率 p₁,p₂,p₃ 非负且和为 1。概率直方图表达每个区间占的份额。','期望 μ=Σₖpₖrₖ 是加权中心；方差 Σₖpₖ(rₖ−μ)² 量化离散程度。均值的单位为 Å，方差的单位为 Å²。','有限样本用频数 nₖ/N 估计概率。本实验把观察到的经验分布直接作为计算对象；若连续帧强相关，很多帧仍可能只覆盖势阱一角。'],
 ['取频数 (1,2,1)，经验概率为 (¼,½,¼)。μ=(0.9+2×1.0+1.1)/4=1.0 Å。','方差=[1×0.1²+2×0²+1×0.1²]/4=0.005 Å²，标准差约 0.0707 Å。这里求经验分布方差，分母是 N。'],
 ['随机变量 random variable','经验分布 empirical distribution','方差 variance','标准差 standard deviation'],
 quiz('将四个观察值各复制一次，经验分布的标准差如何变化？',['减半','不变','加倍'],1,['重新用频数除以总数，所有比例都保持原值。','复制保持每个状态的权重；样本数增加本身没有增加独立信息。','标准差取决于相对权重和偏离中心的距离。']),
 activity('拖动最右侧状态的访问次数，先估计均值会向哪里移动，再比较标准差。',[num('count','1.1 Å 的出现次数',0,8,1,1)],s=>{
 const n=[1,2,Number(s.count)],r=[.9,1,1.1],N=n.reduce((a,b)=>a+b),p=n.map(x=>x/N),mu=dot(p,r),v=dot(p,r.map(x=>(x-mu)**2));
 return out([['样本数',N],['均值 / Å',fmt(mu)],['方差 / Å²',fmt(v,6)],['标准差 / Å',fmt(Math.sqrt(v))]],'总频数改变时，三种状态的概率一起重新归一化。',bars('经验概率',r.map(x=>x.toFixed(1)+' Å'),p));
 })),
 lesson('5.2','按什么单位划分训练、验证和测试集','能针对一段相关轨迹说明按帧或按时间段留出的实际问题。','分子轨迹的相邻帧可能仅相差一次很小的位移。训练集记住相邻构型时，验证误差衡量的往往是局部插值能力。先明确要预测同一轨迹附近，还是新的结构区域。',
 ['训练集拟合参数，验证集指导模型选择，测试集在方法定下后评估。标准化均值和方差只从训练集求取。','固定 60 帧合成轨迹和 36/12/12 样本数；逐帧打乱后分配，或按连续时间块把前 36 帧用于训练、接续 12 帧验证、最后 12 帧测试。','沿时间轴查看三组构型，再沿键长轴确定训练覆盖。时间最近和几何最近分别衡量时间相关与构型相似。对多个分子、轨迹或增强副本，应按实际来源组整体划分。'],
 ['六帧示例中，帧 0,1,2 的键长分别为 1.00,1.01,1.02 Å。若帧 0、2 用于训练，帧 1 距其最近训练构型只有 0.01 Å。','若把 1.20–1.30 Å 的一整段留作验证，而所有训练点小于 1.10 Å，最近训练点到 1.20 Å 至少隔 0.10 Å。预测任务已改变。'],
 ['数据泄漏 data leakage','轨迹 trajectory','分组划分 grouped split','训练统计量 training statistics'],
 quiz('为评估对新构型的泛化，某一构型连同旋转副本应怎样划分？',['各自随机分配','同一原始构型的全部副本放在同一组','只挑误差最小的一份作验证'],1,['旋转后的副本仍携带同一几何和标签。','这样相同原始几何不会跨过训练和评估边界。','按误差筛选会改变待估计的分布。']),splitAct,[src('07c','ff629a67','rMD17 数据集')]),
 lesson('5.3','误差指标、基线与外推','能带单位报告 MAE、RMSE，并判断一个模型是否超过训练均值基线。','只报一个小数无法回答预测表现如何。先定义残差的方向、单位和评估集合，再用训练集均值预测所有评估样本，得到一个可以打败的基线。',
 ['令 eₙ=Êₙ−Eₙ。MAE=Σ|eₙ|/N，MSE=Σeₙ²/N，RMSE=√MSE。MAE 和 RMSE 与能量同单位；MSE 为 eV²。','常数基线用训练能量均值。验证误差和基线在同一组验证标签上求，两者的差别才有意义。','在整个参考域内把训练覆盖区、两侧外推区分别统计。多维构型即使每个坐标都处于单轴范围内，也可能落在稀疏区域。'],
 ['三个残差为 −0.1、0、+0.2 eV，MAE=0.1 eV，MSE=0.05/3 eV²，RMSE≈0.1291 eV。','把最后一项改为 +1.0 eV，MAE≈0.3667 eV，RMSE≈0.5802 eV。平方项放大较大的偏差。'],
 ['平均绝对误差 MAE','均方根误差 RMSE','均值基线 mean baseline','外推 extrapolation'],
 quiz('验证集的 RMSE 为 0.04 eV，基线为 0.03 eV。这一组结果说明什么？',['模型优于常数基线','同一验证集上模型 RMSE 更大','模型在所有域必然更差'],1,['RMSE 越小，平方误差意义下越准确。','该指标和评估集上，常数基线更准。','这一组验证点不能代表所有构型。']),
 activity('改变第三个残差，比较绝对误差与平方误差对离群点的反应。',[num('last','第三项预测残差 / eV',-1,1,.05,.2)],s=>{
 const e=[-.1,0,Number(s.last)],mae=mean(e.map(Math.abs)),mse=mean(e.map(x=>x*x));
 return out([['MAE / eV',fmt(mae)],['MSE / eV²',fmt(mse)],['RMSE / eV',fmt(Math.sqrt(mse))]],'残差保留预测偏高或偏低的符号；求 MAE 和 RMSE 时会分别取绝对值和平方。',bars('三个样本的有符号残差 / eV',['构型 A','构型 B','构型 C'],e));
 }),[src('07c','bd1d147f','阅读结果')])
);

const fitXS=[-1,0,1], fitYS=[-1,1,3];
function ridge(s){
 const lam=Number(s.lambda),xm=mean(fitXS),ym=mean(fitYS);
 const w=dot(fitXS.map(x=>x-xm),fitYS.map(y=>y-ym))/(dot(fitXS,fitXS)+lam), b=ym-w*xm;
 const k=Number(s.probe);
 return out([['w',fmt(w)],['b',fmt(b)],['探针预测 ŷ',fmt(w*k+b)],['残差平方和',fmt(fitYS.reduce((a,y,i)=>a+(w*fitXS[i]+b-y)**2,0))]],
 '此处最小化残差平方和加 λw²，截距不受惩罚。数据已关于 x=0 居中，增大 λ 会收缩斜率。',plot('数据与拟合直线',[{name:'拟合',points:points(31,-1.5,1.5,x=>w*x+b)},{name:'训练点',pointsOnly:true,points:fitXS.map((x,i)=>[x,fitYS[i]])},{name:'探针',pointsOnly:true,points:[[k,w*k+b]]}],'输入 x','输出 y'));
}
const tanhUnit=activity('观察 w 和 b 分别怎样移动过零点与改变局部斜率。固定输入 x=0.5 后，先手算 z。',[num('w','输入权重 w',-.8,4,.2,2),num('b','偏置 b',-2,2,.1,-1)],s=>{
 const w=Number(s.w),b=Number(s.b),x=.5,z=w*x+b,h=Math.tanh(z),v=1.5;
 return out([['z=wx+b',fmt(z)],['h=tanh z',fmt(h)],['∂h/∂x',fmt(w*(1-h*h))],['读出贡献 1.5h',fmt(v*h)]],
 '当 |z| 很大，tanh 接近 ±1，局部斜率随之减小。改变 b 会使同一个输入落在不同的响应区间。',plot('单神经元的激活与读出',[{name:'h(x)',points:points(81,-2,2,x=>Math.tanh(w*x+b))},{name:'1.5h(x)',points:points(81,-2,2,x=>v*Math.tanh(w*x+b))},{name:'激活探针',pointsOnly:true,points:[[x,h]]}],'x','数值'));
});
const optimizerOptions=['SGD','Adam'];
const trainControls=()=>[num('r','键长 r / Å',.5,1.7,.05,1.5),num('w','初始刚度 w / (eV/Å²)',.2,3,.1,1),num('lambda','力损失权重 λ',0,2,.1,1),num('eta','步长 η',.005,.3,.005,.1),choice('optimizer','优化器',optimizerOptions),num('steps','已执行的参数更新次数',0,8,1,0)];
function springTrain(s){
 const r=Number(s.r),w0=Number(s.w),delta=r-1,lam=Number(s.lambda),eta=Number(s.eta),steps=Number(s.steps);
 const calc=w=>{const E=.5*w*delta**2,F=-w*delta,dE=.5*(w-2)*delta**2,dF=-(w-2)*delta;
 return {E,F,loss:dE**2+lam*dF**2,grad:2*dE*.5*delta**2+2*lam*dF*(-delta)}};
 let w=w0,m=0,v=0,last=null;
 for(let i=1;i<=steps;i++){
   const g=calc(w).grad;last=g;
   if(s.optimizer==='Adam'){m=.9*m+.1*g;v=.999*v+.001*g*g;w-=eta*(m/(1-.9**i))/(Math.sqrt(v/(1-.999**i))+1e-8);}
   else w-=eta*g;
 }
 const a=calc(w);
 return out([['w · 当前',fmt(w)],['Ê / eV',fmt(a.E)],['F̂=−∂Ê/∂r / (eV/Å)',fmt(a.F)],['总损失（无量纲）',fmt(a.loss,6)],['当前位置和权重的 ∂L/∂w',fmt(a.grad,6)],['最近提交的梯度',last===null?'尚无更新':fmt(last,6)]],
 '同一构型、参考刚度 2 eV/Å²。能量残差除以 1 eV，力残差除以 1 eV/Å，再分别平方。每个步数从指定初值重演；优化更新的是 w 的数值（以 eV/Å² 为单位）。',
 plot('弹性势能与更新后的预测',[{name:'参考',points:points(55,.5,1.7,x=>(x-1)**2)},{name:'当前',points:points(55,.5,1.7,x=>.5*w*(x-1)**2)},{name:'探针',pointsOnly:true,points:[[r,a.E]]}],'键长 / Å','势能 / eV'));
}
const trainingAct=activity('比较 r=1.00 和 1.50 Å 的监督信号。固定构型，增加一次更新次数，再解释是哪一个变量变化。',trainControls(),springTrain);
lessons6.push(
 lesson('6.1','从最小二乘到基函数与正则化','能把一条线拟合到三个点，并解释增加基函数或收缩参数的作用。','设模型只允许画直线 ŷ=wx+b。一个数据点约束的是一族可能的直线，多个不同输入才有机会确定斜率和截距。',
 ['把每一行构型写成 φ(x)=(1,x)。设计矩阵 Φ 把同一组参数 θ=(b,w) 映射成全部预测 Φθ。','对 J=Σ(ŷ−y)² 求导，极小点满足 ΦᵀΦθ=Φᵀy。加特征 x² 或高斯基会让预测对坐标弯曲，系数仍线性进入。','用 λw² 收缩大斜率。x 已居中时 b=平均标签，w=Σx(y−ȳ)/(Σx²+λ)。训练拟合与先验约束的权衡要靠验证集选择。'],
 ['三个点 (−1,−1),(0,1),(1,3)，x 均值 0，y 均值 1。Σx²=2，Σx(y−1)=4。','λ=0 得 w=2,b=1，三点全部命中；λ=2 得 w=1，预测为 0,1,2，平方残差和为 2。'],
 ['设计矩阵 design matrix','最小二乘 least squares','基函数 basis function','岭回归 ridge regression'],
 quiz('给固定的距离基 φₖ(r) 学一组系数 wₖ，模型 E=Σwₖφₖ(r) 对谁线性？',['一定对 r 线性','对参数 w 线性','只有一个基时才线性'],1,['高斯基随距离变化是弯曲的。','每个参数只被固定基值乘一次，再参与加和。','许多固定基同样能线性加权。']),
 activity('调整正则强度，观察拟合直线和残差；再移动探针到训练点外。',[num('lambda','λ',0,6,.2,0),num('probe','探针位置 x',-1.5,1.5,.1,1)],ridge)),
 lesson('6.2','一个神经元怎样构成可学习的基','能把一个神经元拆成加权和、非线性和输出贡献。','固定基回归把探针中心预先定好。神经元用参数 w,b 改变探针响应的方向、斜率和位置，多个探针相加便能塑造复杂曲线。',
 ['一个标量输入 x 先变成 z=wx+b，隐藏激活 h=tanh(z)。其导数 dh/dz=1−h²。','若 w≠0，过零位置 x=−b/w；在此处 dh/dx=w。多输入时 z=w·x+b=0 给出平面，w 是平面法向量。','输出 ŷ=c+Σₖvₖhₖ。隐藏激活和对输出的贡献 vₖhₖ 分别受不同参数控制。若层层只做线性映射，多个线性层仍能合并成一个。'],
 ['输入 x=0.5，w=2，b=−1，得到 z=0，h=0，dh/dx=2。','保持输入和权重，改 b=0 得 h=tanh(1)≈0.7616；取 v=1.5 后该通道贡献约为 1.1424，尚需加偏置和其他通道。'],
 ['激活 activation','偏置 bias','隐藏层 hidden layer','饱和 saturation'],
 quiz('一个单元 h=tanh(2x−1) 的过零点移到 x=1，保持 w=2。新偏置是多少？',['−2','+2','−0.5'],0,['令 2×1+b=0 即得 b=−2。','加正偏置会把过零点移向负 x。','代入后 z=1.5，尚未过零。']),tanhUnit,[src('01a','e62ac103','普通的多层感知器不具备不变性')]),
 lesson('6.3','沿两条求导路径读懂一次参数更新','能写下单构型的能量梯度力和损失梯度，并解释 Adam 的实际步长。','当弹性势预测得太软，应该改原子位置，还是改模型刚度？给定训练帧后，位置和标签固定。力由能量对位置求导，更新由损失对参数求导。',
 ['取 d=r−r₀，Ê=½wd²。对位置求负导得 F̂=−wd；对刚度求导得 ∂Ê/∂w=½d² 和 ∂F̂/∂w=−d。','使用量纲一致的残差 eE=(Ê−E)/sE、eF=(F̂−F)/sF。单构型 L=eE²+λeF²；每个样本的损失参数梯度取批次均值得到实际训练信号。','SGD 采用 w←w−ηg。Adam 分别累积梯度的一阶、二阶矩 m,v，除以 1−β₁ᵗ 和 1−β₂ᵗ 修正初期偏差，再以 m̂/(√v̂+ε) 决定参数增量。本例显示单样本更新。'],
 ['令 r₀=1,r=1.5,w=1，参考刚度 2，单位按实验标明。Ê=0.125，E=0.25；F̂=−0.5，F=−1。','单位尺度取 1、λ=1，损失=0.125²+0.5²=0.265625，梯度=2(−0.125)(0.125)+2(0.5)(−0.5)=−0.53125。SGD 取 η=0.1 得 w新=1.053125。'],
 ['参数梯度 parameter gradient','反向传播 backpropagation','小批量 mini-batch','自适应矩估计 Adam'],
 quiz('保持势函数参数，在平衡点 r=r₀ 仅采一个标签，能否用此弹性模型辨认刚度？',['能，能量为零说明刚度很大','不能，E 和 F 对 w 的灵敏度均为零','只加入力标签就一定能'],1,['势阱零点由定义给出，不决定曲率。','d=0 时 ½d² 与 −d 均为零，参数无监督信号。','力关于 w 的偏导在该点同样为零。']),trainingAct,[src('08c','ea828fad','结合能量与力损失的训练'),src('07c','d53ec858','从完整批次转换为小批次')])
);

const positions=[[0,0,0],[1,0,0],[0,1.5,0]];
const symbols=['O','H','H'], axisNames=['x','y','z'];
function selectEntry(s){
 const i=Number(s.atom),a=axisNames.indexOf(s.axis);
 return out([['R.shape','(3, 3)'],['R[i].shape','(3,)'],['R[:,α].shape','(3,)'],['R[i,α] / Å',fmt(positions[i][a])],['元素',symbols[i]]],
 '选择行会保留该原子的全部坐标。按列选择会保留所有原子的一个指定坐标。R 的两个轴恰好都等于 3，但含义完全不同。',
 grid('坐标表 · 绿色标记当前原子',symbols.map((e,i)=>e+' '+i),axisNames,positions,i));
}
const edgeControls=()=>[num('source','发送原子 j',0,2,1,1),num('receiver','接收原子 i',0,2,1,0)];
function edgeArray(s){
 const i=Number(s.receiver),j=Number(s.source),d=sub(positions[j],positions[i]),length=norm(d);
 const rows=axisNames.map((_,k)=>[fmt(positions[j][k]),fmt(positions[i][k]),fmt(d[k]),fmt(d[k]**2)]);
 return out([['几何边 Rⱼ−Rᵢ / Å',vec(d)],['内积 d·d / Å²',fmt(dot(d,d))],['长度 / Å',fmt(length)],['外积形状','(3, 3)']],
 i===j?'选中了同一原子，几何位移为零，单位方向无定义。常规无自环的半径图会排除此边。':'d 从接收原子指向发送原子；消息沿 j→i 传递。向量内积收缩坐标轴，外积保留两个独立坐标轴。',
 grid('逐坐标索引和计算',axisNames,['Rⱼ','Rᵢ','d','d²'],rows));
}
function triangle(s){
 const R=[positions[0],positions[1],[Number(s.offset),1.5,0]],edges=[[0,1],[0,2],[1,2]];
 // Pair energy deliberately once per undirected pair.
 const E=coords=>edges.reduce((sum,[i,j])=>sum+.5*(norm(sub(coords[j],coords[i]))-1)**2,0);
 const forces=R.map(()=>[0,0,0]);
 for(const [i,j] of edges){const d=sub(R[j],R[i]),r=norm(d),f=mul(d,(r-1)/r);forces[i]=add(forces[i],f);forces[j]=sub(forces[j],f);}
 const i=Number(s.atom),k=axisNames.indexOf(s.axis),h=10**Number(s.logh);
 const plus=R.map(v=>v.slice()),minus=R.map(v=>v.slice());plus[i][k]+=h;minus[i][k]-=h;
 const fd=-(E(plus)-E(minus))/(2*h), analytic=forces[i][k];
 return out([['总能量 / eV',fmt(E(R))],['解析力分量 / (eV/Å)',fmt(analytic,8)],['中心差分力 / (eV/Å)',fmt(fd,8)],['绝对误差 / (eV/Å)',Math.abs(analytic-fd).toExponential(2)],['全体系合力 / (eV/Å)',vec(forces.reduce(add,[0,0,0]))]],
 '教学习题给三个无序原子对各设相同弹簧，k=1 eV/Å²、r₀=1 Å。链式法则求出每对对两端的贡献，再加到对应原子。torch.autograd.grad 对同一能量图返回形状 (3,3) 的坐标梯度。',
 grid('原子上的合力 / (eV/Å)',symbols.map((e,i)=>e+' '+i),axisNames,forces.map(v=>v.map(x=>fmt(x))),i));
}
const triangleControls=()=>[num('offset','原子 2 的 x / Å',-.8,.8,.1,.3),num('atom','所查原子',0,2,1,0),choice('axis','力分量',axisNames),num('logh','log₁₀(h / Å)',-9,-1,1,-4)];
lessons7.push(
 lesson('7.1','Python 函数、索引与数组轴','能从原子记录中读出元素和某个分量，辨认索引后的形状。','一个构型有元素表 Z 和坐标表 R。Z[i] 是元素标识，R[i] 是同一原子的三个坐标。写函数时先写明输入、输出以及它们的轴，比记住某一行代码更有用。',
 ['Python 列表使用从 0 起的整数索引。R[i][a] 从嵌套列表先取行再取值。张量 R[i,a] 在同一次索引中指定两条轴。','若 N 个原子，每个位置有三维笛卡尔坐标，R.shape=(N,3)。R[:,0] 是全部原子的 x 坐标，R[0,:] 是首原子的位置。','把运算写成函数 edge(R,i,j)，返回 R[j]−R[i]。普通 Python 列表不能直接相减，需逐项计算或转张量。原子编号和元素类别分开存储。'],
 ['表中 R=[[0,0,0],[1,0,0],[0,1.5,0]] Å。R[2,1]=1.5 Å，而 R[1,2]=0 Å；交换指标改变选择对象。','若增加第四个原子，R[:,1] 有 4 个元素，R[2,:] 仍有 3 个。用这个例子可以发现对 3×3 示例形状的误读。'],
 ['数组轴 axis','形状 shape','切片 slice','索引 index'],
 quiz('形状 (17,3) 的张量 R，R[:,2] 的长度和物理意义是什么？',['3，原子 2 的坐标','17，所有原子的 z 坐标','51，展平后的坐标'],1,['原子 2 的坐标写为 R[2,:]。','冒号保留原子轴，2 选中第三列 z。','选一列会消去坐标轴，而不是展平。']),
 activity('分别修改原子编号和坐标轴，定位同一标量的行与列。',[num('atom','原子编号 i',0,2,1,2),choice('axis','坐标轴 α',axisNames,'y')],selectEntry),[src('05a','cbecfe70','半径图与边约定')]),
 lesson('7.2','从广播到 einsum：哪些轴参与求和','能用 shape 和明确的指标区分逐元素乘法、内积、外积和矩阵乘法。','每条边都要算位移和长度。张量库一次处理一组边；关键在于原子编号表把哪些行取来，以及下一步保留哪些轴。',
 ['接收编号 dst、发送编号 src 各形如 (M,)。R[src] 和 R[dst] 都形如 (M,3)，相减得到边位移 d。','逐元素平方 d*d 保持 (M,3)。用 sum(dim=1) 对笛卡尔分量求和得到 (M,) 的长度平方；torch.einsum("ea,ea->e",d,d) 表示相同缩并。','一条边的外积 torch.einsum("a,b->ab",u,v) 留下两个坐标轴。对每条边的方向乘权重时，w[:,None] 的形状 (M,1) 在坐标轴广播。矩阵乘法 A@B 缩并相邻的列轴与行轴。'],
 ['取接收点 R₁=(1,0,0)，发送点 R₂=(0,1.5,0)，则 d=(−1,1.5,0) Å。d·d=3.25 Å²，长度约 1.803 Å。','d⊗d 的 (x,y) 元素为 −1.5 Å²；其迹为 1+2.25+0=3.25 Å²。外积保留的交叉项在内积结果中不单独出现。'],
 ['广播 broadcasting','外积 outer product','缩并 contraction','爱因斯坦求和 einsum'],
 quiz('d.shape=(12,3)，torch.einsum("ea,eb->eab",d,d) 的形状是什么？',['(12,)','(3,3)','(12,3,3)'],2,['输出中 a,b 都保留，因此每条边有一张表。','输出中还有 e，必须保留边轴。','每条边保留两个独立的笛卡尔分量指标。']),
 activity('选择一条有向边。交换发送与接收原子，核对位移符号、内积和长度。',edgeControls(),edgeArray),[src('05a','cbecfe70','半径图与边约定')]),
 lesson('7.3','计算图、自动微分和 nn.Module','能在计算图上区分坐标叶节点与模型参数，解释原子合力怎样累积。','自动微分把一连串减法、平方、求和等操作记录成计算图。逆向遍历图时，每条路径的贡献按链式法则累积到叶节点。',
 ['对可导坐标 R 建立 requires_grad。能量函数给一个体系返回标量 E；−torch.autograd.grad(E,R)[0] 给出所有原子的力。必须在计算图内从 R 构造距离。','对于无序键 i,j，d=Rⱼ−Rᵢ，U=½k(r−r₀)²。Fᵢ=k(r−r₀)d/r，Fⱼ=−Fᵢ。每条键只算一次，原子合力是所有相关键贡献之和。','nn.Module 管理可学习参数并在 forward 定义前向式。训练时先清旧梯度，前向求损失，backward 累积参数梯度，optimizer.step 提交更新。若损失用能量导出的力训练，求力时需保留高阶图（create_graph=True）。'],
 ['一条键 d=(1.2,0,0) Å，k=1 eV/Å²，r₀=1 Å，U=0.02 eV。接收端 Fᵢ=(0.2,0,0) eV/Å，另一端取反。','再加一条正交键 (0,1.3,0)，按同式得到 (0,0.3,0)。中心合力 (0.2,0.3,0) 可由总能量的坐标差分独立检查。'],
 ['自动微分 automatic differentiation','计算图 computational graph','叶张量 leaf tensor','力标签 force labels'],
 quiz('欲用预测力误差优化能量模型参数，为什么求力时需要 create_graph=True？',['为了保存对位置的导数运算，使力还能对参数求导','为了给每个力乘上学习率','为了自动生成参考标签'],0,['力损失反向需要经过对位置求导的过程。','学习率由优化器控制。','参考标签来自数据；计算图只提供模型导数。']),
 activity('用同一组三原子坐标检验一项力，改变差分步长并记录误差。',triangleControls(),triangle),[src('08c','ea828fad','结合能量与力损失的训练')])
);

const rotateX=(v,t)=>[v[0],v[1]*Math.cos(t)-v[2]*Math.sin(t),v[1]*Math.sin(t)+v[2]*Math.cos(t)];
const rotateZ=(v,t)=>[v[0]*Math.cos(t)-v[1]*Math.sin(t),v[0]*Math.sin(t)+v[1]*Math.cos(t),v[2]];
function symmetryAction(mode,v){
 switch(mode){
 case '先绕 x 再绕 z':return rotateZ(rotateX(v,Math.PI/2),Math.PI/2);
 case '先绕 z 再绕 x':return rotateX(rotateZ(v,Math.PI/2),Math.PI/2);
 case '空间反演':return mul(v,-1);
 case '关于 yz 面反射':return [-v[0],v[1],v[2]];
 default:return v.slice();
 }
}
const groupModes=['恒等','先绕 x 再绕 z','先绕 z 再绕 x','空间反演','关于 yz 面反射'];
function symmetryExperiment(s){
 const mode=s.transform,det=mode==='空间反演'||mode==='关于 yz 面反射'?-1:1;
 const a=[1,0,0],b=[0,1,0],c=[.3,.2,1],apply=v=>symmetryAction(mode,v);
 const A=apply(a),B=apply(b),C=apply(c),ax=cross(A,B),vol=dot(ax,C),polarErr=norm(sub(ax,apply(cross(a,b)))),axialErr=norm(sub(ax,mul(apply(cross(a,b)),det)));
 const transformedShift=[Number(s.shift||0),0,0],asPoint=add(A,transformedShift);
 return out([['det Q',det],['变换后的点 Rₐ（含平移）',vec(asPoint)],['相对位移 a′（1o）',vec(A)],['轴向量 a′×b′（1e）',vec(ax)],['长度平方（0e）',fmt(dot(A,A))],['有向体积（0o）',fmt(vol)],['把叉积当极向量的误差',fmt(polarErr)],['按轴向规则的误差',fmt(axialErr)]],
 '同一平移同时作用于原点和三个端点，计算相对方向时抵消。叉积按 det(Q)Q 变换；三重积按 det(Q) 变换。此处使用无量纲单位向量作构造。',
 grid('同一输入下的几何量 · 相对坐标', ['a','b','a×b'],axisNames,[A,B,ax].map(v=>v.map(x=>fmt(x)))));
}
function triPermutation(n,reflect){
 const theta=2*Math.PI*n/3;
 return [0,1,2].map(i=>{let t=2*Math.PI*i/3;if(reflect)t=-t;return [Math.cos(t+theta),Math.sin(t+theta)];});
}
const groupAct=activity('右边的操作先作用。把正三角形的顶点编号为 A、B、C，观察转动和镜面反射的先后次序。',[num('turn','正向转动次数（每次 120°）',0,2,1,1),choice('order','操作顺序',['只转动','先反射再转动','先转动再反射'])],s=>{
 const rotate=Number(s.turn),ref=s.order!=='只转动',n=s.order==='先转动再反射'?-rotate:rotate;
 const pos=triPermutation(n,ref),labels=['A','B','C'],target=pos.map(v=>(Math.round(Math.atan2(v[1],v[0])*3/(2*Math.PI))+3)%3);
 let body='';
 const xy=pos.map(([x,y])=>[230+60*x,90-60*y]);
 xy.forEach(([x,y],i)=>{const p=xy[(i+1)%3];body+=line(x,y,...p,'#75939c');});
 xy.forEach(([x,y],i)=>{body+=circ(x,y,13,colors[i])+txt(x,y+27,labels[i]+' → '+labels[target[i]],'middle');});
 return out([['A、B、C 各去哪个原位置',target.map(i=>labels[i]).join('，')],['相应操作的行列式',ref?-1:1],['三次相同旋转的总角度 / °',360*rotate]],
 '在平面内，反射把逆时针方向改为顺时针。将反射与 120° 旋转交换顺序，带标签顶点的最终位置会改变。',svg('变换后的带标签三角形',body));
});
const parityAct=activity('先做两次旋转并交换次序，再做反演。对比哪些量只对 det(Q) 敏感。',[choice('transform','线性空间变换',groupModes,'空间反演'),num('shift','叠加 x 平移',-2,2,.25,0)],symmetryExperiment);
const irrepAct=activity('改变类型、通道重数与反演开关，逐项核对分量数和宇称。',[choice('type','同类通道的 irrep',['0e','0o','1o','1e','2e','2o'],'1o'),num('copies','重数 M',1,6,1,2),choice('operation','作用',['恒等','空间反演'],'空间反演')],s=>{
 const l=Number(s.type[0]),p=s.type[1]==='e'?1:-1,m=Number(s.copies),dim=2*l+1;
 const factor=s.operation==='空间反演'?p:1;
 const sample=Array.from({length:dim},(_,i)=>i+1);
 return out([['一个 irrep 的维度',dim],['共有的分量数 M(2ℓ+1)',m*dim],['反演宇称',p],['当前 D 的对角元',factor],['代表通道分量',vec(sample.map(x=>x*factor))]],
 '同一类型的每一个副本都有独立数据。具体空间反演在整个类型上乘以统一宇称；一般旋转会混合同一个副本中的分量。',
 grid('一个副本的示例分量', ['输入','输出'],sample.map((_,i)=>'q'+i),[sample,sample.map(x=>x*factor)]));
});
lessons8.push(
 lesson('8.1','从三角形认识群作用与复合','能用带标签顶点检查封闭、恒等、逆和复合，读懂变换先后顺序。','等边三角形转过 120° 后外轮廓重合，但 A 顶点到了哪里？保留标签，就能把一项几何操作读成一个置换。群作用把抽象操作变成对具体数据的操作。',
 ['记 r 为逆时针 120°，e 为不动。r³=e，所以 r⁻¹=r²。三次可能转动的任意复合仍是其中一次，结合律来自函数复合。','加入 s（过 A 与中心连线的镜面对称）后，有六种对称操作。s²=e，srs=r⁻¹，因此 rs 与 sr 通常不同。约定 (rs)X 先施行 s。','一个群可以同时作用在位置、方向和函数上。构型整体按 g 移动，而标签值需要根据物理定义采取相应变换。'],
 ['按原位置记 A=(1,0)，B 和 C 依次为 120°、240°。r 把 A→B、B→C、C→A；s 固定 A、交换 B 与 C。','计算 rs 作用于 A，sA=A 后 rA=B；而 srA=sB=C。跟踪一个有标记的点即可区别两个复合。'],
 ['群 group','作用 action','复合 composition','恒等元 identity','逆元 inverse'],
 quiz('只允许正三角形绕中心按 120° 的倍数旋转，一次 +120° 的逆是多少？',['再转 +120°','再转 +240°','必须做镜面反射'],1,['共转 240°，A 还没回到原位置。','120°+240°=360°，恢复每个顶点。','转动操作的逆仍是转动。']),groupAct,[src('01b','9292c0bf','什么是表示？')]),
 lesson('8.2','正交变换、欧氏群与同元素置换','能写出相对位置、极向量、轴向量和有向体积的变换。','整体转动分子时，固定实验室中的每个位置和力箭头都转动。反射只翻转一个方向，空间反演翻转所有方向。在三维二者都有 det Q=−1，但矩阵并不相同。',
 ['QᵀQ=I 的三维矩阵组成 O(3)。其中 det Q=+1 的子群为 SO(3)。再允许平移 t，坐标按 R′=QR+t 变换，得到 E(3)。','选接收中心 i，差 Rⱼ−Rᵢ 随 Q 转动，平移抵消。点积保持不变。叉积 (Qa)×(Qb)=det(Q)Q(a×b)；三重积再点乘 Qc 得 det(Q) 倍的原有向体积。','重排同元素原子的记录属于原子索引上的操作；对原子逐项输出随记录重排，体系总能量在对称模型中保持。数值测试时同步重排坐标、类型及对应标签。'],
 ['取 a=eₓ,b=eᵧ,c=e_z，有 a×b=e_z、有向体积 1。空间反演 Q=−I 后，两条键都变号，叉积仍为 +e_z，体积变为 −1。','关于 yz 面反射只翻 x。a′=−eₓ,b′=eᵧ，因此叉积为 −e_z。用 det(Q)Qe_z=−e_z 正好重建。'],
 ['正交群 O(3)','特殊正交群 SO(3)','欧氏群 E(3)','极向量 polar vector','轴向量 axial vector'],
 quiz('对两个极向量同时作空间反演，它们的叉积怎样变化？',['三个分量都变号','保持原值','变为零'],1,['叉积带额外行列式因子，两次负号抵消。','(−a)×(−b)=a×b，反演下为偶。','只有输入平行或有零向量才使叉积为零。']),parityAct,[src('01a','ce2a7fdd','欧几里得群及其子群'),src('01b','12aa98e5','宇称')]),
 lesson('8.3','用表示、直和与重数给特征标记类型','能从 M×ℓp 算出通道宽度，在反演实验中识别四种物理量。','给你一列长度为 6 的数，单看形状无法判断旋转后的新值。它可以是六个标量，也可以是两支三维极向量。表示指定对每个空间操作应如何作用于这些数据。',
 ['表示满足 D(g₁g₂)=D(g₁)D(g₂)。若变换总把某个真子空间映回自身，称其为不变子空间。在此处有限维正交表示中，可约表示可分解为不可约块的直和。','O(3) 的类型记 ℓp，每块有 2ℓ+1 个分量，p 记录空间反演作用的 ±1。重数 M 记录这个类型的独立副本数量；一般旋转在每个副本内混合分量。','0e 表示偶标量，0o 伪标量，1o 极向量，1e 轴向量。三维力随 Q 变换；两键叉积随 det(Q)Q 变换。角阶相同也可能带不同宇称。'],
 ['2×1o 有两个副本，每个 3 个分量，共 6。16×0e+8×1o 的总宽度为 16×1+8×3=40。','空间反演把 [0e 能量,1o 位移,1e 叉积,0o 有向体积] 依次乘 [+1,−1,+1,−1]；宇称标签指定的是空间反演。'],
 ['表示 representation','不可约表示 irrep','直和 direct sum','重数 multiplicity','宇称 parity'],
 quiz('一个 2e 通道和两个 1o 通道拼接，输出宽度是多少？',['5+2=7','5+2×3=11','2+2×1=4'],1,['“两个通道”各自有三个空间分量。','ℓ=2 对应 5 维，两个 ℓ=1 块共 6 维。','ℓ 的数值只决定维度公式中的阶数。']),irrepAct,[src('02a','c232fefc','16x0e + 8x1o'),src('02a','864169b5','伪标量与伪向量')])
);
export const lessons=[...lessons5,...lessons6,...lessons7,...lessons8];
export const labs=[
 {module:5,title:'同一段轨迹，两个泛化问题',task:'预先写下哪个划分更可能需要外推。切换划分，在验证集选两帧，记录其键长覆盖与最近训练帧间隔。最后才打开测试组，记录最近邻和均值两种预测的完整组误差。',activity:activity('同样 60 帧，逐帧打乱与连续的时间块使用同样数量的训练、验证、测试构型。',[splitMode(),choice('subset','评估组',['验证','测试']),num('row','所选组内样本（从 0 起）',0,11,1,0)],predictionSplit),checks:['能说出 36/12/12 三组各自用途。','用误差以外的证据解释两种划分的任务差异。','指出一种适用于独立轨迹或旋转副本的分组策略。']},
 {module:6,title:'沿坐标和参数两个方向求导',task:'在 d=0.5 Å 的构型计算能量、力和参数梯度，先只用能量再加入力监督。比较 SGD 与 Adam 的第一步，并说明在 d=0 时会发生什么。',activity:trainingAct,checks:['在模块默认设置下重建参考梯度 −0.53125。','说明每个残差的尺度和单位。','指出移动探针和更新参数各自影响的量。']},
 {module:7,title:'从边索引重建三原子的梯度力',task:'在纸上写出三条无序边及位移表。为原子 0 求两条边的力，再加和，选择 x、y 分量核对。观察缩小差分步长时误差怎样变化，并试写 torch.autograd.grad 调用。',activity:activity('逐原子、逐分量检查梯度。',triangleControls(),triangle),checks:['写出坐标、位移、总能量和力的 shape。','三条无序边各计一次，合力满足作用与反作用。','指出丢失坐标梯度的一种原因，例如在能量计算前将边长 detach。']},
 {module:8,title:'给四类几何量指定变换规则',task:'从 a、b、c 三个方向构造长度平方、相对位移、叉积和有向体积。先不看面板写出反演符号。然后交换旋转顺序并添加平移，记录哪些分量改变、哪些残差为零。',activity:parityAct,checks:['为四个量依次写出 0e、1o、1e、0o。','反射测试能排除将轴向量误当极向量的实现。','能用作用于同一个 a 的结果区分两种旋转复合。']}
];
