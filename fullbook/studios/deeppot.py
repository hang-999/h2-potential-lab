from math import cos, radians, sin


def calculate(p):
    """Two-channel embedding, matrix contraction and radial directional derivative."""
    r = p["r"]
    theta = radians(p["angle"])
    t = min(1.0, max(0.0, r - 1.5))
    switch = 1 - 10*t**3 + 15*t**4 - 6*t**5
    s = switch / r
    ds = -30*t*t*(1-t)**2/r - switch/r**2
    u = (1., 1., 0., 0.)
    v = (1., cos(theta), sin(theta), 0.)
    row0 = [a + s*b for a, b in zip(u, v)]
    row1 = [a + s*s*b for a, b in zip(u, v)]
    dot = lambda x, y: sum(a*b for a, b in zip(x, y))
    d00 = dot(row0, row0)/4
    d10 = dot(row1, row0)/4
    d00_dr = 2*dot(row0, v)*ds/4
    d10_dr = (2*s*dot(v, row0) + dot(row1, v))*ds/4
    return dict(s=s, d00=d00, d10=d10, energy=d00+0.5*d10,
                force=-(d00_dr+0.5*d10_dr))


if __name__ == "__main__":
    print(calculate({"angle": 90, "r": 1}))
