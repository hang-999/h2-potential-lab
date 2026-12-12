"""Build and verify the two downloadable archives using only Python's standard library."""

import argparse
import hashlib
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIRS = {"fonts", ".github", "fixtures", "fullbook", "h2", "prep", "reader",
               "reading", "reading-src", "tools"}
SOURCE_EXTENSIONS = {".md", ".js", ".cjs", ".json", ".html", ".css", ".py"}
IGNORE_DIRS = {".git", "node_modules", "__pycache__", ".ipynb_checkpoints",
               ".pytest_cache", ".venv", "_site", "qa"}
OFFLINE_FILES = ("index.html", "COURSE-REVIEW.html",
                 "fullbook/COVERAGE.md", "fullbook/coverage.json", "fullbook/README.md",
                 "prep/REVIEW-V62.md", "fullbook/MODEL-REVIEW.md", "fullbook/ORIGINAL-REVIEW.md",
                 "TRAINING-REVIEW-V62.md", "COURSE-ACCEPTANCE.md", "READER.md", "VALIDATION-V6.3.md", "VALIDATION-V6.2.md", "COURSE-AUDIT-V6.2.md", "VALIDATION-V6.1.md", "VALIDATION-V6.1.1.md",
                 "TRAINING.md", "SCIENCE.md", "NUMERICS.md", "API.md", "SCENE.md",
                 "TRAINING-INSPECTOR.md", "ENERGY_FORCE.md",
                 "README.md", "THIRD_PARTY_NOTICES.md",
                 "REFERENCES.md", "prep/LICENSE-MolSSI.txt", "reading-src/README.md",
                 "serve.cjs")


def source_files():
    result = set()
    for name in SOURCE_DIRS:
        for entry in (ROOT / name).rglob("*"):
            rel = entry.relative_to(ROOT)
            if (entry.is_file() and not entry.is_symlink()
                    and IGNORE_DIRS.isdisjoint(rel.parts)
                    and entry.suffix not in {".pyc", ".log"} and entry.name != ".DS_Store"):
                result.add(rel.as_posix())
    for entry in ROOT.iterdir():
        if entry.is_file() and (entry.suffix in SOURCE_EXTENSIONS or entry.name == ".gitignore"):
            result.add(entry.name)
    return result


def write_archive(target, paths):
    with zipfile.ZipFile(target, "w") as archive:
        for name in sorted(paths):
            info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            content = (ROOT / name).read_bytes()
            if Path(name).suffix.lower() in {".js", ".mjs", ".cjs", ".json", ".py", ".html", ".txt", ".css", ".md"}:
                try:
                    content.decode("utf-8-sig")
                except UnicodeDecodeError as error:
                    raise ValueError(f"Unreadable course source: {name}. Package a clean source checkout.") from error
            archive.writestr(info, content,
                             compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)
    with zipfile.ZipFile(target) as archive:
        if sorted(archive.namelist()) != sorted(paths):
            raise ValueError(f"Archive manifest differs: {target.name}")
        for name in paths:
            if archive.read(name) != (ROOT / name).read_bytes():
                raise ValueError(f"Round-trip verification failed: {name}")
    digest = hashlib.sha256(target.read_bytes()).hexdigest()
    print(f"{target.name}  {len(paths)} files  {target.stat().st_size} bytes  sha256 {digest}")
    return digest


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("output", type=Path, help="Build output directory")
    args.add_argument("--pages", action="store_true", help="Also stage the public Pages site")
    options = args.parse_args()
    out = options.output.resolve()
    if out == ROOT or any(out.is_relative_to(ROOT / name) for name in SOURCE_DIRS):
        args.error("Choose a separate output directory")
    archives = out / "downloads" if options.pages else out
    archives.mkdir(parents=True, exist_ok=True)
    source = source_files()
    offline = set(OFFLINE_FILES) | {
        name for name in source
        if name.startswith(("fonts/", "reading/", "prep/notebooks/", "fullbook/resources/", "fullbook/assets/", "fullbook/figures/"))
    }
    if not offline <= source:
        raise FileNotFoundError(f"Missing course files: {sorted(offline - source)}")
    checksums = []
    for filename, members in [("mlip-course-source.zip", source),
                              ("mlip-course-offline.zip", offline)]:
        digest = write_archive(archives / filename, members)
        checksums.append(f"{digest}  {filename}")
    (archives / "SHA256SUMS.txt").write_bytes(("\n".join(checksums) + "\n").encode())
    if options.pages:
        for name in sorted(offline):
            dest = out / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            # Use the same byte stream as the archives. File-level copies on
            # some Windows configurations can differ from the readable source.
            content = (ROOT / name).read_bytes()
            dest.write_bytes(content)
            if dest.read_bytes() != content:
                raise OSError(f"Staged course file differs from the archive: {name}")


if __name__ == "__main__":
    main()
