(function(){
function calculate(p) {
  const distance = 2 * Math.sin(p.angle * Math.PI / 360);
  const filter = r => r < p.cutoff ? (1 + Math.cos(Math.PI * r / p.cutoff)) / 4 : 0;
  const ohFilter = filter(1);
  const hhFilter = filter(distance);
  const advance = (states, hToH) => {
    const next = [...states];
    const edges = [[0,1,ohFilter], [1,0,ohFilter], [0,2,ohFilter],
      [2,0,ohFilter], [1,2,hToH], [2,1,hToH]];
    for (const [receiver, sender, weight] of edges) next[receiver] += weight * states[sender];
    return next;
  };
  const init = [1,2,2];
  const first = advance(init, hhFilter);
  const second = advance(first, hhFilter);
  const star = advance(advance(init, 0), 0);
  return {distance, ohFilter, hhFilter, message: 2 * ohFilter, o1: first[0], h1: first[1],
    o2: second[0], star2: star[0], energy: 0.1 * second.reduce((a,b) => a + b, 0)};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["schnet"]={...{"controls":[{"key":"angle","label":{"zh":"H—O—H 夹角","en":"H–O–H angle"},"min":40,"max":150,"step":1,"value":60},{"key":"cutoff","label":{"zh":"截断半径 / Å","en":"Cutoff / Å"},"min":1.15,"max":2.6,"step":0.05,"value":2}],"outputs":[{"key":"distance","label":{"zh":"H–H 距离","en":"H–H separation"},"unit":"Å"},{"key":"ohFilter","label":{"zh":"中心键滤波 w(1)","en":"O–H filter w(1)"}},{"key":"hhFilter","label":{"zh":"H–H 滤波","en":"H–H filter"}},{"key":"message","label":{"zh":"第一轮 H→O 单边消息","en":"First-round H→O edge message"}},{"key":"o1","label":{"zh":"第一轮 O（两图相同）","en":"O after one round (both)"}},{"key":"h1","label":{"zh":"第一轮 H（半径图）","en":"H after one round (radius graph)"}},{"key":"o2","label":{"zh":"第二轮 O（半径图）","en":"O after two rounds (radius graph)"}},{"key":"star2","label":{"zh":"第二轮 O（星图）","en":"O after two rounds (star)"}},{"key":"energy","label":{"zh":"两轮整图读出","en":"Two-round energy (radius graph)"},"unit":"eV"}]},calculate};
})();
