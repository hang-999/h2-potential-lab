# %% geometry
from math import cos, radians, sin


def switch(r):
    t = min(1.0, max(0.0, r - 1.5))
    f = 1 - 10*t**3 + 15*t**4 - 6*t**5
    return f/r, -30*t*t*(1-t)**2/r - f/r**2


def environment(r, angle, rotation=0):
    s = switch(r)[0]
    rows = []
    for weight, degrees in [(1.0, rotation), (s, rotation + angle)]:
        a = radians(degrees)
        rows.append([weight, weight*cos(a), weight*sin(a), 0.0])
    return rows


# %% embedding
def embed(rows):
    # Row j of G is [1, s_j]; transpose G before multiplying R.
    return [[sum(row[0]**k * row[a] for row in rows)
             for a in range(4)] for k in (0, 1)]


# %% contraction
def descriptor(rows):
    B = embed(rows)
    return [sum(x*y for x, y in zip(b, B[0])) / 4 for b in B]


def energy(r, angle, rotation=0):
    d00, d10 = descriptor(environment(r, angle, rotation))
    return d00 + 0.5*d10


# %% derivative
def radial_force(r, angle):
    s, ds = switch(r)
    q = 1 + cos(radians(angle))
    d00_ds = (4*s + 2*q)/4
    d10_ds = (6*s*s + (1 + 2*s)*q)/4
    return -(d00_ds + 0.5*d10_ds)*ds


def difference_force(r, angle, h=1e-5):
    return -(energy(r+h, angle) - energy(r-h, angle))/(2*h)


# %% evaluate
def calculate(p):
    r, angle = p["r"], p["angle"]
    rotation = p.get("rotation", 0)
    rows = environment(r, angle, rotation)
    b0 = embed(rows)[0]
    d00, d10 = descriptor(rows)
    return dict(s=rows[1][0], r2x=rows[1][1], r2y=rows[1][2],
                b0x=b0[1], b0y=b0[2], d00=d00, d10=d10,
                energy=energy(r, angle, rotation), force=radial_force(r, angle),
                forceFD=difference_force(r, angle))
