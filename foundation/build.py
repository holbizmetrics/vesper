"""Reuse the pinned V18.2 assets without rebuilding any older release."""
from pathlib import Path
from hashlib import sha256
import re
import zipfile

here = Path(__file__).resolve().parent
docs = here.parent / 'docs'
downloads = here.parent / 'downloads'
modules = ['playlist', 'audio-engine', 'controller', 'view', 'main']
assets = ['demoURL','acidURL','secondSource','art.src','portrait.src']


def pinned(path, digest):
    data = path.read_bytes()
    if sha256(data).hexdigest() != digest:
        raise ValueError(f'Unexpected reference asset {path}')
    return data


def between(text, start, end):
    left = text.index(start)
    return text[left:text.index(end, left)]


def read(name):
    return (here / name).read_text(encoding='utf8')


def bundle(ref, offline=False, variant=None):
    # Only constants, licensed dependencies, images and tracking data come
    # from the frozen reference. All application logic lives in sources.
    values = [re.search(re.escape(name) + "='([^']+)'", ref)[1] for name in assets]
    audio = '\n'.join(f"const {name}='{v}'" for name,v in zip(assets[:3],values))
    images = f"const art=new Image(), portraitImage='{values[4]}'\nart.src='{values[3]}'\n"
    stage = read('stage.js')
    models = ''
    if offline:
        models = between(ref, '<script type="application/octet-stream"', '<script>/*The MIT License')
        query = "const response=await fetch('tracking/"
        stage = stage.replace(between(stage,query,'\n'), between(ref, 'let raw=Uint8Array.from(atob(', '\n'))
    slots = {
        'INTRO': read('controls.html'),
        'WORKER': between(ref,'<script type="text/plain" id=lipWorker','<aside id=desk'),
        'PLAYER': audio+'\n'+'\n'.join(read(m+'.js') for m in modules),
        'THREE': models + between(ref,'<script>/*The MIT License','</script><script>') + '</script>',
        'STAGE': images + read('stage-adapter.js') + stage,
        'LICENSES': between(ref, '<script type="text/plain" id="licenses"', '</html>')
    }
    shell = read("shell.html")
    if variant:
        shell = variant(shell, slots)
    return re.sub(r'@@([A-Z]+)@@',lambda m:slots[m[1]],shell).encode()


web = pinned(docs/'acid-reactor.html','98bad258447535265250061dce7679b238adb1ce3d564da8c372e0b465bd8c90')
old = downloads/'Vesper-V18.zip'
pinned(old,'98f9a5645d4a7e58a9c5c48173d70953d9ae240b59e7a2c8466d5eb3338e2f6b')
if __name__ == '__main__':
    (docs/'foundation.html').write_bytes(bundle(web.decode()))
    with zipfile.ZipFile(old) as source:
        standalone = bundle(source.read('Vesper-V18.html').decode(), True)
    with zipfile.ZipFile(downloads/'Vesper-V19.zip','w') as archive:
        archive.writestr(zipfile.ZipInfo('Vesper-V19.html'), standalone, zipfile.ZIP_DEFLATED)
