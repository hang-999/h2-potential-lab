(function(){
function geometry(r, angle, rotation) {
  const t = Math.min(1, Math.max(0, r - 1.5));
  const f = 1 - 10*t**3 + 15*t**4 - 6*t**5;
  const s = f/r;
  const phi = rotation*Math.PI/180;
  const theta = angle*Math.PI/180;
  return {
    rows: [[1, Math.cos(phi), Math.sin(phi), 0],
           [s, s*Math.cos(phi+theta), s*Math.sin(phi+theta), 0]],
    ds: -30*t*t*(1-t)**2/r - f/r**2,
  };
}

function contract(rows) {
  const B = [0, 1].map(k => rows[0].map((_, a) =>
    rows.reduce((sum, row) => sum + row[0]**k * row[a], 0)));
  const [d00, d10] = B.map(b => b.reduce((sum, x, a) => sum + x*B[0][a], 0)/4);
  return {b0x:B[0][1], b0y:B[0][2], d00, d10, energy:d00 + 0.5*d10};
}

function calculate(p) {
  const {r, angle, rotation=0} = p;
  const {rows, ds} = geometry(r, angle, rotation);
  const [s, r2x, r2y] = rows[1];
  const q = 1 + Math.cos(angle*Math.PI/180);
  const force = -ds*((4*s + 2*q)/4 + (6*s*s + (1+2*s)*q)/8);
  const h = 1e-5;
  const plus = contract(geometry(r+h, angle, rotation).rows).energy;
  const minus = contract(geometry(r-h, angle, rotation).rows).energy;
  return {s, r2x, r2y, ...contract(rows), force, forceFD:-(plus-minus)/(2*h)};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["deeppot"]={...{"controls":[{"key":"angle","label":{"zh":"键角 θ / °","en":"Bond angle θ / °"},"min":40,"max":150,"step":1,"value":90},{"key":"r","label":{"zh":"第二键长 / Å","en":"Second bond / Å"},"min":0.7,"max":2.8,"step":0.01,"value":1},{"key":"rotation","label":{"zh":"绕 z 刚体转角 φ / °","en":"Rigid rotation about z, φ / °"},"min":0,"max":180,"step":5,"value":0}],"outputs":[{"key":"s","label":{"zh":"径向权重 s₂","en":"Radial weight s₂"}},{"key":"r2x","label":{"zh":"环境行 H₂ · x","en":"H₂ environment row · x"}},{"key":"r2y","label":{"zh":"环境行 H₂ · y","en":"H₂ environment row · y"}},{"key":"b0x","label":{"zh":"B₀ · x","en":"B₀ · x"}},{"key":"b0y","label":{"zh":"B₀ · y","en":"B₀ · y"}},{"key":"d00","label":{"zh":"D₀₀","en":"D₀₀"}},{"key":"d10","label":{"zh":"D₁₀","en":"D₁₀"}},{"key":"energy","label":{"zh":"中心原子能 ε_O","en":"Central atomic energy"},"unit":"eV"},{"key":"force","label":{"zh":"−∂ε_O/∂r","en":"−∂ε_O/∂r"},"unit":"eV/Å"},{"key":"forceFD","label":{"zh":"中心差分径向力","en":"Finite-difference radial force"},"unit":"eV/Å"}]},calculate};
})();
