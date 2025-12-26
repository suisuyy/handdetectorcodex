#!/usr/bin/env python3
import argparse
import shutil
from pathlib import Path


def copy_tree(src: Path, dst: Path) -> None:
    if not src.exists():
        return
    if src.is_file():
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
        return
    shutil.copytree(src, dst, dirs_exist_ok=True)


def main() -> int:
    parser = argparse.ArgumentParser(description="Build static site to a folder.")
    parser.add_argument(
        "--out",
        default="/tmp/handdetectorcodex",
        help="Output directory (default: /tmp/handdetectorcodex)",
    )
    args = parser.parse_args()

    root = Path(__file__).resolve().parents[1]
    out_dir = Path(args.out).resolve()

    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    for rel in ["index.html", "kawaii-raiden.html", "styles.css", "sw.js"]:
        copy_tree(root / rel, out_dir / rel)

    copy_tree(root / "app", out_dir / "app")
    copy_tree(root / "game", out_dir / "game")
    copy_tree(root / "assets", out_dir / "assets")
    copy_tree(root / "svgdraw", out_dir / "svgdraw")
    copy_tree(root / "vendor", out_dir / "vendor")

    print(str(out_dir))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
