from math import cos, pi, radians, sin


def calculate(p):
    angle = radians(p["angle"])
    cosine, sine = cos(angle), sin(angle)
    def basis(r):
        if r >= 2:
            return 0., 0.
        cutoff = 0.5 * (1 + cos(pi*r/2))
        x = 2*(r/2 - 1)**2 - 1
        return cutoff, 0.5*(1 + x)*cutoff

    r = p["r"]
    a0, a1 = basis(1.)
    b0, b1 = basis(r)
    radial = a0 + b0 + p["coeff"] * (a1 + b1)
    g1, g2 = a0 + p["angleCoeff"]*a1, b0 + p["angleCoeff"]*b1
    vx, vy = g1 + g2*cosine, g2*sine
    angular = vx*vx + vy*vy
    # Differentiate the squared norm of the angular vector, then the energy.
    angular_sensitivity = 0.1*(vx*(a1 + b1*cosine) + vy*b1*sine)
    u = r/2 - 1
    d0 = -pi*sin(pi*r/2)/4 if r < 2 else 0.
    d1 = u*b0 + u*u*d0 if r < 2 else 0.
    de_dr = 0.1*(d0 + p["coeff"]*d1)
    de_dr += 0.1*(vx*cosine + vy*sine)*(d0 + p["angleCoeff"]*d1)
    return dict(f1=b1, radial=radial, angular=angular, sensitivity=0.1*(a1+b1),
                angularSensitivity=angular_sensitivity, energy=0.1*radial+0.05*angular,
                force=-de_dr)


if __name__ == "__main__":
    print(calculate({"angle": 60, "r": 1, "coeff": 4, "angleCoeff": 4}))
