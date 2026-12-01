from math import cos, exp, radians


def calculate(p):
    def silu(x):
        return x / (1 + exp(-x))

    cosine = cos(radians(p["angle"]))
    first = 2 * cosine * silu(p["message"])
    # The second source ray points along minus x.
    extra = round(p["extra"])
    other = -2 * cosine * silu(p["message"] / 2) if extra else 0
    total = first + other
    updated = 0.2 + silu(silu(total))
    return dict(triplets=1 + extra, cosine=cosine, first=first, other=other,
                aggregate=total, updated=updated, energy=0.1 * updated)


if __name__ == "__main__":
    print(calculate({"angle": 60, "message": 1, "extra": 0}))
