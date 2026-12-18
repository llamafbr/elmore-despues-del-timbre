"""Reconstruct the approved normal 3.23.1 edition from the 3.23.0 release and exact uploaded overlay."""
import base64, json, zipfile, zlib, io, sys
from pathlib import Path, PurePosixPath
ROOT=Path(__file__).resolve().parents[1]
source=ROOT/"release-input/3.23.1"
m=json.loads((source/"manifest.json").read_text())
assert m["sourceSha256"]=="41b01614c5e9b48474bc3f8852507a1f8838d766adb67b0e684386ee8662c967"
raw=b"".join(base64.b64decode((ROOT/p).read_text().strip(),validate=True) for p in m["parts"])
assert len(raw)==m["overlayBytes"]
out=ROOT/"release"
out.mkdir(exist_ok=True)
base=ROOT/".base/Elmore-Early-Access-3.23.0-Juego-offline.zip"
def get_files(z):
    assert z.testzip() is None
    d={}
    for info in z.infolist():
        p=PurePosixPath(info.filename)
        assert not p.is_absolute() and ".." not in p.parts
        if not info.is_dir():
            assert info.filename not in d
            d[info.filename]=z.read(info)
    return d
with zipfile.ZipFile(base) as z:
    files=get_files(z)
with zipfile.ZipFile(io.BytesIO(raw)) as z:
    overlay=get_files(z)
assert set(overlay)==set(m["overlayEntries"])
files.update(overlay)
files["index.html"]=files["jugar.html"]
expected={e["path"]:(e["crc"],e["size"]) for e in m["entries"]}
assert set(files)==set(expected),(set(files)-set(expected),set(expected)-set(files))
for p,b in files.items():
    assert (zlib.crc32(b)&0xffffffff,len(b))==expected[p],f"Mismatch in approved file: {p}"
h=files["jugar.html"].decode("utf-8")
for mark in ("Early Access 3.23.1","endingVisualStage","endingSeen","relevo-final-normal.webp","night-finale-0600.js?v=7"):
    assert mark in h,mark
for forbidden in ("DDT_QA","qa-panel","qaMode","MODO DIOS — Developer Edition"):
    assert forbidden not in h,forbidden
images=[p for p in files if p.startswith("visual-renewal/cinematics-3231/")]
assert len(images)==10
for p in images+["evidencias/fotoreal/relevo-final-normal.webp"]:
    assert files[p][8:12]==b"WEBP" and p in h,p
prefix="Elmore-Early-Access-3.23.1-"
for kind in ("Juego-offline","Web"):
    target=out/(prefix+kind+".zip")
    with zipfile.ZipFile(target,"w",compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
        for name,data in sorted(files.items()):
            if kind=="Web" and name in ("Actualizar-y-jugar-Windows.cmd","Jugar-Linux.sh","LEEME.txt"):
                continue
            z.writestr(name,data)
    with zipfile.ZipFile(target) as z:
        assert z.testzip() is None
        assert z.read("index.html")==files["index.html"]
    print(target.name, target.stat().st_size,"OK")
# Unpacked test directory uses exactly the distributable HTML and assets.
test=ROOT/".game-test"
for p,data in files.items():
    dst=test/p
    dst.parent.mkdir(parents=True,exist_ok=True)
    dst.write_bytes(data)
print("OK: 173 files match approved edition, 10 cinematic WebPs + exclusive replacement portrait; no QA code.")
