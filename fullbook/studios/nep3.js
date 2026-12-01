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
