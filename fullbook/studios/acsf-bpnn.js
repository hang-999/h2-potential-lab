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
