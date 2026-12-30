"""Makes small WebP copies of the pictures shown on cards, in the flat lay and on project pages.

Run after adding or changing a picture, before `node src/build.mjs`:  python3 src/thumbs.py   (needs Pillow)
Copies go to assets/t, named after the original's contents, so a changed picture never shows an old copy.
build.mjs uses a copy when there is one and the original when there is not. Originals still open on click.
This only adds files. Copies of pictures that have since changed stay in assets/t until someone clears them.
"""
import hashlib, io, json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
data = json.loads((root / 'src/content.json').read_text())
out = root / 'assets/t'
out.mkdir(exist_ok=True)

jobs = set()
for i in data['items']:
    for s in [i['art'].get('img'), *(i['art'].get('imgs') or [])]:
        if s:
            jobs.add((s.split('?')[0], 800))
    for m in i.get('images', []):
        if not m.get('video'):
            jobs.add((m['src'].split('?')[0], 1800))
for i in data['kit']['items']:
    for p in i['pieces']:
        jobs.add((p['img'].split('?')[0], 2000 if p['w'] > 2000 else 800 if p.get('paper') else 1200))


def make(job):
    src, width = job
    f = root / src
    if f.suffix == '.svg' or not f.exists():
        return None
    raw = f.read_bytes()
    to = out / f"{f.stem}-{width}.{hashlib.sha1(raw).hexdigest()[:8]}.webp"
    if to.exists():
        return len(raw), to.stat().st_size
    im = Image.open(f)
    im = im.convert('RGBA' if im.mode in ('P', 'LA', 'RGBA') else 'RGB')
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=84, method=6)
    if b.tell() > len(raw) * .8:  # not worth a second file
        return None
    to.write_bytes(b.getvalue())
    return len(raw), b.tell()


with ThreadPoolExecutor(4) as pool:
    made = [m for m in pool.map(make, sorted(jobs)) if m]
print(f"{len(made)} copies, {sum(m[0] for m in made) // 1024} KB down to {sum(m[1] for m in made) // 1024} KB")
