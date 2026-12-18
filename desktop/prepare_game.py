#!/usr/bin/env python3
"""Stage the verified v3.22.1 offline game with official DESPUÉS DEL TIMBRE cover icon."""
from __future__ import annotations

import shutil
import sys
import zipfile
import hashlib
from pathlib import Path, PurePosixPath
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DESKTOP = ROOT / "desktop"
REQUIRED = (
    "index.html",
    "ddt-icono-oficial.webp",
    "elmore-icon.png",
    "anuario-v321.js",
    "anuario-v321.css",
    "favicon.ico",
    "apple-touch-icon.png",
    "locucion/rosa-00-bienvenida.ogg",
    "locucion/rosa-01-primera-noche.ogg",
    "locucion/rosa-02-lista.ogg",
    "locucion/vidal-03-eco.mp3",
    "locucion/brown-04-orden.mp3",
    "locucion/nicole-05-llamada.mp3",
    "rosa-rastreo.js",
    "recuerdos-7.html",
    "terror-psicologico-0600.js",
    "night-finale-0600.js",
    "underdesk-integration.js",
    "underdesk/scene.html",
    "campanada-original.js",
    "contrato-historia.css",
    "expediente-investigacion.js",
    "evidencias/01-contrato.svg",
    "evidencias/09-plano.svg",
)
if len(sys.argv) != 2:
    raise SystemExit("Uso: python desktop/prepare_game.py ruta/al/ZIP-oficial.zip")
source = Path(sys.argv[1]).resolve()
if not source.is_file():
    raise SystemExit(f"No existe el paquete oficial: {source}")

destination = DESKTOP / "game"
if destination.exists():
    shutil.rmtree(destination)
destination.mkdir(parents=True)
with zipfile.ZipFile(source) as bundle:
    bad = bundle.testzip()
    if bad:
        raise SystemExit(f"ZIP dañado: {bad}")
    for info in bundle.infolist():
        entry = PurePosixPath(info.filename)
        if entry.is_absolute() or ".." in entry.parts:
            raise SystemExit(f"Ruta insegura en ZIP: {info.filename}")
    bundle.extractall(destination)

for name in REQUIRED:
    file = destination / name
    if not file.is_file() or file.stat().st_size == 0:
        raise SystemExit(f"Falta recurso del juego: {name}")

html = (destination / "index.html").read_text(encoding="utf-8")
if 'night-finale-0600.js?v=7' not in html or not any(version in html for version in ("3.22.0", "3.22.1", "3.22.7", "3.22.8", "3.22.9", "3.23.0", "3.23.1")):
    raise SystemExit("El ZIP base no corresponde a la campaña estable 3.22.x/3.23.x.")
if not any(marker in html for marker in ("anuario-v321.js?v=322-imagefix", "anuario-v321.js?v=early-access-3.22.9")):
    raise SystemExit("El juego offline no contiene el anuario corregido.")

icon_source = ROOT / "ddt-icono-oficial.webp"
if not icon_source.exists():
    raise SystemExit("Falta el icono oficial ddt-icono-oficial.webp")
# Reject the obsolete green CRT logo and verify that the offline ZIP contains this exact cover.
expected_sha256 = "c7ccb48d10f2f2f03d55ae1d0ee4873f29016d9f0f5c911af38b4d0dfac60e1b"
source_hash = hashlib.sha256(icon_source.read_bytes()).hexdigest()
packed_hash = hashlib.sha256((destination / "ddt-icono-oficial.webp").read_bytes()).hexdigest()
if source_hash != expected_sha256 or packed_hash != expected_sha256:
    raise SystemExit("El paquete no contiene el logo oficial aprobado de DESPUÉS DEL TIMBRE")
original = Image.open(icon_source).convert("RGBA")
if original.size != (512, 512):
    raise SystemExit("El icono oficial debe ser cuadrado y de 512x512 píxeles")
original.save(destination / "elmore-icon.png", format="PNG")

assets = DESKTOP / "assets"
(assets / "icons").mkdir(parents=True, exist_ok=True)
original = Image.open(icon_source).convert("RGBA")
# Arte de portada: escalado Lanczos para conservar los detalles del diseño.
icon = original.resize((1024, 1024), Image.Resampling.LANCZOS)
icon.save(assets / "icon.png", format="PNG")
icon.save(assets / "icon.icns", format="ICNS")
icon.save(assets / "icon.ico", format="ICO", sizes=[
    (16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)
])
icon.resize((512, 512), Image.Resampling.LANCZOS).save(
    assets / "icons" / "512x512.png", format="PNG"
)
print(f"OK: juego offline y recursos listos ({sum(1 for _ in destination.rglob('*'))} entradas).")
