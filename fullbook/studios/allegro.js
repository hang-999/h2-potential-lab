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
