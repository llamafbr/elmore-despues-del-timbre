#!/usr/bin/env python3
"""Overlay official Brown V5.1 assets on the verified 3.22.2 archives.

Keep all previous game files, audio, mechanics and save keys. Patch only the
Director Brown rig and drawing code, and bundle matching offline assets.
"""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import re
import sys

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"release"
OUT.mkdir(exist_ok=True)
VERSION="3.22.3"
ASSET_PATHS=[
  "underdesk/brown-v5-rig.js",
  "underdesk/core-v4.js",
  "underdesk/scene.html",
  "underdesk-integration.js",
  "underdesk/assets/brown_v5_frente.webp",
  "underdesk/assets/brown_v5_espalda.webp",
  "underdesk/assets/brown_v5_cabeza.webp",
]
OLD_RIG="{neck:.49,hips:.755,left:.36,right:.68,split:.521,headX:.51,lean:.57,gait:.76}"
NEW_RIG="{neck:.385,hips:.775,left:.38,right:.62,split:.502,headX:.50,lean:.57,gait:.76}"
OLD_SPRITE="const sprite = tintSprite(sprites[character.id],filter), rig = rigs[character.id];"
NEW_SPRITE="const sprite = tintSprite(character.id===2 && art.brownV5 ? art.brownV5 : sprites[character.id],filter), rig = rigs[character.id];"
OLD_BRIDGE='src="underdesk-integration.js?v=4"'
NEW_BRIDGE='src="underdesk-integration.js?v=5.1"'

def patch_game_html(data):
    text=data.decode("utf-8")
    if NEW_BRIDGE not in text:
        if OLD_BRIDGE not in text:
            raise RuntimeError("Missing V4 Brown bridge reference in base ZIP")
        text=text.replace(OLD_BRIDGE,NEW_BRIDGE)
    if "brownV5:" not in text:
        anchor='const artSources = {"sprites":"elmore-sprites.png","rooms":"elmore-rooms.png","office":"elmore-office.png"};'
        if anchor not in text:
            raise RuntimeError("Cannot patch main character art source")
        text=text.replace(anchor,anchor+'\\nObject.assign(artSources,{brownV5:"underdesk/assets/brown_v5_frente.webp"});',1)
    if NEW_SPRITE not in text:
        if OLD_SPRITE not in text:
            raise RuntimeError("Missing original Brown sprite code")
        text=text.replace(OLD_SPRITE,NEW_SPRITE)
    if NEW_RIG not in text:
        if OLD_RIG not in text:
            raise RuntimeError("Missing original Brown articulated parameters")
        text=text.replace(OLD_RIG,NEW_RIG)
    for required in (NEW_BRIDGE,NEW_SPRITE,NEW_RIG,'brownV5:'):
        if required not in text: raise RuntimeError("Missing integration: "+required)
    return text.encode("utf-8")

def patch_archive(path,web):
    with ZipFile(path) as old:
        corrupt=old.testzip()
        if corrupt: raise RuntimeError("Bad original ZIP entry: "+corrupt)
        files={i.filename:old.read(i) for i in old.infolist() if not i.is_dir()}
    if "index.html" not in files: raise RuntimeError("Game start page missing")
    for page in ("index.html","jugar.html"):
        if page in files:
            files[page]=patch_game_html(files[page])
    for name in ASSET_PATHS:
        files[name]=(ROOT/name).read_bytes()
    assert b'brown-v5-rig.js?v=5.1' in files["underdesk/scene.html"]
    assert b'DDTBrownRigV5' in files["underdesk/core-v4.js"]
    assert b'DDTBrownRigV5' in files["underdesk/brown-v5-rig.js"]
    for name in ASSET_PATHS:
        if name.endswith(".webp"):
            data=files[name]
            assert len(data)>25000 and data[:4]==b"RIFF" and data[8:12]==b"WEBP", name
    # Crucial save compatibility and established campaign resources.
    html=files["index.html"]
    for token in (b"night-finale-0600.js",b"anuario-v321.js",b"underdesk-integration.js?v=5.1"):
        assert token in html,token
    for name in ("locucion/brown-04-orden.mp3","underdesk/assets/mesa_primer_plano.webp"):
        assert name in files and files[name],name
    name=f"Elmore-Early-Access-{VERSION}-"+("Web.zip" if web else "Juego-offline.zip")
    dest=OUT/name
    with ZipFile(dest,"w",ZIP_DEFLATED,compresslevel=6) as z:
        for path,data in files.items():
            z.writestr(path,data)
    with ZipFile(dest) as z:
        assert z.testzip() is None
    print(f"OK: {dest.name} / {len(files)} items, Brown V5.1 ready offline")

if len(sys.argv)!=3: raise SystemExit("Usage: patch_brown_v51_release.py offline-3.22.2.zip web-3.22.2.zip")
patch_archive(Path(sys.argv[1]),False)
patch_archive(Path(sys.argv[2]),True)
