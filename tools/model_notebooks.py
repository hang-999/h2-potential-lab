"""Build executable bilingual notebook companions using only Python's standard library."""
import argparse
from contextlib import redirect_stdout
import hashlib
import io
import json
import math
import re
from pathlib import Path
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / "fullbook"
OUT = BOOK / "resources" / "model-notebooks"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def bilingual(text):
    return text["zh"] + "\n\n" + text["en"]


def cell(key, text, code=False):
    result = {"id": key, "cell_type": "code" if code else "markdown",
              "metadata": {}, "source": text.strip().splitlines(keepends=True)}
    if code:
        result.update(execution_count=None, outputs=[])
    return result


def notebook(model, title):
    key = model["id"]
    data = read_json(BOOK / "studios" / (key + ".json"))
    implementation = (BOOK / "studios" / (key + ".py")).read_text(encoding="utf-8-sig")
    implementation = re.split(r'^if __name__ == ["\']__main__["\']:', implementation, flags=re.M)[0].rstrip()
    defaults = {c["key"]: c["value"] for c in data["controls"]}
    names = {o["key"]: (o["label"]["zh"], o["label"]["en"], o.get("unit","")) for o in data["outputs"]}
    src = data["source"]
    lesson_url = "https://hang-999.github.io/h2-potential-lab/#/prep?chapter=" + model["chapter"] + "&cell=" + key
    cells = [cell("title", "# " + title["zh"] + (" / " + title["en"] if title["zh"] != title["en"] else "")
                  + "\n\n" + bilingual(data["question"]) + "\n\n" + bilingual(data["prereq"]) + "\n\n[课程原位 / Course section](" + lesson_url + ")"),
             cell("source", "[" + src["label"] + "](" + src["url"] + ")\n\n" + bilingual(src["location"]))]
    equations=dict(read_json(BOOK/"studio-equations.json")[key])
    if data["steps"][0].get("fragment"):
        from worked_notebooks import worked_cells
        cells.extend(worked_cells(data, implementation, defaults, equations, cell, bilingual))
        return as_notebook(cells, model)
    for i,s in enumerate(data["steps"]):
        cells.append(cell("derive-" + str(i+1), "### " + s["title"]["zh"] + " / " + s["title"]["en"] + "\n\n" + bilingual(s["body"]) + ("\n\n$"+equations[i]+"$" if i in equations else "")))
    cells.append(cell("inputs-guide", "## 输入与单位 / Inputs and units\n\n" + "\n".join(
        "- `" + c["key"] + "` — " + c["label"]["zh"] + " / " + c["label"]["en"] + " · [" + str(c["min"]) + ", " + str(c["max"]) + "]" for c in data["controls"])))
    cells.append(cell("inputs", "# Edit inputs and run the cells below again.\ninputs = " + repr(defaults),True))
    # Independent helpers are split at top level so each block can be inspected.
    buf=[]
    for line in implementation.splitlines():
        if line.startswith("def ") and any(x.startswith("def ") for x in buf):
            cells.append(cell("operator-" + str(len(cells)), "\n".join(buf),True))
            buf=[]
        buf.append(line)
    if buf:
        cells.append(cell("operator-final","\n".join(buf),True))
    cells.append(cell("units", "### 逐项读数 / Intermediate results\n\n" + "\n".join(
        "- `" + k + "` — " + z + " / " + e + (" ("+u+")" if u else "") for k,(z,e,u) in names.items())))
    cells.append(cell("evaluate", "values = calculate(inputs)\nfor key, value in values.items():\n    print(f'{key}: {value:.8g}')",True))
    control = data["controls"][0]
    alt = control["max"] if control["value"] != control["max"] else control["min"]
    cells.append(cell("change", "### 只改变一个输入 / Perturb one input\n\n保留其余输入，比较每个中间量。 / Hold the other inputs fixed and compare each intermediate."))
    cells.append(cell("perturb", "changed_inputs = dict(inputs, " + control["key"] + "=" + repr(alt) + ")\nchanged = calculate(changed_inputs)\nfor key in values:\n    print(f'{key}: {values[key]:.8g} -> {changed[key]:.8g}')",True))
    cells.append(cell("checks", "### 独立核验默认构型 / Check the reference geometry\n\n下面使用固定的参考输入。你可以在上面自由修改实验输入。 / These checks use the reference geometry even when you change the experimental inputs above."))
    cells.append(cell("verify", "from math import isclose\nreference = calculate(" + repr(defaults) + ")\nexpected = " + repr(data["checks"]) + "\nfor key, target in expected.items():\n    assert isclose(reference[key], target, rel_tol=2e-7, abs_tol=2e-8), key\nprint('Reference checks passed:', ', '.join(expected))",True))
    for i,e in enumerate(data["exercises"],1):
        cells.append(cell("task-"+str(i), "### " +str(i)+". "+bilingual(e["q"])))
        cells.append(cell("try-"+str(i), "# 修改构型或系数，在这里检验你的预测。\n# Change the geometry or coefficients here to test your prediction.",True))
        cells.append(cell("answer-"+str(i), "<details><summary>核对答案 / Check your answer</summary>\n\n"+bilingual(e["a"])+"\n\n</details>"))
    return as_notebook(cells, model)


