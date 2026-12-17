"""Produce 3.22.8 packages from the tested 3.22.7 release plus HUD fixes."""
from pathlib import Path
import re
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
bridge = (root / "underdesk-integration.js").read_bytes()
assert b"hudBeforeDesk" in bridge and b"pauseButton.textContent='PAUSA" in bridge
for kind in ("Juego-offline", "Web"):
    src = source / f"Elmore-Early-Access-3.22.7-{kind}.zip"
    dst = out / f"Elmore-Early-Access-3.22.8-{kind}.zip"
    with zipfile.ZipFile(src) as old, zipfile.ZipFile(dst, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=5) as new:
        names = old.namelist()
        assert names.count("underdesk-integration.js") == 1
        for item in old.infolist():
            data = bridge if item.filename == "underdesk-integration.js" else old.read(item)
            if item.filename in ("index.html", "jugar.html"):
                if b"Early Access 3.22.7" not in data:
                    raise RuntimeError(f"Unexpected version in {src}/{item.filename}")
                data = data.replace(b"Early Access 3.22.7", b"Early Access 3.22.8")
            new.writestr(item, data)
    with zipfile.ZipFile(dst) as verify:
        assert verify.testzip() is None
        assert verify.read("underdesk-integration.js") == bridge
        assert b"Early Access 3.22.8" in verify.read("index.html")
    print(dst, "OK")
