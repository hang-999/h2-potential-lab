"""Interleaved lecture, executed operator snippets, and self-checking exercises."""
import re


def worked_cells(data, implementation, defaults, equations, cell, bilingual):
    sections = re.split(r"^# %% (\w+)\s*$", implementation, flags=re.M)
    fragments = {key: block.strip() for key, block in zip(sections[1::2], sections[2::2])}
    cells = [cell("inputs", "# 调整输入后从此格向下运行。 / Edit inputs, then run the following cells.\ninputs = " + repr(defaults), True)]
    for i, step in enumerate(data["steps"], 1):
        title = step["title"]["zh"] + " / " + step["title"]["en"]
        formula = "\n\n$$\n" + equations[i-1] + "\n$$" if i-1 in equations else ""
        cells.append(cell("derive-" + str(i), "## " + title + "\n\n" + bilingual(step["body"]) + formula))
        code = fragments.pop(step["fragment"]) + "\n\n" + step["demo"]
        cells.append(cell("operator-" + str(i), code, True))
        cells.append(cell("observe-" + str(i), bilingual(step["observe"])))
    cells.append(cell("readout", "### 网页对应读数 / Readings to compare with the web experiment\n\n" +
                      "\n".join("- `" + o["key"] + "` — " + o["label"]["zh"] + " / " + o["label"]["en"] +
                                (" (" + o["unit"] + ")" if "unit" in o else "") for o in data["outputs"])))
    cells.append(cell("evaluate", fragments.pop("evaluate") + "\n\nvalues = calculate(inputs)\nfor key, value in values.items():\n    print(f'{key}: {value:.8g}')", True))
    if fragments:
        raise ValueError("Unassigned teaching fragments: " + ", ".join(fragments))
    for i, task in enumerate(data["exercises"], 1):
        cells.append(cell("task-" + str(i), "### " + str(i) + ". " + bilingual(task["q"])))
        key = "prediction_" + str(i)
        expected = "target = " + task["expression"]
        try_code = ("from math import isclose\n" + key +
                    " = None  # 填入你的数值或 Python 表达式。 / Enter your number or expression.\n" +
                    expected + "\nif " + key + " is None:\n" +
                    "    print('待作答 / Enter your prediction, then rerun this cell.')\n" +
                    "elif isclose(" + key + ", target, rel_tol=1e-5, abs_tol=1e-7):\n" +
                    "    print('数值吻合 / Numerical agreement.')\nelse:\n" +
                    "    print('再检查 / Recheck:', " + repr(task["hint"]) + ")")
        cells.append(cell("try-" + str(i), try_code, True))
        cells.append(cell("answer-" + str(i), "<details><summary>核对答案 / Check your answer</summary>\n\n" +
                          bilingual(task["a"]) + "\n\n</details>"))
        cells.append(cell("check-" + str(i), "reference_value = " + task["expression"] +
                          "\nassert isclose(reference_value, " + repr(task["expected"]) +
                          ", rel_tol=1e-7, abs_tol=1e-8)\nprint(f'Reference: {reference_value:.8g}')", True))
        cells[-1]["metadata"]["jupyter"] = {"source_hidden": True, "outputs_hidden": True}
    return cells

def verify_exercises(doc, data):
    """Check empty, incorrect, and correct student submissions in a clean scope."""
    from contextlib import redirect_stdout
    import io

    scope = {"__name__": "__main__"}
    for c in doc["cells"]:
        if c["cell_type"] != "code":
            continue
        source = "".join(c["source"])
        if c["id"].startswith("try-"):
            i = int(c["id"].split("-")[1])
            target = data["exercises"][i-1]["expected"]
            for value, message in [(None, "待作答"), (target + 10, "再检查"), (target, "数值吻合")]:
                test = source.replace(f"prediction_{i} = None", f"prediction_{i} = {value!r}")
                capture = io.StringIO()
                with redirect_stdout(capture):
                    exec(compile(test, c["id"], "exec"), scope)
                assert message in capture.getvalue(), c["id"]
        else:
            with redirect_stdout(io.StringIO()):
                exec(compile(source, c["id"], "exec"), scope)
