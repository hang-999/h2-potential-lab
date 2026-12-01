(function(){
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
(globalThis.MLIP_STUDIOS ||= Object.create(null))["equiformerv2"]={...{"controls":[{"key":"context","label":{"zh":"第二边标量通道 c","en":"Edge-two channel c"},"min":0,"max":2,"step":0.1,"value":1},{"key":"renorm","label":{"zh":"注意力 LN（0 关，1 开）","en":"Attention LN (0 off, 1 on)"},"min":0,"max":1,"step":1,"value":1},{"key":"angle","label":{"zh":"两条边的夹角 / °","en":"Angle between edges / °"},"min":0,"max":180,"step":1,"value":90},{"key":"rotation","label":{"zh":"整体绕 z 旋转 / °","en":"Global rotation about z / °"},"min":0,"max":180,"step":1,"value":0}],"outputs":[{"key":"logit1","label":{"zh":"第一边 logit","en":"First logit"}},{"key":"logit2","label":{"zh":"第二边 logit","en":"Second logit"}},{"key":"alpha1","label":{"zh":"第一边权重","en":"First attention weight"}},{"key":"alpha2","label":{"zh":"第二边权重","en":"Second attention weight"}},{"key":"mx","label":{"zh":"加权值 x 分量","en":"Weighted value, x"}},{"key":"my","label":{"zh":"加权值 y 分量","en":"Weighted value, y"}},{"key":"retainedScalar","label":{"zh":"保留的 SiLU 标量","en":"Retained SiLU scalar"}},{"key":"projectedX","label":{"zh":"球面激活后的一阶 x 分量","en":"Degree-one x after activation"}},{"key":"gridError","label":{"zh":"六点球面投影旋转残差","en":"Six-point spherical projection error"}}]},calculate};
})();
