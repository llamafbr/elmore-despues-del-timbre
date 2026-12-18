"""Publish the approved assets into the game website, preserving the public landing page."""
import zipfile, re, json, shutil
from pathlib import Path
root=Path.cwd()
archive=root/"release/Elmore-Early-Access-3.23.1-Juego-offline.zip"
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    h=z.read("jugar.html").decode("utf-8")
    assert "Early Access 3.23.1" in h and "DDT_QA" not in h
    # Change the query only on the browser edition to refresh the revised inspector script.
    assert h.count("expediente-realista.js?v=2")==1
    h=h.replace("expediente-realista.js?v=2","expediente-realista.js?v=3231")
    (root/"jugar.html").write_text(h,encoding="utf-8")
    names=[n for n in z.namelist() if n.startswith("visual-renewal/cinematics-3231/")]
    assert len(names)==10
    for name in names+["evidencias/fotoreal/relevo-final-normal.webp","expediente-realista.js","cinematicas-manifiesto.json"]:
        path=root/name
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(z.read(name))
site=root/"index.html"
s=site.read_text(encoding="utf-8")
assert "Early Access 3.23.0" in s
s=s.replace("3.23.0","3.23.1").replace("finales-3.23.1","cinematicas-3.23.1")
s=s.replace("EARLY ACCESS · NUEVOS DISEÑOS DE NICOLE, BROWN Y RICHARD.","EARLY ACCESS 3.23.1 · CINEMÁTICAS Y FINALES RENOVADOS.")
old="Los seis finales amplían sus epílogos con 42 escenas y 21 interacciones. Puedes reanudar el epílogo desde la última escena guardada."
new="Diez nuevas imágenes cinematográficas exclusivas, seis para los desenlaces y cuatro para momentos de la campaña. Las escenas incluyen más contexto narrativo, explicaciones de las consecuencias y un retrato propio del nuevo vigilante. Se mantienen las 42 escenas de cierre, las 21 interacciones y los seis desenlaces originales, sin alterar sus condiciones de desbloqueo. Puedes reanudar cada epílogo desde la última escena guardada."
assert old in s
s=s.replace(old,new)
s=s.replace("Los seis finales amplían sus epílogos con 42 escenas y 21 interacciones. Juega en el navegador o elige la descarga de tu plataforma.","Early Access 3.23.1 incluye las diez nuevas cinemáticas, textos ampliados y la corrección del retrato del relevo. Juega en el navegador o descarga el paquete oficial de tu plataforma.")
s=s.replace("siete expedientes detectivescos y seis finales cinematográficos","siete expedientes detectivescos, seis finales interactivos y diez ilustraciones cinematográficas nuevas")
site.write_text(s,encoding="utf-8")
downloads=root/"descargas.js"
d=downloads.read_text(encoding="utf-8").replace("3.23.0","3.23.1").replace("finales-3.23.1","cinematicas-3.23.1")
d=d.replace("expediente-realista.js?v=2","expediente-realista.js?v=3231")
assert '"evidencias/fotoreal/aula-vacia.webp"' in d
d=d.replace('"evidencias/fotoreal/aula-vacia.webp"','"evidencias/fotoreal/aula-vacia.webp",\n  "evidencias/fotoreal/relevo-final-normal.webp"')
# The official release ZIP links are the actual download route. Keep its asset collector complete as well.
extra=[n.removeprefix("visual-renewal/") for n in names]
old="'cast-early-access/brown-espalda-early-access.webp'])]"
assert old in d
d=d.replace(old,"'cast-early-access/brown-espalda-early-access.webp', "+", ".join(repr(n) for n in extra)+"])]")
downloads.write_text(d,encoding="utf-8")
print("OK: 3.23.1 playable HTML, 11 unique images, narrative inspector, landing page, six links.")
