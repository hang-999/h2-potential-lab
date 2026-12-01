(function(){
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
(globalThis.MLIP_STUDIOS ||= Object.create(null))["escn"]={...{"controls":[{"key":"angle","label":{"zh":"边方向 θ（度）","en":"Edge angle θ (deg)"},"min":0,"max":180,"step":5,"value":0},{"key":"roll","label":{"zh":"局部横轴 ψ（度）","en":"Edge-frame roll ψ (deg)"},"min":0,"max":180,"step":5,"value":0},{"key":"mix","label":{"zh":"横向混合 b","en":"Transverse mixing b"},"min":-1,"max":1,"step":0.25,"value":0.25}],"outputs":[{"key":"localX","label":{"zh":"h_loc,x","en":"h_loc,x"}},{"key":"axial","label":{"zh":"m=0 输入","en":"Input m=0"}},{"key":"x","label":{"zh":"全局消息 x","en":"Global message x"}},{"key":"y","label":{"zh":"全局消息 y","en":"Global message y"}},{"key":"z","label":{"zh":"全局消息 z","en":"Global message z"}},{"key":"gauge","label":{"zh":"横轴选择残差","en":"Frame-roll residual"}},{"key":"residual","label":{"zh":"全局收缩残差","en":"Global-contraction residual"}}]},calculate};
})();
