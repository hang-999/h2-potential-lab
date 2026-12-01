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
