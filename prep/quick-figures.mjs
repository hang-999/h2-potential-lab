// Original diagrams for the seven readings. Coordinates below are in SVG user units.
const ink='var(--ink, #183247)', muted='var(--muted, #4f6375)';
const blue='var(--blue, #1d5e9c)', orange='var(--orange, #a14a1b)', surface='var(--panel, #fff)';
const pick=(lang,zh,en)=>lang==='en'?en:zh;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pos=n=>Number(n.toFixed(3));
const label=(x,y,t,align='middle',size=14,color=ink)=>'<text x="'+pos(x)+'" y="'+pos(y)+'" text-anchor="'+align+'" fill="'+color+'" font-size="'+size+'">'+esc(t)+'</text>';
const line=(x1,y1,x2,y2,color=muted,width=1.5,dash='')=>'<line x1="'+pos(x1)+'" y1="'+pos(y1)+'" x2="'+pos(x2)+'" y2="'+pos(y2)+'" stroke="'+color+'" stroke-width="'+width+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const dot=(x,y,r,fill=blue,stroke=surface)=>'<circle cx="'+pos(x)+'" cy="'+pos(y)+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.5"/>';
const path=(points,color=blue,width=2.5,dash='')=>'<polyline points="'+points.map(([x,y])=>pos(x)+','+pos(y)).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
function arrow(x1,y1,x2,y2,color=blue,width=2.2) {
  const a=Math.atan2(y2-y1,x2-x1),k=7;
  return line(x1,y1,x2,y2,color,width)+path([[x2-k*Math.cos(a-.46),y2-k*Math.sin(a-.46)],[x2,y2],[x2-k*Math.cos(a+.46),y2-k*Math.sin(a+.46)]],color,width);
}
const frame=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="none" stroke="var(--line,#c5d4df)"/>';
const axis=(x0,y0,x1,y1)=>line(x0,y1,x0,y0)+line(x0,y1,x1,y1);
function curve(lo,hi,fx,fy,fn){return Array.from({length:129},(_,k)=>{const t=lo+(hi-lo)*k/128;return [fx(t),fy(fn(t))]});}
const colorKey=(x,y,caption,color,dash='')=>line(x,y,x+17,y,color,2.5,dash)+label(x+21,y+4,caption,'start',13);
// Give meaningful marks stable identifiers for independent geometric checks.
const mark=(id,body)=>'<g data-mark="'+esc(id)+'">'+body+'</g>';
const morseD=4.748, morseA=1.944, morseR=.7417;
const morseQ=r=>Math.exp(-morseA*(r-morseR));
const morse=r=>morseD*((1-morseQ(r))**2-1);
const rStar=morseR+Math.log(2)/morseA;
const readout=(r,v)=>v*Math.tanh(morseA*(r-rStar)+Math.log(3)/2);
// Stage diagrams use the same coordinates, units and samples as the readings.
export function stageFigure(stage,lang){
  const t=(cn,en)=>pick(lang,cn,en),teal='var(--green)';
  let s='', caption='';
  if(stage===0){
    const x=r=>36+180*(r-.35),y=e=>40-24*e;
    const a=morseR-Math.log(1.5)/morseA,b=rStar,h=y(-.75*morseD);
    s+=axis(36,26,348,174)+label(18,17,'E / eV','start')+label(349,195,'r / Å','end');
    s+=line(36,40,348,40,muted,1,'4 4')+label(28,45,'0','end');
    s+=line(x(morseR),y(-morseD),x(morseR),174,muted,1,'3 3');
    s+=line(x(a),h,x(b),h,muted,1,'3 3');
    s+=path(curve(.39,2.075,x,y,morse),blue,2.8);
    s+=dot(x(morseR),y(-morseD),4.6,teal)+label(x(morseR),195,'0.7417');
    for(const [r,k] of [[a,1],[b,-1]]){
      const d=2*morseD*morseA*morseQ(r)*(1-morseQ(r)),span=k>0?.08:.14;
      s+=line(x(r-span),h+24*span*d,x(r+span),h-24*span*d,orange,1.8)+dot(x(r),h,4.5,orange);
    }
    s+=label(94,77,t('排斥','Repulsion'),'start',14)+label(204,124,t('吸引','Attraction'),'start',14);
    s+=line(93,84,x(a)+5,h-18,muted,1)+line(199,121,x(b)+13,h-2,muted,1);
    caption=t('同一能量对应两个键长。橙色切线的斜率一正一负，力的方向也相反。','At equal energies, opposite signs of the slopes give opposite force directions.');
  }else if(stage===1){
    for(const [x,degree] of [[83,60],[265,120]]){
      const y=118,a=Math.PI*degree/180,r=69,c=Math.cos(a),v=Math.sin(a);
      const px=x+r*c,py=y-r*v;
      s+='<circle cx="'+x+'" cy="'+y+'" r="78" fill="'+blue+'" fill-opacity=".035" stroke="'+blue+'" stroke-opacity=".38" stroke-dasharray="3 4"/>';
      s+=line(px,py,x+r,y,muted,1.4,'4 3')+line(x,y,x+r,y,blue,2)+line(x,y,px,py,blue,2);
      s+=path(curve(0,a,t=>x+24*Math.cos(t),t=>y-24*Math.sin(t),t=>t),orange,1.8);
      const ux=x+.64*r*(1+c),uy=y-.64*r*v;
      s+=arrow(x,y,ux,uy,teal,2.6);
      s+=dot(x,y,9,ink)+dot(x+r,y,6,blue)+dot(px,py,6,blue);
      s+=label(x+17,y+29,degree+'°','middle',15);
    }
    s+=arrow(166,112,185,112,muted,1.5)+label(180,19,t('两条键长均为 1.5 Å','Both bonds are 1.5 Å long'));
    caption=t('夹角增大时，两条等长键的方向向量之和变短。虚线连接两个邻居。','As the angle opens, the sum of the two unit bond vectors shortens. The dashed line joins the neighbours.');
  }else{
    const x=r=>48+(r-.45)*295,y=e=>60-450*e;
    s+='<rect x="'+x(.8)+'" y="22" width="'+(.6*295)+'" height="147" fill="'+teal+'" opacity=".09"/>';
    s+=axis(48,22,345,169)+label(18,15,t('能量残差 / eV','Energy residual / eV'),'start');
    for(const e of [0,-.1,-.2]){
      s+=line(48,y(e),345,y(e),muted,.8,'4 4')+label(40,y(e)+5,e,'end');
    }
    for(const [r,e] of [[.90,.01],[1.05,-.01],[1.30,.02]])s+=dot(x(r),y(e),5,blue);
    const px=x(.55),py=y(-.2);
    s+=path([[px,py-6],[px+6,py+5],[px-6,py+5],[px,py-6]],orange,2.4);
    s+=label(px,py-19,t('外推','Probe'))+label(x(1.1),95,t('训练区间','Training range'));
    for(const r of [.55,.8,1.4])s+=label(x(r),190,r.toFixed(2));
    s+=label(265,190,'r / Å','middle');
    caption=t('蓝点用于验证。短键处的三角形是外推样本，不计入验证误差。','Blue dots are validation samples. The short-bond probe is excluded from the validation error.');
  }
  return '<figure class="qs-plate"><svg role="img" aria-label="'+esc(caption)+'" viewBox="0 0 360 205">'+s+'</svg><figcaption>'+esc(caption)+'</figcaption></figure>';
}

