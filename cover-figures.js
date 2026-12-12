// Original course illustrations. The projected well is a two-coordinate teaching
// surface: a radial Morse term plus an angular spring with the other bond fixed.
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i)).join('');
const point=(x,y)=>x.toFixed(2)+','+y.toFixed(2)+' ';
const path=(n,xy)=>'M'+seq(n,(t,i)=>point(...xy(t,i)));
const pi=Math.PI;
const curve=(d,c,w=1.4,attrs='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+attrs+'/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const blue='var(--blue)',green='var(--green)',amber='var(--curve-warm)',gray='var(--diagram-stroke)';
const atom=(x,y,r,f)=>'<g transform="translate('+x+' '+y+')"><circle r="'+r+'" fill="url(#cv-'+f+')" stroke="var(--ball-'+f+')" stroke-width="1.15"/><ellipse cx="'+(-.24*r)+'" cy="'+(-.34*r)+'" rx="'+(.43*r)+'" ry="'+(.26*r)+'" transform="rotate(-27)" fill="url(#cv-glow)"/></g>';
function environment(){


  return `<circle cx="128" cy="154" r="112" stroke="var(--diagram-faint)" fill="url(#cv-bubble)" stroke-width="1" />
  <g transform="rotate(-22 128 154)" fill="none" stroke="var(--mesh)" stroke-width="1">
    <ellipse cx="128" cy="154" rx="112" ry="32" stroke-dasharray="4 4" stroke="var(--subtle-blue)"/>
    <ellipse cx="128" cy="104" rx="99" ry="24"/><ellipse cx="128" cy="204" rx="99" ry="24"/>
    <ellipse cx="128" cy="70" rx="71" ry="16"/><ellipse cx="128" cy="238" rx="71" ry="16"/>
    <ellipse cx="128" cy="154" rx="49" ry="112"/><ellipse cx="128" cy="154" rx="89" ry="112"/>
    <path d="M16 154a112 32 0 0 0 224 0" stroke="var(--subtle-blue)"/>
  </g>
  ${curve('M128 154 L191 61',gray,1,'stroke-dasharray="4 4"')}
  ${dot(191,61,2.5,blue)}
  <g class="plate-math"><text x="161" y="82">r<tspan dy="5" font-size="13">c</tspan></text></g>
  <path d="M60 112L128 154 203 106" fill="none" stroke="var(--bond-edge)" stroke-linecap="round" stroke-width="13"/>
  <path d="M60 112L128 154 203 106" fill="none" stroke="url(#cv-stick)" stroke-width="10"/>
  <path d="M95 134 A39 39 0 0 1 161 133" stroke="${amber}" fill="none" stroke-width="2"/>
  <text x="128" y="105" class="plate-math" text-anchor="middle" style="fill:var(--curve-warm)">θ</text>
  ${atom(128,154,29,'o')}${atom(60,112,18,'h')}${atom(203,106,18,'h')}
  <path d="M52 135l68 42m-71-37 6-10m62 52 6-10" stroke="${gray}" stroke-width="1.15" fill="none"/>
  <text class="plate-math" x="74" y="174">r</text>
  <g font-size="15" text-anchor="middle" font-weight="590"><text x="128" y="160" fill="#fff">O</text><text x="60" y="118" fill="#143156">H</text><text x="203" y="112" fill="#143156">H</text></g>
  <g fill="none" stroke="var(--diagram-stroke)" stroke-width="1.05"><path d="M54 253l35-10m-35 10v-37m0 37 16 19"/></g>
  <g class="tiny-math"><text x="91" y="245">x</text><text x="70" y="285">y</text><text x="50" y="212">z</text></g>`;
}
function basis(){
  return seq(3,(_,i)=>{
    const y=106+i*61, color=[blue,green,blue][i];
    const xy=t=>[296+t*99,y-39*Math.exp(-((t-[.26,.48,.72][i])**2)/.035)];
    const shape=path(65,xy);
    return '<path d="'+shape+' L395 '+y+'H296Z" fill="'+color+'" opacity=".09"/>'+curve('M295 '+y+'h102',gray,.9)+curve(shape,color,2)+dot(...xy(.38),3,color)+
    '<text class="plate-math" x="279" y="'+(y-6)+'">φ<tspan dy="4" font-size="13">'+(i+1)+'</tspan></text>';
  })+curve('M333.62 54v178',amber,1.2,'stroke-dasharray="3 4"')+
  '<text class="plate-math" x="333.62" y="252" text-anchor="middle">r</text><text class="plate-math" x="340" y="285" text-anchor="middle">cos θ</text>';
}
function surface(){
  const well=u=>1-Math.exp(-2.31*(u-.3));
  const E=(u,v)=>87*well(u)**2+33*(2*v-1)**2;
  const xy=(u,v,z=E(u,v))=>[446+176*u+81*v,213+40*u-64*v-z];
  const strips=seq(25,(_,i)=>{
    const v=1-i/25,b=v-1/25;
    const d=path(52,t=>xy(t,v))+'L'+seq(52,t=>point(...xy(1-t,b)))+'Z';
    return '<path d="'+d+'" fill="url(#cv-surface)" stroke="none"/>';
  });
  const x=.515,tan=2*87*well(x)*2.31*Math.exp(-2.31*(x-.3));
  const tangent=path(2,t=>{const u=x+(t-.5)*.36;return xy(u,.5,E(x,.5)+(u-x)*tan)});
  const [px,py]=xy(x,.5);
  return `<g stroke="${gray}" fill="none" stroke-width="1.15" stroke-linecap="round">
  <path d="M440 50v177l188 43m-188-43 85-67" />
  <path d="M436 57l4-8 4 8m175 207 10 6-10 2" />
  <path d="M525 160l187 43-84 67" stroke-dasharray="3 4" stroke-width=".8"/></g>
  <text class="plate-math" x="433" y="39">E</text><text class="plate-math" x="638" y="276">r</text><text class="plate-math" x="688" y="239">θ</text>
  ${strips}
  <g opacity=".78">${seq(17,t=>curve(path(64,u=>xy(u,t)), 'var(--well-line)',.9))}
  ${seq(30,t=>curve(path(24,v=>xy(t,v)), 'var(--well-line)',.85))}</g>
  ${curve(path(64,t=>xy(t,.5)),blue,2.9)}
  ${curve(tangent,amber,2.7)}
  ${dot(px,py,6.4,'var(--panel)')}${dot(px,py,4.6,amber)}
  <g transform="translate(619 49)" class="plate-math"><text text-anchor="middle">F<tspan dy="5" font-size="14">i</tspan><tspan dy="-5"> = −∇</tspan><tspan dy="5" font-size="14">i</tspan><tspan dy="-5"> E</tspan></text></g>`;
}
const link=(x,y,w)=>`<g class="flow-leg" transform="translate(${x},${y})"><path d="M0 0h${w}m-6-4 6 4-6 4" fill="none" stroke="${blue}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle class="flow-pulse" r="3" fill="${blue}"/></g>`;
export function plate(t){
  const caption=t('两条键的长度和夹角确定三原子构型。图中示意距离的径向基展开和键角余弦，以及固定一条键时能量随另一条键长和夹角变化的势能面。蓝线是固定角度的切片，橙线是局部切线。','A bent triatomic geometry, radial features with the angle cosine, and a model energy surface with one bond held fixed. Blue marks a constant-angle scan. Orange marks its tangent.');
  return `<svg class="cover-plate" viewBox="0 0 724 336" role="img" aria-label="${caption}">
    <defs>
      <radialGradient id="cv-bubble" cx=".44" cy=".36" r=".66"><stop stop-color="var(--panel)" stop-opacity="0"/><stop offset=".86" stop-color="var(--subtle-blue)" stop-opacity=".09"/><stop offset="1" stop-color="var(--subtle-blue)" stop-opacity=".21"/></radialGradient>
      <radialGradient id="cv-o" cx=".32" cy=".22" r=".79"><stop stop-color="#fa9b79"/><stop offset=".48" stop-color="#ed6744"/><stop offset=".86" stop-color="#c34725"/><stop offset="1" stop-color="#a9361b"/></radialGradient>
      <radialGradient id="cv-h" cx=".33" cy=".22" r=".8"><stop stop-color="#fff"/><stop offset=".55" stop-color="#e3effe"/><stop offset=".94" stop-color="#9bbde3"/><stop offset="1" stop-color="#86aad6"/></radialGradient>
      <radialGradient id="cv-glow"><stop stop-color="white" stop-opacity=".44"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
      <linearGradient id="cv-stick" x2="0" y2="1"><stop stop-color="#a3c4e5"/><stop offset=".35" stop-color="#e1ebf5"/><stop offset="1" stop-color="#6b89b4"/></linearGradient>
      <linearGradient id="cv-surface" x2=".4" y2="1"><stop stop-color="var(--well-high)"/><stop offset=".52" stop-color="var(--well-med)"/><stop offset="1" stop-color="var(--well-low)"/></linearGradient>
      <pattern id="cv-dots" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".88" fill="var(--diagram-faint)"/></pattern>
    </defs>
    <rect width="724" height="292" fill="url(#cv-dots)" opacity=".56"/>
    ${environment()}${link(246,154,25)}${basis()}${link(403,154,25)}${surface()}
    <g class="plate-legend" text-anchor="middle" font-weight="530"><text x="128" y="315">${t('局域构型','Local environment')}</text><text x="339" y="315">${t('几何表示','Geometry features')}</text><text x="575" y="315">${t('势能面与力','Energy and forces')}</text></g>
  </svg>`;
}

function potential(){
  const y=x=>27+76*(1-(1-Math.exp(-.023*(x-109)))**2);
  return curve('M25 22v105h238M25 27h239',gray,1)+
    curve('M109 103v24',gray,1,'stroke-dasharray="3 3"')+
    curve(path(120,t=>{const x=78+180*t;return [x,y(x)]}),blue,2.4)+
    dot(109,103,4,amber)+dot(148,y(148),3.6,blue)+dot(91,y(91),3.6,blue)+
    '<g class="plate-label"><text x="9" y="22">E</text><text x="267" y="131">r</text><text x="102" y="142">r<tspan dy="3" font-size="11">e</tspan></text><text x="203" y="60">E(r)</text></g>';
}
function pointCloud(){
  const rays=[[.4,.89],[1.72,.79],[2.64,.96],[3.73,.79],[4.86,.99],[5.63,.72]];
  return '<circle cx="140" cy="73" r="66" fill="var(--glow)" stroke="var(--subtle-blue)" stroke-width="1.2" stroke-dasharray="3 4"/>'+
  rays.map(([a,r],j)=>{let x=140+62*r*Math.cos(a),y=73+62*r*Math.sin(a);return curve('M140 73L'+x+' '+y,'var(--subtle-blue)',1.6)+dot(x,y,6.1,j%3===0?green:blue)}).join('')+
  dot(140,73,8.5,amber)+curve('M159 59A23 23 0 0 1 161.2 82',amber,1.6)+
  '<g class="plate-label"><text x="169" y="74">θ</text><text x="108" y="32">rᵢⱼ</text></g>'+
  [ [48,42],[69,117],[211,111],[231,50],[45,79]].map(([x,y])=>dot(x,y,4,'var(--diagram-faint)')).join('');
}
// Lobes of the real d_(x²−y²) harmonic. Each ring samples its angular radius.
function lobes(){
  function xy(t,p,offset,angle){
    const r=30*Math.sin(p)**2*Math.cos(2*t);
    return [offset+r*Math.cos(t+angle)*Math.sin(p),74+r*Math.sin(t+angle)*Math.sin(p)*.94+Math.cos(p)*r*.42];
  }
  function single(x,a){
    return [0,1,2,3].map(i=>{
      const c=i%2?green:blue;
      const angle=a+i*pi/2;
      const outer=path(80,t=>xy((t-.5)*pi/2,pi/2,x,angle));
      return '<path d="'+outer+'" fill="'+c+'" opacity=".16"/>'+seq(10,t=>curve(path(39,u=>xy((u-.5)*pi/2,(.22+t*.56)*pi,x,angle)),c,.72))+
        seq(11,t=>curve(path(31,u=>xy((t-.5)*pi/2,u*pi,x,angle)),c,.64));
    }).join('');
  }
  return '<g transform="translate(-38 -41) scale(1.55)">'+single(70,.35)+single(160,1.1)+'</g>'+curve('M129 74h25m-6-5 6 5-6 5',gray,1.6)+'<text x="135" y="65" class="plate-label">R</text>';
}
export function thumbnail(i){
  return '<svg viewBox="0 0 280 148" class="path-image" aria-hidden="true">'+[potential,pointCloud,lobes][i]()+'</svg>';
}
