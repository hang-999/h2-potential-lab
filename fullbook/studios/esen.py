def calculate(p):
    cutoff, power = 2, int(p["power"] + 0.5)

    def edge(radius, slope):
        if radius >= cutoff:
            return 0, 0, 0
        s = 1 - radius / cutoff
        f = s ** power
        df = -power * s ** (power-1) / cutoff
        ddf = power * (power-1) * s ** (power-2) / cutoff**2 if power > 1 else 0
        return slope*radius*f, -slope*(f+radius*df), slope*(2*df+radius*ddf)

    def site(radius):
        from math import exp

        def sigmoid(x):
            return 1 / (1 + exp(-x))

        def silu(x):
            return x * sigmoid(x)

        def silu_slope(x):
            gate = sigmoid(x)
            return gate * (1 + x * (1 - gate))

        z = 1.5 * p["edgeWeight"] * radius
        s = max(0, 1 - radius / cutoff)
        f = s ** power
        df = -power * s ** (power - 1) / cutoff if radius < cutoff else 0
        msg = 0.5 * silu(z) * f
        dmsg = 0.5 * (silu_slope(z) * 1.5 * p["edgeWeight"] * f + silu(z) * df)
        node = 0.5 + msg
        gate = silu(node)
        return dict(firstEdge=z, gatedMessage=msg, nodeGate=gate,
                    siteEnergy=0.2 * node * (1 + gate),
                    siteForce=-0.2 * (1 + gate + node * silu_slope(node)) * dmsg)

    h, r = 0.001, p["radius"]
    energy, force, curvature = edge(r, 1)
    force_diff = -(edge(r+h, 1)[0] - edge(r-h, 1)[0]) / (2*h)
    r1, r2 = 1-p["delta"]/2, 1+p["delta"]/2
    e1, e2 = edge(r1, 1)[0], edge(r2, 2)[0]
    # Interior limits at the cutoff for each selectable integer exponent.
    left_curvature = {1:-2/cutoff, 2:2/cutoff, 3:0}[power]
    numeric_force = -(site(r+h)["siteEnergy"] - site(r-h)["siteEnergy"]) / (2*h)
    return dict(**site(r), numericSiteForce=numeric_force, energy=energy, force=force, curvature=curvature,
                forceDiff=force_diff, leftForce=1 if power == 1 else 0,
                leftCurvature=left_curvature, allEnergy=e1+e2,
                topEnergy=e1 if r1 <= r2 else e2, topJump=abs(edge(1,1)[0]-edge(1,2)[0]))
