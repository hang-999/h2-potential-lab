from math import cos, exp, hypot, radians, sin, sqrt


def calculate(p):
    def score(row):
        mean = sum(row) / len(row)
        variance = sum((x - mean) ** 2 for x in row) / len(row)
        x = (row[0] - mean) / sqrt(variance + 1e-8) if p["renorm"] >= 0.5 else row[0]
        return x if x >= 0 else 0.2 * x

    logit1, logit2 = score([1, 0, -1]), score([-1, p["context"], 0])
    alpha1 = 1 / (1 + exp(logit2 - logit1))
    alpha2 = 1 - alpha1
    angle, phi = radians(p["angle"]), radians(p["rotation"])
    message = [alpha1 + alpha2 * cos(angle), alpha2 * sin(angle)]

    def rotate(row):
        x, y = row
        return [cos(phi)*x - sin(phi)*y, sin(phi)*x + cos(phi)*y]

    def silu(x):
        return x / (1 + exp(-x))

    def project(row):
        # The ±z samples have zero net degree-one contribution for this planar example.
        return [(silu(0.5 + x) - silu(0.5 - x)) / 2 for x in row]

    mx, my = rotate(message)
    projected = project([mx, my])
    rotated = rotate(project(message))
    return dict(logit1=logit1, logit2=logit2, alpha1=alpha1, alpha2=alpha2,
                mx=mx, my=my, retainedScalar=silu(1), projectedX=projected[0],
                gridError=hypot(projected[0]-rotated[0], projected[1]-rotated[1]))
