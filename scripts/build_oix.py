#!/usr/bin/env python3
import json
import os
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
OUT_DIR = ROOT / "dist-oix"
OUT_DIR.mkdir(parents=True, exist_ok=True)

ext_id = MANIFEST["id"]
version = MANIFEST["version"]
out_file = OUT_DIR / f"{ext_id}-{version}.oix"

INCLUDE_FILES = [
    "manifest.json",
    "extensions.js",
    "index.html",
    "i18n/zh-CN.json",
    "i18n/en-US.json",
    "README.md",
]

with zipfile.ZipFile(out_file, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for rel in INCLUDE_FILES:
        p = ROOT / rel
        if p.is_file():
            zf.write(p, rel)

print(f"Packed {out_file.name} ({out_file.stat().st_size} bytes)")
