function calculate(p) {
  const basis=2+2*Math.cos(p.angle*Math.PI/180);
  const b=.1/(.5+p.ridge/5), intercept=.5-2.5*b;
  const c1=b/5,c2=2*b/5;
  const predict=x=>intercept+c1*x+c2*2*x;
  const rmse=Math.hypot(predict(2)-.4,predict(3)-.6)/Math.sqrt(2);
  return {basis,intercept,c1,c2,rmse,energy:predict(basis)};
}
