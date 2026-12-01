(function(){
function calculate(p) {
  const t = p.angle*Math.PI/180;
  const positions = [[0,0],[1,0],[Math.cos(t),Math.sin(t)],[2,0]];
  const neighbors = [[1,2],[0,3],[0],[1]];
  let h=[0,1,1,p.remote], last;
  for (let layer=0; layer<p.depth; layer++) {
    h = neighbors.map((row,i) => {
      const factors = row.map(j => {
        const x=positions[j][0]-positions[i][0], y=positions[j][1]-positions[i][1], r=Math.hypot(x,y);
        return [h[j],h[j]*x/r,h[j]*y/r];
      });
      const a0=factors.reduce((s,v)=>s+v[0],0), ax=factors.reduce((s,v)=>s+v[1],0), ay=factors.reduce((s,v)=>s+v[2],0);
      const b2=ax*ax+ay*ay, b3=a0*b2;
      if(i===0) {
        let pair=0,triple=0,self=0;
        for(const f of factors) {
          self+=f[1]**2+f[2]**2;
          for(const g of factors) {
            const term=f[1]*g[1]+f[2]*g[2]; pair+=term;
            for(const k of factors) triple+=term*k[0];
          }
        }
        const explicit=[a0,pair,triple][p.order-1], pooled=[a0,b2,b3][p.order-1];
        last={a0,b2,b3,self,explicit,residual:Math.abs(explicit-pooled)};
      }
      return h[i]+0.25*(a0+(p.order>=2?0.5*b2:0)+(p.order>=3?0.125*b3:0));
    });
  }
  return {...last, feature:h[0], energy:0.1*h[0]};
}
(globalThis.MLIP_STUDIOS ||= Object.create(null))["mace"]={...{"controls":[{"key":"angle","label":{"zh":"O 键角（度）","en":"Angle at O (deg)"},"min":40,"max":160,"step":5,"value":90},{"key":"order","label":{"zh":"关联阶 ν","en":"Correlation order ν"},"min":1,"max":3,"step":1,"value":2},{"key":"depth","label":{"zh":"消息轮数","en":"Message-passing depth"},"min":1,"max":2,"step":1,"value":1},{"key":"remote","label":{"zh":"远端特征 x","en":"Remote feature x"},"min":0,"max":3,"step":0.5,"value":2}],"outputs":[{"key":"a0","label":{"zh":"末轮 A₀","en":"Final-round A₀"}},{"key":"b2","label":{"zh":"二阶收缩 B₂","en":"Quadratic contraction B₂"}},{"key":"b3","label":{"zh":"三阶收缩 B₃","en":"Cubic contraction B₃"}},{"key":"self","label":{"zh":"B₂ 的重复邻居项","en":"Repeated-neighbor part of B₂"}},{"key":"explicit","label":{"zh":"最高阶的显式求和","en":"Explicit highest-order sum"}},{"key":"residual","label":{"zh":"与池化后收缩之差","en":"Difference from pooled contraction"}},{"key":"feature","label":{"zh":"更新后 h_O","en":"Updated h_O"}},{"key":"energy","label":{"zh":"O 中心能量项","en":"O site energy term"},"unit":"eV"}]},calculate};
})();
