function calculate(p) {
  const angle = p.angle * Math.PI / 180;
  const silu = x => x / (1 + Math.exp(-x));
  const sinc = x => Math.sin(x) / x;
  const cutoff = r => r < 2 ? 1 - 10*(r/2)**3 + 15*(r/2)**4 - 6*(r/2)**5 : 0;
  const basis = r => r < 2 ? Math.PI / Math.sqrt(5) * (sinc(Math.PI*r/2) + sinc(Math.PI*r)) : 0;
  const bessel = x => Math.sin(x) / (x*x) - Math.cos(x) / x;
  function evaluate(strain, displacement) {
    const rays = [[1 + strain + displacement,0],[(1 + strain)*Math.cos(angle),Math.sin(angle)]];
    const r = rays.map(v => Math.hypot(...v));
    const cosine = (rays[0][0]*rays[1][0] + rays[0][1]*rays[1][1]) / (r[0]*r[1]);
    let site = 1;
    const bonds = r.map((target,i) => {
      const source = r[1-i];
      const triplet = bessel(4.493409457909064*source/2) * Math.sqrt(3/(4*Math.PI)) *
        cosine * 0.5 * cutoff(target)*cutoff(source);
      const angularBond = 0.2 + 0.5*silu(triplet);
      const pair = basis(target);
      const updatedBond = angularBond + 0.5*silu(angularBond)*pair;
      site += 0.5*silu(updatedBond)*pair;
      return {basis:pair,triplet,angularBond,updatedBond};
    });
    return {cosine,...bonds[0],site,energy:0.1*site};
  }
  const h = 1e-5;
  const energy = (strain,delta) => evaluate(strain,delta).energy;
  return {...evaluate(p.strain,0),force:-(energy(p.strain,h)-energy(p.strain,-h))/(2*h),
    stress:(energy(p.strain+h,0)-energy(p.strain-h,0))/(2*h*64)};
}
