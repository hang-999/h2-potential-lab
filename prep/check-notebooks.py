"""Run every reference cell in a fresh namespace, then verify or refresh e3nn fixtures."""
import argparse
import json
import math
from pathlib import Path

import torch
import e3nn
from e3nn import o3

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("--refresh-fixtures", action="store_true")
args = parser.parse_args()
assert e3nn.__version__ == "0.6.0", e3nn.__version__
for file in sorted((ROOT / "notebooks").glob("*.ipynb")):
    scope = {"__name__": "__main__"}
    for cell in json.loads(file.read_text(encoding="utf-8"))["cells"]:
        if cell["cell_type"] == "code":
            source = "".join(cell["source"])
            exec(compile(source, f"{file.name}:{cell['id']}", "exec"), scope)
    print("PASS", file.name)
torch.set_default_dtype(torch.float64)
directions = torch.tensor([[1.,0,0],[0.,1,0],[0.,0,1],[1.,2,3],[-1.,-2,-3],[2.,-3,1]])
harmonics = o3.spherical_harmonics([0,1,2], directions, normalize=True, normalization="component")
fixture = dict(version=e3nn.__version__,basis="e3nn real xyz / component",directions=directions.tolist(),Y=harmonics.tolist())
path = ROOT / "reference-e3nn.json"
if args.refresh_fixtures:
    path.write_text(json.dumps(fixture, indent=2)+"\n", encoding="utf-8")
else:
    frozen = json.loads(path.read_text(encoding="utf-8"))
    assert frozen["version"] == fixture["version"] and frozen["directions"] == fixture["directions"]
    assert torch.allclose(torch.tensor(frozen["Y"]),harmonics,atol=1e-12,rtol=1e-12)
print("PASS reference harmonics, all components")

