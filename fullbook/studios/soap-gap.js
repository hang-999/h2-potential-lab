function calculate(p) {
  const power = t => 2 + 2*Math.cos(t*Math.PI/180);
  const kernel = (a,b) => (16+a*b)**2 / ((16+a*a)*(16+b*b));
  const a=power(90), b=power(60), q=power(p.angle), cross=kernel(a,b);
  const mean=.2/(1+p.ridge+cross), diff=.016/(1+p.ridge-cross);
  const alpha1=mean+diff, alpha2=mean-diff;
  const first=alpha1*kernel(q,a), second=alpha2*kernel(q,b);
  return {power:q,cross,alpha1,alpha2,first,second,energy:first+second};
}
