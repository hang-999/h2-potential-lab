(function(){
function calculate(p) {
  const count = 2 * Math.round(p.cells);
  const message = 2 / (1 + Math.exp(-p.gate));
  const neighbors = Array.from({length: count}, (_, i) => {
    const edges = [];
    for (let j = 0; j < count; j++) {
      for (const image of [-1, 0, 1]) {
        const distance = Math.abs(j + image * count - i);
        if (distance > 0 && distance < 1.1) edges.push({sender: j, image});
      }
    }
    return edges;
  });
  const states = neighbors.map(edges => 1 + message * edges.length);
  const senders = neighbors.map(edges => new Set(edges.map(e => e.sender)).size);
  const mean = values => values.reduce((sum, x) => sum + x, 0) / count;
  const perAtom = 0.2 * mean(states) - 0.1;
  return {edges: neighbors.flat().length, senders: senders[0], message,
    state: states[0], postSoftplus: Math.log1p(Math.exp(states[0])), perAtom,
    wrong: 0.2 * mean(senders.map(n => 1 + n * message)) - 0.1, total: count * perAtom};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["cgcnn"]={...{"controls":[{"key":"cells","label":{"zh":"复制的晶胞数","en":"Unit-cell repetitions"},"min":1,"max":4,"step":1,"value":1},{"key":"gate","label":{"zh":"门分支仿射输出 g","en":"Gate preactivation g"},"min":-3,"max":3,"step":0.1,"value":0}],"outputs":[{"key":"edges","label":{"zh":"全图有向边数","en":"Directed edges"}},{"key":"senders","label":{"zh":"中心的不同发送者编号数","en":"Distinct sender indices at the center"}},{"key":"message","label":{"zh":"单边门控消息","en":"Message on one edge"}},{"key":"state","label":{"zh":"式 (5) 更新后的中心特征","en":"Center after Eq. (5)"}},{"key":"postSoftplus","label":{"zh":"作者代码的外层 softplus","en":"Post-residual softplus"}},{"key":"perAtom","label":{"zh":"平均池化的形成能","en":"Mean-pooled formation energy"},"unit":"eV/atom"},{"key":"wrong","label":{"zh":"按编号去重后的形成能","en":"Result after sender deduplication"},"unit":"eV/atom"},{"key":"total","label":{"zh":"超胞总形成能","en":"Supercell formation energy"},"unit":"eV"}]},calculate};
})();
