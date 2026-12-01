(function(){
function calculate(p) {
  const cos=Math.cos(p.angle*Math.PI/180), w=p.weight;
  function evaluate(x){
    const rho0=(1+x)**2, rho1=1+x*x+2*x*cos, rho2=1+x*x+2*x*cos*cos;
    return {rho0,rho1,rho2,energy:.1*rho1+.05*rho2};
  }
  const derivative=.2*(w+cos)+.1*(w+cos*cos), h=1e-5;
  const numeric=(evaluate(w+h).energy-evaluate(w-h).energy)/(2*h);
  return {...evaluate(w),derivative,error:Math.abs(derivative-numeric)};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["eann"]={...{"controls":[{"key":"angle","label":{"zh":"键角 / °","en":"Bond angle / °"},"min":30,"max":150,"step":1,"value":90},{"key":"weight","label":{"zh":"B 的元素振幅 w","en":"Species amplitude w for B"},"min":-2,"max":2,"step":0.05,"value":1}],"outputs":[{"key":"rho0","label":{"zh":"零阶密度","en":"Degree-zero density"}},{"key":"rho1","label":{"zh":"一阶密度","en":"First-degree density"}},{"key":"rho2","label":{"zh":"二阶密度","en":"Second-degree density"}},{"key":"energy","label":{"zh":"局域能量","en":"Local energy"},"unit":"eV"},{"key":"derivative","label":{"zh":"解析 ∂ε/∂w","en":"Analytic ∂ε/∂w"},"unit":"eV"},{"key":"error","label":{"zh":"与中心差分的绝对差","en":"Absolute difference vs finite difference"},"unit":"eV"}]},calculate};
})();
