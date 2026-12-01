(function(){
function calculate(p) {
  const basis=2+2*Math.cos(p.angle*Math.PI/180);
  const b=.1/(.5+p.ridge/5), intercept=.5-2.5*b;
  const c1=b/5,c2=2*b/5;
  const predict=x=>intercept+c1*x+c2*2*x;
  const rmse=Math.hypot(predict(2)-.4,predict(3)-.6)/Math.sqrt(2);
  return {basis,intercept,c1,c2,rmse,energy:predict(basis)};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["linear-ace"]={...{"controls":[{"key":"angle","label":{"zh":"查询键角 / °","en":"Query angle / °"},"min":40,"max":150,"step":1,"value":60},{"key":"ridge","label":{"zh":"正则系数 λ","en":"Ridge parameter λ"},"min":0,"max":5,"step":0.1,"value":0}],"outputs":[{"key":"basis","label":{"zh":"收缩基 B","en":"Contracted basis B"}},{"key":"intercept","label":{"zh":"截距 a","en":"Intercept a"},"unit":"eV"},{"key":"c1","label":{"zh":"系数 c₁","en":"Coefficient c₁"},"unit":"eV"},{"key":"c2","label":{"zh":"系数 c₂","en":"Coefficient c₂"},"unit":"eV"},{"key":"rmse","label":{"zh":"两个训练角的 RMSE","en":"RMSE at training angles"},"unit":"eV"},{"key":"energy","label":{"zh":"预测局域能","en":"Predicted local energy"},"unit":"eV"}]},calculate};
})();
