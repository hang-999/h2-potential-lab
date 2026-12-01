import {dot,norm,scale,sub,add,radians,fmt,vec,rotate,direction,harmonics,toLectureBasis,profile,legendre,decompose,cutoff,radiusEdges,chainGraph,propagate,model,forceFD} from './late-math.mjs';

const range=(key,label,min,max,step,value)=>({key,label,min,max,step,value});
const menu=(key,label,options,value=options[0])=>({key,label,options,value});
const activity=(prompt,controls,run)=>({prompt,controls,run});
const colors=['#237c91','#c66a27','#8b59a3'];
const tag=(label,inside)=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" viewBox="0 0 480 170" style="width:100%;display:block;color:inherit"><title>${label}</title>${inside}</svg>`;
const line=(x,y,u,v,stroke,w=2)=>`<path d="M ${x} ${y} L ${u} ${v}" stroke="${stroke}" stroke-width="${w}"/>`;
const txt=(x,y,s,color='currentColor')=>`<text x="${x}" y="${y}" fill="${color}" font-size="12">${s}</text>`;
function plot(label,functions,interval=[-Math.PI,Math.PI],yrange=[-2.5,2.5],cursor=null){
  const X=i=>25+430*i/120, Y=v=>132-110*(v-yrange[0])/(yrange[1]-yrange[0]);
  let body=line(25,Y(0),455,Y(0),'#87949b',1)+line(25,22,25,132,'#87949b',1);
  functions.forEach(([name,fn],k)=>{
    const pts=Array.from({length:121},(_,i)=>X(i)+','+Y(fn(interval[0]+(interval[1]-interval[0])*i/120))).join(' ');
    body+=`<polyline fill="none" stroke="${colors[k]}" stroke-width="2.5" points="${pts}"/>`+txt(25+k*145,158,name,colors[k]);
  });
  if(cursor!==null){const xx=25+430*(cursor-interval[0])/(interval[1]-interval[0]);body+=line(xx,22,xx,132,'#687783',1.5);functions.forEach(([,fn],i)=>{body+='<circle cx="'+xx+'" cy="'+Y(fn(cursor))+'" r="4.5" fill="'+colors[i]+'"/>';});}
  return tag(label,body);
}
const directionControls=[range('az','邻边方位角 / °',-180,180,5,30),range('el','邻边仰角 / °',-80,80,5,25)];
const lmaxControl=range('L','保留的最高角阶',0,2,1,1);
const waveControls=[range('phase','一阶波旋转角 / °',0,180,5,30),range('b','二阶波振幅',-1,1,0.1,0.6)];
export const fourier=activity('旋转一阶波。先猜测 cos 和 sin 两个读数中哪一个增大，再把二阶波调到零。',waveControls,({phase,b})=>{
  const p=radians(phase),f=t=>Math.cos(t-p)+b*Math.sin(2*t);
  const N=128,angles=Array.from({length:N},(_,i)=>2*Math.PI*i/N);
  const coeff=fn=>2/N*angles.reduce((s,t)=>s+f(t)*fn(t),0);
  const a=coeff(Math.cos),c=coeff(Math.sin),d=coeff(t=>Math.sin(2*t));
  return {metrics:[['一阶 cos 系数',fmt(a)],['一阶 sin 系数',fmt(c)],['二阶 sin 系数',fmt(d)],['一阶功率',fmt(a*a+c*c)]],explanation:'读数由 128 个等距角度上的投影求和得到。蓝线为原信号，橙线只使用两个一阶系数。',svg:plot('圆周信号和一阶重建',[['原信号 f(θ)',f],['一阶重建',t=>a*Math.cos(t)+c*Math.sin(t)]])};
});
export const sh=activity('将邻边从 +x 转到 +y，读出完整的 1、3、5 个实分量，再改为非零仰角。',[...directionControls.map(c=>({...c,value:0})),menu('basis','分量约定',['e3nn 实基 · component','讲稿基序 · component','讲稿基序 · integral'])],({az,el,basis})=>{
  const u=direction(az,el),native=harmonics(u),Y=basis.startsWith('e3nn')?native:toLectureBasis(native,basis.endsWith('integral')),flat=Y.flat();
  const labels=basis.startsWith('e3nn')?['s','p_x','p_y','p_z','xz','xy','3y²−1','yz','z²−x²']:['s','p_y','p_z','p_x','xy','yz','3z²−1','xz','x²−y²'];
  const body=flat.map((v,i)=>{
    const x=30+i*49;
    return line(x,83,x,83-25*v,colors[i===0?0:i<4?1:2],12)+txt(x-12,151,labels[i].replace(/p_([xyz])/,'p<tspan baseline-shift="sub" font-size="9">$1</tspan>'));
  }).join('');
  const order=basis.startsWith('e3nn')?'p 按 x,y,z，d 按 xz,xy,3y²−1,yz,z²−x²。':'p 按 y,z,x，d 按 xy,yz,3z²−1,xz,x²−y²。讲稿的绘图轮廓按各自峰值缩放。';
  return {metrics:[['单位方向 xyz',vec(u)],['Y⁰',vec(Y[0])],['Y¹',vec(Y[1])],['Y²',vec(Y[2])],['各阶分量平方和',vec(Y.map(a=>dot(a,a)))]],explanation:order+' component 下各阶平方和为 2ℓ+1；integral 下各项整体除以 √(4π)。',svg:tag('球谐分量的有符号柱图',line(15,83,460,83,'#87949b',1)+body)};
});
function densityGraphic(d,k,L,co){
  // A front hemisphere disk, oriented in fixed lab coordinates. Sample values have a shared scale.
  let body='';
  for(const [cx,reconstructed] of [[127,false],[350,true]]){
    for(let y=-16;y<=16;y++)for(let x=-16;x<=16;x++){
      const nx=x/16,ny=y/16,rr=nx*nx+ny*ny;
      if(rr>1)continue;
      const cosine=dot([nx,ny,Math.sqrt(Math.max(0,1-rr))],d);
      const value=reconstructed?co.slice(0,L+1).reduce((s,b,l)=>s+(2*l+1)*b*legendre(l,cosine),0):Math.exp(k*(cosine-1));
      const opacity=Math.min(1,0.16+0.84*Math.abs(value));
      body+=`<rect x="${cx+4*x}" y="${76-4*y}" width="4.2" height="4.2" fill="${value<0?colors[1]:colors[0]}" opacity="${opacity.toFixed(2)}"/>`;
    }
  }
  return tag('同一固定视角的前半球密度，左为原函数，右为投影重建',body+txt(85,161,'原密度 · 正面')+txt(306,161,'截断重建 · 正面'));
}
export const density=activity('改变密度团方向、尖锐度和最高角阶，观察固定实验室坐标系中的投影与截断重建。',[...directionControls,lmaxControl,range('k','密度集中度 κ',1,10,0.5,4)],({az,el,L,k})=>{
  const d=direction(az,el),b=profile(k),c=harmonics(d).map((y,l)=>scale(y,b[l]));
  return {metrics:[['ℓ=1 系数',vec(c[1])],['ℓ=2 系数',vec(c[2])],['ℓ=0,1,2 自功率',vec(c.map(a=>dot(a,a)),5)],['峰顶截断重建',fmt(b.slice(0,+L+1).reduce((s,x,l)=>s+(2*l+1)*x,0))]],explanation:'角向教学密度 ρ(n)=exp[κ(n·d−1)]。以球面平均为内积，系数为 bℓYℓm(d)，bℓ 由一维积分求得。蓝色为正、橙色为负，左右用同一色阶。截断展开可有负旁瓣。',svg:densityGraphic(d,k,+L,b)};
});
function grid(matrix,label,axis=['x','y','z']){
  let b='';
  for(let j=0;j<3;j++)b+=txt(98+j*98,18,axis[j]);
  matrix.forEach((row,i)=>{
    b+=txt(48,48+i*39,axis[i]);
    row.forEach((v,j)=>{b+=`<rect x="${75+98*j}" y="${27+39*i}" width="88" height="31" rx="5" fill="${v<0?colors[1]:colors[0]}" opacity="${0.14+0.38*Math.min(1,Math.abs(v))}"/>`+txt(94+98*j,48+39*i,fmt(v,2));});
  });
  return tag(label,b+txt(75,161,label));
}
const tpControls=[range('turn','第二向量额外转角 / °',-180,180,5,0),menu('pair','输入通道',['两条不同通道','同一通道','交换两通道']),menu('part','观察的矩阵',['乘积','迹部分','反对称','对称无迹'])];
export const tensor=activity('按讲稿 (y,z,x) 基读取两条通道。选择交换或自外积，追踪乘积表怎样改变。',tpControls,({turn,pair,part})=>{
  // PPT (y,z,x): u=(1,0,0), v=(1,1,0). Laboratory xyz below.
  const a=[0,1,0],b=rotate([0,1,1],turn);
  const [u,v]=pair==='同一通道'?[a,a]:pair==='交换两通道'?[b,a]:[a,b];
  const res=decompose(u,v),ord=[1,2,0];
  const m={'乘积':res.product,'迹部分':res.isotropic,'反对称':res.anti,'对称无迹':res.traceless}[part];
  const display=ord.map(i=>ord.map(j=>m[i][j]));
  return {metrics:[['u 与 v · 按 y,z,x',vec(ord.map(i=>u[i]))+' / '+vec(ord.map(i=>v[i]))],['0e 归一化投影',fmt(res.coupled[0])],['1e 三分量',vec(res.coupled.slice(1,4))],['2e 五分量',vec(res.coupled.slice(4))]],explanation:'矩阵行来自第一个向量、列来自第二个。P47 的 CG 系数按讲稿正交实基排列；1e 输出等于叉积按 y,z,x 排列后除以 √2。',svg:grid(display,part+' · 行 u / 列 v',['y','z','x'])};
});
export const gate=activity('让同一向量分别走“先转后算”和“先算后转”两条路。选一个能使差值显著的角度。',[range('angle','绕 z 轴旋转 / °',0,360,5,90),menu('method','非线性',['逐分量 ReLU','偶标量门控'])],({angle,method})=>{
  const v=[1,-2,0],f=w=>method==='逐分量 ReLU'?w.map(x=>Math.max(0,x)):scale(w,1/(1+Math.exp(-dot(w,w)/5)));
  const left=f(rotate(v,angle)),right=rotate(f(v),angle);
  return {metrics:[['f(Rv)',vec(left)],['R f(v)',vec(right)],['欧氏残差',fmt(norm(sub(left,right)),8)]],explanation:'门控 g=σ(‖v‖²/5) 在旋转前后相等。逐分量 ReLU 沿固定坐标轴截断；某一个角度偶然重合，仍要换角度复核。',svg:arrows([left,right],['先转后算','先算后转'])};
});
function arrows(vs,labels){
  const max=Math.max(0.01,...vs.map(norm)),s=48/max;
  return tag('向量的 xy 投影',vs.map(([x,y],i)=>{const cx=122+i*225,cy=78;
    return line(cx-62,cy,cx+62,cy,'#87949b',1)+line(cx,cy-56,cx,cy+56,'#87949b',1)+line(cx,cy,cx+s*x,cy-s*y,colors[i],4)+`<circle cx="${cx+s*x}" cy="${cy-s*y}" r="4.5" fill="${colors[i]}"/>`+txt(cx-42,154,labels[i]);
  }).join(''));
}
function graphDrawing(pos,edges,labels,selected=0){
  const max=Math.max(3.5,...pos.map(p=>p[0])),x=v=>33+405*v/max,y=v=>79-v*28;
  let b='';
  for(const {i,j,shift} of edges)if(i<j)b+=`<path d="M ${x(pos[i][0])} ${y(pos[i][1])} L ${x(pos[j][0])} ${y(pos[j][1])}" stroke="${colors[0]}" stroke-width="3" ${shift?'stroke-dasharray="5 4"':''}/>`;
  pos.forEach((p,i)=>{b+=`<circle cx="${x(p[0])}" cy="${y(p[1])}" r="11" fill="${i===selected?colors[1]:colors[0]}"/>`+txt(x(p[0])-11,y(p[1])+33,labels[i]);});
  return tag('原子和当前连接；虚线表示跨胞邻边',b);
}
export const graph=activity('比较同一组位置的三种连边规则。周期模式中沿 x 方向重复长度为 4 Å 的晶胞。',[range('x','三号原子坐标 x / Å',1.6,2.6,0.05,2),range('rc','半径 / Å',0.6,1.95,0.05,1.3),menu('kind','建图规则',['半径图','周期半径图','给定化学键'])],({x,rc,kind})=>{
  const pos=[[0.15,0,0],[1.1,0.2,0],[x,0,0],[3.7,0.1,0]];
  const edges=kind==='给定化学键'?[[0,1],[1,0],[1,2],[2,1],[2,3],[3,2]].map(([i,j])=>({i,j,r:norm(sub(pos[j],pos[i])),shift:0})):radiusEdges(pos,rc,kind==='周期半径图'?4:0);
  const inbound=edges.filter(e=>e.i===0);
  return {metrics:[['有向边数',edges.length],['一号原子邻居',inbound.map(e=>'#'+(e.j+1)).join('、')||'无'],['一号入边距离 / Å',inbound.map(e=>fmt(e.r,3)).join('、')||'—'],['对应镜像偏移 nx',inbound.map(e=>e.shift).join('、')||'—']],explanation:'i 接收，j 发送；几何边 rᵢⱼ=Rⱼ+Hn−Rᵢ 指向发送原子的镜像。有向边成对出现。半径小于半晶胞，最小镜像在此例足够。',svg:graphDrawing(pos,edges,['1','2','3','4'])};
});
export const filter=activity('把邻居缓慢移过截断线，同时查看中央角度项和这条入边的径向权重。',[range('r','入边长度 / Å',0.6,2.4,0.02,1.4),range('angle','三元组中心角 / °',30,150,5,90),menu('kind','截断方式',['余弦','五次包络','硬截断'])],({r,angle,kind})=>{
  const rc=2,w=x=>Math.exp(-2*(x-1)**2)*cutoff(x,rc,kind),c=Math.cos(radians(angle));
  return {metrics:[['高斯径向基',fmt(Math.exp(-2*(r-1)**2))],['截断包络',fmt(cutoff(r,rc,kind))],['消息 w(r)hⱼ，hⱼ=2',fmt(2*w(r))],['角通道 w(r)w(1)(1+cosθ)',fmt(w(r)*w(1)*(1+c))]],explanation:'曲线横轴为 r / Å，截断位于 2 Å。改变角度只改变三元组通道；另一条边固定在 1 Å。',svg:plot('截断与径向过滤权重',[['包络 u(r)',x=>cutoff(x,rc,kind)],['过滤权重 w(r)',w],['角通道',x=>w(x)*w(1)*(1+c)]],[0.6,2.4],[-0.05,1.55],r)};
});
export const rounds=activity('只移动距一号原子两跳的三号原子，观察一号的第一轮与第二轮特征。',[range('x','三号原子 x / Å',1.8,2.3,0.05,2),range('t','当前轮次',0,2,1,2)],({x,t})=>{
  const g=chainGraph(x),H=propagate(g,2),e=g.edges.find(({i,j})=>i===0&&j===1);
  return {metrics:[['四个节点 h⁽ᵗ⁾',vec(H[t])],['一号 h⁽¹⁾',fmt(H[1][0])],['一号 h⁽²⁾',fmt(H[2][0])],['第二轮 2→1 入边消息',fmt(H[1][1]*cutoff(e.r,g.rc))]],explanation:'取 hᵢ⁽ᵗ⁺¹⁾=hᵢ⁽ᵗ⁾+Σⱼu(rᵢⱼ)hⱼ⁽ᵗ⁾。同一轮全部节点使用上一轮的状态。这里是可手算的标量教学规则，归一化取 1。',svg:graphDrawing(g.pos,g.edges,H[t].map(y=>fmt(y,2)))};
});
export const descriptor=activity('保持 r₁=r₂=1 Å，仅改变两条中心键的夹角。比较一个径向量与两种含角度的收缩。',[range('angle','邻居夹角 / °',15,165,5,90),range('spin','整体绕 z 轴 / °',0,180,5,0)],({angle,spin})=>{
  const u=direction(spin),v=direction(+spin+ +angle),c=dot(u,v),fc=cutoff(1,3);
  const rjk=norm(sub(u,v)),g4=(1+c)*Math.exp(-0.2*(2+rjk*rjk))*fc*fc*cutoff(rjk,3);
  const A=add(u,v),Y=harmonics(u)[1].map((x,i)=>x+harmonics(v)[1][i]); 
  return {metrics:[['ACSF G₂（η=1，Rₛ=1）',fmt(2*fc)],['G₄ 单个无序对贡献',fmt(g4)],['密度一阶自功率',fmt(dot(Y,Y))],['ACE 向量通道 A·A',fmt(dot(A,A))]],explanation:'G₄ 取 ζ=λ=1、η=0.2。本例把密度限制在一个径向壳，按两个点方向相加，展示 SOAP 功率谱中的角向自收缩。径向壳固定为权重 1；完整高斯密度与径向积分可进入 SOAP 实验。',svg:arrows([u,v],['邻边 1 · xy','邻边 2 · xy'])};
});
export const architecture=activity('考察同一中心处可以形成哪些类型的量。独立改变角阶、关联阶和传播轮数，逐项比较。',[range('l','最高角阶 ℓ',0,2,1,1),range('nu','密度因子数 ν',1,3,1,2),range('t','节点传播轮数',1,2,1,1),range('angle','两键夹角 / °',30,150,5,60)],({l,nu,t,angle})=>{
  const u=[1,0,0],v=direction(angle),Y=harmonics(u).map((y,k)=>add(y,harmonics(v)[k])),g=chainGraph(2);
  const vPower=l>=1?dot(Y[1],Y[1]):null, quad=l>=2?dot(Y[2],Y[2]):null;
  const rhs=nu===1?'A₀':nu===2?'A₀²':'A₀³';
  return {metrics:[['直接和的分量数',(l+1)**2],['中心偶标量 '+rhs,fmt(Y[0][0]**nu)],['1o⊗1o→0e 自收缩',vPower!==null&&nu>=2?fmt(vPower):'需 ℓ≥1、ν≥2'],['2e⊗2e→0e 自收缩',quad!==null&&nu>=2?fmt(quad):'需 ℓ≥2、ν≥2'],['辅助四原子链一号特征',fmt(propagate(g,t)[t][0])]],explanation:'前四项来自两邻居的局域密度，末项单独来自四原子链传播。提高 ν 增加同一环境中可相乘的因子；提高轮数允许跨节点传递。',svg:tag('角阶、局部关联阶与链上传播范围',txt(18,22,'球谐分量 ℓ ≤ '+l)+Array.from({length:(l+1)**2},(_,i)=>'<circle cx="'+(28+19*i)+'" cy="44" r="6" fill="'+colors[i<1?0:i<4?1:2]+'"/>').join('')+txt(240,22,'局域密度乘积')+txt(240,49,Array(nu).fill('A').join(' × '))+txt(22,81,'夹角 '+angle+'° · 两键')+line(69,135,113,135,colors[0],3)+line(69,135,69+44*v[0],135-44*v[1],colors[1],3)+txt(240,81,'四原子链 · '+t+' 轮依赖')+[0,1,2,3].map(i=>(i?line(254+43*(i-1),127,254+43*i,127,'#87949b',2):'')+'<circle cx="'+(254+43*i)+'" cy="127" r="9" fill="'+(i<=t?colors[0]:'#87949b')+'"/>'+txt(249+43*i,153,String(i+1))).join(''))};
});
export const forces=activity('选择构型、变换和差分步长，检验三原子能量、向量特征及三个力的变换规律。',[range('r','第一条键 / Å',0.75,1.35,0.025,1.15),range('a','两键夹角 / °',50,145,5,110),menu('op','验证变换',['旋转 90°','平移','空间反演','同元素重排']),range('h','差分步长 10⁻ᵏ Å',2,9,1,5)],({r,a,op,h})=>{
  const base=[[0,0,0],[r,0,0],scale(direction(a),1.08)],result=model(base);
  const linear=v=>op==='旋转 90°'?rotate(v,90):op==='空间反演'?scale(v,-1):v.slice();
  const perm=op==='同元素重排'?[0,2,1]:[0,1,2];
  const pt=perm.map(i=>add(linear(base[i]),op==='平移'?[0.8,-1,0.3]:[0,0,0]));
  const actual=model(pt),fd=forceFD(pt,10**(-h));
  return {metrics:[['Eᵣ + E角 / eV',fmt(actual.radial)+' + '+fmt(actual.angular)],['合计 E / eV',fmt(actual.energy)],['变换前后能量差 / eV',fmt(actual.energy-result.energy,10)],['向量通道 A：前 → 后',vec(result.A)+' → '+vec(actual.A)],['A 的变换残差',norm(sub(actual.A,linear(result.A))).toExponential(2)],['三个力 F₀, F₁, F₂ / (eV/Å)',actual.forces.map(v=>vec(v)).join('；')],['力变换最大残差 / (eV/Å)',Math.max(...actual.forces.map((v,i)=>norm(sub(v,linear(result.forces[perm[i]]))))).toExponential(2)],['差分核对最大误差 / (eV/Å)',Math.max(...fd.map((v,i)=>norm(sub(v,actual.forces[i])))).toExponential(2)]],explanation:'等变通道 A=û₁+û₂。能量为两项径向弹簧能加 0.15 eV·A·A。所有力用同一能量的解析梯度计算，最后一项独立使用中心差分核验。箭头显示变换后的两支邻居力。',svg:arrows(actual.forces.slice(1),['F₁ 的 xy 投影','F₂ 的 xy 投影'])};
});
