from math import cos, exp, hypot, pi, radians, sin, sqrt


def calculate(p):
    theta = radians(p["angle"])

    def gated(value):
        return 0.5 * value / (1 + exp(-value))

    def cutoff(radius):
        s = radius / 2
        return (1 - s)**3 * (1 + 3*s + 6*s*s) if s < 1 else 0

    def local(strain, delta=0):
        length_x = 1 + strain
        radius_a = length_x + delta
        radius_b = hypot(length_x * cos(theta), sin(theta))
        cosine = length_x * cos(theta) / radius_b
        harmonic = sqrt(3 / (4*pi)) * cosine
        gate = 0.5 * cutoff(radius_a) * cutoff(radius_b)

        def bond(target, other):
            x = 4.493409457909064 * other / 2
            triplet = ((sin(x) / x - cos(x)) / x) * harmonic * gate
            b = 0.2 + gated(triplet)
            phase = pi * target / 2
            radial = pi / sqrt(5) * (sin(phase) + 0.5*sin(2*phase)) / phase
            return radial, triplet, b, b + gated(b) * radial

        a = bond(radius_a, radius_b)
        b = bond(radius_b, radius_a)
        site = 1 + gated(a[3])*a[0] + gated(b[3])*b[0]
        return dict(cosine=cosine, basis=a[0], triplet=a[1], angularBond=a[2],
                    updatedBond=a[3], site=site, energy=0.1*site)

    eps = p["strain"]
    h = 1e-5
    force = -(local(eps, h)["energy"] - local(eps, -h)["energy"]) / (2*h)
    stress = (local(eps+h)["energy"] - local(eps-h)["energy"]) / (2*h*64)
    return dict(**local(eps), force=force, stress=stress)


if __name__ == "__main__":
    print(calculate({"angle": 60, "strain": 0}))
