(function(){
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
(globalThis.MLIP_STUDIOS ||= Object.create(null))["painn"]={...{"controls":[{"key":"angle","label":{"zh":"键角 θ","en":"Bond angle θ"},"min":30,"max":180,"step":5,"value":90},{"key":"rotation","label":{"zh":"刚体转角 φ","en":"Rigid rotation φ"},"min":0,"max":180,"step":5,"value":0},{"key":"gate","label":{"zh":"方向门 g","en":"Directional gate g"},"min":0,"max":2,"step":0.25,"value":1}],"outputs":[{"key":"vx","label":{"zh":"聚合向量 x","en":"Aggregated vector x"}},{"key":"vy","label":{"zh":"聚合向量 y","en":"Aggregated vector y"}},{"key":"vnorm","label":{"zh":"‖Vv‖","en":"‖Vv‖"}},{"key":"inner","label":{"zh":"Uv·Vv","en":"Uv·Vv"}},{"key":"updatedX","label":{"zh":"更新后向量 x","en":"Updated vector x"}},{"key":"scalar","label":{"zh":"更新后标量","en":"Updated scalar"}},{"key":"energy","label":{"zh":"中心能量项","en":"Site energy term"},"unit":"eV"},{"key":"residual","label":{"zh":"向量旋转残差","en":"Vector rotation residual"}}]},calculate};
})();
