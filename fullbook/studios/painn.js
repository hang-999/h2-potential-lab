function calculate(p) {
  const theta = p.angle * Math.PI / 180, phi = p.rotation * Math.PI / 180;
  const directions = [phi, phi + theta];
  const vx = p.gate * directions.reduce((sum, a) => sum + Math.cos(a), 0);
  const vy = p.gate * directions.reduce((sum, a) => sum + Math.sin(a), 0);
  const vnorm = 2 * Math.hypot(vx, vy);
  const inner = 2 * (vx * vx + vy * vy);
  const scalar = 1.5 + vnorm / 2 + inner / 4;
  const x0 = p.gate * (1 + Math.cos(theta)), y0 = p.gate * Math.sin(theta);
  const rx = Math.cos(phi) * x0 - Math.sin(phi) * y0;
  const ry = Math.sin(phi) * x0 + Math.cos(phi) * y0;
  return {vx, vy, vnorm, inner, updatedX: 0.75 * vx, scalar, energy: 0.2 * scalar,
    residual: Math.hypot(vx - rx, vy - ry)};
}
