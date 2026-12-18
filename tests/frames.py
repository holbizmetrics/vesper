"""Does a change alter the picture? Draws the same frames from the same inputs and prints one hash per frame.

The page's own animation loop is held still; this script calls the page's frame(ms) itself with fixed timestamps, a
seeded Math.random, a fixed performance.now / Date.now and a made-up sound spectrum with a bass hit every 12 frames,
so two runs of the same page must give the same hashes. A change that claims "no visible difference" must give the
same hashes as the reference; any other change shows which frame first differs.

Usage: python tests/frames.py <docs folder> <page.html> <output.json> [--frames N] [--save-pictures <folder>] [--song KEY]
                               [--graphics-card]
Draws in software by default, because that repeats exactly. On the graphics card (RTX 3060, Direct3D 11) two runs of
the SAME page differed in about 1,000 of 921,600 pixels by 1 to 11 levels (2026-12-17), so a hash cannot judge there.
Compare: python tests/frames.py --compare <a.json> <b.json>     (exit 0 same, 1 different, 2 not comparable)
BROWSER may name the browser executable; default is the installed Chrome.
"""
import functools
import hashlib
import http.server
import json
import os
import sys
import threading
from pathlib import Path

if sys.argv[1] == '--compare':
    first, second = (json.loads(Path(p).read_text(encoding='utf8')) for p in sys.argv[2:4])
    if first['setup'] != second['setup'] or len(first['frames']) != len(second['frames']):
        print('NOT COMPARABLE: setup or frame count differs', first['setup'], second['setup'])
        sys.exit(2)
    different = [i for i, (a, b) in enumerate(zip(first['frames'], second['frames']), 1) if a != b]
    print(f"RECORD: frames={len(first['frames'])} different={len(different)}"
          + (f" first-different=frame {different[0]}" if different else ''))
    sys.exit(1 if different else 0)

from playwright.sync_api import sync_playwright

docs, page_name, output = Path(sys.argv[1]), sys.argv[2], Path(sys.argv[3])
frame_count = int(sys.argv[sys.argv.index('--frames') + 1]) if '--frames' in sys.argv else 60
song = sys.argv[sys.argv.index('--song') + 1] if '--song' in sys.argv else None      # solar (default), acid, moment
pictures = Path(sys.argv[sys.argv.index('--save-pictures') + 1]) if '--save-pictures' in sys.argv else None
software = '--graphics-card' not in sys.argv
graphics_args = (['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-rasterization'] if software
                 else ['--use-angle=d3d11'])
browser_path = os.getenv('BROWSER') or r'C:\Program Files\Google\Chrome\Application\chrome.exe'
setup = {'graphics': 'software' if software else 'graphics card', 'viewport': '1280x720', 'frame_ms': 33.4, 'start_ms': 5000, 'seed': 20261217, 'spectrum': 'bass hit every 12', 'song_s': '40 + frame * .0334', 'song': song or 'first'}

HOLD = """(() => {
  let state = %d
  window.reseed = value => { state = value }
  Math.random = () => { state |= 0; state = state + 0x6D2B79F5 | 0
    let mixed = Math.imul(state ^ state >>> 15, 1 | state); mixed = mixed + Math.imul(mixed ^ mixed >>> 7, 61 | mixed) ^ mixed
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296 }
  window.heldNow = 1000
  performance.now = () => window.heldNow
  Date.now = () => 1797000000000 + window.heldNow
  window.requestAnimationFrame = () => 0      // the test calls frame(ms) itself
})()""" % setup['seed']

DRAW = """async ([index, ms]) => {
  window.heldNow = ms
  window.reseed(%d + index)       // each frame draws from its own numbers, whatever ran in between
  window.heldSong = 40 + index * .0334
  const hit = index %% 12 === 0
  transport.read = bins => { for (let i = 0; i < bins.length; i++)
    bins[i] = Math.max(0, Math.min(255, Math.round((i < 8 ? (hit ? 235 : 70) : 120 - i * .2) + 40 * Math.sin(index * .31 + i * .07)))) }
  frame(ms)
  const canvas = document.getElementById('stage')
  const picture = canvas.toDataURL('image/png')
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(picture))
  return {hash: [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join(''),
          size: canvas.width + 'x' + canvas.height, picture: %s ? picture : null}
}"""



class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(docs)))
threading.Thread(target=server.serve_forever, daemon=True).start()
errors, frames, sizes = [], [], set()
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=browser_path, headless=True,
                                         args=graphics_args)
    page = browser.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
    page.on('pageerror', lambda error: errors.append(str(error)[:200]))
    page.add_init_script(HOLD)
    page.goto(f'http://127.0.0.1:{server.server_address[1]}/{page_name}')
    page.wait_for_function("typeof renderer !== 'undefined' && renderer.isWebGLRenderer && art.naturalWidth > 0", timeout=60000)
    if song:
        page.click('#trackPicker')
        page.click(f'#songs182 [data-song={song}]')
        # the song only has to be selected; its position and its spectrum are the test's
        page.wait_for_function(f"transport.current.key === '{song}'", timeout=30000)
        page.wait_for_timeout(4000)
    page.wait_for_timeout(1500)
    # the made-up spectrum is only read while the page believes music is playing
    # and the song position is the test's, not the sound card's
    page.evaluate("Object.defineProperty(music, 'paused', {get: () => false});"
                  "Object.defineProperty(music, 'currentTime', {get: () => window.heldSong, set: () => {}})")
    for index in range(1, frame_count + 1):
        keep = pictures is not None and index in (1, frame_count // 2, frame_count)
        drawn = page.evaluate(DRAW % (setup['seed'], 'true' if keep else 'false'), [index, setup['start_ms'] + index * setup['frame_ms']])
        frames.append(drawn['hash'])
        sizes.add(drawn['size'])
        if keep:
            import base64
            pictures.mkdir(parents=True, exist_ok=True)
            (pictures / f'frame-{index:03d}.png').write_bytes(base64.b64decode(drawn['picture'].split(',', 1)[1]))
    browser.close()
server.shutdown()
output.write_text(json.dumps({'setup': setup, 'page': page_name, 'sizes': sorted(sizes), 'errors': errors, 'frames': frames}),
                  encoding='utf8')
print(f"RECORD: frames={len(frames)} distinct-pictures={len(set(frames))} canvas={sorted(sizes)} page-errors={len(errors)}"
      f" all={hashlib.sha256(''.join(frames).encode()).hexdigest()[:16]}")
for error in errors[:3]:
    print('   page error:', error)
