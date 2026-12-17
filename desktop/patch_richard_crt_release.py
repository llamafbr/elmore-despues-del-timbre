"""Apply the in-game Richard and CRT fix to the two verified 3.22.6 archives."""
import re
import sys
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PORTRAIT = "visual-renewal/cast-early-access/richard-early-access.webp"
OLD_OFFSET = (
    '#shift-area.immersive-hud .desk-crt-live[data-light="off"] {\n'
    '  left:33.66%; top:70.25%; width:8.36%; height:9.00%;\n'
    '}\n'
)
OLD_LIGHT_STATE = "  byId('desk-crt-live').dataset.light = deskLight ? 'on' : 'off';\n"
LIVE_SOURCE = (ROOT / "jugar.html").read_text(encoding="utf-8")
RIG = re.compile(r"(?m)^  \[\.33,\.67,\.49,\n(?:    \[.*\],?\n){2}")
LEG_SEAM = re.compile(r"(?m)^  \[\[\.49,\.68,?\].*\]\]$")
OLD_RIG = re.compile(r"(?m)^  \[\.345,\.68,\.50,.*\]\n")
OLD_LEG_SEAM = re.compile(r"(?m)^  \[\[0\.492424,0\.705833\].*\]\]$")
ACTOR_SOURCE = re.compile(r'"actor7":"[^"]+"')


def replace_once(text, pattern, replacement):
    result, count = pattern.subn(lambda _: replacement, text)
    if count != 1:
        raise ValueError(f"Expected one occurrence of {pattern.pattern}")
    return result


def patch_game(data):
    text = data.decode("utf-8")
    for fragment in (OLD_OFFSET, OLD_LIGHT_STATE):
        if text.count(fragment) != 1:
            raise ValueError("The base package does not contain the expected CRT")
        text = text.replace(fragment, "", 1)

    text = replace_once(text, ACTOR_SOURCE, f'"actor7":"{PORTRAIT}"')
    text = replace_once(text, OLD_RIG, RIG.search(LIVE_SOURCE).group())
    text = replace_once(text, OLD_LEG_SEAM, LEG_SEAM.search(LIVE_SOURCE).group())
    text = re.sub(r"(<title>[^<]*?)(?:Beta|Early Access) 3\.22\.\d+", r"\1Early Access 3.22.7", text, count=1)
    if "art.brownV5" not in text:
        raise ValueError("The prior Brown CCTV fix is missing")
    return text.encode("utf-8")


def build_package(base_dir, output_dir, kind, expected_pages):
    filename = f"Elmore-Early-Access-3.22.6-{kind}.zip"
    output = output_dir / filename.replace("3.22.6", "3.22.7")
    with zipfile.ZipFile(base_dir / filename) as source, zipfile.ZipFile(
        output, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=5
    ) as archive:
        if not expected_pages.issubset(source.namelist()):
            raise ValueError(f"Missing game pages in {filename}")
        for entry in source.infolist():
            if entry.filename == PORTRAIT:
                continue
            data = source.read(entry)
            if entry.filename in expected_pages:
                data = patch_game(data)
            elif entry.filename == "visual-renewal/assets.json":
                data = (ROOT / entry.filename).read_bytes()
            archive.writestr(entry, data)
        archive.write(ROOT / PORTRAIT, PORTRAIT)

    with zipfile.ZipFile(output) as archive:
        if archive.testzip() is not None or archive.read(PORTRAIT) != (ROOT / PORTRAIT).read_bytes():
            raise ValueError(f"Invalid archive: {output}")
        for page in expected_pages:
            game = archive.read(page)
            if PORTRAIT.encode() not in game or OLD_OFFSET.encode() in game:
                raise ValueError(f"Patch missing from {output}/{page}")
    print(f"{output}: OK")


if __name__ == "__main__":
    base, release = map(Path, sys.argv[1:])
    release.mkdir(parents=True, exist_ok=True)
    build_package(base, release, "Juego-offline", {"index.html"})
    build_package(base, release, "Web", {"index.html", "jugar.html"})
