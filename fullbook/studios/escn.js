function calculate(p) {
  const t=p.angle*Math.PI/180, q=Math.PI/2-t, roll=p.roll*Math.PI/180;
  const h=[1,2,3], a=0.5, b=p.mix, c=2;
  function rz([x,y,z],s) { return [Math.cos(s)*x-Math.sin(s)*y, Math.sin(s)*x+Math.cos(s)*y,z]; }
  function ry([x,y,z],s) { return [Math.cos(s)*x+Math.sin(s)*z,y,-Math.sin(s)*x+Math.cos(s)*z]; }
  function message(s) {
    const [x,y,z]=ry(rz(h,q),s);
    return rz(ry([a*x+b*z,c*y,a*z-b*x],-s),-q);
  }
  const u=[Math.cos(t),Math.sin(t),0], dot=u[0]*h[0]+u[1]*h[1];
  const cross=[u[1]*h[2],-u[0]*h[2],u[0]*h[1]-u[1]*h[0]];
  const ref=h.map((v,i)=>a*v+(c-a)*dot*u[i]+b*cross[i]);
  const m=message(roll), m0=message(0), local=ry(rz(h,q),roll);
  const dist=(v,w)=>Math.hypot(...v.map((x,i)=>x-w[i]));
  return {localX:local[0],axial:local[1],x:m[0],y:m[1],z:m[2],gauge:dist(m,m0),residual:dist(m,ref)};
}
