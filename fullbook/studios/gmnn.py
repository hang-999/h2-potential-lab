from math import cos, radians, sin, sqrt


def calculate(p):
    z=p["morph"]/(100*sqrt(3))
    parallel,normal=2*(1-z*z),4*z*z
    angle=radians(p["rotation"])
    c,s=cos(angle),sin(angle)
    qxx=parallel*c*c+normal*s*s
    qxz=(normal-parallel)*c*s
    qzz=parallel*s*s+normal*c*c
    contraction=qxx**2+parallel**2+qzz**2+2*qxz**2
    return dict(first=0.,qxx=qxx,qxz=qxz,trace=qxx+parallel+qzz,
                contraction=contraction,energy=.1*contraction)


if __name__ == "__main__":
    print(calculate({"morph": 100, "rotation": 0}))
