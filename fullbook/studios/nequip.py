from math import cos, sin, sqrt, radians

def calculate(p):
    theta = radians(p["angle"])
    norm = sqrt(p["neighbors"])
    sign = -1 if p["invert"] == 1 else 1
    vx = sign * (1 + cos(theta)) / norm
    vy = sign * sin(theta) / norm
    dx = -sign  # H1 is now the receiver; its direction to O reverses.
    scalar = vx * dx / norm
    axial_z = -vy * dx / norm
    qxx = vx * dx / norm - scalar / 3
    qyy = qzz = -scalar / 3
    return dict(vx=vx, vy=vy, scalar=scalar, axialZ=axial_z,
                qxx=qxx, trace=qxx+qyy+qzz, energy=.2*scalar)
