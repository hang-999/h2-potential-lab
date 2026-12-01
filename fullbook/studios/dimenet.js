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