// Sample a Gaussian field on the molecule's xy plane. Each contour segment joins
// two linearly interpolated crossings of a grid triangle at the stated level.
function gaussianContours(centers, mapX, mapY, levels) {
  const sigma=.5, step=.10, x0=-2.4, y0=-1.5, nx=53, ny=44;
  const field=(x,y)=>centers.reduce((sum,[cx,cy])=>sum+.5*Math.exp(-((x-cx)**2+(y-cy)**2)/(2*sigma**2)),0);
  const grid=Array.from({length:ny},(_,j)=>Array.from({length:nx},(_,i)=>{
    const x=x0+i*step,y=y0+j*step;return [x,y,field(x,y)];
  }));
  return levels.map(level=>{
    const parts=[];
    const triangle=(a,b,c)=>{
      const pts=[];
      for(const [u,v] of [[a,b],[b,c],[c,a]]){
        if((u[2]>=level)===(v[2]>=level))continue;
        const t=(level-u[2])/(v[2]-u[2]);
        pts.push(pos(mapX(u[0]+t*(v[0]-u[0])))+' '+pos(mapY(u[1]+t*(v[1]-u[1]))));
      }
      if(pts.length===2)parts.push('M'+pts[0]+'L'+pts[1]);
    };
    for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
      const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i+1],d=grid[j+1][i];triangle(a,b,c);triangle(a,c,d);
    }
    return '<path d="'+parts.join('')+'" data-rho="'+level+'" fill="none" stroke="'+(level===.25?blue:muted)+'" stroke-width="'+(level===.25?2.1:1)+'" stroke-linecap="round"/>';
  }).join('');
}
function densityFigure(lang) {
  const t=(zh,en)=>pick(lang,zh,en);let s='';
  for(const [x,deg] of [[6,60],[166,120]]){
    const L=1.5, theta=deg*Math.PI/180;
    const H=[[L,0],[L*Math.cos(theta),L*Math.sin(theta)]];
    const mid=[(H[0][0]+H[1][0])/2,(H[0][1]+H[1][1])/2];
    const d=Math.hypot(H[0][0]-H[1][0],H[0][1]-H[1][1]);
    const mx=a=>x+62+27*a,my=b=>117-27*b;
    s+=frame(x,8,148,167)+label(x+74,29,deg+'°');
    s+=mark('field-'+deg,gaussianContours(H,mx,my,[.10,.25]));
    for(const [i,[a,b]] of H.entries())s+=mark('peak-'+deg+'-'+i,dot(mx(a),my(b),3.6,ink));
    s+=label(mx(0)-3,my(0)+5,'O','end',12)+dot(mx(0),my(0),2.4,surface,muted);
    const cx=mx(mid[0]),cy=my(mid[1]);
    s+=mark('mid-'+deg,path([[cx,cy-3.5],[cx+3.5,cy],[cx,cy+3.5],[cx-3.5,cy],[cx,cy-3.5]],orange,2));
    s+=label(x+74,163,'ρ(◇) = '+Math.exp(-d*d/2).toFixed(3));
  }
  s+=colorKey(12,195,'ρ = 0.10',muted)+colorKey(104,195,'ρ = 0.25',blue)+label(209,199,t('◇ 两氢中点','◇ H–H midpoint'),'start',13);
  return [t('从离散邻居到高斯密度','From discrete neighbors to a Gaussian density'),t('点标出氢原子，菱形标出两氢中点。在60°环境中0.25等密度线包围两氢，在120°环境中分为两圈。','Dots locate the hydrogens and a diamond marks their midpoint. The 0.25 contour encloses both peaks at 60° and splits into two loops at 120°.'),s,216];
}
function topologyFigure(lang) {
  const t=(zh,en)=>pick(lang,zh,en);let s='';
  for(const [x,deg] of [[6,60],[166,120]]){
    const L=1.5,angle=deg*Math.PI/180;
    const sites=[[0,0],[L,0],[L*Math.cos(angle),L*Math.sin(angle)]];
    const xy=sites.map(([a,b])=>[x+63+28*a,100-28*b]);
    s+=frame(x,8,148,190)+label(x+74,30,deg+'°');
    let edges=0;
    for(let i=0;i<sites.length;i++)for(let j=i+1;j<sites.length;j++){
      const d=Math.hypot(sites[i][0]-sites[j][0],sites[i][1]-sites[j][1]);
      if(d>=2.0)continue;
      s+=mark('pair-'+deg+'-'+i+'-'+j,line(...xy[i],...xy[j],i?orange:blue,i?3:2.5));edges+=2;
    }
    for(const [i,[a,b]] of xy.entries())s+=dot(a,b,i?4:5,ink)+label(a+(i===1?10:-6),b+(i===2?-8:16),['O','H₁','H₂'][i],i===1?'start':'end',12);
    const d=Math.hypot(sites[1][0]-sites[2][0],sites[1][1]-sites[2][1]);
    s+=label(x+74,146,'H···H = '+d.toFixed(3)+' Å');
    s+=label(x+74,177,t(edges+' 条有向边',edges+' directed edges'));
  }
  s+=label(160,220,t('一条连线代表两个方向；截断为 2.0 Å','One line = two directions; cutoff 2.0 Å'),'middle',13);
  return [t('同一截断半径下的两张原子图','Two atomistic graphs with one cutoff'),t('两条中心键均为1.5 Å。第三条H–H边在60°时存在、120°时消失；临界夹角约83.62°。','Both central bonds are 1.5 Å. The H–H pair is connected at 60° and disconnected at 120°, with a critical angle of about 83.62°.'),s,237];
}
function parityFigure(lang) {
  const t=(zh,en)=>pick(lang,zh,en);
  let s=label(120,23,t('原向量','Original'))+label(245,23,t('镜像后','Mirrored'));
  s+=line(179,32,179,192,muted,1,'3 3');
  for(const [name,y,isAxial] of [[t('极向量','Polar'),92,false],[t('轴向量','Axial'),164,true]]){
    s+=label(15,y-6,name,'start')+label(15,y+13,isAxial?'u × v':'p','start',13);
    for(const [x,mirrored] of [[112,false],[237,true]]){
      const sign=mirrored&&isAxial?-1:1,tip=y-25*sign;
      s+=line(x-16,y,x+16,y,muted,1)+mark((isAxial?'axial':'polar')+(mirrored?'-mirror':'-original'),arrow(x,y,x,tip,isAxial?orange:blue,2.8));
      s+=label(x+15,tip+3,sign>0?'+z':'−z','start',13);
    }
  }
  s+=label(160,216,t('关于 yz 平面的反射：x → −x','Reflection in the yz plane: x → −x'),'middle',14);
  return [t('镜像下的极向量与轴向量','Polar and axial vectors in a mirror'),t('极向量 p 沿+z，在yz镜像下保持。取u沿+x、v沿+y，其轴向叉积从+z变为−z。','The polar p points along +z before and after a yz mirror. For u along +x and v along +y, the axial cross product changes from +z to −z.'),s,233];
}
function trajectoryFigure(lang) {
  const t=(zh,en)=>pick(lang,zh,en);
  const assignments=[['T','T','V','T','T','T','V','T','T','V','T','T'],['T','T','T','T','T','T','T','–','–','V','V','V']];
  const headings=[t('逐帧划分：验证帧紧邻训练帧','Frame split: neighboring frames cross sets'),t('连续时段划分：中间留出缓冲','Time blocks: a buffer separates the sets')];
  let s='';
  for(const [j,data] of assignments.entries()){
    const y=42+78*j;
    s+=label(10,y-15,headings[j],'start',14);
    for(const [k,type] of data.entries()){
      const x=10+k*25,accent=type==='T'?blue:type==='V'?orange:muted;
      const rect='<rect x="'+x+'" y="'+y+'" width="22" height="25" rx="2" fill="'+surface+'" stroke="'+accent+'" stroke-width="'+(type==='V'?2.4:1.2)+'"'+(type==='–'?' stroke-dasharray="3 2"':'')+'/>';
      s+=mark('frame-'+j+'-'+(k+1),rect+label(x+11,y+18,type,'middle',13));
      if(!j&&[1,6,12].includes(k+1))s+=label(x+11,y+41,String(k+1),'middle',12);
    }
  }
  s+=arrow(11,169,306,169,muted,1.2)+label(304,190,t('同一轨迹的时间顺序','One trajectory, ordered in time'),'end',13);
  s+=label(11,217,t('T 训练 · V 验证 · – 缓冲（长度仅为示意）','T train  ·  V validation  ·  – illustrative buffer'),'start',13);
  return [t('相邻轨迹帧与数据划分','Adjacent trajectory frames and data splitting'),t('上方训练和验证帧交错。下方先放七个训练帧，示例中跳过两个缓冲帧，再用三个验证帧。真实缓冲长度需要根据时间相关性决定。','Top: training and validation frames interleave. Bottom: seven training frames, two illustrative buffer frames and three validation frames. The required buffer depends on the correlation time.'),s,233];
}


