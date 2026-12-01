(function(){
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
(globalThis.MLIP_STUDIOS ||= Object.create(null))["m3gnet"]={...{"controls":[{"key":"angle","label":{"zh":"未变形 H—O—H 夹角","en":"Unstrained H–O–H angle"},"min":40,"max":140,"step":1,"value":60},{"key":"strain","label":{"zh":"轴向应变 εₓₓ","en":"Axial strain εₓₓ"},"min":-0.2,"max":0.2,"step":0.01,"value":0}],"outputs":[{"key":"cosine","label":{"zh":"变形后两键余弦","en":"Deformed angle cosine"}},{"key":"basis","label":{"zh":"目标键径向基 P","en":"Target pair basis P"}},{"key":"triplet","label":{"zh":"式 (2) 三体项","en":"Eq. (2) triplet term"}},{"key":"angularBond","label":{"zh":"式 (3) 键态 b","en":"Eq. (3) bond b"}},{"key":"updatedBond","label":{"zh":"式 (4) 键态 b′","en":"Eq. (4) bond b′"}},{"key":"site","label":{"zh":"式 (5) 中心原子态","en":"Eq. (5) center state"}},{"key":"energy","label":{"zh":"教学构型能量","en":"Teaching structure energy"},"unit":"eV"},{"key":"force","label":{"zh":"H₁ 的 x 方向力","en":"H₁ x force"},"unit":"eV/Å"},{"key":"stress","label":{"zh":"轴向名义应力","en":"Nominal axial stress"},"unit":"eV/Å³"}]},calculate};
})();
