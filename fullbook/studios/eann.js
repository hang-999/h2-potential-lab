function calculate(p) {
  const cos=Math.cos(p.angle*Math.PI/180), w=p.weight;
  function evaluate(x){
    const rho0=(1+x)**2, rho1=1+x*x+2*x*cos, rho2=1+x*x+2*x*cos*cos;
    return {rho0,rho1,rho2,energy:.1*rho1+.05*rho2};
  }
  const derivative=.2*(w+cos)+.1*(w+cos*cos), h=1e-5;
  const numeric=(evaluate(w+h).energy-evaluate(w-h).energy)/(2*h);
  return {...evaluate(w),derivative,error:Math.abs(derivative-numeric)};
}
