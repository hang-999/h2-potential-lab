(function(){
function calculate(p) {
  const theta = p.angle * Math.PI / 180, norm = Math.sqrt(p.neighbors);
  const sign = p.invert === 1 ? -1 : 1;
  const vx = sign * (1 + Math.cos(theta)) / norm, vy = sign * Math.sin(theta) / norm;
  const dx = -sign;  // Unit direction at H1, pointing back to O.
  const scalar = vx * dx / norm, axialZ = -vy * dx / norm;
  const qxx = vx * dx / norm - scalar / 3, qyy = -scalar / 3, qzz = -scalar / 3;
  return {vx, vy, scalar, axialZ, qxx, trace: qxx + qyy + qzz, energy: 0.2 * scalar};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["nequip"]={...{"controls":[{"key":"angle","label":{"zh":"键角 θ（度）","en":"Bond angle θ (deg)"},"min":30,"max":180,"step":5,"value":90},{"key":"neighbors","label":{"zh":"平均邻居数 Z","en":"Mean neighbor count Z"},"min":1,"max":8,"step":1,"value":2},{"key":"invert","label":{"zh":"空间反演 0/1","en":"Spatial inversion 0/1"},"min":0,"max":1,"step":1,"value":0}],"outputs":[{"key":"vx","label":{"zh":"第一轮 1o：x","en":"First-layer 1o: x"}},{"key":"vy","label":{"zh":"第一轮 1o：y","en":"First-layer 1o: y"}},{"key":"scalar","label":{"zh":"第二轮 0e 点积","en":"Second-layer 0e dot product"}},{"key":"axialZ","label":{"zh":"第二轮 1e：z","en":"Second-layer 1e: z"}},{"key":"qxx","label":{"zh":"第二轮 2e：Qxx","en":"Second-layer 2e: Qxx"}},{"key":"trace","label":{"zh":"Q 的迹","en":"Trace of Q"}},{"key":"energy","label":{"zh":"单一读出项","en":"Single readout term"},"unit":"eV"}]},calculate};
})();
