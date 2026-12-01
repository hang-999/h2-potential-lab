import {chainGraph,propagate,profile,legendre,decompose,model,forceFD,dot,rotate,scale,norm,sub,direction} from './late-math.mjs';
const range=(key,label,min,max,step,value)=>({key,label,min,max,step,value});
const menu=(key,label,options)=>({key,label,options,value:options[0]});
const rounded=x=>Math.abs(x)<1e-13?'0':Number(x.toPrecision(6)).toString();
const result=(labels,values,units,explanation,extra=[])=>{
 const max=Math.max(...values.map(Math.abs),1e-15);
 const rows=values.map((v,i)=>{const y=29+i*29,w=99*Math.abs(v)/max;return '<text x="8" y="'+y+'" fill="currentColor" font-size="12">'+labels[i]+'</text><line x1="245" y1="'+(y-12)+'" x2="245" y2="'+(y+2)+'" stroke="#87949b"/><rect x="'+(v<0?245-w:245)+'" y="'+(y-11)+'" height="11" width="'+w+'" fill="'+(v<0?'#c66a27':'#237c91')+'"/><text x="451" text-anchor="end" y="'+y+'" fill="currentColor" font-size="12">'+rounded(v)+'</text>';});
 return {svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 '+(42+29*values.length)+'" role="img" aria-label="'+units+'"><title>'+units+'</title>'+rows.join('')+'<text x="8" y="'+(32+29*values.length)+'" fill="currentColor" font-size="12">'+units+'</text></svg>',metrics:[...labels.map((l,i)=>[l,rounded(values[i])]),...extra],explanation};
};
const activities={
6:{
title:'比较两种优化器的完整轨迹',task:'同一参数初值和同一损失，从第一步一直推进到第八步。先算两个初始更新，再观察两条轨迹会不会相交。',checks:['由 L=(w−2)²/2 写出 g=w−2。','由偏差修正推得 Adam 首步约为 η·sign(−g)。','改变初值并重新比较第八步，不根据第一步判断哪种优化器更好。'],
controls:[range('w','参数初值',-2,4,.25,0),range('lr','学习率',.05,.5,.05,.2),range('steps','已执行更新数',1,8,1,1)],run({w,lr,steps}){let sg=w,ad=w,m=0,v=0;for(let t=1;t<=steps;t++){sg-=lr*(sg-2);const g=ad-2;m=.9*m+.1*g;v=.999*v+.001*g*g;ad-=lr*(m/(1-.9**t))/(Math.sqrt(v/(1-.999**t))+1e-8);}return result(['SGD 参数','Adam 参数','最优参数'],[sg,ad,2],'参数 w（无量纲）','两条轨迹每一步都重新计算各自的梯度。两种方法采用相同初值、目标和学习率。',[['SGD / Adam 损失',rounded((sg-2)**2/2)+' / '+rounded((ad-2)**2/2)]]);}
},
7:{
title:'按边归并力，并检出双计数',task:'把同一组三原子力分别沿无序边和双向边计算。试着漏掉双向边的 1/2 因子，用独立差分找出错误。',checks:['每条无序边只贡献一次 k‖d‖²/2。','双向计数应乘 1/2。','检验仅看总合力能否发现双计数。'],
controls:[range('x','第三个原子的 x / Å',-.8,1.4,.1,.4),menu('count','边求和',['无序边一次','双向边乘 1/2','双向重复计数']),range('atom','检查原子',0,2,1,0)],run({x,count,atom}){const p=[[0,0],[1,.2],[x,1]],k=2,energy=q=>{let s=0;for(let i=0;i<3;i++)for(let j=0;j<i;j++)s+=k*((q[i][0]-q[j][0])**2+(q[i][1]-q[j][1])**2)/2;return s;};const h=1e-5,fd=[-1,1].map(sign=>energy(p.map((v,i)=>[v[0]+(i===atom?sign*h:0),v[1]]))),ref=(fd[0]-fd[1])/(2*h),exact=p.reduce((s,v)=>s+k*(v[0]-p[atom][0]),0),calc=count==='双向重复计数'?2*exact:exact;return result(['边贡献求和','参考能量差分','两者之差'],[calc,ref,calc-ref],'所选原子 Fₓ / (eV/Å)','总合力为零可检验成对反作用，但漏掉 1/2 时成对的力同时翻倍，仍会通过此项检查。',[['参考能量 / eV',rounded(energy(p))]]);}
},
8:{
title:'用反射识别极向量与轴向量',task:'为两个方向的叉积分别试配三种变换规则。先转动、再反射，用多组构型上的残差判断哪些检查能排除错配。',checks:['专有旋转下两种向量都按 Qv 作用。','加入行列式为 −1 的变换后，比较按 Q 和按 det(Q)Q 预测的残差。','两方向平行时所有叉积为零，单一零样本无法区分规则。'],
controls:[range('a','两键夹角 / °',0,180,5,60),menu('rule','候选变换',['按 Qv','按 det(Q) Qv','保持三个分量']),range('t','绕 x 转动 / °',0,180,5,60)],run({a,rule,t}){const c=Math.cos(t*Math.PI/180),s=Math.sin(t*Math.PI/180),u=[1,0,0],v=direction(a),cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],a0=cross(u,v),values=[false,true].map(ref=>{const Q=([x,y,z])=>[ref?-x:x,c*y-s*z,s*y+c*z],measured=cross(Q(u),Q(v)),expected=rule==='保持三个分量'?a0:scale(Q(a0),rule==='按 det(Q) Qv'&&ref?-1:1);return norm(sub(measured,expected));});return result(['转动残差','转动后镜像残差'],values,'叉积变换残差 ‖实际−候选‖','用相同两键检验两种群操作。实际值每次从变换后的两键重新做叉积，候选值从原叉积按所选规则得到。',[['原叉积模长',rounded(norm(a0))]]);}
},
9:{
title:'比较角密度的三种截断重建',task:'对同一个轴对称角密度比较三个最高角阶的全角域误差，再检查单点误差能否代表全域。',checks:['用球面平均定义均方误差。','改变密度集中度，报告最高角阶变化对全域误差的影响。','找出某个方向，验证局部误差与全域趋势可不同。'],
controls:[range('k','密度集中度 κ',1,10,.5,4),range('t','探针 cos θ',-1,1,.05,.5)],run({k,t}){const b=profile(k),rho=x=>Math.exp(k*(x-1)),recon=(L,x)=>b.slice(0,L+1).reduce((s,v,l)=>s+(2*l+1)*v*legendre(l,x),0),errors=[0,1,2].map(L=>Math.sqrt(Array.from({length:256},(_,i)=>-1+2*(i+.5)/256).reduce((s,x)=>s+(recon(L,x)-rho(x))**2,0)/256));return result(['ℓ ≤ 0','ℓ ≤ 1','ℓ ≤ 2'],errors,'球面 RMSE（无量纲）','绘图使用 256 个 cosθ 中点，等价于对轴对称密度按球面面积平均。探针独立读取一个方向。',[['探针参考密度',rounded(rho(t))],['三个截断的探针残差',[0,1,2].map(l=>rounded(recon(l,t)-rho(t))).join(' / ')]]);}
},
10:{
title:'核对正交耦合的范数与交换对称性',task:'让两条向量从平行转到正交，测量三个不可约块各占多少平方范数。手算交换输入前后的反对称块变化。',checks:['三块平方范数和等于 ‖u‖²‖v‖²。','交换 u、v 后 1e 反号，0e 与 2e 保持。','自外积的 1e 块为零，仍可有 2e。'],
controls:[range('a','两向量夹角 / °',0,180,5,90),range('r','第二向量长度',.2,2,.1,1),menu('operation','输入操作',['原顺序','交换输入','同一向量自乘'])],run({a,r,operation}){let u=[1,0,0],v=scale(direction(a),r);if(operation==='交换输入')[u,v]=[v,u];else if(operation==='同一向量自乘')v=u;const b=decompose(u,v).coupled,parts=[[b[0]],b.slice(1,4),b.slice(4)].map(x=>dot(x,x));return result(['0e','1e','2e'],parts,'各块 Frobenius 平方范数','三组均采用正交归一基，交换操作可以改变分量符号但不改变各组的范数。',[['平方范数重建残差',rounded(parts.reduce((s,v)=>s+v,0)-dot(u,u)*dot(v,v))],['按 y,z,x 的 1e 分量',b.slice(1,4).map(rounded).join(' / ')]]);}
},
11:{
title:'用单点扰动测量逐轮感受野',task:'冻结同一幅图，只改变一个节点的初始特征。比较第 0、1、2 轮的中心读数，独立判断影响何时首次到达。',checks:['记录扰动节点与中心之间的最短路长度。','同轮读取旧状态，首个非零差值应与图距离一致。','把扰动移到三跳处，核对两轮时仍无影响。'],
controls:[range('source','被扰动的节点（从 1 起）',1,4,1,3),range('delta','初始特征增量',-3,3,.25,1),range('receiver','读取中心（从 1 起）',1,4,1,1)],run({source,delta,receiver}){const g=chainGraph(2),x=[1,2,3,4],y=x.slice();y[source-1]+=delta;const A=propagate(g,2,x),B=propagate(g,2,y),ds=A.map((h,i)=>B[i][receiver-1]-h[receiver-1]);return result(['初始差值','第一轮差值','第二轮差值'],ds,'中心节点特征变化','两次计算复用相同边和余弦截断权重。仅扰动一项输入，输出的差就直接测量这个节点的影响。',[['两节点图距离',Math.abs(source-receiver)]]);}
},
12:{
title:'为三原子势设计能检出错误的验收组',task:'对同一模型选择一个故意有错的力读出，分别检验总合力、等变性与能量差分，判断哪个检验能够发现错误。',checks:['列出旋转协变性、平移动量守恒和能量一致性三项要求。','整体反转力时，总合力与等变残差均可通过。','逐分量截断力后，旋转残差可检出固定轴偏好。'],
controls:[range('a','夹角 / °',40,145,5,95),range('t','整体转角 / °',0,170,5,55),menu('rule','力读出',['解析负梯度','整体反号','逐分量 ReLU'])],run({a,t,rule}){const p=[[0,0,0],[1.2,0,0],scale(direction(a),.95)],q=p.map(v=>rotate(v,t)),transform=F=>F.map(v=>rule==='解析负梯度'?v:rule==='整体反号'?scale(v,-1):v.map(x=>Math.max(0,x))),f=transform(model(p).forces),g=transform(model(q).forces),fd=forceFD(q),sum=g.reduce((x,v)=>x.map((s,i)=>s+v[i]),[0,0,0]);return result(['总合力范数','最大旋转残差','最大负梯度残差'],[norm(sum),Math.max(...g.map((v,i)=>norm(sub(v,rotate(f[i],t))))),Math.max(...g.map((v,i)=>norm(sub(v,fd[i]))))],'误差 / (eV/Å)','每次独立重算旋转后的构型和参考能量中心差分。对照三种读出结果，避免用单个检验推断模型全部正确。',[['能量旋转残差 / eV',rounded(model(q).energy-model(p).energy)]]);}
}
};
export function integratedLab(module) {
 const next=activities[module];
 const {title,task,checks,controls,run}=next;
 return {module,title,task,checks,activity:{prompt:task,controls,run}};
}

