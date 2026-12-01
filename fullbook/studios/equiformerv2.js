function calculate(p) {
  function score(row) {
    const mean = row.reduce((sum, x) => sum + x, 0) / row.length;
    const variance = row.reduce((sum, x) => sum + (x - mean) ** 2, 0) / row.length;
    const x = p.renorm >= 0.5 ? (row[0] - mean) / Math.sqrt(variance + 1e-8) : row[0];
    return x >= 0 ? x : 0.2 * x;
  }
  const logit1 = score([1, 0, -1]);
  const logit2 = score([-1, p.context, 0]);
  const alpha1 = 1 / (1 + Math.exp(logit2 - logit1));
  const alpha2 = 1 - alpha1;
  const angle = p.angle * Math.PI / 180;
  const m = [alpha1 + alpha2 * Math.cos(angle), alpha2 * Math.sin(angle)];
  const phi = p.rotation * Math.PI / 180;
  const rotate = ([x, y]) => [Math.cos(phi)*x-Math.sin(phi)*y, Math.sin(phi)*x+Math.cos(phi)*y];
  const silu = x => x / (1 + Math.exp(-x));
  // Opposite quadrature points cancel in pairs in the degree-one projection.
  const project = row => row.map(x => (silu(0.5 + x) - silu(0.5 - x)) / 2);
  const [mx, my] = rotate(m);
  const projected = project([mx, my]);
  const rotated = rotate(project(m));
  const gridError = Math.hypot(projected[0] - rotated[0], projected[1] - rotated[1]);
  return {logit1, logit2, alpha1, alpha2, mx, my, retainedScalar:silu(1), projectedX:projected[0], gridError};
}