const figures = {
  density: densityFigure,
  topology: topologyFigure,
  parity: parityFigure,
  trajectory: trajectoryFigure,
  energy(lang){
    const t=(zh,en)=>pick(lang,zh,en);
    const fx=r=>40+(r-.30)/2.4*262,fy=e=>37+(4.8-e)/10.1*128;
    const xLeft=fx(morseR-Math.log(1.5)/morseA),xRight=fx(rStar),y=fy(-.75*morseD);
    let s=label(11,20,t('势能 E / eV','Energy E / eV'),'start')+axis(40,32,302,165);
    for(const e of [-4,0,4])s+=line(36,fy(e),40,fy(e))+label(30,fy(e)+4,e,'end',13);
    s+=line(40,fy(0),302,fy(0),muted,1,'4 4')+line(xLeft,y,xRight,y,orange,1.8,'3 3');
    s+=mark('potential',path(curve(.30,2.7,fx,fy,morse)));
    for(const [id,r,span] of [['short',morseR-Math.log(1.5)/morseA,.09],['long',rStar,.16]]){
      const q=morseQ(r),slope=2*morseD*morseA*q*(1-q),e=morse(r);
      s+=mark('tangent-'+id,line(fx(r-span),fy(e-span*slope),fx(r+span),fy(e+span*slope),orange,2.4));
      s+=mark('point-'+id,dot(fx(r),fy(e),3.6,orange));
    }
    s+=mark('minimum',dot(fx(morseR),fy(-morseD),3.5));
    for(const [r,v] of [[.3,'.30'],[morseR,'rₑ'],[2,'2'],[2.7,'2.7']])s+=line(fx(r),165,fx(r),170)+label(fx(r),185,v,'middle',13);
    s+=label(301,205,t('键长 r / Å','Bond length r / Å'),'end');
    s+=colorKey(12,221,t('左：排斥力 +13.85；右：吸引力 −4.62 eV/Å','Forces: +13.85 (left), −4.62 (right) eV/Å'),orange);
    return [t('H₂ 的 Morse 势阱','The H₂ Morse well'),t('曲线在 0.7417 Å 达到 −4.748 eV。两个橙色点同为 −3.561 eV，左侧斜率为负、右侧为正。','The minimum is −4.748 eV at 0.7417 Å. The two orange points both have energy −3.561 eV, with a negative slope on the left and a positive slope on the right.'),s,238];
  },
  learning(lang){
    const t=(zh,en)=>pick(lang,zh,en),fx=r=>43+(r-.75)/.70*251,fy=y=>42+(.96-y)/1.16*116;
    let s=label(11,18,t('归一化能量 y','Normalized energy y'),'start')+axis(43,33,294,158);
    for(const y of [0,.5,1])s+=line(39,fy(y),43,fy(y))+label(33,fy(y)+4,y,'end',13);
    s+=line(fx(rStar),42,fx(rStar),158,muted,1,'2 3');
    s+=mark('target',path(curve(.75,1.45,fx,fy,r=>(1-morseQ(r))**2),ink,2,'2 4'));
    s+=mark('old',path(curve(.75,1.45,fx,fy,r=>readout(r,1)),orange,2,'7 3'))+mark('new',path(curve(.75,1.45,fx,fy,r=>readout(r,.875)),blue,2.5));
    const r0=.79,r1=.89;
    const walk=curve(r0,r1,fx,fy,r=>readout(r,1));
    s+=mark('coordinate-change',path(walk,orange,3)+arrow(...walk.at(-12),...walk.at(-1),orange,2.5));
    s+=mark('prediction-target',dot(fx(rStar),fy(.25),3,ink))+mark('prediction-old',dot(fx(rStar),fy(.5),3.1,orange))+mark('prediction-new',dot(fx(rStar),fy(.4375),3.1,blue));
    for (const [r,text] of [[.75,'0.75'],[rStar,'r*'],[1.45,'1.45']])s+=line(fx(r),158,fx(r),163)+label(fx(r),179,text,'middle',13);
    s+=label(296,200,t('键长 r / Å','Bond length r / Å'),'end');
    s+=colorKey(13,219,t('参考','Target'),ink,'2 4')+colorKey(97,219,t('更新前','Before'),orange,'7 3')+colorKey(196,219,t('更新后','After'),blue);
    s+=frame(8,244,304,80)+label(18,264,t('固定 r*，放大预测差','Fixed r*: change in prediction'),'start',14);
    s+=mark('weight-change',arrow(42,274,42,303,blue,2.4))+label(59,279,'0.5000','start',13)+label(59,308,'0.4375','start',13)+label(183,295,'Δŷ = −0.0625','start',14);
    return [t('移动核坐标与更新权重','Moving the nuclei and updating the weight'),t('沿旧虚线的箭头表示固定权重改变键长。下框放大固定训练点的纵坐标变化：更新后从0.5降至0.4375，两者均为无量纲值。','The arrow along the old dashed curve moves coordinates at fixed weight. The inset magnifies the vertical change at a fixed training point, from 0.5 to 0.4375 on the dimensionless scale.'),s,332];
  },
  symmetry(lang){
    const t=(zh,en)=>pick(lang,zh,en);let s=frame(6,12,148,192)+frame(166,12,148,192);
    s+=label(80,34,t('原始构型','Original geometry'))+label(240,34,t('绕 z 转 90°','Rotate 90° about z'));
    s+=line(82,133,132,133,ink,2)+line(82,133,82,83,ink,2)+line(257,133,257,83,ink,2)+line(257,133,207,133,ink,2);
    for(const [x,y,tx,ty,name] of [[82,133,76,155,'O'],[132,133,136,155,'H₁'],[82,83,82,69,'H₂'],[257,133,264,155,'O'],[257,83,256,69,'H₁'],[207,133,194,122,'H₂']])s+=dot(x,y,name==='O'?6:4.5,name==='O'?ink:blue)+label(tx,ty,name);
    s+=mark('force-before',arrow(76,83,45,83,orange,2.5))+mark('force-after',arrow(207,139,207,170,orange,2.5));
    s+=label(80,187,'E = 0.125 eV')+label(240,187,'E = 0.125 eV');
    s+=colorKey(14,222,t('氢原子 H₂：|F| = 1/3 eV/Å','Hydrogen site H₂: |F| = 1/3 eV/Å'),orange);
    return [t('同一夹角的两个朝向','Two orientations of the same bent trimer'),t('两面板的中心键均为1.5 Å，夹角90度。氢原子H₂受力先向左，旋转后向下，模长均为三分之一 eV/Å。','Both panels have 1.5 Å central bonds meeting at 90°. The force on hydrogen site H₂ points left, then down after rotation. Its magnitude in both is one third eV/Å.'),s,238];
  },
  descriptors(lang){
    const t=(zh,en)=>pick(lang,zh,en);let s='';
    for(const [cx,deg,angular,side] of [[78,60,'1.5','1.500'],[233,120,'0.5','2.598']]){
      const scale=40,theta=deg*Math.PI/180,cy=96;
      s+=frame(cx-73,7,146,207)+label(cx,29,deg+'°');
      const end=[cx+scale*Math.cos(theta),cy-scale*Math.sin(theta)];
      s+=mark('bonds-'+deg,line(cx,cy,cx+scale,cy,ink,2)+line(cx,cy,...end,ink,2))+mark('third-side-'+deg,line(cx+scale,cy,...end,muted,1,'3 3'));
      s+=dot(cx,cy,5.5,ink)+dot(cx+scale,cy,4.3)+dot(...end,4.3);
      s+=label(cx-12,cy+8,'O','end',13)+label(cx+scale+8,cy+8,'H','start',13)+label(end[0],end[1]-8,'H','middle',13);
      s+=label(cx,135,'G² = 1')+label(cx,165,'1 + cos θ = '+angular)+label(cx,195,'H···H = '+side+' Å');
    }
    return [t('等径向指纹下的两种角向响应','Two angular responses with the same radial fingerprint'),t('两个中心键均长1.5 Å。径向通道均为1，角因子从1.5变为0.5，虚线H···H距离从1.500变为约2.598 Å。','Both central bonds are 1.5 Å. The radial feature is 1 in both cases. The angular factor drops from 1.5 to 0.5 and the dashed H···H separation changes from 1.500 to about 2.598 Å.'),s,221];
  },
  messages(lang){
    const t=(zh,en)=>pick(lang,zh,en);let s='';
    const xs=[83,174,267],ys=[57,126,195];
    for(const [i,n] of ['H₁','O','H₂'].entries())s+=label(xs[i],23,n);
    const vals=[[1,2,1],[2,3,2],[3.5,5,3.5]];
    for(let row=0;row<2;row++)for(let from=0;from<3;from++)for(let to=0;to<3;to++){
      if(Math.abs(from-to)>1)continue;
      const a=xs[from],b=xs[to],dx=b-a,dy=ys[row+1]-ys[row],len=Math.hypot(dx,dy);
      const highlight=from===2-row&&to===1-row;
      const x1=a+dx*17/len,y1=ys[row]+dy*17/len,x2=b-dx*18/len,y2=ys[row+1]-dy*18/len;
      if(highlight)s+=mark('dependency-'+row,arrow(x1,y1,x2,y2,blue,3.1));else s+=line(x1,y1,x2,y2,muted,1,from===to?'3 3':'');
    }
    for(let row=0;row<3;row++){s+=label(13,ys[row]+4,'t = '+row,'start',13);for(let col=0;col<3;col++)s+=mark('state-'+row+'-'+col,dot(xs[col],ys[row],15,surface,ink)+label(xs[col],ys[row]+5,vals[row][col]));}
    s+=colorKey(13,233,t('H₂ → O → H₁ 的两轮依赖','Two-round dependency: H₂ → O → H₁'),blue);
    return [t('一条链上三个节点的同步更新','Synchronous updates along a three-node chain'),t('每行显示同一轮的三个节点数值，依次为1、2、1，2、3、2，以及3.5、5、3.5。蓝色箭头沿两轮将右端扰动传至左端。','The rows are [1,2,1], [2,3,2] and [3.5,5,3.5]. Highlighted arrows carry a perturbation from the right endpoint to the left in two rounds.'),s,249];
  },
  direction(lang){
    const t=(zh,en)=>pick(lang,zh,en);let s=frame(6,10,148,185)+frame(166,10,148,185);
    for(const [cx,name,sign] of [[56,t('原构型','Original'),1],[262,t('整组转 90°','Rotate all 90°'),-1]]){
      const cy=130,dx=49*sign;s+=label(sign===1?80:240,32,name);
      s+=arrow(cx,cy,cx+dx,cy,muted)+arrow(cx,cy,cx,cy-49,muted);
      s+=line(cx+dx,cy,cx+dx,cy-49,muted,1,'3 3')+line(cx,cy-49,cx+dx,cy-49,muted,1,'3 3');
      s+=mark(sign===1?'vector-before':'vector-after',arrow(cx,cy,cx+dx,cy-49,blue,3))+dot(cx,cy,3,ink);
      s+=label(sign===1?80:240,167,sign===1?'v = (1, 1, 0)':'v′ = (−1, 1, 0)');
    }
    s+=colorKey(14,215,t('两条方向的和：v · v = 2','Sum of bond directions: v · v = 2'),blue);
    return [t('一个向量通道跟随旋转','A vector channel follows the rotation'),t('在正交两条键上加和，原构型向右上，新构型向左上。向量分量变了，平方范数均为2。','Adding the two perpendicular bonds gives an upper-right vector before rotation and an upper-left vector after rotation. The squared norm remains 2.'),s,231];
  },
  validation(lang){
    const t=(zh,en)=>pick(lang,zh,en),fx=r=>47+(r-.48)/1.02*253,fy=e=>39+(.06-e)/.30*131;
    let s=label(10,20,t('能量残差 / eV','Energy residual / eV'),'start');
    s+='<rect x="'+pos(fx(.8))+'" y="36" width="'+pos(fx(1.4)-fx(.8))+'" height="134" fill="'+blue+'" opacity=".11"/>'+axis(47,36,300,170);
    for(const e of [0,-.1,-.2])s+=line(43,fy(e),47,fy(e))+label(38,fy(e)+5,e,'end',13);
    s+=line(47,fy(0),300,fy(0),muted,1.2,'4 3');
    for(const [i,[r,e]] of [[.90,.01],[1.05,-.01],[1.30,.02]].entries())s+=mark('validation-'+i,dot(fx(r),fy(e),4.6));
    const xx=fx(.55),yy=fy(-.20);s+=mark('probe',path([[xx,yy-5],[xx+6,yy+5],[xx-6,yy+5],[xx,yy-5]],orange,2.5));
    s+=label(xx+12,yy-8,'−0.20','start',13,ink);
    for(const r of [.55,.8,1.4])s+=line(fx(r),170,fx(r),175)+label(fx(r),190,r,'middle',13);
    s+=label(299,209,t('键长 r / Å','Bond length r / Å'),'end');
    s+=label(12,230,t('阴影：训练范围；圆点：验证；△：外推','Shade: training range  ·  ● held out  ·  △ probe'),'start',13);
    return [t('同一键长轴上的验证点和外推点','Held-out points and an extrapolation probe on the same axis'),t('参考训练范围0.80至1.40 Å。范围内三个验证残差分别+0.01、−0.01、+0.02 eV。0.55 Å处外推示例为−0.20 eV。','The training range is 0.80–1.40 Å. Three in-range illustrative residuals are +0.01, −0.01, +0.02 eV; the out-of-range probe at 0.55 Å is −0.20 eV.'),s,243];
  }
};

