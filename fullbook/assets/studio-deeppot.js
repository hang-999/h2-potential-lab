(function(){
function calculate(p) {
  const r = p.r, c = Math.cos(p.angle * Math.PI / 180);
  const t = Math.min(1, Math.max(0, r - 1.5));
  const switchValue = 1 - 10*t**3 + 15*t**4 - 6*t**5;
  const switchSlope = -30*t*t*(1-t)**2;
  const s = switchValue / r, ds = switchSlope/r - switchValue/r**2;
  const q = 1 + c;
  const d00 = (2 + 2*s*s + 2*s*q)/4;
  const d10 = (2 + 2*s**3 + (s+s*s)*q)/4;
  const derivative = (4*s + 2*q + 0.5*(6*s*s + (1+2*s)*q))/4;
  return {s, d00, d10, energy:d00 + 0.5*d10, force:-derivative*ds};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["deeppot"]={...{"controls":[{"key":"angle","label":{"zh":"键角 θ / °","en":"Bond angle θ / °"},"min":40,"max":150,"step":1,"value":90},{"key":"r","label":{"zh":"第二键长 / Å","en":"Second bond / Å"},"min":0.7,"max":2.8,"step":0.01,"value":1}],"outputs":[{"key":"s","label":{"zh":"第二键的开关值 s","en":"Switch on bond 2"}},{"key":"d00","label":{"zh":"D₀₀","en":"D₀₀"}},{"key":"d10","label":{"zh":"D₁₀","en":"D₁₀"}},{"key":"energy","label":{"zh":"中心原子能 ε_O","en":"Central atomic energy"},"unit":"eV"},{"key":"force","label":{"zh":"−∂ε_O/∂r","en":"−∂ε_O/∂r"},"unit":"eV/Å"}]},calculate};
})();
