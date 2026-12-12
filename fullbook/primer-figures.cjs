// Original textbook figures. Coordinates are physical values in the example;
// axes, labels and captions are shared by the two language editions.
const ink='currentColor', blue='var(--pf-blue,#216083)',orange='var(--pf-red,#a94b26)';
const green='var(--pf-green,#256856)';
const t=(x,y,s,anchor='start',size=15,color=ink)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" fill="'+color+'">'+s+'</text>';
const line=(x,y,X,Y,color=ink,width=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+color+'" stroke-width="'+width+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
function arrow(x,y,X,Y,color) {
  const a=Math.atan2(Y-y,X-x),point=p=>[X-8*Math.cos(a+p),Y-8*Math.sin(a+p)].join(',');
  return line(x,y,X,Y,color,2.4)+'<polygon fill="'+color+'" points="'+[[X,Y].join(','),point(.43),point(-.43)].join(' ')+'"/>';
}
const atom=(x,y,s,col=blue)=>'<circle cx="'+x+'" cy="'+y+'" r="14" fill="var(--pf-paper,white)" stroke="'+col+'" stroke-width="2.5"/>'+t(x,y+5,s,'middle',13,col);
const rule=y=>line(12,y,348,y,'currentColor',.7,'3 4');
const box=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="none" stroke="currentColor" stroke-opacity=".36"/>';
const caption=(lang,zh,en)=>'<figcaption>'+(lang==='zh'?zh:en)+'</figcaption>';
function plot1(l){
 const z=l==='zh',k=65,x=106,y=119,X=x+.8*k,Y=y-1.2*k;
 const forces=[[-.4,.4,0],[.4,0,0],[0,-.4,0]];
 const forceArrows=[[x,y],[X,y],[x,Y]].map(([cx,cy],i)=>{
   const [fx,fy]=forces[i], offset=16/Math.hypot(fx,fy);
   const sx=cx+fx*offset,sy=cy-fy*offset;
   return arrow(sx,sy,sx+fx*87.5,sy-fy*87.5,orange);
 }).join('');
 const formatForce=row=>'('+row.map(v=>v<0?'−'+Math.abs(v):v>0?'+'+v:'0').join(', ')+')';
 return line(x,y,X,y,blue)+line(x,y,x,Y,blue)+forceArrows
 +atom(x,y,'O')+atom(X,y,'Hₐ')+atom(x,Y,'Hᵦ')+t(X+58,y+4,'+0.4 x','start',15,orange)+t(x+21,Y+35,'−0.4 y','start',15,orange)
 +t(x-53,y-47,'F₀','end',15,orange)
 +arrow(283,112,327,112,ink)+arrow(283,112,283,68,ink)+t(337,117,'x')+t(283,58,'y','middle')
 +t(12,162,z?'行 i':'Row i')+t(83,162,z?'坐标 / Å':'Position / Å')+t(220,162,z?'力 / (eV/Å)':'Force / (eV/Å)')+rule(170)
 +['0  O','1  Hₐ','2  Hᵦ'].map((s,i)=>t(12,195+i*26,s)+t(83,195+i*26,['(0, 0, 0)','(0.8, 0, 0)','(0, 1.2, 0)'][i])+t(220,195+i*26,formatForce(forces[i]))).join('');
}
function plot2(l){
 const z=l==='zh';
 return t(12,23,z?'按键排列的输入':'Bond-wise inputs')+t(197,23,z?'两列共享的隐藏通道':'Hidden channels')+box(10,35,137,72)+box(186,35,160,72)
 +t(19,62,'Hₐ   x = −1')+t(19,94,'Hᵦ   x = +1')+arrow(150,70,181,70,blue)+t(198,62,'0.3133     1.3133')+t(198,94,'1.3133     0.3133')
 +t(12,141,z?'每行求和并减去 2 ln 2':'Row sum minus 2 ln 2')+t(12,169,'Bₐ = Bᵦ = 0.240229','start',18,blue)
 +rule(188)+t(12,218,'Ê = 0.2(Bₐ + Bᵦ) eV = 0.096092 eV')+t(12,251,'−∂Ê/∂rₐ = +0.462117 eV/Å','start',16,green)+t(12,280,'∂L/∂w = +0.00773134','start',16,orange);
}
function plot3(l){
 const z=l==='zh';
 return t(12,22,z?'非周期半径图 · 截断 1.4 Å':'Radius graph · cutoff 1.4 Å')+
 arrow(115,70,115,122,blue)+arrow(96,122,96,70,orange)+arrow(123,135,153,135,orange)+arrow(153,153,123,153,blue)+
 atom(106,48,'Hᵦ')+atom(106,144,'O')+atom(170,144,'Hₐ')+
 line(115,61,161,131,ink,1,'3 5')+t(155,79,'1.442 Å')+t(219,134,'(j,i) = (1,0)')+t(219,157,'dₓ = −0.8 Å','start',15,blue)+
 rule(179)+t(12,207,z?'开启 x 方向周期 · L = 2 Å':'Periodic x direction · L = 2 Å')+
 line(35,248,320,248,ink,1)+atom(65,248,'Hₐ')+atom(213,248,'O')+atom(311,248,'Hₐ')+arrow(81,245,195,245,blue)+arrow(294,246,230,246,blue)
 +t(65,285,'n = −1','middle')+t(311,285,'n = 0','middle')+t(133,232,'+1.2 Å','middle',14,blue)+t(261,232,'−0.8 Å','middle',14,blue);
}
function plot4(l){
 const z=l==='zh';
 return t(12,23,z?'O 的两条入边 · 读取旧值':'Incoming messages to O use old values')+
 atom(40,73,'Hₐ')+atom(40,131,'Hᵦ')+atom(169,102,'O')+arrow(55,77,153,99,blue)+arrow(55,128,153,105,green)+
 t(87,75,'0.9','middle',16,blue)+t(88,142,'0.1','middle',16,green)+t(200,98,'2 + 0.9 + 0.1')+t(200,123,'= 3.0','start',20,orange)+
 rule(160)+t(12,187,z?'轮次':'Round')+t(99,187,'O')+t(160,187,'Hₐ')+t(225,187,'Hᵦ')+t(285,187,'Ê / eV')+
 [['0','2','1','1','—'],['1','3.0','2.8','1.2','0.140'],['2','5.64','5.5','1.5','0.2528']].map((row,i)=>row.map((s,j)=>t([12,99,160,225,285][j],215+i*30,s,'start',15,i===2?green:ink)).join('')).join('');
}
const refEnergy=r=>(r-1)**2+.04;
function graphEnergy(r){
 const d=Math.hypot(r,1.2),f=x=>Math.max(1.4-x,0)**2/.04;
 return .02*(4+.1*(3*f(r)+3*f(1.2)+2*f(d)));
}
function graphForce(r){
 const d=Math.hypot(r,1.2);
 return .004/.04*(3*Math.max(1.4-r,0)+2*Math.max(1.4-d,0)*r/d);
}
function plot5(l){
 const z=l==='zh',x=r=>46+(r-.45)/.85*288,y=e=>205-e/.39*163;
 const curve=(fn,col,pattern,scale=y)=>'<polyline fill="none" stroke="'+col+'" stroke-width="2.6" '+(pattern?'stroke-dasharray="6 3"':'')+' points="'+Array.from({length:120},(_,i)=>{const r=.45+.85*i/119;return x(r).toFixed(2)+','+scale(fn(r)).toFixed(2)}).join(' ')+'"/>';
 const forceY=f=>330-60*f,threshold=x(Math.sqrt(1.4**2-1.2**2));
 return '<rect x="'+x(.8)+'" y="37" width="'+(x(1.2)-x(.8))+'" height="168" fill="'+blue+'" opacity=".1"/>'+t(15,20,'E / eV')+t(328,20,'rₐ / Å','end')+
 [0,.1,.2,.3].map(e=>line(43,y(e),335,y(e),ink,.6,'2 5')+t(38,y(e)+5,e.toFixed(1),'end',13)).join('')+
 [.5,.7,.9,1.1,1.3].map(r=>t(x(r),223,r.toFixed(1),'middle',13)).join('')+
 line(46,205,335,205)+line(46,37,46,205)+curve(refEnergy,blue,false)+curve(graphEnergy,orange,true)+
 [refEnergy,graphEnergy].map((fn,i)=>'<circle r="4" fill="'+[blue,orange][i]+'" cx="'+x(.5)+'" cy="'+y(fn(.5))+'"/>').join('')+
 t(15,255,'Fₐ,x / (eV/Å)')+'<rect x="'+x(.8)+'" y="260" width="'+(x(1.2)-x(.8))+'" height="107" fill="'+blue+'" opacity=".1"/>'+
 [1,.5,0,-.5].map(f=>line(43,forceY(f),335,forceY(f),ink,f===0?1.4:.6,f===0?'':'2 5')+t(38,forceY(f)+4,String(f),'end',13)).join('')+
 line(46,261,46,367)+curve(r=>-2*(r-1),blue,false,forceY)+curve(graphForce,orange,true,forceY)+
 line(threshold,37,threshold,205,green,1,'3 3')+line(threshold,263,threshold,367,green,1,'3 3')+
 [.5,.7,.9,1.1,1.3].map(r=>t(x(r),385,r.toFixed(1),'middle',13)).join('')+
 t(12,415,z?'实线 · 参考双弹簧势':'Solid · reference springs','start',15,blue)+t(12,437,z?'虚线 · 一轮图网络':'Dashed · one-round graph model','start',15,orange)+
 t(12,459,z?'底纹 · 数据覆盖 0.8–1.2 Å':'Shading · data coverage 0.8–1.2 Å')+
 t(12,481,z?'竖虚线 · H–H 边界 0.7211 Å':'Vertical dashes · H–H boundary, 0.7211 Å','start',14,green);
}
const plots=[plot1,plot2,plot3,plot4,plot5],captions=[
 ['顺着数组行号找原子。正 x 向右，正 y 向上；橙色力箭头的合力为零。','Match each row to an atom. Positive x points right and positive y up. The orange force arrows sum to zero.'],
 ['两行键长共享同一组权重。沿坐标分支求力，沿读出权重分支求损失梯度。','Both bond rows share weights. Follow the coordinate branch for force and the readout parameter branch for the loss gradient.'],
 ['蓝箭头向 O 发送，橙箭头从 O 发出，灰虚线为截断外的 H–H。下图对发送者施加晶胞平移。','Blue arrows enter O; orange arrows leave O. The grey H–H segment lies outside the cutoff. In the lower panel the lattice shift acts on the sender.'],
 ['每一轮先读取上一轮全部特征，再同步更新。第二轮 Hₐ 可经 O 读到 Hᵦ 的信息。','All messages in a round read the old states. In round two Hₐ can receive information from Hᵦ through O.'],
 ['固定 rᵦ=1.2 Å、直角和 θ=0.1，仅沿 x 移动 Hₐ。rₐ 降到约 0.7211 Å 时 H–H 进入截断，虚线逐点重建边表。','Fix rᵦ=1.2 Å, the right angle and θ=0.1. Move Hₐ along x. The H–H edge enters below about 0.7211 Å; the dashed curve rebuilds the edge list at every point.']
];
function figure(n,lang){const [zh,en]=captions[n-1];return '<figure class="primer-diagram" data-primer-figure="'+n+'"><svg viewBox="0 0 360 '+[260,295,298,287,494][n-1]+'" role="img" aria-label="'+(lang==='zh'?zh:en)+'"><title>'+(lang==='zh'?zh:en)+'</title>'+plots[n-1](lang)+'</svg>'+caption(lang,zh,en)+'</figure>';}
module.exports={figure,graphEnergy,graphForce,refEnergy};
