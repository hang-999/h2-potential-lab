function calculate(p) {
  const z=p.morph/(100*Math.sqrt(3)), t=Math.sqrt(1-z*z);
  const angle=p.rotation*Math.PI/180, c=Math.cos(angle), s=Math.sin(angle);
  const dirs=[[t,0,z],[-t,0,z],[0,t,-z],[0,-t,-z]].map(([x,y,v])=>[c*x+s*v,y,-s*x+c*v]);
  const first=Math.hypot(...[0,1,2].map(i=>dirs.reduce((sum,u)=>sum+u[i],0)));
  const m=[0,1,2].map(i=>[0,1,2].map(j=>dirs.reduce((sum,u)=>sum+u[i]*u[j],0)));
  const contraction=m.flat().reduce((sum,x)=>sum+x*x,0);
  return {first,qxx:m[0][0],qxz:m[0][2],trace:m[0][0]+m[1][1]+m[2][2],contraction,energy:.1*contraction};
}
