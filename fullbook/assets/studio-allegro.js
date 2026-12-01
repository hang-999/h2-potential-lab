(function(){
function calculate(p) {
  function evaluate(position) {
    const x = [0, 1, position];
    const edges = x.map((xi,i) => x.flatMap((xj,j) => {
      const r = Math.abs(xj-xi);
      return i === j || r >= 1.5 ? [] : [{j, u:Math.sign(xj-xi), f:(1-(r/1.5)**2)**2, z:1}];
    }));
    let initial;
    for (let layer=0; layer<p.depth; layer++) {
      const env = edges.map(row => row.reduce((sum,e) => sum + e.z*e.f*e.u, 0));
      if (layer === 0) initial = env;
      edges.forEach((row,i) => row.forEach(e => {e.z += 0.5*e.u*env[i];}));
    }
    const site = edges.map(row => row.reduce((sum,e) => sum+0.1*e.f*e.z, 0));
    const ab=edges[0].find(e=>e.j===1), ba=edges[1].find(e=>e.j===0);
    return {neighborsA:edges[0].length, envA:initial[0], envB:initial[1],
      zAB:ab.z, zBA:ba.z, pairAB:0.1*ab.f*ab.z, siteA:site[0], total:site.reduce((s,v)=>s+v,0)};
  }
  const h = 0.0001, result = evaluate(p.position);
  result.derivative = (evaluate(p.position+h).pairAB-evaluate(p.position-h).pairAB)/(2*h);
  return result;
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["allegro"]={...{"controls":[{"key":"position","label":{"zh":"C 的 x（Å）","en":"Position of C (Å)"},"min":1.25,"max":2.35,"step":0.05,"value":1.75},{"key":"depth","label":{"zh":"局域层数","en":"Local layers"},"min":1,"max":3,"step":1,"value":1}],"outputs":[{"key":"neighborsA","label":{"zh":"A 的邻居数","en":"Neighbors of A"}},{"key":"envA","label":{"zh":"第一层 S_A,x","en":"First-layer S_A,x"}},{"key":"envB","label":{"zh":"第一层 S_B,x","en":"First-layer S_B,x"}},{"key":"zAB","label":{"zh":"末层 z_AB","en":"Final z_AB"}},{"key":"zBA","label":{"zh":"末层 z_BA","en":"Final z_BA"}},{"key":"pairAB","label":{"zh":"有向能量 E_AB","en":"Directed energy E_AB"},"unit":"eV"},{"key":"siteA","label":{"zh":"中心和 E_A","en":"Site sum E_A"},"unit":"eV"},{"key":"total","label":{"zh":"构型能量","en":"Structure energy"},"unit":"eV"},{"key":"derivative","label":{"zh":"∂E_AB/∂x_C","en":"∂E_AB/∂x_C"},"unit":"eV/Å"}]},calculate};
})();
