"""Prepare final-story 3.23.0 candidate from verified 3.22.9 archives."""
import base64, json, sys, zipfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
base,out=map(Path,sys.argv[1:])
out.mkdir(parents=True,exist_ok=True)
prefix='Elmore-Early-Access-'
manifest=json.loads((root/'visual-renewal/assets.json').read_text())
for id,name in [(5,'anais'),(6,'nicole'),(7,'richard')]:
    assert manifest[f'actor{id}']==f'cast-early-access/{name}-early-access.webp'
    assert (root/'visual-renewal'/manifest[f'actor{id}']).read_bytes()[8:12]==b'WEBP'
game=(root/'jugar.html').read_text(encoding='utf-8')
assert 'Early Access 3.22.9' in game
game=game.replace('Early Access 3.22.9','Early Access 3.23.0')
assert 'endingVisualStage' in game and 'endingSeen' in game and 'CÁMARA SIN NÚMERO · El otro vigilante' in game
assert 'actor.id===5?.65:1' in game
with zipfile.ZipFile(base/(prefix+'3.22.9-Web.zip')) as web:
    web_assets={n:web.read(n) for n in web.namelist() if not n.endswith('/') and n not in ('index.html','jugar.html')}
for kind in ('Juego-offline','Web'):
    src=base/(prefix+'3.22.9-'+kind+'.zip')
    dst=out/(prefix+'3.23.0-'+kind+'.zip')
    with zipfile.ZipFile(src) as old:
        assert old.testzip() is None
        files={n:old.read(n) for n in old.namelist() if not n.endswith('/')}
    for n,data in web_assets.items():
        files.setdefault(n,data)
    # Keep every existing game resource, but replace scripts and official assets
    # with the exact current versions in the repository.
    for directory in ('visual-renewal','underdesk','evidencias','locucion','capturas','assets/fonts'):
        for p in (root/directory).rglob('*'):
            if p.is_file() and p.suffix.lower() not in ('.md',):
                files[p.relative_to(root).as_posix()]=p.read_bytes()
    for name in ('anuario-v321.js','anuario-v321.css','door-cinematics.js','underdesk-integration.js','night-finale-0600.js','night-minigames.html','finales-0600.html','recuerdos-7.html','campanada-original.js','contrato-historia.css','expediente-investigacion.js','historia-cinematica-3-18.css','voz-cinematografica.js','rosa-rastreo.js','terror-psicologico-0600.js','expediente-realista.css','expediente-realista.js','elmore-sprites.png','elmore-rooms.png','elmore-office.png','elmore-radio.wav','elmore-yearbook.jpg','elmore-game-logo.webp','ddt-icono-oficial.webp','elmore-icon.png','favicon.ico','apple-touch-icon.png','rubens-team-games.png','tipografia.css','tv-referencia-aprobada.svg'):
        files[name]=(root/name).read_bytes()
    content=game
    if kind=='Juego-offline':
        crt=base64.b64encode(files['visual-renewal/camera-hd-0.webp']).decode('ascii')
        content=content.replace("url('visual-renewal/camera-hd-0.webp')","url('data:image/webp;base64,"+crt+"')")
    for page in ('index.html','jugar.html'):
        files[page]=content.encode('utf-8')
    with zipfile.ZipFile(dst,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
        for name,data in sorted(files.items()): z.writestr(name,data)
    with zipfile.ZipFile(dst) as z:
        assert z.testzip() is None
        for id,name in [(5,'anais'),(6,'nicole'),(7,'richard')]:
            path='visual-renewal/'+manifest[f'actor{id}']
            assert z.read(path)==(root/path).read_bytes()
            assert ('"actor'+str(id)+'":"'+path+'"').encode() in z.read('index.html')
        assert b'actor.id===5?.65:1' in z.read('index.html')
        assert b"5:'anais-early-access.webp'" in z.read('anuario-v321.js')
        assert b'endingVisualStage' in z.read('index.html') and b'endingSeen' in z.read('index.html')
        assert b'Early Access 3.23.0' in z.read('index.html')
    print(dst,'OK')
