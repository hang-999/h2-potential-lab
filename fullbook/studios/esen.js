function calculate(p) {
  const cutoff = 2, power = Math.round(p.power);
  function edge(radius, slope) {
    if (radius >= cutoff) return {energy:0, force:0, curvature:0};
    const s = 1 - radius / cutoff;
    const f = s ** power;
    const df = -power * s ** (power - 1) / cutoff;
    const ddf = power > 1 ? power * (power - 1) * s ** (power - 2) / cutoff ** 2 : 0;
    return {energy:slope * radius * f, force:-slope * (f + radius * df),
            curvature:slope * (2 * df + radius * ddf)};
  }
  function site(radius) {
    const z = 1.5 * p.edgeWeight * radius;
    const sigmoid = x => 1 / (1 + Math.exp(-x));
    const silu = x => x * sigmoid(x);
    const siluSlope = x => sigmoid(x) * (1 + x * (1 - sigmoid(x)));
    const s = Math.max(0, 1 - radius / cutoff);
    const f = s ** power;
    const df = radius < cutoff ? -power * s ** (power - 1) / cutoff : 0;
    const message = 0.5 * silu(z) * f;
    const dMessage = 0.5 * (siluSlope(z) * 1.5 * p.edgeWeight * f + silu(z) * df);
    const node = 0.5 + message;
    const gate = silu(node);
    return {firstEdge:z, gatedMessage:message, nodeGate:gate,
            siteEnergy:0.2 * node * (1 + gate),
            siteForce:-0.2 * (1 + gate + node * siluSlope(node)) * dMessage};
  }
  const h = 0.001;
  const selected = edge(p.radius, 1);
  const forceDiff = -(edge(p.radius + h, 1).energy - edge(p.radius - h, 1).energy) / (2*h);
  const r1 = 1 - p.delta/2, r2 = 1 + p.delta/2;
  const e1 = edge(r1, 1).energy, e2 = edge(r2, 2).energy;
  const topJump = Math.abs(edge(1, 1).energy - edge(1, 2).energy);
  // Evaluate analytic one-sided limits at the fixed cutoff, with k = 1.
  const leftForce = power === 1 ? 1 : 0;
  const leftCurvature = power === 1 ? -2 / cutoff : power === 2 ? 2 / cutoff : 0;
  const numericSiteForce = -(site(p.radius+h).siteEnergy - site(p.radius-h).siteEnergy) / (2*h);
  return {...selected, ...site(p.radius), numericSiteForce, forceDiff, leftForce, leftCurvature, allEnergy:e1+e2,
          topEnergy:r1 <= r2 ? e1 : e2, topJump};
}
