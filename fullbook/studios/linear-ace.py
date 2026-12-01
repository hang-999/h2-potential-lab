from math import cos, radians, sin, sqrt


def calculate(p):
    xs, ys = (2.,3.), (.4,.6)
    mean_x,mean_y = sum(xs)/len(xs),sum(ys)/len(ys)
    covariance=sum((x-mean_x)*(y-mean_y) for x,y in zip(xs,ys))
    variance=sum((x-mean_x)**2 for x in xs)
    slope=covariance/(variance+p["ridge"]/5)
    intercept=mean_y-slope*mean_x
    c1,c2=slope/5,2*slope/5
    angle=radians(p["angle"])
    basis=(1+cos(angle))**2+sin(angle)**2
    energy=intercept+c1*basis+c2*2*basis
    rmse=sqrt(sum((intercept+slope*x-y)**2 for x,y in zip(xs,ys))/len(xs))
    return dict(basis=basis, intercept=intercept, c1=c1, c2=c2,
                rmse=rmse, energy=energy)


if __name__ == "__main__":
    print(calculate({"angle": 60, "ridge": 0}))
