# %% edges
from math import cos, radians, sin, sqrt


def edge_messages(angle, rotation=0, gate=1.0):
    # Messages travel H -> O; the directional basis points O -> H.
    messages = []
    for degrees in (rotation, rotation + angle):
        a = radians(degrees)
        messages.append((gate*cos(a), gate*sin(a), 0.0))
    return messages


# %% aggregate
def aggregate(messages):
    scalar = 1 + 0.25 * len(messages)
    vector = tuple(sum(edge[k] for edge in messages) for k in range(3))
    return scalar, vector


# %% mix
def mix(s, v):
    Uv = v
    Vv = tuple(2*x for x in v)
    norm = sqrt(sum(x*x for x in Vv))
    dot = sum(a*b for a, b in zip(Uv, Vv))
    updated_s = s + norm/2 + dot/4
    updated_v = tuple(x - y/4 for x, y in zip(v, Uv))
    return norm, dot, updated_s, updated_v


# %% rotate
def rotate_z(v, degrees):
    a = radians(degrees)
    x, y, z = v
    return (x*cos(a) - y*sin(a), x*sin(a) + y*cos(a), z)


def readout(angle, rotation=0, gate=1.0):
    s, v = aggregate(edge_messages(angle, rotation, gate))
    _, _, updated_s, _ = mix(s, v)
    return 0.2*updated_s


# %% evaluate
def calculate(p):
    angle, rotation, gate = p["angle"], p["rotation"], p["gate"]
    edges = edge_messages(angle, rotation, gate)
    s, v = aggregate(edges)
    norm, dot, updated_s, updated_v = mix(s, v)
    _, base = aggregate(edge_messages(angle, 0, gate))
    rotated = rotate_z(base, rotation)
    residual = sqrt(sum((x-y)**2 for x, y in zip(v, rotated)))
    return dict(edge1x=edges[0][0], edge1y=edges[0][1],
                edge2x=edges[1][0], edge2y=edges[1][1],
                vx=v[0], vy=v[1], vnorm=norm, inner=dot,
                updatedX=updated_v[0], updatedY=updated_v[1], scalar=updated_s,
                energy=0.2*updated_s, residual=residual)
