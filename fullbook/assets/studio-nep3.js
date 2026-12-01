(function(){
function calculate(p) {
  function basis(r) {
    if (r >= 2) return [0, 0, 0, 0];
    const u = r / 2 - 1;
    const cutoff = (1 + Math.cos(Math.PI * r / 2)) / 2;
    const derivative = -Math.PI * Math.sin(Math.PI * r / 2) / 4;
    return [cutoff, u*u*cutoff, derivative, u*cutoff + u*u*derivative];
  }
  const [f0, f1, d0, d1] = basis(p.r);
  const cosine = Math.cos(p.angle * Math.PI / 180);
  const g1 = 0.5 + 0.125 * p.angleCoeff;
  const g2 = f0 + f1 * p.angleCoeff;
  const radial = 0.5 + f0 + p.coeff * (0.125 + f1);
  const angular = g1*g1 + g2*g2 + 2*g1*g2*cosine;
  const sensitivity = 0.1 * (0.125 + f1);
  const angularSensitivity = 0.1 * ((g1 + g2*cosine)*0.125 + (g2 + g1*cosine)*f1);
  const force = -0.1*(d0 + p.coeff*d1) - 0.1*(g2 + g1*cosine)*(d0 + p.angleCoeff*d1);
  return {f1, radial, angular, sensitivity, angularSensitivity, energy: 0.1*radial + 0.05*angular, force};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["nep3"]={...{"controls":[{"key":"angle","label":{"zh":"键角 / °","en":"Angle / °"},"min":40,"max":145,"step":1,"value":60},{"key":"r","label":{"zh":"第二键长 / Å","en":"Second bond / Å"},"min":0.7,"max":2.3,"step":0.01,"value":1},{"key":"coeff","label":{"zh":"径向展开系数 cᴿ","en":"Radial coefficient cᴿ"},"min":0,"max":6,"step":0.1,"value":4},{"key":"angleCoeff","label":{"zh":"角向展开系数 cᴬ","en":"Angular coefficient cᴬ"},"min":0,"max":6,"step":0.1,"value":4}],"outputs":[{"key":"f1","label":{"zh":"第二键 f₁","en":"f₁ on second bond"}},{"key":"radial","label":{"zh":"径向通道 q_R","en":"Radial channel q_R"}},{"key":"angular","label":{"zh":"角向通道 q_A","en":"Angular channel q_A"}},{"key":"sensitivity","label":{"zh":"径向系数灵敏度 ∂ε_O/∂cᴿ","en":"Radial sensitivity ∂ε_O/∂cᴿ"},"unit":"eV"},{"key":"angularSensitivity","label":{"zh":"角向系数灵敏度 ∂ε_O/∂cᴬ","en":"Angular sensitivity ∂ε_O/∂cᴬ"},"unit":"eV"},{"key":"energy","label":{"zh":"局域能","en":"Local energy"},"unit":"eV"},{"key":"force","label":{"zh":"第二键局域径向力","en":"Local radial force on bond 2"},"unit":"eV/Å"}]},calculate};
})();
