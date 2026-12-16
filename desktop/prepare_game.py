#!/usr/bin/env python3
"""Stage the verified v3.20.0 offline game for native desktop builds."""
from __future__ import annotations

import shutil
import sys
import zipfile
from pathlib import Path, PurePosixPath
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DESKTOP = ROOT / "desktop"
REQUIRED = (
    "index.html",
    "ddt-icono-oficial.webp",
    "locucion/rosa-00-bienvenida.ogg",
    "locucion/rosa-01-primera-noche.ogg",
    "locucion/rosa-02-lista.ogg",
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
if 'night-finale-0600.js?v=7' not in html or "3.20.0" not in html:
    raise SystemExit("El ZIP base no corresponde a la campaña 3.20.0 verificada.")

icon_source = ROOT / "ddt-icono-oficial.webp"
if not icon_source.exists():
    raise SystemExit("Falta el icono oficial ddt-icono-oficial.webp")
original = Image.open(icon_source).convert("RGBA")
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
