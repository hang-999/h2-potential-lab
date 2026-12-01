"""Independently compare the rendered edition to both downloadable Notebook archives."""
import argparse
import base64
import hashlib
import json
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent


class Fragment(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags = Counter()
        self.links = []
        self.equations = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags[tag] += 1
        if "data-equation" in attrs:
            self.equations.append(int(attrs["data-equation"]))
        if tag == "a":
            self.links.append(attrs["href"])
        if tag == "details" and attrs.get("class") == "full-solution":
            self.tags["solution"] += 1
        if tag in {"script", "iframe", "img", "merror"}:
            raise ValueError(f"Unexpected embedded {tag} in notebook prose")


def join(x):
    return "".join(x) if isinstance(x, list) else x


def display_equations(markdown):
    return [re.sub(r"\s+", "", tex) for tex in re.findall(r"\$\$([\s\S]*?)\$\$", markdown)]


def fenced_examples(markdown):
    # Translated code comments are pedagogical text. Compare each executable line.
    fences = re.findall(r"^`{3}([^\n]*)\n([\s\S]*?)^`{3}[ \t]*$", markdown, re.M)
    examples = [body for language, body in fences if language.strip() in {"", "python"}]
    return [[code for line in body.splitlines() if (code := line.split("#", 1)[0].strip())] for body in examples]


def source_links(markdown):
    return set(re.findall(r"\]\(([^)\n]+)\)", markdown))


def compare_output(source, shown):
    mime = source.get("data", {})
    if "application/vnd.plotly.v1+json" in mime:
        assert shown["kind"] == "plotly"
        assert shown["figure"] == mime["application/vnd.plotly.v1+json"]
        assert shown["figure"]["data"]
        return "plotly"
    if "image/png" in mime:
        assert shown["kind"] == "png" and shown["data"] == join(mime["image/png"])
        assert base64.b64decode(shown["data"]).startswith(b"\x89PNG\r\n\x1a\n")
        return "png"
    assert shown["kind"] == "text"
    if source["output_type"] == "stream":
        assert shown["text"] == join(source["text"]) and shown["name"] == source["name"]
    elif "text/plain" in mime:
        assert shown["text"] == join(mime["text/plain"])
    else:
        assert shown["text"] == "\n".join(source["traceback"])
    return "text"


def verify(report=False):
    load = lambda f: json.loads((HERE / f).read_text(encoding="utf-8"))
    catalog, coverage = load("catalog.json"), load("coverage.json")
    rows = []
    catalog_ids = {c["id"] for c in catalog["chapters"]}
    chapters = {key: load(f"data/{key}.json")["cells"] for key in catalog_ids}
    cell_ids = {key: {c["id"] for c in cells} for key, cells in chapters.items()}
    resources = [HERE.parent / d["path"] for d in catalog["downloads"] if d["path"].endswith(".zip")]
    assert len(resources) == 2
    for file, record in zip(resources, coverage["downloads"], strict=True):
        assert hashlib.sha256(file.read_bytes()).hexdigest() == record["sha256"]
    assert coverage["downloads"][0]["sha256"] == "cc1fdf0ceeee9a66e8c42a2af1ea5bb08b4353ca184fb68181d3f1c8af9a398a"
    with ZipFile(resources[0]) as original, ZipFile(resources[1]) as local:
        def members(z):
            return {p.split("/", 1)[1]: p for p in z.namelist() if "/" in p and not p.endswith("/")}
        orig_names, cn_names = members(original), members(local)
        for page in [*(HERE / "edition" / "book").glob("*.md"), HERE / "edition" / "STYLE_GUIDE.md"]:
            name = page.relative_to(HERE / "edition").as_posix()
            assert page.read_text(encoding="utf-8") == local.read(cn_names[name]).decode("utf-8"), name
        required = ["LICENSE.md", "CITATION.cff", "uv.lock", "pyproject.toml", "book/references.bib"]
        files = lambda names, prefix: {f for f in names if f.startswith(prefix)}
        required += sorted(files(orig_names,"course_utils/")|files(orig_names,"notebooks/artifacts/"))
        assert all(f in cn_names for f in required) and all(f in orig_names for f in required)
        for c in catalog["chapters"]:
            key = c["id"]
            cells = chapters[key]
            assert len(cell_ids[key]) == len(cells)
            for section in c["outline"]:
                assert section["id"] in cell_ids[key]
            if c["kind"] == "lesson":
                filename = "notebooks/" + c["filename"]
                en = json.loads(original.read(orig_names[filename]))["cells"]
                zh = json.loads(local.read(cn_names[filename]))["cells"]
                edited = load(f"edition/lessons/{key}.json")
                assert set(edited) == {cell["id"] for cell in en if cell["cell_type"] == "markdown"}, key
                row = Counter()
                for first, second, rendered in zip(en, zh, cells, strict=True):
                    assert first["id"] == second["id"] == rendered["id"]
                    kind = rendered["kind"]
                    assert first["cell_type"] == second["cell_type"] == kind
                    row[kind] += 1
                    if kind == "code":
                        assert rendered["source"] == join(first["source"]) == join(second["source"])
                        for given, out in zip(first["outputs"], rendered["upstream"], strict=True):
                            row[compare_output(given, out)] += 1
                            row["outputs"] += 1
                        for given, out in zip(second["outputs"], rendered.get("local", rendered["upstream"]), strict=True):
                            compare_output(given, out)
                        assert ("local" in rendered) == (first["outputs"] != second["outputs"])
                        row["changed"] += int("local" in rendered)
                    else:
                        source, translation = join(first["source"]), join(second["source"])
                        assert translation == edited[first["id"]], (key, first["id"])
                        assert display_equations(source) == display_equations(translation), (key, first["id"], "display equations")
                        assert fenced_examples(source) == fenced_examples(translation), (key, first["id"], "fenced code examples")
                        assert source_links(source) <= source_links(translation), (key, first["id"], "source links")
                        for language in ("en", "zh"):
                            fragment = Fragment()
                            fragment.feed(rendered["html"][language])
                            assert fragment.tags["solution"] == len(re.findall(r"<details>\s*<summary>", join(first["source"]), re.I)), (key, first["id"], language)
                        row["solutions"] += len(re.findall(r"<summary>\s*Solution\s*</summary>", join(first["source"]), re.I))
                rows.append((key, row))
            for lang in ("zh", "en"):
                equations = []
                for cell in cells:
                    if cell["kind"] != "markdown":
                        continue
                    html = cell["html"][lang]
                    assert html.strip() and "MOLSSIPLACEHOLDER" not in html
                    fragment = Fragment()
                    fragment.feed(html)
                    assert fragment.tags["math"] == fragment.tags["annotation"]
                    equations.extend(fragment.equations)
                    for url in fragment.links:
                        if url.startswith("#/prep?"):
                            query = parse_qs(url.split("?",1)[1])
                            target = query["chapter"][0]
                            assert target in chapters and ("cell" not in query or query["cell"][0] in cell_ids[target]), (key,cell["id"],url)
                        elif url.startswith("fullbook/"):
                            assert (HERE.parent / url).is_file(), url
                        else:
                            assert url.startswith(("https://", "http://", "mailto:")), (key, url)
                assert equations == list(range(1,len(equations)+1))
    totals = sum((r for _,r in rows), Counter())
    expected = dict(markdown=460, code=260, outputs=258, png=46, plotly=9, solutions=66, changed=141)
    assert {key: totals[key] for key in expected} == expected
    assert len(rows) == 22 and len(chapters) == 29
    assert len(re.findall(r"<li>", chapters["bibliography"][0]["html"]["en"])) == 32
    for lang in ("en","zh"):
        intro = "".join(c["html"][lang] for c in chapters["intro"])
        bibliography = chapters["bibliography"][0]["html"][lang]
        assert all(term in bibliography for term in ("146401","Jörg","Schütt","Kovács"))
        assert re.search(r"<pre><code>\s*@misc", intro)
        for key in ("setup","how-to-use","curriculum","01a"):
            assert f'href="#/prep?chapter={key}"' in intro
        assert "{grid-item-card}" not in intro and ":link-type:" not in intro
        usage = "".join(c["html"][lang] for c in chapters["how-to-use"])
        assert "{fab}" not in usage and "{fas}" not in usage
        difficulty = next(c["id"] for c in chapters["how-to-use"] if "Exercise difficulty</h3>" in c["html"]["en"])
        assert f'chapter=how-to-use&amp;cell={difficulty}' in usage
    irrep_summary = next(c["html"]["zh"] for c in chapters["01b"] if c["id"]=="1a672311")
    assert "不可约表示可以分解为直和" not in irrep_summary and "1x0e+1x1e+1x2e" in irrep_summary
    assert "1e" in next(c["html"]["en"] for c in chapters["01b"] if c["id"]=="1a672311")
    assert "loss.backward" in next(c["source"] for c in chapters["06b"] if c["id"]=="d870ab93")
    assert any("torch.save" in c.get("source","") for c in chapters["08c"])
    assert any("torch.load" in c.get("source","") for c in chapters["08c"])
    assert not any("local" in c for c in chapters["12a"])
    assert any(o["kind"]=="plotly" for c in chapters["02b"] for o in c.get("upstream",[]))
    if report:
        lines = [
            "# MolSSI 完整课程逐课覆盖核对",
            "",
            "课程作者为 Mohammad Mostafanejad，发布机构为 The Molecular Sciences Software Institute。"
            "下表逐单元对照原始英文 Notebook、中文运行版和网站正文。"
            "代码逐字比对，图形按 PNG 数据或 Plotly 的数据、布局和帧对照，文本按来源比对。"
            "每个单元可使用“课号＋原始 cell ID”定位。全部 460 个中文 Markdown 单元与 edition/lessons 的校订稿逐字核对；"
            "7 个随书页面及其引用的写作指南同时与中文下载包核对。逐单元核验原文的行间公式、练习示例代码行、引用链接及双语展开答案。",
            "",
            "| 原课 | 正文单元 | 完整代码 | 上游输出 | PNG | Plotly | 附解答练习 | 本地输出有差异的代码单元 |",
            "|---|---:|---:|---:|---:|---:|---:|---:|",
        ]
        for key,row in [*rows, ("合计", totals)]:
            lines.append("| " + " | ".join([key, *(str(row[k]) for k in expected)]) + " |")
        lines += ["", "7 个随书页面包括首页、环境配置、使用说明、课程总览、延伸阅读、参考文献和写作指南。参考文献页展开了全部 32 条书目。"
                  "已发布 22 课之外的链接显示其上游规划状态。", "",
                  "英文原包保留 GitHub 固定版本的全部文件。中文包包含已配对的完整 Notebook、环境锁、辅助代码和本地运行产生的权重。"
                  "为便于分发，中文包中运行机器的绝对目录前缀替换为变量。12a 的原始 CUDA 输出单独标记。"
                  "两个包均附原作者与 MIT 许可。rMD17 数据及划分随课程归档分发。", "",
                  "[原课程](https://molssi-ai.github.io/e3nn-course/book/intro.html) · "
                  "[固定版本](https://github.com/molssi-ai/e3nn-course/tree/"+catalog["commit"]+") · "
                  "[rMD17 数据记录](https://doi.org/10.6084/m9.figshare.12672038.v4)", "",
                  "两个下载包和逐章统计的机器可读校验记录见同目录 coverage.json。"]
        (HERE/"COVERAGE.md").write_text("\n".join(lines)+"\n", encoding="utf-8", newline="\n")
    print("22 notebooks + 7 pages, 720 cells, 258 outputs, 66 exercises and offline links verified.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--report", action="store_true")
    verify(parser.parse_args().report)
