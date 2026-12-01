from math import cos, sin, radians, hypot

def calculate(p):
    theta, phi = radians(p["angle"]), radians(p["rotation"])
    directions = (phi, phi + theta)
    vx = p["gate"] * sum(cos(a) for a in directions)
    vy = p["gate"] * sum(sin(a) for a in directions)
    # U and V mix feature channels; no Cartesian axis is privileged.
    vnorm = 2 * hypot(vx, vy)
    inner = 2 * (vx**2 + vy**2)
    scalar = 1.5 + vnorm / 2 + inner / 4
    x0, y0 = p["gate"] * (1 + cos(theta)), p["gate"] * sin(theta)
    rx, ry = cos(phi)*x0 - sin(phi)*y0, sin(phi)*x0 + cos(phi)*y0
    return dict(vx=vx, vy=vy, vnorm=vnorm, inner=inner, updatedX=.75*vx,
                scalar=scalar, energy=.2*scalar, residual=hypot(vx-rx, vy-ry))