def as_notebook(cells, model):
    key = model["id"]
    return {"cells":cells,"metadata":{"kernelspec":{"display_name":"Python 3","language":"python","name":"python3"},
            "language_info":{"name":"python"},"mlip":{"model":key,"chapter":model["chapter"]}},
            "nbformat":4,"nbformat_minor":5}


def execute(doc):
    scope={"__name__":"__main__"}
    count=0
    for c in doc["cells"]:
        if c["cell_type"]!="code":
            continue
        count+=1
        output=io.StringIO()
        with redirect_stdout(output):
            exec(compile("".join(c["source"]),c["id"],"exec"),scope)
        text=output.getvalue()
        c.update(execution_count=count,outputs=[{"name":"stdout","output_type":"stream","text":text.splitlines(keepends=True)}] if text else [])
    return doc


def main():
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument("--check",action="store_true",help="Validate saved notebooks without writing files")
    args.add_argument("--models",nargs="+",help="Build selected pilots only")
    opt=args.parse_args()
    models=read_json(BOOK/"model-catalog.json")
    script="const m=require('./fullbook/model-catalog.json'),{notebookTitle:t}=require('./fullbook/course-map.cjs'); console.log(JSON.stringify(Object.fromEntries(m.map(x=>[x.id,{zh:t(x.chapter,'zh'),en:t(x.chapter,'en')}]))))"
    titles=json.loads(subprocess.check_output(["node","-e",script],cwd=ROOT).decode("utf-8"))
    if not opt.check:
        OUT.mkdir(parents=True,exist_ok=True)
    members={}
    for m in models:
        if opt.models and m["id"] not in opt.models:
            continue
        doc=execute(notebook(m,titles[m["id"]]))
        path=OUT/(m["id"]+".ipynb")
        if opt.check:
            saved=read_json(path)
            if len(saved["cells"])!=len(doc["cells"]):
                raise ValueError("Notebook cell count changed: "+m["id"])
            for a,b in zip(saved["cells"],doc["cells"]):
                if a["source"]!=b["source"] or a["cell_type"]!=b["cell_type"]:
                    raise ValueError("Notebook source is stale: "+m["id"]+"/"+a["id"])
                # Rerun the distributed cells, including independent analytic assertions.
            execute(saved)
            if any(c["id"] == "observe-1" for c in saved["cells"]):
                from worked_notebooks import verify_exercises
                verify_exercises(saved, read_json(BOOK / "studios" / (m["id"] + ".json")))
        else:
            path.write_bytes((json.dumps(doc,ensure_ascii=False,indent=1)+"\n").encode("utf-8"))
        members[path.name]=path.read_bytes()
    if opt.check:
        cmd=["node","fullbook/test-studios.cjs","--json"]+["--only="+m for m in (opt.models or [])]
        browser_cases=json.loads(subprocess.check_output(cmd,cwd=ROOT).decode("utf-8"))
        checks=0
        for key,rows in browser_cases.items():
            source=(BOOK/"studios"/(key+".py")).read_text(encoding="utf-8-sig")
            scope={}; exec(compile(source,key,"exec"),scope)
            for row in rows:
                values=scope["calculate"](row["p"])
                assert set(values)==set(row["values"]), key
                for field,v in values.items():
                    js=row["values"][field]
                    if not math.isclose(v,js,rel_tol=2e-7,abs_tol=2e-8):
                        raise AssertionError((key,field,row["p"],v,js))
                checks+=1
        print("Matched JavaScript/Python at",checks,"input configurations")
    if not opt.models:
        archive=OUT.with_suffix(".zip")
        if opt.check:
            with zipfile.ZipFile(archive) as z:
                assert sorted(z.namelist())==sorted(members)
                for name,data in members.items(): assert z.read(name)==data,name
        else:
            with zipfile.ZipFile(archive,"w") as z:
                for name,data in sorted(members.items()):
                    info=zipfile.ZipInfo(name,(2026,1,1,0,0,0));info.create_system=3;info.external_attr=0o100644<<16
                    z.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=6)
        print(archive.name, hashlib.sha256(archive.read_bytes()).hexdigest())
    print("Executed", len(members), "bilingual Python model notebooks")


if __name__=="__main__":
    main()
