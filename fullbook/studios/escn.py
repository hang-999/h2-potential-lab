from math import radians, pi, cos, sin, dist

def calculate(p):
    t, roll = radians(p["angle"]), radians(p["roll"])
    q = pi/2 - t
    h, a, b, c = (1,2,3), .5, p["mix"], 2
    def rz(v, s):
        x,y,z = v
        return (cos(s)*x-sin(s)*y, sin(s)*x+cos(s)*y, z)
    def ry(v, s):
        x,y,z = v
        return (cos(s)*x+sin(s)*z, y, -sin(s)*x+cos(s)*z)
    def message(s):
        x,y,z = ry(rz(h,q),s)
        return rz(ry((a*x+b*z,c*y,a*z-b*x),-s),-q)
    u = (cos(t),sin(t),0)
    dot = sum(x*y for x,y in zip(u,h))
    cross = (u[1]*h[2],-u[0]*h[2],u[0]*h[1]-u[1]*h[0])
    reference = [a*x+(c-a)*dot*u[i]+b*cross[i] for i,x in enumerate(h)]
    m = message(roll)
    local = ry(rz(h,q),roll)
    return dict(localX=local[0],axial=local[1],x=m[0],y=m[1],z=m[2],
                gauge=dist(m,message(0)),residual=dist(m,reference))
