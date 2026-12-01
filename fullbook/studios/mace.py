from math import radians, sin, cos, hypot

def calculate(p):
    theta = radians(p["angle"])
    positions = [(0,0),(1,0),(cos(theta),sin(theta)),(2,0)]
    neighbors = [[1,2],[0,3],[0],[1]]
    h = [0,1,1,p["remote"]]
    order = int(p["order"])
    for layer in range(int(p["depth"])):
        updated = []
        for i, row in enumerate(neighbors):
            factors = []
            for j in row:
                x, y = (positions[j][k]-positions[i][k] for k in range(2))
                r = hypot(x,y)
                factors.append((h[j],h[j]*x/r,h[j]*y/r))
            a0, ax, ay = (sum(v[k] for v in factors) for k in range(3))
            b2 = ax*ax+ay*ay
            b3 = a0*b2
            if i == 0:
                self_terms = sum(x*x+y*y for _,x,y in factors)
                pair_terms = [u[1]*v[1]+u[2]*v[2] for u in factors for v in factors]
                triple = sum(term*w[0] for term in pair_terms for w in factors)
                explicit = (a0,sum(pair_terms),triple)[order-1]
                last = dict(a0=a0, b2=b2, b3=b3, self=self_terms, explicit=explicit,
                            residual=abs(explicit-(a0,b2,b3)[order-1]))
            message = a0 + (.5*b2 if order>=2 else 0) + (.125*b3 if order>=3 else 0)
            updated.append(h[i] + .25*message)
        h = updated
    return dict(last, feature=h[0], energy=.1*h[0])
