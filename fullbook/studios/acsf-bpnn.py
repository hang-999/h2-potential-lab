from math import cos, exp, hypot, pi, radians, sin


def calculate(p):
    t = radians(p["angle"])
    x, y = cos(t), sin(t)
    cutoff = lambda d: (1+cos(pi*d/2))/2 if d < 2 else 0.
    radial_slot = lambda d: exp(-(d-1)**2)*cutoff(d)

    def center(a, b, opposite):
        cosine = (a*a+b*b-opposite*opposite)/(2*a*b)
        return ((1+cosine)*2**(-(a*a+b*b+opposite**2))
                * cutoff(a)*cutoff(b)*cutoff(opposite))

    def evaluate(y_pos):
        a, b, c = 1., hypot(x, y_pos), hypot(x-1, y_pos)
        radial = radial_slot(a)+radial_slot(b)
        angular = center(a, b, c)
        oxygen = .2*radial+p["weight"]*angular
        def h_branch(o_bond, h_bond, opposite):
            return .1*radial_slot(o_bond)+.05*radial_slot(h_bond)+.3*center(o_bond,h_bond,opposite)
        hydrogen = h_branch(a,c,b)+h_branch(b,c,a)
        return dict(radial=radial, angular=angular, oxygen=oxygen,
                    hydrogen=hydrogen, energy=oxygen+hydrogen)
    values = evaluate(y)
    h=1e-5
    values["fy"] = -(evaluate(y+h)["energy"]-evaluate(y-h)["energy"])/(2*h)
    return values


if __name__ == "__main__":
    print(calculate({"angle": 90, "weight": 2}))
