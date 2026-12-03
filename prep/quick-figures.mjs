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
const morseD=4.748, morseA=1.944, morseR=.7417;
const morseQ=r=>Math.exp(-morseA*(r-morseR));
const morse=r=>morseD*((1-morseQ(r))**2-1);
const rStar=morseR+Math.log(2)/morseA;
const readout=(r,v)=>v*Math.tanh(morseA*(r-rStar)+Math.log(3)/2);

const figures = {
  energy(lang){
    const t=(zh,en)=>pick(lang,zh,en);
    const fx=r=>40+(r-.30)/2.4*262,fy=e=>37+(4.8-e)/10.1*128;
    const xLeft=fx(morseR-Math.log(1.5)/morseA),xRight=fx(rStar),y=fy(-.75*morseD);
    let s=label(11,20,t('势能 E / eV','Energy E / eV'),'start')+axis(40,32,302,165);
    for(const e of [-4,0,4])s+=line(36,fy(e),40,fy(e))+label(30,fy(e)+4,e,'end',13);
    s+=line(40,fy(0),302,fy(0),muted,1,'4 4')+line(xLeft,y,xRight,y,orange,1.8,'3 3');
    s+=path(curve(.30,2.7,fx,fy,morse))+dot(xLeft,y,3.6,orange)+dot(xRight,y,3.6,orange)+dot(fx(morseR),fy(-morseD),3.5);
    for(const r of [.3,1,2,2.7])s+=line(fx(r),165,fx(r),170)+label(fx(r),185,r,'middle',13);
    s+=label(301,205,t('键长 r / Å','Bond length r / Å'),'end');
    s+=line(12,221,34,221,orange,1.8,'3 3')+label(40,226,t('等能点：两处斜率的符号相反','Equal energy, opposite slope signs'),'start',14);
    return [t('H₂ 的 Morse 势阱','The H₂ Morse well'),t('曲线在 0.7417 Å 达到 −4.748 eV。两个橙色点同为 −3.561 eV，左侧斜率为负、右侧为正。','The minimum is −4.748 eV at 0.7417 Å. The two orange points both have energy −3.561 eV, with a negative slope on the left and a positive slope on the right.'),s,238];
  },
  learning(lang){
    const t=(zh,en)=>pick(lang,zh,en),fx=r=>43+(r-.75)/.70*251,fy=y=>42+(.96-y)/1.16*116;
    let s=label(11,18,t('归一化能量 y','Normalized energy y'),'start')+axis(43,33,294,158);
    for(const y of [0,.5,1])s+=line(39,fy(y),43,fy(y))+label(33,fy(y)+4,y,'end',13);
    s+=line(fx(rStar),42,fx(rStar),158,muted,1,'2 3');
    s+=path(curve(.75,1.45,fx,fy,r=>(1-morseQ(r))**2),ink,2,'2 4');
    s+=path(curve(.75,1.45,fx,fy,r=>readout(r,1)),orange,2,'7 3')+path(curve(.75,1.45,fx,fy,r=>readout(r,.875)),blue,2.5);
    s+=dot(fx(rStar),fy(.25),3,ink)+dot(fx(rStar),fy(.5),3.1,orange)+dot(fx(rStar),fy(.4375),3.1,blue);
    for (const [r,text] of [[.75,'0.75'],[rStar,'r*'],[1.45,'1.45']])s+=line(fx(r),158,fx(r),163)+label(fx(r),179,text,'middle',13);
    s+=label(296,200,t('键长 r / Å','Bond length r / Å'),'end');
    s+=colorKey(13,219,t('参考','Target'),ink,'2 4')+colorKey(97,219,t('更新前','Before'),orange,'7 3')+colorKey(196,219,t('更新后','After'),blue);
    return [t('同一 H₂ 上读出权重更新前后的曲线','H₂ predictions before and after the readout update'),t('虚线为旧模型，实线为新模型。相同训练点 r* 处预测从 0.5 降至 0.4375，参考值是 0.25。','The dashed old prediction and solid new prediction share the same training point. At r* the normalized prediction changes from 0.5 to 0.4375 for a target of 0.25.'),s,237];
  },
  symmetry(lang){
    const t=(zh,en)=>pick(lang,zh,en);let s=frame(6,12,148,192)+frame(166,12,148,192);
    s+=label(80,34,t('原始构型','Original geometry'))+label(240,34,t('绕 z 转 90°','Rotate 90° about z'));
    s+=line(82,133,132,133,ink,2)+line(82,133,82,83,ink,2)+line(257,133,257,83,ink,2)+line(257,133,207,133,ink,2);
    for(const [x,y,tx,ty,name] of [[82,133,76,155,'O'],[132,133,136,155,'H₁'],[82,83,82,69,'H₂'],[257,133,264,155,'O'],[257,83,256,69,'H₁'],[207,133,194,122,'H₂']])s+=dot(x,y,name==='O'?6:4.5,name==='O'?ink:blue)+label(tx,ty,name);
    s+=arrow(76,83,35,83,orange,2.5)+arrow(207,139,207,167,orange,2.5);
    s+=label(80,187,'E = 0.125 eV')+label(240,187,'E = 0.125 eV');
    s+=colorKey(14,222,t('H₂ 的力：与构型共同转动','Force on H₂ rotates with the geometry'),orange);
    return [t('同一夹角的两个朝向','Two orientations of the same bent trimer'),t('两面板的中心键均为1.5 Å，夹角90度。氢原子H₂受力先向左，旋转后向下，模长均为三分之一 eV/Å。','Both panels have 1.5 Å central bonds meeting at 90°. The force on hydrogen site H₂ points left, then down after rotation. Its magnitude in both is one third eV/Å.'),s,238];
  },
  descriptors(lang){
    const t=(zh,en)=>pick(lang,zh,en);let s='';
    for(const [cx,deg,angular,side] of [[78,60,'1.5','1.500'],[233,120,'0.5','2.598']]){
      const scale=40,theta=deg*Math.PI/180,cy=96;
      s+=frame(cx-73,7,146,207)+label(cx,29,deg+'°');
      const end=[cx+scale*Math.cos(theta),cy-scale*Math.sin(theta)];
      s+=line(cx,cy,cx+scale,cy,ink,2)+line(cx,cy,...end,ink,2)+line(cx+scale,cy,...end,muted,1,'3 3');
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
      if(highlight)s+=arrow(x1,y1,x2,y2,blue,3.1);else s+=line(x1,y1,x2,y2,muted,1,from===to?'3 3':'');
    }
    for(let row=0;row<3;row++){s+=label(13,ys[row]+4,'t = '+row,'start',13);for(let col=0;col<3;col++)s+=dot(xs[col],ys[row],15,surface,ink)+label(xs[col],ys[row]+5,vals[row][col]);}
    s+=colorKey(13,233,t('H₂ → O → H₁ 的两轮依赖','Two-round dependency: H₂ → O → H₁'),blue);
    return [t('一条链上三个节点的同步更新','Synchronous updates along a three-node chain'),t('每行显示同一轮的三个节点数值，依次为1、2、1，2、3、2，以及3.5、5、3.5。蓝色箭头沿两轮将右端扰动传至左端。','The rows are [1,2,1], [2,3,2] and [3.5,5,3.5]. Highlighted arrows carry a perturbation from the right endpoint to the left in two rounds.'),s,249];
  },
  direction(lang){
    const t=(zh,en)=>pick(lang,zh,en);let s=frame(6,10,148,185)+frame(166,10,148,185);
    for(const [cx,name,sign] of [[56,t('原构型','Original'),1],[262,t('整组转 90°','Rotate all 90°'),-1]]){
      const cy=130,dx=49*sign;s+=label(sign===1?80:240,32,name);
      s+=arrow(cx,cy,cx+dx,cy,muted)+arrow(cx,cy,cx,cy-49,muted);
      s+=line(cx+dx,cy,cx+dx,cy-49,muted,1,'3 3')+line(cx,cy-49,cx+dx,cy-49,muted,1,'3 3');
      s+=arrow(cx,cy,cx+dx,cy-49,blue,3)+dot(cx,cy,3,ink);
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
    for(const [r,e] of [[.90,.01],[1.05,-.01],[1.30,.02]])s+=dot(fx(r),fy(e),4.6);
    const xx=fx(.55),yy=fy(-.20);s+=path([[xx,yy-5],[xx+6,yy+5],[xx-6,yy+5],[xx,yy-5]],orange,2.5);
    s+=label(xx+12,yy-8,'−0.20','start',13,ink);
    for(const r of [.55,.8,1.4])s+=line(fx(r),170,fx(r),175)+label(fx(r),190,r,'middle',13);
    s+=label(299,209,t('键长 r / Å','Bond length r / Å'),'end');
    s+=label(12,230,t('阴影：训练范围；圆点：验证；△：外推','Shade: training range  ·  ● held out  ·  △ probe'),'start',13);
    return [t('同一键长轴上的验证点和外推点','Held-out points and an extrapolation probe on the same axis'),t('参考训练范围0.80至1.40 Å。范围内三个验证残差分别+0.01、−0.01、+0.02 eV。0.55 Å处外推示例为−0.20 eV。','The training range is 0.80–1.40 Å. Three in-range illustrative residuals are +0.01, −0.01, +0.02 eV; the out-of-range probe at 0.55 Å is −0.20 eV.'),s,243];
  }
};

export function renderQuickFigure(id,lang='zh'){
  if(!Object.hasOwn(figures,id))return '';
  const [title,desc,body,height]=figures[id](lang);
  const key='mlip-quick-'+id+'-'+(lang==='en'?'en':'zh');
  return '<svg class="qg-figure" viewBox="0 0 320 '+height+'" width="320" height="'+height+'" style="display:block;width:100%;max-width:34rem;height:auto;margin-inline:auto;font-family:var(--sans,system-ui,sans-serif)" role="img" aria-labelledby="'+key+'-t '+key+'-d" xmlns="http://www.w3.org/2000/svg"><title id="'+key+'-t">'+esc(title)+'</title><desc id="'+key+'-d">'+esc(desc)+'</desc>'+body+'</svg>';
}

