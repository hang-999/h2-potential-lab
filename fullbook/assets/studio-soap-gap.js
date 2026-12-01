(function(){
function calculate(p) {
  const power = t => 2 + 2*Math.cos(t*Math.PI/180);
  const kernel = (a,b) => (16+a*b)**2 / ((16+a*a)*(16+b*b));
  const a=power(90), b=power(60), q=power(p.angle), cross=kernel(a,b);
  const mean=.2/(1+p.ridge+cross), diff=.016/(1+p.ridge-cross);
  const alpha1=mean+diff, alpha2=mean-diff;
  const first=alpha1*kernel(q,a), second=alpha2*kernel(q,b);
  return {power:q,cross,alpha1,alpha2,first,second,energy:first+second};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["soap-gap"]={...{"controls":[{"key":"angle","label":{"zh":"查询键角 / °","en":"Query angle / °"},"min":40,"max":150,"step":1,"value":60},{"key":"ridge","label":{"zh":"正则系数 λ","en":"Ridge parameter λ"},"min":0,"max":0.16,"step":0.002,"value":0.032}],"outputs":[{"key":"power","label":{"zh":"查询的一阶功率谱","en":"First-degree query power"}},{"key":"cross","label":{"zh":"参考核 K₁₂","en":"Reference kernel K₁₂"}},{"key":"alpha1","label":{"zh":"α₁","en":"α₁"},"unit":"eV"},{"key":"alpha2","label":{"zh":"α₂","en":"α₂"},"unit":"eV"},{"key":"first","label":{"zh":"第一项贡献","en":"First contribution"},"unit":"eV"},{"key":"second","label":{"zh":"第二项贡献","en":"Second contribution"},"unit":"eV"},{"key":"energy","label":{"zh":"局域能预测","en":"Local prediction"},"unit":"eV"}]},calculate};
})();
