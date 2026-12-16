#!/usr/bin/env python3
"""Patch the validated 3.22.0 desktop archives without losing offline embedded assets."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "release"
OUT.mkdir(exist_ok=True)
current_js = (ROOT / "anuario-v321.js").read_bytes()
current_css = (ROOT / "anuario-v321.css").read_bytes()
camera_files = sorted((ROOT / "visual-renewal").glob("camera-hd-*.webp"))
assert len(camera_files) >= 13, "Missing original camera imagery"
fallback_files = sorted((ROOT / "capturas").glob("*.webp"))
assert len(fallback_files) >= 13

def patch_zip(source, target, is_web):
    with ZipFile(source) as incoming:
        files = {item.filename: incoming.read(item) for item in incoming.infolist() if not item.is_dir()}
    if not is_web:
        assert "index.html" in files, "Offline HTML missing"
        page = files["index.html"].decode("utf-8")
        page, count = re.subn(r"anuario-v321[.]js[?]v=321", "anuario-v321.js?v=322-imagefix", page)
        assert count >= 1, "Anuario script tag missing"
        files["index.html"] = page.encode("utf-8")
    else:
        page = (ROOT / "jugar.html").read_bytes()
        files["index.html"] = page
        files["jugar.html"] = page
    files["anuario-v321.js"] = current_js
    files["anuario-v321.css"] = current_css
    for p in camera_files:
        files["visual-renewal/" + p.name] = p.read_bytes()
    for p in fallback_files:
        files["capturas/" + p.name] = p.read_bytes()
    assert b"setCameraImage" in files["anuario-v321.js"]
    assert files["visual-renewal/camera-hd-0.webp"][:4] == b"RIFF"
    with ZipFile(target, "w", ZIP_DEFLATED, compresslevel=6) as out:
        for name, blob in files.items():
            out.writestr(name, blob)
    print("OK", target, len(files), "files")

if len(sys.argv) != 3:
    raise SystemExit("Expected offline and web base ZIP paths")
patch_zip(Path(sys.argv[1]), OUT / "Elmore-Beta-3.22.2-Juego-offline.zip", False)
patch_zip(Path(sys.argv[2]), OUT / "Elmore-Beta-3.22.2-Web.zip", True)
