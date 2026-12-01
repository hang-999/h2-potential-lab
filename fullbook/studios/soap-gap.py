from math import cos, sin, radians


def calculate(p):
    def spectrum(deg):
        t=radians(deg)
        return [4., (1+cos(t))**2+sin(t)**2]

    def dot(a,b):
        return sum(x*y for x,y in zip(a,b))

    def kernel(a,b):
        return dot(a,b)**2 / (dot(a,a)*dot(b,b))
    ref1, ref2, query = spectrum(90), spectrum(60), spectrum(p["angle"])
    cross=kernel(ref1,ref2)
    diag=1+p["ridge"]
    det=diag*diag-cross*cross
    alpha1=(diag*.216-cross*.184)/det
    alpha2=(diag*.184-cross*.216)/det
    first,second=alpha1*kernel(query,ref1),alpha2*kernel(query,ref2)
    return dict(power=query[1], cross=cross, alpha1=alpha1, alpha2=alpha2,
                first=first, second=second, energy=first+second)


if __name__ == "__main__":
    print(calculate({"angle": 60, "ridge": 0.032}))
