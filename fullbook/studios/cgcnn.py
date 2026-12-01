from math import exp, log1p


def calculate(p):
    count = 2 * round(p["cells"])
    message = 2 / (1 + exp(-p["gate"]))
    # In a chain, the two nearest-image positions are i-1 and i+1.
    # divmod returns their image index and their index inside the supercell.
    neighborhoods = [[divmod(i - 1, count), divmod(i + 1, count)] for i in range(count)]
    distinct = [len({j for _, j in neighbors}) for neighbors in neighborhoods]
    states = [1 + len(neighbors) * message for neighbors in neighborhoods]
    pooled = sum(states) / count
    per_atom = 0.2 * pooled - 0.1
    wrong = 0.2 * (1 + sum(distinct) / count * message) - 0.1
    return dict(edges=sum(map(len, neighborhoods)), senders=distinct[0], message=message,
                state=states[0], postSoftplus=log1p(exp(states[0])), perAtom=per_atom,
                wrong=wrong, total=count * per_atom)


if __name__ == "__main__":
    print(calculate({"cells": 1, "gate": 0}))
