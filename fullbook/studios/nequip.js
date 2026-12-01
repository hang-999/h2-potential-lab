function calculate(p) {
  const theta = p.angle * Math.PI / 180, norm = Math.sqrt(p.neighbors);
  const sign = p.invert === 1 ? -1 : 1;
  const vx = sign * (1 + Math.cos(theta)) / norm, vy = sign * Math.sin(theta) / norm;
  const dx = -sign;  // Unit direction at H1, pointing back to O.
  const scalar = vx * dx / norm, axialZ = -vy * dx / norm;
  const qxx = vx * dx / norm - scalar / 3, qyy = -scalar / 3, qzz = -scalar / 3;
  return {vx, vy, scalar, axialZ, qxx, trace: qxx + qyy + qzz, energy: 0.2 * scalar};
}
