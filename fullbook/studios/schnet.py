from math import cos, pi, radians, sin


def calculate(p):
    cutoff = p["cutoff"]
    d = 2 * sin(radians(p["angle"]) / 2)

    def weight(r):
        return (1 + cos(pi * r / cutoff)) / 4 if r < cutoff else 0

    central, lateral = weight(1), weight(d)
    # Both hydrogens remain equivalent; propagate one oxygen and one hydrogen state.
    def update(oxygen, hydrogen, lateral_weight):
        return (oxygen + 2 * central * hydrogen,
                hydrogen + central * oxygen + lateral_weight * hydrogen)

    o1, h1 = update(1, 2, lateral)
    o2, h2 = update(o1, h1, lateral)
    star_o2, _ = update(*update(1, 2, 0), 0)
    return dict(distance=d, ohFilter=central, hhFilter=lateral, message=2 * central,
                o1=o1, h1=h1, o2=o2, star2=star_o2, energy=0.1 * (o2 + 2 * h2))


if __name__ == "__main__":
    print(calculate({"angle": 60, "cutoff": 2}))
