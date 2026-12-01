from math import copysign

def calculate(p):
    def evaluate(position):
        x = [0, 1, position]
        edges = []
        for i, xi in enumerate(x):
            row = []
            for j, xj in enumerate(x):
                r = abs(xj-xi)
                if i != j and r < 1.5:
                    row.append(dict(j=j, u=copysign(1, xj-xi), f=(1-(r/1.5)**2)**2, z=1))
            edges.append(row)
        for layer in range(int(p["depth"])):
            env = [sum(e["z"]*e["f"]*e["u"] for e in row) for row in edges]
            if layer == 0:
                initial = env
            for i, row in enumerate(edges):
                for e in row:
                    e["z"] += .5*e["u"]*env[i]
        site = [sum(.1*e["f"]*e["z"] for e in row) for row in edges]
        ab = next(e for e in edges[0] if e["j"]==1)
        ba = next(e for e in edges[1] if e["j"]==0)
        return dict(neighborsA=len(edges[0]), envA=initial[0], envB=initial[1],
                    zAB=ab["z"], zBA=ba["z"], pairAB=.1*ab["f"]*ab["z"], siteA=site[0], total=sum(site))
    h, pos = .0001, p["position"]
    result = evaluate(pos)
    result["derivative"] = (evaluate(pos+h)["pairAB"]-evaluate(pos-h)["pairAB"])/(2*h)
    return result