function figureParts(id,lang){
  const [title,desc,body,height]=figures[id](lang);
  const key='mlip-quick-'+id+'-'+(lang==='en'?'en':'zh');
  const svg='<svg class="qg-figure" viewBox="0 0 320 '+height+'" width="320" height="'+height+'" style="display:block;width:100%;max-width:34rem;height:auto;margin-inline:auto;font-family:var(--sans,system-ui,sans-serif)" role="img" aria-labelledby="'+key+'-t '+key+'-d" xmlns="http://www.w3.org/2000/svg"><title id="'+key+'-t">'+esc(title)+'</title><desc id="'+key+'-d">'+esc(desc)+'</desc>'+body+'</svg>';
  return {title,desc,svg};
}
export function renderQuickFigure(id,lang='zh'){
  return Object.hasOwn(figures,id)?figureParts(id,lang).svg:'';
}
export function renderQuickIllustration(id,lang,number){
  if(!Object.hasOwn(figures,id))throw new Error('Unknown quick-start figure: '+id);
  const {title,desc,svg}=figureParts(id,lang);
  return '<figure data-quick-figure="'+esc(id)+'">'+svg+'<figcaption><strong>'+pick(lang,'图 ','Figure ')+esc(number)+' · '+esc(title)+'</strong> '+esc(desc)+'</figcaption></figure>';
}

