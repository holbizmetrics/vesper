"""Build an independent release from the Foundation templates."""
import base64
from pathlib import Path
import sys
import zipfile

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from foundation import build


def replace(text, before, after):
    if text.count(before) != 1:
        raise ValueError('Template changed near ' + before)
    return text.replace(before, after)


def isolate(shell, slots):
    deck = (here/'deck.html').read_text()
    shell = replace(shell, '<div id=audio18></div>', '<button id=showPlayer>Open player controls</button>')
    cover = base64.b64encode((here/'cover.jpg').read_bytes()).decode()
    shell = shell.replace('V19.0','V19.1').replace('— Foundation','— Isolation')
    shell = replace(shell, '<footer>', deck.replace('COVER_IMAGE',cover)+'<footer>')
    shell = replace(shell, '<button id=classic', '<button id=deckToggle aria-controls=deck>Player</button><button id=classic')
    shell = replace(shell, '<a href=acid-reactor.html>', '<a href=foundation.html>19.0　Foundation</a><a href=acid-reactor.html>')
    shell = replace(shell, '@@THREE@@', '<template id=stageSource>@@THREE@@')
    shell = replace(shell, '@@LICENSES@@', '</template><script>@@ISOLATION@@</script>@@LICENSES@@')
    slots['ISOLATION'] = (here/'isolation.js').read_text()
    slots['PLAYER'] = slots['PLAYER'].replace('Vesper-V19.', 'Vesper-V19.1.')
    slots['PLAYER'] = replace(slots['PLAYER'], '    seek.value = duration', '    if (!seek.matches(":active")) seek.value = duration')
    slots['STAGE'] = slots['STAGE'].replace('requestAnimationFrame(frame)', 'stageGate.request(frame)')
    slots['STAGE'] = replace(slots['STAGE'], 'const gl=renderer.getContext()', 'if (!renderer.isWebGLRenderer) throw Error("WebGL unavailable")\nconst gl=renderer.getContext()')
    return shell


(build.docs/'isolation.html').write_bytes(build.bundle(build.web.decode(),variant=isolate))
with zipfile.ZipFile(build.old) as source:
    page = build.bundle(source.read('Vesper-V18.html').decode(),True,isolate)
with zipfile.ZipFile(build.downloads/'Vesper-V19.1.zip','w') as archive:
    archive.writestr(zipfile.ZipInfo('Vesper-V19.1.html'), page, zipfile.ZIP_DEFLATED)
