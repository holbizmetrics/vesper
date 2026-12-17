"""Build the recovery page: V19.0's sources unchanged, plus the on-demand player panel.

Nothing in foundation/ is rewritten. The template gets two insertions (the panel's markup before the footer, the
panel's script as its own element after the stage) and the version label.
"""
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from foundation import build


def insert_once(text, anchor, addition, after=False):
    if text.count(anchor) != 1:
        raise ValueError('Template changed near ' + anchor)
    return text.replace(anchor, anchor + addition if after else addition + anchor)


def recover(shell, slots):
    shell = shell.replace('V19.0', 'V19.2').replace('— Foundation', '— Recovery')
    shell = insert_once(shell, '<footer>', (here / 'panel.html').read_text(encoding='utf8'))
    shell = insert_once(shell, '@@LICENSES@@', '<script>@@PANEL@@</script>')
    slots['PANEL'] = (here / 'panel.js').read_text(encoding='utf8')
    return shell


if __name__ == '__main__':
    (build.docs / 'recovery.html').write_bytes(build.bundle(build.web.decode(), variant=recover))
    print('wrote', build.docs / 'recovery.html')
