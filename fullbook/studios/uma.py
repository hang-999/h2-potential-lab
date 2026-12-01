from math import cos, exp, hypot, log, radians, sin


def calculate(p):
    def route(task):
        c = p["composition"] + 0.5 * task + 0.25 * p["charge"] + 0.25 * (p["multiplicity"] - 1)
        hidden = [max(0, c), max(0, 1-c)]
        # Layer two is an identity plus ReLU on a nonnegative vector.
        logits = [log(2) * value for value in hidden]
        alpha = 1 / (1 + exp(logits[1] - logits[0]))
        return alpha, 2 * alpha - (1 - alpha)

    task = int(p["task"] + 0.5)
    alpha1, fused = route(task)
    other_alpha, other_fused = route(1 - task)
    alpha2 = 1 - alpha1
    phi = radians(p["rotation"])
    x = [p["radius"] * cos(phi), p["radius"] * sin(phi), 0]
    explicit = [alpha1 * (2*v) + alpha2 * (-v) for v in x]
    y = [fused * v for v in x]
    energy = sum(v*v for v in y)
    other_energy = sum((other_fused*v)**2 for v in x)
    return dict(alpha1=alpha1, alpha2=alpha2, fused=fused, yx=y[0], yy=y[1],
                mergeError=hypot(*(a-b for a, b in zip(y, explicit))), energy=energy,
                otherAlpha=other_alpha, otherEnergy=other_energy,
                staleError=abs(other_energy-energy))
