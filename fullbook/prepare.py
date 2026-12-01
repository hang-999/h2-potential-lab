"""Package the pinned course and portable Chinese edition, then generate the reader."""
import argparse
import hashlib
import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent
RES = HERE / "resources"
COMMIT = "c7b8e1be1f62e6d6c2a272c1edb2024cad0fbcdf"
ARCHIVE_HASH = "cc1fdf0ceeee9a66e8c42a2af1ea5bb08b4353ca184fb68181d3f1c8af9a398a"
ORIGINAL = RES / "molssi-original-c7b8e1be.zip"
CHINESE = RES / "molssi-zh-cpu.zip"
EDITION = HERE / "edition"


def edited_member(name, data):
    """Apply the editable edition without changing code cells or saved outputs."""
    if name.startswith("notebooks/") and name.endswith(".ipynb"):
        key = Path(name).stem.split("_", 1)[0]
        source = json.loads((EDITION / "lessons" / (key + ".json")).read_text(encoding="utf-8"))
        notebook = json.loads(data)
        cells = [cell for cell in notebook["cells"] if cell["cell_type"] == "markdown"]
        if set(source) != {cell["id"] for cell in cells}:
            raise ValueError(f"{name}: edition and source cell IDs differ")
        for cell in cells:
            cell["source"] = source[cell["id"]].splitlines(keepends=True)
        return json.dumps(notebook, ensure_ascii=False, indent=1).encode("utf-8") + b"\n"
    path = EDITION / name
    if (name.startswith("book/") and name.endswith(".md") or name == "STYLE_GUIDE.md") and path.is_file():
        return path.read_text(encoding="utf-8").replace("\r\n", "\n").encode("utf-8")
    return data


def write_chinese(members):
    """Sort and atomically replace the portable archive after applying editorial sources."""
    with tempfile.NamedTemporaryFile(dir=RES, prefix=".molssi-", suffix=".zip", delete=False) as tmp:
        target = Path(tmp.name)
    try:
        with ZipFile(target, "w", ZIP_DEFLATED, compresslevel=9) as dest:
            for name, data in members:
                entry = ZipInfo("molssi-zh-cpu/" + name, date_time=(2026, 1, 1, 0, 0, 0))
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                dest.writestr(entry, edited_member(name, data), compress_type=ZIP_DEFLATED, compresslevel=9)
        if not CHINESE.exists() or target.read_bytes() != CHINESE.read_bytes():
            target.replace(CHINESE)
    finally:
        target.unlink(missing_ok=True)


def update_packaged_edition():
    with ZipFile(CHINESE) as archive:
        members = sorted((i.filename.split("/", 1)[1], archive.read(i)) for i in archive.infolist() if not i.is_dir())
    write_chinese(members)


def portable(text):
    # Only local path prefixes are normalized. Keep source, figures, metrics and errors.
    text = re.sub(r"(?i)D:[/\\]Work[/\\]MLMD-ML[/\\]Code[/\\]e3nn-course", "${COURSE_DIR}", text)
    return re.sub(r"(?i)C:[/\\]Users[/\\][^/\\\s\"'<>]+(?=[/\\])", "${USERPROFILE}", text)


def clean_strings(obj):
    if isinstance(obj, str):
        return portable(obj)
    if isinstance(obj, list):
        return [clean_strings(value) for value in obj]
    if isinstance(obj, dict):
        return {key: clean_strings(value) for key, value in obj.items()}
    return obj


def local_data(file):
    data = file.read_bytes()
    if file.suffix == ".ipynb":
        nb = json.loads(data)
        for cell in nb["cells"]:
            if cell["cell_type"] == "code":
                cell["outputs"] = clean_strings(cell["outputs"])
            elif cell["cell_type"] == "markdown":
                cell["source"] = clean_strings(cell["source"])
        nb["metadata"] = clean_strings(nb["metadata"])
        return json.dumps(nb, ensure_ascii=False, indent=1).encode("utf-8") + b"\n"
    if file.suffix in {".md", ".txt", ".yaml", ".yml"}:
        return portable(data.decode("utf-8-sig")).encode("utf-8")
    return data


def prepare(upstream, course):
    RES.mkdir(exist_ok=True)
    if hashlib.sha256(upstream.read_bytes()).hexdigest() != ARCHIVE_HASH:
        raise ValueError("Original archive differs from the verified upstream ZIP")
    if upstream.resolve() != ORIGINAL.resolve():
        shutil.copyfile(upstream, ORIGINAL)
    zh = course / "zh-CN"
    files = {str(p.relative_to(zh).as_posix()): p for p in zh.rglob("*")
             if p.is_file() and not any(part.startswith(".") or part == "__pycache__"
                                        for part in p.relative_to(zh).parts) and p.suffix != ".pyc"}
    files["requirements-locked.txt"] = course / "requirements-locked.txt"
    write_chinese((name, local_data(file)) for name, file in sorted(files.items()))


def extract(archive, target):
    with ZipFile(archive) as f:
        for name in f.namelist():
            if not (target / name).resolve().is_relative_to(target.resolve()):
                raise ValueError("Invalid archive member")
        f.extractall(target)
    roots = list(target.iterdir())
    assert len(roots) == 1 and roots[0].is_dir()
    return roots[0]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--original", type=Path)
    parser.add_argument("--course", type=Path, help="Local course directory containing zh-CN")
    parser.add_argument("--tools", type=Path, help="node_modules containing marked and mathjax-full")
    parser.add_argument("--node", default="node")
    args = parser.parse_args()
    if args.original or args.course:
        if not (args.original and args.course):
            parser.error("--original and --course must be used together")
        prepare(args.original, args.course)
    else:
        update_packaged_edition()
    if hashlib.sha256(ORIGINAL.read_bytes()).hexdigest() != ARCHIVE_HASH:
        raise ValueError("Pinned upstream ZIP checksum mismatch")
    with tempfile.TemporaryDirectory(prefix="molssi-reader-") as temp:
        roots = [extract(src, Path(temp) / dest) for src, dest in
                 ((ORIGINAL, "original"), (CHINESE, "local"))]
        subprocess.run([args.node, str(HERE / "generate.cjs"), *map(str, roots),
                        str(args.tools.resolve()) if args.tools else ""], check=True)


if __name__ == "__main__":
    main()
