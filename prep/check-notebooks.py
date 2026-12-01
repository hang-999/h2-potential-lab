"""Run every reference cell in a fresh namespace, then verify or refresh e3nn fixtures."""
import argparse
import json
import math
from pathlib import Path

import torch
import contextlib
import io

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("--refresh-fixtures", action="store_true")
parser.add_argument("--basic", action="store_true", help="Run 01–03 with PyTorch only.")
args = parser.parse_args()
answers = {
    "01-geometry": {"student_edges": "lambda R,i,j:R[j]-R[i]"},
    "02-force": {"student_force": "lambda r,h: -(E(r+h)-E(r-h))/(2*h)"},
    "03-training": {"student_loss": "lambda p,t:(p-t).square().mean()"},
    "04-harmonics": {"student_yzx": "Y(1,u)[[1,2,0]]"},
    "05-product": {"student_skew": "lambda t:(t-t.T)/2"},
    "06-message": {"student_edges":"lambda pos,i,j:torch.exp(-(pos[j]-pos[i]).square().sum(1,keepdim=True))*(pos[j]-pos[i])"}
}
for file in sorted((ROOT / "notebooks").glob("*.ipynb")):
    if args.basic and int(file.name[:2])>3:
        continue
    cells=json.loads(file.read_text(encoding="utf-8"))["cells"]
    for solved in (False,True):
        scope={"__name__":"__main__"}
        log=io.StringIO()
        with contextlib.redirect_stdout(log):
            for cell in cells:
                if cell["cell_type"]!="code":
                    continue
                source="".join(cell["source"])
                exec(compile(source,f"{file.name}:{cell['id']}","exec"),scope)
                if solved and cell["id"]=="course-04":
                    for name,expr in answers[file.stem].items():
                        scope[name]=eval(expr,scope)
                    if file.stem=="03-training":
                        exec("def student_step(net,opt,x,y):\n    opt.zero_grad()\n    loss=(net(x).flatten()-y).square().mean()\n    loss.backward()\n    opt.step()\n    return loss.item()",scope)
                if solved and cell["id"]=="course-30":
                    # Independent explicit edge loop validates the exercise against the batched reference.
                    exec("""def student_convolution(pos,feature,rc,tp):
    acc=pos.new_zeros((len(pos),9))
    count=0
    for i in range(len(pos)):
        for j in range(len(pos)):
            d=pos[j]-pos[i]
            r=d.norm()
            if i==j or r>=rc: continue
            y=o3.spherical_harmonics([0,1,2],d,normalize=True,normalization='component')
            w=pos.new_tensor([.75,1.,-.5])*torch.exp(-r)
            acc[i]+=tp(feature[j].reshape(1,1),y[None],w[None])[0]*(1+torch.cos(torch.pi*r/rc))/2
            count+=1
    return acc/(count/len(pos) or 1)**.5""",scope)
        assert ("待完成" in log.getvalue())== (not solved), file.name
        print("PASS",file.name,"completed solution" if solved else "pending exercise / reference checks")
if args.basic:
    raise SystemExit(0)
import e3nn
from e3nn import o3
torch.set_default_dtype(torch.float64)
directions = torch.tensor([[1.,0,0],[0.,1,0],[0.,0,1],[1.,2,3],[-1.,-2,-3],[2.,-3,1]])
harmonics = o3.spherical_harmonics([0,1,2], directions, normalize=True, normalization="component")
fixture = dict(version=e3nn.__version__,basis="e3nn real xyz / component",directions=directions.tolist(),Y=harmonics.tolist())
path = ROOT / "reference-e3nn.json"
if args.refresh_fixtures:
    path.write_text(json.dumps(fixture, indent=2)+"\n", encoding="utf-8")
else:
    frozen = json.loads(path.read_text(encoding="utf-8"))
    assert frozen["directions"] == fixture["directions"]
    print("fixture e3nn",frozen["version"],"runtime",fixture["version"])
    assert torch.allclose(torch.tensor(frozen["Y"]),harmonics,atol=1e-12,rtol=1e-12)
print("PASS reference harmonics, all components")

