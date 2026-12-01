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
