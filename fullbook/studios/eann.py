from math import cos, radians, sin


def calculate(p):
    t=radians(p["angle"])
    x,y=cos(t),sin(t)
    w=p["weight"]
    def densities(coeff):
        sx,sy=1+coeff*x,coeff*y
        xx,xy,yy=1+coeff*x*x,coeff*x*y,coeff*y*y
        return (1+coeff)**2,sx*sx+sy*sy,xx*xx+2*xy*xy+yy*yy
    def readout(coeff):
        _,one,two=densities(coeff)
        return .1*one+.05*two
    r0,r1,r2=densities(w)
    sx,sy=1+w*x,w*y
    xx,xy,yy=1+w*x*x,w*x*y,w*y*y
    gradient=.2*(sx*x+sy*y)+.1*(xx*x*x+2*xy*x*y+yy*y*y)
    h=1e-5
    finite=(readout(w+h)-readout(w-h))/(2*h)
    return dict(rho0=r0,rho1=r1,rho2=r2,energy=readout(w),
                derivative=gradient,error=abs(gradient-finite))


if __name__ == "__main__":
    print(calculate({"angle": 90, "weight": 1}))
