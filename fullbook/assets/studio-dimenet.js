(function(){
function calculate(p) {
  const angle = p.angle * Math.PI / 180;
  const directions = [[1,0], [Math.cos(angle),Math.sin(angle)]];
  if (Math.round(p.extra)) directions.push([-1,0]);
  const silu = x => x / (1 + Math.exp(-x));
  const target = 1;
  const terms = [];
  for (let source = 0; source < directions.length; source++) {
    if (source === target) continue;
    const [sx,sy] = directions[source];
    const [tx,ty] = directions[target];
    const incoming = source === 0 ? p.message : p.message / 2;
    terms.push(2 * (sx * tx + sy * ty) * silu(incoming));
  }
  const aggregate = terms.reduce((s,x) => s + x, 0);
  const updated = 0.2 + silu(silu(aggregate));
  return {triplets: terms.length, cosine: directions[target][0], first: terms[0],
    other: terms[1] || 0, aggregate, updated, energy: 0.1 * updated};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["dimenet"]={...{"controls":[{"key":"angle","label":{"zh":"H₁—O—H₂ 夹角","en":"H₁–O–H₂ angle"},"min":30,"max":150,"step":1,"value":60},{"key":"message","label":{"zh":"H₁→O 源状态","en":"H₁→O source state"},"min":-2,"max":2,"step":0.1,"value":1},{"key":"extra","label":{"zh":"增加 −x 方向的 H₃（0/1）","en":"Include H₃ along −x (0/1)"},"min":0,"max":1,"step":1,"value":0}],"outputs":[{"key":"triplets","label":{"zh":"目标边的有效三元组数","en":"Eligible triplets into target"}},{"key":"cosine","label":{"zh":"中心处的第一夹角余弦","en":"Cosine at the center"}},{"key":"first","label":{"zh":"H₁→O→H₂ 贡献","en":"H₁→O→H₂ contribution"}},{"key":"other","label":{"zh":"H₃→O→H₂ 贡献","en":"H₃→O→H₂ contribution"}},{"key":"aggregate","label":{"zh":"目标边收到的和","en":"Sum into target edge"}},{"key":"updated","label":{"zh":"更新后的 O→H₂ 状态","en":"Updated O→H₂ state"}},{"key":"energy","label":{"zh":"目标 H₂ 的读出贡献","en":"Target H₂ readout contribution"},"unit":"eV"}]},calculate};
})();
