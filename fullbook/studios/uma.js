function calculate(p) {
  const task = Math.round(p.task);
  function route(t) {
    const c = p.composition + 0.5 * t + 0.25 * p.charge + 0.25 * (p.multiplicity - 1);
    const hidden = [Math.max(0, c), Math.max(0, 1 - c)];
    // The second affine layer is the identity; hidden is already nonnegative.
    const logits = hidden.map(x => Math.log(2) * x);
    const alpha = 1 / (1 + Math.exp(logits[1] - logits[0]));
    return {alpha, scale:2 * alpha - (1 - alpha)};
  }
  const current = route(task), opposite = route(1 - task);
  const phi = p.rotation * Math.PI / 180;
  const x = [p.radius * Math.cos(phi), p.radius * Math.sin(phi), 0];
  const alpha1 = current.alpha, alpha2 = 1 - alpha1;
  const explicit = x.map(v => alpha1 * (2*v) + alpha2 * (-v));
  const y = x.map(v => current.scale * v);
  const energy = y.reduce((sum,v) => sum+v*v, 0);
  const otherEnergy = x.reduce((sum,v) => sum+(opposite.scale*v)**2, 0);
  return {alpha1, alpha2, fused:current.scale, yx:y[0], yy:y[1],
          mergeError:Math.hypot(...y.map((v,i) => v-explicit[i])), energy,
          otherAlpha:opposite.alpha, otherEnergy, staleError:Math.abs(otherEnergy-energy)};
}
