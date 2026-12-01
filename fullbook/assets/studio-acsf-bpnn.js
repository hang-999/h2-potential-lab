(function(){
function calculate(p) {
  const t=p.angle*Math.PI/180, hx=Math.cos(t), hy=Math.sin(t);
  const cutoff=r=>r>=2?0:(1+Math.cos(Math.PI*r/2))/2;
  const radial=r=>Math.exp(-((r-1)**2))*cutoff(r);
  function sample(y){
    const positions=[[0,0],[1,0],[hx,y]], energies=[];
    let radialO, angularO;
    for (let i=0;i<3;i++) {
      const others=[0,1,2].filter(j=>j!==i);
      const rays=others.map(j=>positions[j].map((v,k)=>v-positions[i][k]));
      const [ra,rb]=rays.map(v=>Math.hypot(...v));
      const rab=Math.hypot(...rays[0].map((v,k)=>v-rays[1][k]));
      const cosine=rays[0].reduce((s,v,k)=>s+v*rays[1][k],0)/(ra*rb);
      const angle=(1+cosine)*2**(-(ra*ra+rb*rb+rab*rab))*cutoff(ra)*cutoff(rb)*cutoff(rab);
      if (i===0) {
        radialO=radial(ra)+radial(rb); angularO=angle;
        energies.push(.2*radialO+p.weight*angle);
      } else energies.push(.1*radial(ra)+.05*radial(rb)+.3*angle);
    }
    return {radial:radialO,angular:angularO,oxygen:energies[0],hydrogen:energies[1]+energies[2],energy:energies.reduce((a,b)=>a+b,0)};
  }
  const h=1e-5;
  return {...sample(hy),fy:-(sample(hy+h).energy-sample(hy-h).energy)/(2*h)};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["acsf-bpnn"]={...{"controls":[{"key":"angle","label":{"zh":"中心键角 / °","en":"Central bond angle / °"},"min":45,"max":145,"step":1,"value":90},{"key":"weight","label":{"zh":"O 角槽读出权重 / eV","en":"O angular readout weight / eV"},"min":0,"max":4,"step":0.1,"value":2}],"outputs":[{"key":"radial","label":{"zh":"O 的 G₂(H)","en":"G₂(H) at O"}},{"key":"angular","label":{"zh":"O 的 G₄(HH)","en":"G₄(HH) at O"}},{"key":"oxygen","label":{"zh":"O 原子贡献","en":"O contribution"},"unit":"eV"},{"key":"hydrogen","label":{"zh":"两个 H 贡献之和","en":"Sum of H contributions"},"unit":"eV"},{"key":"energy","label":{"zh":"构型总能","en":"Structure energy"},"unit":"eV"},{"key":"fy","label":{"zh":"H₂ 的 F_y","en":"F_y on H₂"},"unit":"eV/Å"}]},calculate};
})();
