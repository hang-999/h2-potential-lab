(function(){
function calculate(p) {
  const task = Math.round(p.task);
  function route(t) {
    const c = p.composition + 0.5 * t + 0.25 * p.charge + 0.25 * (p.multiplicity - 1);
    const hidden = [Math.max(0, c), Math.max(0, 1 - c)];
    // The second affine layer is the identity; hidden is already nonnegative.
    const logits = hidden.map(x => Math.log(2) * x);
    const alpha = 1 / (1 + Math.exp(logits[1] - logits[0]));
    return {alpha, scale:2 * alpha - (1 - alpha)};
  }
  const current = route(task), opposite = route(1 - task);
  const phi = p.rotation * Math.PI / 180;
  const x = [p.radius * Math.cos(phi), p.radius * Math.sin(phi), 0];
  const alpha1 = current.alpha, alpha2 = 1 - alpha1;
  const explicit = x.map(v => alpha1 * (2*v) + alpha2 * (-v));
  const y = x.map(v => current.scale * v);
  const energy = y.reduce((sum,v) => sum+v*v, 0);
  const otherEnergy = x.reduce((sum,v) => sum+(opposite.scale*v)**2, 0);
  return {alpha1, alpha2, fused:current.scale, yx:y[0], yy:y[1],
          mergeError:Math.hypot(...y.map((v,i) => v-explicit[i])), energy,
          otherAlpha:opposite.alpha, otherEnergy, staleError:Math.abs(otherEnergy-energy)};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["uma"]={...{"controls":[{"key":"composition","label":{"zh":"元素组成编码 c","en":"Composition encoding c"},"min":0,"max":1,"step":0.05,"value":0.5},{"key":"task","label":{"zh":"教学任务位（0 或 1）","en":"Toy task bit (0 or 1)"},"min":0,"max":1,"step":1,"value":0},{"key":"charge","label":{"zh":"总电荷 Q / e","en":"Total charge Q / e"},"min":-1,"max":1,"step":1,"value":0},{"key":"multiplicity","label":{"zh":"自旋多重度 M = 2S + 1","en":"Spin multiplicity M = 2S + 1"},"min":1,"max":3,"step":1,"value":1},{"key":"radius","label":{"zh":"示例键长 r / Å","en":"Toy bond length r / Å"},"min":0.5,"max":2,"step":0.05,"value":1},{"key":"rotation","label":{"zh":"构型旋转 φ / °","en":"Geometry rotation φ / °"},"min":0,"max":180,"step":1,"value":0}],"outputs":[{"key":"alpha1","label":{"zh":"专家 1 权重","en":"Weight of expert 1"}},{"key":"alpha2","label":{"zh":"专家 2 权重","en":"Weight of expert 2"}},{"key":"fused","label":{"zh":"合并矩阵对角元","en":"Diagonal of fused matrix"}},{"key":"yx","label":{"zh":"输出向量 x 分量","en":"Output vector, x"}},{"key":"yy","label":{"zh":"输出向量 y 分量","en":"Output vector, y"}},{"key":"mergeError","label":{"zh":"显式混合与合并误差","en":"Explicit versus fused residual"}},{"key":"energy","label":{"zh":"当前任务教学能量","en":"Toy energy at current task"},"unit":"eV"},{"key":"otherAlpha","label":{"zh":"另一任务的专家 1 权重","en":"Expert-one weight at opposite task"}},{"key":"otherEnergy","label":{"zh":"另一任务教学能量","en":"Toy energy at opposite task"},"unit":"eV"},{"key":"staleError","label":{"zh":"换任务后复用旧矩阵的绝对误差","en":"Absolute error of stale merge after task switch"},"unit":"eV"}]},calculate};
})();
