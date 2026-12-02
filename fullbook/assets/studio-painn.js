(function(){
function calculate(p) {
  const theta = p.angle*Math.PI/180, phi = p.rotation*Math.PI/180;
  const edge1x = p.gate*Math.cos(phi), edge1y = p.gate*Math.sin(phi);
  const edge2x = p.gate*Math.cos(phi+theta), edge2y = p.gate*Math.sin(phi+theta);
  const vx = edge1x + edge2x, vy = edge1y + edge2y;
  const vnorm = 2*Math.hypot(vx,vy), inner = 2*(vx*vx + vy*vy);
  const scalar = 1.5 + vnorm/2 + inner/4;
  const x0 = p.gate*(1 + Math.cos(theta)), y0 = p.gate*Math.sin(theta);
  const rx = Math.cos(phi)*x0 - Math.sin(phi)*y0;
  const ry = Math.sin(phi)*x0 + Math.cos(phi)*y0;
  return {edge1x, edge1y, edge2x, edge2y, vx, vy, vnorm, inner, updatedX:0.75*vx,
          updatedY:0.75*vy, scalar, energy:0.2*scalar, residual:Math.hypot(vx-rx,vy-ry)};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["painn"]={...{"controls":[{"key":"angle","label":{"zh":"键角 θ","en":"Bond angle θ"},"min":30,"max":180,"step":5,"value":90},{"key":"rotation","label":{"zh":"刚体转角 φ","en":"Rigid rotation φ"},"min":0,"max":180,"step":5,"value":0},{"key":"gate","label":{"zh":"方向门 g","en":"Directional gate g"},"min":0,"max":2,"step":0.25,"value":1}],"outputs":[{"key":"edge1x","label":{"zh":"H1→O 消息 · x","en":"H1→O message · x"}},{"key":"edge1y","label":{"zh":"H1→O 消息 · y","en":"H1→O message · y"}},{"key":"edge2x","label":{"zh":"H2→O 消息 · x","en":"H2→O message · x"}},{"key":"edge2y","label":{"zh":"H2→O 消息 · y","en":"H2→O message · y"}},{"key":"vx","label":{"zh":"聚合向量 x","en":"Aggregated vector x"}},{"key":"vy","label":{"zh":"聚合向量 y","en":"Aggregated vector y"}},{"key":"vnorm","label":{"zh":"‖Vv‖","en":"‖Vv‖"}},{"key":"inner","label":{"zh":"Uv·Vv","en":"Uv·Vv"}},{"key":"updatedX","label":{"zh":"更新后向量 x","en":"Updated vector x"}},{"key":"updatedY","label":{"zh":"更新后向量 y","en":"Updated vector y"}},{"key":"scalar","label":{"zh":"更新后标量","en":"Updated scalar"}},{"key":"energy","label":{"zh":"中心能量项","en":"Site energy term"},"unit":"eV"},{"key":"residual","label":{"zh":"向量旋转残差","en":"Vector rotation residual"}}]},calculate};
})();