// Small multiples reuse the same physical functions and graph conventions as the text.
export function quickSketch(id){
  let body='';
  if(id==='energy'||id==='validation'){
    const x=r=>7+89*(r-.35)/1.5,y=e=>12-4.4*e;
    if(id==='validation'){
      body+='<rect x="'+x(.8)+'" y="4" width="'+(x(1.4)-x(.8))+'" height="37" fill="'+blue+'" opacity=".13"/>';
    }
    body+=line(4,y(0),98,y(0),muted,1,'3 3')+path(curve(.35,1.85,x,y,morse),blue,2);
    if(id==='validation'){
      for(const r of [.9,1.05,1.3])body+=dot(x(r),y(morse(r)),2.8);
      body+=dot(x(.55),y(morse(.55)),3.5,orange);
    }else{
      body+=dot(x(morseR),y(-morseD),3.5,orange);
    }
  }else if(id==='learning'){
    const x=r=>5+90*(r-.75)/.7,y=v=>38-37*v;
    body=path(curve(.75,1.45,x,y,r=>readout(r,1)),orange,1.8,'3 3')+
      path(curve(.75,1.45,x,y,r=>readout(r,.875)),blue,2)+dot(x(rStar),y(.25),3,ink);
  }else if(id==='symmetry'){
    for(const [x,sgn] of [[15,1],[84,-1]]){
      body+=line(x,34,x+sgn*20,34,ink,2)+line(x,34,x,14,ink,2);
      body+=dot(x,34,5,ink)+dot(x+sgn*20,34,3.5)+dot(x,14,3.5);
    }
    body+=arrow(40,24,58,24,orange,1.7);
  }else if(id==='descriptors'){
    for(const [x,deg] of [[16,60],[67,120]]){
      const y=34,a=Math.PI*deg/180,X=x+21*Math.cos(a),Y=y-21*Math.sin(a);
      body+=line(x,y,x+21,y,blue,2)+line(x,y,X,Y,blue,2)+line(X,Y,x+21,y,orange,1.8,'3 2');
      body+=dot(x,y,4,ink)+dot(x+21,y,3.4)+dot(X,Y,3.4);
    }
  }else if(id==='messages'){
    body=arrow(14,30,43,16,blue)+arrow(86,30,57,16,orange)+dot(10,32,5)+dot(90,32,5)+dot(50,13,6,ink);
  }else if(id==='direction'){
    for(const [x,sgn] of [[10,1],[90,-1]]){
      body+=line(x,34,x+sgn*24,34,muted)+line(x,34,x,10,muted)+arrow(x,34,x+sgn*24,10,blue,2.7)+dot(x,34,3.3,orange);
    }
  }
  return '<svg aria-hidden="true" class="qs-sketch" viewBox="0 0 100 46">'+body+'</svg>';
}

