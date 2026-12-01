(function(){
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
(globalThis.MLIP_STUDIOS ||= Object.create(null))["esen"]={...{"controls":[{"key":"radius","label":{"zh":"键长 r / Å","en":"Bond length r / Å"},"min":0.5,"max":2.4,"step":0.05,"value":1},{"key":"power","label":{"zh":"包络幂 p","en":"Envelope power p"},"min":1,"max":3,"step":1,"value":2},{"key":"delta","label":{"zh":"两近邻距离差 δ / Å","en":"Neighbor distance difference δ / Å"},"min":-0.2,"max":0.2,"step":0.01,"value":0},{"key":"edgeWeight","label":{"zh":"简化网络第一边映射权重 w","en":"First edge-map weight w"},"min":-2,"max":2,"step":0.1,"value":1}],"outputs":[{"key":"energy","label":{"zh":"单边能量","en":"Single-edge energy"},"unit":"eV"},{"key":"force","label":{"zh":"分支径向力（端点取外侧）","en":"Branch radial force (exterior at cutoff)"},"unit":"eV/Å"},{"key":"forceDiff","label":{"zh":"中心差分力","en":"Central-difference force"},"unit":"eV/Å"},{"key":"curvature","label":{"zh":"分支刚度（端点取外侧）","en":"Branch stiffness (exterior at cutoff)"},"unit":"eV/Å²"},{"key":"leftForce","label":{"zh":"截断内侧力极限","en":"Interior force limit at cutoff"},"unit":"eV/Å"},{"key":"leftCurvature","label":{"zh":"截断内侧刚度极限","en":"Interior stiffness limit at cutoff"},"unit":"eV/Å²"},{"key":"allEnergy","label":{"zh":"双邻居构型完整邻域能量","en":"Two-neighbor energy, full sum"},"unit":"eV"},{"key":"topEnergy","label":{"zh":"双邻居构型最近一边能量","en":"Two-neighbor energy, nearest only"},"unit":"eV"},{"key":"topJump","label":{"zh":"最近一边的换序跳幅","en":"Nearest-only jump at rank swap"},"unit":"eV"},{"key":"firstEdge","label":{"zh":"边映射预激活 z","en":"Edge preactivation z"}},{"key":"gatedMessage","label":{"zh":"乘包络的边消息 m","en":"Enveloped edge message m"}},{"key":"nodeGate","label":{"zh":"节点 SiLU 门值","en":"Node SiLU gate"}},{"key":"siteEnergy","label":{"zh":"该节点贡献 Eᵢ","en":"Site energy contribution Eᵢ"},"unit":"eV"},{"key":"siteForce","label":{"zh":"节点项对键长的力（端点取外侧）","en":"Site radial force (exterior at cutoff)"},"unit":"eV/Å"},{"key":"numericSiteForce","label":{"zh":"节点项中心差分力","en":"Central-difference site force"},"unit":"eV/Å"}]},calculate};
})();
