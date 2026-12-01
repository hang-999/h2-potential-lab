"""Generate independent float64 results for the browser experiments with e3nn 0.6.0."""
import json
import math
from pathlib import Path

import torch
torch.set_default_dtype(torch.float64)
import e3nn
from e3nn import o3

assert e3nn.__version__ == "0.6.0"
T = torch.tensor
rot = 0.73
axis = T([1., 2., 3.]); axis /= axis.norm()
rot_matrix = o3.axis_angle_to_matrix(axis, T(rot))
direction = T([2., -1., 3.])
Y = lambda x, normalize, convention: o3.spherical_harmonics([0,1,2],x,normalize=normalize,normalization=convention)
q = torch.cat([o3.wigner_3j(1,1,l).reshape(9,2*l+1)*math.sqrt(2*l+1) for l in range(3)],dim=1)
block = o3.Irreps("0e+1e+2e").D_from_matrix(rot_matrix)

pos = T([[0.,0.,0.],[1.25,0.,0.],[-.24,.98,.3]]).requires_grad_(True)
features = T([1.,.8,.8])
rc = 1.65
weights = T([.75,1.,-.5])
i,j = torch.where(~torch.eye(3,dtype=torch.bool))
distance = (pos[j]-pos[i]).norm(dim=1)
mask = distance < rc
i,j = i[mask],j[mask]
vectors = pos[j]-pos[i]
r = vectors.norm(dim=1)
tp = o3.FullyConnectedTensorProduct('0e','0e+1o+2e','0e+1o+2e',shared_weights=False,internal_weights=False)
envelope = (1+torch.cos(math.pi*r/rc))/2
radial = torch.exp(-r[:,None])*weights
raw_tp = tp(features[j,None],Y(vectors,True,'component'),radial)
messages = raw_tp*envelope[:,None]
summed = torch.zeros((len(pos),9)).index_add(0,i,messages)
aggregated = summed / math.sqrt(len(i)/len(pos))
# The force experiment uses a fixed training-set normalization for all geometries.
energy = (summed[:,1:4] / math.sqrt(2)).square().sum()
forces = -torch.autograd.grad(energy,pos)[0]
record = dict(e3nn=e3nn.__version__,torch=torch.__version__,dtype=str(pos.dtype),
    direction=direction.tolist(), rotation=rot_matrix.tolist(), radians=rot,
    harmonics={f'{normal}/{conv}':Y(direction,normal,conv).tolist() for normal in (True,False) for conv in ('component','integral','norm')},
    rotatedY=Y(direction@rot_matrix.T,True,'component').tolist(),
    Q=q.tolist(), directSum=block.tolist(), positions=pos.tolist(), features=features.tolist(), cutoff=rc,
    edges=list(zip(i.tolist(),j.tolist())), radial=radial.tolist(), product=raw_tp.tolist(),
    messages=messages.tolist(), aggregated=aggregated.tolist(), energy=energy.item(), forces=forces.tolist())
target=Path(__file__).with_name("examples-reference.json")
target.write_text(json.dumps(record,indent=2,allow_nan=False)+"\n",encoding="utf-8")
print(e3nn.__version__, torch.__version__, target.name)
